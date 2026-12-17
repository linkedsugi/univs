/* AI 프로젝트 기능 비교·사용법 (Claude·Gemini·ChatGPT) · 참고자료 페이지 (2026-12-17) */
(function () {
  var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var n = 0;
  var pc = function (t, p) { n++; var id = 'pjp' + n; return '<div class="pcard nt-pc"><div class="pcard-h"><b>📋 ' + e(t) + '</b><button class="btn tiny copy" data-copy="' + id + '">복사</button></div><pre id="' + id + '">' + e(p) + '</pre></div>'; };
  var fig = function (src, cap) { return '<figure class="nt-fig"><img src="assets/projects/' + src + '" alt="' + e(cap) + '" loading="lazy"><figcaption>' + e(cap) + '</figcaption></figure>'; };
  var steps = function (arr) { return '<ol class="pj-steps">' + arr.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>'; };
  var h = '';

  h += '<div class="nt-toc">' + [['pj-why', '1. 프로젝트란'], ['pj-cmp', '2. 한눈에 비교'], ['pj-set', '3. 교과목 하나를 프로젝트로'], ['pj-claude', '4. Claude'], ['pj-gemini', '5. Gemini'], ['pj-gpt', '6. ChatGPT'], ['pj-pick', '7. 상황별 추천'], ['pj-care', '8. 주의할 점'], ['pj-src', '확인한 출처']].map(function (x) { return '<a href="#' + x[0] + '">' + e(x[1]) + '</a>'; }).join('') + '</div>';
  h += '<div class="callout"><b>이 자료는</b> 교수님이 한 교과목(또는 한 가지 업무)의 강의계획서·슬라이드·실습 자료를 AI 도구 한곳에 모아 두고 한 학기 동안 이어서 쓰는 방법을 정리한 것입니다. Claude·Gemini·ChatGPT의 기능과 요금제는 <b>2026. 12. 17. 각 회사 공식 도움말</b>로 확인했고, 화면은 같은 날 강사 계정에서 찍었습니다. 기능 이름과 제공 범위는 자주 바뀌므로 쓰기 전에 다시 확인하세요.</div>';

  /* 1 */
  h += '<h2 class="sec" id="pj-why">1. 프로젝트란: 매번 다시 설명하지 않기 위한 작업 공간</h2>';
  h += '<p>일반 채팅은 대화를 새로 열 때마다 강의계획서를 다시 올리고 「저는 ○○학과 교수이고, 이 과목은…」을 다시 설명해야 합니다. <b>프로젝트</b>는 자료·지침·대화를 한곳에 묶어 두어, 그 안에서 여는 대화가 같은 자료와 지침을 자동으로 이어받게 합니다.</p>';
  h += '<div class="nt-flow3">' +
    '<div><span>1</span><b>자료 (지식·소스)</b><small>강의계획서 최종판, 주차별 슬라이드, 실습 안내서, 평가 기준표</small></div><i>+</i>' +
    '<div><span>2</span><b>지침 (요청 사항)</b><small>「학생 수준은 전문대 1학년, 답은 한국어, 근거 쪽수 표시」처럼 매번 지킬 규칙</small></div><i>+</i>' +
    '<div><span>3</span><b>대화·기억</b><small>주차별 대화를 모아 두고, 정한 내용을 다음 대화에서도 이어 씀</small></div></div>';
  h += '<p class="note">세 회사 모두 이 기본 구조는 같습니다. 차이는 <b>기억을 어디까지 나누는지</b>, <b>다른 사람과 공유할 수 있는지</b>, <b>AI가 여러 일을 나누어 동시에 하는지</b>에 있습니다.</p>';

  /* 2 */
  h += '<h2 class="sec" id="pj-cmp">2. 한눈에 비교 (2026. 12. 17. 기준)</h2>';
  h += '<div style="overflow-x:auto"><table class="t nt-vt"><tr><th style="width:15%">기능</th><th style="width:23%">무엇인가</th><th style="width:20%">넣는 자료·지침</th><th style="width:16%">기억</th><th style="width:12%">공유</th><th style="width:14%">요금제</th></tr>' +
    '<tr><td><b>Claude 프로젝트</b><br><small>(클래식) claude.ai → 프로젝트</small></td><td>대화·지식 파일·지침을 묶는 공간. 자료가 많아지면 필요한 부분만 찾아 읽는 방식(RAG)으로 자동 전환해 용량을 최대 10배까지 늘립니다(유료).</td><td>문서·텍스트·코드 파일을 「프로젝트 지식」에 올림. 「프로젝트 지침」은 모든 대화에 적용</td><td>프로젝트마다 기억이 따로 있음. 「계정 메모리 사용」을 끄면 완전히 분리</td><td>Team·Enterprise만 (보기/편집 권한)</td><td>무료 포함 (무료는 5개까지)</td></tr>' +
    '<tr><td><b>Claude 프로젝트 (새 방식, 베타)</b><br><small>프로젝트 코디네이터 켜기</small></td><td>한 대화창에 일을 보내면 Claude(코디네이터)가 일을 나누어 <b>스레드</b> 여러 개를 동시에 돌리고, 결과를 모아 보고합니다. 노트북을 닫아도 클라우드에서 계속 작업합니다.</td><td>파일·폴더·Google Drive 폴더, GitHub 저장소. 프로젝트 지침 최대 16,000자. 결과물은 「컨텍스트」 탭에 파일로 쌓임</td><td>프로젝트 메모리(요구사항·결정·주의점)를 파일로 저장, 새 스레드가 시작할 때 읽음</td><td>불가 (한 사용자 전용)</td><td>Pro·Max·Ultra(순차 제공), Team·Enterprise(소유자가 켬). 사용량이 빨리 줄어듦</td></tr>' +
    '<tr><td><b>Gemini 노트북</b><br><small>왼쪽 패널 → 새 노트북</small></td><td>채팅과 파일을 주제별로 모으는 공간. Gemini Notebook(옛 NotebookLM)과 자동으로 동기화되어 양쪽에서 같은 소스를 씁니다. 「학습」 노트북은 진단 퀴즈·맞춤 수업을 만듭니다.</td><td>PDF·문서·스프레드시트·이미지·오디오·.md, Drive 파일, 웹 주소, 붙여 넣은 텍스트. 노트북별 요청 사항</td><td>노트북 안 소스와 요청 사항, 대화를 기억</td><td>Gemini Notebook 쪽에서 공유 (공유 노트북은 Gemini 앱 목록에 안 보임)</td><td>개인 계정 전 요금제, Workspace(교육 포함, 2026. 9.~). 소스 수는 요금제별 (최대 600개)</td></tr>' +
    '<tr><td><b>Gemini 스킬</b><br><small>(옛 Gem) 맞춤설정 → 스킬</small></td><td>반복해서 쓰는 지시문을 저장해 두고 채팅에서 / (곧 @)와 이름으로 부르는 기능. 관련 있으면 Gemini가 알아서 쓰고, 여러 개를 함께 쓸 수 있습니다.</td><td>이름·설명·지시문, 파일 최대 100MB</td><td>저장 공간이 아니라 「일하는 방법」</td><td>원래 Gem의 공유 권한이 이어짐</td><td>개인 계정 만 18세 이상. 학교 계정은 2027. 6. 전환 (그때까지 Gem 사용)</td></tr>' +
    '<tr><td><b>ChatGPT 프로젝트</b><br><small>사이드바 프로젝트 → +</small></td><td>채팅·파일·지침을 묶는 공간. 좋은 답변을 「프로젝트 소스에 추가」해 다시 씀. 다른 사람과 함께 쓰는 <b>공유 프로젝트</b>가 가장 쉽게 열려 있습니다.</td><td>PDF·스프레드시트·문서·이미지·텍스트, Google Drive·Slack 링크. 프로젝트 설정 → 지침</td><td>「기본 메모리」 또는 「프로젝트 전용 메모리」 선택</td><td>무료 포함 전 요금제 (채팅/편집 권한)</td><td>무료 파일 5개, Go·Plus 25개, Pro·Business·Enterprise·Edu 40개</td></tr>' +
    '</table></div>';
  h += '<p class="note">ChatGPT에는 페이지·발표 자료를 만들고 여러 사람과 함께 고치는 <b>스페이스(Space)</b>도 있습니다(Pro·Business·Enterprise, 2026. 11. 20.부터 Plus). 스페이스는 기존 「라이브러리」를 대신하며, 프로젝트와는 별개입니다.</p>';

  /* 3 */
  h += '<h2 class="sec" id="pj-set">3. 교과목 하나를 프로젝트로 관리하는 기본 틀</h2>';
  h += '<p>어느 도구를 쓰든 <b>교과목 하나 = 프로젝트 하나</b>로 시작하는 것을 권합니다. 이름은 「2027-1 ○○○○(교과목명)」처럼 학기를 붙이면 다음 학기에 복사해 쓰기 쉽습니다.</p>';
  h += '<table class="t nt-vt"><tr><th style="width:24%">넣을 자료</th><th>이유</th></tr>' +
    '<tr><td><b>강의계획서 최종판</b> (이번 워크숍 작성판과 원본을 합친 것)</td><td>모든 답의 기준. 주차·목표·평가 방법과 맞는지 AI가 스스로 대조하게 합니다.</td></tr>' +
    '<tr><td><b>주차별 슬라이드·실습 안내서</b></td><td>다음 주차 자료를 만들 때 앞 주차와 용어·난이도를 맞춥니다.</td></tr>' +
    '<tr><td><b>평가 기준표·과제 안내</b></td><td>과제 문항, 채점 예시, 학생 질문 답변을 기준표에 맞춰 만듭니다.</td></tr>' +
    '<tr><td><b>학과·학교 지침</b> (생성형 AI 사용 지침 등)</td><td>학생에게 안내할 AI 사용 범위를 일관되게 씁니다.</td></tr></table>';
  h += pc('프로젝트 지침 예시 (세 도구 공통, 지침 칸에 붙여 넣기)',
    '이 프로젝트는 ○○학과 「○○○○」(2학년, 3학점, 15주) 수업 준비용입니다.\n' +
    '- 모든 답은 프로젝트에 올린 강의계획서 최종판을 기준으로 하고, 강의계획서와 다른 내용을 제안할 때는 그렇다고 먼저 밝혀 주세요.\n' +
    '- 학생 수준은 전문대 2학년이며, 전문 용어는 처음 나올 때 한 줄로 풀어 써 주세요.\n' +
    '- 근거로 쓴 자료의 파일 이름과 쪽(주차)을 답 끝에 적어 주세요. 자료에 없는 사실은 추측하지 말고 「확인 필요」로 표시해 주세요.\n' +
    '- 결과물은 한국어로, 학생에게 바로 나눠 줄 수 있는 문체(합니다체)로 써 주세요.\n' +
    '- 학생 개인정보(이름·학번·성적)는 다루지 않습니다.');
  h += '<p class="note">대화는 <b>주차별로 하나씩</b> 여는 것이 좋습니다(예: 「5주차 실습 안내서」). 한 대화가 길어지면 앞 내용을 덜 정확하게 참고합니다. 확정된 결과물은 프로젝트 자료로 다시 올리거나(ChatGPT는 「프로젝트 소스에 추가」) 기억하라고 말해 두면 다음 주차 대화에서 이어집니다.</p>';

  /* 4 Claude */
  h += '<h2 class="sec" id="pj-claude">4. Claude: 두 가지 프로젝트</h2>';
  h += '<p>Claude에는 예전부터 있던 <b>클래식 프로젝트</b>와 2026년 하반기에 나온 <b>새 프로젝트(코디네이터·스레드 방식, 베타)</b>가 함께 있습니다. 「새 프로젝트」 창 아래쪽의 <b>프로젝트 코디네이터</b> 스위치를 켜면 새 방식, 끄면 클래식입니다.</p>';
  h += '<div class="nt-figs">' + fig('claude-new-project.jpg', 'Claude 「새 프로젝트」 창: 이름, 하려는 작업(목표), 컨텍스트(파일·폴더), 아래쪽 「프로젝트 코디네이터 (베타)」 스위치') + '<div>' +
    '<h3 id="pj-claude1" style="margin-top:6px">4-1. 클래식 프로젝트 (자료 보관·질문용)</h3>' +
    steps(['claude.ai 왼쪽 메뉴에서 <b>프로젝트</b> → 오른쪽 위 <b>새 프로젝트</b>를 누릅니다.',
      '이름을 쓰고, <b>프로젝트 코디네이터</b>가 보이면 <b>끕니다</b>. <b>프로젝트 생성</b>.',
      '프로젝트 화면 오른쪽 <b>+</b>로 강의계획서·슬라이드 등을 <b>프로젝트 지식</b>에 올립니다.',
      '<b>프로젝트 지침 설정</b>에 3절의 지침을 붙여 넣고 저장합니다.',
      '프로젝트 안에서 새 대화를 열어 질문합니다. 기존 대화는 대화 이름 옆 ··· → <b>프로젝트에 추가</b>로 옮깁니다.',
      '다른 과목과 기억을 섞지 않으려면 프로젝트 화면의 <b>메모리</b>에서 「계정 메모리 사용」을 끕니다.']) +
    '</div></div>';
  h += '<h3 id="pj-claude2">4-2. 새 프로젝트 (여러 작업을 맡겨 두는 방식)</h3>';
  h += '<p>한 학기 수업 준비처럼 <b>할 일이 계속 생기는 일</b>에 맞습니다. 대화창에 「3주차 슬라이드 고쳐 줘」, 「실습 안내서 5개 만들어 줘」, 「과목 소개 웹페이지 만들어 줘」를 한꺼번에 보내면 Claude가 작업마다 스레드를 만들어 동시에 진행하고, 끝난 결과를 파일로 남깁니다. 이 워크숍 사이트도 이 방식으로 만들었습니다.</p>';
  h += steps(['<b>프로젝트</b> → <b>새 프로젝트</b>. 이름, <b>어떤 작업을 하고 싶으신가요?</b>(예: 「○○○○ 2027-1 수업 자료를 강의계획서에 맞춰 준비」), <b>컨텍스트</b>에 강의계획서·슬라이드 파일이나 Google Drive 폴더를 넣습니다.',
    '<b>프로젝트 코디네이터</b>를 켠 채 <b>프로젝트 생성</b>. 웹(claude.ai), 데스크톱 앱, 휴대폰 앱에서 쓸 수 있습니다.',
    '오른쪽 위 톱니바퀴 → <b>프로젝트 설정 › 일반 › 프로젝트 지침</b>에 3절 지침을 넣습니다(최대 16,000자). 새로 시작하는 모든 스레드가 이 지침을 받습니다.',
    '대화창에 할 일을 보냅니다. 여러 개를 한 번에 보내도 됩니다. 「시작하기 전에 계획을 보여 줘」, 「한 번에 두 개씩만 진행해」처럼 진행 방식도 말로 정합니다.',
    '오른쪽 <b>개요</b> 창의 <b>스레드</b> 탭에서 진행 중·내 답을 기다림·완료를 확인하고, 만든 파일은 <b>컨텍스트</b> 탭에서 내려받습니다.',
    '정한 규칙(예: 「슬라이드는 학교 템플릿 색만 사용」)은 「기억해 줘」라고 말하면 <b>프로젝트 메모리</b>에 저장되어 다음 스레드부터 적용됩니다.']);
  h += '<div class="sg-cards">' +
    '<div class="cs-doc"><b>알아 둘 점</b><p>스레드 여러 개가 동시에 돌아 <b>사용량이 일반 대화보다 빨리 줄어듭니다</b>(특히 Pro). 프로젝트 설정 › 사용량에서 스레드별 사용량을 볼 수 있습니다.</p></div>' +
    '<div class="cs-con"><b>공유와 옮기기</b><p>새 프로젝트는 <b>다른 사람과 공유할 수 없습니다.</b> 동료와 같이 쓰려면 클래식 프로젝트(Team·Enterprise)나 ChatGPT 공유 프로젝트를 쓰세요. 자기가 만든 클래식 프로젝트는 프로젝트 화면에서 새 방식으로 업그레이드할 수 있고(공유·보관된 프로젝트 제외), 지침·파일·메모리가 새 프로젝트로 복사되며 원래 프로젝트는 보관됩니다.</p></div>' +
    '</div>';

  /* 5 Gemini */
  h += '<h2 class="sec" id="pj-gemini">5. Gemini: 노트북과 스킬</h2>';
  h += '<p>Gemini에는 「프로젝트」라는 이름의 메뉴가 없고, 같은 역할을 <b>노트북</b>이 합니다. 반복 지시문은 <b>스킬</b>(예전 이름 Gem)로 저장합니다.</p>';
  h += '<div class="nt-figs">' + fig('gemini-new-notebook.jpg', 'Gemini 왼쪽 패널 「노트북 → 새 노트북」: 이름을 쓰고 「아이디어 정리」 또는 「학습」을 고름 (화면은 영어 설정)') + fig('gemini-skills.jpg', 'Gemini 「맞춤설정 → 스킬」: 만들기 → Gemini와 함께 만들기·직접 만들기·업로드 (위 목록은 강사가 만든 예시)') + '</div>';
  h += '<h3 id="pj-gemini1">5-1. 노트북으로 교과목 정리하기</h3>';
  h += steps(['gemini.google.com 왼쪽 패널(사이드바 열기)의 <b>노트북</b> 아래 <b>새 노트북</b>을 누릅니다.',
    '이름(교과목명)을 쓰고 <b>아이디어 정리</b>를 고릅니다. 학생 복습용이면 <b>학습</b>을 고릅니다(목표를 정하면 진단 퀴즈·맞춤 수업을 만듦, 목표는 나중에 못 바꿈).',
    '<b>소스 추가</b>로 강의계획서·슬라이드 PDF, Google Drive 파일, 참고 웹 주소를 넣습니다.',
    '노트북 설정의 <b>요청 사항</b>에 3절 지침을 넣습니다.',
    '노트북 안에서 대화합니다. 웹 검색과 Gemini 도구도 함께 씁니다. 기존 채팅도 노트북으로 옮길 수 있습니다.',
    '같은 노트북이 <b>Gemini Notebook</b>(옛 NotebookLM)에도 나타나므로, 거기서 오디오·동영상 개요, 인포그래픽, 슬라이드를 만들 수 있습니다.']);
  h += '<p class="note">학교 Google 계정(Workspace for Education)에서도 2026. 9.부터 노트북을 씁니다. 관리자가 Gemini 앱과 Gemini Notebook을 모두 켜 두어야 하며, 소스 수 한도는 요금제와 계정 종류에 따라 다릅니다(개인 무료 50, AI Plus 100, AI Pro 300개 등, 최대 600개). 노트북 안에 다른 노트북을 소스로 넣을 수는 없습니다.</p>';
  h += '<h3 id="pj-gemini2">5-2. 스킬 (예전 Gem)</h3>';
  h += '<p>개인 Google 계정은 2026. 11. 17.에 Gem이 스킬로 바뀌었고 <b>2026. 12. 17.(오늘)부터 Gem 화면이 사라집니다</b>(자동으로 스킬로 다시 만들어짐). <b>학교 계정은 2027. 6.</b>에 전환되므로 그때까지는 Gem을 그대로 씁니다.</p>';
  h += steps(['gemini.google.com → <b>맞춤설정</b> → <b>스킬</b> 탭 → <b>만들기</b> → <b>직접 만들기</b>(또는 「Gemini와 함께 만들기」로 대화하며 만들기).',
    '이름, 설명(언제 쓰는지), 지시문을 씁니다. 지시문은 짧게, 예시를 하나 넣으면 좋습니다.',
    '채팅에서 <b>/</b>(곧 <b>@</b>로 바뀜)와 스킬 이름을 입력해 부릅니다. 관련 있으면 Gemini가 알아서 쓰기도 합니다.']);
  h += pc('스킬 예시: 주차 실습 안내서 만들기 (이름: 실습안내서-만들기)',
    '설명: 교수가 주차 번호와 실습 주제를 주면 학생용 실습 안내서를 만들 때 사용합니다.\n\n' +
    '지시문:\n' +
    '1. 주차, 실습 목표(1~2개), 준비물, 진행 순서(5단계 이내), 제출물, 평가 기준(3항목)을 이 순서로 씁니다.\n' +
    '2. 학생 수준은 전문대 2학년이며, 문장은 합니다체로 짧게 씁니다.\n' +
    '3. AI를 쓰는 단계에는 「AI 사용 가능 범위」를 한 줄로 밝힙니다.\n' +
    '4. 마지막에 교수가 확인할 점을 3개 적습니다.');
  h += '<p class="note">스킬은 Canvas, Deep Research, 동영상·음악 만들기와 함께 쓸 수 없습니다. 파일은 100MB까지이며 .zip·오디오·동영상·옛 Office 형식(.doc·.xls·.ppt)은 넣을 수 없습니다.</p>';

  /* 6 ChatGPT */
  h += '<h2 class="sec" id="pj-gpt">6. ChatGPT: 프로젝트</h2>';
  h += '<div class="nt-figs">' + fig('chatgpt-new-project.jpg', 'ChatGPT 「프로젝트 만들기」: 이름을 쓰고 아래 「기본 메모리 / 프로젝트 전용 메모리」를 고름') + '<div>' +
    steps(['웹에서 사이드바의 <b>프로젝트</b>에 마우스를 올리고 <b>+</b>(새 프로젝트)를 누릅니다. 휴대폰 앱은 <b>+</b>.',
      '이름을 쓰고 메모리를 고릅니다. 다른 과목·개인 대화와 섞이지 않게 하려면 <b>프로젝트 전용 메모리</b>를 고릅니다(나중에 바꿀 수 있음). <b>프로젝트 만들기</b>.',
      '프로젝트 화면에서 강의계획서·슬라이드 파일을 올립니다. Google Drive 파일·폴더 링크도 <b>소스 추가</b>로 넣을 수 있습니다.',
      '오른쪽 위 ••• → <b>프로젝트 설정</b> → <b>지침</b>에 3절 지침을 넣습니다. 프로젝트 지침이 평소 맞춤 지침보다 우선합니다.',
      '좋은 답은 답변 메뉴의 <b>프로젝트 소스에 추가</b>로 저장해 다음 대화에서 다시 씁니다.',
      '기존 대화는 사이드바에서 프로젝트로 끌어 넣거나 대화 메뉴 → <b>프로젝트로 이동</b>.']) +
    '</div></div>';
  h += '<h3 id="pj-gpt2">동료 교수·조교와 함께 쓰기 (공유 프로젝트)</h3>';
  h += '<p>프로젝트 화면의 <b>공유</b>를 눌러 이메일로 초대하거나 링크를 만듭니다. 권한은 <b>채팅</b>(대화·파일·지침을 보고 대화만 함)과 <b>편집</b>(지침·파일 수정, 다른 사람 초대)입니다. 공유 프로젝트는 자동으로 프로젝트 전용 메모리가 되어 각자의 개인 기억은 섞이지 않습니다. 같은 대화를 동시에 고치지는 못하고, 남의 대화를 이어 쓰려면 <b>분기</b>합니다.</p>';
  h += '<table class="t nt-vt"><tr><th>요금제</th><th>프로젝트당 파일</th><th>함께 쓰는 사람</th></tr>' +
    '<tr><td>Free</td><td>5개</td><td>5명</td></tr><tr><td>Go·Plus</td><td>25개</td><td>10명</td></tr><tr><td>Pro</td><td>40개</td><td>100명</td></tr><tr><td>Business·Enterprise·Edu</td><td>40개</td><td>100명 (워크스페이스 그룹·링크 초대)</td></tr></table>';
  h += '<p class="note">한 번에 올릴 수 있는 파일은 10개입니다. 맞춤 GPT로 시작한 대화는 프로젝트로 옮길 수 없지만, 프로젝트 대화 중간에 GPT를 부를 수는 있습니다. 학교가 ChatGPT Edu를 쓰면 기본 메모리여도 프로젝트 안 대화가 밖과 섞이지 않습니다.</p>';

  /* 7 */
  h += '<h2 class="sec" id="pj-pick">7. 상황별 추천</h2>';
  h += '<div class="sg-cards">' +
    '<div class="cs-doc"><b>A. 혼자 한 과목 자료를 모아 두고 묻는다</b><p>세 도구 어느 것이든 됩니다. 이미 쓰는 도구의 프로젝트(Claude 클래식, Gemini 노트북, ChatGPT 프로젝트)에 강의계획서와 지침부터 넣으세요.</p><small>무료 계정도 가능: Claude 5개, ChatGPT 파일 5개, Gemini 노트북 소스 50개.</small></div>' +
    '<div class="cs-app"><b>B. 동료 교수·조교와 같은 자료로 함께 준비한다</b><p><b>ChatGPT 공유 프로젝트</b>가 가장 쉽습니다(무료 포함 전 요금제). 학교가 Claude Team·Enterprise를 쓰면 Claude 클래식 프로젝트 공유도 됩니다.</p><small>Claude 새 프로젝트는 공유되지 않습니다.</small></div>' +
    '<div class="cs-con"><b>C. 슬라이드·실습 자료·웹페이지를 한꺼번에 맡긴다</b><p><b>Claude 새 프로젝트</b>에 할 일 목록을 보내고 끝난 것부터 검토합니다. 결과물이 파일로 남고, 정한 규칙이 다음 작업에 이어집니다.</p><small>유료 요금제, 사용량을 많이 씀. 처음에는 한두 개로 시험해 보세요.</small></div>' +
    '<div class="cs-rag"><b>D. 학생 예습·복습 자료를 만든다</b><p><b>Gemini 학습 노트북</b>이나 Gemini Notebook에 강의 자료를 넣고 퀴즈·플래시카드·오디오 개요를 만듭니다. 올린 자료만 근거로 써서 사실 오류가 적습니다.</p><small>학교 Google 계정이면 관리자 설정을 먼저 확인하세요.</small></div>' +
    '</div>';
  h += '<table class="t nt-vt"><tr><th style="width:30%">하고 싶은 일</th><th>Claude</th><th>Gemini</th><th>ChatGPT</th></tr>' +
    '<tr><td>같은 지시를 여러 과목에서 반복</td><td>스킬</td><td>스킬(옛 Gem)</td><td>맞춤 GPT</td></tr>' +
    '<tr><td>과목별 자료와 대화 묶기</td><td>프로젝트</td><td>노트북</td><td>프로젝트</td></tr>' +
    '<tr><td>과목끼리 기억이 섞이지 않게</td><td>프로젝트 메모리 › 계정 메모리 사용 끄기</td><td>과목마다 노트북 따로</td><td>프로젝트 전용 메모리</td></tr>' +
    '<tr><td>동료와 같은 자료로 함께 쓰기</td><td>클래식 프로젝트 공유(Team·Enterprise)</td><td>Gemini Notebook에서 공유</td><td>공유 프로젝트(전 요금제)</td></tr>' +
    '<tr><td>여러 작업을 나누어 동시에 맡기기</td><td>새 프로젝트(스레드)</td><td colspan="2">프로젝트 안에서는 대화 하나씩 진행</td></tr></table>';

  /* 8 */
  h += '<h2 class="sec" id="pj-care">8. 주의할 점</h2>';
  h += '<div class="callout">· <b>학생 개인정보</b>(이름·학번·성적·상담 내용)가 든 파일은 프로젝트에 올리지 않습니다. 공유 프로젝트에 올린 파일은 구성원 모두가 내려받을 수 있습니다.<br>' +
    '· <b>학습 활용 설정</b>: 개인 계정은 Claude 개인정보 설정의 모델 개선 항목(claude.ai/settings/privacy), ChatGPT 「모두를 위한 모델 개선」, Gemini 활동 기록 설정을 확인합니다. ChatGPT 공유 프로젝트는 소유자와 참여자 모두가 이 설정을 켰을 때만 학습에 쓰일 수 있습니다. 학교·기관 요금제(Team·Enterprise·Edu·Workspace)는 기본적으로 학습에 쓰지 않습니다.<br>' +
    '· <b>올린 파일은 사본</b>입니다. 강의계획서를 고치면 프로젝트의 파일도 새 판으로 바꿔 올려야 합니다(파일 이름에 날짜를 붙이면 헷갈리지 않습니다).<br>' +
    '· 프로젝트를 <b>삭제</b>하면 대화·파일·지침이 함께 지워지고 되돌릴 수 없습니다. 학기가 끝나면 필요한 결과물을 먼저 내려받아 두고, Claude는 삭제 대신 보관(Archive)을 쓸 수 있습니다.<br>' +
    '· 학교에 생성형 AI 사용 지침이나 지정 계정이 있으면 그 지침을 먼저 따릅니다.</div>';

  /* src */
  h += '<h2 class="sec" id="pj-src">확인한 출처 (2026. 12. 17. 열람)</h2><ul class="small">' + [
    ['Claude 프로젝트(코디네이터·스레드) 공식 문서 (code.claude.com)', 'https://code.claude.com/docs/en/claude-projects'],
    ['Claude 프로젝트란 (support.claude.com)', 'https://support.claude.com/en/articles/9517075-what-are-projects'],
    ['Claude 프로젝트 만들기·관리 (support.claude.com)', 'https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects'],
    ['Claude 메모리와 프로젝트 (support.claude.com)', 'https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context'],
    ['Gemini 앱의 노트북으로 프로젝트 정리하기 (support.google.com)', 'https://support.google.com/gemini/answer/16972047?hl=ko'],
    ['Gemini 노트북 출시 (Google 블로그, 2026. 4. 8.)', 'https://blog.google/innovation-and-ai/products/gemini-app/notebooks-gemini-notebooklm/'],
    ['학교·기관용 Gemini 노트북 (Google Workspace 업데이트, 2026. 9. 17.)', 'https://workspaceupdates.googleblog.com/2026/09/notebooks-in-gemini-dedicated-workspace-for-focused-organized-work-now-for-schools-and-organizations.html'],
    ['Gem에서 스킬로의 전환 (support.google.com)', 'https://support.google.com/gemini/answer/18560919?hl=ko'],
    ['ChatGPT 프로젝트 (help.openai.com)', 'https://help.openai.com/en/articles/10169521-projects-in-chatgpt'],
    ['ChatGPT 릴리스 노트: 스페이스 (help.openai.com)', 'https://help.openai.com/en/articles/6825453-chatgpt-release-notes']
  ].map(function (x) { return '<li><a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + '</a></li>'; }).join('') + '</ul>';
  h += '<p class="note">이 페이지의 PDF판: <a href="files/acc1216-ai-projects-guide.pdf" target="_blank" rel="noopener">AI 프로젝트 기능 비교·사용법 (PDF)</a></p>';

  window.PAGES = window.PAGES || {};
  window.PAGES.projects = {
    title: 'AI 프로젝트 기능 비교·사용법: Claude · Gemini · ChatGPT',
    lead: '한 교과목의 강의계획서·슬라이드·실습 자료를 AI 도구 한곳에 모아 두고 한 학기 동안 이어서 쓰는 방법입니다. Claude 프로젝트(클래식·새 방식), Gemini 노트북·스킬, ChatGPT 프로젝트를 2026. 12. 17. 공식 도움말 기준으로 비교하고 단계별 사용법과 지침 예시를 정리했습니다.',
    html: h
  };
})();
