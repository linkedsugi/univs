/* 3일차(12/18) 진행 노트 보완판 · 참고자료 페이지 */
(function () {
  var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var n = 0;
  var pc = function (t, p) { n++; var id = 'n3p' + n; return '<div class="pcard nt-pc"><div class="pcard-h"><b>📋 ' + e(t) + '</b><button class="btn tiny copy" data-copy="' + id + '">복사</button></div><pre id="' + id + '">' + e(p) + '</pre></div>'; };
  var flow = function (arr) { return '<div class="nt-flow3">' + arr.map(function (x, i) { return (i ? '<i>→</i>' : '') + '<div><span>' + (i + 1) + '</span><b>' + e(x[0]) + '</b><small>' + e(x[1]) + '</small></div>'; }).join('') + '</div>'; };
  var h = '';

  h += '<div class="nt-toc">' + [['n3-flow', '1. 3일차 한눈에 보기'], ['n3-docs', '2. 실습·과제 안내서와 평가'], ['n3-api', '3. API와 API 키'], ['n3-apiapp', '4. API로 만드는 앱 예시'], ['n3-desk', '5. 데스크톱에서 쓰려면'], ['n3-sum', '6. 앱 개발 총정리'], ['n3-back', '7. 저장·로그인·게시판 (백엔드)'], ['n3-course', '8. 과목 웹앱 만들기와 과제'], ['n3-move', '9. 계정 옮기기 (이사 가기)'], ['n3-check', '10. 3일차 마무리 점검'], ['n3-src', '확인한 출처']].map(function (x) { return '<a href="#' + x[0] + '">' + e(x[1]) + '</a>'; }).join('') + '</div>';
  h += '<div class="callout"><b>이 자료는</b> 3일차 수업을 진행하며 강사가 쓴 노트를 정리하고, 그대로 따라 할 수 있게 순서와 입력 문장(프롬프트)을 보탠 것입니다(2026. 12. 18.). 모델 이름은 이날 공식 문서로 확인했습니다. 1~3일차를 한 번에 보려면 <a href="#notesall">1~3일차 전체 노트</a>를 여세요.</div>';

  /* 1 */
  h += '<h2 class="sec" id="n3-flow">1. 3일차 한눈에 보기</h2>';
  h += '<p>3일차는 두 갈래로 진행합니다. <b>평가 쪽</b>에서는 실습 안내서·과제 안내서·평가 기준표·평가계획서를 마무리하고, <b>앱 쪽</b>에서는 외부 모델(API)과 저장·로그인(백엔드)을 붙여 강의계획서 기반 과목 웹앱을 완성합니다.</p>';
  h += flow([['안내서·평가', '실습·과제 안내서, 평가 기준표, 평가계획서'], ['API 이해', '좋은 모델을 빌려 쓰는 방법과 키'], ['API로 앱', '실시간 통역 자막, 음악 생성 예시'], ['백엔드', '저장·로그인·게시판, Supabase·Firebase'], ['과목 웹앱', '강의계획서 → 소개·시뮬레이션·질의응답·게시판']]);

  /* 2 */
  h += '<h2 class="sec" id="n3-docs">2. 실습·과제 안내서와 평가</h2>';
  h += '<table class="t"><tr><th>만들 것</th><th>담을 내용</th><th>더 보기</th></tr>' +
    '<tr><td>실습 안내서</td><td>학생이 한 장만 보고 따라 할 수 있게: 목표, 준비물, 단계, 제출물, AI 사용 범위</td><td><a href="#n2-guide">2일차 노트 7절</a></td></tr>' +
    '<tr><td>과제 안내서</td><td>과제 목적, 제출물 세 부분(AI 결과·검토 기록·최종본), AI 사용 범위 3단계 중 어디인지</td><td><a href="#assess">과제·평가 설계</a></td></tr>' +
    '<tr><td>평가 기준표</td><td>40·40·20 기준(전공 정확성·검토와 수정·AI 사용 표시), 확인 질문</td><td><a href="#assess">과제·평가 설계</a></td></tr>' +
    '<tr><td>평가계획서</td><td>주차별 평가 항목·비율, AI 주차의 평가 방법, 학과 공통 원칙과의 관계</td><td>작성판 3일차</td></tr></table>';
  h += pc('평가 기준표 초안', '첨부한 강의계획서의 [N주차] AI 활용 과제에 쓸 평가 기준표를 만들어 줘.\n기준은 전공 내용의 정확성 40, AI 결과를 원자료로 검토·수정한 과정 40, AI 사용 표시와 성찰 20이야.\n항목마다 상·중·하 수준 설명을 한 줄씩 쓰고, 채점할 때 물어볼 확인 질문 3개도 붙여 줘.');
  h += '<p class="note">평가가 늘어나는 부담은 <b>평가 앱</b>으로 줄일 수 있습니다. 기준표를 넣으면 제출물마다 기준별 초안 점수와 근거 문장을 내 주고, 최종 점수는 교수님이 정하는 앱입니다. 만드는 방법은 <a href="#courseapp">수업용 웹앱 만들기</a>와 같습니다.</p>';

  /* 3 */
  h += '<h2 class="sec" id="n3-api">3. API와 API 키</h2>';
  h += '<p>요즘 프로그램은 핵심 기능을 직접 만들지 않고, 밖에 이미 잘 만들어진 모델(언어·이미지·영상·음성 모델)을 빌려 씁니다. 그 모델을 밖에서 부를 수 있게 열어 둔 통로가 <b>API</b>입니다. 비싼 모델은 공짜가 아니므로 <b>API 키</b>를 받아 쓴 만큼 돈을 냅니다(종량제).</p>';
  h += '<table class="t"><tr><th>단계</th><th>하는 일</th></tr>' +
    '<tr><td>① 모델 찾기</td><td>하려는 일에 맞는 좋은 모델을 고릅니다 (예: 음성은 Gemini TTS·ElevenLabs, 음악은 Lyria).</td></tr>' +
    '<tr><td>② API 확인</td><td>그 모델이 API를 제공하는지 공식 문서에서 봅니다.</td></tr>' +
    '<tr><td>③ 키 받기</td><td>회사(서비스) 콘솔에서 API 키를 발급받고, 결제 수단과 사용 한도를 정합니다.</td></tr>' +
    '<tr><td>④ 앱에 연결</td><td>바이브 코딩 도구에 "[모델]을 써서 [앱]을 만들어 줘"라고 하고, 키는 화면에 붙이지 말고 서버 쪽 비밀값(환경 변수)으로 넣게 합니다.</td></tr></table>';
  h += '<div class="callout"><b>자주 묻는 질문</b><br><b>Q.</b> API 키는 회사별로 받나요, 모델별로 받나요? 앱을 만들 때마다 새로 받나요?<br><b>A.</b> 회사(서비스)별로 받습니다. 한 키로 그 회사의 여러 모델을 씁니다. 관리하기 쉽게 내 프로젝트(앱)마다 하나씩 따로 받아 두면, 어느 앱이 얼마를 썼는지 보이고 문제가 생긴 키만 끌 수 있습니다.</div>';
  h += '<p class="note">API 키는 비밀번호와 같습니다. 학생과 공유하거나 GitHub·화면 코드에 그대로 넣지 않습니다. 사용 한도(월 예산)를 꼭 걸어 둡니다. 비용 계산은 <a href="#nt-cost">1일차 노트 6절</a>을 보세요.</p>';

  /* 4 */
  h += '<h2 class="sec" id="n3-apiapp">4. API로 만드는 앱 예시</h2>';
  h += '<h3>실시간 강의 통역 자막 (Live Lecture Translate)</h3>';
  h += pc('실시간 통역 자막 앱', '교수가 앞에서 자기 언어로 강의하면, 학생 화면에는 학생이 고른 언어로 자막이 실시간으로 나오게 해 줘.\n수업이 끝나면 강의 내용을 학생이 고른 언어의 MP3 음성 파일로 만들어 저장하게 해 줘.\n음성은 gemini-3.8-flash-tts 모델을 써 줘. (또는 ElevenLabs Eleven v4 모델)');
  h += '<h3>음악 생성 앱</h3>';
  h += pc('음악 생성 앱', 'lyria-4 모델을 써서 분위기·장르·길이를 고르면 배경 음악을 만들어 주는 앱을 만들어 줘.');
  h += '<p class="note">확인(2026. 12. 18.): <b>Gemini 3.8 Flash TTS</b>(gemini-3.8-flash-tts)는 Gemini API 음성 모델, <b>Eleven v4</b>는 ElevenLabs가 2026. 9. 28. 내놓은 음성 모델, <b>Lyria 4</b>(lyria-4)는 2026. 12. 15. Gemini API와 AI Studio에 나온 음악 모델입니다. Lyria 4는 API에서 아직 연주곡 파일만 올릴 수 있습니다(노래 목소리 업로드는 추후).</p>';

  /* 5 */
  h += '<h2 class="sec" id="n3-desk">5. 내 앱을 데스크톱에서 쓰려면?</h2>';
  h += '<table class="t"><tr><th>방법</th><th>특징</th></tr><tr><td>데스크톱에 설치하는 앱</td><td>기기마다 설치·업데이트가 필요합니다.</td></tr><tr><td>웹앱(브라우저)</td><td>설치 없이 주소(URL)만 있으면 어디서든 씁니다.</td></tr></table>';
  h += '<div class="callout"><b>결론: 데이터도, 앱도, 코드도 클라우드에</b><br>데이터는 Google Drive 같은 클라우드에, 앱은 Vercel 같은 곳에 배포한 웹앱으로, 코드는 GitHub에 둡니다. 그러면 어느 컴퓨터에서든 같은 앱과 자료를 씁니다.</div>';

  /* 6 */
  h += '<h2 class="sec" id="n3-sum">6. 앱 개발 총정리</h2>';
  h += flow([['기획', '개발자에게 부탁하듯 "이런 거 만들 수 있어?"'], ['개발', 'Google AI Studio · Claude Code · Codex'], ['배포', '다른 사람도 쓰게 주소 만들기'], ['좋은 모델', 'API 키로 외부 모델 연결'], ['백엔드', '저장·로그인·게시판']]);
  h += '<p>말로 설명하는 것이 익숙하지 않으면, Google AI Studio의 <b>음성 입력</b>으로 하고 싶은 것을 말하듯 설명해 보세요. 기획은 "이런 앱이 있어? 이런 걸 만들 수 있어?"처럼 묻는 데서 시작하면 됩니다.</p>';

  /* 7 */
  h += '<h2 class="sec" id="n3-back">7. 저장·로그인·게시판 붙이기 (백엔드)</h2>';
  h += '<table class="t"><tr><th>도구</th><th>백엔드 붙이는 법</th></tr>' +
    '<tr><td>Google AI Studio</td><td>Firebase가 자동으로 연결됩니다(Enable Firebase). Google 로그인도 함께 됩니다.</td></tr>' +
    '<tr><td>Codex</td><td>"Supabase를 연결해 줘"라고 요청합니다.</td></tr>' +
    '<tr><td>Claude Code</td><td>"Supabase를 연결해 줘"라고 요청합니다.</td></tr>' +
    '<tr><td>Railway</td><td>배포와 서버를 한곳에서 해결하는 다른 방법입니다.</td></tr></table>';
  h += '<p><b>Supabase 연결 순서:</b> ① Supabase에 Google 계정으로 가입 → ② Codex나 Claude Code에서 Supabase 플러그인을 찾아 연결 → ③ "게시판·로그인을 Supabase로 만들어 줘"라고 요청. Google 로그인은 Google Cloud에서 로그인 설정(OAuth)을 한 번 해야 하며, 도구가 단계를 안내해 줍니다.</p>';
  h += '<p class="note">개발자들은 코드를 어디에 둘까요? <b>GitHub</b>입니다. 저장소에 코드를 두면 기록이 남고, Vercel 같은 배포 서비스가 저장소를 읽어 자동으로 다시 배포합니다.</p>';

  /* 8 */
  h += '<h2 class="sec" id="n3-course">8. 강의계획서로 과목 웹앱 만들기와 과제</h2>';
  h += pc('과목 웹앱 (강의계획서 첨부)', '첨부한 강의계획서를 바탕으로 이 과목의 소개 웹앱을 만들려고 해.\n한/영 메뉴 전환, 간단한 시뮬레이션, 간단한 질의응답, 교수가 자료를 올리는 게시판을 넣어 줘.\nVercel과 Supabase를 써 줘.');
  h += pc('과제: Google 로그인 추가', 'Google 계정으로 가입하고 로그인하는 기능을 추가해 줘.\n관리자는 나야. ([내 Google 계정 이메일])');
  h += '<p class="note">더 짧은 단계별 프롬프트와 시뮬레이션·AI 피드백 예시는 <a href="#courseapp">강의계획서로 수업용 웹앱 만들기</a>, 웹페이지 3단계는 <a href="#sylweb">과목 웹페이지 프롬프트</a>에 있습니다. 로그인을 붙인 뒤에는 "다른 사람이 내 데이터를 볼 수 없는지 보안 규칙을 점검해 줘"를 꼭 한 번 더 요청하세요.</p>';

  /* 9 */
  h += '<h2 class="sec" id="n3-move">9. 계정 옮기기 (이사 가기)</h2>';
  h += '<p>지금 쓰는 AI 계정을 그만 쓰고 다른 계정(예: 학교 계정)으로 옮길 때, AI에게 이사 준비를 맡길 수 있습니다.</p>';
  h += pc('계정 이사 준비', '이 계정은 그만 쓰고 다른 계정으로 옮길 거야.\n이 계정에 있던 프로젝트·지침·자주 쓰던 내용을 정리해서 옮길 수 있게 해 줘.\n옮긴 계정에서 처음에 뭐라고 말하면 되는지도 알려 줘.\n정리한 내용은 Google Drive에 저장하고, 그 링크와 옮겨 가서 넣을 프롬프트를 내 메일로 보내 줘.');
  h += '<p class="note">Drive 저장·메일 보내기는 그 도구에 Google Drive·Gmail 연결(커넥터)이 되어 있어야 합니다. 연결이 없으면 정리한 내용을 파일로 받아 직접 옮기면 됩니다.</p>';

  /* 10 */
  h += '<h2 class="sec" id="n3-check">10. 3일차 마무리 점검</h2><ul class="nt-chk">' +
    ['실습 안내서·과제 안내서에 AI 사용 범위가 적혀 있다', '평가 기준표(40·40·20)와 평가계획서를 마쳤다', 'API 키는 서버 쪽 비밀값으로 넣고 사용 한도를 걸었다', '과목 웹앱 주소가 열리고, 다른 사람이 써 볼 수 있다', '(과제) Google 로그인을 붙이고 보안 규칙을 점검했다', 'MD 구성안·강의계획서·평가계획서를 작성판에서 PDF로 받아 두었다'].map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';

  h += '<h2 class="sec" id="n3-src">확인한 출처 (2026. 12. 18.)</h2><ul class="nt-src">' +
    [['https://ai.google.dev/gemini-api/docs/models/gemini-3.8-flash-tts', 'Gemini API · Gemini 3.8 Flash TTS'], ['https://elevenlabs.io/docs/changelog/2026/9/28', 'ElevenLabs · Eleven v4 (2026. 9. 28.)'], ['https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/', 'Google · Lyria 4 (2026. 12. 15.)']].map(function (x) { return '<li><a href="' + x[0] + '" target="_blank" rel="noopener">' + e(x[1]) + '</a></li>'; }).join('') + '</ul>';

  window.PAGES.notes3 = {
    title: '3일차 참고 노트 · 평가 마무리와 API·백엔드로 앱 완성하기',
    lead: '12/18 수업 중 강사 노트를 바탕으로 실습·과제 안내서와 평가, API와 API 키, API로 만드는 앱, 저장·로그인(백엔드), 과목 웹앱과 과제, 계정 옮기기를 정리했습니다.',
    html: h
  };
})();
