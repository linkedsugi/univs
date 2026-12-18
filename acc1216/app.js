(function () {
  'use strict';
  var W = window.WS, P = window.PAGES, LIB = window.LIB;
  var KEY = 'acc1216.done.v1';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var nl = function (s) { return esc(s).replace(/\n/g, '<br>'); };
  var done = {};
  try { done = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { done = {}; }
  function saveDone() { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} }

  /* 오늘이 며칠차인지 (한국 시간) */
  function todayDay() {
    var k = new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
    for (var i = 0; i < W.days.length; i++) if (W.days[i].iso === k) return W.days[i].d;
    return 0;
  }
  var TODAY = todayDay();
  var boardLink = function (id) { return W.board + '/#' + id; };

  var NAV = [
    { id: 'home', t: '처음 화면', i: '⌂' },
    { grp: '3일 진행' },
    { id: 'day1', t: '1일차 · 교과목 설계', i: '1' },
    { id: 'day2', t: '2일차 · 수업 콘텐츠 개발', i: '2' },
    { id: 'day3', t: '3일차 · 평가 설계와 완성', i: '3' },
    { grp: '함께 보기' },
    { id: 'cases', t: '현업 분석 → 실습 지도', i: '◆' },
    { id: 'notes', t: '1일차 참고 노트', i: '✎' },
    { id: 'notes2', t: '2일차 참고 노트', i: '✎' },
    { id: 'notes3', t: '3일차 참고 노트', i: '✎' },
    { id: 'notesall', t: '1~3일차 전체 노트', i: '☷' },
    { id: 'fb2', t: '2일차 1:1 피드백 · 교과목별 AI 기능', i: '☰' },
    { id: 'sylweb', t: '강의계획서 합치기·과목 웹페이지 프롬프트', i: '✦' },
    { id: 'courseapp', t: '강의계획서로 수업용 웹앱 만들기', i: '▣' },
    { id: 'slides', t: '슬라이드 제작 가이드', i: '▤' },
    { id: 'projects', t: 'AI 프로젝트 기능 비교·사용법', i: '▦' },
    { id: 'concepts', t: '그림으로 보는 AI 개념', i: '◇' },
    { id: 'teams', t: '팀별 출발 자료', i: '◎' },
    { id: 'assess', t: '과제·평가 설계', i: '✓' },
    { id: 'tools', t: '도구 안내', i: '⚙' },
    { id: 'present', t: '3일차 발표 준비', i: '▶' },
    { id: 'library', t: '자료실 (PDF)', i: '⇩' },
    { href: 'https://univs.mindcanvas.co.kr/ref/', t: '참고자료 (대학교육 참고자료 모음) ↗', i: '❖' },
    { id: 'faq', t: '자주 묻는 질문', i: '?' }
  ];

  function nav(cur) {
    var h = '<div class="brand"><span class="brand-mark">AI</span><span>농협대학교<small>AI 융합 교과목·콘텐츠 개발 워크숍</small></span></div>';
    h += '<a class="nav-dl' + (cur === 'docs' ? ' active' : '') + '" href="#docs"><span>⇩ 주요 문서 보기·받기</span><small>문서별 보기 · 개별 받기 · 전체 묶음</small></a>';
    NAV.forEach(function (n) {
      if (n.grp) { h += '<div class="nav-label">' + esc(n.grp) + '</div>'; return; }
      if (n.href) { h += '<a class="nav-link" href="' + n.href + '" target="_blank" rel="noopener"><span class="nav-ic">' + n.i + '</span><span>' + esc(n.t) + '</span></a>'; return; }
      var day = /^day(\d)$/.exec(n.id), badge = '';
      if (day) {
        var d = +day[1], tot = 4, c = 0;
        for (var k = 1; k <= 4; k++) if (done[d + '-' + k]) c++;
        badge = '<span class="nav-count">' + c + '/' + tot + '</span>';
        if (TODAY === d) badge = '<span class="nav-today">오늘</span>' + badge;
      }
      h += '<a class="nav-link' + (cur === n.id || (cur.indexOf('team-') === 0 && n.id === 'teams') ? ' active' : '') + '" href="#' + n.id + '"><span class="nav-ic">' + n.i + '</span><span>' + esc(n.t) + '</span>' + badge + '</a>';
    });
    h += '<a class="nav-board" href="' + W.board + '" target="_blank" rel="noopener">작성판 열기 ↗</a>';
    h += '<div class="nav-foot">' + esc(W.dates) + '<br>' + esc(W.orgs) + '</div>';
    return h;
  }

  function promptCard(p, key) {
    return '<div class="pcard"><div class="pcard-h"><b>' + esc(p.t) + '</b><button class="btn tiny copy" data-copy="' + key + '">복사</button></div><pre id="' + key + '">' + esc(p.p) + '</pre></div>';
  }

  function home() {
    var h = '<section class="hero"><p class="eyebrow">' + esc(W.school) + ' · ' + esc(W.dates) + '</p><h1>' + esc(W.title) + '</h1><p class="lead">' + esc(W.goal) + '</p>';
    h += '<div class="hero-act">';
    if (TODAY) h += '<a class="btn primary" href="#day' + TODAY + '">오늘(' + TODAY + '일차) 수업 보기</a>';
    else h += '<a class="btn primary" href="#day1">1일차부터 보기</a>';
    h += '<a class="btn" href="' + W.board + '" target="_blank" rel="noopener">작성판 열기 ↗</a><a class="btn" href="#library">자료실</a></div>';
    h += '<p class="meta">' + esc(W.hours) + ' · ' + esc(W.orgs) + '</p></section>';

    h += '<h2 class="sec">3일 흐름</h2><div class="days">';
    W.days.forEach(function (d) {
      h += '<a class="daycard' + (TODAY === d.d ? ' today' : '') + '" href="#day' + d.d + '"><span class="dc-n">' + d.d + '일차 · ' + esc(d.date) + (TODAY === d.d ? ' · 오늘' : '') + '</span><b>' + esc(d.theme) + '</b><p>' + esc(d.goal) + '</p><ol>';
      d.periods.forEach(function (p) { h += '<li><span>' + p.n + '교시</span> ' + esc(p.t) + '</li>'; });
      h += '</ol></a>';
    });
    h += '</div>';

    h += '<h2 class="sec">교수별 결과물 5종</h2><div class="outs">';
    W.outputs.forEach(function (o) { h += '<div class="out"><span class="out-n">' + o.n + '</span><div><b>' + esc(o.t) + '</b> <span class="tag">' + esc(o.who) + '</span><p>' + esc(o.d) + '</p><p class="where">' + esc(o.where) + '</p></div></div>'; });
    h += '</div>';

    h += '<h2 class="sec">세 가지 원칙</h2><div class="prin">';
    W.principle.forEach(function (p) { h += '<div><b>' + esc(p[0]) + '</b><p>' + esc(p[1]) + '</p></div>'; });
    h += '</div>';

    h += '<h2 class="sec">교과 영역 팀</h2><div class="teamchips">';
    W.teams.forEach(function (t) { h += '<a class="chip" style="--c:' + t.color + '" href="#team-' + t.id + '">' + esc(t.name) + '<small>' + esc(t.course.split(' (')[0]) + '</small></a>'; });
    h += '</div>';
    h += '<div class="callout">이 사이트는 <b>보는 곳</b>이고, 실제로 쓰고 저장하는 곳은 <a href="' + W.board + '" target="_blank" rel="noopener">작성판</a>입니다. 교시마다 「작성판에서 쓰기」를 누르면 그 칸으로 바로 갑니다.</div>';
    return h;
  }

  function day(n) {
    var d = W.days[n - 1];
    var h = '<p class="eyebrow">' + d.d + '일차 · ' + esc(d.date) + (TODAY === d.d ? ' · 오늘' : '') + '</p><h1>' + esc(d.theme) + '</h1><p class="lead">' + esc(d.goal) + '</p>';
    h += '<div class="dayresult"><b>이날의 결과물</b> ' + esc(d.result) + '</div>';
    if (n === 2) h += '<figure class="d2ov"><a href="files/acc1216-day2-overview.pdf" target="_blank" rel="noopener"><img src="files/acc1216-day2-overview.jpg" alt="2일차 한눈에: AI 적용 주차, 강의계획서 합치기, 리뷰, 수업·실습 콘텐츠, 실습 안내서, LMS 올리기와 1:1 컨설팅" loading="lazy"></a><figcaption>2일차 한눈에 (1쪽 슬라이드) · 누르면 PDF로 열립니다</figcaption></figure>';
    h += '<div class="tl">';
    d.periods.forEach(function (p) {
      var tot = p.lec + p.lab;
      h += '<a class="tl-i" href="#p' + d.d + '-' + p.n + '"><span class="tl-t">' + esc(p.time) + '</span><b>' + p.n + '교시</b><span>' + esc(p.t) + '</span><span class="bar"><i style="width:' + Math.round(p.lec / tot * 100) + '%"></i></span><small>강의 ' + p.lec + '분 · 실습 ' + p.lab + '분</small></a>';
    });
    h += '</div><p class="note">시간은 09:00~17:10 기준 예정이며 학교 사정에 따라 바뀔 수 있습니다. 점심 12:10~13:00. 슬라이드 아래 「워크북 N쪽」은 참가자 워크북 쪽 번호입니다.</p>';

    d.periods.forEach(function (p) {
      var k = d.d + '-' + p.n;
      h += '<section class="period" id="p' + k + '"><div class="ph"><div><span class="pn">' + p.n + '교시 · ' + esc(p.time) + '</span><h2>' + esc(p.t) + '</h2></div>';
      h += '<label class="donebox"><input type="checkbox" data-done="' + k + '"' + (done[k] ? ' checked' : '') + '> 했어요</label></div>';
      h += '<p class="goal">' + esc(p.goal) + '</p>';
      h += '<div class="cols"><div><h4>진행 순서</h4><ol class="steps">' + p.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol></div>';
      h += '<div><h4>남길 것</h4><p>' + esc(p.out) + '</p>';
      h += '<a class="btn primary small" href="' + boardLink(p.link) + '" target="_blank" rel="noopener">작성판에서 쓰기 ↗</a>';
      if (p.wb) h += ' <a class="btn small" href="files/acc1216-workbook.pdf#page=' + (parseInt(p.wb, 10) + 2) + '" target="_blank" rel="noopener">워크북 ' + esc(p.wb) + '쪽</a>';
      if (p.link2) h += ' <a class="btn small" href="' + boardLink(p.link2) + '" target="_blank" rel="noopener">팀 로드맵 칸 ↗</a>';
      if (p.tip) h += '<div class="tip"><b>팁</b> ' + esc(p.tip) + '</div>';
      h += '</div></div>';
      h += '<h4>AI 입력 문장</h4><p class="small">[ ] 안을 내 교과목 내용으로 바꿔 Gemini나 Claude에 붙여 넣습니다.</p>';
      p.prompts.forEach(function (q, i) { h += promptCard(q, 'q' + k + '-' + i); });
      h += '</section>';
    });
    var prev = n > 1 ? '<a class="btn" href="#day' + (n - 1) + '">← ' + (n - 1) + '일차</a>' : '<a class="btn" href="#home">← 처음 화면</a>';
    var next = n < 3 ? '<a class="btn primary" href="#day' + (n + 1) + '">' + (n + 1) + '일차 →</a>' : '<a class="btn primary" href="#present">발표 준비 →</a>';
    h += '<div class="pager">' + prev + next + '</div>';
    return h;
  }

  function teams(sel) {
    var t = W.teams.filter(function (x) { return x.id === sel; })[0] || W.teams[0];
    var h = '<p class="eyebrow">팀별 출발 자료</p><h1>교과 영역 팀 4개</h1><p class="lead">팀 예시입니다. 교수님 교과목은 1일차 1교시에 정합니다. 교과목명·학년·학점은 학교 교육과정 편성표로 확인합니다.</p>';
    h += '<div class="tabs" role="tablist">';
    W.teams.forEach(function (x) { h += '<a role="tab" aria-selected="' + (x.id === t.id) + '" class="tab' + (x.id === t.id ? ' on' : '') + '" style="--c:' + x.color + '" href="#team-' + x.id + '">' + esc(x.name) + '</a>'; });
    h += '</div><section class="teambox" style="--c:' + t.color + '">';
    h += '<h2>' + esc(t.name) + '</h2><p class="small">예시 교과목 · ' + esc(t.course) + '</p>';
    h += '<div class="cols"><div><h4>졸업생이 하는 일</h4><p>' + esc(t.good) + '</p></div><div><h4>AI를 넣는 방향</h4><p>' + esc(t.change) + '</p></div></div>';
    h += '<h4>대표 과제의 흐름</h4><ol class="flow">' + t.flow.map(function (f, i) { return '<li><span>' + ['자료', 'AI 초안', '학생 확인·수정', '제출'][i] + '</span>' + esc(f) + '</li>'; }).join('') + '</ol>';
    h += '<h4>대표 업무 (1일차 2교시)</h4><table class="t"><tr><th>업무</th><th>쓰는 문서</th><th>현장의 AI 활용</th></tr>' + t.jobs.map(function (j) { return '<tr><td>' + esc(j[0]) + '</td><td>' + esc(j[1]) + '</td><td>' + esc(j[2]) + '</td></tr>'; }).join('') + '</table>';
    h += '<h4>가상 자료 예시 (2일차 1교시) · ' + esc(t.vdata.t) + '</h4><table class="t kv">' + t.vdata.rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>';
    h += '<h4>학생 입력 문장 예</h4>' + promptCard({ t: '학생이 AI에 넣는 문장', p: t.prompt }, 'tp-' + t.id);
    h += '<h4>로드맵 후보 교과목 (3일차 3교시)</h4><table class="t"><tr><th>교과목</th><th>AI 활용 예</th></tr>' + t.courses.map(function (c) { return '<tr><td>' + esc(c[0]) + '</td><td>' + esc(c[1]) + '</td></tr>'; }).join('') + '</table>';
    h += '<h4>확인할 것</h4><ul class="checks">' + t.check.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>';
    h += '</section>';
    return h;
  }

  function page(id) {
    var p = P[id];
    return '<p class="eyebrow">함께 보기</p><h1>' + esc(p.title) + '</h1><p class="lead">' + esc(p.lead) + '</p><div class="prose">' + p.html + '</div>';
  }

  function library() {
    var h = '<p class="eyebrow">자료실</p><h1>수업 중 참고 자료 (PDF)</h1><p class="lead">누르면 새 창에서 열립니다. 휴대폰에서는 내려받아 보셔도 됩니다.</p><p><a class="btn primary" href="#docs">⇩ 주요 문서 보기·받기 (개별 · 전체 묶음)</a> <a class="btn" href="https://univs.mindcanvas.co.kr/ref/" target="_blank" rel="noopener">참고자료 ↗</a></p>';
    LIB.forEach(function (g) {
      h += '<h2 class="sec">' + esc(g.g) + '</h2><div class="files">';
      g.items.forEach(function (it) {
        var ext = it.f.split('.').pop().toUpperCase();
        if (it.ok) h += '<a class="file" href="' + esc(it.f) + '" target="_blank" rel="noopener"><span class="ext">' + ext + '</span><span><b>' + esc(it.t) + '</b><small>' + esc(it.d) + '</small></span></a>';
        else h += '<div class="file off"><span class="ext">' + ext + '</span><span><b>' + esc(it.t) + '</b><small>' + esc(it.d) + ' · 준비 중</small></span></div>';
      });
      h += '</div>';
    });
    h += '<div class="callout">작성판의 「자료와 기준」 메뉴에도 팀별 가상 자료와 로드맵 예시가 있습니다. 실습에 쓰는 자료는 모두 가상 「○○농협」 자료입니다.</div>';
    return h;
  }

  /* 주요 문서 보기·받기 */
  var BUNDLE = { pdf: 'files/acc1216-all-docs.pdf', zip: 'files/acc1216-all-docs.zip', pdfInfo: 'PDF 23개를 한 파일로 · 213쪽 · 16MB · 문서별 책갈피', zipInfo: '개별 파일 25개(PDF 23 · Word 2) · 26MB' };
  var dlName = function (t, f) { return '농협대_AI융합워크숍_' + String(t).replace(/[\\/:*?"<>|·()「」→]+/g, ' ').trim().replace(/\s+/g, '_').slice(0, 50) + '.' + f.split('.').pop(); };
  function docs() {
    var h = '<p class="eyebrow">주요 문서</p><h1>주요 문서 보기·받기</h1><p class="lead">워크숍에서 쓰고 완성한 문서를 한곳에 모았습니다. 「보기」는 이 화면에서 바로 열고, 「받기」는 파일 하나를, 맨 위 단추는 전체 묶음을 내려받습니다.</p>';
    h += '<div class="dl-bundle"><a class="dl-big" href="' + BUNDLE.pdf + '" download="농협대_AI융합워크숍_주요문서_묶음_20261218.pdf"><b>⇩ 전체 묶음 PDF 받기</b><small>' + BUNDLE.pdfInfo + '</small></a>';
    h += '<a class="dl-big alt" href="' + BUNDLE.zip + '" download="농협대_AI융합워크숍_주요문서_20261218.zip"><b>⇩ 전체 ZIP 받기</b><small>' + BUNDLE.zipInfo + '</small></a>';
    h += '<a class="dl-big alt" href="' + BUNDLE.pdf + '" target="_blank" rel="noopener"><b>▤ 묶음 PDF 새 창에서 보기</b><small>왼쪽 책갈피로 문서 사이를 옮겨 다닙니다</small></a></div>';
    h += '<div id="dv" class="dv" hidden><div class="dv-h"><b id="dv-t"></b><span><a id="dv-open" class="btn tiny" target="_blank" rel="noopener">새 창 ↗</a><a id="dv-dl" class="btn tiny">받기</a><button class="btn tiny" data-dvclose="1">닫기 ✕</button></span></div><div id="dv-body"></div><p class="dv-note">휴대폰에서 첫 쪽만 보이면 「새 창」으로 여세요.</p></div>';
    var n = 0;
    LIB.forEach(function (g) {
      h += '<h2 class="sec">' + esc(g.g) + '</h2><div class="dl-list">';
      g.items.forEach(function (it) {
        if (!it.ok) return;
        var ext = it.f.split('.').pop().toLowerCase(), i = n++;
        h += '<div class="dl-row"><span class="ext">' + ext.toUpperCase() + '</span><span class="dl-tx"><b>' + esc(it.t) + '</b><small>' + esc(it.d) + '</small></span><span class="dl-act">';
        if (ext === 'pdf' || ext === 'mp4') h += '<button class="btn tiny" data-dview="' + i + '">보기</button>';
        else h += '<span class="dl-na">받아서 열기</span>';
        h += '<a class="btn tiny primary" href="' + esc(it.f) + '" download="' + esc(dlName(it.t, it.f)) + '">받기</a></span></div>';
      });
      h += '</div>';
    });
    h += '<div class="callout">다른 학교 교육에서 만든 주제별 참고자료(PDF·개념 영상)는 <a href="https://univs.mindcanvas.co.kr/ref/" target="_blank" rel="noopener">참고자료 ↗</a>에 있습니다.</div>';
    h += '<div class="callout">모든 실습 자료의 「○○농협」 자료는 가상입니다. 묶음 PDF에는 Word 양식과 영상이 들어가지 않으니, 양식은 ZIP이나 개별 받기로 받으세요.</div>';
    return h;
  }
  function docList() { var a = []; LIB.forEach(function (g) { g.items.forEach(function (it) { if (it.ok) a.push(it); }); }); return a; }
  function docView(i) {
    var it = docList()[i]; if (!it) return;
    var box = document.getElementById('dv'), body = document.getElementById('dv-body'), ext = it.f.split('.').pop().toLowerCase();
    document.getElementById('dv-t').textContent = it.t;
    document.getElementById('dv-open').href = it.f;
    var dl = document.getElementById('dv-dl'); dl.href = it.f; dl.setAttribute('download', dlName(it.t, it.f));
    body.innerHTML = ext === 'mp4' ? '<video src="' + esc(it.f) + '" controls playsinline></video>' : '<iframe src="' + esc(it.f) + '#view=FitH" title="' + esc(it.t) + '"></iframe>';
    box.hidden = false; box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  /* 페이지마다 맨 위 「이 페이지 PDF」 */
  var PGPDF = { cases: 'practice-map', notes: 'day1-notes', notes2: 'day2-notes', notes3: 'day3-notes', notesall: 'all-notes', fb2: 'fb2-feedback', sylweb: 'syllabus-web-prompts', courseapp: 'course-webapp', slides: 'slide-guide', projects: 'ai-projects-guide', concepts: 'ai-concepts', assess: 'assessment-guide', tools: 'tools-guide', present: 'presentation-guide', teams: 'team-starters', day1: 'workbook', day2: 'workbook', day3: 'workbook' };
  function pgBar(cur) {
    var k = cur.indexOf('team-') === 0 ? 'teams' : cur, f = PGPDF[k];
    if (!f) return '';
    f = 'files/acc1216-' + f + '.pdf';
    var it = null; LIB.forEach(function (g) { g.items.forEach(function (x) { if (x.f === f) it = x; }); });
    var t = it ? it.t : '';
    var h = '<div class="pg-dl"><span>📄 ' + (/^day/.test(k) ? '이 날 수업 자료' : '이 페이지 PDF') + ' · <b>' + esc(t) + '</b></span><span class="pg-dl-a">';
    h += '<a class="btn tiny" href="' + f + '" target="_blank" rel="noopener">보기</a><a class="btn tiny primary" href="' + f + '" download="' + esc(dlName(t, f)) + '">받기</a>';
    if (/^day/.test(k)) h += '<a class="btn tiny" href="files/acc1216-textbook-slides.pdf" download="' + esc(dlName('워크숍 교재 슬라이드', 'x.pdf')) + '">교재 슬라이드 받기</a>';
    return h + '<a class="btn tiny" href="#docs">모든 문서 ⇩</a></span></div>';
  }

  function faq() {
    var h = '<p class="eyebrow">도움말</p><h1>자주 묻는 질문</h1><div class="faq">';
    W.faq.forEach(function (q) { h += '<details><summary>' + esc(q[0]) + '</summary><p>' + esc(q[1]) + '</p></details>'; });
    return h + '</div>';
  }

  function render() {
    var v = (location.hash || '#home').slice(1) || 'home';
    try { v = decodeURIComponent(v); } catch (e) {}
    var main = document.getElementById('main'), cur = v, html;
    var m = /^p(\d)-(\d)$/.exec(v);
    if (m) { cur = 'day' + m[1]; }
    var anc = /^(cs-|plan-|pr-|nt-|cg-|n2-|n3-|na-|sg-|sw-|ca-|pj-|fb-)/.test(v) ? v : '';
    if (anc) cur = /^nt-/.test(v) ? 'notes' : /^fb-/.test(v) ? 'fb2' : /^pj-/.test(v) ? 'projects' : /^ca-/.test(v) ? 'courseapp' : /^sw-/.test(v) ? 'sylweb' : /^n2-/.test(v) ? 'notes2' : /^n3-/.test(v) ? 'notes3' : /^na-/.test(v) ? 'notesall' : /^sg-/.test(v) ? 'slides' : /^cg-/.test(v) ? 'concepts' : 'cases';
    if (/^day[123]$/.test(cur)) html = day(+cur.slice(3));
    else if (cur === 'teams' || cur.indexOf('team-') === 0) html = teams(cur.slice(5));
    else if (P[cur]) html = page(cur);
    else if (cur === 'library') html = library();
    else if (cur === 'docs') html = docs();
    else if (cur === 'faq') html = faq();
    else { cur = 'home'; html = home(); }
    if (main.dataset.view !== cur) {
      main.innerHTML = pgBar(cur) + html; main.dataset.view = cur;
      document.title = (cur === 'home' ? '' : (main.querySelector('h1') || {}).textContent + ' · ') + 'AI 융합 워크숍 · 농협대학교';
    }
    document.getElementById('sidebar').innerHTML = nav(cur);
    document.body.classList.remove('nav-open');
    if (anc) {
      var tg = document.getElementById(anc);
      if (tg) { if (tg.tagName === 'DETAILS') tg.open = true; var dd = tg.parentElement && tg.parentElement.closest('details'); while (dd) { dd.open = true; dd = dd.parentElement && dd.parentElement.closest('details'); } tg.scrollIntoView({ block: 'start' }); }
    }
    else if (m) { var el = document.getElementById(v); if (el) el.scrollIntoView({ block: 'start' }); }
    else window.scrollTo(0, 0);
  }

  function toast(t) { var el = document.getElementById('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { el.classList.remove('on'); }, 1800); }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]');
    if (b) {
      var txt = document.getElementById(b.getAttribute('data-copy')).textContent;
      var ok = function () { b.textContent = '복사됨'; toast('복사했습니다. AI 입력창에 붙여 넣으세요.'); setTimeout(function () { b.textContent = '복사'; }, 1500); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(ok, function () { fallback(txt); ok(); });
      else { fallback(txt); ok(); }
      return;
    }
    var dv = e.target.closest('[data-dview]');
    if (dv) { docView(+dv.getAttribute('data-dview')); return; }
    if (e.target.closest('[data-dvclose]')) { var bx = document.getElementById('dv'); bx.hidden = true; document.getElementById('dv-body').innerHTML = ''; return; }
    var q = e.target.closest('.copyable');
    if (q) { fallback(q.textContent); toast('문장을 복사했습니다.'); }
    if (e.target.closest('#menuBtn')) document.body.classList.toggle('nav-open');
  });
  function fallback(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) {} a.remove(); }
  document.addEventListener('change', function (e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-done');
    if (k) { if (e.target.checked) done[k] = 1; else delete done[k]; saveDone(); document.getElementById('sidebar').innerHTML = nav(document.getElementById('main').dataset.view); }
  });
  window.addEventListener('hashchange', render);
  render();
})();
