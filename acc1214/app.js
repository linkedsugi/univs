import { PLAN_EMAIL, APP_ID, VERSION, STORAGE_KEY, course, outputs, rules, sessions, submitRows, glossary, tools, toolNotes, files, links } from './data.js?v=20261215b';
import { gemini } from './gemini.js?v=20261215b';

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lbl = x => Array.isArray(x) ? x[0] : x;
const hint = x => Array.isArray(x) ? x[1] : '';
const bold = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const plain = s => String(s).replace(/\*\*/g, '');

// ───── 저장 ─────
function fresh() { return { app: APP_ID, version: VERSION, info: { org: '', name: '', track: '' }, v: {}, done: {}, showAll: false, savedAt: null }; }
let state = fresh();
let storageOK = true;
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) { const s = JSON.parse(raw); if (s && s.app === APP_ID && s.version === VERSION) state = Object.assign(fresh(), s); }
} catch { storageOK = false; }

let saveTimer;
function save(now = false) {
  state.savedAt = new Date().toISOString();
  const run = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); setStatus('이 브라우저에 저장됨', false); }
    catch { setStatus('저장 실패 · 파일로 백업해 주세요', true); }
  };
  clearTimeout(saveTimer);
  if (now) run(); else { setStatus('저장 중…', false); saveTimer = setTimeout(run, 250); }
}
function setStatus(t, bad) { const el = $('#saveStatus'); if (!el) return; el.textContent = t; el.classList.toggle('bad', bad); }

const val = id => state.v[id] ?? '';
function defaultsFor(sessionsList) {
  for (const s of sessionsList) for (const b of s.blocks) {
    if (b.k === 'form' && b.defaults) b.defaults.forEach((d, i) => { if (d && state.v[`${b.id}.${i}`] === undefined) state.v[`${b.id}.${i}`] = d; });
    if (b.k === 'table' && b.defaults) for (const [rc, d] of Object.entries(b.defaults)) { const [r, c] = rc.split('.'); const id = `${b.id}.${r}.${c}`; if (state.v[id] === undefined) state.v[id] = d; }
  }
}
defaultsFor(sessions);

// ───── 트랙 ─────
const trackName = { f: '교원 트랙', s: '직원 트랙' };
function visible(b) { if (!b.tr) return true; if (state.showAll || !state.info.track) return true; return b.tr === state.info.track; }

