// 슬라이드 HTML 엔진 — decks.js의 쪽 데이터를 1920×1080 HTML로 만든다
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// **굵게**, ==강조==, 줄바꿈
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/==(.+?)==/g, '<mark>$1</mark>').replace(/\n/g, '<br>');
const IMG = id => `caps/${id}.jpg`;

function frame(id, cap, cls = '') {
  return `<figure class="shot ${cls}"><div class="bar"><i></i><i></i><i></i></div><img src="${IMG(id)}">${cap ? `<figcaption>${md(cap)}</figcaption>` : ''}</figure>`;
}
const head = s => `${s.over ? `<div class="over">${md(s.over)}</div>` : ''}<h2>${md(s.title)}</h2>${s.sub ? `<p class="sub">${md(s.sub)}</p>` : ''}`;

const D = {}; // diagrams
D.chain = (s) => {
  const items = [['D1-1', '앱 주제 카드'], ['D1-2', '지시 틀·확인 기준'], ['D1-3', '사양서·저장소'], ['D1-4', '① 공개 URL'], ['D2-1', '② PR·미리보기'], ['D2-2', '③ 판정표·지시서'], ['D2-3', '④ AI 기능'], ['D2-4', '⑤ 운영 ⑥ 로드맵']];
  return `<div class="chain">${items.map(([k, v], i) => `<div class="ch ${s.cur === k ? 'cur' : ''} ${i < 4 ? 'd1' : 'd2'}"><small>${k}</small><b>${v}</b></div>${i < 7 ? '<span class="arr">›</span>' : ''}`).join('')}</div>`;
};
D.stack = () => `<div class="stack">${[
  ['🖥️', '화면 (프론트엔드)', '보고 누르는 곳', 'Google AI Studio · Claude Code'],
  ['⚙️', '서버 (백엔드)', '로그인 · AI 호출 · 비밀 키', 'Vercel 서버 함수 · Supabase Auth'],
  ['🗄️', '데이터베이스', '표로 저장 · 행마다 자물쇠', 'Supabase (Postgres + RLS)'],
  ['🚀', '배포 · 코드 관리', '주소로 공개 · 기록 · 되돌리기', 'GitHub · Vercel']].map(([i, a, b, c], k) => `<div class="lv lv${k}"><span class="ic">${i}</span><b>${a}</b><em>${b}</em><span class="lvtool">${c}</span></div>`).join('')}</div>`;
D.restaurant = () => `<div class="rest">
  <div class="rb"><div class="ri">🍽️</div><b>홀 = 화면</b><p>손님(사용자)이 보고 주문</p><span>브라우저 · 공개 키만</span></div><div class="ra">주문 →<br>← 음식</div>
  <div class="rb k"><div class="ri">👨‍🍳</div><b>주방 = 서버</b><p>주문 처리 · 비밀 레시피</p><span>비밀 키는 여기에만</span></div><div class="ra">재료 →<br>← 보관</div>
  <div class="rb s"><div class="ri">📦</div><b>창고 = 데이터베이스</b><p>표로 정리해 보관</p><span>칸마다 자물쇠(RLS)</span></div></div>`;
