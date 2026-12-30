// 대학 교육 웹 워크북 공용 엔진
// 학교마다 다른 값은 data.js · notes.js · gemini.js 에만 씁니다. 이 파일은 tools/workbook-site/engine/ 에서 고치고 sync.mjs 로 각 사이트에 복사합니다.
import { APP_ID, VERSION, STORAGE_KEY, course, outputs, rules, sessions, submitRows, chain, glossary, tools, toolNotes, files, bundle, links } from './data.js?v=20261231b';
import * as data from './data.js?v=20261231b';                // 없어도 되는 값(intro)은 여기서 읽습니다
import { notes } from './notes.js?v=20261231b';
import { gemini } from './gemini.js?v=20261231b';
import { noteHTML, videoCard } from './notes-render.js?v=20261231b';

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
const TRACKS = course.tracks || null;                 // { f: '교원 트랙', s: '직원 트랙' } 또는 null(트랙 없음)
const trackName = TRACKS || {};
const trackShort = t => (trackName[t] || '').replace(/ 트랙$/, '');
const videos = data.videos || null;                   // 참고 영상(선택): data.js 의 videos
const videosOf = id => videos?.sessions[id] || [];
const short = course.menu === 'short';                // 짧은 메뉴(선택): 날짜별로 접고, 참고자료는 자료실 한 화면에 모읍니다
const prep = data.prep || null;                       // 교육 전 사전준비 화면(선택): data.js 의 prep
// 화면에 쓰는 말(선택): course.labels 에 적은 것만 바뀝니다
// 교시 이름. 세션에 name(예: '보충')이 있으면 「○교시」 대신 씁니다.
const pname = s => s.name || `${s.period}교시`;
const L = { prompt: '지시문 원문', swap: '바꿀 곳', message: '핵심 메시지', output: '이번 결과물', outputsTitle: `이틀 동안 만드는 결과물 ${course.outputsLabel || '다섯 가지'}`, outputsCol: '결과물', outputsNote: '앞 교시의 결과물이 다음 교시의 재료가 됩니다. 결과물을 못 만들었으면 강사 예시 자료로 다음 단계를 진행합니다.', ...course.labels };
const dayOf = d => course.days[d - 1];                // { label, full, theme }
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
const trTag = b => b.tr && TRACKS ? `<span class="tr tr-${b.tr}">${trackName[b.tr]}</span>` : '';
function checkPrint(id) { return val(id) ? '☑' : '☐'; }