// ───── 블록 그리기 ─────
function input(id, label, opt = {}) {
  const v = val(id);
  if (opt.print) return `<div class="pv${v ? '' : ' empty'}">${v ? esc(v) : '　'}</div>`;
  if (opt.type === 'check') return `<input type="checkbox" data-f="${esc(id)}" aria-label="${esc(label)}" ${v ? 'checked' : ''}>`;
  if (opt.type === 'sel') return `<select data-f="${esc(id)}" aria-label="${esc(label)}"><option value="">선택</option>${opt.o.map(o => `<option ${v === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
  if (opt.type === 'area') return `<textarea data-f="${esc(id)}" aria-label="${esc(label)}" rows="${opt.rows || 2}" placeholder="${esc(opt.ph || '')}">${esc(v)}</textarea>`;
  return `<input type="text" data-f="${esc(id)}" aria-label="${esc(label)}" value="${esc(v)}" placeholder="${esc(opt.ph || '')}">`;
}
const trTag = b => b.tr ? `<span class="tr tr-${b.tr}">${trackName[b.tr]}</span>` : '';
function checkPrint(id) { return val(id) ? '☑' : '☐'; }

function blockHTML(b, sid, print = false) {
  if (!visible(b)) return '';
  switch (b.k) {
    case 'prompt': {
      const pid = `${sid}-${b.tr || 'all'}-${b.swap.length}`;
      return `<section class="prompt${b.tr ? ' tr-' + b.tr : ''}"><div class="prompt-head">${trTag(b)}<span class="badge">지시문 원문</span><span class="tool">${esc(b.tool)}</span></div>
        <pre class="prompt-text" id="p-${esc(pid)}">${esc(b.text)}</pre>
        <div class="prompt-foot"><span>바꿀 곳: <b>${esc(b.swap)}</b></span>${print ? '' : `<button class="btn small" data-copy-el="p-${esc(pid)}">원문 복사</button>`}</div></section>`;
    }
    case 'form': {
      const items = b.items.map((it, i) => {
        const id = `${b.id}.${i}`;
        const area = !b.compact;
        return `<div class="row"><label>${esc(lbl(it))}${hint(it) ? `<small>${esc(hint(it))}</small>` : ''}</label>${input(id, lbl(it), { type: area ? 'area' : 'text', print, rows: b.cards ? 2 : 3, ph: '' })}</div>`;
      }).join('');
      const sels = (b.selects || []).map(([l, o], j) => `<div class="row"><label>${esc(l)}</label>${print ? `<div class="pv">${esc(val(`${b.id}.s${j}`) || ' ')}</div>` : input(`${b.id}.s${j}`, l, { type: 'sel', o })}</div>`).join('');
      const checks = (b.checks || []).map((c, j) => print ? `<span class="pc">${checkPrint(`${b.id}.c${j}`)} ${esc(c)}</span>` : `<label class="chk">${input(`${b.id}.c${j}`, c, { type: 'check' })} ${esc(c)}</label>`).join('');
      return `<section class="card${b.tr ? ' tr-' + b.tr : ''}${b.compact ? ' compact' : ''}"><h3>${trTag(b)}${esc(b.title)}</h3><div class="rows">${items}${sels}</div>${checks ? `<div class="chks">${checks}</div>` : ''}${print ? '' : b.cards ? `<div data-dyn="rgc" data-arg="${esc(b.id)}"></div>` : NOSUM.has(b.id) ? '' : `<div data-dyn="frm" data-arg="${esc(b.id)}"></div>`}</section>`;
    }
    case 'table': {
      const head = `<tr><th scope="col">${/^\d+$/.test(b.rows[0]) ? '번호' : /주$/.test(b.rows[0]) ? '주차' : '항목'}</th>${b.cols.map(c => `<th scope="col">${esc(c.h)}</th>`).join('')}</tr>`;
      const body = b.rows.map((r, ri) => `<tr><th scope="row">${bold(r)}</th>${b.cols.map((c, ci) => {
        const id = `${b.id}.${ri}.${ci}`;
        if (c.t === 'ro') return `<td class="ro">${esc(b.ro[ri])}</td>`;
        if (c.t === 'check') return `<td class="c">${print ? checkPrint(id) : input(id, `${plain(r)} ${c.h}`, { type: 'check' })}</td>`;
        if (c.t === 'sel') return `<td>${print ? `<div class="pv">${esc(val(id) || ' ')}</div>` : input(id, `${plain(r)} ${c.h}`, { type: 'sel', o: c.o })}</td>`;
        return `<td>${input(id, `${plain(r)} ${c.h}`, { type: c.t === 'area' ? 'area' : 'area', rows: c.t === 'area' ? 2 : 1, print })}</td>`;
      }).join('')}</tr>`).join('');
      return `<section class="card${b.tr ? ' tr-' + b.tr : ''}"><h3>${trTag(b)}${esc(b.title)}</h3><div class="tw"><table class="in">${head}${body}</table></div>${b.id === 'd1p4diag' ? (print ? `<div class="print-sum">${levelText().replace(/\n/g, '<br>')}</div>` : '<div data-dyn="level"></div>') : print ? '' : `<div data-dyn="tbl" data-arg="${esc(b.id)}"></div>`}</section>`;
    }
    case 'checks':
      return `<section class="card"><h3>${esc(b.title)}</h3><div class="chks col">${b.items.map((c, i) => print ? `<span class="pc">${checkPrint(`${b.id}.${i}`)} ${esc(c)}</span>` : `<label class="chk">${input(`${b.id}.${i}`, c, { type: 'check' })} ${esc(c)}</label>`).join('')}</div></section>`;
    case 'info':
      if (print) return '';
      return `<section class="info"><h3>${esc(b.title)}</h3><div class="tw"><table class="ro-table"><tr>${b.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></section>`;
    case 'steps':
      if (print) return '';
      return `<section class="steps"><h3>${esc(b.title)}</h3><ol>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>`;
    case 'guide':
      if (print) return '';
      return `<section class="guide"><h3>실습 안내 <span>${esc(b.time)}</span></h3><p>${esc(b.how)}</p><div class="tw"><table class="ro-table"><tr><th>트랙</th><th>택1 · 고를 소재</th><th>완료 기준</th></tr>
        ${['f', 's'].filter(t => visible({ tr: t })).map(t => `<tr class="tr-${t}"><th>${t === 'f' ? '교원' : '직원'}</th><td>${esc(b[t][0])}</td><td>${esc(b[t][1])}</td></tr>`).join('')}</table></div></section>`;
    case 'refs':
      if (print) return '';
      return `<section class="refs"><h3>${esc(b.title)}</h3><div class="fgrid">${b.items.map(f => `<a class="fcard" href="${f.href}" target="_blank" rel="noopener"><span class="fmeta">${esc(f.meta)}</span><b>${esc(f.title)}</b><span>${esc(f.desc)}</span></a>`).join('')}</div></section>`;
    case 'note':
      if (print) return '';
      return `<p class="note${b.tone ? ' ' + b.tone : ''}">${esc(b.text)}</p>`;
    case 'copyline':
      if (print) return '';
      return `<section class="steps"><h3>${esc(b.title)}</h3>${b.items.map((x, i) => `<div class="copyline"><span id="cl-${sid}-${i}">${esc(x)}</span><button class="btn small" data-copy-el="cl-${sid}-${i}">복사</button></div>`).join('')}</section>`;
    case 'build':
      if (print || !visible(b)) return '';
      return `<div data-dyn="${b.id}"></div>`;
    case 'dyn':
      return print ? '' : `<div data-dyn="${b.id}"></div>`;
    case 'summary':
      if (print) return '';
      return `<section class="summary"><h3>${sid.startsWith('d1') ? '1일차' : '2일차'} 오늘의 세 문장</h3><ol>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>`;
    case 'submit':
      return submitTable(print);
    case 'chain':
      if (print) return '';
      return `<section class="card chain"><h3><span class="badge">새 채팅창</span>기획서·기술서 만들기 · 순서대로 붙여 넣기</h3>
        <p class="hint">Gemini 앱에서 <b>새 대화</b>를 열고 ①부터 하나씩 복사해 붙여 넣은 뒤 Enter를 누릅니다. AI의 답을 보고 다음 단계로 넘어갑니다. 내 트랙(${state.info.track ? trackName[state.info.track] : '시작하기에서 트랙을 고르세요'})에 맞는 문장이 자동으로 들어갑니다.</p>
        <div class="rows two"><div class="row"><label>기획서 제목 <small>⑦ 이메일 제목에 들어갑니다</small></label>${input('d1p4chain.title', '기획서 제목', { ph: '예: 협동조합론 3주차 사례 퀴즈 기획서' })}</div>
        <div class="row"><label>소속 · 이름 <small>시작하기의 내 정보에서 가져옵니다</small></label><div class="pv">${esc(state.info.org || '소속 미입력')} · ${esc(state.info.name || '이름 미입력')}</div></div></div>
        <div data-dyn="chain"></div></section>`;
  }
  return '';
}

function submitTable(print = false) {
  const t = state.info.track;
  return `<section class="card"><h3>제출 확인표</h3><div class="tw"><table class="in"><tr><th>결과물</th>${!t || state.showAll || t === 'f' ? '<th>교원 트랙</th>' : ''}${!t || state.showAll || t === 's' ? '<th>직원 트랙</th>' : ''}<th>형식</th><th>제출</th></tr>
    ${submitRows.map((r, i) => `<tr><th scope="row">${esc(r[0])}</th>${!t || state.showAll || t === 'f' ? `<td class="ro">${esc(r[1])}</td>` : ''}${!t || state.showAll || t === 's' ? `<td class="ro">${esc(r[2])}</td>` : ''}<td class="ro">${esc(r[3])}</td><td class="c">${print ? checkPrint(`submit.${i}`) : input(`submit.${i}`, `${r[0]} 제출`, { type: 'check' })}</td></tr>`).join('')}</table></div>
    <p class="note">트랙별 결과물은 수업 흐름에 따라 변동될 수 있습니다. 빠진 것은 4주 계획에 넣습니다. 제출 방법은 수업 중 강사 안내를 따릅니다.</p></section>`;
}

// ───── 살아 있는 도우미(입력하면 바로 바뀌는 칸) ─────
const v = id => (state.v[id] || '').trim();
function copyBox(title, text, emptyMsg, extra = '') {
  const id = 'dyn-' + Math.random().toString(36).slice(2, 8);
  if (!text.trim()) return emptyMsg ? `<div class="dyn empty"><strong>${esc(title)}</strong><p>${esc(emptyMsg)}</p></div>` : '';
  return `<div class="dyn"><div class="dyn-head"><strong>${esc(title)}</strong><span class="dyn-btns">${extra}<button class="btn small" data-copy-el="${id}">복사</button></span></div><pre id="${id}">${esc(text)}</pre></div>`;
}
// 블록 찾기
const BLOCKS = {}; for (const s of sessions) for (const b of s.blocks) if (b.id) BLOCKS[b.id] = b;
// 따로 조립 도우미가 있는 칸(중복 방지)
const NOSUM = new Set(['d1p6bug', 'd2p1order', 'd2p4skill', 'd2p5w', 'd2p6f']);
const LEVEL_NAMES = ['사람만', 'AI가 초안', '근거형 AI', '내가 만든 도구', '에이전트에 위임'];
const josa = (w, a, b) => { const c = (w || '').trim().slice(-1).charCodeAt(0); if (!(c >= 0xac00 && c <= 0xd7a3)) return a; return (c - 0xac00) % 28 ? a : b; };
function levelRows() {
  return [0, 1, 2, 3, 4].map(r => {
    const task = v(`d1p4diag.${r}.0`); if (!task) return null;
    const src = !!state.v[`d1p4diag.${r}.1`], chk = !!state.v[`d1p4diag.${r}.2`], undo = !!state.v[`d1p4diag.${r}.3`];
    const max = !undo ? 0 : (!src || !chk) ? 1 : 4;
    const ch = v(`d1p4diag.${r}.4`);
    return { r, task, src, chk, undo, max, chosen: ch === '' ? null : Number(ch), reason: v(`d1p4diag.${r}.5`) };
  }).filter(Boolean);
}
function levelText() {
  const rows = levelRows(); if (!rows.length) return '';
  const lines = rows.map((x, i) => {
    const cond = `근거 자료가 ${x.src ? '있고' : '없고'}, 결과를 ${x.chk ? '확인할 수 있으며' : '확인하기 어렵고'}, 틀렸을 때 ${x.undo ? '되돌릴 수 있습니다' : '되돌릴 수 없습니다'}`;
    const lv = x.chosen === null ? x.max : x.chosen;
    let s = `${i + 1}. ‘${x.task}’${josa(x.task, '은', '는')} ${cond}. 그래서 위임 ${lv}단계(${LEVEL_NAMES[lv]})로 정합니다.`;
    if (x.chosen === null) s = `${i + 1}. ‘${x.task}’${josa(x.task, '은', '는')} ${cond}. 판단 기준으로는 최대 ${x.max}단계(${LEVEL_NAMES[x.max]})까지 위임할 수 있습니다.`;
    if (x.reason) s += ` 이유: ${x.reason.replace(/[.。]\s*$/, '')}.`;
    if (x.chosen !== null && x.chosen > x.max) s += ` [확인 필요: 판단 기준으로는 최대 ${x.max}단계입니다.]`;
    return s;
  });
  const by = {}; rows.forEach(x => { const lv = x.chosen === null ? x.max : x.chosen; (by[lv] ||= []).push(x.task); });
  const sum = Object.keys(by).sort().map(k => `${k}단계(${LEVEL_NAMES[k]}): ${by[k].join(', ')}`).join(' / ');
  const zero = by[0] ? ` ${by[0].join(', ')}${josa(by[0][by[0].length - 1], '은', '는')} 사람이 직접 처리합니다.` : '';
  return `[위임 진단 요약] ${sum}.${zero}\n\n${lines.join('\n')}\n\n최종 판단과 책임은 사람에게 있으며, 성적·결재·발송처럼 되돌릴 수 없는 단계는 0단계로 둡니다.`;
}
function genericText(id) {
  const b = BLOCKS[id]; if (!b) return '';
  const fmt = (c, x) => c.t === 'check' ? (x ? '예' : '아니요') : x;
  if (b.k === 'table') {
    const out = b.rows.map((r, ri) => {
      const cells = b.cols.map((c, ci) => [c, c.t === 'ro' ? b.ro[ri] : state.v[`${b.id}.${ri}.${ci}`]]);
      const has = cells.some(([c, x]) => c.t !== 'ro' && c.t !== 'check' && String(x || '').trim()) || cells.some(([c, x]) => c.t === 'check' && x);
      if (!has) return null;
      const head = /^\d+$/.test(plain(r)) ? `${r}.` : `• ${plain(r)}`;
      return `${head} ${cells.filter(([c, x]) => c.t === 'check' || String(x || '').trim()).map(([c, x]) => `${c.h}: ${fmt(c, String(x ?? '').trim() || x)}`).join(' · ')}`;
    }).filter(Boolean);
    return out.length ? `[${b.title.replace(/^(교원|직원) 트랙 · /, '').split(' · ')[0].replace(/\s*\(워크북.*\)$/, '')}]\n${out.join('\n')}` : '';
  }
  if (b.k === 'form') {
    const out = b.items.map((it, i) => v(`${b.id}.${i}`) ? `${lbl(it)}: ${v(`${b.id}.${i}`)}` : null).filter(Boolean);
    (b.selects || []).forEach(([l], j) => { if (v(`${b.id}.s${j}`)) out.push(`${l}: ${v(`${b.id}.s${j}`)}`); });
    (b.checks || []).forEach((c, j) => { if (state.v[`${b.id}.c${j}`]) out.push(`☑ ${c}`); });
    return out.length ? `[${b.title.replace(/^(교원|직원) 트랙 · /, '').replace(/\s*\(워크북.*\)$/, '')}]\n${out.join('\n')}` : '';
  }
  return '';
}
const dyn = {
  rgc(k) {
    return [Number(k.slice(-1)) - 1].map(i => {
      const parts = [['역할', v(`${k}.0`)], ['목표', v(`${k}.1`)], ['맥락', v(`${k}.2`)], ['형식·제약', v(`${k}.3`)], ['추가', v(`${k}.4`)]].filter(p => p[1]);
      return copyBox(`카드 ${i + 1} · 완성된 지시문`, parts.map(p => p[0] === '역할' ? `당신은 ${p[1].replace(/^당신은\s*/, '')}` : p[0] === '추가' ? p[1] : `${p[0]}: ${p[1]}`).join('\n'), '칸을 채우면 Gemini 앱에 붙여 넣을 지시문이 여기에 만들어집니다.');
    }).join('');
  },
  level() {
    const t = levelText();
    const tgt = state.info.track === 's' ? 'd1p4s' : 'd1p4f';
    const extra = t ? `<button class="btn small" data-act="putLevel" data-to="${tgt}">${state.info.track === 's' ? '기술서' : '기획서'} 3번 칸에 넣기</button>` : '';
    const warn = levelRows().filter(x => x.chosen !== null && x.chosen > x.max).map(x => `<li class="warn">‘${esc(x.task)}’: 판단 기준으로는 최대 ${x.max}단계입니다. 단계를 낮추세요.</li>`).join('');
    return copyBox('정리된 문장 · 위임 진단', t, '하는 일을 쓰고 세 가지를 체크하면, 행마다 “○○은 근거 자료가 있고 … 그래서 위임 ○단계로 정합니다. 이유: …” 문장과 전체 요약이 여기에 만들어집니다.', extra) + (warn ? `<div class="dyn"><ul>${warn}</ul></div>` : '');
  },
  chain() {
    const f = state.info.track !== 's';
    const doc = f ? '기획서' : '기술서';
    const memo = f ? genericText('d1p1f') : genericText('d1p1s');
    const diag = levelText();
    const six = f ? ['교과목·차시·대상 학생', '차시 목표와 지금 문제', 'AI 활용 장면(단계별 위임 단계)', '학생 활동과 결과물', '확인 방법과 AI 사용 표시', 'AI에 넣지 않을 정보']
      : ['업무 이름·담당 부서·주기', '업무 단계와 걸리는 시간', '단계별 위임 단계', '단계별 확인 방법', '기대 효과(시간·오류)', 'AI에 넣지 않을 정보'];
    const subj = `${state.info.org || '[학과/부서]'} ${state.info.name || '[이름]'}, ${v('d1p4chain.title') || '[기획서 제목]'}`;
    const steps = [
      ['목표', f ? '수업 시간에 특정 과목에서 진행되는 수업 내용의 일부를 AI로 어떻게 활용할 것인지 살펴보려고 해.' : '행정업무에서 반복되는 일을 AI에 어떻게 위임할 것인지 살펴보려고 해.'],
      ['내용 · 앞에서 작성한 것', `아래는 내가 앞에서 정리한 ${f ? '교과목 차시' : '반복 업무'}와 위임 진단이야.\n\n${memo || (f ? '[1교시 차시 메모: 교과목·차시, 차시 주제, 지금 수업 방식, 학생이 어려워하는 부분, 바라는 변화]' : '[1교시 반복 업무 3가지: 업무 이름, 단계, 걸리는 시간, 틀리면 안 되는 단계]')}\n\n${diag || '[4교시 위임 진단 표의 정리된 문장]'}`],
      [`지식 입력 · ${doc} 6칸이란?`, `${f ? '교과목 AI 접목 기획서' : '업무 AI 접목 기술서'}는 다음 6칸으로 씁니다.\n${six.map((x, i) => `${i + 1}. ${x}`).join('\n')}`],
      ['지식 입력 · 위임 단계란?', `AI에 일을 어디까지 위임하는지는 0~4단계로 나눠.\n0단계 사람만: AI를 쓰지 않고 사람이 판단 (예: 성적 부여, 결재, 발송)\n1단계 AI가 초안: AI가 초안을 쓰고 사람이 되묻기·새 대화로 확인\n2단계 근거형 AI: 올린 자료만 보고 답하고, 근거와 ‘자료에 없음’으로 확인\n3단계 내가 만든 도구: 웹앱·스킬로 반복하고, 시험 사례·사용 기록으로 확인\n4단계 에이전트에 위임: 계획을 세워 조사·정리하고, 계획 승인과 검수표로 확인\n\n판단 기준 3가지 중 하나라도 ‘아니요’이면 단계를 낮춰.\n1) 근거 자료가 있는가 → 아니요면 1단계 이하\n2) 결과를 확인할 수 있는가 → 아니요면 1단계 이하\n3) 틀렸을 때 되돌릴 수 있는가(성적·결재·발송·시스템 입력) → 아니요면 0단계`],
      ['질문 받으며 6칸 채우기', `위에 나의 [${f ? '교과목 차시' : '반복 업무'}] 정리를 입력했어.\n워크북의 [${doc}] 6칸을 채우려고 해. 칸마다 나에게 질문을 한 번에 하나씩 해 줘.\n단계마다 위임 단계(0~4)를 제안하되, 판단 기준 3가지(근거 자료, 확인 가능성, 되돌릴 수 있는지)로 이유를 적어 줘.\n마지막에 1쪽 분량의 표로 정리해 줘. 성적·결재·발송 단계는 0단계로 둬.`],
      ['PDF로 만들기', `잘했어. 이제 작성된 내용으로 내 ${f ? '교과목' : '업무'}의 AI 적용 ${doc}를 만들어서 PDF로 저장해 줘.${v('d1p4chain.title') ? `\n제목은 ‘${v('d1p4chain.title')}’로 해 줘.` : ''}`],
      ['이메일로 보내기', `${doc}를 아래 이메일로 보내 줘.\n받는 사람: ${PLAN_EMAIL}\n제목: ${subj}`]
    ];
    const mail = `mailto:${PLAN_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(`${doc} PDF를 첨부합니다.\n\n${state.info.org || ''} ${state.info.name || ''}`)}`;
    return steps.map(([t, x], i) => { const id = `chain-${i}`; return `<div class="chain-step"><div class="dyn-head"><strong><span class="num">${'①②③④⑤⑥⑦'[i]}</span> ${esc(t)}</strong><span class="dyn-btns">${i === 6 ? `<a class="btn small" href="${esc(mail)}">메일 앱으로 쓰기</a>` : ''}<button class="btn small" data-copy-el="${id}">복사</button></span></div><pre id="${id}">${esc(x)}</pre></div>`; }).join('')
      + `<p class="hint">⑥에서 PDF가 바로 만들어지지 않으면 결과 표를 복사해 문서에 붙여 넣고 PDF로 저장합니다. ⑦은 Gemini가 메일을 보내지 못하면 「메일 앱으로 쓰기」를 눌러 제목이 채워진 메일에 PDF를 첨부해 보냅니다.</p>`;
  },
  tbl(id) { return copyBox('정리된 글', genericText(id), ''); },
  frm(id) { return copyBox('정리된 글', genericText(id), ''); },
  bug() {
    const t = [v('d1p6bug.0') && `${v('d1p6bug.0')}했더니`, v('d1p6bug.1') && `${v('d1p6bug.1')}.`, v('d1p6bug.2') && `원래는 ${v('d1p6bug.2')}를 기대했습니다.`, v('d1p6bug.3') && `오류 문구: ${v('d1p6bug.3')}`].filter(Boolean).join(' ');
    return copyBox('AI에게 보낼 증상 문장', t, '세 칸을 채우면 AI Studio에 붙여 넣을 증상 문장이 만들어집니다.');
  },
  order() {
    const L = ['목표', '자료', '단계', '결과물 형식', '확인 지점'];
    const t = L.map((l, i) => v(`d2p1order.${i}`) ? `## ${l}\n${v(`d2p1order.${i}`)}` : '').filter(Boolean).join('\n\n');
    const missing = L.filter((l, i) => !v(`d2p1order.${i}`));
    return copyBox(`태스크 입력창에 붙여 넣을 작업 지시서${missing.length && t ? ` · 빈칸: ${missing.join(', ')}` : ''}`, t ? t + '\n\n결과는 파일이 아니라 대화창 안의 표로 보여 주세요.' : '', '다섯 칸을 채우면 Task에 붙여 넣을 지시서가 만들어집니다.');
  },
  skill() {
    const t = [v('d2p4skill.2') && `## 순서\n${v('d2p4skill.2')}`, v('d2p4skill.3') && `## 꼭 지킬 것\n${v('d2p4skill.3')}`, v('d2p4skill.4') && `## 결과 형식\n${v('d2p4skill.4')}`].filter(Boolean).join('\n\n');
    return copyBox(`스킬 지시문 칸에 넣을 글${v('d2p4skill.0') ? ` · 이름: ${v('d2p4skill.0')}` : ''}`, t, '지시문 세 칸을 채우면 제목·목록으로 정리된 스킬 지시문이 만들어집니다.');
  },
  w4() {
    const L = ['누가', '언제', '무엇이', '왜'];
    const t = L.map((l, i) => v(`d2p5w.${i}`) ? `- ${l}: ${v(`d2p5w.${i}`)}` : '').filter(Boolean).join('\n');
    const fb = [v('d1p7get.1') && `- 좋은 점: ${v('d1p7get.1')}`, v('d1p7get.2') && `- 고칠 점: ${v('d1p7get.2')}`].filter(Boolean).join('\n');
    return copyBox('원문의 [4W 기획서, 짝에게 받은 의견] 자리에 넣을 글', [t && `[4W 기획서]\n${t}`, fb && `[짝에게 받은 의견]\n${fb}`].filter(Boolean).join('\n\n'), '4W를 채우면 1일차 7교시에 받은 의견과 묶어 붙여 넣을 글이 만들어집니다.');
  },
  syllabus() {
    const t = [v('d2p6f.0') && `(허용) ${v('d2p6f.0')}`, v('d2p6f.1') && `(공개) ${v('d2p6f.1')}`, v('d2p6f.2') && `(검증) ${v('d2p6f.2')}`].filter(Boolean).join(' ');
    return copyBox('허용·공개·검증으로 엮은 규칙 초안', t ? `이 과목의 AI 사용 규칙: ${t}` : '', '허용·공개·검증 칸을 채우면 강의계획서 문단의 초안이 만들어집니다.');
  },
  verdict() {
    const c = { 통과: 0, 보완: 0, 삭제: 0 }; let n = 0;
    for (let r = 0; r < 6; r++) { const x = v(`d2p3chk.${r}.3`); if (x) { c[x]++; n++; } }
    return `<div class="dyn"><strong>판정 ${n} / 5개 이상</strong><p>통과 ${c.통과} · 보완 ${c.보완} · 삭제 ${c.삭제}${n >= 5 ? ' ✓ 완료 기준을 채웠습니다.' : ''}</p></div>`;
  }
};
function refreshDyn() { $$('[data-dyn]').forEach(el => { const f = dyn[el.dataset.dyn]; if (f) el.innerHTML = f(el.dataset.arg); }); }

// ───── 화면 ─────
function filled(s) {
  let total = 0, n = 0;
  for (const b of s.blocks) {
    if (!visible(b)) continue;
    if (b.k === 'form') b.items.forEach((_, i) => { total++; if (v(`${b.id}.${i}`)) n++; });
    if (b.k === 'table') b.rows.forEach((_, r) => b.cols.forEach((c, ci) => { if (c.t === 'ro' || c.t === 'check') return; if (ci === 0) { total++; if (v(`${b.id}.${r}.${ci}`)) n++; } }));
  }
  return { n, total };
}

function sidebar(route) {
  const day = d => sessions.filter(s => s.day === d).map(s => {
    const f = filled(s);
    return `<a class="nav-link${route === s.id ? ' active' : ''}" href="#${s.id}"><span class="pn">${s.period}</span><span class="nt">${esc(s.title)}</span>${state.done[s.id] ? '<span class="ok" title="완료">✓</span>' : f.n ? `<span class="cnt">${f.n}</span>` : ''}</a>`;
  }).join('');
  $('#sidebar').innerHTML = `<button class="icon-btn mobile-only close" data-act="menu" aria-label="목차 닫기">×</button>
    <a class="brand" href="#home"><img src="assets/cocc-logo.png" alt="COCC"><span>농협대학교<br><b>AI 기초 교육 워크북</b></span></a>
    <a class="nav-link home${route === 'home' ? ' active' : ''}" href="#home">시작하기 · 내 정보</a>
    <div class="nav-label">DAY 1 · 12. 14.(월) · 지시·근거·웹앱</div>${day(1)}
    <div class="nav-label">DAY 2 · 12. 15.(화) · 위임·검수·적용</div>${day(2)}
    <a class="nav-link${route === 'gemini' ? ' active' : ''}" href="#gemini"><span class="pn">+</span><span class="nt">Gemini 에이전트 소개와 실습</span></a>
    <div class="nav-label">모아 보기</div>
    <a class="nav-link${route === 'all' ? ' active' : ''}" href="#all">내 기록 전체 · 인쇄·저장</a>
    <a class="nav-link${route === 'files' ? ' active' : ''}" href="#files">수업 자료·참고자료</a>
    <a class="nav-link${route === 'tools' ? ' active' : ''}" href="#tools">도구 조건 · 용어집</a>`;
}

function home() {
  const t = state.info.track;
  return `<section class="hero"><div class="eyebrow">농협대학교 · 교원·직원 AI 교육</div><h1>${esc(course.title)}</h1><p class="lead">${esc(course.sub)}</p><p class="meta">${esc(course.dates)} · ${esc(course.contact)}</p></section>
  <section class="card me"><h3>내 정보 · 이 브라우저에만 저장됩니다</h3><div class="rows two">
    <div class="row"><label for="i-org">소속(학과·부서)</label><input id="i-org" data-info="org" value="${esc(state.info.org)}"></div>
    <div class="row"><label for="i-name">이름</label><input id="i-name" data-info="name" value="${esc(state.info.name)}"></div></div>
    <div class="track-pick" role="radiogroup" aria-label="트랙"><span>트랙</span>
      <button class="pill${t === 'f' ? ' on' : ''}" data-track="f" role="radio" aria-checked="${t === 'f'}">교원 트랙</button>
      <button class="pill${t === 's' ? ' on' : ''}" data-track="s" role="radio" aria-checked="${t === 's'}">직원 트랙</button></div>
    <p class="hint">트랙을 고르면 내 트랙의 칸만 보입니다. 공통 칸은 모두 씁니다. 개인 Google 계정으로 실습합니다(학교 계정 아님).</p>
    <div class="actions"><a class="btn primary" href="#d1p1">1일차 1교시부터 시작 →</a></div></section>
  <section class="card"><h3>이틀 동안 만드는 결과물 다섯 가지</h3><div class="tw"><table class="ro-table"><tr><th>번호</th><th>결과물</th><th>교원 트랙</th><th>직원 트랙</th><th>교시</th></tr>
    ${outputs.map(o => { const s = sessions.find(x => x.id === o[4]); return `<tr><td>${o[0]}</td><td><b>${esc(o[1])}</b></td><td>${esc(o[2])}</td><td>${esc(o[3])}</td><td><a href="#${o[4]}">${s.day}일차 ${s.period}교시</a></td></tr>`; }).join('')}</table></div>
    <p class="note">앞 교시의 결과물이 다음 교시의 재료가 됩니다. 결과물을 못 만들었으면 강사 예시 자료로 다음 단계를 진행합니다.</p></section>
  <section class="card"><h3>시간표 · 교시마다 50분 수업, 10분 휴식 · 점심 12:00~13:00</h3><div class="sched">${[1, 2].map(d => `<div><h4>${d}일차 · 2026. 12. ${d === 1 ? '14.(월)' : '15.(화)'}</h4><ol>${sessions.filter(s => s.day === d).map(s => `<li><a href="#${s.id}"><span class="tm">${s.time.split('~')[0]}</span>${esc(s.title)}</a></li>`).join('')}</ol></div>`).join('')}</div></section>
  <section class="card"><h3>실습 규칙</h3><ul class="rules">${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>
  <section class="card"><h3>이 웹 워크북 쓰는 법</h3><ul class="rules">
    <li>쓰는 내용은 서버로 보내지 않고 <b>이 브라우저에만</b> 자동 저장됩니다. 다른 컴퓨터로 옮길 때는 위의 「저장 · 관리」에서 백업 파일을 내려받아 불러옵니다.</li>
    <li>교시 화면의 「지시문 원문」은 복사 버튼으로 그대로 붙여 넣고 <b>[ ]</b>만 바꿉니다.</li>
    <li>칸을 채우면 아래에 <b>붙여 넣을 완성 문장</b>(지시문 카드, 작업 지시서, 스킬 지시문 등)이 자동으로 만들어집니다.</li>
    <li>마지막에 「내 기록 전체」에서 PDF로 저장하거나 Word 파일로 받아 제출 자료에 씁니다.</li>
    <li>공용 PC에서는 수업이 끝나면 「저장 · 관리 › 모두 지우기」를 누릅니다.</li></ul></section>`;
}

function sessionPage(s, print = false) {
  const idx = sessions.indexOf(s);
  const prev = sessions[idx - 1], next = sessions[idx + 1];
  const wb = s.wb.map(n => `<a href="files/acc1214-workbook.pdf#page=${n + 2}" target="_blank" rel="noopener">워크북 ${n}쪽</a>`).join(' · ');
  const head = `<header class="ph"><div class="eyebrow">${s.day}일차 · ${s.period}교시 · ${esc(s.time)}</div><h1>${esc(s.title)}</h1>
    ${print ? '' : `<div class="ph-links">${wb} · <a href="files/acc1214-slides-day${s.day}.pdf#page=${s.slide}" target="_blank" rel="noopener">슬라이드 ${s.slide}쪽부터</a></div>
    <div class="gmo"><div><span>목표</span>${esc(s.goal)}</div><div><span>핵심 메시지</span>${esc(s.message)}</div><div><span>이번 결과물</span>${esc(s.output)}</div></div>`}</header>`;
  const body = s.blocks.map(b => blockHTML(b, s.id, print)).join('');
  if (print) return `<article class="print-session">${head}${body}</article>`;
  const showTog = s.blocks.some(b => b.tr) && state.info.track ? `<label class="chk tog"><input type="checkbox" data-act="showAll" ${state.showAll ? 'checked' : ''}> 다른 트랙 칸도 보기</label>` : '';
  return `${head}${showTog}<div class="blocks">${body}</div>
    <div class="page-bottom"><button class="btn${state.done[s.id] ? ' done' : ''}" data-act="done" data-sid="${s.id}">${state.done[s.id] ? '✓ 이 교시 완료 · 취소' : '이 교시 완료 표시'}</button>
    <div class="pager">${prev ? `<a class="btn" href="#${prev.id}">← ${prev.day}일차 ${prev.period}교시</a>` : '<a class="btn" href="#home">← 시작하기</a>'}${next ? `<a class="btn primary" href="#${next.id}">${next.day}일차 ${next.period}교시 →</a>` : '<a class="btn primary" href="#all">내 기록 전체 →</a>'}</div></div>`;
}

function allPage() {
  const who = `${esc(state.info.org || '소속 미입력')} · ${esc(state.info.name || '이름 미입력')} · ${state.info.track ? trackName[state.info.track] : '트랙 미선택'}`;
  return `<header class="ph"><div class="eyebrow">MY RECORD</div><h1>내 기록 전체</h1><p>${who}</p>
    <div class="actions no-print"><button class="btn primary" data-act="print">PDF로 저장 · 인쇄</button><button class="btn" data-act="word">Word 파일로 받기</button><button class="btn" data-act="tools">백업 · 불러오기</button></div>
    <p class="hint no-print">PDF로 저장: 인쇄 창에서 대상을 「PDF로 저장」으로 고릅니다. 머리글·바닥글을 끄면 깔끔합니다.</p></header>
    <div class="progress no-print">${sessions.map(s => { const f = filled(s); return `<a href="#${s.id}" class="pg${state.done[s.id] ? ' ok' : ''}"><span>${s.day}-${s.period}</span><i style="width:${f.total ? Math.round(f.n / f.total * 100) : 0}%"></i></a>`; }).join('')}</div>
    <div id="printArea">${printDoc()}</div>`;
}
function printDoc() {
  const who = `${esc(state.info.org)} ${esc(state.info.name)}${state.info.track ? ' · ' + trackName[state.info.track] : ''}`;
  return `<div class="print-cover"><img src="assets/cocc-logo.png" alt="COCC" width="140"><h1>농협대학교 교원·직원 AI 기초 교육(TTT) · 나의 워크북</h1><p>${who}</p><p>${esc(course.dates)}</p></div>${sessions.map(s => sessionPage(s, true)).join('')}`;
}

function filesPage() {
  return `<header class="ph"><div class="eyebrow">DOWNLOADS</div><h1>수업 자료 · 참고자료</h1><p>모두 PDF로 열립니다. 수업 중에는 새 탭에 열어 두고 씁니다.</p></header>
  ${files.map(g => `<section class="files"><h2>${esc(g.group)}</h2><div class="fgrid">${g.items.map(f => `<a class="fcard" href="${f.href}" target="_blank" rel="noopener"><span class="fmeta">${esc(f.meta)}</span><b>${esc(f.title)}</b><span>${esc(f.desc)}</span></a>`).join('')}</div></section>`).join('')}
  <section class="files"><h2>공식 사이트</h2><div class="fgrid">${links.map(l => `<a class="fcard link" href="${l.href}" target="_blank" rel="noopener"><span class="fmeta">외부 링크</span><b>${esc(l.title)}</b><span>${esc(l.desc)}</span></a>`).join('')}</div></section>`;
}

function toolsPage() {
  return `<header class="ph"><div class="eyebrow">TOOLS & TERMS</div><h1>도구 조건 · 용어집</h1><p>2026. 11. 30. 기준으로 정리했습니다. 도구 화면과 조건은 바뀔 수 있으니 수업 당일 강사 안내를 따릅니다.</p></header>
  <section class="card"><h3>사용 도구</h3><div class="tw"><table class="ro-table"><tr><th>유형</th><th>사용 도구</th><th>이용 조건</th><th>사용 방식</th><th>쓰는 교시</th></tr>${tools.map(r => `<tr>${r.map((c, i) => `<td>${i === 1 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></section>
  <section class="card"><h3>계정과 보안</h3><ul class="rules">${toolNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>
  <section class="card"><h3>용어집</h3><div class="tw"><table class="ro-table"><tr><th>용어</th><th>뜻</th><th>처음 나오는 곳</th></tr>${glossary.map(g => `<tr><td><b>${esc(g[0])}</b></td><td>${esc(g[1])}</td><td>${esc(g[2])}</td></tr>`).join('')}</table></div></section>`;
}

function geminiPage() {
  const g = gemini;
  const trLabel = t => t === 'f' ? '<span class="tr tr-f">교원</span>' : t === 's' ? '<span class="tr tr-s">직원</span>' : '<span class="tr ga-all">공통</span>';
  const ex = g.exercises.map(e => `<section class="card ga-ex" id="${e.id}"><h3><span class="badge">${esc(e.no)}</span>${trLabel(e.tr)}${esc(e.title)}</h3>
    <p class="ga-meta"><span>소요 ${esc(e.time)}</span><span>연결: ${esc(e.apps)}</span></p><p>${esc(e.desc)}</p>
    ${e.prompts.map((p, i) => blockHTML({ k: 'prompt', ...p }, `${e.id}-${i}`)).join('')}
    ${e.examples ? `<div class="ga-box"><b>바꿔 쓰는 예시</b><ul>${e.examples.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="ga-two"><div class="ga-box"><b>완료 기준</b><p>${esc(e.done)}</p></div><div class="ga-box"><b>막힐 때</b><p>${esc(e.stuck)}</p></div></div></section>`).join('');
  return `<header class="ph"><div class="eyebrow">2일차 추가 자료 · NEW</div><h1>${esc(g.title)}</h1><p>${esc(g.lead)}</p><p class="hint">${esc(g.basis)}</p>
    <div class="actions"><a class="btn primary" href="${g.pdf.href}" target="_blank" rel="noopener">${esc(g.pdf.title)} 받기 (${esc(g.pdf.meta)})</a><a class="btn" href="https://gemini.google.com" target="_blank" rel="noopener">Gemini 앱 열기</a></div></header>
  <section class="card"><h3>Gemini 에이전트란</h3><p>${esc(g.what)}</p><ul class="rules">${g.diff.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <figure class="ga-fig"><img src="assets/gemini/blog.jpg" alt="Google 블로그의 Gemini 에이전트 발표 화면" loading="lazy"><figcaption>Google 블로그 발표(2026. 12. 14.) · 2026. 12. 15. 캡처</figcaption></figure></section>
  <section class="card"><h3>주요 기능</h3><div class="ga-shots">${g.shots.map(s => `<figure class="ga-fig"><img src="${s.src}" alt="${esc(s.title)} 예시 화면" loading="lazy"><figcaption><b>${esc(s.title)}</b> ${esc(s.cap)}</figcaption></figure>`).join('')}</div><p class="note">${esc(g.shotSource)}</p></section>
  <section class="card"><h3>이용 조건</h3><div class="tw"><table class="ro-table"><tr><th>항목</th><th>내용</th></tr>${g.conditions.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</table></div>
    <figure class="ga-fig"><img src="assets/gemini/faq.jpg" alt="소개 페이지 FAQ의 제공 대상 안내" loading="lazy"><figcaption>소개 페이지 FAQ: 만 18세 이상 개인 Google 계정, 4개국 무료 순차 제공 · 2026. 12. 15. 캡처</figcaption></figure></section>
  <section class="card ga-warn"><h3>에이전트 탭이 보이지 않을 때</h3><ol>${g.fallback.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
  <section class="steps"><h3>사전 준비 · 10분</h3><ol>${g.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>
  ${ex}
  <section class="info"><h3>운영안</h3><div class="tw"><table class="ro-table"><tr><th>길이</th><th>진행</th></tr>${g.run.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`).join('')}</table></div></section>
  <section class="card"><h3>안전 원칙</h3><ul class="rules">${g.safety.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  <section class="files"><h2>출처</h2><div class="fgrid">${g.sources.map(l => `<a class="fcard link" href="${l.href}" target="_blank" rel="noopener"><span class="fmeta">외부 링크</span><b>${esc(l.title)}</b></a>`).join('')}</div></section>`;
}

function route() { const h = location.hash.replace('#', '') || 'home'; return h; }
function render() {
  const r = route();
  sidebar(r);
  const s = sessions.find(x => x.id === r);
  $('#main').innerHTML = s ? sessionPage(s) : r === 'all' ? allPage() : r === 'files' ? filesPage() : r === 'tools' ? toolsPage() : r === 'gemini' ? geminiPage() : home();
  $('#trackBadge').textContent = state.info.track ? trackName[state.info.track] : '트랙 미선택';
  document.title = `${s ? `${s.day}일차 ${s.period}교시 · ` : r === 'gemini' ? 'Gemini 에이전트 · ' : ''}AI 기초 교육 워크북 · 농협대학교`;
  refreshDyn();
}

// ───── 이벤트 ─────
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.f) { state.v[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; save(); refreshDyn(); updateNavCounts(); }
  if (t.dataset.info) { state.info[t.dataset.info] = t.value; save(); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.f && (t.tagName === 'SELECT' || t.type === 'checkbox')) { state.v[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.value; save(); refreshDyn(); } if (t.dataset.act === 'showAll') { state.showAll = t.checked; save(); render(); } });
function updateNavCounts() { clearTimeout(updateNavCounts.t); updateNavCounts.t = setTimeout(() => sidebar(route()), 600); }

async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); }
  catch { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  if (btn) { const o = btn.textContent; btn.textContent = '복사됨 ✓'; setTimeout(() => btn.textContent = o, 1400); }
  toast('복사했습니다. 붙여 넣고 [ ]를 바꿉니다.');
}
let toastT; function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400); }

document.addEventListener('click', e => {
  const b = e.target.closest('button,[data-act]'); if (!b) return;
  if (b.dataset.copyEl) { copyText($('#' + b.dataset.copyEl).textContent, b); return; }
  if (b.dataset.track) { state.info.track = b.dataset.track; state.showAll = false; save(true); render(); return; }
  const a = b.dataset.act;
  if (a === 'menu') { document.body.classList.toggle('menu-open'); return; }
  if (a === 'done') { state.done[b.dataset.sid] = !state.done[b.dataset.sid]; save(true); render(); return; }
  if (a === 'putLevel') { const id = `${b.dataset.to}.2`; const t = levelText(); const put = () => { state.v[id] = t; save(true); render(); toast('기획서·기술서 3번 칸에 넣었습니다.'); }; if (v(id) && v(id) !== t) { if (confirm('3번 칸에 이미 쓴 내용이 있습니다. 정리된 문장으로 바꿀까요?')) put(); } else put(); return; }
  if (a === 'print') { window.print(); return; }
  if (a === 'word') { exportWord(); return; }
  if (a === 'tools') { toolsDialog(); return; }
});
$('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));
$('#toolsBtn').addEventListener('click', toolsDialog);
window.addEventListener('hashchange', () => { document.body.classList.remove('menu-open'); render(); window.scrollTo(0, 0); });

function stamp() { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; }
function fileBase() { return `농협대_AI교육워크북_${(state.info.name || '이름').replace(/[\\/:*?"<>|\s]/g, '')}_${stamp()}`; }
function download(content, name, type) { const url = URL.createObjectURL(new Blob([content], { type })); const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function exportWord() {
  const css = `body{font-family:'맑은 고딕',sans-serif;font-size:10.5pt}h1{font-size:16pt;color:#1B2C54}h3{font-size:11pt;color:#1B2C54;border-bottom:1px solid #7E7F7F}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px;vertical-align:top;text-align:left}th{background:#e8edf5}.pv{white-space:pre-wrap}.print-session{page-break-before:always}.eyebrow{color:#7E7F7F;font-size:9pt}`;
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><style>${css}</style></head><body>${printDoc().replace(/<img[^>]*>/g, '')}</body></html>`;
  download('﻿' + html, `${fileBase()}.doc`, 'application/msword');
  toast('Word 파일을 내려받았습니다.');
}
function toolsDialog() {
  const d = $('#dialog');
  d.innerHTML = `<h2>저장 · 관리</h2><p>입력할 때마다 이 브라우저에 자동 저장됩니다. 다른 컴퓨터로 옮기려면 백업 파일을 내려받아 그 컴퓨터에서 불러옵니다.</p>
    <div class="tool-grid"><button class="btn" data-d="backup">↓ 백업 파일 받기</button><button class="btn" data-d="import">↑ 백업 파일 불러오기</button><button class="btn" data-d="word">Word로 받기</button><button class="btn danger" data-d="reset">모두 지우기</button></div>
    <div class="dialog-actions"><button class="btn primary" data-d="close">닫기</button></div>`;
  d.showModal();
}
$('#dialog').addEventListener('click', e => {
  const k = e.target.dataset.d; if (!k) { if (e.target === $('#dialog')) $('#dialog').close(); return; }
  if (k === 'close') $('#dialog').close();
  if (k === 'backup') { save(true); download(JSON.stringify(state, null, 2), `${fileBase()}.json`, 'application/json'); toast('백업 파일을 내려받았습니다.'); }
  if (k === 'import') $('#importFile').click();
  if (k === 'word') exportWord();
  if (k === 'reset') { if (confirm('이 브라우저에 저장된 내용을 모두 지울까요? 되돌릴 수 없습니다. 필요하면 먼저 백업 파일을 받으세요.')) { state = fresh(); defaultsFor(sessions); save(true); $('#dialog').close(); location.hash = '#home'; render(); toast('모두 지웠습니다.'); } }
});
$('#importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    if (f.size > 2_000_000) throw Error('2MB 이하 파일만 불러옵니다.');
    const s = JSON.parse(await f.text());
    if (!s || s.app !== APP_ID || s.version !== VERSION || typeof s.v !== 'object') throw Error('이 워크북의 백업 파일이 아닙니다.');
    const clean = fresh();
    clean.info = { org: String(s.info?.org || '').slice(0, 200), name: String(s.info?.name || '').slice(0, 100), track: ['f', 's'].includes(s.info?.track) ? s.info.track : '' };
    for (const [k, x] of Object.entries(s.v)) if (/^[\w.]+$/.test(k) && (typeof x === 'string' || typeof x === 'boolean')) clean.v[k] = typeof x === 'string' ? x.slice(0, 20000) : x;
    for (const [k, x] of Object.entries(s.done || {})) if (/^d[12]p[1-7]$/.test(k)) clean.done[k] = !!x;
    state = clean; save(true); $('#dialog').close(); render(); toast('백업 파일을 불러왔습니다.');
  } catch (err) { toast(err.message || '불러오지 못했습니다.'); }
});

if (!storageOK) setStatus('이 브라우저는 자동 저장이 막혀 있습니다 · 백업 파일을 쓰세요', true);
else setStatus(state.savedAt ? '이 브라우저에 저장됨' : '입력하면 자동 저장', false);
render();