D.desk = () => `<div class="desk"><div class="papers">${[['히든 프롬프트', '서비스가 먼저 깔아 둔 지시'], ['지시 파일 · 스킬', 'CLAUDE.md · 저장된 작업 설명서'], ['지난 대화', '앞에서 주고받은 말 전부'], ['첨부 파일 · 도구 결과', '읽은 파일 · 검색 결과'], ['지금 질문', '방금 입력한 문장']].map(([a, b], i) => `<div class="pp p${i}"><b>${a}</b><span>${b}</span></div>`).join('')}</div><div class="deskside"><div class="model">LLM</div><p>질문할 때마다 <b>책상 위 전부를 처음부터 다시 읽습니다</b>.<br>책상이 넘치면 앞부분부터 흐려집니다.</p><div class="tips"><span>새 대화</span><span>요약하고 넘기기</span><span>규칙은 지시 파일에</span></div></div></div>`;
D.tokens = () => `<div class="tok"><div class="q">“이번 학기 우리 센터의 목표는 <u>　　　</u>”</div>${[['교원 AI 역량 강화', 46], ['학과별 AI 교과목 개발', 27], ['학생 AI 활용 지원', 17], ['예산 집행', 6], ['휴식', 1]].map(([a, p]) => `<div class="tb"><span>${a}</span><div class="bar"><i style="width:${p * 1.8}%"></i></div><em>${p}%</em></div>`).join('')}<p class="cap">예시 그림 — 모델은 다음 조각(토큰)을 확률로 고릅니다. 그래서 <b>그럴듯함 ≠ 사실</b>.</p></div>`;
D.harness = () => `<div class="har"><div class="ring">${['📂 파일 읽기·쓰기', '⌨️ 명령 실행', '🌐 브라우저', '📜 지시 파일·스킬', '🧠 기억·요약', '🔐 권한·승인'].map((t, i) => `<div class="hn h${i}">${t}</div>`).join('')}<div class="core"><b>모델</b><span>LLM</span></div></div><div class="hl">하네스 = 모델을 반복해 부르고, 도구를 실제로 실행해 주는 <b>일하는 틀</b></div></div>`;
D.loop = () => `<div class="loop">${[['🗺️', '계획', '할 일을 쪼갠다'], ['🛠️', '실행', '파일·명령·도구'], ['🔍', '확인', '빌드·테스트·화면'], ['✏️', '수정', '틀린 곳 고치기']].map(([i, a, b], k) => `<div class="ln l${k}"><span>${i}</span><b>${a}</b><em>${b}</em></div>`).join('')}<div class="lc">목표가<br>될 때까지</div></div>`;
D.git = () => `<svg class="gitsvg" viewBox="0 0 1500 420"><defs><marker id="ah" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="#c9a96e"/></marker></defs>
<line x1="80" y1="120" x2="1420" y2="120" stroke="#243455" stroke-width="10" stroke-linecap="round"/>
<path d="M420 120 C 500 120, 500 300, 580 300 L 980 300 C 1060 300, 1060 120, 1140 120" fill="none" stroke="#1f6f8b" stroke-width="10" stroke-dasharray="1 0"/>
${[[160, 120, 'main'], [420, 120, ''], [1140, 120, '병합'], [1360, 120, '']].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="#243455"/>`).join('')}
${[[660, 300], [820, 300], [960, 300]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="24" fill="#1f6f8b"/>`).join('')}
<text x="80" y="70" font-size="34" font-weight="800" fill="#243455">main = 손님이 보는 가게</text>
<text x="600" y="380" font-size="32" font-weight="700" fill="#1f6f8b">작업 브랜치 = 뒷방 작업대 (미리보기 주소)</text>
<text x="1060" y="70" font-size="30" font-weight="700" fill="#9a7a3e">PR → 확인 → 병합</text>
<text x="1300" y="190" font-size="28" fill="#5f6b7a">자동 재배포</text></svg>`;
D.keys = () => `<div class="keys"><div class="kp pub"><h4>🍽️ 홀 (브라우저)</h4><div class="key">🔓 Project URL</div><div class="key">🔓 Publishable key</div><p>누구나 볼 수 있음 → <b>RLS가 지켜 줌</b><br><code>VITE_</code>로 시작하는 이름</p></div><div class="kp sec"><h4>👨‍🍳 주방 (서버)</h4><div class="key">🔒 Secret key (service_role)</div><div class="key">🔒 Gemini API 키</div><p>브라우저 · 저장소 · 채팅창에 <b>절대 없음</b><br>Vercel 환경변수에만</p></div></div>`;
D.rls = () => `<div class="rls"><table><tr><th>작성자</th><th>질문</th><th>A가 볼 때</th><th>B가 볼 때</th></tr>${[['A 교수', '3주차 과제 범위?', '보기·고치기', '보기만'], ['B 교수', '실습 장비 예약은?', '보기만', '보기·고치기'], ['A 교수', '중간고사 공지', '보기·고치기', '보기만']].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="${r[2].includes('고치') ? 'ok' : 'lk'}">${r[2].includes('고치') ? '✏️ ' : '🔒 '}${r[2]}</td><td class="${r[3].includes('고치') ? 'ok' : 'lk'}">${r[3].includes('고치') ? '✏️ ' : '🔒 '}${r[3]}</td></tr>`).join('')}</table><p>정책 한 줄: <code>auth.uid() = user_id</code> → “내 데이터는 나만 고친다”</p></div>`;
D.deploy = () => `<div class="dep">${[['✍️', '원고', 'git push', '저장소에 올림'], ['🖨️', '인쇄', '빌드', 'Vercel이 변환 (로그에 오류)'], ['🏪', '서점', '배포 주소', 'https://내앱.vercel.app']].map(([i, a, b, c], k) => `<div class="dp"><span>${i}</span><b>${a}</b><em>${b}</em><small>${c}</small></div>${k < 2 ? '<div class="da">→</div>' : ''}`).join('')}</div><p class="depn">push 한 번이면 빌드 → 배포가 자동으로 이어집니다. 환경변수는 빌드 때 들어가므로, 바꾸면 <b>다시 배포(Redeploy)</b>.</p>`;
D.rag = () => `<div class="rag"><div class="rq">❓ “3주차 과제 제출 형식은?”</div><div class="ra2">→</div><div class="rs"><b>① 찾기</b><div class="doc">📄 강의계획서</div><div class="doc hit">📄 과제 안내문 ✓</div><div class="doc">📄 실습 규정</div></div><div class="ra2">→</div><div class="rd"><b>② 책상에 올리기</b><p>찾은 문단 + 질문</p></div><div class="ra2">→</div><div class="rans"><b>③ 근거로 답하기</b><p>“PDF 1개, 5쪽 이내입니다.”</p><span class="src">출처: 과제 안내문 2항</span><span class="no">자료에 없으면 → “자료에 없습니다”</span></div></div>`;
D.ladder = () => `<div class="lad">${[['1', '사용 금지', '시험 · 실기 · 구술'], ['2', '아이디어 · 점검만', '본문은 직접'], ['3', '초안 보조', '고친 부분 표시'], ['4', '함께 만들기', 'AI 사용 기록 제출'], ['5', '자유 사용', '결과 책임은 본인']].map(([n, a, b], i) => `<div class="st" style="height:${200 + i * 75}px"><i>${n}</i><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
D.judge = () => `<div class="jg"><div class="jq">${['① 절차가 정해져 있나', '② 결과가 매번 같아야 하나', '③ 입력 형식이 일정한가', '④ 자주 · 여러 사람이 반복하나', '⑤ 틀렸을 때 피해가 큰가'].map(t => `<div>${t}</div>`).join('')}</div><div class="jsp"><div class="jl"><b>예가 많다</b><span>📱 앱으로</span><small>같은 화면 · 같은 결과 · 권한 관리</small></div><div class="jm"><b>애매하다</b><span>🔁 에이전트로 먼저</span><small>해 보며 절차를 굳힌다</small></div><div class="jr"><b>아니오가 많다</b><span>🤖 에이전트에게</span><small>매번 다른 판단 · 묶음 업무</small></div></div></div>`;
D.agentmock = () => `<div class="amock"><div class="am-h">🤖 업무형 에이전트</div><div class="am-msg me">목표: 우리 앱 README와 테스트 체크리스트를 만들어 줘. 저장소는 읽기만, 파일은 docs/ 폴더에만.</div><div class="am-msg ai"><b>계획</b><ol><li>저장소 구조 읽기</li><li>README 초안 (목적 · 주소 · 환경변수 이름 · 관리자)</li><li>테스트 체크리스트 10줄</li></ol></div><div class="am-ap">⏸ 승인이 필요합니다 — docs/README.md 새로 만들기 <span>승인</span><span class="n">거절</span></div><div class="am-msg ai done">✅ 결과: 파일 2개 · 비밀 값 없음 확인 · 사람이 확인할 곳 3가지</div></div>`;
D.aimock = () => `<div class="aim"><div class="aim-bar">수업 질문 게시판 · AI 도우미</div><div class="aim-q">Q. 3주차 과제는 몇 쪽까지인가요?</div><div class="aim-a"><b>AI 도우미</b><p>5쪽 이내 PDF 1개로 제출합니다.</p><div class="aim-src">근거: 📄 과제 안내문.pdf · 2항</div></div><div class="aim-q">Q. 기말고사 날짜는요?</div><div class="aim-a no"><b>AI 도우미</b><p>자료에 없습니다. 교수님께 직접 문의해 주세요.</p></div></div>`;
D.roadmap = () => `<div class="rmap">${[['1주', '정리', 'README · 관리자 2인 · 5대 점검'], ['2주', '동료 시험', '교수 · 직원 2~3명 사용'], ['3~4주', '한 반 공개', 'AI 활용 규칙 단계 정하기'], ['30일', '센터 공유', '앱 갤러리 · 다음 학기 계획']].map(([a, b, c], i) => `<div class="rm r${i}"><i>${a}</i><b>${b}</b><span>${c}</span></div>`).join('')}</div>`;
D.center = () => `<div class="ctr">${[['👩‍🏫', '교원 연수', '이 과정을 학내 연수로 — TTT 이수자가 강사'], ['🧩', '교육과정 워크숍', '학과별 AI 단원 · 교과목 개편 작성판'], ['🛠️', '학과 앱 지원', '앱 갤러리 · 체크포인트 저장소 · 상담 창구']].map(([i, a, b]) => `<div class="cc"><span>${i}</span><b>${a}</b><p>${b}</p></div>`).join('')}</div>`;
D.five = () => `<div class="five">${[['🔑', '비밀 정보', '키가 저장소 · 화면 코드에 없다'], ['🔒', '데이터 권한', 'RLS 켜짐 · 두 계정으로 확인'], ['🪪', '개인정보', '필요한 항목만 · 보관 기간 · 삭제'], ['💳', '비용', '무료 한도 · 사용량 상한'], ['🤝', '인계', 'README · 관리자 2인 이상']].map(([i, a, b]) => `<div class="fv"><span>${i}</span><b>${a}</b><p>${b}</p></div>`).join('')}</div>`;

function body(s) {
  switch (s.t) {
    case 'cover': return '';
    case 'big': return `<div class="bigwrap">${s.over ? `<div class="over">${md(s.over)}</div>` : ''}<h1>${md(s.title)}</h1>${s.sub ? `<p>${md(s.sub)}</p>` : ''}${s.d ? D[s.d](s) : ''}</div>`;
    case 'cards': return `${head(s)}<div class="cards c${s.cols || s.cards.length}">${s.cards.map(c => `<div class="card ${c.hl ? 'hl' : ''}">${c.ic ? `<div class="ic">${c.ic}</div>` : ''}${c.k ? `<div class="k">${md(c.k)}</div>` : ''}<h3>${md(c.h)}</h3>${c.p ? `<p>${md(c.p)}</p>` : ''}${c.li ? `<ul>${c.li.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}</div>`).join('')}</div>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}`;
    case 'shot': return `${head(s)}<div class="shotlay ${s.wide ? 'wide' : ''}"><div class="pts">${s.step ? `<div class="step">${md(s.step)}</div>` : ''}${(s.pts || []).map((p, i) => `<div class="pt"><i>${i + 1}</i><span>${md(p)}</span></div>`).join('')}${s.warn ? `<div class="warn">⚠️ ${md(s.warn)}</div>` : ''}</div>${frame(s.img, s.cap)}</div>`;
    case 'shots2': return `${head(s)}<div class="two">${s.imgs.map(([id, cap]) => frame(id, cap)).join('')}</div>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}`;
    case 'flow': return `${head(s)}<div class="flow">${s.steps.map((x, i) => `<div class="fs ${x.hl ? 'hl' : ''}">${x.ic ? `<span class="ic">${x.ic}</span>` : ''}<b>${md(x.h)}</b>${x.p ? `<em>${md(x.p)}</em>` : ''}</div>${i < s.steps.length - 1 ? '<div class="fa">→</div>' : ''}`).join('')}</div>${s.note ? `<p class="note big">${md(s.note)}</p>` : ''}`;
    case 'vs': return `${head(s)}<div class="vs">${[s.l, s.r].map((x, i) => `<div class="vp ${i ? 'r' : 'l'}"><h3>${x.ic || ''} ${md(x.h)}</h3><ul>${x.li.map(y => `<li>${md(y)}</li>`).join('')}</ul></div>`).join('<div class="vsx">vs</div>')}</div>${s.note ? `<p class="note big">${md(s.note)}</p>` : ''}`;
    case 'table': return `${head(s)}<table class="tbl ${s.cls || ''}"><tr>${s.head.map(h => `<th>${md(h)}</th>`).join('')}</tr>${s.rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}`;
    case 'prompt': return `${head(s)}<div class="pr"><div class="prc"><div class="prh"><span class="card-no">${md(s.card)}</span><span class="tool">${md(s.tool)}</span></div><p>${md(s.text)}</p></div>${s.tips ? `<div class="prt"><h4>이렇게 바꿔 씁니다</h4>${s.tips.map(t => `<div>✔ ${md(t)}</div>`).join('')}</div>` : ''}</div>`;
    case 'practice': return `<div class="prac"><div class="pband">실습 · ${md(s.time)}</div>${head(s)}<div class="pgrid"><div class="pdo"><h4>할 일</h4>${s.do.map((x, i) => `<div class="pt"><i>${i + 1}</i><span>${md(x)}</span></div>`).join('')}${s.pick ? `<div class="pick"><b>택1</b> ${md(s.pick)}</div>` : ''}</div><div class="pdone"><h4>완료 기준</h4>${s.done.map(x => `<div>☐ ${md(x)}</div>`).join('')}${s.stuck ? `<div class="stuck">막히면 → ${md(s.stuck)}</div>` : ''}</div></div></div>`;
    case 'timeline': return `${head(s)}<div class="tl">${s.items.map(x => `<div class="ti ${x.hl ? 'hl' : ''}"><div class="dot"></div><small>${md(x.d)}</small><b>${md(x.h)}</b>${x.p ? `<p>${md(x.p)}</p>` : ''}</div>`).join('')}</div>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}`;
    case 'models': return `${head(s)}<div class="mods"><div class="mh"></div>${['Anthropic · Claude', 'Google · Gemini', 'OpenAI · GPT'].map((h, i) => `<div class="mh m${i}">${h}</div>`).join('')}${s.rows.map(r => `<div class="mk">${md(r[0])}</div>${r.slice(1).map((c, i) => `<div class="mc m${i}">${md(c)}</div>`).join('')}`).join('')}</div>${s.note ? `<p class="note">${md(s.note)}</p>` : ''}`;
    case 'diagram': return `${head(s)}<div class="dg">${D[s.d](s)}</div>${s.note ? `<p class="note big">${md(s.note)}</p>` : ''}`;
    case 'split': return `${head(s)}<div class="split"><div class="spl">${(s.pts || []).map((p, i) => `<div class="pt"><i>${i + 1}</i><span>${md(p)}</span></div>`).join('')}${s.warn ? `<div class="warn">⚠️ ${md(s.warn)}</div>` : ''}</div><div class="spr">${D[s.d](s)}</div></div>`;
    case 'three': return `<div class="three"><div class="over">${md(s.over || '오늘의 세 문장')}</div><h2>${md(s.title || '이것만 가져가세요')}</h2>${s.lines.map((l, i) => `<div class="tr"><i>${i + 1}</i><span>${md(l)}</span></div>`).join('')}${s.next ? `<p class="next">다음 → ${md(s.next)}</p>` : ''}</div>`;
  }
  throw new Error('unknown type ' + s.t);
}

function slide(deck, s, i, n) {
  if (s.t === 'cover') {
    return `<section class="slide cover"><div class="cv-top"><span>${esc(deck.day)}</span><span>${esc(deck.time)}</span><span>${esc(deck.area)}</span></div><div class="cv-no">${esc(deck.id)}</div><h1>${md(deck.title)}</h1><p class="cv-sub">${md(deck.sub)}</p><div class="cv-out"><b>이번 교시 산출물</b> ${md(deck.out)}</div><div class="cv-foot"><div class="cv-logos"><img class="cl" src="cocc-logo.png"><i></i><img class="ml" src="logo.svg"><b>MindCanvas</b></div><span>(주)COCC · (주)마인드캔버스<br>바이브코딩 풀스택 개발 특별교육 · 전국 대학 혁신지원센터장 · 2026. 12. 22.~23.</span></div></section>`;
  }
  return `<section class="slide t-${s.t}">${body(s)}<footer><span>${esc(deck.id)} · ${esc(deck.short)}</span><span class="pg">${i + 1} / ${n}</span><span class="flogos"><img class="cl" src="cocc-logo.png"><i></i><img class="ml" src="logo.svg"><b>MindCanvas</b></span></footer></section>`;
}

function html(deck) {
  const n = deck.slides.length;
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><link rel="stylesheet" href="slides.css"></head><body>${deck.slides.map((s, i) => slide(deck, s, i, n)).join('\n')}</body></html>`;
}
module.exports = { html };