let promptNo = 0;                                     // 원문 상자 id(한 화면 안에서 겹치지 않게)
function blockHTML(b, sid, print = false) {
  if (!visible(b)) return '';
  switch (b.k) {
    case 'prompt': {
      const pid = `${sid}-${++promptNo}`;
      return `<section class="prompt${b.tr ? ' tr-' + b.tr : ''}"><div class="prompt-head">${trTag(b)}<span class="badge">${esc(L.prompt)}</span><span class="tool">${esc(b.tool)}</span></div>
        <pre class="prompt-text" id="p-${esc(pid)}">${esc(b.text)}</pre>
        <div class="prompt-foot"><span>${esc(L.swap)}: <b>${esc(b.swap)}</b></span>${print ? '' : `<button class="btn small" data-copy-el="p-${esc(pid)}">원문 복사</button>`}</div></section>`;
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
      const head = `<tr><th scope="col">${b.head ? esc(b.head) : /^\d+$/.test(b.rows[0]) ? '번호' : /주$/.test(b.rows[0]) ? '주차' : '항목'}</th>${b.cols.map(c => `<th scope="col">${esc(c.h)}</th>`).join('')}</tr>`;
      const body = b.rows.map((r, ri) => `<tr><th scope="row">${bold(r)}</th>${b.cols.map((c, ci) => {
        const id = `${b.id}.${ri}.${ci}`;
        if (c.t === 'ro') return `<td class="ro">${esc((c.ro || b.ro)[ri])}</td>`;
        if (c.t === 'check') return `<td class="c">${print ? checkPrint(id) : input(id, `${plain(r)} ${c.h}`, { type: 'check' })}</td>`;
        if (c.t === 'sel') return `<td>${print ? `<div class="pv">${esc(val(id) || ' ')}</div>` : input(id, `${plain(r)} ${c.h}`, { type: 'sel', o: c.o })}</td>`;
        return `<td>${input(id, `${plain(r)} ${c.h}`, { type: c.t === 'area' ? 'area' : 'area', rows: c.t === 'area' ? 2 : 1, print })}</td>`;
      }).join('')}</tr>`).join('');
      return `<section class="card${b.tr ? ' tr-' + b.tr : ''}"><h3>${trTag(b)}${esc(b.title)}</h3><div class="tw"><table class="in">${head}${body}</table></div>${b.dyn === 'level' ? (print ? `<div class="print-sum">${levelText().replace(/\n/g, '<br>')}</div>` : '<div data-dyn="level"></div>') : print ? '' : `<div data-dyn="tbl" data-arg="${esc(b.id)}"></div>`}</section>`;
    }
    case 'checks':
      return `<section class="card"><h3>${esc(b.title)}</h3><div class="chks col">${b.items.map((c, i) => print ? `<span class="pc">${checkPrint(`${b.id}.${i}`)} ${esc(c)}</span>` : `<label class="chk">${input(`${b.id}.${i}`, c, { type: 'check' })} ${esc(c)}</label>`).join('')}</div></section>`;
    case 'info':
      if (print) return '';
      return `<section class="info"><h3>${esc(b.title)}</h3><div class="tw"><table class="ro-table"><tr>${b.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${b.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></section>`;
    case 'steps':
      if (print) return '';
      return `<section class="steps"><h3>${esc(b.title)}</h3><ol>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>`;
    case 'list':
      if (print) return '';
      return `<section class="steps"><h3>${esc(b.title)}</h3><ul>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
    case 'guide':
      if (print) return '';
      return `<section class="guide"><h3>실습 안내 <span>${esc(b.time)}</span></h3><p>${esc(b.how)}</p><div class="tw"><table class="ro-table"><tr>${TRACKS ? '<th>트랙</th>' : ''}<th>택1 · 고를 소재</th><th>완료 기준</th></tr>
        ${TRACKS ? Object.keys(TRACKS).filter(t => visible({ tr: t })).map(t => `<tr class="tr-${t}"><th>${esc(trackShort(t))}</th><td>${esc(b[t][0])}</td><td>${esc(b[t][1])}</td></tr>`).join('') : `<tr><td>${esc(b.all[0])}</td><td>${esc(b.all[1])}</td></tr>`}</table></div></section>`;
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
      return `<div data-dyn="${b.id}" data-arg="${esc(b.arg || '')}"></div>`;
    case 'dyn':
      return print ? '' : `<div data-dyn="${b.id}"></div>`;
    case 'summary':
      if (print) return '';
      return `<section class="summary"><h3>${sid.startsWith('d1') ? '1일차' : '2일차'} 오늘의 세 문장</h3><ol>${b.items.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>`;
    case 'submit':
      return submitTable(print);
    case 'chain': {
      if (print) return '';
      const c = chain[state.info.track] || chain[Object.keys(chain)[0]];
      return `<section class="card chain"><h3><span class="badge">새 채팅창</span>${esc(b.title)}</h3>
        <p class="hint">Gemini 앱에서 <b>새 대화</b>를 열고 ①부터 하나씩 복사해 붙여 넣은 뒤 Enter를 누릅니다. AI의 답을 보고 다음 단계로 넘어갑니다.${TRACKS ? ` 내 트랙(${state.info.track ? trackName[state.info.track] : '시작하기에서 트랙을 고르세요'})에 맞는 문장이 자동으로 들어갑니다.` : ''}</p>
        <div class="rows two"><div class="row"><label>${esc(c.doc)} 제목 <small>PDF 이름과 제출할 때 씁니다</small></label>${input('d1p4chain.title', `${c.doc} 제목`, { ph: c.titleEx })}</div>
        <div class="row"><label>소속 · 이름 <small>시작하기의 내 정보에서 가져옵니다</small></label><div class="pv">${esc(state.info.org || '소속 미입력')} · ${esc(state.info.name || '이름 미입력')}</div></div></div>
        <div data-dyn="chain"></div></section>`;
    }
  }
  return '';
}

function submitTable(print = false) {
  const keys = TRACKS ? Object.keys(TRACKS).filter(t => visible({ tr: t })) : ['all'];
  const cell = (r, k) => typeof r.what === 'string' ? r.what : r.what[k];
  return `<section class="card"><h3>제출 확인표</h3><div class="tw"><table class="in"><tr><th>결과물</th>${keys.map(k => `<th>${esc(TRACKS ? trackName[k] : '내용')}</th>`).join('')}<th>형식</th><th>제출</th></tr>
    ${submitRows.map((r, i) => `<tr><th scope="row">${esc(r.name)}</th>${keys.map(k => `<td class="ro">${esc(cell(r, k))}</td>`).join('')}<td class="ro">${esc(r.form)}</td><td class="c">${print ? checkPrint(`submit.${i}`) : input(`submit.${i}`, `${r.name} 제출`, { type: 'check' })}</td></tr>`).join('')}</table></div>
    <p class="note">${esc(course.submitNote || '결과물은 수업 진행에 따라 달라질 수 있습니다. 빠진 것은 4주 계획에 넣습니다. 제출 방법은 수업 중 강사 안내를 따릅니다.')}</p></section>`;
}

// ───── 자동 정리 칸(입력하면 바로 바뀜) ─────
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
  return `[위임 진단 요약] ${sum}.${zero}\n\n${lines.join('\n')}\n\n최종 판단과 책임은 사람에게 있으며, ${course.zeroStage}처럼 되돌릴 수 없는 단계는 0단계로 둡니다.`;
}
function genericText(id) {
  const b = BLOCKS[id]; if (!b) return '';
  const fmt = (c, x) => c.t === 'check' ? (x ? '예' : '아니요') : x;
  if (b.k === 'table') {
    const out = b.rows.map((r, ri) => {
      const cells = b.cols.map((c, ci) => [c, c.t === 'ro' ? (c.ro || b.ro)[ri] : state.v[`${b.id}.${ri}.${ci}`]]);
      const has = cells.some(([c, x]) => c.t !== 'ro' && c.t !== 'check' && String(x || '').trim()) || cells.some(([c, x]) => c.t === 'check' && x);
      if (!has) return null;
      const head = /^\d+$/.test(plain(r)) ? `${r}.` : `• ${plain(r)}`;
      return `${head} ${cells.filter(([c, x]) => c.t === 'check' || String(x || '').trim()).map(([c, x]) => `${c.h}: ${fmt(c, String(x ?? '').trim() || x)}`).join(' · ')}`;
    }).filter(Boolean);
    return out.length ? `[${b.title.replace(/^\S+ 트랙 · /, '').split(' · ')[0].replace(/\s*\(워크북.*\)$/, '')}]\n${out.join('\n')}` : '';
  }
  if (b.k === 'form') {
    const out = b.items.map((it, i) => v(`${b.id}.${i}`) ? `${lbl(it)}: ${v(`${b.id}.${i}`)}` : null).filter(Boolean);
    (b.selects || []).forEach(([l], j) => { if (v(`${b.id}.s${j}`)) out.push(`${l}: ${v(`${b.id}.s${j}`)}`); });
    (b.checks || []).forEach((c, j) => { if (state.v[`${b.id}.c${j}`]) out.push(`☑ ${c}`); });
    return out.length ? `[${b.title.replace(/^\S+ 트랙 · /, '').replace(/\s*\(워크북.*\)$/, '')}]\n${out.join('\n')}` : '';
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
    const c = chain[state.info.track] || chain[Object.keys(chain)[0]];
    const extra = t ? `<button class="btn small" data-act="putLevel" data-to="${c.formId}">${esc(c.doc)} 3번 칸에 넣기</button>` : '';
    const warn = levelRows().filter(x => x.chosen !== null && x.chosen > x.max).map(x => `<li class="warn">‘${esc(x.task)}’: 판단 기준으로는 최대 ${x.max}단계입니다. 단계를 낮추세요.</li>`).join('');
    return copyBox('정리된 문장 · 위임 진단', t, '하는 일을 쓰고 세 가지를 체크하면, 행마다 “○○은 근거 자료가 있고 … 그래서 위임 ○단계로 정합니다. 이유: …” 문장과 전체 요약이 여기에 만들어집니다.', extra) + (warn ? `<div class="dyn"><ul>${warn}</ul></div>` : '');
  },
  chain() {
    const c = chain[state.info.track] || chain[Object.keys(chain)[0]];
    const title = v('d1p4chain.title');
    const steps = [
      ['목표', c.goal],
      ['내용 · 앞에서 작성한 것', `아래는 내가 앞에서 정리한 ${c.memoName}와 위임 진단이야.\n\n${genericText(c.memoId) || c.memoHint}\n\n${levelText() || '[4교시 위임 진단 표의 정리된 문장]'}`],
      [`지식 입력 · ${c.doc} 6칸이란?`, `${c.docFull}는 다음 6칸으로 씁니다.\n${c.six.map((x, i) => `${i + 1}. ${x}`).join('\n')}`],
      ['지식 입력 · 위임 단계란?', c.levels],
      ['질문 받으며 6칸 채우기', `위에 나의 ${c.memoName} 정리를 입력했어.\n워크북의 ${c.doc} 6칸을 채우려고 해. 칸마다 나에게 질문을 한 번에 하나씩 해 줘.\n단계마다 위임 단계(0~4)를 제안하되, 판단 기준 3가지(근거 자료, 확인 가능성, 되돌릴 수 있는지)로 이유를 적어 줘.\n마지막에 1쪽 분량의 표로 정리해 줘. ${course.zeroStage} 단계는 0단계로 둬.`],
      ['PDF로 만들기', `이제 작성된 내용으로 ${c.docFull}를 만들어서 PDF로 저장해 줘.${title ? `\n제목은 ‘${title}’로 해 줘.` : ''}`],
      ['제출할 때 쓰는 제목', `${state.info.org || '[소속]'} ${state.info.name || '[이름]'}, ${title || `[${c.doc} 제목]`}`]
    ];
    return steps.map(([t, x], i) => { const id = `chain-${i}`; return `<div class="chain-step"><div class="dyn-head"><strong><span class="num">${'①②③④⑤⑥⑦'[i]}</span> ${esc(t)}</strong><span class="dyn-btns"><button class="btn small" data-copy-el="${id}">복사</button></span></div><pre id="${id}">${esc(x)}</pre></div>`; }).join('')
      + `<p class="hint">⑥에서 PDF가 바로 만들어지지 않으면 결과 표를 복사해 문서에 붙여 넣고 PDF로 저장합니다. 제출 방법은 강사가 안내합니다. ⑦은 제출할 때 제목으로 씁니다.</p>`;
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
    const c = course.w4;
    const t = c.labels.map((l, i) => v(`d2p5w.${i}`) ? `- ${l}: ${v(`d2p5w.${i}`)}` : '').filter(Boolean).join('\n');
    const fb = [v('d1p7get.1') && `- 좋은 점: ${v('d1p7get.1')}`, v('d1p7get.2') && `- 고칠 점: ${v('d1p7get.2')}`].filter(Boolean).join('\n');
    return copyBox(`원문의 [${c.doc}, ${c.feedback}] 자리에 넣을 글`, [t && `[${c.doc}]\n${t}`, fb && `[${c.feedback}]\n${fb}`].filter(Boolean).join('\n\n'), `${c.doc}를 채우면 1일차 7교시에 받은 의견과 묶어 붙여 넣을 글이 만들어집니다.`);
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
    if (b.k === 'form') b.items.forEach((_, i) => { total++; const x = v(`${b.id}.${i}`); if (x && x !== b.defaults?.[i]) n++; }); // 미리 채워 둔 예시는 세지 않음
    if (b.k === 'table') b.rows.forEach((_, r) => b.cols.forEach((c, ci) => { if (c.t === 'ro' || c.t === 'check') return; if (ci === 0) { total++; const x = v(`${b.id}.${r}.${ci}`); if (x && x !== b.defaults?.[`${r}.${ci}`]) n++; } }));
  }
  return { n, total };
}

// 교육 당일이면 목차에 「오늘」 표시(한국 시간)
const todayKST = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
const outputCell = (o, k) => typeof o.what === 'string' ? o.what : o.what[k];
const dayOpen = {};                                    // 짧은 메뉴에서 펼친 날짜
const todayDay = course.days.findIndex(d => d.date === todayKST) + 1;
function shortSidebar(route) {
  const names = data.navTitles || {}, cur = sessions.find(s => s.id === route)?.day || notes.find(n => n.id === route)?.day || 0;
  const link = (id, label, on = route === id) => `<a class="nav-link${on ? ' active' : ''}" href="#${id}"><span class="nt">${esc(label)}</span></a>`;
  const day = d => sessions.filter(s => s.day === d).map(s => `<a class="nav-link${route === s.id ? ' active' : ''}" href="#${s.id}" title="${esc(s.title)}"><span class="pn">${s.name ? '+' : s.period}</span><span class="nt">${esc(names[s.id] || s.title)}</span>${state.done[s.id] ? '<span class="ok" title="완료">✓</span>' : ''}</a>`).join('');
  $('#sidebar').innerHTML = `<button class="icon-btn mobile-only close" data-act="menu" aria-label="목차 닫기">×</button>
    <a class="brand" href="#home"><span>${esc(course.school)}<br><b>${esc(course.shortTitle)}</b></span></a>
    ${link('home', '시작하기')}${prep ? link('prep', prep.title) : ''}
    ${course.days.map((d, i) => { const n = i + 1, open = dayOpen[n] ?? n === (cur || todayDay || 1); return `<button class="nav-day" data-act="day" data-day="${n}" aria-expanded="${open}"><b>${n}일차</b><span>${esc(d.label)}</span>${n === todayDay ? '<span class="today">오늘</span>' : ''}</button><div class="nav-group"${open ? '' : ' hidden'}>${day(n)}${notes.filter(x => x.day === n).map(x => link(x.id, '수업 노트')).join('')}</div>`; }).join('')}
    ${videos ? link('refs', '참고 영상') : ''}${link('docs', '참고자료 · 자료실', ['docs', 'files', 'tools', 'gemini'].includes(route) || notes.some(n => !n.day && n.id === route))}${link('all', '내 기록 · 인쇄')}`;
}
function sidebar(route) {
  if (short) return shortSidebar(route);
  const link = (id, label, no = '') => `<a class="nav-link${route === id ? ' active' : ''}" href="#${id}">${no ? `<span class="pn">${no}</span>` : ''}<span class="nt">${esc(label)}</span></a>`;
  const day = d => sessions.filter(s => s.day === d).map(s => {
    const f = filled(s);
    return `<a class="nav-link${route === s.id ? ' active' : ''}" href="#${s.id}"><span class="pn">${s.name ? '+' : s.period}</span><span class="nt">${esc(s.title)}</span>${state.done[s.id] ? '<span class="ok" title="완료">✓</span>' : f.n ? `<span class="cnt">${f.n}</span>` : ''}</a>`;
  }).join('');
  $('#sidebar').innerHTML = `<button class="icon-btn mobile-only close" data-act="menu" aria-label="목차 닫기">×</button>
    <a class="brand" href="#home"><span>${esc(course.school)}<br><b>${esc(course.shortTitle)}</b></span></a>
    <a class="nav-dl${['docs', 'files'].includes(route) ? ' active' : ''}" href="#docs">⇩ 자료실 · 보기와 받기</a>
    <a class="nav-link home${route === 'home' ? ' active' : ''}" href="#home">시작하기 · 내 정보</a>${prep ? `
    ${link('prep', prep.title)}` : ''}
    ${course.days.map((d, i) => `<div class="nav-label">${i + 1}일차 · ${esc(d.label)} · ${esc(d.theme)}${d.date === todayKST ? ' <span class="today">오늘</span>' : ''}</div>${day(i + 1)}${notes.filter(n => n.day === i + 1).map(n => link(n.id, n.nav, 'N')).join('')}`).join('')}
    <div class="nav-label">추가 자료</div>
    ${videos ? link('refs', videos.title) : ''}${notes.filter(n => !n.day).map(n => link(n.id, n.nav)).join('')}${gemini ? link('gemini', gemini.title) : ''}${webPages.map(p => `<a class="nav-link" href="${p.href}"><span class="nt">${esc(p.title)}</span></a>`).join('')}
    <div class="nav-label">모아 보기</div>
    ${link('all', '내 기록 전체 · 인쇄·저장')}${link('tools', '도구 조건 · 용어집')}`;
}

function home() {
  const t = state.info.track;
  const keys = TRACKS ? Object.keys(TRACKS) : ['all'];
  const accountNote = course.accountNote || '개인 Google 계정으로 실습합니다(학교 계정 아님).';
  const intro = data.intro;                           // { title, cols, rows } 과정의 범위를 보여 주는 표(선택)
  return `<section class="hero"><div class="eyebrow">${esc(course.eyebrow)}</div><h1>${esc(course.title)}</h1><p class="lead">${esc(course.sub)}</p><p class="meta">${esc(course.dates)} · ${esc(course.contact)}</p></section>
  <section class="card me"><h3>내 정보 · 이 브라우저에만 저장됩니다</h3><div class="rows two">
    <div class="row"><label for="i-org">소속(${esc(course.orgLabel)})</label><input id="i-org" data-info="org" value="${esc(state.info.org)}"></div>
    <div class="row"><label for="i-name">이름</label><input id="i-name" data-info="name" value="${esc(state.info.name)}"></div></div>
    ${TRACKS ? `<div class="track-pick" role="radiogroup" aria-label="트랙"><span>트랙</span>
      ${keys.map(k => `<button class="pill${t === k ? ' on' : ''}" data-track="${k}" role="radio" aria-checked="${t === k}">${esc(trackName[k])}</button>`).join('')}</div>
    <p class="hint">트랙을 고르면 내 트랙의 칸만 보입니다. 공통 칸은 모두 씁니다. ${esc(accountNote)}</p>` : `<p class="hint">${esc(accountNote)}</p>`}
    <div class="actions">${prep ? `<a class="btn primary" href="#prep">${esc(prep.title)} 확인 →</a>` : ''}<a class="btn${prep ? '' : ' primary'}" href="#d1p1">1일차 1교시부터 시작 →</a><a class="btn" href="#docs">⇩ 자료실에서 슬라이드·워크북 받기</a></div></section>
  ${intro ? `<section class="card"><h3>${esc(intro.title)}</h3><div class="tw"><table class="ro-table"><tr>${intro.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${intro.rows.map(r => `<tr>${r.map((c, i) => `<td>${i ? esc(c) : `<b>${esc(c)}</b>`}</td>`).join('')}</tr>`).join('')}</table></div></section>` : ''}
  <section class="card"><h3>${esc(L.outputsTitle)}</h3><div class="tw"><table class="ro-table"><tr><th>번호</th><th>${esc(L.outputsCol)}</th>${keys.map(k => `<th>${esc(TRACKS ? trackName[k] : '내용')}</th>`).join('')}<th>교시</th></tr>
    ${outputs.map(o => { const s = sessions.find(x => x.id === o.at); return `<tr><td>${o.no}</td><td><b>${esc(o.name)}</b></td>${keys.map(k => `<td>${esc(outputCell(o, k))}</td>`).join('')}<td><a href="#${o.at}">${s.day}일차 ${pname(s)}</a></td></tr>`; }).join('')}</table></div>
    <p class="note">${esc(L.outputsNote)}</p></section>
  <section class="card"><h3>시간표 · 교시마다 50분 수업, 10분 휴식 · 점심 12:00~13:00</h3><div class="sched">${course.days.map((d, i) => `<div><h4>${i + 1}일차 · ${esc(d.full)}</h4><ol>${sessions.filter(s => s.day === i + 1).map(s => `<li><a href="#${s.id}"><span class="tm">${s.name || s.time.split('~')[0]}</span>${esc(s.title)}</a></li>`).join('')}</ol></div>`).join('')}</div></section>
  <section class="card"><h3>실습 규칙</h3><ul class="rules">${rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>
  <section class="card"><h3>이 웹 워크북 사용 방법</h3><ul class="rules">
    <li>쓰는 내용은 서버로 보내지 않고 <b>이 브라우저에만</b> 자동 저장됩니다. 다른 컴퓨터로 옮길 때는 위의 「저장 · 관리」에서 백업 파일을 내려받아 불러옵니다.</li>
    <li>교시 화면의 「${esc(L.prompt)}」은 복사 버튼으로 그대로 붙여 넣고 <b>[ ]</b>만 바꿉니다.</li>
    <li>${course.composeNote ? esc(course.composeNote) : '칸을 채우면 아래에 <b>붙여 넣을 완성 문장</b>(지시문 카드, 작업 지시서, 스킬 지시문 등)이 자동으로 만들어집니다.'}</li>
    ${notes.length ? '<li>수업 내용을 다시 볼 때는 날짜별 <b>수업 노트</b>를 엽니다.</li>' : ''}
    <li>마지막에 「내 기록 전체」에서 PDF로 저장하거나 Word 파일로 받아 제출 자료에 씁니다.</li>
    <li>공용 PC에서는 수업이 끝나면 「저장 · 관리 › 모두 지우기」를 누릅니다.</li></ul></section>`;
}

function sessionPage(s, print = false) {
  const idx = sessions.indexOf(s);
  const prev = sessions[idx - 1], next = sessions[idx + 1];
  const wb = s.wb.map(n => `<a href="files/${course.wbFiles?.[s.day] || `${course.slug}-workbook.pdf`}#page=${n + course.wbOffset}" target="_blank" rel="noopener">워크북 ${n}쪽</a>`).join(' · ');
  const note = notes.find(n => n.sections.some(x => x.id === s.id));
  const memos = notes.filter(n => !n.day).flatMap(n => n.sections.filter(x => x.at?.includes(s.id)).map(x => `<a href="#${n.id}/${x.id}">${esc(x.h.replace(/^\d+\. /, ''))}</a>`));
  const head = `<header class="ph"><div class="eyebrow">${s.day}일차 · ${pname(s)}${s.time ? ` · ${esc(s.time)}` : ''}</div><h1>${esc(s.title)}</h1>
    ${print ? '' : `<div class="ph-links">${wb} · <a href="files/${course.slideFiles?.[s.day] || `${course.slug}-slides-day${s.day}.pdf`}#page=${s.slide}" target="_blank" rel="noopener">슬라이드 ${s.slide}쪽부터</a>${note ? ` · <a href="#${note.id}/${s.id}">수업 노트</a>` : ''}${videosOf(s.id).length ? ` · <a href="#refs/${s.id}">참고 영상 ${videosOf(s.id).length}편</a>` : ''}${memos.length && !short ? `<br>강사 메모: ${memos.join(' · ')}` : ''}</div>
    <div class="gmo"><div><span>목표</span>${esc(s.goal)}</div><div><span>${esc(L.message)}</span>${esc(s.message)}</div><div><span>${esc(L.output)}</span>${esc(s.output)}</div></div>`}</header>`;
  // 블록에 fold(제목)가 있으면 그 블록부터 접어 둡니다. 이미 적은 칸이 있으면 펼쳐서 보여 줍니다.
  const html = l => l.map(b => blockHTML(b, s.id, print)).join(''), at = print ? -1 : s.blocks.findIndex(b => b.fold), rest = at < 0 ? [] : s.blocks.slice(at);
  const written = rest.some(b => b.id && Object.keys(state.v).some(k => k.startsWith(`${b.id}.`) && state.v[k] && state.v[k] !== b.defaults?.[k.slice(b.id.length + 1)]));
  const body = at < 0 ? html(s.blocks) : `${html(s.blocks.slice(0, at))}<details class="vmore fold"${written ? ' open' : ''}><summary>${esc(rest[0].fold)}</summary>${html(rest)}</details>`;
  if (print) return `<article class="print-session">${head}${body}</article>`;
  const showTog = s.blocks.some(b => b.tr) && state.info.track ? `<label class="chk tog"><input type="checkbox" data-act="showAll" ${state.showAll ? 'checked' : ''}> 다른 트랙 칸도 보기</label>` : '';
  const vids = videosOf(s.id).length ? `<section class="files vids"><h2>참고 영상</h2><p class="note">이 교시에서 배운 개념을 다시 볼 때 씁니다. 새 탭에서 열립니다. <a href="#refs">${esc(videos.title)}</a></p>${videoGrid(s.id)}</section>` : '';
  const more = short ? [...memos, ...webPages.filter(p => p.at?.includes(s.id)).map(p => `<a href="${p.href}">${esc(p.title)}</a>`)] : [];
  const refs = more.length ? `<section class="files more"><h2>참고자료</h2><ul class="rules">${more.map(x => `<li>${x}</li>`).join('')}</ul></section>` : '';
  return `${head}${showTog}<div class="blocks">${body}</div>${refs}${vids}
    <div class="page-bottom"><button class="btn${state.done[s.id] ? ' done' : ''}" data-act="done" data-sid="${s.id}">${state.done[s.id] ? '✓ 이 교시 완료 · 취소' : '이 교시 완료 표시'}</button>
    <div class="pager">${prev ? `<a class="btn" href="#${prev.id}">← ${prev.day}일차 ${pname(prev)}</a>` : '<a class="btn" href="#home">← 시작하기</a>'}${next ? `<a class="btn primary" href="#${next.id}">${next.day}일차 ${pname(next)} →</a>` : '<a class="btn primary" href="#all">내 기록 전체 →</a>'}</div></div>`;
}

function allPage() {
  const who = `${esc(state.info.org || '소속 미입력')} · ${esc(state.info.name || '이름 미입력')}${TRACKS ? ` · ${state.info.track ? trackName[state.info.track] : '트랙 미선택'}` : ''}`;
  return `<header class="ph"><div class="eyebrow">모아 보기</div><h1>내 기록 전체</h1><p>${who}</p>
    <div class="actions no-print"><button class="btn primary" data-act="print">PDF로 저장 · 인쇄</button><button class="btn" data-act="word">Word 파일로 받기</button><button class="btn" data-act="tools">백업 · 불러오기</button></div>
    <p class="hint no-print">PDF로 저장: 인쇄 창에서 대상을 「PDF로 저장」으로 고릅니다. 머리글·바닥글을 끄면 깔끔합니다.</p></header>
    <div class="progress no-print">${sessions.map(s => { const f = filled(s); return `<a href="#${s.id}" class="pg${state.done[s.id] ? ' ok' : ''}"><span>${s.day}-${s.name ? '+' : s.period}</span><i style="width:${f.total ? Math.round(f.n / f.total * 100) : 0}%"></i></a>`; }).join('')}</div>
    <div id="printArea">${printDoc()}</div>`;
}
function printDoc() {
  const who = `${esc(state.info.org)} ${esc(state.info.name)}${TRACKS && state.info.track ? ' · ' + trackName[state.info.track] : ''}`;
  return `<div class="print-cover"><h1>${esc(course.school)} ${esc(course.title)} · 나의 워크북</h1><p>${who}</p><p>${esc(course.dates)}</p></div>${sessions.map(s => sessionPage(s, true)).join('')}`;
}

// 교육 전 사전준비: 준비할 항목(확인 칸은 이 브라우저에 저장), 준비 순서, 준비하지 못했을 때 할 일
function prepPage() {
  return `<header class="ph"><div class="eyebrow">교육 전</div><h1>${esc(prep.title)}</h1><p>${esc(prep.lead)}</p></header>
  ${prep.alert ? `<p class="note warn">${esc(prep.alert)}</p>` : ''}
  <section class="card"><h3>준비할 항목</h3><div class="tw"><table class="ro-table"><tr><th>완료</th>${prep.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${prep.rows.map((r, i) => `<tr><td class="c">${input(`prep.${i}`, `${r[0]} 준비 완료`, { type: 'check' })}</td>${r.map((c, j) => `<td>${j ? esc(c) : `<b>${esc(c)}</b>`}</td>`).join('')}</tr>`).join('')}</table></div>${prep.note ? `<p class="note">${esc(prep.note)}</p>` : ''}</section>
  <div class="blocks">${prep.blocks.map(b => blockHTML(b, 'prep')).join('')}</div>`;
}

// 참고 영상: 교시별 영상과 주제별 재생목록. slide 는 그 영상을 안내한 슬라이드 쪽입니다(없으면 더 볼 영상).
// 교시마다 세 편까지 보이고, 나머지는 「더 볼 영상」을 누르면 나옵니다(슬라이드에서 안내한 영상이 먼저).
function videoGrid(id, max = 3) {
  const l = [...videosOf(id)].sort((a, b) => !a.slide - !b.slide), grid = x => `<div class="vgrid">${x.map(videoCard).join('')}</div>`;
  return grid(l.slice(0, max)) + (l.length > max ? `<details class="vmore"><summary>더 볼 영상 ${l.length - max}편</summary>${grid(l.slice(max))}</details>` : '');
}
function refsPage() {
  const a = anchor(), tab = a === 'lists' ? 'lists' : Number(a.match(/^d(?:ay)?(\d)/)?.[1]) || todayDay || 1;
  const tabs = [...course.days.map((d, i) => [i + 1, `${i + 1}일차`, `day${i + 1}`]), ['lists', '주제별 재생목록', 'lists']];
  return `<header class="ph"><div class="eyebrow">참고 영상</div><h1>${esc(videos.title)}</h1><p>${esc(videos.lead)}</p><p class="hint">${esc(videos.note)}</p></header>
  <nav class="tabs" aria-label="참고 영상 나누어 보기">${tabs.map(([k, t, h]) => `<a class="pill${k === tab ? ' on' : ''}" href="#refs/${h}"${k === tab ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</nav>
  ${tab === 'lists' ? `<section class="files"><h2>주제별로 이어 보기</h2><div class="fgrid">${videos.lists.map(l => `<a class="fcard link" href="https://www.youtube.com/playlist?list=${esc(l.id)}" target="_blank" rel="noopener"><span class="fmeta">재생목록</span><b>${esc(l.title)}</b><span>${esc(l.desc)}</span></a>`).join('')}</div></section>`
    : sessions.filter(s => s.day === tab && videosOf(s.id).length).map(s => `<section class="files vids" id="n-${s.id}"><h2>${pname(s)} · <a href="#${s.id}">${esc((data.navTitles || {})[s.id] || s.title)}</a></h2>${videoGrid(s.id)}</section>`).join('')}`;
}

// 자료실: 같은 화면에서 보기 + 개별 받기 + 전체 묶음 + 공식 사이트. 예전 주소 #files 도 이 화면을 엽니다.
const saveName = f => `${course.filePrefix}_${f.title.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_')}.${f.href.split('.').pop()}`;
// 같은 문서의 PDF와 Word는 한 줄에 둡니다(파일 이름이 같고 확장자만 다른 경우).
function fileRows(items) {
  const base = f => f.href.replace(/\.\w+$/, ''), isWord = f => f.href.endsWith('.docx');
  const pdfs = new Set(items.filter(f => f.href.endsWith('.pdf')).map(base));
  return items.filter(f => !(isWord(f) && pdfs.has(base(f)))).map(f => ({ ...f, word: f.href.endsWith('.pdf') && items.find(x => isWord(x) && base(x) === base(f)) }));
}
const fileRow = f => `<div class="dl-row"><div><b>${esc(f.title)}</b><span class="fmeta">${esc(f.meta)}${f.word ? ' · Word' : ''}</span><p>${esc(f.desc)}</p></div><div class="dl-btns">${f.page ? `<a class="btn small" href="${f.page}">화면으로 보기</a>` : f.href.endsWith('.pdf') && short ? `<a class="btn small" href="${f.href}" target="_blank" rel="noopener">보기</a>` : f.href.endsWith('.pdf') ? `<button class="btn small" data-act="view" data-href="${f.href}" data-title="${esc(f.title)}">보기</button><a class="btn small" href="${f.href}" target="_blank" rel="noopener">새 탭</a>` : ''}<a class="btn small primary" href="${f.href}" download="${esc(saveName(f))}">${f.word ? 'PDF 받기' : '받기'}</a>${f.word ? `<a class="btn small primary" href="${f.word.href}" download="${esc(saveName(f.word))}">Word 받기</a>` : ''}</div></div>`;
// 교시 화면의 참고 자료에 넣은 실습용 웹앱(practice/*.html)도 자료실에 모읍니다.
const practiceApps = sessions.flatMap(s => s.blocks.filter(b => b.k === 'refs').flatMap(b => b.items)).filter(x => /^practice\/.+\.html$/.test(x.href)).filter((x, i, a) => a.findIndex(y => y.href === x.href) === i);
const webPages = data.pages || [];                         // 따로 만든 설명 페이지(선택). 자료 목록의 page 와 주소가 같으면 자료실에 다시 적지 않습니다
const loosePages = webPages.filter(p => !files.some(g => g.items.some(f => f.page === p.href)));
const appRow = x => `<div class="dl-row"><div><b>${esc(x.title)}</b><span class="fmeta">${esc(x.meta)}</span><p>${esc(x.desc)}</p></div><div class="dl-btns"><a class="btn small primary" href="${x.href}" target="_blank" rel="noopener">열기</a></div></div>`;
function docsPage() {
  return `<header class="ph"><div class="eyebrow">자료실</div><h1>${short ? '참고자료 · 자료실' : '자료실 · 보기와 받기'}</h1><p>${short ? '참고자료는 화면으로 읽거나 PDF로 받습니다. <a href="#tools">도구 조건과 용어집</a>은 따로 볼 수 있습니다.' : '「보기」는 이 화면에서 열리고, 「받기」는 파일로 저장합니다. Word 파일은 내 컴퓨터에서 고쳐 쓸 때 받습니다.'}</p></header>
  <section class="card dl-all"><h3>전체 묶음</h3><div class="actions">${bundle.map(b => `<a class="btn primary" href="${b.href}" download="${esc(saveName(b))}">⇩ ${esc(b.title)} <small>${esc(b.meta)}</small></a>`).join('')}</div></section>
  <section class="card" id="viewer" hidden><div class="dyn-head"><strong id="viewTitle"></strong><button class="btn small" data-act="closeView">닫기</button></div><iframe id="viewFrame" title="문서 보기"></iframe><p class="hint">휴대폰에서 문서가 보이지 않으면 「새 탭」으로 엽니다.</p></section>
  ${files.map(g => `<section class="files"><h2>${esc(g.group)}</h2><div class="dl-list">${fileRows(g.items).map(fileRow).join('')}</div></section>`).join('')}
  ${loosePages.length ? `<section class="files"><h2>화면으로 보는 설명자료</h2><div class="dl-list">${loosePages.map(appRow).join('')}</div></section>` : ''}
  ${practiceApps.length ? `<section class="files"><h2>실습용 웹앱</h2><div class="dl-list">${practiceApps.map(appRow).join('')}</div></section>` : ''}
  <section class="files"><h2>공식 사이트</h2><div class="fgrid">${links.map(l => `<a class="fcard link" href="${l.href}" target="_blank" rel="noopener"><span class="fmeta">외부 링크</span><b>${esc(l.title)}</b><span>${esc(l.desc)}</span></a>`).join('')}</div></section>`;
}

function notePage(n) {
  return `<header class="ph"><div class="eyebrow">${n.day ? `${n.day}일차 · ${esc(dayOf(n.day).full)}` : '추가 자료'}</div><h1>${esc(n.title)}</h1><p>${esc(n.lead)}</p><p class="hint">${esc(n.basis)}</p></header>
  <div class="pg-dl"><span>이 자료 PDF</span><a class="btn small" href="${n.pdf.href}" target="_blank" rel="noopener">보기</a><a class="btn small primary" href="${n.pdf.href}" download="${esc(saveName(n.pdf))}">받기 <small>${esc(n.pdf.meta)}</small></a><a class="btn small" href="#docs">자료실</a></div>
  ${noteHTML(n)}`;
}

function toolsPage() {
  return `<header class="ph"><div class="eyebrow">모아 보기</div><h1>도구 조건 · 용어집</h1><p>${esc(course.basis)}</p></header>
  <section class="card"><h3>사용 도구</h3><div class="tw"><table class="ro-table"><tr><th>유형</th><th>사용 도구</th><th>이용 조건</th><th>사용 방식</th><th>쓰는 교시</th></tr>${tools.map(r => `<tr>${r.map((c, i) => `<td>${i === 1 ? `<b>${esc(c)}</b>` : esc(c)}</td>`).join('')}</tr>`).join('')}</table></div></section>
  <section class="card"><h3>계정과 보안</h3><ul class="rules">${toolNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>
  <section class="card"><h3>용어집</h3><div class="tw"><table class="ro-table"><tr><th>용어</th><th>뜻</th><th>처음 나오는 곳</th></tr>${glossary.map(g => `<tr><td><b>${esc(g[0])}</b></td><td>${esc(g[1])}</td><td>${esc(g[2])}</td></tr>`).join('')}</table></div></section>`;
}

function geminiPage() {
  const g = gemini;
  const trLabel = t => !TRACKS ? '' : t ? `<span class="tr tr-${t}">${esc(trackShort(t))}</span>` : '<span class="tr ga-all">공통</span>';
  const ex = g.exercises.map(e => `<section class="card ga-ex" id="${e.id}"><h3><span class="badge">${esc(e.no)}</span>${trLabel(e.tr)}${esc(e.title)}</h3>
    <p class="ga-meta"><span>소요 ${esc(e.time)}</span><span>연결: ${esc(e.apps)}</span></p><p>${esc(e.desc)}</p>
    ${e.prompts.map((p, i) => blockHTML({ k: 'prompt', ...p }, `${e.id}-${i}`)).join('')}
    ${e.examples ? `<div class="ga-box"><b>바꿔 쓰는 예시</b><ul>${e.examples.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
    <div class="ga-two"><div class="ga-box"><b>완료 기준</b><p>${esc(e.done)}</p></div><div class="ga-box"><b>막힐 때</b><p>${esc(e.stuck)}</p></div></div></section>`).join('');
  return `<header class="ph"><div class="eyebrow">추가 자료</div><h1>${esc(g.title)}</h1><p>${esc(g.lead)}</p><p class="hint">${esc(g.basis)}</p>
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

// 주소: #교시 또는 #페이지/절  (예: #notes1/d1p3)
function route() { return decodeURIComponent(location.hash.replace('#', '')).split('/')[0] || 'home'; }
function anchor() { return decodeURIComponent(location.hash).split('/')[1] || ''; }
function render() {
  const r = route();
  sidebar(r);
  const s = sessions.find(x => x.id === r), n = notes.find(x => x.id === r);
  const pages = { all: allPage, files: docsPage, docs: docsPage, tools: toolsPage, ...(prep ? { prep: prepPage } : {}), ...(videos ? { refs: refsPage } : {}), ...(gemini ? { gemini: geminiPage } : {}) };
  $('#main').innerHTML = s ? sessionPage(s) : n ? notePage(n) : (pages[r] || home)();
  $('#trackBadge').textContent = !TRACKS ? '' : state.info.track ? `· ${trackName[state.info.track]}` : '· 트랙 미선택';
  document.title = `${s ? `${s.day}일차 ${pname(s)} · ` : n ? `${n.title} · ` : pages[r] === docsPage ? '자료실 · ' : r === 'prep' && prep ? `${prep.title} · ` : r === 'gemini' ? `${gemini.title} · ` : r === 'refs' && videos ? `${videos.title} · ` : ''}${course.shortTitle} · ${course.school}`;
  refreshDyn();
  $$('table.in textarea').forEach(grow);
}
// 표의 칸은 쓴 내용이 모두 보이도록 높이를 늘립니다(줄이지는 않음).
function grow(t) { if (t.scrollHeight > t.clientHeight + 1) t.style.height = `${t.scrollHeight + 2}px`; }

// ───── 이벤트 ─────
document.addEventListener('input', e => {
  const t = e.target;
  if (t.matches('table.in textarea')) grow(t);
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
  if (a === 'day') { dayOpen[b.dataset.day] = b.getAttribute('aria-expanded') !== 'true'; sidebar(route()); $(`[data-act="day"][data-day="${b.dataset.day}"]`)?.focus(); return; }
  if (a === 'done') { state.done[b.dataset.sid] = !state.done[b.dataset.sid]; save(true); render(); return; }
  if (a === 'putLevel') { const id = `${b.dataset.to}.2`; const t = levelText(); const put = () => { state.v[id] = t; save(true); render(); toast('3번 칸에 넣었습니다.'); }; if (v(id) && v(id) !== t) { if (confirm('3번 칸에 이미 쓴 내용이 있습니다. 정리된 문장으로 바꿀까요?')) put(); } else put(); return; }
  if (a === 'print') { window.print(); return; }
  if (a === 'word') { exportWord(); return; }
  if (a === 'tools') { toolsDialog(); return; }
  if (a === 'view') { $('#viewer').hidden = false; $('#viewTitle').textContent = b.dataset.title; $('#viewFrame').src = b.dataset.href; $('#viewer').scrollIntoView(); return; }
  if (a === 'closeView') { $('#viewer').hidden = true; $('#viewFrame').removeAttribute('src'); return; }
});
$('#menuBtn').addEventListener('click', () => document.body.classList.toggle('menu-open'));
$('#toolsBtn').addEventListener('click', toolsDialog);
window.addEventListener('hashchange', () => { for (const k in dayOpen) delete dayOpen[k]; document.body.classList.remove('menu-open'); render(); toAnchor(); });
function toAnchor() { const el = anchor() && document.getElementById(`n-${anchor()}`); if (el) el.scrollIntoView(); else window.scrollTo(0, 0); }

function stamp() { const d = new Date(); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`; }
function fileBase() { return `${course.filePrefix}_워크북_${(state.info.name || '이름').replace(/[\\/:*?"<>|\s]/g, '')}_${stamp()}`; }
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
    clean.info = { org: String(s.info?.org || '').slice(0, 200), name: String(s.info?.name || '').slice(0, 100), track: TRACKS && s.info?.track in TRACKS ? s.info.track : '' };
    for (const [k, x] of Object.entries(s.v)) if (/^[\w.]+$/.test(k) && (typeof x === 'string' || typeof x === 'boolean')) clean.v[k] = typeof x === 'string' ? x.slice(0, 20000) : x;
    for (const [k, x] of Object.entries(s.done || {})) if (/^d[12]p[1-7]$/.test(k)) clean.done[k] = !!x;
    state = clean; save(true); $('#dialog').close(); render(); toast('백업 파일을 불러왔습니다.');
  } catch (err) { toast(err.message || '불러오지 못했습니다.'); }
});

if (!storageOK) setStatus('이 브라우저는 자동 저장이 막혀 있습니다 · 백업 파일을 쓰세요', true);
else setStatus(state.savedAt ? '이 브라우저에 저장됨' : '입력하면 자동 저장', false);
render();
if (anchor()) toAnchor();
if (data.qna) import('./qna.js?v=20261231b').catch(() => {});      // 수업 자료 Q&A 챗봇(선택)
