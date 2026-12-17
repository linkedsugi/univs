/* 강의계획서 기반 수업 슬라이드 제작 가이드 · 참고자료 페이지 (2026-12-17) */
(function () {
  var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var n = 0;
  var pc = function (t, p) { n++; var id = 'sgp' + n; return '<div class="pcard nt-pc"><div class="pcard-h"><b>📋 ' + e(t) + '</b><button class="btn tiny copy" data-copy="' + id + '">복사</button></div><pre id="' + id + '">' + e(p) + '</pre></div>'; };
  var fig = function (src, cap) { return '<figure class="nt-fig"><img src="assets/slides/' + src + '" alt="' + e(cap) + '" loading="lazy"><figcaption>' + e(cap) + '</figcaption></figure>'; };
  var h = '';

  h += '<div class="nt-toc">' + [['sg-quick', '★ 권장 순서(프롬프트 7개)'], ['sg-flow', '1. 작업 흐름'], ['sg-prep', '2. 준비할 자료'], ['sg-tools', '3. 도구별 기능'], ['sg-pick', '4. 상황별 추천 경로'], ['sg-s1', '5. 단계별 프롬프트'], ['sg-make', '6. 도구별 만들기 프롬프트'], ['sg-skill', '7. 반복 규칙 저장'], ['sg-check', '8. 점검표'], ['sg-visual', '9. 시각적인 슬라이드·스킬'], ['sg-anim', '10. 개념 애니메이션'], ['sg-src', '확인한 출처']].map(function (x) { return '<a href="#' + x[0] + '">' + e(x[1]) + '</a>'; }).join('') + '</div>';
  h += '<div class="callout"><b>이 자료는</b> 교수님이 <b>기존 강의 슬라이드</b>와 이번 워크숍에서 고친 <b>강의계획서</b>를 바탕으로 주차별 수업 슬라이드를 다시 만들 때 쓰는 안내입니다. Claude·Gemini·ChatGPT의 슬라이드 기능은 각 회사 공식 안내와 실제 화면으로 확인했습니다(2026. 12. 17. 기준). 기능과 제공 요금제는 자주 바뀌므로 쓰기 전에 다시 확인하세요.</div>';

  /* 0. 권장 순서 */
  h += '<h2 class="sec" id="sg-quick">권장 순서: 프로젝트에서 프롬프트 7개를 차례로</h2>';
  h += '<p>가장 간단한 방법입니다. <b>AI 융합 강의계획서(PDF)</b>와 <b>기존 강의 슬라이드</b>를 한 프로젝트에 넣고, 아래 프롬프트를 <b>하나씩 차례로</b> 입력합니다. 앞 프롬프트의 작업이 끝나고 결과를 확인한 뒤에 다음 프롬프트를 넣으세요. 한 주차를 이렇게 만든 뒤 방법을 스킬로 저장하면, 다음 주차부터는 한 줄로 요청할 수 있습니다.</p>';
  h += '<div class="nt-flow3">' +
    '<div><span>0</span><b>프로젝트 만들기</b><small>기존 슬라이드 폴더 지정, 강의계획서 첨부</small></div><i>→</i>' +
    '<div><span>1</span><b>파악</b><small>강의계획서·기존 슬라이드 읽기</small></div><i>→</i>' +
    '<div><span>2</span><b>최신 조사·계획</b><small>오늘 날짜 기준 자료, 제작 계획</small></div><i>→</i>' +
    '<div><span>3</span><b>N주차 작성</b><small>최신 정보는 화면 캡처까지</small></div></div>' +
    '<div class="nt-flow3">' +
    '<div><span>4</span><b>한국어 표현 검토</b><small>교수님이 수업에서 말하는 문장으로</small></div><i>→</i>' +
    '<div><span>5</span><b>학생 참고자료 PDF</b><small>교안과 따로</small></div><i>→</i>' +
    '<div><span>6</span><b>스킬로 저장</b><small>지금 한 방법을 저장</small></div><i>→</i>' +
    '<div><span>7</span><b>다음 주차</b><small>스킬로 한 줄 요청</small></div></div>';
  h += '<table class="t nt-vt"><tr><th style="width:18%">0. 프로젝트 만들기</th><th>도구별 방법</th></tr>' +
    '<tr><td>Claude</td><td>데스크톱 앱에서 프로젝트를 만들고 <b>기존 강의 슬라이드가 모두 들어 있는 폴더</b>를 지정합니다. 강의계획서 PDF는 대화에 첨부합니다. 화면 캡처는 Claude in Chrome(브라우저 확장)을 연결하면 할 수 있습니다.</td></tr>' +
    '<tr><td>ChatGPT</td><td>프로젝트를 만들고 기존 슬라이드와 강의계획서를 프로젝트 파일로 올립니다.</td></tr>' +
    '<tr><td>Gemini</td><td>Google Drive 폴더에 자료를 모으고 대화에서 「Drive에서 추가」로 넣거나, 노트북에 소스로 올립니다.</td></tr></table>';
  h += pc('1. 파악', '[교과목명] 과목을 인공지능을 융합한 과목으로 새로 만들고 있습니다. 첨부한 AI 융합 강의계획서와, 프로젝트 폴더에 있는 기존 강의 슬라이드를 먼저 모두 읽고 파악해 주세요.\n\n정리해 줄 것\n1. 강의계획서: 주차별 학습 목표, AI 활용 활동, 과제·평가\n2. 기존 슬라이드: 파일별 주차·주제·쪽수, 계속 쓸 만한 내용과 그림\n3. 강의계획서와 기존 슬라이드가 맞지 않는 곳\n\n아직 아무것도 만들지 마세요.');
  h += pc('2. 최신 조사와 제작 계획', '파악한 내용을 기준으로, 오늘([2026. 12. 17.]) 기준 최신 정보와 자료를 조사해 주세요. 주차별로 수업 내용에 어떻게 반영할지 충분히 검토한 뒤 슬라이드 제작 계획을 세워 주세요.\n\n계획에 넣을 것\n- 주차별로 바꿀 내용과 그대로 쓸 기존 슬라이드\n- 새로 넣을 최신 정보·사례 (출처 링크와 날짜)\n- 화면 캡처가 필요한 곳 (어느 웹 화면을)\n- 주차별 예상 쪽수\n- 디자인 기준 (기존 슬라이드의 색·글꼴·배치를 따름)');
  h += pc('3. N주차 작성 (최신 정보는 화면 캡처까지)', '이 계획을 반영해 신규 교재 슬라이드를 작성하겠습니다. 먼저 [N]주차만 작성해 주세요.\n- 최신 정보는 해당 웹 화면을 직접 캡처해 슬라이드에 넣고, 쪽 아래에 출처와 확인 날짜를 적어 주세요.\n- 기존 슬라이드의 디자인을 따르고, 쪽마다 발표자 노트를 넣어 주세요.\n- PowerPoint(.pptx) 파일로 저장해 주세요.');
  h += pc('4. 한국어 표현 검토', '작성한 [N]주차 슬라이드가 한국 대학에서 교수님이 수업 시간에 직접 진행한다는 전제에 맞는 한국어 표현인지 검토해 주세요.\n- 번역투, 어색한 외래어·영어 직역, 홍보 문구 같은 표현\n- 교수님이 학생 앞에서 말하기 어색한 문장, 학생에게 맞지 않는 말투\n- 슬라이드 글과 발표자 노트 모두\n쪽 번호, 지금 문장, 고친 문장을 표로 보여 주고, 제가 확인하면 반영해 주세요.');
  h += pc('5. 학생 참고자료 PDF', '이 교안과 별도로, 학생들이 수업 전후에 읽을 [N]주차 학생 참고자료를 PDF로 만들어 주세요.\n- 이번 주 학습 목표\n- 핵심 개념 정리 (슬라이드보다 자세히, 쉬운 말로)\n- 최신 자료 링크와 한 줄 설명\n- 스스로 확인하는 질문 3~5개\n- 과제 안내 (제출물, 기한, AI 사용 범위)\n교수용 발표자 노트 내용은 넣지 마세요.');
  h += pc('6. 스킬로 저장', '지금까지 진행한 방법을 스킬로 저장해 주세요.\n순서: 강의계획서·기존 슬라이드 파악 → 오늘 날짜 기준 최신 조사와 계획 → 주차 슬라이드 작성(최신 정보는 화면 캡처, 출처·날짜 표기) → 한국어 표현 검토 → 학생 참고자료 PDF\n- 교과목명과 주차만 바꾸면 다음 주차도 같은 순서와 기준으로 작성되게 해 주세요.\n- 디자인 기준과 표현 검토 기준도 스킬 안에 넣어 주세요.');
  h += pc('7. 다음 주차부터', '[스킬 이름] 스킬로 [N]주차를 작성해 주세요.');
  h += '<p class="note">스킬 저장: Claude는 만든 스킬을 저장 카드나 플러그인(사용자 지정 → 스킬)에서 저장합니다. ChatGPT는 프로젝트 지침에, Gemini는 사용자 지정 → 스킬에 같은 내용을 넣습니다(<a href="#sg-skill">7절</a> 참고). 주차마다 쪽별 설계를 더 꼼꼼히 하고 싶으면 아래 1~6절의 단계별 방법을 함께 쓰세요.</p>';

  /* 1 */
  h += '<h2 class="sec" id="sg-flow">1. 작업 흐름: 한 번에 만들지 않고 6단계로</h2>';
  h += '<p>AI에게 「슬라이드 만들어 줘」라고 바로 요청하면 강의계획서와 맞지 않는 일반적인 내용이 나옵니다. <b>무엇을 바꿀지 먼저 정하고, 디자인 기준을 정한 뒤, 쪽별 설계표를 고친 다음에</b> 만들게 하면 고칠 일이 크게 줄어듭니다.</p>';
  h += '<div class="nt-flow3">' +
    '<div><span>1</span><b>자료 준비</b><small>새 강의계획서, 기존 슬라이드(PPTX), 학교 템플릿</small></div><i>→</i>' +
    '<div><span>2</span><b>비교표</b><small>주차별로 유지·수정·새로 만들기·빼기</small></div><i>→</i>' +
    '<div><span>3</span><b>디자인 기준</b><small>색·글꼴·쪽 유형을 한 번 정해 둠</small></div></div>' +
    '<div class="nt-flow3">' +
    '<div><span>4</span><b>쪽별 설계표</b><small>주차 하나씩, 사람이 먼저 고침</small></div><i>→</i>' +
    '<div><span>5</span><b>도구로 만들기</b><small>Claude·Gemini·ChatGPT 중 상황에 맞게</small></div><i>→</i>' +
    '<div><span>6</span><b>점검·내보내기</b><small>강의계획서 대조, 저작권, PPTX 보관</small></div></div>';
  h += '<p class="note">한 번에 15주를 만들지 말고 <b>한 주차(10~20쪽)씩</b> 만드세요. 한 주차가 마음에 들면 그 주차를 「견본」으로 삼아 다음 주차를 요청합니다.</p>';

  /* 2 */
  h += '<h2 class="sec" id="sg-prep">2. 준비할 자료</h2>';
  h += '<table class="t nt-vt"><tr><th>자료</th><th>형식</th><th>쓰는 곳</th></tr>' +
    '<tr><td><b>새 강의계획서</b></td><td>Word·PDF·한글을 PDF로 저장</td><td>주차별 목표, AI 주차, PBL 과제, 평가 방법을 슬라이드에 반영하는 기준</td></tr>' +
    '<tr><td><b>기존 강의 슬라이드</b></td><td>가능하면 <b>PPTX 원본</b> (PDF도 가능)</td><td>살릴 내용·그림, 교수님의 설명 순서, 디자인(색·글꼴·배치)</td></tr>' +
    '<tr><td><b>학교·학과 템플릿</b> (있으면)</td><td>PPTX·POTX</td><td>PowerPoint 추가 기능에서 슬라이드 마스터를 그대로 쓰게 함</td></tr>' +
    '<tr><td><b>보충 자료</b></td><td>교재 해당 쪽 요약, 최신 통계·법령 링크, 직접 만든 그림</td><td>새로 넣는 내용의 근거</td></tr></table>';
  h += '<div class="callout"><b>올리기 전에 확인할 것</b><br>· 학생 이름·학번·성적·상담 내용이 들어간 쪽은 지우고 올립니다.<br>· 출판사 교재를 통째로 스캔해 올리지 말고, 필요한 쪽의 요약이나 교수님이 쓴 정리만 올립니다.<br>· 학교가 정한 생성형 AI 사용 지침(기관 계정, 업로드 금지 자료)이 있으면 그 지침이 먼저입니다.</div>';

  /* 3 */
  h += '<h2 class="sec" id="sg-tools">3. 도구별 슬라이드 기능 (2026. 12. 확인)</h2>';
  h += '<p>세 회사 모두 「채팅 옆 화면에서 슬라이드를 만들고 바로 고치는 기능」과 「PowerPoint 안에서 쓰는 추가 기능」을 갖추었습니다. 차이는 <b>기존 디자인을 얼마나 그대로 살리는지</b>와 <b>어떤 형식으로 내보내는지</b>에 있습니다.</p>';
  h += '<div style="overflow-x:auto"><table class="t nt-vt"><tr><th style="width:14%">도구</th><th style="width:27%">무엇을 하나</th><th style="width:27%">기존 슬라이드·디자인 활용</th><th style="width:14%">내보내기</th><th style="width:18%">요금제 (공식 안내)</th></tr>' +
    '<tr><td><b>Claude 슬라이드</b><br><small>채팅에서 요청 또는 내 라이브러리 → 슬라이드</small></td><td>채팅 옆에 슬라이드를 만들고, 화면에서 직접 고치거나 댓글·채팅으로 수정을 요청합니다. 바로 발표할 수 있습니다.</td><td>「파일로 시작하기」로 메모·문서·PDF·스프레드시트를 넣고, 「디자인 시스템 선택」으로 저장해 둔 디자인을 적용합니다.</td><td>PDF, PowerPoint, PNG, Google Slides로 보내기</td><td>유료 요금제부터 베타로 제공(2026. 9. 발표)</td></tr>' +
    '<tr><td><b>Claude 디자인 시스템</b><br><small>Design → 디자인 시스템</small></td><td>색·글꼴·로고·쪽 구성을 한 번 정의해 두고 슬라이드·디자인을 만들 때마다 같은 기준을 적용합니다. 만든 결과를 기준과 대조해 고친 뒤 보여 줍니다.</td><td>브랜드 파일(로고·글꼴·가이드라인) 업로드, 연결된 도구(커넥터), GitHub 저장소로 만듭니다. 기존 슬라이드를 넣고 기준을 뽑아 달라고 해도 됩니다.</td><td>슬라이드에서 골라 씀</td><td>Pro·Max·Team 기본 켜짐, Enterprise는 관리자가 켬</td></tr>' +
    '<tr><td><b>Claude for PowerPoint</b><br><small>PowerPoint 추가 기능</small></td><td>열려 있는 PPTX 안에서 쪽을 추가·수정하고, 글머리표를 도식이나 편집 가능한 차트로 바꿉니다. 바꾸기 전에 확인을 받습니다.</td><td><b>슬라이드 마스터·레이아웃·글꼴·색을 읽어 그대로 씁니다.</b> 학교 템플릿을 살릴 때 가장 확실합니다.</td><td>PPTX 그 자체</td><td>Pro·Max·Team·Enterprise. PowerPoint 웹, Windows(Microsoft 365), Mac 16.46 이상. 2016·2019 영구판 불가</td></tr>' +
    '<tr><td><b>Gemini Canvas</b><br><small>+ → 도구 더보기 → Canvas</small></td><td>주제나 첨부 파일로 테마와 이미지가 들어간 발표 자료를 만듭니다.</td><td>파일을 첨부해 내용으로 씁니다. 기존 디자인을 그대로 옮기는 기능은 안내되어 있지 않습니다.</td><td>Google Slides로 내보내기, PDF</td><td>Google AI Pro·Ultra, Workspace 대부분 요금제</td></tr>' +
    '<tr><td><b>Google Slides의 Gemini</b><br><small>Slides 오른쪽 Gemini 패널</small></td><td>여러 쪽 발표를 편집 가능한 슬라이드로 만들고(2026. 6.), 발표 전체를 한 번에 고칩니다(2026. 10.). 개요를 먼저 보여 주고 승인 후 만듭니다.</td><td>Drive 파일을 참고 자료로 넣고, <b>기존 발표를 스타일 참고로</b> 지정해 같은 모양으로 만듭니다.</td><td>Google Slides (PPTX 내려받기 가능)</td><td>Business Standard 이상, Google AI Pro·Ultra. <b>출시 때 영어만 지원</b>이므로 한국어 결과는 직접 확인</td></tr>' +
    '<tr><td><b>Gemini 노트북 (NotebookLM)</b><br><small>스튜디오 → 슬라이드</small></td><td>올린 자료만 근거로 슬라이드를 만들고, 쪽마다 고칠 점을 적어 다시 만들게 합니다.</td><td>강의계획서·교재 요약을 소스로 넣어 근거가 분명한 요약 슬라이드를 만듭니다.</td><td>PDF, PPTX</td><td>개인 Google 계정·Workspace (쪽별 수정은 만 18세 이상)</td></tr>' +
    '<tr><td><b>ChatGPT 슬라이드</b><br><small>스페이스 → 생성 → 슬라이드</small></td><td>대화에서 요청하거나 스페이스에서 만듭니다. 요소를 골라 「수정 요청」하고, 여러 사람이 동시에 고치고 댓글을 답니다.</td><td>템플릿에서 시작하거나 <b>예시 덱을 주어 스타일·배치를 따르게</b> 합니다.</td><td>웹에서 PPTX, PDF, Google Slides</td><td>Pro·Business·Enterprise (순차 제공)</td></tr>' +
    '<tr><td><b>ChatGPT for PowerPoint</b><br><small>PowerPoint 추가 기능, 베타</small></td><td>자료로 초안을 만들고 기존 덱에 쪽을 추가·수정하며, 발표 흐름에 대해 답합니다.</td><td>기존 템플릿 안에서 작업하도록 설계되었지만 스타일이 다를 수 있다고 안내합니다.</td><td>PPTX 그 자체</td><td>Free·Go·Plus·Pro·Business·Enterprise·Edu (무료는 사용량 제한)</td></tr>' +
    '</table></div>';
  h += '<div class="nt-figs">' + fig('claude-slides-start.jpg', 'Claude 슬라이드 시작 화면: 「파일로 시작하기」와 「디자인 시스템 선택」') + fig('claude-slides-export.jpg', 'Claude 슬라이드 내보내기: PDF·PowerPoint·PNG, Google Slides로 보내기') + '</div>';
  h += '<div class="nt-figs">' + fig('claude-design-system.jpg', 'Claude 디자인 시스템 만들기: GitHub, 커넥터, 브랜드 파일 업로드') + fig('claude-slides-ds.jpg', '저장해 둔 디자인 시스템을 슬라이드에 적용 (예: 강사가 만든 목록)') + '</div>';
  h += '<div class="nt-figs">' + fig('gemini-canvas.jpg', 'Gemini: + → 도구 더보기 → Canvas를 고른 뒤 「프레젠테이션 만들어 줘」') + fig('chatgpt-space.jpg', 'ChatGPT: 스페이스 → 생성 → 슬라이드 (템플릿으로 시작도 가능)') + '</div>';
  h += '<p class="note">화면은 2026. 12. 17. 강사 계정(Claude Ultra, ChatGPT Pro, Google AI Pro)에서 찍었습니다. 요금제나 학교 계정에 따라 메뉴 이름과 위치가 다를 수 있습니다.</p>';

  /* 4 */
  h += '<h2 class="sec" id="sg-pick">4. 상황별 추천 경로</h2>';
  h += '<div class="sg-cards">' +
    '<div class="cs-doc"><b>A. 학교 템플릿과 기존 PPTX를 그대로 살리며 고친다</b><p>기존 PPTX를 PowerPoint에서 열고 <b>Claude for PowerPoint</b>(또는 ChatGPT for PowerPoint)로 주차별 쪽을 고치고 추가합니다.</p><small>디자인이 깨지지 않고 결과가 바로 PPTX입니다. 한 학기 강의가 이미 있고 내용만 바꿀 때 가장 빠릅니다.</small></div>' +
    '<div class="cs-app"><b>B. 디자인을 새로 정리해 한 학기 분량을 통일한다</b><p>기존 슬라이드로 <b>Claude 디자인 시스템</b>을 만든 뒤, 주차마다 <b>Claude 슬라이드</b>에서 그 디자인 시스템을 골라 만듭니다.</p><small>PowerPoint·Google Slides로 내보내 학교 PC에서 고칩니다. ChatGPT 슬라이드에 예시 덱을 주는 방법도 같은 목적입니다.</small></div>' +
    '<div class="cs-con"><b>C. 학교 Google 계정으로 수업한다</b><p><b>Gemini Canvas</b>로 초안을 만들어 Google Slides로 내보내거나, Slides 안 Gemini에 기존 발표를 스타일 참고로 지정합니다.</p><small>Slides 안 Gemini는 출시 때 영어만 지원했습니다. 한국어 결과가 어색하면 Canvas 경로를 쓰세요.</small></div>' +
    '<div class="cs-rag"><b>D. 자료 근거가 분명한 복습·요약 슬라이드</b><p><b>Gemini 노트북</b>에 강의계획서와 교재 요약을 넣고 스튜디오에서 슬라이드를 만듭니다.</p><small>근거가 올린 자료로 한정되어 사실 오류가 적습니다. 학생 예습·복습 자료에 알맞습니다.</small></div>' +
    '</div>';

  /* 5 */
  h += '<h2 class="sec" id="sg-s1">5. 단계별 프롬프트 (어느 도구에서나 씀)</h2>';
  h += '<p>위 <a href="#sg-quick">권장 순서</a>보다 주차를 더 꼼꼼히 설계하고 싶을 때 쓰는 단계별 프롬프트입니다. [ ] 안을 바꿔 쓰세요. 새 강의계획서와 기존 슬라이드를 <b>함께 첨부</b>한 대화에서 아래 순서대로 이어 씁니다.</p>';
  h += '<h3>단계 2 · 비교표 만들기</h3>';
  h += pc('강의계획서와 기존 슬라이드 비교', '첨부한 두 파일을 비교해 주세요.\n- 파일 1: 새 강의계획서 ([교과목명], [학기])\n- 파일 2: 기존 강의 슬라이드\n\n강의계획서의 주차별로 아래 표를 만들어 주세요.\n표 열: 주차 | 강의계획서의 학습 목표 | 기존 슬라이드에서 해당하는 쪽 번호 | 판단(유지 / 수정 / 새로 만들기 / 빼기) | 이유 | 새로 필요한 내용\n\n규칙\n- AI 활용 주차와 PBL 과제 안내가 들어간 주차는 따로 표시해 주세요.\n- 기존 슬라이드에만 있고 강의계획서에 없는 내용은 「빼기 후보」로 모아 주세요.\n- 아직 슬라이드는 만들지 마세요.');
  h += '<h3>단계 3 · 디자인 기준 정하기</h3>';
  h += pc('기존 슬라이드에서 디자인 기준 뽑기', '첨부한 기존 슬라이드의 디자인을 분석해 「디자인 기준 카드」를 만들어 주세요. 이 기준으로 앞으로 모든 주차 슬라이드를 만듭니다.\n\n포함할 항목\n1. 색: 배경색, 제목색, 강조색 2개 (색상 코드)\n2. 글꼴과 크기: 제목, 본문, 출처·주석 (본문은 18pt 이상)\n3. 쪽 유형 6가지와 각 배치: 표지, 주차 목표, 개념 설명, 도식·표, 활동·실습 안내, 정리·과제\n4. 반복 요소: 쪽 번호, 주차 표시, 출처 위치, 로고\n5. 하지 말 것: 한 쪽에 글머리표 6줄 이상, 장식용 그림, 작은 글씨 표\n\n기존 슬라이드에서 일관되지 않은 부분이 있으면 어느 쪽을 기준으로 할지 제안해 주세요.');
  h += '<p class="note">이 카드를 도구에 등록하는 방법: Claude는 <b>디자인 시스템 → 브랜드 파일 업로드</b>에 카드와 기존 PPTX를 함께 올립니다. ChatGPT 슬라이드는 <b>예시 덱</b>으로 기존 PPTX를 줍니다. Google Slides의 Gemini는 기존 발표를 <b>스타일 참고</b>로 지정합니다. PowerPoint 추가 기능은 학교 템플릿 파일에서 시작하면 됩니다.</p>';
  h += '<h3>단계 4 · 주차별 쪽 설계표</h3>';
  h += pc('한 주차 쪽별 설계표', '[N]주차 슬라이드의 쪽별 설계표를 만들어 주세요. 비교표와 디자인 기준 카드를 따릅니다.\n\n- 분량: [15]쪽 내외, 수업 시간 [150]분\n- 수업 흐름: 도입(지난 주 연결·이번 주 목표) → 개념 → 사례 → 활동·실습 → 정리·과제 안내\n- 표 열: 쪽 | 쪽 유형 | 제목(한 문장으로 된 주장) | 들어갈 내용(3줄 이내) | 시각 요소(도식·표·사진의 구성) | 발표자 노트 요지 | 근거(강의계획서·기존 슬라이드 쪽·자료)\n\n규칙\n- 기존 슬라이드에서 「유지」한 쪽은 쪽 번호를 적고 내용을 살려 주세요.\n- 강의계획서에 없는 수치·사례는 넣지 말고, 필요하면 「확인 필요」라고 표시해 주세요.\n- AI 활용 활동이 있으면 학생이 쓸 도구, 허용 범위, 제출물을 한 쪽에 정리해 주세요.\n- 아직 슬라이드는 만들지 마세요. 제가 표를 고친 뒤 만들어 달라고 하겠습니다.');
  h += '<p class="note">설계표가 나오면 교수님이 직접 고칩니다. 「3쪽과 4쪽을 합쳐 주세요」, 「7쪽 사례를 우리 지역 농협 사례로 바꿔 주세요」처럼 쪽 번호로 요청하면 정확합니다.</p>';

  /* 6 */
  h += '<h2 class="sec" id="sg-make">6. 도구별 만들기 프롬프트</h2>';
  h += '<h3>Claude 슬라이드 (경로 B)</h3>';
  h += '<p>내 라이브러리 → 슬라이드 → 「디자인 시스템 선택」에서 만들어 둔 기준을 고르고, 「파일로 시작하기」로 강의계획서와 설계표를 넣은 뒤 아래를 붙여 넣습니다. 같은 대화에서 설계표를 만들었다면 그 대화에서 바로 요청해도 됩니다.</p>';
  h += pc('Claude 슬라이드로 만들기', '확정한 [N]주차 쪽별 설계표대로 슬라이드를 만들어 주세요.\n- 선택한 디자인 시스템의 색·글꼴·쪽 유형을 지켜 주세요.\n- 쪽마다 제목은 설계표의 「한 문장 주장」을 그대로 씁니다.\n- 본문은 3줄 이내, 나머지 설명은 발표자 노트에 넣어 주세요.\n- 도식과 표는 그림이 아니라 편집할 수 있는 도형·표로 만들어 주세요.\n- 마지막 쪽에 이번 주 과제와 다음 주 예고를 넣어 주세요.\n다 만든 뒤 설계표와 달라진 쪽이 있으면 목록으로 알려 주세요.');
  h += '<h3>Claude for PowerPoint · ChatGPT for PowerPoint (경로 A)</h3>';
  h += '<p>기존 PPTX를 <b>복사본으로 저장한 뒤</b> 열고, 추가 기능 창에 설계표를 붙여 넣거나 파일로 첨부합니다.</p>';
  h += pc('기존 PPTX 안에서 고치기', '이 발표 파일은 [교과목명] 기존 강의 슬라이드입니다. 아래 [N]주차 쪽별 설계표에 맞게 고쳐 주세요.\n\n[설계표 붙여 넣기]\n\n작업 규칙\n- 이 파일의 슬라이드 마스터와 레이아웃만 쓰고, 새 색이나 글꼴을 만들지 마세요.\n- 「유지」 쪽은 글자만 다듬고 배치는 그대로 둡니다.\n- 「수정」 쪽은 설계표 내용으로 바꾸고, 「새로 만들기」 쪽은 비슷한 레이아웃을 골라 추가합니다.\n- 「빼기」 쪽은 지우지 말고 맨 뒤 「부록」 구역으로 옮겨 주세요.\n- 쪽을 지우거나 순서를 크게 바꾸기 전에는 먼저 물어봐 주세요.');
  h += pc('글머리표를 도식·차트로', '[7]쪽 글머리표를 [과정 흐름 / 비교표 / 순환 구조] 도식으로 바꿔 주세요. 편집 가능한 도형으로 만들고, 글자는 18pt 이상으로 해 주세요.');
  h += '<h3>Gemini Canvas (경로 C)</h3>';
  h += pc('Gemini Canvas로 만들기 (Canvas 선택 후)', '첨부한 강의계획서와 쪽별 설계표로 [교과목명] [N]주차 수업 프레젠테이션을 만들어 주세요.\n- 대상: [학과] [학년] 학생, 수업 [150]분\n- 설계표의 쪽 순서와 제목을 그대로 지켜 주세요.\n- 테마: 흰 배경, 진한 남색 제목, 강조색 1개. 장식 그림은 넣지 마세요.\n- 쪽마다 글은 3줄 이내로 하고, 설명은 발표자 노트에 넣어 주세요.\n- 한국어로 만들어 주세요.\n완성되면 「Slides로 내보내기」 할 수 있게 해 주세요.');
  h += '<h3>Gemini 노트북 슬라이드 (경로 D)</h3>';
  h += pc('노트북 스튜디오 → 슬라이드 맞춤 설정', '[N]주차 복습용 슬라이드 [10]쪽을 만들어 주세요.\n- 근거는 소스 중 「강의계획서」와 「[N]주차 교재 요약」만 씁니다.\n- 순서: 이번 주 목표 → 핵심 개념 3개 → 개념 사이 관계 도식 → 자주 틀리는 점 → 확인 질문 3개\n- 학생이 혼자 읽고 이해할 수 있게 쪽마다 짧은 설명을 넣어 주세요.\n- 한국어, 깔끔한 흰 배경.');
  h += '<h3>ChatGPT 슬라이드 (경로 B와 같은 목적)</h3>';
  h += pc('ChatGPT 슬라이드로 만들기', '첨부한 기존 슬라이드를 예시 덱으로 삼아 같은 스타일과 배치로 [N]주차 슬라이드를 만들어 주세요. 내용은 첨부한 쪽별 설계표를 따릅니다.\n- 제목은 설계표의 한 문장 주장 그대로\n- 본문 3줄 이내, 설명은 발표자 노트\n- 표·차트는 편집 가능한 요소로\n완성 후 PowerPoint(.pptx)로 내보낼 수 있게 해 주세요.');
  h += '<h3>마무리 · 발표자 노트와 활동지</h3>';
  h += pc('발표자 노트·활동지 보강', '완성한 [N]주차 슬라이드에 대해 두 가지를 만들어 주세요.\n1. 쪽마다 발표자 노트: 말할 순서 3단계, 학생에게 던질 질문 1개, 예상 소요 시간\n2. 활동·실습 쪽에 맞춘 학생용 활동지 1쪽: 활동 목표, 순서, AI 사용 범위(허용/금지), 제출물, 평가 기준 요약');

  /* 7 */
  h += '<h2 class="sec" id="sg-skill">7. 반복 규칙을 저장해 두기</h2>';
  h += '<p>주차마다 같은 규칙을 다시 쓰지 않도록(<a href="#sg-quick">권장 순서</a>의 6번과 같은 목적), 디자인 기준 카드와 작성 규칙을 한 번 저장해 둡니다.</p>';
  h += '<table class="t nt-vt"><tr><th>도구</th><th>저장하는 곳</th></tr>' +
    '<tr><td>Claude</td><td><b>디자인 시스템</b>(색·글꼴·쪽 유형) + <b>스킬</b>(작성 규칙). 프로젝트를 만들어 강의계획서·설계표를 프로젝트 파일로 넣어 두면 주차마다 다시 올리지 않아도 됩니다.</td></tr>' +
    '<tr><td>Gemini</td><td><b>Gem</b>에 아래 규칙을 넣고 강의계획서를 지식 파일로 붙입니다. Google Slides의 Gemini는 기존 발표를 스타일 참고로 지정합니다.</td></tr>' +
    '<tr><td>ChatGPT</td><td><b>프로젝트</b> 지침에 아래 규칙을 넣고, 슬라이드는 템플릿이나 예시 덱으로 시작합니다.</td></tr></table>';
  h += pc('저장해 둘 작성 규칙 (스킬·Gem·프로젝트 지침에 그대로 붙여 넣기)', '[교과목명] 수업 슬라이드 작성 규칙\n\n1. 근거: 강의계획서의 해당 주차 목표와 활동만 다룬다. 없는 수치·사례는 「확인 필요」로 표시한다.\n2. 순서: 바로 만들지 않는다. 쪽별 설계표를 먼저 보여 주고 승인을 받은 뒤 만든다.\n3. 제목: 쪽마다 한 문장 주장으로 쓴다(예: 「재고 회전율이 낮으면 현금이 묶인다」).\n4. 본문: 3줄 이내, 18pt 이상. 긴 설명은 발표자 노트에 넣는다.\n5. 시각 요소: 도식·표는 편집 가능한 도형으로. 장식 그림·아이콘 남발 금지.\n6. 쪽 유형: 표지 / 주차 목표 / 개념 / 도식·표 / 활동·실습 / 정리·과제\n7. 매 주차 마지막 쪽: 과제(제출물·기한·AI 사용 범위)와 다음 주 예고\n8. 출처: 그림·통계는 쪽 아래에 출처를 적는다. 저작권이 불분명한 그림은 쓰지 않는다.\n9. 디자인: [디자인 기준 카드의 색·글꼴 붙여 넣기]');

  /* 8 */
  h += '<h2 class="sec" id="sg-check">8. 점검표 (내보내기 전에)</h2>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">항목</th><th>확인할 것</th></tr>' +
    '<tr><td>강의계획서와 일치</td><td>주차 목표·활동·과제·평가 비율이 강의계획서와 같은가. 아래 점검 프롬프트로 AI에게 한 번 더 대조시킵니다.</td></tr>' +
    '<tr><td>사실</td><td>수치·법령·제도·인물은 원문으로 확인했는가. 「확인 필요」 표시가 남아 있지 않은가.</td></tr>' +
    '<tr><td>저작권</td><td>교재 그림을 그대로 옮기지 않았는가. AI가 만든 그림도 실제 인물·상표와 비슷하지 않은가.</td></tr>' +
    '<tr><td>읽기 쉬움</td><td>본문 18pt 이상, 배경과 글자 대비가 충분한가. 그림에 대체 텍스트를 넣었는가.</td></tr>' +
    '<tr><td>개인정보</td><td>학생 이름·성적, 기관 내부 자료가 남아 있지 않은가.</td></tr>' +
    '<tr><td>파일 형식</td><td>PPTX로 열어 글자가 깨지지 않는가(내보낼 때 글꼴 선택이 있으면 학교 PC에 있는 글꼴로). PDF는 배포용, PPTX는 보관·수정용.</td></tr>' +
    '<tr><td>AI 활용 표기</td><td>학교 지침에 따라 「AI 도구를 활용해 작성하고 교수자가 검토함」 등을 표지나 마지막 쪽에 적었는가.</td></tr></table>';
  h += pc('강의계획서 대조 점검', '완성한 [N]주차 슬라이드를 첨부한 강의계획서와 대조해 점검해 주세요.\n표 열: 쪽 | 문제 유형(강의계획서와 다름 / 근거 없는 수치 / 글이 많음 / 저작권 의심 / 개인정보) | 내용 | 고칠 방법\n문제가 없는 쪽은 적지 마세요. 마지막에 강의계획서의 목표 중 슬라이드에 빠진 것이 있으면 따로 적어 주세요.');
  h += '<p class="note">파일 이름은 「[교과목명]_[N]주차_[주제]_v1.pptx」처럼 주차 번호를 앞에 두면 강의계획서와 맞춰 관리하기 쉽습니다.</p>';

  /* 9 */
  h += '<h2 class="sec" id="sg-visual">9. 시각적인 슬라이드 만들기: 도구별 스킬과 프롬프트</h2>';
  h += '<p>글이 많은 슬라이드를 「보이는」 슬라이드로 바꾸는 핵심은 <b>도구에게 시각 원칙을 먼저 알려 주는 것</b>입니다. 각 도구에는 이 원칙을 저장해 두고 반복해 쓰는 <b>스킬</b>(또는 같은 역할의 기능)이 있습니다. 아래 공통 원칙을 어느 도구에서나 프롬프트 앞에 붙이세요.</p>';
  h += pc('공통 · 시각 설계 원칙 (모든 프롬프트 앞에 붙임)', '[시각 설계 원칙]\n1. 한 쪽에 메시지 하나. 제목은 그 메시지를 한 문장으로.\n2. 글보다 그림: 과정은 흐름도, 비교는 2단·표, 구조는 계층도, 수치는 큰 숫자 하나 또는 차트.\n3. 글은 쪽당 30자 안팎 3줄 이내. 설명은 발표자 노트로.\n4. 색은 3가지만: 바탕(흰색 또는 아주 연한 색), 기본색(진한 남색), 강조색 1개.\n5. 여백을 넉넉히. 요소는 격자에 맞춰 정렬.\n6. 아이콘·사진은 뜻이 있을 때만. 장식용 그림, 그라데이션 남용, 3D 효과 금지.\n7. 한글 글꼴은 고딕 계열 하나(예: Pretendard, 본고딕). 제목 32pt 이상, 본문 18pt 이상.\n8. 쪽 유형을 돌려 가며 씀: 큰 질문 / 핵심 숫자 / 흐름도 / 비교 / 사례 사진 / 정리.');

  h += '<h3>Claude</h3>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">스킬·기능</th><th>무엇을 해 주나</th><th style="width:28%">쓰는 법</th></tr>' +
    '<tr><td><b>PowerPoint 스킬</b> (기본 제공)</td><td>.pptx 파일을 만들고 고칩니다. 「PowerPoint로 만들어 줘」라고 하면 자동으로 씁니다.</td><td>설정 → 기능 → 「파일 만들기·편집」 켜기. 무료 요금제부터</td></tr>' +
    '<tr><td><b>디자인 시스템 + 슬라이드</b></td><td>색·글꼴·쪽 유형을 저장해 두고 슬라이드마다 같은 디자인을 적용합니다. 결과를 기준과 대조해 고친 뒤 보여 줍니다.</td><td>Design → 디자인 시스템. 슬라이드 시작 화면의 「디자인 시스템 선택」</td></tr>' +
    '<tr><td><b>Theme Factory</b> (Anthropic 공개 스킬)</td><td>미리 만든 테마 10가지(색 코드·글꼴 짝)를 보여 주고 고른 테마를 덱 전체에 적용합니다. 맞는 테마가 없으면 새로 만듭니다.</td><td>스킬 디렉터리에서 설치하거나 github.com/anthropics/skills에서 받아 업로드</td></tr>' +
    '<tr><td><b>Canvas Design</b> (Anthropic 공개 스킬)</td><td>포스터·도식 같은 정지 이미지를 PNG·PDF로 만듭니다. 핵심 개념 한 장 그림에 씁니다.</td><td>위와 같음</td></tr>' +
    '<tr><td><b>내 스킬</b></td><td>7장의 「작성 규칙」과 위 시각 원칙을 SKILL.md로 저장해 두면 매번 붙여 넣지 않아도 됩니다.</td><td>플러그인(또는 사용자 지정 → 스킬) → 업로드</td></tr></table>';
  h += pc('Claude 슬라이드 · 시각형으로 만들기', '[시각 설계 원칙 붙여 넣기]\n\n첨부한 [N]주차 쪽별 설계표로 시각 중심 슬라이드를 만들어 주세요. 선택한 디자인 시스템을 따릅니다.\n- 쪽마다 먼저 「시각 유형」(흐름도 / 비교 / 계층도 / 큰 숫자 / 사진+한 줄 / 질문)을 정하고, 같은 유형이 3쪽 넘게 이어지지 않게 해 주세요.\n- 도식은 편집 가능한 도형으로 그리고, 화살표·번호로 읽는 순서를 보여 주세요.\n- 글머리표 목록만 있는 쪽은 만들지 마세요.\n- 다 만든 뒤 글이 3줄을 넘는 쪽, 대비가 낮은 쪽을 스스로 찾아 고쳐 주세요.');
  h += pc('Claude · Theme Factory + PowerPoint 스킬', 'Theme Factory 스킬로 테마 후보를 보여 주세요. 조건: 대학 강의용, 차분하고 신뢰감 있는 색, 한글 가독성.\n제가 테마를 고르면, 그 테마로 첨부한 설계표의 [N]주차 슬라이드를 PowerPoint(.pptx)로 만들어 주세요.\n- 도식·차트는 PowerPoint에서 고칠 수 있는 도형·차트로\n- 쪽마다 발표자 노트 포함\n- 완성 후 쪽별 미리보기 그림으로 겹침·넘침이 없는지 확인해 주세요.');
  h += pc('Claude · Canvas Design으로 핵심 개념 한 장', 'Canvas Design 스킬로 [개념 이름]을 설명하는 16:9 도식 한 장을 PNG로 만들어 주세요.\n- 내용: [구성 요소 3~5개와 관계를 적기]\n- 왼쪽에서 오른쪽으로 읽히는 흐름, 요소마다 한글 이름표(굵게, 크게)\n- 색은 남색·회색·강조색 1개, 흰 바탕\n- 글자는 이름표 외에 넣지 말 것\n슬라이드 한 쪽에 그대로 넣을 그림입니다.');

  h += '<h3>Gemini</h3>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">스킬·기능</th><th>무엇을 해 주나</th><th style="width:28%">쓰는 법</th></tr>' +
    '<tr><td><b>Gemini 스킬</b> (Gem을 대신함)</td><td>SKILL.md 형식의 지시 묶음을 저장하고 대화에서 불러 씁니다. 여러 스킬을 함께 쓸 수 있습니다. 2026. 10.부터 Gemini 앱에, 11.부터 Slides 등 Workspace 앱에 들어왔습니다.</td><td>사용자 지정에서 만들고, 대화창에 / 또는 @ 다음 스킬 이름</td></tr>' +
    '<tr><td><b>Canvas 프레젠테이션</b></td><td>테마와 이미지가 들어간 발표 자료를 만들고 Google Slides로 내보냅니다.</td><td>+ → 도구 더보기 → Canvas</td></tr>' +
    '<tr><td><b>Nano Banana 3</b> (이미지, 2026. 12. 8.)</td><td>참고 그림이나 색·글꼴을 「스타일」로 저장해 @스타일이름으로 적용, 템플릿, 투명 배경, 그림 속 한 요소만 고치기. 슬라이드용 도식·아이콘·표지 그림에 씁니다.</td><td>gemini.google.com/images. 만 18세 이상</td></tr>' +
    '<tr><td><b>노트북 슬라이드·인포그래픽</b></td><td>올린 자료만 근거로 시각 슬라이드를 만들고 쪽마다 고칠 점을 받아 다시 만듭니다.</td><td>노트북 → 스튜디오</td></tr></table>';
  h += pc('Gemini · 「시각 슬라이드」 스킬 만들기 (사용자 지정 → 스킬에 붙여 넣기)', '이름: 수업 시각 슬라이드\n설명: 강의계획서·설계표로 대학 수업용 시각 중심 슬라이드를 만들 때 사용\n\n지시\n[시각 설계 원칙 붙여 넣기]\n- 바로 만들지 말고 쪽별 시각 유형표(쪽 | 제목 | 시각 유형 | 그림 설명)를 먼저 보여 주고 승인을 받는다.\n- 강의계획서에 없는 수치·사례는 넣지 않는다.\n- 한국어로 쓴다.');
  h += pc('Gemini Canvas · 스킬을 불러 만들기', '@수업 시각 슬라이드 첨부한 강의계획서와 설계표로 [교과목명] [N]주차 프레젠테이션을 만들어 주세요.\n- 쪽마다 그림이 주인공이 되게: 흐름도, 비교 2단, 큰 숫자, 사진+한 줄을 섞어서\n- 이미지는 실제 사진처럼 보이는 것보다 단순한 일러스트·도식으로\n- 완성되면 Slides로 내보낼 수 있게 해 주세요.');
  h += pc('Nano Banana 3 · 슬라이드 도식 그림', '16:9 가로 슬라이드에 넣을 도식 그림을 만들어 주세요. @[저장한 스타일 이름]\n주제: [개념 이름]\n구성: [요소 A] → [요소 B] → [요소 C], 아래에 [요소 D]가 모두를 받침\n- 흰 바탕, 납작한 일러스트, 남색과 주황 강조색\n- 한글 이름표는 굵고 크게, 맞춤법 그대로: 「[이름표1]」「[이름표2]」「[이름표3]」\n- 그 밖의 글자는 넣지 마세요.\n※ 한글이 틀리게 나오면 이름표 없이 만들게 하고, 글자는 슬라이드에서 직접 넣으세요.');

  h += '<h3>ChatGPT</h3>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">스킬·기능</th><th>무엇을 해 주나</th><th style="width:28%">쓰는 법</th></tr>' +
    '<tr><td><b>Presentations 플러그인</b> (Presentation 스킬 포함)</td><td>PPTX 작성, 발표자 노트, Google Slides 넘기기 안내, 쪽을 그림으로 그려 보고 <b>깨진 배치를 고치는 기능</b>(visual deck repair)이 들어 있습니다.</td><td>플러그인에서 설치 → ChatGPT Work 또는 Codex 새 대화에서 「플러그인을 써서」라고 요청. 요금제·관리자 설정에 따라 다름</td></tr>' +
    '<tr><td><b>슬라이드</b> (스페이스)</td><td>템플릿이나 예시 덱으로 시작하고, 요소를 골라 수정을 요청합니다.</td><td>스페이스 → 생성 → 슬라이드</td></tr>' +
    '<tr><td><b>ChatGPT Images 2.0 / 2.6</b></td><td>한국어를 포함한 여러 언어 글자를 그림 안에 정확히 넣고, 인포그래픽·도식을 만듭니다(2.0, 2026. 4.). 2.6(2026. 11.)은 더 빠르고 GIF를 만듭니다.</td><td>대화에서 「이미지 만들어 줘」. 기본 모델은 무료 요금제부터</td></tr>' +
    '<tr><td><b>프로젝트 지침</b></td><td>시각 원칙과 작성 규칙을 넣어 두면 그 프로젝트의 모든 대화에 적용됩니다.</td><td>프로젝트 → 지침</td></tr></table>';
  h += pc('ChatGPT · Presentations 플러그인으로 만들기', '플러그인을 써서 첨부한 설계표로 [N]주차 슬라이드를 PowerPoint로 만들어 주세요.\n[시각 설계 원칙 붙여 넣기]\n- 쪽마다 시각 유형을 정하고 편집 가능한 도형·차트로 그려 주세요.\n- 발표자 노트를 넣어 주세요.\n- 완성 후 모든 쪽을 그림으로 그려 보고, 글자 넘침·겹침·정렬 어긋남을 찾아 고친 다음 고친 목록을 알려 주세요.');
  h += pc('ChatGPT Images · 인포그래픽 한 쪽', '16:9 슬라이드 한 장 크기의 인포그래픽을 만들어 주세요.\n제목: 「[한 문장 메시지]」\n내용: [단계 또는 항목 3~5개, 각 10자 이내]\n- 한글은 위에 적은 글자 그대로, 맞춤법 틀리지 않게\n- 흰 바탕, 남색 기본색, 강조색 1개, 납작한 아이콘\n- 위에서 아래로 읽히게 번호를 붙여 주세요.\n다 만든 뒤 그림 속 글자를 제 원문과 한 자씩 대조해 다른 곳이 있으면 다시 만들어 주세요.');

  /* 10 */
  h += '<h2 class="sec" id="sg-anim">10. 주요 개념을 설명하는 짧은 애니메이션 만들기</h2>';
  h += '<p>정지 슬라이드로 설명하기 어려운 개념(과정, 변화, 순환, 비교)은 1~2분짜리 움직이는 그림이 효과적입니다. <b>먼저 장면 대본을 만들고</b>, 그 대본을 도구에 넣어 만듭니다. 결과물은 세 가지 형태입니다.</p>';
  h += '<div class="nt-cards">' +
    '<div class="cs-doc"><b>HTML 애니메이션</b><p>웹 페이지 안에서 장면이 움직이고 「다음」 버튼으로 넘깁니다.</p><small>세 도구 모두 가능. 수업 중 화면에 바로 띄우기 좋고 고치기 쉽습니다.</small></div>' +
    '<div class="cs-con"><b>MP4 영상</b><p>HTML·코드로 만든 장면을 영상 파일로 렌더링합니다.</p><small>Claude Code + HyperFrames·Remotion 스킬. LMS에 올리기 좋습니다.</small></div>' +
    '<div class="cs-rag"><b>생성 영상·GIF</b><p>문장으로 짧은 영상(Gemini)이나 반복 GIF(ChatGPT)를 만듭니다.</p><small>도입용 3~10초 장면에 알맞고, 정확한 도식 설명에는 맞지 않습니다.</small></div>' +
    '</div>';
  h += pc('공통 · 장면 대본 만들기 (먼저 이것부터)', '[교과목명] [N]주차의 핵심 개념 「[개념 이름]」을 설명하는 60~90초 애니메이션의 장면 대본을 만들어 주세요.\n- 대상: [학과] [학년] 학생, 처음 배우는 수준\n- 장면 5~6개. 표 열: 장면 | 길이(초) | 화면에 보이는 것(요소·움직임) | 화면 글자(15자 이내) | 내레이션(선택)\n- 흐름: 질문으로 시작 → 구성 요소 하나씩 등장 → 요소 사이 관계가 움직임으로 드러남 → 흔한 오해 1개 바로잡기 → 한 문장 정리\n- 근거는 첨부한 강의계획서·교재 요약만. 없는 수치는 쓰지 마세요.\n- 아직 만들지 마세요. 대본을 제가 고친 뒤 요청하겠습니다.');

  h += '<h3>Claude</h3>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">스킬·기능</th><th>무엇을 해 주나</th><th style="width:28%">쓰는 법</th></tr>' +
    '<tr><td><b>HTML 애니메이션 (채팅)</b></td><td>대화 옆 화면에서 바로 재생되는 애니메이션을 만들고, 「3장면을 더 천천히」처럼 말로 고칩니다.</td><td>일반 대화에서 요청. 링크로 공유하거나 HTML로 내려받기</td></tr>' +
    '<tr><td><b>HyperFrames 플러그인</b> (HeyGen 공개)</td><td>HTML로 장면을 만들어 영상으로 렌더링합니다. GSAP 움직임, 자막, 내레이션을 지원합니다.</td><td>Claude Code에서 설치(claude.com/plugins/hyperframes)</td></tr>' +
    '<tr><td><b>Remotion 스킬</b> (Remotion 공식)</td><td>React 코드로 영상을 만들고 렌더링합니다. 자막·지도 등 세부 스킬이 나뉘어 있습니다.</td><td>Claude Code에서 npx skills add remotion-dev/skills</td></tr></table>';
  h += pc('Claude · HTML 개념 애니메이션', '확정한 장면 대본으로 [개념 이름] 설명 애니메이션을 HTML 하나로 만들어 주세요.\n- 16:9 화면, 흰 바탕, 남색 기본색·주황 강조색, 고딕 계열 한글 글꼴\n- 장면마다 요소가 차례로 나타나고, 관계는 화살표·선이 그려지는 움직임으로 보여 주세요.\n- 아래에 「이전 / 재생·멈춤 / 다음」 버튼과 장면 번호를 두고, 자동 재생도 되게 해 주세요.\n- 화면 글자는 대본의 「화면 글자」만 쓰고 크게(28px 이상).\n- 외부 이미지 없이 도형·SVG로만 그려 주세요.');
  h += pc('Claude Code · HyperFrames(또는 Remotion)로 MP4', 'HyperFrames 플러그인을 써서 아래 장면 대본을 1920×1080 MP4 영상으로 만들어 주세요.\n[장면 대본 붙여 넣기]\n- 장면 길이는 대본대로, 전환은 0.5초 페이드\n- 화면 글자는 한글 고딕 굵게, 하단 자막 영역은 비워 두기\n- 렌더링 전에 장면마다 정지 화면 1장씩 보여 주고 제 확인을 받아 주세요.\n- 완성 후 MP4와 자막 파일(SRT)을 함께 주세요.\n(Remotion을 쓸 때는 첫 줄을 「Remotion 스킬을 써서」로 바꿉니다.)');

  h += '<h3>Gemini</h3>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">스킬·기능</th><th>무엇을 해 주나</th><th style="width:28%">쓰는 법</th></tr>' +
    '<tr><td><b>Canvas (HTML)</b></td><td>웹 앱처럼 움직이는 설명 화면을 만들고 미리 보며 고칩니다.</td><td>+ → 도구 더보기 → Canvas</td></tr>' +
    '<tr><td><b>동영상 만들기</b> (Gemini Omni 1.2 Flash)</td><td>문장·그림으로 3~10초 영상을 만들고 소리도 넣습니다(Ultra는 15초).</td><td>사이드바 → 동영상 만들기. Google AI 요금제, 만 18세 이상</td></tr>' +
    '<tr><td><b>노트북 동영상 개요</b></td><td>올린 자료로 내레이션이 있는 설명 영상을 만듭니다. 시각 스타일을 고를 수 있습니다.</td><td>노트북 → 스튜디오 → 동영상 개요</td></tr></table>';
  h += pc('Gemini Canvas · HTML 개념 애니메이션', '@수업 시각 슬라이드 확정한 장면 대본으로 [개념 이름]을 설명하는 애니메이션 웹 페이지를 만들어 주세요.\n- 16:9, 장면마다 요소가 하나씩 등장하고 관계가 선·화살표로 그려지는 움직임\n- 「이전 / 재생 / 다음」 버튼, 장면 번호 표시\n- 화면 글자는 대본의 글자만, 크고 굵게\n- 사진 없이 도형으로만, 흰 바탕과 남색·주황\n[장면 대본 붙여 넣기]');
  h += pc('Gemini 동영상 · 도입 장면 8초', '대학 수업 도입용 8초 영상을 만들어 주세요.\n장면: [개념이 드러나는 현장 모습, 예: 농협 물류센터에서 상자가 컨베이어를 따라 분류되는 모습]\n- 위에서 내려다보는 구도, 천천히 앞으로 이동\n- 차분한 배경음, 대사 없음, 화면에 글자 없음\n- 실제 기관 로고나 실존 인물은 넣지 마세요.');
  h += pc('노트북 · 동영상 개요 맞춤 설정', '[개념 이름]만 다루는 3분 이내 설명 영상을 만들어 주세요.\n- 근거: 「강의계획서」「[N]주차 교재 요약」 소스만\n- 순서: 왜 중요한가 → 구성 요소 → 실제 예 → 흔한 오해 → 정리 질문 1개\n- 처음 배우는 [학년] 학생 수준의 쉬운 말로');

  h += '<h3>ChatGPT</h3>';
  h += '<table class="t nt-vt"><tr><th style="width:22%">스킬·기능</th><th>무엇을 해 주나</th><th style="width:28%">쓰는 법</th></tr>' +
    '<tr><td><b>HTML 애니메이션 파일</b></td><td>대화에서 HTML 파일로 만들어 내려받아 브라우저로 엽니다.</td><td>일반 대화에서 요청</td></tr>' +
    '<tr><td><b>Images 2.6 GIF</b></td><td>움직일 부분을 말로 정해 반복 GIF를 만들거나 올린 그림을 움직이게 합니다. 소리는 없습니다.</td><td>대화에서 요청(2026. 11.부터 순차 제공)</td></tr>' +
    '<tr><td><b>동영상 플러그인</b></td><td>Sora는 2026. 4. 서비스를 마쳐, 영상은 플러그인 디렉터리의 영상 플러그인(예: HeyGen)을 @로 불러 만듭니다.</td><td>플러그인 → 설치 → 대화에서 @이름</td></tr></table>';
  h += pc('ChatGPT · HTML 개념 애니메이션 파일', '확정한 장면 대본으로 [개념 이름] 설명 애니메이션을 HTML 파일 하나로 만들어 내려받게 해 주세요.\n- 16:9, 흰 바탕, 남색·주황, 고딕 계열 한글 글꼴\n- 요소가 차례로 나타나고 관계가 화살표 그리기로 드러나는 움직임\n- 「이전 / 재생·멈춤 / 다음」 버튼, 키보드 → ← 로도 넘김\n- 인터넷 연결 없이 열리도록 외부 라이브러리·그림 없이\n[장면 대본 붙여 넣기]');
  h += pc('ChatGPT Images · 순환 개념 GIF', '[개념 이름]의 순환을 보여 주는 반복 GIF를 만들어 주세요.\n- 원형으로 놓인 4단계: 「[단계1]」「[단계2]」「[단계3]」「[단계4]」\n- 강조 표시가 1단계부터 4단계까지 차례로 돌며 화살표가 이어지게 움직임\n- 흰 바탕, 남색 도형, 주황 강조, 한글 글자는 적은 그대로\n- 한 바퀴 4초, 계속 반복');
  h += '<div class="callout"><b>애니메이션 점검</b> · 움직임이 내용 순서와 같은가 · 화면 글자가 대본과 한 자도 다르지 않은가 · 생성 영상에 실존 기관 로고·인물이 없는가 · LMS에 올릴 파일은 MP4, 수업 중 시연은 HTML이 편합니다.</div>';

  /* 출처 */
  h += '<h2 class="sec" id="sg-src">확인한 출처 (2026. 12. 17.)</h2><ul class="nt-src">' + [
    ['Claude for PowerPoint 사용 안내 (claude.com)', 'https://claude.com/docs/office-agents/powerpoint'],
    ['Claude Design, 디자인 시스템과 내보내기 (claude.com 블로그)', 'https://claude.com/blog/claude-design-stays-on-brand-for-daily-work'],
    ['Claude Docs·Slides 출시 보도 (The Next Web, 2026. 9. 17.)', 'https://thenextweb.com/news/anthropic-claude-cowork-merge-docs-slides'],
    ['Gemini Canvas로 문서·슬라이드 만들기 (support.google.com)', 'https://support.google.com/gemini/answer/16047321?hl=ko'],
    ['Gemini 앱 프레젠테이션 생성 (Google Workspace 업데이트, 2025. 10.)', 'https://workspaceupdates.googleblog.com/2025/10/generate-presentations-in-gemini-app.html'],
    ['Google Slides의 Gemini로 편집 가능한 발표 만들기 (2026. 6.)', 'https://workspaceupdates.googleblog.com/2026/06/create-fully-native-and-editable-presentations-with-Gemini-in-Google-Slides.html'],
    ['Google Slides의 Gemini로 발표 전체 편집 (2026. 10.)', 'https://workspaceupdates.googleblog.com/2026/10/edit-entire-presentations-with-gemini-in-Google-Slides.html'],
    ['NotebookLM 슬라이드 수정·PPTX 내보내기 (2026. 3.)', 'https://workspaceupdates.googleblog.com/2026/03/new-ways-to-customize-and-interact-with-your-content-in-NotebookLM.html'],
    ['ChatGPT 슬라이드 만들기와 공동 작업 (help.openai.com)', 'https://help.openai.com/ko-kr/articles/20001605-creating-and-collaborating-on-slides-in-chatgpt'],
    ['ChatGPT for PowerPoint (help.openai.com)', 'https://help.openai.com/en/articles/20001242-chatgpt-for-powerpoint'],
    ['Claude 스킬 사용 안내 (support.claude.com)', 'https://support.claude.com/en/articles/12512180-use-skills-in-claude'],
    ['Anthropic 공개 스킬 저장소 (Theme Factory·Canvas Design)', 'https://github.com/anthropics/skills'],
    ['HyperFrames 플러그인 (claude.com)', 'https://claude.com/plugins/hyperframes'],
    ['Remotion 에이전트 스킬 (remotion.dev)', 'https://www.remotion.dev/docs/ai/skills'],
    ['Gem에서 스킬로 전환 (Google Workspace 도움말)', 'https://knowledge.workspace.google.com/admin/generative-ai/gemini-app/about-the-transition-to-skills'],
    ['Nano Banana 3 (Google 블로그, 2026. 12. 8.)', 'https://blog.google/innovation-and-ai/products/gemini-app/nano-banana-3-gemini-app/'],
    ['Gemini 동영상 만들기 (support.google.com)', 'https://support.google.com/gemini/answer/16126339'],
    ['노트북 동영상 개요 (support.google.com)', 'https://support.google.com/notebooklm/answer/16454555'],
    ['ChatGPT Presentations 플러그인 (openai.com)', 'https://openai.com/business/plugins/presentations/'],
    ['ChatGPT Images 2.0 보도 (VentureBeat, 2026. 4.)', 'https://venturebeat.com/technology/openais-chatgpt-images-2-0-is-here-and-it-does-multilingual-text-full-infographics-slides-maps-even-manga-seemingly-flawlessly'],
    ['ChatGPT Images 2.6 GIF 보도 (TechRepublic, 2026. 11.)', 'https://www.techrepublic.com/article/news-chatgpt-images-2-6-gif-creation/'],
    ['Sora 종료와 ChatGPT 영상 대안 (Scrimba, 2026. 12. 갱신)', 'https://scrimba.com/articles/can-chatgpt-make-videos-2026/']
  ].map(function (x) { return '<li><a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + '</a></li>'; }).join('') + '</ul>';
  h += '<p class="note">이 페이지의 PDF판: <a href="files/acc1216-slide-guide.pdf" target="_blank" rel="noopener">강의계획서 기반 슬라이드 제작 가이드 (PDF)</a></p>';

  window.PAGES = window.PAGES || {};
  window.PAGES.slides = {
    title: '강의계획서 기반 수업 슬라이드 제작 가이드',
    lead: '기존 강의 슬라이드와 새 강의계획서로 주차별 슬라이드를 만드는 권장 순서(프롬프트 7개)와 6단계, Claude·Gemini·ChatGPT 슬라이드 기능 비교(2026. 12. 확인), 상황별 경로와 복사해 쓰는 프롬프트, 시각적인 슬라이드와 개념 애니메이션을 만드는 도구별 스킬·프롬프트를 정리했습니다.',
    html: h
  };
})();
