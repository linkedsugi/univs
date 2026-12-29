// 참고자료 PDF의 본문(HTML). build_pdfs.mjs가 학교별 data.js·notes.js·gemini.js를 넘겨 부릅니다.
// 학교마다 다른 예시는 data.js의 guide에만 적고, 여기에는 모든 학교가 같이 쓰는 내용만 둡니다.
import { noteHTML } from './engine/notes-render.js';

export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const table = (head, rows) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const list = (tag, xs, cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''}>${xs.map(x => `<li>${x}</li>`).join('')}</${tag}>`;
const note = s => `<div class="note">${s}</div>`;
const ex = s => `<div class="ex">${s}</div>`;
const card = (meta, text, cls = '') => `<div class="box${cls}"><div class="meta">${meta}</div><pre>${esc(text)}</pre></div>`;
const trackTag = (d, tr) => (tr && d.course.tracks ? `<span class="tag${tr === 's' ? ' s' : ''}">${d.course.tracks[tr]}</span>` : '');
const siteUrl = c => `univs.mindcanvas.co.kr/${c.slug}`;

/* 1. 지시문 원문 카드 모음 */
export function promptCards(d) {
  let h = note(`[ ] 안은 내 교과목·${d.course.tracks ? '부서·' : ''}자료로 바꿉니다. 결과가 기대와 다르면 지시문에 한 문장을 더해 다시 실행합니다. 웹 워크북(${siteUrl(d.course)})의 교시 화면에서도 복사 버튼으로 같은 지시문을 복사할 수 있습니다.`);
  for (const day of [1, 2]) {
    h += `<h2>${day}일차</h2>`;
    for (const s of d.sessions.filter(x => x.day === day)) {
      const ps = s.blocks.filter(b => b.k === 'prompt');
      const cl = s.blocks.find(b => b.k === 'copyline');
      h += `<h3>${s.period}교시 · ${esc(s.title)} <span class="dim">${esc(s.time)} · 워크북 ${s.wb.join('·')}쪽</span></h3>`;
      for (const p of ps) h += card(`${trackTag(d, p.tr)}<b>${esc(p.tool)}</b> · 바꿀 곳 ${esc(p.swap)}`, p.text, p.tr === 's' ? ' s' : '');
      if (cl) h += card(`<b>${esc(cl.title)}</b>`, cl.items.join('\n'));
      if (d.guide.noPrompt[s.id]) h += note(esc(d.guide.noPrompt[s.id]));
      else if (!ps.length && !cl) throw Error(`${s.id}: 지시문이 없으면 guide.noPrompt에 안내를 적습니다`);
    }
  }
  return h;
}

/* 2. 도구별 시작 순서 */
export function toolGuide(d) {
  const T = [
    ['1. Gemini 앱 · Chat (대화형 AI)', '1일차 1·2·4교시', 'gemini.google.com',
      ['개인 Google 계정으로 로그인합니다.', '새 대화를 엽니다. 입력창 아래가 Chat인지 확인합니다.', '워크북의 지시문 원문을 붙여 넣고 [ ]만 바꿉니다.', '고칠 점은 지시문에 한 문장을 더해 다시 보냅니다. 같은 지시문을 새 대화에서 한 번 더 실행해 결과를 비교합니다.'],
      ['AI의 질문이 어려우면 “질문이 어려워요. 예시를 들어 주세요.”라고 답합니다.', '파일은 입력창의 + 버튼으로 첨부합니다(1일차 4교시: 1교시 표와 3교시 PDF).']],
    ['2. Gemini 노트북 (근거형 AI)', '1일차 3교시', 'Gemini 앱의 노트북',
      ['새 노트북을 만들고 이름을 정합니다.', '자료를 추가합니다. 파일, Drive, 웹사이트, 복사한 글을 넣을 수 있습니다. 실습에는 3~5개면 충분합니다(무료 사용자는 노트북당 50개까지).', '질문 창에 원문을 넣고 [ ]를 바꿉니다.', '답에 표시된 근거 위치를 눌러 원문과 대조합니다. 자료에 없는 질문을 하나 넣어 ‘자료에 없음’이 나오는지 시험합니다.'],
      ['공개 자료와 내가 저작권을 가진 자료만 올립니다.', `올리지 않는 정보: ${d.guide.noInput}`, '올려도 되는지 확실하지 않으면 올리지 않습니다. 학생 사례가 필요하면 AI에 가상 사례를 요청합니다.']],
    ['3. Google AI Studio 빌드 · Plan 모드 (바이브 코딩)', '1일차 5·6교시, 2일차 5교시', 'aistudio.google.com › Build',
      ['aistudio.google.com에 들어가 Build를 엽니다.', '모드 선택에서 Plan을 고릅니다(Max 모드는 쓰지 않습니다).', '기획서 PDF를 첨부하고 원문을 넣습니다. AI가 묻는 질문에 답합니다.', '계획서를 읽고 Proceed(진행), Revise(수정), Reject(취소) 중 하나를 고릅니다. 고칠 점은 Revise를 누르고 문장으로 적습니다.', '화면이 만들어지면 실제 사용자처럼 직접 써 봅니다. 기능은 한 번에 하나씩 추가합니다.', '공유 전 점검 3가지를 마친 뒤 Share로 공유 주소를 만듭니다.'],
      ['요청마다 체크포인트가 생깁니다. 오류가 나면 이전 지점으로 되돌립니다.', '오류는 무엇을 했더니, 무엇이 일어났고, 원래 무엇이 보여야 하는지로 나누어 설명합니다. 오류 문구가 있으면 그대로 붙여 넣습니다.', 'Publish는 외부 배포 기능이라 쓰지 않습니다. 공유 주소는 다른 사람에게 먼저 보내 열리는지 확인합니다.', '로그인, 결제, 외부 API 키가 필요한 기능은 넣지 않습니다.']],
    ['4. Gemini 태스크 · Task (에이전트)', '2일차 1~3교시', 'Gemini 앱 입력창 아래 Task',
      ['Gemini 앱에서 새 대화를 엽니다.', '입력창 아래에서 Chat 대신 Task를 고릅니다.', '1교시에 쓴 작업 지시서를 붙여 넣고 보냅니다.', '계획과 확인 질문이 먼저 나옵니다. 계획을 검토한 뒤 승인합니다.', '결과는 대화창 안의 표로 받고 화면을 캡처합니다.'],
      ['Gemini 앱 활동 기록이 켜져 있어야 시작됩니다. 만 18세 이상만 쓸 수 있습니다.', '승인할 때: “계획대로 진행해 주세요. 결과는 대화창에 표로 보여 주세요.”', '파일 생성 확인이 나오면: “파일은 만들지 말고 대화창에 표로 보여 주세요.”', '실습에서는 1개만 실행합니다. 한도에 이르거나 결과가 늦으면 강사가 준비한 결과로 3교시 검수를 진행합니다.']],
    ['5. Gemini 스킬', '2일차 4교시', 'Gemini 앱의 스킬(Create 메뉴)',
      ['Create 메뉴에서 스킬을 만듭니다.', '이름에는 무엇을 하는 스킬인지 알 수 있는 짧은 이름을 적습니다.', '설명에는 언제 쓰는지 한두 문장으로 적습니다.', '지시문에는 검수를 통과한 지시서나 지시문 카드를 넣습니다.', '새 대화 입력창에서 @를 입력하고 스킬 이름을 골라 부릅니다. 사례 3건으로 시험합니다.'],
      ['Gems는 스킬로 바뀌었습니다. 예전에 만든 Gem이 보이면 지시문을 복사해 스킬로 옮깁니다.', '학교(교육용 Workspace) 계정은 2027년 6월 전환이 예정되어 있으며 학교 관리자 안내를 따릅니다.']]
  ];
  let h = note('모두 <b>개인 Google 계정</b>으로 씁니다. 학교 계정에서는 태스크와 스킬이 열리지 않을 수 있습니다. 화면과 조건은 바뀔 수 있으니 수업 당일 강사 안내를 따릅니다.');
  for (const [t, when, where, steps, tips] of T) h += `<section class="keep"><h2>${t}</h2><div class="meta">쓰는 교시 <b>${when}</b> · 여는 곳 <b>${where}</b></div>${list('ol', steps.map(esc))}${note(`<b>막힐 때와 지킬 것</b>${list('ul', tips.map(esc))}`)}</section>`;
  h += `<section class="keep"><h2>도구별 이용 조건</h2>${table(['유형', '사용 도구', '이용 조건', '사용 방식', '쓰는 교시'], d.tools.map(r => r.map(esc)))}${list('ul', d.toolNotes.map(esc))}</section>`;
  return h;
}

/* 3. 점검표 모음 */
export function checklists(d) {
  const c = d.course, g = d.guide, two = !!c.tracks;
  const what = w => (typeof w === 'string' ? [w] : [w.f, w.s]).map(esc);
  return `<h2>1. 위임 단계와 판단 기준 · 1일차 4교시</h2>
  ${table(['단계', '이름', 'AI가 하는 일', '사람이 확인하는 방법', ...(two ? ['교원 예', '직원 예'] : ['예'])], g.levels)}
  ${table(['판단 질문 (하나라도 ‘아니요’이면 단계를 낮춥니다)', '‘아니요’이면'], [['근거 자료가 있는가', '1단계 이하'], ['결과를 확인할 수 있는가', '1단계 이하'], [`틀렸을 때 되돌릴 수 있는가 (되돌리기 어려운 일: ${esc(c.zeroStage)})`, '0단계']])}
  ${note('「공공부문 인공지능 윤리기준」(2026. 10. 1. 확정)은 AI가 판단을 지원해도 최종 책임과 통제는 사람에게 있다고 정합니다.')}
  <h2>2. 계획 검토 세 가지 · 1일차 5교시 Plan 모드, 2일차 2교시 태스크</h2>
  ${list('ul', ['계획이 실제 수업·업무 순서와 같은가', 'AI가 범위·대상·자료를 임의로 정한 내용이 있는가', '반드시 고칠 부분이 있는가. 있으면 Revise(수정)에 문장으로 적습니다.'], 'chk')}
  <h2>3. 공유 전 점검 · 1일차 6교시, 2일차 5교시</h2>
  ${list('ul', [`넣지 않을 정보: 화면과 가상 데이터에 다음 정보가 없음. ${esc(g.noInput)}`, 'AI 사용 표시: 화면에 ‘AI로 만든 시험용 웹앱’ 표시', '이용 규칙 3줄: 화면 아래에 넣음'], 'chk')}
  ${ex(`이용 규칙 3줄 (예시)<br>${g.appRules.map(esc).join('<br>')}`)}
  <h3>오류를 설명하는 문장</h3>${table(['무엇을 했더니', '무엇이 일어났고', '원래 무엇이 보여야 하는지', '오류 문구'], [[...g.symptom.map(esc), '있으면 그대로 복사']])}
  <h2 class="pb">4. 위임할 일 고르기와 작업 지시서 · 1일차 7교시, 2일차 1교시</h2>
  ${list('ul', ['공개된 자료로 조사할 수 있다', '결과를 내가 확인할 수 있다', '개인정보가 필요 없다'], 'chk')}
  ${table(['칸', '적을 내용', '예시'], [['1 목표', '무엇을 끝내면 되나'], ['2 자료', '어디서 찾나'], ['3 단계', '어떤 순서로 하나'], ['4 결과물 형식', '어떤 모양인가(표의 열)'], ['5 확인 지점', '어디서 멈추고 묻나']].map((r, i) => [...r, esc(g.order[i])]))}
  ${list('ul', ['빈칸이 없다', '범위가 개수로 정해져 있다(예: 3건, 5건)', '결과는 대화창 안의 표로 받는다'], 'chk')}
  <h2>5. 출처 대조와 검수표 · 2일차 3교시</h2>
  ${list('ol', ['결과에서 숫자·날짜가 있는 항목을 고릅니다.', '출처 링크를 열어 봅니다.', '원문에서 같은 내용을 찾아 문장을 옮겨 적습니다.', '연도와 기준일이 맞는지 확인합니다.', '새 대화에 결과를 붙여 넣고 AI에 검토를 요청한 뒤, 다른 사람이 한 번 더 봅니다.'])}
  ${table(['판정', '기준', '조치'], [['<b>통과</b>', '원문과 내용·시점이 맞음', '그대로 씀'], ['<b>보완</b>', '출처는 있으나 시점이 다르거나 표현이 오해를 줄 수 있음', '원문에 맞게 고치고 출처·기준일을 적음'], ['<b>삭제</b>', '출처가 열리지 않거나 원문에서 찾을 수 없음', '결과에서 뺌']])}
  ${note('완료 기준은 5개 이상 판정, 출처 1건 이상 원문 대조입니다.')}
  <h2>6. 스킬 지시문 정리 기준 · 2일차 4교시</h2>
  ${list('ul', ['제목으로 구역을 나눔', '순서는 번호 목록으로 적음', '꼭 지킬 것은 따로 목록으로 적음', '표는 머리행 하나, 셀 병합 없음'], 'chk')}
  ${note('AI가 따르기 어려운 문서는 긴 문단 하나에 조건이 섞여 있거나, 색과 굵기로만 중요한 내용을 표시하거나, 표를 그림으로 붙여 넣은 문서입니다. 노트북에 올릴 자료도 같은 기준으로 정리합니다.')}
  <h2 class="pb">7. 6대 가치 점검 · 2일차 6교시 (굵은 세 가지는 필수)</h2>
  ${table(['가치', '점검 질문', '확인'], [['공공성', '학생과 학교 전체에 도움이 되는가', '□'], ['형평성', esc(g.equity), '□'], ['<b>투명성</b>', 'AI를 썼다는 것을 알리는가', '□'], ['<b>책임성</b>', '최종 확인·평가 담당이 정해져 있는가', '□'], ['안전성', '틀렸을 때 되돌릴 방법이 있는가', '□'], ['<b>프라이버시 보호</b>', '개인정보를 넣지 않는가', '□']])}
  ${note('점검 질문은 이 과정에서 정리한 것으로, 윤리기준 원문의 세부 점검 항목과는 다릅니다.')}
  <h2>8. 제출 확인표 · 2일차 7교시</h2>
  ${table(['결과물', ...(two ? ['교원 트랙', '직원 트랙'] : ['내용']), '형식', '제출'], d.submitRows.map(r => [esc(r.name), ...(two && typeof r.what === 'string' ? [esc(r.what), esc(r.what)] : what(r.what)), esc(r.form), '□']))}`;
}

/* 4. AI 사용 표시·규칙 문장 예시 */
export function ruleExamples(d) {
  const g = d.guide, two = !!d.course.tracks;
  let n = 0; const H = (t, pb) => `<h2${pb ? ' class="pb"' : ''}>${++n}. ${t}</h2>`;
  let h = note('아래 문장은 모두 수업용 예시입니다. 실제로 쓰기 전에 학과와 학교의 규정을 확인합니다. 학교의 AI 활용 지침이 있으면 그 지침을 먼저 따릅니다.');
  h += `${H(`학생 AI 사용 규칙: 허용·공개·검증${two ? ' (교원 트랙)' : ''}`)}
  ${table(['요소', '정할 것', '예시 문장'], [['<b>허용</b>', '과제·활동별로 AI를 써도 되는 단계와 쓰면 안 되는 단계', esc(g.allow)], ['<b>공개</b>', 'AI를 쓴 부분과 입력한 지시문을 제출물에 적는 방법', esc(g.disclose || 'AI를 쓴 경우 제출물 끝에 ‘AI 사용 기록’을 붙이고, 사용한 도구 이름, 쓴 부분, 입력한 지시문을 적습니다.')], ['<b>검증</b>', '학생이 출처를 1건 이상 확인하고 적는 방법(평가는 교원)', 'AI가 알려 준 사실 중 1건 이상을 원문에서 찾아 출처(자료 이름, 쪽, 링크)와 함께 적습니다. 확인하지 못한 내용은 [확인 필요]로 표시합니다.']])}
  <h3>강의계획서에 넣을 한 문단 (예시)</h3>${ex(esc(g.syllabus))}
  <h3>수업용 웹앱 첫 화면 문장 (예시)</h3>${ex('이 웹앱은 [교과목] 수업 연습용으로 AI를 이용해 만든 시험용 화면입니다. 정답과 해설은 담당 교수가 확인한 자료를 기준으로 합니다. 이름·학번 등 개인정보는 입력하지 마세요.')}`;
  if (g.extraRules) h += g.extraRules.map(s => `${H(esc(s.title), s.pb)}${s.lead ? `<p>${esc(s.lead)}</p>` : ''}${s.rows ? table(s.head.map(esc), s.rows.map(r => r.map(esc))) : ''}${s.note ? note(esc(s.note)) : ''}`).join('');
  h += `${H('웹앱 이용 규칙 3줄과 AI 사용 표시')}${ex(g.appRules.map(esc).join('<br>'))}
  ${table(['쓰는 곳', '표시 문구 (예시)'], g.labels.map(r => r.map(esc)))}`;
  if (two) h += `${H('업무 도구 사용설명서 1쪽 목차 (직원 트랙)', true)}${list('ol', ['무엇을 하는 도구인가', '누가, 언제 쓰는가', '사용 순서 3단계', '입력하면 안 되는 정보', '문의처와 확인 담당'].map((t, i) => `<b>${t}</b> ${esc(g.manual[i])}`))}
  ${note('AI가 쓴 초안의 [확인 필요] 칸은 담당자가 직접 채웁니다.')}
  ${H('부서 운영 규칙 (직원 트랙, 예시)')}${ex(`1. AI에 넣지 않을 정보: ${esc(g.noInput)}<br>2. 확인 담당: AI가 쓴 안내문·답변 초안은 [담당자]가 학칙·공고 원문과 대조한 뒤 발송합니다. 결재와 발송은 사람이 합니다.<br>3. AI 사용 표시: 외부로 나가는 문서에 AI 초안을 썼다면 끝에 확인 담당과 근거 조항을 적습니다.<br>4. 저장: 지시문과 스킬은 부서 공용 문서에 모으고, 바꿀 때 날짜를 적습니다.`)}`;
  h += `${H('동료 대상 30분 전달 진행안')}${table(['순서', '시간', '내용', '사용하는 결과물'], g.share.map((r, i) => [i + 1, ...r.map(esc)]))}`;
  return h;
}

/* 5. Gemini 에이전트 소개와 실습 */
export function agentGuide(d, img) {
  const g = d.gemini;
  const tr = t => (t && d.course.tracks ? `<span class="tag${t === 's' ? ' s' : ''}">${d.course.tracks[t]}</span>` : '');
  return `${note(esc(g.basis))}<p>${esc(g.what)}</p>
  <h2>1. 태스크와 다른 점</h2>${list('ul', g.diff.map(esc))}
  <h2>2. 이용 조건</h2>${table(['항목', '내용'], g.conditions.map(r => r.map(esc)))}
  <h2>3. 화면</h2><div class="shots">${g.shots.map(s => `<figure><img src="${img(s.src)}"><figcaption><b>${esc(s.title)}</b><br>${esc(s.cap)}</figcaption></figure>`).join('')}</div>${note(esc(g.shotSource))}
  <h2>4. 에이전트 탭이 보이지 않을 때</h2>${list('ul', g.fallback.map(esc))}
  <h2>5. 실습 전 준비</h2>${list('ul', g.prep.map(esc), 'chk')}
  ${g.exercises.map(x => `<h2>${esc(x.no)}. ${esc(x.title)}</h2><div class="meta">${tr(x.tr)}시간 <b>${esc(x.time)}</b> · 쓰는 앱 <b>${esc(x.apps)}</b></div><p class="kn">${esc(x.desc)}</p>${x.prompts.map(p => card(`<b>${esc(p.tool)}</b> · 바꿀 곳 ${esc(p.swap)}`, p.text)).join('')}${x.examples ? `<h3>소재 예시</h3>${list('ul', x.examples.map(esc))}` : ''}${note(`<b>완료 기준</b> ${esc(x.done)}<br><b>막힐 때</b> ${esc(x.stuck)}`)}`).join('')}
  <h2>안전 수칙</h2>${list('ul', g.safety.map(esc), 'chk')}
  <h2>확인한 공식 자료</h2>${list('ul', g.sources.map(s => `${esc(s.title)}<br><span class="dim">${esc(s.href)}</span>`))}`;
}

/* 6. 웹앱 공개와 데이터 연결 */
export function deployGuide(d) {
  const P = (n, t) => card(`<span class="tag">요청문 ${n}</span><b>Claude Code에 복사</b>`, t);
  return `${note(d.guide.deployIntro || '수업에서는 Google AI Studio 빌드의 공유 주소까지 만듭니다. 이 안내서는 수업 뒤에 <b>내 주소로 공개하고(Vercel)</b>, <b>데이터 저장과 로그인을 추가할 때(Supabase)</b> 쓰는 선택 자료입니다. 명령어 대신 아래 요청문을 Claude Code에 붙여 넣습니다. 가입, 결제, 권한 승인 화면은 본인이 확인합니다.')}
  <h2>1. 네 가지 도구의 역할</h2>
  ${table(['도구', '하는 일'], [['<b>Claude Code</b>', '내 컴퓨터 폴더의 파일을 읽고, 만들고, 고치는 개발 도구. Claude 데스크톱 앱의 Code 탭에서 씁니다.'], ['<b>GitHub</b>', '소스 파일과 변경 기록을 보관하는 원격 저장소'], ['<b>Vercel</b>', 'GitHub의 소스로 사이트를 만들어(빌드) 공개 주소로 배포. 저장소에 올릴 때마다 자동으로 다시 배포'], ['<b>Supabase</b>', '데이터베이스, 로그인, 행마다 적용하는 접근 규칙(RLS)을 제공하는 서비스']])}
  ${ex('브라우저에서 실행되는 화면 코드는 누구나 열어 볼 수 있습니다. 그래서 비밀 키는 <b>서버</b>에만 두고, 사용자별 권한은 화면이 아닌 <b>데이터베이스 접근 규칙(RLS)</b>으로 정합니다.')}
  <h2>2. 계정 준비와 무료 범위</h2>
  ${table(['계정', '주소', '확인할 점'], [['GitHub', 'github.com/signup', '사용자 이름을 기록하고 2단계 인증을 준비합니다.'], ['Claude', 'claude.ai, 데스크톱 앱 설치', 'Claude Code를 쓸 수 있는 유료 요금제나 기관 권한이 있는지 확인합니다.'], ['Vercel', 'vercel.com/signup', 'GitHub 계정으로 가입합니다. Hobby 요금제는 개인·비상업용입니다. 학교에서 정식으로 운영하려면 운영 목적에 맞는 요금제를 검토합니다.'], ['Supabase', 'supabase.com', '무료 요금제는 활성 프로젝트 2개이고, 1주 동안 쓰지 않으면 일시 정지됩니다(대시보드에서 다시 켬).']])}
  ${note('비밀번호, 인증 코드, 복구 코드, 비밀 키는 Claude 대화창에 붙여 넣지 않습니다. 요금제와 무료 범위는 가입할 때 공식 요금 페이지에서 다시 확인합니다.')}
  <h2>3. 화면 만들기와 GitHub 저장</h2>
  <p>Claude 데스크톱 앱 › Code 탭 › 새 세션 › Local 환경에서 빈 폴더(예: my-first-app)를 고른 뒤 차례로 붙여 넣습니다.</p>
  ${P(1, '나는 명령어를 직접 입력하지 않는 초보자야. 이 폴더에서 웹앱을 만들고 GitHub와 Vercel에 연결할 거야. 현재 폴더·운영체제·Git·GitHub 인증 도구·Node.js·Vercel 도구의 준비 상태를 확인해 줘. 없는 도구 중 실제로 필요한 것만 공식 경로로 설치하고 실행 확인까지 해 줘. 기존 설정은 보존하고, 관리자 권한이나 브라우저 로그인이 필요하면 내가 할 화면 행동만 알려 줘.')}
  ${P(2, '첨부한 기획서를 바탕으로 [기능 1개]를 하는 웹앱을 만들어 줘. 화면 글자는 한국어로, 휴대폰에서도 읽기 좋게 해 줘.\n시험용 가상 데이터 5건을 넣고, 실제 이름·학번·연락처는 넣지 마. 화면 위에 ‘AI로 만든 시험용 웹앱’ 표시와 화면 아래 이용 규칙 3줄을 넣어 줘.\n만들기 전에 필요한 질문을 하고 계획을 먼저 보여 줘. 다 만들면 실행 화면을 열어 주고, README에 실행·배포 방법을, CLAUDE.md에 작업 규칙을 정리해 줘. 비밀값과 개인 자료가 GitHub에 올라가지 않도록 제외 규칙(.gitignore)도 준비해 줘.')}
  ${P(3, '이 Code 세션에서 내 GitHub 계정을 인증하고, 필요하면 공식 브라우저 로그인 흐름을 시작해 줘. 비밀번호·토큰을 대화에 요구하거나 출력하지 마.\n인증이 끝나면 이 폴더를 내 개인 계정의 [저장소 이름] Private 저장소에 연결해 줘. 같은 이름의 저장소가 있으면 덮어쓰지 말고 먼저 알려 줘. 제외 파일을 확인한 뒤 첫 변경 기록을 남겨 올리고, 저장소 주소와 최신 커밋을 알려 줘.')}
  ${note('AI Studio 등에서 만든 앱 파일이 있으면 그 폴더를 열고 요청문 2 대신 “기존 앱을 덮어쓰지 말고 구조를 먼저 설명해 줘. 그다음 실행 화면을 열어 줘.”라고 요청합니다.')}
  <h2>4. Vercel로 공개 주소 만들기</h2>
  <h3>방법 1. 대시보드에서 가져오기 (처음에 권장)</h3>
  ${list('ol', ['vercel.com에서 <b>Add New › Project</b>를 열고 내 저장소 옆 <b>Import</b>를 누릅니다.', '저장소가 보이지 않으면 <b>Adjust GitHub App Permissions</b>에서 그 저장소를 허용합니다.', 'Application Preset이 자동으로 선택되었는지 보고 <b>Deploy</b>를 누릅니다.', '상태가 <b>Ready</b>로 바뀌면 vercel.app으로 끝나는 주소를 휴대폰으로 열어 봅니다.'])}
  <h3>방법 2. Claude Code에 요청하기</h3>
  ${P(4, '이 저장소를 Vercel 프로젝트로 연결하고 배포해 줘. GitHub에 올릴 때마다 자동으로 다시 배포되게 해 줘. 로그인이나 권한 승인이 필요하면 내가 할 화면 행동만 알려 줘. 끝나면 공개 주소, 배포 상태(Ready 여부), 내가 확인할 화면을 알려 줘.')}
  ${table(['문제', '할 일'], [['빌드 오류(Error)', 'Vercel › Deployments › 실패한 배포의 로그 마지막 20줄을 복사해 Claude Code에 고쳐 달라고 요청합니다.'], ['주소는 열리는데 화면이 비어 있음', '무엇을 했더니, 무엇이 일어났고, 원래 무엇이 보여야 하는지 설명합니다.'], ['고친 내용이 보이지 않음', '저장소에 올렸는지(push), Vercel이 새 배포를 시작했는지 확인합니다.'], ['이전 상태로 되돌리기', 'Deployments에서 정상 작동하던 배포를 골라 되돌립니다(Instant Rollback).']])}
  <h2>5. Supabase로 데이터와 로그인 추가하기</h2>
  <h3>① 프로젝트 만들기</h3>
  ${list('ol', ['<b>New project</b>에서 앱 이름을 적고, 데이터베이스 비밀번호는 <b>Generate a password</b>로 만들어 비밀번호 관리자에 보관합니다. 지역은 <b>Seoul</b>을 고릅니다.', '1~2분 뒤 대시보드가 열리면 준비가 끝납니다.'])}
  <h3>② 표와 접근 규칙(RLS)을 SQL 파일로 만들기</h3>
  <p>AI가 접근 규칙을 한 번에 맞게 쓴다는 보장이 없습니다. 경우별 시험까지 함께 요청하고, ‘사람이 결정할 부분’은 직접 답합니다.</p>
  ${P(5, 'Supabase에 넣을 표와 접근 규칙을 supabase/schema.sql 파일로 만들어 줘. 아직 화면 코드는 고치지 마.\n- 표: [예) 질문 표(작성자·제목·내용·익명 여부·답변), 사람 표(이름·역할: 학생/교수)]\n- 규칙: 로그인한 사람만 목록을 봄 / 글은 본인 이름으로만 씀 / 답변은 [교수·담당자]만 씀 / 익명 글의 작성자는 [교수·담당자]에게만 보임 / 가입할 때 스스로 역할을 바꿀 수 없음\n- 모든 표에 RLS를 켜고, 한국어 주석을 달아 줘.\n- 만든 뒤 이 규칙이 지켜지는지 경우별로 시험하고, 시험 결과와 ‘사람이 결정할 부분’을 따로 보고해 줘.\n- [교수·담당자] 지정은 관리자가 SQL로 하도록 맨 아래에 주석으로 두 줄 남겨 줘.')}
  <h3>③ SQL Editor에서 실행하고 확인하기</h3>
  ${list('ol', ['<b>SQL Editor</b>에서 새 쿼리를 열고 schema.sql 전체를 붙여 넣은 뒤 <b>Run</b>을 누릅니다.', '“Success. No rows returned”가 나오면 정상입니다. 오류가 나오면 오류 문장을 그대로 Claude Code에 붙여 넣습니다.', '<b>Table Editor</b>에서 표를, <b>Authentication › Policies</b>에서 규칙 이름을 확인합니다.'])}
  ${note('대시보드에 UNRESTRICTED 같은 경고가 보이면 스위치를 바로 누르지 말고, 화면 문구를 Claude Code에 보여 주고 실제 권한을 확인하는 방법을 묻습니다.')}
  <h3>④ 키 두 종류와 환경 변수</h3>
  ${table(['키', '쓰는 곳', '규칙'], [['<b>Publishable key</b> (공개 키, sb_publishable_…)', '브라우저 앱', 'RLS가 켜져 있으면 공개되어도 괜찮은 키입니다. 앱에는 이 키만 씁니다.'], ['<b>Secret key</b> (비밀 키, sb_secret_…)', '서버', '모든 접근 규칙을 건너뜁니다. 앱 코드, 저장소, 채팅, 메신저에 붙여 넣지 않습니다. 실수로 공개했다면 새로 발급합니다.']])}
  ${list('ol', ['Supabase <b>Settings › API Keys</b>에서 공개 키를, <b>Connect</b>에서 프로젝트 주소를 복사합니다.', 'Claude Code에 “두 값을 .env.local에 넣을 이름을 알려 주고, .gitignore에 들어 있는지 확인해 줘”라고 요청한 뒤 값은 직접 붙여 넣습니다.', 'Vercel <b>Settings › Environment Variables</b>에 같은 이름과 값을 넣고 <b>Redeploy</b>를 누릅니다. 값을 바꾸면 다시 배포해야 적용됩니다.'])}
  <h3>⑤ 로그인 설정</h3>
  ${list('ul', ['<b>Authentication › Sign In / Providers</b>: 실습 중에는 Confirm email을 끌 수 있습니다. 실제 사용자에게 공개하기 전에는 다시 켭니다.', '<b>Authentication › URL Configuration</b>: Site URL과 Redirect URLs에 vercel.app 주소를 등록합니다.'])}
  <h3>⑥ 저장 방식과 로그인 바꾸기</h3>
  ${P(6, '이 웹앱의 저장 방식을 Supabase로 바꾸고 이메일 가입·로그인을 추가해 줘.\n1) 가짜 데이터와 가짜 로그인은 빼 줘.\n2) 목록 읽기와 글쓰기·답변은 supabase/schema.sql의 표와 규칙에 맞춰 줘.\n3) 주소와 공개 키는 환경 변수에서 읽고, 코드에 값을 직접 쓰지 마.\n4) 모르는 화면 표시나 설정이 있으면 바꾸지 말고 나에게 확인해 줘.\n5) 끝나면 빌드해서 오류가 없는지 확인하고, 바뀐 파일 표와 ‘알아둘 점’을 보고한 뒤 변경 기록을 남겨 GitHub에 올려 줘.')}
  <h3>⑦ 배포 주소에서 두 계정으로 확인하기</h3>
  ${list('ul', ['글을 쓰고 새로고침해도 남아 있다', '다른 계정(B)은 A의 익명 글 작성자를 볼 수 없다', '[교수·담당자] 계정만 답변할 수 있다'], 'chk')}
  <h2>6. 공개 전 보안 점검</h2>
  ${list('ul', ['비밀 키가 저장소에 없다. GitHub 저장소에서 sb_secret를 검색해 0건인지 봅니다.', 'RLS가 켜져 있다. Policies 화면에 규칙이 보이는지 봅니다.', '실제 학생·직원 정보가 없다. 가상 이름과 가상 데이터만 있는지 봅니다.'], 'chk')}
  ${note('학교에서 실제 사용자 정보를 다루려면 학교 정보보호·개인정보 지침 확인과 담당 부서 검토가 먼저입니다. 이 안내서의 설정은 연습용입니다.')}
  <h2>공식 안내 주소</h2>
  ${list('ul', ['Claude Code: code.claude.com/docs', 'GitHub 가입: github.com/signup', 'Vercel: vercel.com/docs, 요금제 vercel.com/pricing', 'Supabase: supabase.com/docs, 요금제 supabase.com/pricing'])}`;
}

/* 7. API와 API 키 */
export function apiGuide(d) {
  const two = !!d.course.tracks;
  return `${note(d.guide.apiIntro || '수업의 웹앱은 API 키 없이 만듭니다. 웹앱에 요약·분류·답변 같은 AI 기능을 넣으려면 API로 모델을 부르고 사용량만큼 비용을 냅니다. 이 자료는 그 전에 확인할 내용을 정리한 선택 자료입니다.')}
  <h2>1. API의 뜻과 작동 순서</h2>
  <p>API(Application Programming Interface)는 프로그램끼리 정해진 형식으로 요청과 응답을 주고받는 방법입니다. 예를 들어 강의자료 요약 웹앱은 사용자가 넣은 글을 API로 모델에 보내고, 받은 요약을 화면에 보여 줍니다.</p>
  ${table(['1 화면', '2 서버의 요청', '3 AI 모델', '4 응답'], [['사용자가 글을 입력함', '모델 이름, 지시문, 입력한 글, API 키를 보냄', '요청을 처리함', '답과 사용한 토큰 수를 돌려줌']])}
  <h3>채팅 앱과 API의 차이</h3>
  ${table(['구분', '채팅 앱 (Gemini 앱, Claude, ChatGPT)', 'API'], [['사용하는 주체', '사람이 화면에서 직접 입력', '내 프로그램이 요청'], ['요금', '무료 또는 월 구독', '사용한 토큰만큼 별도 결제'], ['인증', '계정 로그인', 'API 키'], ['결과가 나오는 곳', '대화창', '내 앱 화면, 파일, 데이터베이스'], ['알맞은 일', '직접 묻고 고치는 일', '여러 사람이 쓰는 앱, 같은 형식의 반복 처리']])}
  <h2>2. API 키 발급과 보관</h2>
  <p>API 키는 요청이 어느 계정에서 왔는지 확인하는 문자열입니다. 키로 보낸 요청의 비용은 키를 만든 계정에 청구됩니다.</p>
  ${table(['회사', '발급하는 곳', '환경 변수 이름'], [['Anthropic (Claude)', 'Claude Console (platform.claude.com)', 'ANTHROPIC_API_KEY'], ['OpenAI', 'OpenAI Platform (platform.openai.com)', 'OPENAI_API_KEY'], ['Google (Gemini)', 'Google AI Studio (aistudio.google.com)', 'GEMINI_API_KEY']])}
  ${table(['할 일', '하지 않을 일'], [['환경 변수 파일(.env)에 두고 .gitignore에 넣기', '코드 파일에 키를 직접 쓰기'], ['서버 코드에서만 키를 읽기', '브라우저에서 실행되는 화면 코드에 넣기'], ['사용 전에 월 사용 한도와 예산 알림 설정하기', 'GitHub, 메신저, 메일, 화면 공유로 키를 보이기'], ['앱마다 키를 따로 만들고 이름 적기', '키 하나를 여러 사람이 나눠 쓰기']])}
  ${ex('키가 공개된 것 같으면 콘솔에서 그 키를 삭제하고, 새 키를 발급해 환경 변수를 바꾼 뒤 다시 배포합니다.')}
  ${note('Gemini API의 무료 등급은 입력 내용이 제품 개선에 쓰일 수 있다고 공식 요금 페이지에 적혀 있습니다. 학생 과제나 성적처럼 민감한 내용은 넣지 않습니다.')}
  <h2>3. 비용 계산 방법</h2>
  <p>요금은 토큰(AI가 글을 처리하는 단위)으로 계산하며, 보내는 글(입력)과 받는 글(출력)의 단가가 다릅니다.</p>
  ${ex('월 비용 = 월 요청 수 × (1회 입력 토큰 × 입력 단가 + 1회 출력 토큰 × 출력 단가)')}
  <h3>계산 예시 (단가와 환율은 설명용 가정)</h3>
  ${table(['항목', '가정', '계산'], [['월 요청 수', '100명 × 하루 10회 × 30일', '30,000회'], ['입력', '1회 3,000토큰, 100만 토큰당 1달러', '9,000만 토큰 × 1달러 = 90달러'], ['출력', '1회 500토큰, 100만 토큰당 5달러', '1,500만 토큰 × 5달러 = 75달러'], ['합계', '1달러 1,400원', '165달러, 약 23만 1천 원']])}
  ${list('ul', ['같은 앱이라도 모델 등급에 따라 비용이 크게 달라집니다. 요약과 분류는 경량 모델부터 시험합니다.', '자료 전체를 매번 보내지 않고 필요한 부분만 보냅니다.', '모델 이름과 단가는 자주 바뀝니다. 연결하기 직전에 공식 요금 페이지를 확인합니다. Anthropic claude.com/pricing, OpenAI openai.com/api/pricing, Google ai.google.dev/gemini-api/docs/pricing'])}
  <h2>4. 수업${two ? '·업무' : ''}에 쓰는 앱 예시</h2>
  ${table(two ? ['트랙', '앱', '하는 일', '먼저 시험할 등급'] : ['앱', '하는 일', '먼저 시험할 등급'], d.guide.apiApps.map(r => r.map(esc)))}
  <h2>5. Claude Code에 AI 기능을 추가해 달라고 요청할 때</h2>
  ${card('<span class="tag">요청문</span><b>Claude Code에 복사</b>', '이 웹앱에 [기능: 예) 붙여 넣은 공지를 학생용 안내문으로 바꾸기] AI 기능을 추가해 줘. 모델은 [경량 모델 이름]으로 시작해 줘.\nAPI 키는 서버 쪽 코드(예: Vercel 서버 함수)에서만 환경 변수로 읽고, 브라우저 코드와 저장소에는 넣지 마. 키 값은 내가 직접 넣을 테니 넣을 곳과 이름만 알려 줘.\n한 사람이 하루에 부를 수 있는 횟수 제한과 입력 글자 수 제한을 넣고, 결과 아래에 ‘AI가 만든 초안입니다. 담당자가 확인합니다.’를 표시해 줘.\n끝나면 예상 비용을 1회 기준으로 계산해 보고해 줘.')}
  ${note('처음에는 콘솔에서 월 한도를 작게 정하고 시작합니다. 개인정보가 들어갈 수 있는 기능이면 학교 지침과 담당 부서 확인이 먼저입니다.')}`;
}

/* 수업 노트 */
export const notePrint = (n, imgSrc) => `<p class="lead">${esc(n.lead)}</p>${note(esc(n.basis))}${noteHTML(n, { print: true, imgSrc })}`;

export const css = font => `${[['Regular', 400], ['SemiBold', 600], ['Bold', 700]].map(([n, w]) => `@font-face{font-family:P;src:url(${font(n)});font-weight:${w}}`).join('')}
body{font-family:P,sans-serif;color:#1d2433;font-size:10pt;line-height:1.6;margin:0;word-break:keep-all;overflow-wrap:break-word}
.cover{background:#1B2C54;color:#fff;padding:20px 24px;border-radius:4px;margin-bottom:14px;position:relative}
.cover h1{margin:4px 0;font-size:19pt;line-height:1.3}.cover p{margin:0;color:#c9d2e4;font-size:9.5pt}.cover .ey{font-size:9pt;color:#b8c4dc;font-weight:600}
.made{margin-top:18px;text-align:right}.made img{width:110px}
h2,.nt-sec>h3{color:#1B2C54;font-size:12.5pt;margin:16px 0 6px;padding-bottom:3px;border-bottom:1.5px solid #1B2C54;break-after:avoid}
h3,h4{color:#1B2C54;font-size:10.5pt;margin:10px 0 4px;break-after:avoid}
p{margin:4px 0 8px}.kn{break-after:avoid}.dim{font-weight:400;color:#6b7280;font-size:8.5pt}
.box,.nt-pr{border:1px solid #c7cfdd;border-left:4px solid #1B2C54;border-radius:3px;padding:8px 11px;margin:6px 0 10px;break-inside:avoid}.box.s{border-left-color:#4f7a8c}
.meta,.dyn-head{font-size:8.5pt;color:#5d6675;margin-bottom:4px;break-after:avoid}.meta b,.dyn-head strong{color:#1B2C54}
.nt-tag{display:inline-block;font-size:7.5pt;font-weight:700;color:#fff;background:#1B2C54;border-radius:8px;padding:0 6px;margin-left:3px}.nt-tag.add{background:#fff;color:#2f6272;box-shadow:inset 0 0 0 1px #4f7a8c}
.tag{display:inline-block;font-size:7.5pt;font-weight:700;color:#fff;background:#1B2C54;border-radius:8px;padding:0 6px;margin-right:4px}.tag.s{background:#4f7a8c}
pre{white-space:pre-wrap;font-family:P,sans-serif;margin:0;font-size:10pt;background:#f6f8fc;padding:7px 9px;border-radius:3px}
table{border-collapse:collapse;width:100%;margin:4px 0 10px;font-size:9.2pt}table:not(:has(tr:nth-child(9))){break-inside:avoid}.nt-go{font-size:8.8pt;color:#4b5563;margin:4px 0;break-before:avoid}tr{break-inside:avoid}th,td{border:1px solid #c7cfdd;padding:4px 7px;vertical-align:top;text-align:left}th{background:#e8eef7;color:#1B2C54}
ol,ul{margin:3px 0 8px;padding-left:18px;break-inside:avoid}li{margin:1px 0}
.note{font-size:8.8pt;color:#4b5563;background:#f1f4f9;padding:6px 9px;border-radius:3px;margin:6px 0 10px;break-inside:avoid}.note ul{margin:2px 0 0}
.chk{padding-left:2px}.chk li{list-style:none}.chk li:before{content:'□ ';color:#1B2C54}
.ex{background:#fbfaf6;border:1px solid #e6e0cf;border-radius:3px;padding:7px 10px;margin:4px 0 8px;break-inside:avoid}
.pb{break-before:page}.keep{break-inside:avoid}
figure{margin:8px 0 10px;break-inside:avoid}figure img{width:100%;border:1px solid #c7cfdd;border-radius:3px;display:block}figcaption{font-size:8.5pt;color:#5d6675;margin-top:3px}
.nt-fig img{width:82%}.shots{display:grid;grid-template-columns:1fr 1fr;gap:8px 12px}.shots figure{margin:0}`;
