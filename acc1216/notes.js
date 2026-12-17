/* 1일차(12/16) 진행 노트 보완판 · 참고자료 페이지 */
(function () {
  var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var n = 0;
  var pc = function (t, p) { n++; var id = 'ntp' + n; return '<div class="pcard nt-pc"><div class="pcard-h"><b>📋 ' + e(t) + '</b><button class="btn tiny copy" data-copy="' + id + '">복사</button></div><pre id="' + id + '">' + e(p) + '</pre></div>'; };
  var fig = function (src, cap) { return '<figure class="nt-fig"><img src="assets/notes/' + src + '" alt="' + e(cap) + '" loading="lazy"><figcaption>' + e(cap) + '</figcaption></figure>'; };
  var h = '';

  h += '<div class="nt-toc">' + [['nt-goal', '1. 3일의 목표와 결과물'], ['nt-ai', '2. AI의 간단한 이해'], ['nt-pick', '3. AI를 접목할 교과목 고르기'], ['nt-tools', '4. AI 활용 능력 · 도구 3가지'], ['nt-vibe', '5. 바이브 코딩 앱 개발'], ['nt-cost', '6. 앱을 만든 뒤 드는 비용'], ['nt-content', '7. 콘텐츠 제작과 프롬프트'], ['nt-slide', '8. 슬라이드 작성 원리'], ['nt-nb', '9. Gemini 노트북(NotebookLM)'], ['nt-src', '확인한 출처']].map(function (x) { return '<a href="#' + x[0] + '">' + e(x[1]) + '</a>'; }).join('') + '</div>';
  h += '<div class="callout"><b>이 자료는</b> 1일차 수업을 진행하며 강사가 쓴 노트를 정리하고, 요금·무료 한도·도구 기능을 공식 문서로 다시 확인해 고친 것입니다(2026. 12. 16. 확인). 요금과 기능은 자주 바뀌므로 쓰기 전에 다시 확인하세요. 실습은 모두 가상 「○○농협」 자료로 합니다.</div>';

  /* 1 */
  h += '<h2 class="sec" id="nt-goal">1. 3일의 목표와 결과물</h2>';
  h += '<table class="t"><tr><th>목표</th><th>왜 필요한가</th><th>만들 결과물</th></tr>' +
    '<tr><td><b>① AI 시대의 평가 기준 세우기</b></td><td>학생이 AI로 과제를 하면 결과물만으로는 실력을 알 수 없습니다. 과정을 보는 평가는 교수 부담이 커집니다.</td><td>평가계획서 · 부담을 줄이는 <b>평가 앱</b></td></tr>' +
    '<tr><td><b>② 학과에 AI 융합하기</b></td><td>현장 업무가 AI와 함께 바뀌므로 교과목의 과제도 그 업무를 닮아야 합니다.</td><td><b>PBL 강의계획서</b> (15주 중 AI 주차)</td></tr>' +
    '<tr><td><b>③ 수업 콘텐츠를 AI로 만들기</b></td><td>사례·자료·슬라이드·실습 도구를 교수 혼자 만들기 어렵습니다.</td><td>에이전트 활용, 수업 활용 앱(시뮬레이션), 수업 웹페이지(과목 소개·Q&A 챗봇), 수업 콘텐츠</td></tr>' +
    '<tr><td><b>④ AI 융합 마이크로디그리(MD)</b></td><td>교과목 하나가 아니라 학과 차원의 묶음이 있어야 학생이 이수 경로를 봅니다.</td><td><b>MD 구성안</b> (12학점 내외)</td></tr></table>';
  h += '<div class="nt-md"><div class="nt-mdh"><b>MD 구성 예 · 12학점</b><small>학과 협의로 정합니다</small></div><div class="nt-mdrow"><div class="base"><b>AI 기초 리터러시</b><small>3학점 · 공통 기초</small></div><div><b>전공 AI 융합 ①</b><small>3학점</small></div><div><b>전공 AI 융합 ②</b><small>3학점</small></div><div><b>전공 AI 융합 ③</b><small>3학점</small></div></div><p class="note">전공 3과목은 교수 한 분이 맡아도 되고, 여러 교수가 연계해 다른 과목으로 구성해도 됩니다. 이번 워크숍에서 만드는 교과목이 ①이 됩니다.</p></div>';
  h += '<div class="nt-flow3"><div><span>1</span><b>MD 구성안</b><small>학과에서 어떤 과목 묶음으로</small></div><i>→</i><div><span>2</span><b>강의계획서</b><small>내 교과목의 AI 주차 · PBL 과제</small></div><i>→</i><div><span>3</span><b>평가계획서</b><small>과정 평가 40·40·20 · 평가 앱</small></div></div>';
  h += '<p class="note">작성은 <a href="https://nh-xai-workshop.vercel.app" target="_blank" rel="noopener">작성판</a>에서 합니다. 교시별 위치는 <a href="#day1">1일차</a>·<a href="#day2">2일차</a>·<a href="#day3">3일차</a> 화면을 보세요.</p>';

  /* 2 */
  h += '<h2 class="sec" id="nt-ai">2. AI의 간단한 이해</h2>';
  h += '<div class="nt-pipe"><div><b>데이터</b><small>글·코드·이미지</small></div><i>학습 →</i><div class="m"><b>모델</b><small>배운 결과(LLM)</small></div><i>추론 →</i><div><b>답</b><small>질문에 맞춰 다음 말을 이어 씀</small></div></div>';
  h += '<p><b>학습</b>은 모델을 만드는 단계(회사가 함), <b>추론</b>은 우리가 질문할 때마다 모델이 답을 만드는 단계입니다. LLM은 다음에 올 말을 확률로 골라 이어 씁니다. 그래서 자료 없이 물으면 그럴듯하지만 틀린 답(환각)이 나올 수 있습니다.</p>';
  h += '<div class="nt-figs">' + fig('llm-p16.jpg', 'AI는 다음에 올 말을 확률로 골라 이어 씁니다') + fig('llm-p14.jpg', 'AI를 이루는 네 겹: 모델 · 프롬프트 · 컨텍스트 · 하네스') + '</div>';
  h += '<h3>LLM을 쓸 때 고르는 세 가지</h3><table class="t"><tr><th>고르는 것</th><th>뜻</th><th>이렇게 고릅니다</th></tr>' +
    '<tr><td><b>모델의 종류</b></td><td>같은 회사에도 큰 모델(깊은 분석)·중간 모델(일상 업무)·작은 모델(빠르고 싼 처리)이 있습니다.</td><td>기본은 중간 등급. 결과가 부족할 때 한 등급 올립니다.</td></tr>' +
    '<tr><td><b>추론의 수준</b></td><td>답하기 전에 「생각하는 시간」을 얼마나 쓸지입니다(생각 모드, 추론 강도).</td><td>계산·비교·기획은 높게, 문장 다듬기는 낮게.</td></tr>' +
    '<tr><td><b>채팅 모드 vs 작업 모드</b></td><td>채팅은 묻고 답하기. 작업 모드(에이전트)는 목표를 주면 계획을 세우고 파일·웹·앱을 다루며 여러 단계를 스스로 처리합니다.</td><td>답 한 번이면 채팅, 결과물(파일·조사·앱)이 필요하면 작업 모드. 예: Claude Cowork·Claude Code, ChatGPT 에이전트·Codex, Gemini 에이전트.</td></tr></table>';
  h += fig('llm-p22.jpg', '모델은 이름보다 등급으로 고릅니다 (12/13 기준 이름표, 이름은 자주 바뀜)');
  h += '<h3>프롬프트 → 컨텍스트 창 → 하네스</h3><div class="nt-layers"><div class="l1"><b>프롬프트</b><small>이번에 내가 쓴 지시문 (역할·목표·맥락 + 형식·제약)</small></div><div class="l2"><b>컨텍스트 창</b><small>AI가 이번 답을 만들 때 읽는 전부: 숨은 지시 + 지난 대화 + 올린 자료 + 이번 질문. 크기가 정해진 책상입니다.</small></div><div class="l3"><b>하네스</b><small>모델을 둘러싼 장치: 도구(검색·코드 실행·파일), 권한, 기억, 점검 절차. 같은 모델도 하네스에 따라 할 수 있는 일이 달라집니다.</small></div></div>';
  h += '<p class="note">AI는 대화를 기억하지 않습니다. 매번 컨텍스트 창 전체를 다시 읽습니다. 중요한 조건은 매번 지시문에 적고, 주제가 바뀌면 새 대화를 엽니다. 긴 자료는 통째로 붙이기보다 노트북·프로젝트에 넣습니다.</p>';
  h += '<div class="nt-figs">' + fig('llm-p17.jpg', 'AI는 기억하지 않습니다. 매번 대화 전체를 다시 읽습니다') + fig('llm-p18.jpg', '컨텍스트 창은 크기가 정해진 책상입니다') + '</div>';

  /* 3 */
  h += '<h2 class="sec" id="nt-pick">3. AI를 접목할 교과목 고르기</h2>';
  h += '<div class="nt-flow3"><div><span>1</span><b>현장 업무 분석</b><small>졸업 후 어떤 업무에서 AI를 쓰게 될지 예상</small></div><i>→</i><div><span>2</span><b>관련 교과목 나열</b><small>그 업무를 배우는 교과목 모두 적기</small></div><i>→</i><div><span>3</span><b>먼저 바꿀 교과목 선정</b><small>AI 영향이 크고 지금 바꿀 수 있는 과목</small></div></div>';
  h += '<p>작성판 1일차 2교시 「직무·교과목 연결표」에 업무별 예시 채우기가 있습니다. 수업에서 나온 업무 11개와 실습안은 <a href="#cases"><b>현업 분석 → 실습 지도</b></a> 페이지에 정리했습니다.</p>';
  h += '<table class="t"><tr><th>먼저 고를 교과목의 조건</th><th>확인 질문</th></tr><tr><td>현장에서 이미 AI가 쓰이기 시작한 업무와 연결</td><td>졸업생·실습처가 그 업무에 AI를 쓰나요?</td></tr><tr><td>AI 초안을 전공 기준으로 검토하는 과제가 가능</td><td>학생이 원자료·규정·기준으로 고칠 수 있나요?</td></tr><tr><td>가상 자료로 실습 가능</td><td>실제 개인정보 없이 자료를 만들 수 있나요?</td></tr><tr><td>다음 학기에 바로 적용 가능</td><td>담당 교수와 개설 학기가 정해져 있나요?</td></tr></table>';

  /* 4 */
  h += '<h2 class="sec" id="nt-tools">4. AI 활용 능력 · 도구 3가지</h2>';
  h += '<div class="nt-cards"><div class="cs-rag"><b>규정 기반 답변 도구</b><p>규정집·매뉴얼을 넣고 근거를 인용하며 답하게 합니다.</p><small>Gemini 노트북(NotebookLM), Gem·프로젝트, RAG 챗봇 앱</small></div><div class="cs-app"><b>바이브 코딩 도구</b><p>말로 설명하면 AI가 앱을 만들고 배포까지 합니다. 외부 모델 API를 부르면 앱이 AI 기능을 갖습니다.</p><small>Google AI Studio, Claude Code, Codex + Vercel·Supabase(로그인·저장)</small></div><div class="cs-con"><b>콘텐츠 제작 도구</b><p>이미지·영상·음성·음악·팸플릿·슬라이드를 만듭니다. 프롬프트가 결과를 좌우합니다.</p><small>Claude·ChatGPT·Gemini, 이미지·영상·음성·음악 생성 도구</small></div></div>';
  h += fig('tool-p7.jpg', 'AI 활용 방식: 대화형 AI, 근거형 AI · 바이브 코딩, 에이전트 (12/14 교육 슬라이드)');
  h += '<h3>아이디어: 노트북을 그대로 앱으로 쓸 수 있을까?</h3><p>「규정집·매뉴얼을 넣은 노트북이 좋으니, 다른 사람도 쓰게 하고 싶다」는 질문에는 두 가지 길이 있습니다.</p>';
  h += '<table class="t"><tr><th>방법</th><th>어떻게</th><th>좋은 점 · 한계</th></tr><tr><td><b>① 노트북 공유</b></td><td>노트북 공유에서 특정 사람 또는 링크가 있는 모든 사람(공개)으로 엽니다.</td><td>가장 빠름. 화면·기능은 노트북 그대로이고 바꿀 수 없음</td></tr><tr><td><b>② 같은 기능을 앱으로</b></td><td>AI Studio 빌드 등에서 자료를 넣고 Gemini API로 답하는 챗봇 앱을 만들어 게시합니다.</td><td>화면·규칙·로그인을 정할 수 있음. API 비용이 듦(6장)</td></tr></table>';
  h += pc('노트북 같은 규정 챗봇 앱 만들기 (AI Studio 빌드에 붙여 넣기)', '내가 올리는 규정집·매뉴얼 PDF만 근거로 답하는 챗봇 웹앱을 만들어 주세요.\n- 사용자: 일반인(조합원). 로그인 없이 질문할 수 있게.\n- 화면: 질문 입력창, 답변, 답 아래에 근거(문서 이름·쪽·조항)를 보여 주는 칸, 자주 묻는 질문 버튼 5개\n- 규칙: 문서에 없는 내용은 「자료에 없는 내용입니다. 담당자에게 확인하세요」라고 답할 것. 법적 판단을 확정하지 말 것. 개인정보를 묻지 말 것.\n- 관리자 화면: PDF를 올리고 바꿀 수 있게\n- 한국어, 휴대폰에서도 보기 좋게\n먼저 계획을 보여 주고, 내가 승인하면 만들어 주세요.');

  /* 5 */
  h += '<h2 class="sec" id="nt-vibe">5. 바이브 코딩 앱 개발</h2>';
  h += '<div class="nt-flow3"><div><span>1</span><b>개발</b><small>만들 앱을 말로 요청. 좋은 앱은 외부 모델 API를 불러 AI 기능을 넣음</small></div><i>→</i><div><span>2</span><b>배포 (게시)</b><small>다른 사람이 주소로 쓸 수 있게</small></div><i>→</i><div><span>3</span><b>백엔드</b><small>저장·게시판·로그인·계산을 서버(클라우드)에서</small></div></div>';
  h += '<div class="cs-wrap"><table class="t nt-vt"><tr><th></th><th>Google AI Studio (빌드)</th><th>Codex (ChatGPT)</th><th>Claude Code</th></tr>' +
    '<tr><td><b>개발</b></td><td>aistudio.google.com → Build에 한글로 설명. Plan 모드로 계획 먼저 확인</td><td>Codex에 요청 (ChatGPT 「Sites」로 웹사이트·앱 생성)</td><td>내 컴퓨터 폴더에서 요청. 코드가 내 파일로 남음</td></tr>' +
    '<tr><td><b>배포</b></td><td>오른쪽 위 <b>Publish</b> 한 번 → Cloud Run 주소. 개인 계정은 Starter 등급으로 결제 등록 없이 앱 2개까지 (Workspace 학교·회사 계정은 Cloud 결제 프로젝트 필요)</td><td><b>Sites</b>로 바로 게시·공유 (이용 가능 여부와 한도는 요금제·워크스페이스에 따라 다름)</td><td>GitHub에 올리고 <b>Vercel</b>에 연결해 배포를 요청. Vercel Hobby(개인·비상업)는 무료, 프로젝트마다 vercel.app 주소</td></tr>' +
    '<tr><td><b>백엔드</b></td><td>「Firebase 써 줘」 → <b>Enable Firebase</b> 버튼 → Firestore 저장 + Google 로그인 자동 설정. 결제 없이 공유 무료 한도(하루 읽기 5만·쓰기 2만·삭제 2만, 저장 1GiB)</td><td>Sites에 저장소(데이터베이스·파일)와 방문자 로그인 기능 포함</td><td><b>Supabase</b> 연결 요청. 무료 플랜: 활성 프로젝트 2개, DB 500MB, 1주 동안 안 쓰면 일시정지</td></tr></table></div>';
  h += '<p class="note">노트의 「Vercel 공짜 URL 2개」는 Supabase 무료 프로젝트 2개와 섞인 표현이라 위처럼 고쳤습니다. 자세한 따라하기는 12/14 교육 자료 <a href="../acc1214/files/acc1214-webapp-deploy-guide.pdf" target="_blank" rel="noopener">웹앱 공개와 데이터 연결 안내(PDF)</a>에 있습니다.</p>';
  h += fig('tool-p40.jpg', 'AI Studio 빌드: Plan 모드로 계획을 먼저 받습니다 (12/14 교육 슬라이드)');

  /* 6 */
  var R = 1330;
  var won = function (usd) { var w = usd * R; return w < 10 ? (Math.round(w * 10) / 10) + '원' : Math.round(w) + '원'; };
  var M = [['Claude Fable 5.2', 8, 40], ['Claude Opus 5.5', 4, 20], ['Claude Sonnet 5.5', 2, 10], ['Claude Haiku 5.5', 0.1, 0.5]];
  h += '<h2 class="sec" id="nt-cost">6. 앱을 만든 뒤 드는 비용 (API)</h2>';
  h += '<p>앱이 AI 모델을 부를 때마다 <b>토큰</b>(AI가 글을 읽고 쓰는 단위)만큼 돈이 듭니다. 읽는 양(입력)과 쓰는 양(출력)의 값이 다르고, 출력이 더 비쌉니다. 아래는 공식 요금(100만 토큰당 달러)과 환율 1달러 ≈ ' + R + '원(12/13 서울 종가 기준)으로 계산한 예입니다.</p>';
  h += '<table class="t"><tr><th>모델</th><th>입력 / 출력 (100만 토큰당)</th><th>답변 1쪽 출력만<br><small>약 1,300토큰</small></th><th>현실 예: 1회 질문<br><small>지시문·자료 입력 1만 토큰 + 답 1쪽</small></th></tr>' +
    M.map(function (m) { return '<tr><td><b>' + m[0] + '</b></td><td>$' + m[1] + ' / $' + m[2] + '</td><td>약 ' + won(1300 * m[2] / 1e6) + '</td><td>약 ' + won(10000 * m[1] / 1e6 + 1300 * m[2] / 1e6) + '</td></tr>'; }).join('') + '</table>';
  h += '<p class="note">노트의 Fable 70원·Opus 35원·Sonnet 17원은 「출력만」 계산과 맞습니다. Haiku 5.5는 출력이 100만 토큰당 $0.5여서 1쪽에 약 1원이라 7원을 고쳤습니다(입력 10만 토큰을 넘으면 값이 올라감). RAG 챗봇은 자료를 입력으로 많이 넣으므로 입력 비용을 꼭 함께 봅니다.</p>';
  h += '<table class="t"><tr><th>이미지 생성 앱</th><th>1장 값 (공식 요금 기준 예)</th></tr><tr><td>표준 품질 (Gemini 이미지 모델, 1K)</td><td>약 $0.04 → 약 50원</td></tr><tr><td>고품질·고해상도 (2K~4K, 고급 모델)</td><td>약 $0.13~0.24 → 약 170~320원</td></tr></table>';
  h += '<p class="note">노트의 「이미지당 200원」은 고품질 기준에 가깝습니다. 수업용 앱은 표준 품질로 두고, 하루 호출 횟수 제한을 거는 것이 안전합니다. 요금은 12/14 교육 <a href="../acc1214/files/acc1214-api-guide.pdf" target="_blank" rel="noopener">API·API Key 안내(PDF)</a>도 참고하세요.</p>';

  /* 7 */
  h += '<h2 class="sec" id="nt-content">7. 콘텐츠 제작과 프롬프트</h2>';
  h += '<table class="t"><tr><th>만드는 것</th><th>강사 경험상 순서 (12월 기준)</th></tr><tr><td>슬라이드 · 보고서 · 팸플릿</td><td>Claude → ChatGPT → Gemini</td></tr><tr><td>이미지 · 동영상</td><td>이미지·영상 생성 모델 (Gemini·ChatGPT 이미지, 영상 생성 도구)</td></tr><tr><td>음성 · 노래</td><td>음성 합성(TTS) 도구, 음악 생성 도구</td></tr></table>';
  h += '<div class="callout"><b>멀티미디어는 프롬프트가 전부입니다.</b> 이미지·영상·음악 모델은 영어 프롬프트에 더 잘 반응하는 경우가 많아, 같은 내용도 한글과 영어 프롬프트의 결과 차이가 큽니다. 그래서 <b>LLM에게 먼저 프롬프트를 만들어 달라고</b> 한 뒤, 그 프롬프트를 생성 도구에 넣습니다.</div>';
  h += pc('연습: 배경음악(영화음악) 프롬프트를 LLM에게 만들게 하기', '음악 생성 AI에 넣을 영어 프롬프트를 만들어 주세요.\n- 용도: 가상 ○○농협 조합원 교육 영상의 배경음악, 2분\n- 느낌: [예: 따뜻하고 희망적인, 들판의 아침, 영화 오프닝 같은]\n- 조건: 가사 없음, 말소리를 가리지 않게 잔잔하게, 끝은 자연스럽게 줄어들게\n- 장르·악기·템포(BPM)·분위기·구성(도입-전개-마무리)을 넣어 주세요.\n영어 프롬프트 1개와, 분위기를 바꾼 대안 2개, 각각의 한국어 설명을 주세요.');
  h += '<p class="note">ChatGPT·Gemini·Claude에 같은 요청을 해 보고 프롬프트를 비교합니다. 생성한 음악·이미지를 수업 자료에 쓸 때는 각 도구의 이용 약관과 AI 생성 표시를 확인합니다.</p>';

  /* 8 */
  h += '<h2 class="sec" id="nt-slide">8. 슬라이드 작성 원리</h2>';
  h += '<div class="nt-flow3"><div><span>1</span><b>전체 이해</b><small>문서·링크를 먼저 읽게 함</small></div><i>→</i><div><span>2</span><b>쪽별 설계</b><small>쪽마다 제목·내용·시각 요소 설명</small></div><i>→</i><div><span>3</span><b>사람이 수정</b><small>이미지로 만들기 전에 고침</small></div><i>→</i><div><span>4</span><b>쪽별 생성 → PDF</b><small>쪽마다 이미지로 만들고 합침</small></div></div>';
  h += pc('쪽별 설계 요청 (문서를 첨부하고)', '첨부한 문서의 내용으로 [N]쪽짜리 슬라이드를 만들려고 합니다. 바로 만들지 말고, 먼저 쪽별 설계표를 만들어 주세요.\n표 열: 쪽 번호 | 제목(한 문장 주장) | 들어갈 내용(3줄 이내) | 시각 요소 설명(그림·도표·사진의 구도와 색) | 출처 쪽\n- 1쪽은 표지, 마지막 쪽은 정리입니다.\n- 문서에 없는 수치나 사례는 넣지 마세요.');
  h += pc('Gemini 슬라이드 같은 앱 만들기 (바이브 코딩 도구에 붙여 넣기)', '슬라이드 자동 제작 웹앱을 만들어 주세요.\n1. 입력: 웹 링크 또는 파일(PDF·Word)\n2. 먼저 전체 내용을 읽고 요약을 보여 준다.\n3. 몇 쪽으로 만들지 입력받는다.\n4. 쪽마다 제목, 내용, 시각 요소 설명을 표로 만든다.\n5. 이미지로 만들기 전에, 사용자가 표의 각 칸을 직접 고칠 수 있게 한다.\n6. 「생성」을 누르면 쪽마다 이미지 생성 모델로 슬라이드 이미지를 만든다(16:9, 한글 글자는 크게).\n7. 모든 쪽을 하나의 PDF로 합쳐 내려받게 한다.\n- 진행 상황(몇 쪽째 생성 중)을 보여 주고, 한 쪽만 다시 만들기 버튼을 둔다.\n- 이미지 생성은 쪽마다 비용이 드니, 생성 전에 예상 장수를 알려 준다.');

  /* 9 */
  h += '<h2 class="sec" id="nt-nb">9. Gemini 노트북 (NotebookLM)</h2>';
  h += '<p>올린 자료(소스)만 근거로 답하고, 답마다 인용 번호로 원문 위치를 보여 주는 도구입니다. 세 가지 용도로 씁니다.</p>';
  h += '<div class="nt-cards"><div class="cs-doc"><b>자료 생성 (스튜디오)</b><p>오디오 개요, 동영상 개요, 마인드맵, 보고서, 플래시카드, 퀴즈, 인포그래픽, 슬라이드</p><small>슬라이드는 PDF·PPTX로 내보내고 고쳐 달라고 다시 요청할 수 있습니다. 인포그래픽은 스타일을 고를 수 있습니다.</small></div><div class="cs-con"><b>학습</b><p>플래시카드·퀴즈로 스스로 확인하고, 진행 상황이 저장됩니다. 틀린 카드만 다시 풀 수 있습니다.</p><small>학생 예습·복습 자료로 바로 쓸 수 있습니다.</small></div><div class="cs-rag"><b>근거·자료 기반 챗봇</b><p>규정집·매뉴얼을 넣고 인용과 함께 답하게 합니다. 공유로 다른 사람도 쓸 수 있습니다.</p><small>소스 1개당 50만 단어 또는 200MB까지. 복사 방지 PDF는 올라가지 않습니다.</small></div></div>';
  h += fig('tool-p25.jpg', '노트북은 이름을 정하고 자료를 올린 뒤 질문합니다 (12/14 교육 슬라이드)');

  /* 출처 */
  h += '<h2 class="sec" id="nt-src">확인한 출처 (2026. 12. 13.~16.)</h2><ul class="nt-src">' + [
    ['Claude API 요금 (platform.claude.com)', 'https://platform.claude.com/docs/en/about-claude/pricing'],
    ['AI Studio 앱 게시 (ai.google.dev)', 'https://ai.google.dev/gemini-api/docs/aistudio-deploying'],
    ['AI Studio 앱에 Firebase 추가 (firebase.google.com)', 'https://firebase.google.com/docs/ai-assistance/ai-studio-integration'],
    ['ChatGPT·Codex Sites (learn.chatgpt.com)', 'https://learn.chatgpt.com/docs/sites'],
    ['Supabase 요금 (supabase.com)', 'https://supabase.com/pricing'],
    ['NotebookLM 새 기능 (Google Workspace 업데이트, 2026. 3.)', 'https://workspaceupdates.googleblog.com/2026/03/new-ways-to-customize-and-interact-with-your-content-in-NotebookLM.html'],
    ['Gemini 노트북 FAQ (support.google.com)', 'https://support.google.com/notebooklm/answer/16269187'],
    ['이미지 모델 요금 정리 (invideo, 2026. 8., 공식 요금 인용)', 'https://invideo.io/blog/ai-image-model-pricing/'],
    ['원·달러 환율 (KB증권 일일 환율, 2026. 12. 14.)', 'https://kbthink.com/investment/fx/daily/261214.html']
  ].map(function (x) { return '<li><a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + '</a></li>'; }).join('') + '</ul>';
  h += '<p class="note">이 페이지의 PDF판: <a href="files/acc1216-day1-notes.pdf" target="_blank" rel="noopener">1일차 참고 노트 (PDF)</a></p>';

  window.PAGES = window.PAGES || {};
  window.PAGES.notes = {
    title: '1일차 참고 노트 · AI 이해와 앱·콘텐츠 만들기',
    lead: '12/16 수업 중 강사 노트를 바탕으로 3일의 목표, AI의 작동 원리, 교과목 고르기, 바이브 코딩·배포·비용, 콘텐츠 제작, 노트북 활용을 정리했습니다.',
    html: h
  };
})();
