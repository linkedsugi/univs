// 수업 자료 Q&A 창(선택). data.js 에 qna 가 있고 관리자가 챗봇을 켠 동안에만 버튼이 보입니다.
import { course, qna } from './data.js?v=20261229e';
const KEY = `qna:${course.slug}`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (s, k, d) => { try { return JSON.parse(s.getItem(k)) || d; } catch { return d; } };
const keep = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch { /* 저장이 막힌 브라우저 */ } };
let visitor = load(localStorage, `${KEY}:id`, '');
if (!visitor) { visitor = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); keep(localStorage, `${KEY}:id`, visitor); }
let turns = load(sessionStorage, KEY, []);             // [{ q, a, src, err }] 탭을 닫으면 지워집니다
let busy = null;

// 답의 글을 화면으로: 굵게, 목록, [자료 번호], 주소만 표시합니다
function inline(s, src) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/https?:\/\/[^\s<)\]]+/g, u => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`)
    .replace(/\s?\[(\d{1,2})\]/g, (m, n) => { const x = src.find(y => y.n === +n); return x ? ` <a class="qna-n" ${link(x)} title="${esc(x.t)}">${n}</a>` : ''; });
}
const link = x => `href="${esc(x.u)}"${x.u.startsWith('#') ? ' data-qna-go' : ' target="_blank" rel="noopener"'}`;
function format(text, src) {
  let html = '', list = '';
  const close = () => { if (list) { html += `</${list}>`; list = ''; } };
  for (const raw of text.split('\n')) {
    const line = raw.trim(), li = line.match(/^(?:[-•*]|(\d+)[.)])\s+(.*)/);
    if (li) { const t = li[1] ? 'ol' : 'ul'; if (list !== t) { close(); html += li[1] ? `<ol start="${li[1]}">` : '<ul>'; list = t; } html += `<li>${inline(li[2], src)}</li>`; continue; }
    if (!line) continue;
    close(); html += `<p>${inline(line.replace(/^#+\s*/, ''), src)}</p>`;
  }
  close(); return html;
}
const cited = t => t.src.filter(x => t.a.includes(`[${x.n}]`));
function turnHTML(t, live) {
  const s = live ? [] : cited(t);
  return `<div class="qna-q">${esc(t.q)}</div><div class="qna-a">${t.a ? format(t.a, t.src) : ''}${live && !t.a ? '<p class="qna-wait">수업 자료를 찾아 읽고 있습니다…</p>' : ''}${t.err ? `<p class="qna-err">${esc(t.err)}</p>` : ''}${t.cut ? '<p class="qna-err">답이 길어 중간에 끊겼습니다. 범위를 좁혀 다시 질문해 주세요.</p>' : ''}
    ${s.length ? `<div class="qna-src"><b>근거 자료</b>${s.map(x => `<a ${link(x)}><i>${x.n}</i>${esc(x.t)}</a>`).join('')}</div>` : ''}</div>`;
}
let btn, box, log, form, input;
function draw() {
  log.innerHTML = turns.length ? turns.map(t => turnHTML(t, t === busy?.turn)).join('')
    : `<div class="qna-hello"><p>교육 슬라이드, 워크북, 수업 노트, 참고자료에서 찾아 답합니다. 답의 번호를 누르면 근거 자료가 열립니다.</p><p class="qna-ex">${(qna.examples || []).map(q => `<button type="button" data-ex>${esc(q)}</button>`).join('')}</p></div>`;
  log.scrollTop = log.scrollHeight;
  box.querySelector('[data-qna=new]').hidden = !turns.length;
  const send = form.querySelector('button'); send.textContent = busy ? '중지' : '보내기'; send.classList.toggle('primary', !busy);
}
async function ask(q) {
  const turn = { q, a: '', src: [], err: '' }, ctl = new AbortController(); let got = false;
  const history = turns.filter(t => t.a && !t.err).slice(-3).map(t => ({ q: t.q, a: t.a }));
  turns.push(turn); busy = { turn, ctl }; draw();
  try {
    const r = await fetch(qna.api, { method: 'POST', signal: ctl.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ fn: 'ask', site: course.slug, visitor, question: q, history, at: location.hash.replace('#', '').split('/')[0] }) });
    if (!r.ok || !r.body) throw Error((await r.json().catch(() => ({}))).error || '지금은 답할 수 없습니다. 잠시 뒤 다시 질문해 주세요.');
    const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let buf = '', frame = 0;
    for (;;) {
      const { value, done } = await rd.read(); if (done) break;
      buf += value; const parts = buf.split('\n\n'); buf = parts.pop();
      for (const p of parts) {
        const e = JSON.parse(p.replace(/^data: /, ''));
        if (e.sources) turn.src = e.sources;
        if (e.text) turn.a += e.text;
        if (e.error) { turn.err = e.error; got = true; }
        if (e.done) { got = true; turn.cut = e.cut; }
      }
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (busy?.turn === turn) draw(); });
    }
    if (!got) throw Error('연결이 끊겨 답이 끝까지 오지 않았습니다. 다시 질문해 주세요.');
  } catch (e) { turn.err = e.name === 'AbortError' ? '답변을 중지했습니다.' : e instanceof TypeError ? '답변 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.' : e.message; }
  if (busy?.turn === turn) busy = null;
  keep(sessionStorage, KEY, turns.slice(-20)); draw();
}
function open(v) { box.hidden = !v; btn.setAttribute('aria-expanded', v); document.body.classList.toggle('qna-open', v); if (v) { draw(); input.focus(); } else btn.focus(); }
function mount() {
  document.body.insertAdjacentHTML('beforeend', `<button type="button" id="qnaBtn" aria-expanded="false" aria-controls="qnaBox">${esc(qna.title)}</button>
  <section id="qnaBox" role="dialog" aria-label="${esc(qna.title)}" hidden><header><b>${esc(qna.title)}</b><button type="button" class="btn small" data-qna="new" hidden>새 대화</button><button type="button" class="icon-btn" data-qna="close" aria-label="닫기">×</button></header>
    <div class="qna-log" aria-live="polite"></div>
    <form><textarea rows="2" maxlength="1000" aria-label="질문" placeholder="수업 자료에서 궁금한 내용을 물어보세요"></textarea><button class="btn primary">보내기</button></form>
    <p class="qna-note">이름, 연락처, 환자·학생 정보는 입력하지 마세요. 질문은 답을 만들기 위해 Anthropic의 Claude로 전송됩니다. AI의 답은 틀릴 수 있으니 근거 자료를 확인합니다.</p></section>`);
  btn = document.getElementById('qnaBtn'); box = document.getElementById('qnaBox'); log = box.querySelector('.qna-log'); form = box.querySelector('form'); input = form.querySelector('textarea');
  btn.addEventListener('click', () => open(box.hidden));
  form.addEventListener('submit', e => { e.preventDefault(); if (busy) { busy.ctl.abort(); return; } const q = input.value.trim(); if (!q) return; input.value = ''; ask(q); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!busy) form.requestSubmit(); } });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  box.addEventListener('click', e => {
    if (e.target.closest('[data-ex]') && !busy) ask(e.target.closest('[data-ex]').textContent);
    if (e.target.closest('[data-qna=close]')) open(false);
    if (e.target.closest('[data-qna=new]')) { busy?.ctl.abort(); busy = null; turns = []; keep(sessionStorage, KEY, turns); draw(); input.focus(); }
    if (e.target.closest('[data-qna-go]') && innerWidth < 900) open(false);        // 휴대폰에서는 창을 닫아야 자료가 보입니다
  });
}
try {
  const r = await fetch(`${qna.api}?site=${course.slug}`);
  if (r.ok && (await r.json()).on) mount();
} catch { /* 답변 서버에 연결되지 않으면 버튼을 보이지 않습니다 */ }
