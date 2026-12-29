// 챗봇 관리 화면. 로그인 증명은 이 화면의 메모리에만 두며, 확인은 답변 서버가 합니다. API 키는 저장한 뒤 다시 보여 주지 않습니다.
import { course, qna } from './data.js?v=20261229f';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const time = t => new Date(t).toLocaleString('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' });
let token = '', view = null;
function say(text, bad) { const m = $('#msg'); m.hidden = !text; m.textContent = text || ''; m.classList.toggle('warn', !!bad); if (text) m.scrollIntoView({ block: 'nearest' }); }

async function call(act, extra = {}) {
  let r; try { r = await fetch(qna.api, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` }, body: JSON.stringify({ fn: 'admin', site: course.slug, act, ...extra }) }); }
  catch { throw Error('답변 서버에 연결하지 못했습니다.'); }
  const o = await r.json().catch(() => ({}));
  if (r.status === 401) { token = ''; $('#panel').hidden = true; $('#login').hidden = false; }
  if (!r.ok) throw Error(o.error || '처리하지 못했습니다.');
  return o;
}
async function run(act, extra, done, btn) {
  if (btn) btn.disabled = true; say('처리하고 있습니다…');
  try { view = await call(act, extra); draw(); say(done); } catch (e) { say(e.message, true); } finally { if (btn) btn.disabled = false; }
}
function draw() {
  const v = view, on = v.enabled && v.key;
  $('#login').hidden = true; $('#panel').hidden = false;
  $('#panel').innerHTML = `
  <section class="card"><h3>현재 상태 <span class="badge">${on ? '사용 중' : '꺼짐'}</span></h3><p>${on ? '워크북 화면 오른쪽 아래에 챗봇 버튼이 보입니다.' : v.key ? '챗봇을 끈 상태입니다. 참가자에게 버튼이 보이지 않습니다.' : 'API 키를 저장하면 워크북 화면에 챗봇 버튼이 나타납니다.'}</p>
    ${v.error ? `<p class="note warn">최근 오류(${esc(time(v.error.at))}): ${esc(v.error.text)}</p>` : ''}<p class="hint">로그인: ${esc(v.who)} <button class="btn small" data-a="out">로그아웃</button></p></section>
  <section class="card"><h3>Claude API 키</h3><p>${v.key ? `저장된 키: ····${esc(v.key.hint)} (${esc(time(v.key.at))} 저장)` : '저장된 키가 없습니다.'}</p>
    <form id="keyForm"><div class="row"><label for="k">${v.key ? '새 키로 바꾸기' : '키 입력'}</label><input id="k" type="password" autocomplete="off" spellcheck="false" placeholder="sk-ant-…"></div>
    <div class="actions"><button class="btn primary">확인하고 저장</button>${v.key ? '<button type="button" class="btn danger" data-a="delkey">키 삭제</button>' : ''}</div></form>
    <p class="hint">저장하기 전에 짧은 요청을 한 번 보내 키가 작동하는지 확인합니다. 키는 서버에 암호화해 저장하고 화면에는 끝 네 글자만 표시합니다. 키는 <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">Claude Console</a>에서 만듭니다.</p></section>
  <section class="card"><h3>설정</h3><form id="setForm"><div class="rows">
    <div class="row"><label for="en">챗봇 사용</label><select id="en"><option value="1"${v.enabled ? ' selected' : ''}>켜기</option><option value="0"${v.enabled ? '' : ' selected'}>끄기</option></select></div>
    <div class="row"><label for="mo">모델<small>100만 토큰당 입력/출력 요금</small></label><select id="mo">${v.models.map(m => `<option value="${esc(m.id)}"${m.id === v.model ? ' selected' : ''}>${esc(m.name)} ($${m.in}/$${m.out})${m.id === 'claude-sonnet-5-6' ? ' · 기본' : ''}</option>`).join('')}</select></div>
    <div class="row"><label for="pv">한 사람이 하루에 질문하는 수</label><input id="pv" type="number" min="1" max="1000" value="${v.per_visitor}"></div>
    <div class="row"><label for="pd">사이트 전체의 하루 질문 수<small>이 수를 넘으면 다음 날까지 답하지 않습니다</small></label><input id="pd" type="number" min="1" max="10000" value="${v.per_day}"></div></div>
    <div class="actions"><button class="btn primary">설정 저장</button></div></form></section>
  <section class="card"><h3>최근 사용량</h3>${v.days.length ? `<div class="tw"><table class="ro-table"><tr><th>날짜</th><th>질문</th><th>예상 요금</th></tr>${v.days.map(d => `<tr><td>${esc(d.day)}</td><td>${d.questions}건</td><td>$${d.cost.toFixed(3)}</td></tr>`).join('')}</table></div>` : '<p>아직 질문이 없습니다.</p>'}<p class="hint">예상 요금은 토큰 수로 계산한 값입니다. 청구 금액은 Claude Console에서 확인합니다. 질문과 답의 내용은 저장하지 않습니다.</p></section>`;
}
$('#panel').addEventListener('submit', e => {
  e.preventDefault(); const b = e.submitter;
  if (e.target.id === 'keyForm') { const key = $('#k').value.trim(); if (!key) return say('키를 입력해 주세요.', true); run('key', { key }, '키가 작동하는 것을 확인하고 저장했습니다.', b); }
  if (e.target.id === 'setForm') run('save', { enabled: $('#en').value === '1', model: $('#mo').value, per_visitor: +$('#pv').value, per_day: +$('#pd').value }, '설정을 저장했습니다.', b);
});
$('#panel').addEventListener('click', e => {
  const a = e.target.dataset.a;
  if (a === 'out') { token = ''; view = null; google.accounts.id.disableAutoSelect(); $('#panel').innerHTML = ''; $('#panel').hidden = true; $('#login').hidden = false; say('로그아웃했습니다.'); }
  if (a === 'delkey' && confirm('저장된 API 키를 삭제할까요? 새 키를 저장할 때까지 챗봇이 꺼집니다.')) run('delkey', {}, '키를 삭제했습니다.', e.target);
});

// Google 로그인 버튼
try {
  const r = await fetch(`${qna.api}?site=${course.slug}`), { clientId } = await r.json();
  if (!clientId) throw Error('Google 로그인이 아직 연결되지 않았습니다.');
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => no(Error('Google 로그인 화면을 불러오지 못했습니다.')); document.head.append(s); });
  google.accounts.id.initialize({ client_id: clientId, callback: x => { token = x.credential; run('get', {}, ''); } });
  google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'ko' });
} catch (e) { say(e instanceof TypeError ? '답변 서버에 연결하지 못했습니다.' : e.message, true); }
