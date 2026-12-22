/* 바이브코딩 풀스택 특별교육 웹 워크북 (ic1222) — 해시 라우팅, 입력은 이 브라우저(localStorage)에만 저장 */
(() => {
  const IC = window.IC;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KEY = 'mc:ic1222:v1';
  let S = {};
  try { S = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { S = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const val = k => S[k] ?? '';
  const pad = n => String(n).padStart(2, '0');
  const V = '20261222ic4';

  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); };
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); toast('복사했습니다'); }
    catch (e) { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); toast('복사했습니다'); }
  };

  /* ---------- 메뉴 ---------- */
  const NAV = [
    { h: '시작', items: [['home', '🏠', '처음 · 이틀의 지도'], ['goals', '🎯', '과정 목표 12항목']] },
    { h: '1일차 · 12. 22.(화)', items: IC.sessions.filter(s => s.id.startsWith('D1')).map(s => ['s-' + s.id, s.id, s.short]) },
    { h: '2일차 · 12. 23.(수)', items: IC.sessions.filter(s => s.id.startsWith('D2')).map(s => ['s-' + s.id, s.id, s.short]) },
    { h: '보강 자료', items: IC.sessions.filter(s => s.id === 'EX').map(s => ['s-' + s.id, s.id, 'API · 모델 · SLM · 보안 · 연동']) },
    { h: '워크북', items: [['cards', '📋', '지시문 카드 15'], ['forms', '✏️', '내 앱 양식'], ['keys', '🔑', '키 카드 · RLS 템플릿'], ['glossary', '📖', '용어집'], ['latest', '🆕', '12월 최신 정보']] },
    { h: '자료', items: [['docs', '⇩', '자료실 · 슬라이드 받기'], ['@https://univs.mindcanvas.co.kr/ref/', '📚', '대학교육 참고자료 ↗']] }
  ];
  function renderNav(cur) {
    $('#sidebar').innerHTML = `<a class="brand" href="#home"><img src="assets/logo-symbol-light.svg" alt=""><span>MindCanvas</span></a>
      <div class="side-sub">바이브코딩 풀스택 개발 특별교육<br><small>전국 대학 혁신지원센터장 · 웹 워크북</small></div>
      ${NAV.map(g => `<div class="nav-h">${esc(g.h)}</div>${g.items.map(([id, ic, label]) => {
        if (id.startsWith('@')) return `<a class="nav-i" href="${id.slice(1)}" target="_blank" rel="noopener"><span class="ni">${ic}</span>${esc(label)}</a>`;
        const isS = id.startsWith('s-');
        const done = isS && S['done:' + id.slice(2)];
        return `<a class="nav-i ${cur === id ? 'on' : ''} ${isS ? 'ses' : ''}" href="#${id}"><span class="ni">${esc(ic)}</span>${esc(label)}${done ? '<span class="ok">✓</span>' : ''}</a>`;
      }).join('')}`).join('')}
      <div class="side-foot">입력한 내용은 이 브라우저에만 저장됩니다.<br><a href="#forms">백업 · 내보내기</a></div>`;
  }

  /* ---------- 공통 조각 ---------- */
  const cardHTML = c => `<article class="pcard" id="card-${c.no}">
      <div class="pc-h"><span class="pc-no">카드 ${c.no}</span><span class="pc-tool">${esc(c.tool)}</span><button class="btn small copy" data-copy="card:${c.no}">복사</button></div>
      <h3>${esc(c.title)}</h3><p class="pc-t">${esc(c.text).replace(/___/g, '<mark>___</mark>')}</p></article>`;
  const cardByNo = n => IC.cards.find(c => c.no === n);
  const dl = (href, label, kind) => `<a class="dl ${kind || ''}" href="${href}" download>${label}</a>`;

  /* ---------- 처음 ---------- */
  function home() {
    const ses = IC.sessions;
    return `<section class="hero">
      <div class="hero-in">
        <div class="chips"><span>2026. 12. 22.(화) ~ 23.(수)</span><span>14시간 · 8교시</span><span>바이브코딩 57%</span></div>
        <h1>바이브코딩 풀스택 개발 특별교육</h1>
        <p>전국 대학 혁신지원센터장 대상 — 화면에서 저장 · 로그인 · 배포 · 코드 관리 · AI 기능까지, 이틀 동안 <b>현장 업무 앱 하나</b>를 공개 주소로 만듭니다. 그리고 그 경험으로 <b>센터 확산 로드맵</b>을 세웁니다.</p>
        <div class="hero-btn"><a class="btn" href="#s-D1-1">1교시부터 시작 →</a><a class="btn ghost-l" href="files/ic1222-workbook.pdf" target="_blank" rel="noopener">워크북 PDF</a><a class="btn ghost-l" href="https://univs.mindcanvas.co.kr/ref/" target="_blank" rel="noopener">참고자료 사이트 ↗</a></div>
      </div>
    </section>
    <section class="block"><h2>이틀의 지도 — 내 손에 남는 것</h2>
      <p class="lead">교시마다 산출물이 하나씩 남고, 다음 교시의 재료가 됩니다. 카드를 누르면 그 교시의 슬라이드 · 할 일 · 지시문 카드 · 양식이 열립니다.</p>
      ${['D1', 'D2'].map(day => `<h3 class="day-h">${day === 'D1' ? '1일차 · 12. 22.(화)' : '2일차 · 12. 23.(수)'}</h3><div class="smap">${ses.filter(s => s.id.startsWith(day)).map(s => `<a class="sm ${S['done:' + s.id] ? 'done' : ''}" href="#s-${s.id}">
          <img src="slides/${s.id}/${pad(s.thumb)}.jpg?v=${V}" alt="" loading="lazy">
          <div class="sm-b"><div class="sm-top"><b>${s.id}</b><span>${esc(s.time)}</span><em class="area a-${esc(s.area)}">${esc(s.area)}</em></div>
          <h4>${esc(s.title)}</h4><p>🎁 ${esc(s.out)}</p>${S['done:' + s.id] ? '<span class="ok-b">✓ 했어요</span>' : ''}</div></a>`).join('')}</div>`).join('')}
    </section>
    ${(() => { const x = ses.find(s => s.id === 'EX'); return x ? `<section class="block"><h2>보강 자료 — 개발 실무</h2><a class="exb" href="#s-EX"><img src="slides/EX/${pad(x.thumb)}.jpg?v=${V}" alt="" loading="lazy"><div><b>EX · ${esc(x.title)}</b><p>${esc(x.sub)}</p><span>API · 모델 · SLM · 보안 · 기존 시스템(Legacy) 연동 · ${x.n}쪽 · 지시문 카드 14 · 15</span></div></a></section>` : ''; })()}
    <section class="block two">
      <div><h2>막혔을 때 3단계</h2><ol class="steps">${IC.stuck.map(r => `<li><b>${esc(r[0])}</b> ${esc(r[1])}</li>`).join('')}</ol></div>
      <div><h2>이 사이트 쓰는 법</h2><ul class="howto">
        <li>교시 화면의 <b>슬라이드</b>는 ← → 키로 넘기고, 그림을 누르면 크게 봅니다.</li>
        <li><b>지시문 카드</b>는 「복사」로 가져가 밑줄 칸(<mark>___</mark>)만 바꿉니다.</li>
        <li><b>내 앱 양식</b>에 쓴 내용은 이 브라우저에 저장되고, 사양서 · 지시서는 자동으로 한 덩어리 글이 됩니다.</li>
        <li>비밀 키 값은 어디에도 적지 않습니다 — <a href="#keys">키 카드</a> 참고.</li>
        <li>실습 화면은 2026. 12. 기준입니다. 버튼 이름이 다르면 강사 화면을 따릅니다.</li></ul></div>
    </section>`;
  }

  /* ---------- 교시 ---------- */
  function session(id) {
    const s = IC.sessions.find(x => x.id === id);
    if (!s) return notFound();
    const idx = IC.sessions.indexOf(s);
    const prev = IC.sessions[idx - 1], next = IC.sessions[idx + 1];
    const cur = Math.min(Math.max(+S['slide:' + id] || 1, 1), s.n);
    const formsMap = { f41: '4-1 앱 주제 · 사용자 카드', f42: '4-2 지시 틀 · 확인 기준', f43: '4-3 사양서 1쪽', f44: '4-4 센터 확산 로드맵', f61: '6-1 AI 기능 품질 측정표', f62: '6-2 위임 지시서 5줄', f63: '6-3 앱/에이전트 판정표', f64: '6-4 운영 5대 점검', f65: '6-5 AI 활용 규칙', goals: '과정 목표 12항목 체크', keys: '키 카드 · RLS 템플릿' };
    return `<div class="s-head">
        <div class="crumb">${esc(s.day)} · ${esc(s.time)} · <em class="area a-${esc(s.area)}">${esc(s.area)}</em></div>
        <h1><span class="sid">${s.id}</span> ${esc(s.title)}</h1>
        <p class="lead">${esc(s.sub)}</p>
        <div class="out">🎁 이번 교시 산출물 <b>${esc(s.out)}</b></div>
      </div>
      <section class="viewer" data-id="${s.id}" data-n="${s.n}">
        <div class="v-stage"><button class="v-arrow l" data-go="-1" aria-label="이전 슬라이드">‹</button>
          <img id="vImg" src="slides/${s.id}/${pad(cur)}.jpg?v=${V}" alt="${esc(s.id)} 슬라이드 ${cur}" data-zoom>
          <button class="v-arrow r" data-go="1" aria-label="다음 슬라이드">›</button></div>
        <div class="v-bar"><span id="vPg">${cur} / ${s.n}</span><span class="v-t" id="vT">${esc(s.outline[cur - 1].t)}</span>
          <span class="v-act"><button class="btn small ghost" data-full>전체 화면</button>${dl(`files/ic1222-${s.id}-slides.pdf`, 'PDF')}${dl(`files/ic1222-${s.id}-slides.pptx`, 'PPTX')}</span></div>
        <div class="thumbs" id="thumbs">${s.outline.map(o => `<button class="th ${o.i === cur ? 'on' : ''}" data-i="${o.i}" title="${esc(o.i + '. ' + o.t)}"><img src="slides/${s.id}/${pad(o.i)}.jpg?v=${V}" alt="" loading="lazy"><span>${o.i}</span></button>`).join('')}</div>
      </section>
      ${s.practice.length ? `<section class="block"><h2>실습 — 할 일과 완료 기준</h2><div class="prac">${s.practice.map((p, i) => {
        const k = `pr:${s.id}:${i}`;
        return `<article class="pc"><div class="pc-top"><span class="tm">실습 · ${esc(p.time)}</span><h3>${esc(p.title)}</h3><p class="muted">${esc(p.sub)}</p></div>
          <div class="pc-cols"><div><h4>할 일</h4><ol>${p.do.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${p.pick ? `<p class="pick">고르기: ${esc(p.pick)}</p>` : ''}</div>
          <div class="crit"><h4>완료 기준</h4>${p.done.map((x, j) => `<label class="chk"><input type="checkbox" data-k="${k}:${j}" ${S[k + ':' + j] ? 'checked' : ''}> ${esc(x)}</label>`).join('')}${p.stuck ? `<p class="stuck">막히면 → ${esc(p.stuck)}</p>` : ''}</div></div></article>`;
      }).join('')}</div></section>` : ''}
      ${s.cards.length ? `<section class="block"><h2>이 교시의 지시문 카드</h2><div class="pcards">${s.cards.map(n => cardHTML(cardByNo(n))).join('')}</div></section>` : ''}
      ${s.forms.length ? `<section class="block"><h2>워크북 양식</h2><div class="flinks">${s.forms.map(f => `<a class="fl" href="#${f === 'keys' ? 'keys' : f === 'goals' ? 'goals' : 'forms/' + f}">✏️ ${esc(formsMap[f])} →</a>`).join('')}</div></section>` : ''}
      ${s.three.length ? `<section class="block three"><h2>이것만 가져가세요</h2><ol>${s.three.map(l => `<li>${esc(l)}</li>`).join('')}</ol></section>` : ''}
      <div class="done-row"><label class="big-chk"><input type="checkbox" data-k="done:${s.id}" ${S['done:' + s.id] ? 'checked' : ''}> 이 교시를 마쳤어요</label></div>
      <nav class="pn">${prev ? `<a href="#s-${prev.id}">← ${prev.id} ${esc(prev.short)}</a>` : '<span></span>'}${next ? `<a href="#s-${next.id}">${next.id} ${esc(next.short)} →</a>` : '<a href="#goals">목표 12항목 마무리 점검 →</a>'}</nav>`;
  }
  function setSlide(i) {
    const v = $('.viewer'); if (!v) return;
    const id = v.dataset.id, n = +v.dataset.n; i = Math.min(Math.max(i, 1), n);
    const s = IC.sessions.find(x => x.id === id);
    $('#vImg').src = `slides/${id}/${pad(i)}.jpg?v=${V}`; $('#vImg').alt = `${id} 슬라이드 ${i}`;
    $('#vPg').textContent = `${i} / ${n}`; $('#vT').textContent = s.outline[i - 1].t;
    document.querySelectorAll('.th').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    const on = $('.th.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    S['slide:' + id] = i; save();
    if (!$('#lightbox').hidden) openLB();
  }
  const curSlide = () => { const v = $('.viewer'); return v ? (+S['slide:' + v.dataset.id] || 1) : 0; };
  function openLB(src) {
    const lb = $('#lightbox'); const v = $('.viewer');
    src = src || (v ? $('#vImg').src : '');
    lb.innerHTML = `<img src="${src}" alt="">${v ? '<button class="lb-a l" data-go="-1" aria-label="이전">‹</button><button class="lb-a r" data-go="1" aria-label="다음">›</button>' : ''}<button class="lb-x" data-closelb aria-label="닫기">×</button>`;
    lb.hidden = false;
  }

  /* ---------- 지시문 카드 ---------- */
  const cards = () => `<div class="p-head"><h1>지시문 카드 15</h1><p class="lead">그대로 복사해 쓰고, 밑줄 칸(<mark>___</mark>)만 내 앱에 맞게 바꿉니다. 한 번에 한 가지만 시킵니다.</p></div>
    <div class="pcards">${IC.cards.map(cardHTML).join('')}</div>`;

  /* ---------- 양식 ---------- */
  const F = {
    f41: { t: '4-1. 앱 주제 · 사용자 카드', s: 'D1-1', fields: [['scene', '내 과목 · 업무 장면'], ['who', '누가 쓰나'], ['pain', '무엇이 불편한가'], ['name', '앱 이름(가칭)'], ['track', '트랙', 'radio', ['기본 트랙', '도전 트랙']]] },
    f42: { t: '4-2. 지시 틀 3줄 · 결과 확인 기준 3줄', s: 'D1-2', fields: [['goal', '목표'], ['ctx', '맥락'], ['ver', '검증'], ['c1', '확인 기준 1 — 사실 · 숫자는'], ['c2', '확인 기준 2 — 앱 동작은'], ['c3', '확인 기준 3 — 코드 변경은']] },
    f43: { t: '4-3. 사양서 1쪽', s: 'D1-3', head: '아래 사양서대로 웹앱의 ‘화면(프론트엔드)’만 만들어 주세요. 데이터 저장과 로그인은 다음 단계에서 연결할 예정이니, 지금은 임시 샘플 데이터 5개로 동작하게 해 주세요.', note: '프로그래밍 언어 · 프레임워크 같은 기술 이름은 쓰지 않습니다. 기술은 AI가 고릅니다.',
      fields: [['name', '[앱 이름]'], ['users', '[사용자]', 'ta', '누가 — 무엇을 / 누가 — 무엇을'], ['screens', '[화면] 3~4개', 'ta', '① 로그인  ② 목록  ③ 입력  ④ 상세'], ['data', '[데이터] 표 1~2개', 'ta', '표 이름: 열 — (기본 트랙은 예제와 같은 열에 이름만 바꿈)'], ['perm', '[권한]', 'ta', '누가 무엇을 보고 · 고칠 수 있나'], ['doneq', '[완료 기준]', 'ta', '…하면 …에 나타나고, …하면 …로 바뀐다'], ['design', '[디자인]', 'in', '깔끔한 한국어 UI, 밝은 배경, 포인트 색']] },
    f44: { t: '4-4. 센터 확산 로드맵 — 내 앱과 우리 센터의 첫 30일', s: 'D2-4', fields: [['w1', '1주 · 정리', 'ta', 'README · 관리자 2인 · 운영 5대 점검 판정 · 목표 점검에서 남은 1항목'], ['w2', '2주 · 동료 시험', 'ta', '써 볼 교수 · 직원 2~3명과 받을 의견'], ['w3', '3~4주 · 한 반 공개', 'ta', '과목 · 부서와 AI 활용 규칙 단계(6-5)'], ['d30', '30일 · 센터 공유', 'ta', '센터 앱 갤러리 등록 · 다음 학기 계획'], ['sup', '센터 지원 구조', 'ta', '□ 교원 연수 □ 교육과정 워크숍 □ 학과 앱 지원 — 먼저 할 것과 담당'], ['tgt', '확산 대상', 'ta', '첫 학기 함께할 학과 · 부서와 인원']] },
    f62: { t: '6-2. 위임 지시서 5줄', s: 'D2-2', fields: [['goal', '목표'], ['src', '자료'], ['steps', '단계'], ['fmt', '산출물 형식'], ['scope', '범위와 확인', 'ta', '하지 말 것 · 승인받을 지점 · 검수 방법']] },
    f63: { t: '6-3. 앱/에이전트 판정표 — 판단 질문 5개', s: 'D2-2', custom: 'judge' },
    f61: { t: '6-1. AI 기능 품질 측정표 — 질문 10건', s: 'D2-3', custom: 'quality' },
    f64: { t: '6-4. 운영 5대 점검 · 잠금 게이트', s: 'D2-4', custom: 'ops' },
    f65: { t: '6-5. AI 활용 규칙 — 과제 · 평가 AI 허용 단계와 AI 사용 표기', s: 'D2-4', custom: 'ladder' }
  };
  const fk = (f, k) => `f:${f}:${k}`;
  function fieldHTML(f, [k, label, type, ph]) {
    const key = fk(f, k);
    if (type === 'radio') return `<div class="fr"><label>${esc(label)}</label><div class="rad">${ph.map(o => `<label><input type="radio" name="${key}" value="${esc(o)}" data-k="${key}" ${val(key) === o ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div></div>`;
    if (type === 'in') return `<div class="fr"><label for="${key}">${esc(label)}</label><input id="${key}" data-k="${key}" value="${esc(val(key))}" placeholder="${esc(ph || '')}"></div>`;
    return `<div class="fr"><label for="${key}">${esc(label)}</label><textarea id="${key}" data-k="${key}" rows="2" placeholder="${esc(ph || '')}">${esc(val(key))}</textarea></div>`;
  }
  function assembled(f) {
    const d = F[f];
    if (f === 'f43') return [d.head, '', ...d.fields.map(([k, l]) => `${l} ${val(fk(f, k)) || '(비어 있음)'}`)].join('\n');
    if (f === 'f62') return d.fields.map(([k, l]) => `${l}: ${val(fk(f, k)) || '(비어 있음)'}`).join('\n');
    if (f === 'f42') return `목표: ${val(fk(f, 'goal'))}\n맥락: ${val(fk(f, 'ctx'))}\n검증: ${val(fk(f, 'ver'))}`;
    if (d.fields) return d.fields.map(([k, l]) => `${l}: ${val(fk(f, k))}`).join('\n');
    return '';
  }
  function judge() {
    const Q = IC.judge.slice(1, 6).map(r => r[0]);
    const cols = [0, 1, 2];
    const res = c => { let y = 0, n = 0; Q.forEach((_, i) => { const v = val(`f:f63:${c}:${i}`); if (v === '예') y++; if (v === '아니오') n++; }); if (y + n < 5) return `<span class="muted">${y + n}/5 답함</span>`; return y >= 4 ? '<b class="j-app">📱 앱으로</b>' : n >= 4 ? '<b class="j-ag">🤖 에이전트에게</b>' : '<b class="j-mid">🔁 에이전트로 먼저 → 앱</b>'; };
    return `<div class="tblw"><table class="ft"><tr><th>판단 질문</th>${cols.map(c => `<th><input data-k="f:f63:name${c}" value="${esc(val('f:f63:name' + c))}" placeholder="업무 ${'ABC'[c]}"></th>`).join('')}</tr>
      ${Q.map((q, i) => `<tr><td>${esc(q)}</td>${cols.map(c => `<td class="yn">${['예', '아니오'].map(o => `<label><input type="radio" name="j${c}${i}" value="${o}" data-k="f:f63:${c}:${i}" ${val(`f:f63:${c}:${i}`) === o ? 'checked' : ''}> ${o}</label>`).join('')}</td>`).join('')}</tr>`).join('')}
      <tr class="sum"><td>판정</td>${cols.map(c => `<td id="jr${c}">${res(c)}</td>`).join('')}</tr></table></div>
      <p class="note">‘예’가 많으면 앱, ‘아니오’가 많으면 에이전트. 애매하면 실무 순서대로: 에이전트로 먼저 해 보고 → 절차가 굳으면 앱으로 → 에이전트가 그 앱을 도구로 씁니다. (예 4개 이상 = 앱, 아니오 4개 이상 = 에이전트로 표시)</p>`;
  }
  function quality() {
    const opts = ['근거 있는 답', '오답', '“모름”'];
    const tot = i => { let n = 0; for (let r = 1; r <= 10; r++) if (val(`f:f61:${r}:r`) === opts[i]) n++; return n; };
    const ev = () => { let n = 0; for (let r = 1; r <= 10; r++) if (S[`f:f61:${r}:e`]) n++; return n; };
    return `<div class="tblw"><table class="ft q"><tr><th>#</th><th>질문</th>${opts.map(o => `<th>${o}</th>`).join('')}<th>근거 표시</th></tr>
      ${Array.from({ length: 10 }, (_, j) => j + 1).map(r => `<tr><td>${r}</td><td><input data-k="f:f61:${r}:q" value="${esc(val(`f:f61:${r}:q`))}" placeholder="${r > 7 ? '자료에 없는 질문' : '질문'}"></td>${opts.map(o => `<td class="c"><input type="radio" name="q${r}" value="${esc(o)}" data-k="f:f61:${r}:r" ${val(`f:f61:${r}:r`) === o ? 'checked' : ''} aria-label="${r}번 ${esc(o)}"></td>`).join('')}<td class="c"><input type="checkbox" data-k="f:f61:${r}:e" ${S[`f:f61:${r}:e`] ? 'checked' : ''} aria-label="${r}번 근거 표시"></td></tr>`).join('')}
      <tr class="sum"><td></td><td>합계</td>${opts.map((_, i) => `<td class="c" id="qt${i}">${tot(i)}/10</td>`).join('')}<td class="c" id="qte">${ev()}/10</td></tr></table></div>
      <p class="note">질문 10건 중 3건은 자료에 없는 내용으로 넣어, “모름”이라고 답하는지 확인합니다. 목표: 근거 있는 답 7/7, 모름 3/3, 오답 0.</p>`;
  }
  function ops() {
    const no = IC.ops.map((r, i) => val(`f:f64:${i}`) === '아니오' ? r[0] : null).filter(Boolean);
    return `<div class="tblw"><table class="ft"><tr><th>점검</th><th>확인 질문</th><th>예</th><th>아니오</th></tr>
      ${IC.ops.map((r, i) => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td>${['예', '아니오'].map(o => `<td class="c"><input type="radio" name="o${i}" value="${o}" data-k="f:f64:${i}" ${val(`f:f64:${i}`) === o ? 'checked' : ''} aria-label="${esc(r[0])} ${o}"></td>`).join('')}</tr>`).join('')}</table></div>
      <p class="note" id="opsNo">${no.length ? `‘아니오’ → 로드맵 1주 차 할 일: <b>${no.map(esc).join(' · ')}</b>` : '‘아니오’가 나온 줄이 센터 확산 로드맵 1주 차의 할 일입니다.'} 학생 공개 전에는 실제 학생 정보 없이 시작합니다.</p>`;
  }
  function ladder() {
    const pick = val('f:f65:lv');
    return `<div class="lad">${IC.ladder.map(r => `<label class="lv ${pick === r[0] ? 'on' : ''}"><input type="radio" name="lv" value="${r[0]}" data-k="f:f65:lv" ${pick === r[0] ? 'checked' : ''}><i>${r[0]}</i><b>${esc(r[1])}</b><span>${esc(r[2])}</span><em>함께 내는 것: ${esc(r[3])}</em></label>`).join('')}</div>
      ${fieldHTML('f65', ['course', '과목 · 과제', 'in', '예: ○○학과 3학년 캡스톤 중간 보고서'])}
      ${fieldHTML('f65', ['mark', 'AI 사용 표기 문장', 'ta', '「이 과제의 초안 구성은 Claude(2026. 12.)로 정리했고, 사실 확인과 최종 문장은 직접 작성했습니다.」'])}
      <p class="note">인공지능 기본법(2026. 1. 22. 시행)은 생성형 AI 결과물 표시 의무를 정합니다. 규칙 문장 초안은 <a href="#card-13">카드 13</a>으로 받습니다.</p>`;
  }
  function formBlock(f) {
    const d = F[f];
    const body = d.custom ? { judge, quality, ops, ladder }[d.custom]() : `${d.head ? `<p class="fhead">첫 줄: “${esc(d.head)}”</p>` : ''}${d.fields.map(x => fieldHTML(f, x)).join('')}${d.note ? `<p class="note">${esc(d.note)}</p>` : ''}`;
    const canCopy = !!d.fields && !d.custom;
    return `<section class="form" id="form-${f}"><div class="fh"><h2>${esc(d.t)}</h2><a class="tag" href="#s-${d.s}">${d.s}</a>${canCopy ? `<button class="btn small" data-copyform="${f}">${f === 'f43' ? '사양서 통째로 복사' : f === 'f62' ? '지시서 복사' : '정리된 글 복사'}</button>` : ''}</div>${body}</section>`;
  }
  function forms(one) {
    const list = one && F[one] ? [one] : Object.keys(F);
    return `<div class="p-head"><h1>${one && F[one] ? '워크북 양식' : '내 앱 양식'}</h1><p class="lead">여기 쓴 내용은 <b>이 브라우저에만</b> 저장됩니다(서버로 보내지 않음). 다른 컴퓨터로 옮기려면 백업 파일을 받으세요. 실제 학생 정보 · 비밀 키 값은 적지 않습니다.</p>
      <div class="tools"><button class="btn small" data-export>백업 파일 받기(.json)</button><label class="btn small ghost">백업 불러오기<input type="file" accept="application/json" data-import hidden></label><button class="btn small ghost" data-txt>내 워크북 글로 받기(.txt)</button>${one ? '<a class="btn small ghost" href="#forms">모든 양식 보기</a>' : ''}</div></div>
      ${one && F[one] ? '' : `<nav class="fnav">${Object.keys(F).map(k => `<a href="#forms/${k}">${esc(F[k].t.split(' — ')[0])}</a>`).join('')}</nav>`}
      ${list.map(formBlock).join('')}`;
  }
  function allText() {
    const L = ['바이브코딩 풀스택 개발 특별교육 — 내 워크북 (' + new Date().toLocaleString('ko-KR') + ')', ''];
    L.push('[과정 목표 12항목]'); IC.goals.forEach((g, i) => L.push(`${g[1]}  시작 ${S['g:s' + i] ? '■' : '□'} 마무리 ${S['g:e' + i] ? '■' : '□'}`)); L.push('');
    ['f41', 'f42', 'f43', 'f62', 'f44'].forEach(f => { L.push('[' + F[f].t + ']'); L.push(assembled(f)); L.push(''); });
    L.push('[' + F.f63.t + ']'); [0, 1, 2].forEach(c => L.push(`${val('f:f63:name' + c) || '업무 ' + 'ABC'[c]}: ` + IC.judge.slice(1, 6).map((r, i) => val(`f:f63:${c}:${i}`) || '-').join(' / '))); L.push('');
    L.push('[' + F.f61.t + ']'); for (let r = 1; r <= 10; r++) L.push(`${r}. ${val(`f:f61:${r}:q`)} — ${val(`f:f61:${r}:r`) || '-'}${S[`f:f61:${r}:e`] ? ' · 근거 표시' : ''}`); L.push('');
    L.push('[' + F.f64.t + ']'); IC.ops.forEach((r, i) => L.push(`${r[0]}: ${val(`f:f64:${i}`) || '-'}`)); L.push('');
    L.push('[' + F.f65.t + ']'); L.push(`단계 ${val('f:f65:lv') || '-'} · ${val('f:f65:course')}`); L.push(val('f:f65:mark'));
    return L.join('\n');
  }
  function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }

  /* ---------- 목표 · 키 · 용어 · 최신 · 자료실 ---------- */
  function goals() {
    let area = '';
    const cnt = p => IC.goals.filter((_, i) => S[`g:${p}${i}`]).length;
    return `<div class="p-head"><h1>과정 목표 12항목</h1><p class="lead">시작(1일차 09:00)과 마무리(2일차 16:50)에 체크합니다. 마무리에도 비어 있는 한 항목은 <a href="#forms/f44">센터 확산 로드맵</a> 1주 차 할 일로 옮깁니다.</p></div>
      <div class="tblw"><table class="ft goals"><tr><th>영역</th><th>이틀 뒤 내가 할 수 있는 것</th><th>시작</th><th>마무리</th></tr>
      ${IC.goals.map((g, i) => { const a = g[0] !== area; area = g[0]; return `<tr class="${a ? 'ga' : ''}"><td>${a ? `<b>${esc(g[0])}</b>` : ''}</td><td>${esc(g[1])}</td><td class="c"><input type="checkbox" data-k="g:s${i}" ${S['g:s' + i] ? 'checked' : ''} aria-label="시작 ${i + 1}"></td><td class="c"><input type="checkbox" data-k="g:e${i}" ${S['g:e' + i] ? 'checked' : ''} aria-label="마무리 ${i + 1}"></td></tr>`; }).join('')}
      <tr class="sum"><td></td><td>합계</td><td class="c" id="gs">${cnt('s')}/12</td><td class="c" id="ge">${cnt('e')}/12</td></tr></table></div>`;
  }
  const keys = () => `<div class="p-head"><h1>키 카드 — 어디서 받아, 어디에 넣나</h1><p class="lead">키를 옮기다 이름을 하나만 틀려도 화면이 비어 버립니다. 받을 때마다 체크하고, 이름은 복사해서 붙여 넣으세요. <b>키 값 자체는 어디에도 적지 않습니다.</b></p></div>
    <div class="tblw"><table class="ft"><tr><th>키</th><th>공개 여부</th><th>어디서 받나</th><th>어디에 넣나 (이름)</th><th>확인</th></tr>
    ${IC.keys.map((r, i) => `<tr><td><b>${esc(r[0])}</b></td><td><span class="pill ${/비밀/.test(r[1]) ? 'sec' : 'pub'}">${esc(r[1])}</span></td><td>${esc(r[2])}</td><td>${esc(r[3]).replace(/(VITE_[A-Z_]+|GEMINI_API_KEY)/g, '<code class="cp" data-copytext="$1" title="복사">$1</code>')}</td><td class="c">${r[4] === '—' ? '—' : `<input type="checkbox" data-k="k:${i}" ${S['k:' + i] ? 'checked' : ''} aria-label="${esc(r[0])} 확인">`}</td></tr>`).join('')}</table></div>
    <section class="block"><h2>키 규칙 5가지</h2><ul class="rules">${IC.keyrules.map(r => `<li>${esc(r)}</li>`).join('')}</ul><p class="note">환경변수 이름은 실습 템플릿 기준입니다. 강사 화면에 표시된 이름과 다르면 강사 화면을 따릅니다.</p></section>
    <section class="block"><div class="fh"><h2>RLS 템플릿 — 1일차 4교시 (기본 트랙: 수업 질문 게시판)</h2><button class="btn small" data-copytext-sql>SQL 복사</button></div>
    <p class="lead">Supabase › SQL Editor에 붙여 넣고 Run 합니다. 표 이름 · 열 이름은 사양서의 데이터 표에 맞게 Claude Code가 바꿔 줍니다.</p><pre class="sql">${esc(IC.sql)}</pre>
    <p class="note">교수만 답변하는 것처럼 역할별 권한이 필요한 기능은 도전 트랙에서 다룹니다. 실습에서는 Authentication › Email의 “Confirm email”을 끄고 진행합니다.</p></section>`;
  const glossary = () => `<div class="p-head"><h1>용어집 — 쉬운 말로</h1><input class="search" id="gq" placeholder="용어 찾기 (예: RLS, 토큰)" aria-label="용어 찾기"></div>
    <div class="gl" id="gl">${IC.glossary.map(r => `<div class="g"><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</div>`;
  const latest = () => `<div class="p-head"><h1>12월 최신 정보 — 2026. 12. 19. 기준</h1><p class="lead">11월 3일판 이후 바뀐 것만 모았습니다. 요금 · 무료 조건은 바뀔 수 있어 교육 당일 아침 다시 확인합니다.</p></div>
    <div class="tblw"><table class="ft models"><tr>${IC.models[0].map(h => `<th>${esc(h)}</th>`).join('')}</tr>${IC.models.slice(1).map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<td><b>${esc(c)}</b></td>`).join('')}</tr>`).join('')}</table></div>
    <section class="block"><h2>도구 · 무료 조건에서 바뀐 것</h2><div class="tblw"><table class="ft"><tr><th>바뀐 것</th><th>이번 과정에 주는 의미</th><th>날짜</th></tr>${IC.changes.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="nw">${esc(r[2])}</td></tr>`).join('')}</table></div>
    <p class="note">모델 이름과 날짜는 각 회사 공식 발표 기준입니다. 실습 기본 모델: Claude Code는 플랜 기본값, Gemini API는 gemini-3.8-flash.</p></section>
    <section class="block"><h2>슬라이드에서 더 보기</h2><div class="flinks"><a class="fl" href="#s-D1-1">D1-1 AI 최신 트렌드와 최신 도구 →</a><a class="fl" href="#s-D2-3">D2-3 12월 토큰 단가 →</a><a class="fl" href="#s-D2-4">D2-4 센터가 정해 줄 것 →</a></div></section>`;
  function docs() {
    const ses = IC.sessions;
    return `<div class="p-head"><h1>자료실</h1><p class="lead">이 과정의 워크북과 슬라이드를 모두 받을 수 있습니다. 모든 자료는 주식회사 마인드캔버스가 제작했습니다.</p></div>
      <section class="block"><h2>참가자 워크북 (12/19판)</h2><div class="docs">
        <div class="doc"><div class="dico">📘</div><div><b>참가자 워크북 공통편</b><p>용어집 · 키 카드 · 지시문 카드 13 · 양식 · 12월 최신 정보 (10쪽)</p></div><div class="dact"><a class="dl" href="files/ic1222-workbook.pdf" target="_blank" rel="noopener">PDF 보기</a>${dl('files/ic1222-workbook.docx', 'Word')}</div></div></div></section>
      <section class="block"><h2>교시별 슬라이드 (8덱 · 133쪽) + 보강 EX (26쪽)</h2><div class="docs">${ses.map(s => `<div class="doc"><img class="dth" src="slides/${s.id}/01.jpg?v=${V}" alt="" loading="lazy"><div><b>${s.id} ${esc(s.title)}</b><p>${esc(s.day)} ${esc(s.time)} · ${s.n}쪽</p></div><div class="dact"><a class="dl" href="#s-${s.id}">보기</a>${dl(`files/ic1222-${s.id}-slides.pdf`, 'PDF')}${dl(`files/ic1222-${s.id}-slides.pptx`, 'PPTX')}</div></div>`).join('')}</div>
        <p class="note"><a class="dl" href="files/ic1222-all-slides.pdf" download>8덱 PDF 한 파일로 받기</a></p></section>
      <section class="block refbox"><div><h2>📚 대학교육 참고자료</h2><p>개념 영상 · 개념 그림 · 에이전트와 도구 안내 · 웹 배포와 API 안내 · 평가 설계 자료를 한곳에 모았습니다.</p></div><a class="btn" href="https://univs.mindcanvas.co.kr/ref/" target="_blank" rel="noopener">참고자료 사이트 열기 ↗</a></section>`;
  }
  const notFound = () => `<div class="p-head"><h1>페이지를 찾을 수 없습니다</h1><p><a href="#home">처음으로</a></p></div>`;

  /* ---------- 라우터 ---------- */
  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'home';
    let html, nav = h;
    if (h === 'home') html = home();
    else if (h.startsWith('s-')) html = session(h.slice(2));
    else if (h === 'cards') html = cards();
    else if (h.startsWith('card-')) { html = cards(); nav = 'cards'; }
    else if (h === 'forms') html = forms();
    else if (h.startsWith('forms/')) { html = forms(h.slice(6)); nav = 'forms'; }
    else if (h === 'goals') html = goals();
    else if (h === 'keys') html = keys();
    else if (h === 'glossary') html = glossary();
    else if (h === 'latest') html = latest();
    else if (h === 'docs') html = docs();
    else html = notFound();
    renderNav(nav);
    const m = $('#main'); m.innerHTML = html;
    document.body.classList.remove('menu-open'); $('#scrim').hidden = true;
    const t = h.startsWith('card-') ? document.getElementById(h) : null;
    if (t) { t.scrollIntoView(); t.classList.add('flash'); } else window.scrollTo(0, 0);
    const title = m.querySelector('h1'); document.title = (title ? title.textContent.trim() + ' · ' : '') + '바이브코딩 풀스택 특별교육';
    const on = $('.th.on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener('click', e => {
    const t = e.target;
    const c = t.closest('[data-copy]'); if (c) { const n = +c.dataset.copy.split(':')[1]; copy(cardByNo(n).text); return; }
    const cf = t.closest('[data-copyform]'); if (cf) { copy(assembled(cf.dataset.copyform)); return; }
    const ct = t.closest('[data-copytext]'); if (ct) { copy(ct.dataset.copytext); return; }
    if (t.closest('[data-copytext-sql]')) { copy(IC.sql); return; }
    const go = t.closest('[data-go]'); if (go) { setSlide(curSlide() + +go.dataset.go); return; }
    const th = t.closest('.th'); if (th) { setSlide(+th.dataset.i); return; }
    if (t.closest('[data-zoom]') || t.closest('[data-full]')) { openLB(); return; }
    if (t.closest('[data-closelb]') || t.id === 'lightbox') { $('#lightbox').hidden = true; return; }
    if (t.closest('#menuBtn')) { document.body.classList.add('menu-open'); $('#scrim').hidden = false; return; }
    if (t.id === 'scrim') { document.body.classList.remove('menu-open'); $('#scrim').hidden = true; return; }
    if (t.closest('[data-export]')) { download('ic1222-내워크북-백업.json', JSON.stringify(S, null, 1), 'application/json'); return; }
    if (t.closest('[data-txt]')) { download('ic1222-내워크북.txt', allText(), 'text/plain;charset=utf-8'); return; }
  });
  const onInput = e => {
    const el = e.target; const k = el.dataset && el.dataset.k; if (!k) return;
    if (el.type === 'checkbox') { if (el.checked) S[k] = true; else delete S[k]; }
    else S[k] = el.value;
    save();
    if (k.startsWith('done:')) { renderNav('s-' + k.slice(5)); if (el.checked) toast('수고하셨습니다 ✓'); }
    if (k.startsWith('f:f63:') && /:\d:\d$/.test(k)) { const c = k.split(':')[2]; const box = document.getElementById('jr' + c); if (box) { const tmp = document.createElement('div'); tmp.innerHTML = judge(); box.innerHTML = tmp.querySelector('#jr' + c).innerHTML; } }
    if (k.startsWith('f:f61:')) { const tmp = document.createElement('div'); tmp.innerHTML = quality(); ['qt0', 'qt1', 'qt2', 'qte'].forEach(id => { $('#' + id).textContent = tmp.querySelector('#' + id).textContent; }); }
    if (k.startsWith('f:f64:')) { const tmp = document.createElement('div'); tmp.innerHTML = ops(); $('#opsNo').innerHTML = tmp.querySelector('#opsNo').innerHTML; }
    if (k === 'f:f65:lv') document.querySelectorAll('.lv').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
    if (k.startsWith('g:')) { $('#gs').textContent = IC.goals.filter((_, i) => S['g:s' + i]).length + '/12'; $('#ge').textContent = IC.goals.filter((_, i) => S['g:e' + i]).length + '/12'; }
  };
  document.addEventListener('input', onInput);
  document.addEventListener('change', e => {
    if (e.target.matches('[data-import]')) {
      const f = e.target.files[0]; if (!f) return;
      f.text().then(t => { try { const o = JSON.parse(t); if (typeof o !== 'object' || !o) throw 0; S = o; save(); route(); toast('백업을 불러왔습니다'); } catch (err) { toast('백업 파일을 읽지 못했습니다'); } });
      return;
    }
    if (e.target.type === 'radio' || e.target.type === 'checkbox') onInput(e);
  });
  document.addEventListener('keyup', e => {
    if (e.target.id === 'gq') { const q = e.target.value.trim().toLowerCase(); document.querySelectorAll('#gl .g').forEach(g => { g.hidden = q && !g.textContent.toLowerCase().includes(q); }); }
  });
  document.addEventListener('keydown', e => {
    if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { $('#lightbox').hidden = true; return; }
    if (!$('.viewer')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { setSlide(curSlide() + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { setSlide(curSlide() - 1); e.preventDefault(); }
  });
  let tx = null;
  document.addEventListener('touchstart', e => { if (e.target.closest('.v-stage, #lightbox')) tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) setSlide(curSlide() + (dx < 0 ? 1 : -1)); }, { passive: true });
  window.addEventListener('hashchange', route);
  route();
})();
