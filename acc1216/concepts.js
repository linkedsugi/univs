/* 그림으로 보는 AI 개념 8가지 · 1일차(12/16) 수업 그림을 다시 그리고 표현을 확인한 참고자료 페이지 */
(function () {
  var e = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  /* ── 도식 공통 약속: 파란 상자 = 모델, 주황 = 문서, 초록 = 조각, 노랑 = 찾아낸 조각·API 창구 ── */
  var C = {
    ink: '#1f2937', navy: '#243455', muted: '#5f6b7a', line: '#b9c4cf', paper: '#ffffff', soft: '#f1ede4', sky: '#eaf2f5', desk: '#fffdf7',
    blue: '#3f66a8', blueL: '#dce8f7', doc: '#eba45c', docS: '#a0612c', chunk: '#b5cf85', chunkS: '#5d7a2f', hit: '#f7df63', hitS: '#9a7d10',
    role: '#ded7ee', roleS: '#5b4a8b', gold: '#c9a96e', goldL: '#fbf0d6', red: '#b3412f', green: '#4f9d5d'
  };
  var fid = 0;

  /* 글자: '|'로 줄을 나눕니다. y는 첫 줄의 기준선입니다. */
  function T(x, y, s, o) {
    o = o || {};
    var size = o.size || 15, lh = o.lh || Math.round(size * 1.35);
    var attr = ' font-size="' + size + '" font-weight="' + (o.w || 400) + '" fill="' + (o.fill || C.ink) + '" text-anchor="' + (o.a || 'start') + '"' + (o.mono ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : '');
    return String(s).split('|').map(function (ln, i) { return '<text x="' + x + '" y="' + (y + i * lh) + '"' + attr + '>' + e(ln) + '</text>'; }).join('');
  }
  function R(x, y, w, h, fill, stroke, o) {
    o = o || {};
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (o.rx == null ? 10 : o.rx) + '" fill="' + fill + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (o.sw || 2) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') + (o.op ? ' opacity="' + o.op + '"' : '') + '/>';
  }
  /* 상자 + 가운데 글자 (여러 줄은 '|') */
  function B(x, y, w, h, label, o) {
    o = o || {};
    var size = o.size || 15, lines = String(label).split('|'), lh = Math.round(size * 1.35);
    var y0 = y + h / 2 - (lines.length - 1) * lh / 2 + size * 0.36;
    return R(x, y, w, h, o.fill || C.paper, o.stroke || C.line, o) + T(x + w / 2, y0, label, { size: size, w: o.w || 600, fill: o.color || C.ink, a: 'middle', lh: lh });
  }
  /* 모델 상자: 큰 이름 + 작은 설명 */
  function M(x, y, w, h, name, sub, o) {
    o = o || {};
    var s = R(x, y, w, h, C.blue, C.navy, { rx: 18, sw: 2.5 });
    s += T(x + w / 2, y + h / 2 + (sub ? -4 : 8), name, { size: o.size || 22, w: 700, fill: '#fff', a: 'middle' });
    if (sub) s += T(x + w / 2, y + h / 2 + 20, sub, { size: 13, fill: '#dbe6f5', a: 'middle' });
    return s;
  }
  /* 문서 (오른쪽 위가 접힌 종이) */
  function D(x, y, w, h, fill, stroke) {
    var c = Math.min(16, w / 3);
    return '<path d="M' + x + ',' + y + ' h' + (w - c) + ' l' + c + ',' + c + ' v' + (h - c) + ' h' + (-w) + ' z" fill="' + (fill || C.doc) + '" stroke="' + (stroke || C.docS) + '" stroke-width="2" stroke-linejoin="round"/>';
  }
  /* 원통 (DB) */
  function DB(x, y, w, h, label) {
    var r = 12;
    return '<path d="M' + x + ',' + (y + r) + ' a' + w / 2 + ',' + r + ' 0 0 1 ' + w + ',0 v' + (h - 2 * r) + ' a' + w / 2 + ',' + r + ' 0 0 1 ' + (-w) + ',0 z" fill="' + C.navy + '" stroke="' + C.navy + '" stroke-width="2"/>' +
      '<path d="M' + x + ',' + (y + r) + ' a' + w / 2 + ',' + r + ' 0 0 0 ' + w + ',0" fill="none" stroke="#8fa3c4" stroke-width="2"/>' +
      T(x + w / 2, y + h / 2 + 12, label, { size: 15, w: 700, fill: '#fff', a: 'middle' });
  }
  /* 화살표: pts = [[x,y],...]. 끝점은 화살촉의 뾰족한 끝입니다. */
  function A(pts, o) {
    o = o || {};
    var big = !!o.big, len = big ? 20 : 11, col = o.color || C.blue, key = (big ? 'b' : 's') + ({}.hasOwnProperty.call(MK, col) ? MK[col] : 'x');
    var p = pts.map(function (q) { return q.slice(); }), n = p.length;
    var cut = function (a, b) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1; b[0] -= dx / L * len; b[1] -= dy / L * len; };
    cut(p[n - 2], p[n - 1]);
    if (o.both) cut(p[1], p[0]);
    return '<path d="M' + p.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L') + '" fill="none" stroke="' + col + '" stroke-width="' + (big ? 8 : 3) + '"' + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '') +
      ' marker-end="url(#cgm' + fid + key + ')"' + (o.both ? ' marker-start="url(#cgm' + fid + key + 'r)"' : '') + '/>';
  }
  var MK = {}; MK[C.blue] = 'b'; MK[C.muted] = 'm'; MK[C.gold] = 'g'; MK[C.red] = 'r'; MK[C.navy] = 'n';
  function defs() {
    var h = '<defs>';
    Object.keys(MK).forEach(function (col) {
      [['s', 11, 12], ['b', 20, 24]].forEach(function (z) {
        var id = 'cgm' + fid + z[0] + MK[col], L = z[1], Wd = z[2];
        h += '<marker id="' + id + '" markerUnits="userSpaceOnUse" markerWidth="' + L + '" markerHeight="' + Wd + '" refX="0" refY="' + Wd / 2 + '" orient="auto"><path d="M0,0 L' + L + ',' + Wd / 2 + ' L0,' + Wd + ' z" fill="' + col + '"/></marker>';
        h += '<marker id="' + id + 'r" markerUnits="userSpaceOnUse" markerWidth="' + L + '" markerHeight="' + Wd + '" refX="' + L + '" refY="' + Wd / 2 + '" orient="auto"><path d="M' + L + ',0 L0,' + Wd / 2 + ' L' + L + ',' + Wd + ' z" fill="' + col + '"/></marker>';
      });
    });
    return h + '</defs>';
  }
  /* 번호 동그라미 */
  function N(x, y, n) { return '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + C.navy + '"/>' + T(x, y + 5, n, { size: 13, w: 700, fill: '#fff', a: 'middle' }); }
  /* 도식 한 장: build()가 SVG 내용을 돌려줍니다. */
  function FIG(w, h, label, cap, build) {
    fid++;
    var d = defs();
    return '<figure class="cg-fig"><div class="cg-scroll"><svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + e(label) + '" style="min-width:' + Math.round(w * 0.72) + 'px">' + d + build() + '</svg></div><figcaption>' + cap + '</figcaption></figure>';
  }
  /* 책상 위에 놓는 조각 한 줄: kind = role | old | new | ans | doc | hit | tool */
  function K(x, y, w, h, label, kind, o) {
    var st = {
      role: [C.role, C.roleS], old: [C.paper, C.blue], ans: [C.blueL, C.blue], 'new': [C.goldL, C.gold], doc: [C.doc, C.docS], hit: [C.hit, C.hitS], tool: [C.chunk, C.chunkS]
    }[kind];
    o = o || {};
    return B(x, y, w, h, label, { fill: st[0], stroke: st[1], size: o.size || 14, w: 600, rx: 7, sw: kind === 'new' ? 3 : 2, dash: o.dash, op: o.op });
  }

  /* ── 그림 1: 학습 → 모델 → 추론 ── */
  var f1 = FIG(960, 340, '데이터를 학습해 모델을 만들고, 그 모델에 질문하면 추론으로 답이 나옵니다', '그림 1. 만드는 단계(학습)와 쓰는 단계(추론). 가운데의 모델이 두 단계를 잇습니다.', function () {
    var s = R(16, 16, 452, 308, C.soft, 'none', { rx: 16 }) + R(492, 16, 452, 308, C.sky, 'none', { rx: 16 });
    s += T(36, 50, '① 만드는 단계 · 학습 (Training)', { size: 18, w: 700, fill: C.navy }) + T(36, 74, 'AI 회사가 미리 · 몇 달에 걸쳐', { size: 14, fill: C.muted });
    s += T(924, 50, '② 쓰는 단계 · 추론 (Inference)', { size: 18, w: 700, fill: C.navy, a: 'end' }) + T(924, 74, '우리가 질문할 때마다 · 몇 초', { size: 14, fill: C.muted, a: 'end' });
    s += D(48, 122, 76, 92) + D(64, 138, 76, 92) + D(80, 154, 76, 92);
    s += T(102, 272, '데이터', { size: 17, w: 700, a: 'middle' }) + T(102, 292, '글 · 코드 · 이미지', { size: 13, fill: C.muted, a: 'middle' });
    s += A([[176, 185], [372, 185]], { big: 1 }) + T(270, 164, '학습', { size: 18, w: 700, fill: C.blue, a: 'middle' });
    s += M(380, 125, 200, 120, '모델', '학습으로 얻은 지능');
    s += B(712, 112, 200, 56, '질문 (프롬프트)', { stroke: C.blue, size: 16 }) + A([[712, 142], [586, 164]]);
    s += B(712, 204, 200, 56, '답', { fill: C.blueL, stroke: C.blue, size: 16 }) + A([[586, 208], [712, 230]]);
    s += T(648, 194, '추론', { size: 18, w: 700, fill: C.blue, a: 'middle' });
    s += T(448, 308, '학습이 끝난 날 이후의 일은 모릅니다', { size: 14, fill: C.muted, a: 'end' }) + T(718, 308, '쓰는 동안 모델 자체는 바뀌지 않습니다', { size: 14, fill: C.muted, a: 'middle' });
    return s;
  });

  /* ── 그림 2: 프롬프트 → 모델 → 답변 ── */
  var f2 = FIG(960, 250, '프롬프트가 모델에 들어가고 답변이 나옵니다', '그림 2. 추론 한 번을 확대한 모습. 이 뒤의 모든 그림은 이 그림에 무엇을 더하는지로 읽습니다.', function () {
    var s = R(30, 62, 252, 118, C.paper, C.line) + T(50, 94, '프롬프트', { size: 16, w: 700, fill: C.navy }) + T(50, 126, '「조합원에게 보낼 대출|안내문을 써 줘」', { size: 16 });
    s += A([[292, 121], [372, 121]], { big: 1 });
    s += M(380, 50, 210, 142, '모델 (LLM)', 'GPT · Claude · Gemini');
    s += A([[598, 121], [678, 121]], { big: 1 });
    s += R(688, 62, 244, 118, C.blueL, C.blue) + T(708, 94, '답변', { size: 16, w: 700, fill: C.navy }) + T(708, 126, '「조합원 여러분께|알려 드립니다 …」', { size: 16 });
    s += T(480, 230, '모델은 다음에 올 말을 확률로 하나씩 골라 이어 씁니다. 같은 질문에도 답이 조금씩 달라집니다.', { size: 14, fill: C.muted, a: 'middle' });
    return s;
  });

  /* ── 그림 3: 대화가 쌓이는 방식 ── */
  var f3 = FIG(960, 460, '질문할 때마다 역할 지시와 지난 대화 전체가 다시 모델에게 보내집니다', '그림 3. 모델은 지난 대화를 기억하지 않습니다. 앱이 매번 처음부터 다시 보냅니다.', function () {
    var s = T(96, 30, '앱이 모델에게 보내는 것 (매번 전부)', { size: 15, w: 700, fill: C.navy }) + T(850, 30, '받는 답', { size: 15, w: 700, fill: C.navy, a: 'middle' });
    s += '<line x1="604" y1="48" x2="604" y2="400" stroke="' + C.red + '" stroke-width="2.5" stroke-dasharray="7 6"/>' + T(604, 30, '책상(컨텍스트 창)의 끝', { size: 13, w: 700, fill: C.red, a: 'middle' });
    var rows = [['1회', ['P1'], 'A1'], ['2회', ['P1', 'A1', 'P2'], 'A2'], ['3회', ['P1', 'A1', 'P2', 'A2', 'P3'], 'A3']];
    rows.forEach(function (r, i) {
      var y = 60 + i * 88, x = 96;
      s += T(30, y + 30, r[0], { size: 16, w: 700, fill: C.navy });
      s += K(x, y, 76, 48, '역할', 'role'); x += 82;
      r[1].forEach(function (b, j) { s += K(x, y, 58, 48, b, j === r[1].length - 1 ? 'new' : (b.charAt(0) === 'A' ? 'ans' : 'old'), { size: 15 }); x += 64; });
      s += A([[x + 4, y + 24], [650, y + 24]]) + M(656, y, 100, 48, '모델', '', { size: 16 }) + A([[762, y + 24], [812, y + 24]]) + K(820, y, 60, 48, r[2], 'ans', { size: 15 });
    });
    var y4 = 324, x4 = 96;
    s += T(30, y4 + 30, '10회', { size: 16, w: 700, fill: C.navy }) + K(x4, y4, 76, 48, '역할', 'role'); x4 += 82;
    [['P1', 'old', 1], ['A1', 'ans', 1], ['P2', 'old', 0], ['A2', 'ans', 0], ['…', 'old', 0], ['P9', 'old', 0], ['A9', 'ans', 0], ['P10', 'new', 0]].forEach(function (b) {
      s += K(x4, y4, 46, 48, b[0], b[1], b[2] ? { dash: '5 4', op: 0.45, size: 14 } : { size: 14 }); x4 += 52;
    });
    s += A([[x4 + 4, y4 + 24], [650, y4 + 24]]) + M(656, y4, 100, 48, '모델', '', { size: 16 }) + A([[762, y4 + 24], [812, y4 + 24]]) + K(820, y4, 60, 48, 'A10', 'ans', { size: 14 });
    s += T(178, y4 + 70, '↑ 책상이 차면 오래된 대화부터 잘리거나 요약됩니다', { size: 13, w: 600, fill: C.red });
    var ly = 426;
    s += K(96, ly, 26, 20, '', 'role') + T(130, ly + 15, '역할 = 앱이 맨 앞에 넣는 지시(시스템 프롬프트)', { size: 13 });
    s += K(446, ly, 26, 20, '', 'old') + K(476, ly, 26, 20, '', 'ans') + T(510, ly + 15, '다시 보내는 지난 질문(P)·답(A)', { size: 13 });
    s += K(742, ly, 26, 20, '', 'new') + T(776, ly + 15, '이번에 새로 쓴 질문', { size: 13 });
    return s;
  });

  /* ── 그림 4: 파일 첨부 ── */
  var f4 = FIG(960, 392, '첨부한 파일은 글자로 바뀌어 프롬프트와 함께 책상 위에 통째로 올라갑니다', '그림 4. 파일 첨부는 파일의 내용을 책상(컨텍스트 창)에 통째로 올리는 일입니다.', function () {
    var s = T(46, 38, '컨텍스트 창 (책상) · 모델이 이번 답을 쓸 때 읽는 전부', { size: 15, w: 700, fill: C.navy });
    s += R(30, 50, 566, 170, C.desk, C.navy, { rx: 14 });
    s += K(46, 80, 70, 110, '역할', 'role') + K(124, 80, 92, 110, '지난|대화', 'ans') + K(224, 80, 250, 110, '첨부 파일의 내용|(글자로 바뀌어 통째로)', 'doc', { size: 15 }) + K(482, 80, 98, 110, '이번|질문', 'new');
    s += A([[604, 135], [662, 135]], { big: 1 }) + M(670, 75, 140, 120, '모델') + A([[816, 135], [852, 135]]) + K(858, 105, 82, 60, '답', 'ans', { size: 16 });
    s += D(250, 252, 58, 72) + D(264, 264, 58, 72) + D(278, 276, 58, 72) + A([[293, 248], [293, 196]], { color: C.docS }) + T(170, 300, 'PDF · 한글', { size: 13, fill: C.muted, a: 'middle' }) + T(170, 318, '엑셀 · 이미지', { size: 13, fill: C.muted, a: 'middle' });
    s += T(400, 284, '100쪽 × 1,000개 = 10만 쪽 → 책상의 약 130배', { size: 17, w: 700, fill: C.red }) + T(400, 308, '통째로는 올릴 수 없습니다. 그래서 다음 그림(RAG)이 필요합니다.', { size: 14 });
    s += R(30, 352, 900, 18, C.soft, C.line, { rx: 5, sw: 1 }) + R(30, 352, 117, 18, C.doc, C.docS, { rx: 5, sw: 1 });
    s += T(156, 366, '100쪽 파일 1개 ≈ 책상의 13%', { size: 13, w: 600 }) + T(930, 366, '책상 전체 = 100만 토큰 (한글 약 770쪽, 어림)', { size: 13, fill: C.muted, a: 'end' });
    return s;
  });

  /* ── 그림 5-1: RAG 준비(인덱싱) ── */
  var f5a = FIG(960, 250, '문서를 조각으로 자르고, 조각마다 벡터로 바꿔 벡터 DB에 저장합니다', '그림 5-1. 준비: 문서 → 조각 → 벡터 → 벡터 DB. 자료를 넣을 때 한 번만 합니다.', function () {
    var s = R(10, 10, 940, 230, C.soft, 'none', { rx: 16 }) + T(30, 42, '준비 · 인덱싱 (자료를 넣을 때 한 번)', { size: 17, w: 700, fill: C.navy });
    s += D(40, 74, 66, 86) + D(54, 88, 66, 86) + D(68, 102, 66, 86) + T(88, 220, '문서 1,000개', { size: 14, w: 700, a: 'middle' });
    s += A([[150, 132], [206, 132]]) + N(178, 110, '1') + T(178, 162, '자르기', { size: 13, w: 600, a: 'middle' });
    for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) s += R(214 + c * 50, 78 + r * 28, 44, 20, C.chunk, C.chunkS, { rx: 4, sw: 1.5 });
    s += T(286, 220, '조각(청크) 50만 개', { size: 14, w: 700, a: 'middle' });
    s += A([[372, 132], [428, 132]]) + N(400, 110, '2') + T(400, 162, '임베딩', { size: 13, w: 600, a: 'middle' });
    s += R(436, 70, 310, 124, C.paper, C.line);
    s += T(452, 98, 'V1 = ( 0.12, −0.83, 0.40, … )', { size: 14, mono: 1 }) + T(452, 124, 'V2 = ( 0.75, 0.02, −0.31, … )', { size: 14, mono: 1 }) + T(452, 148, '⋮', { size: 14 }) + T(452, 178, 'V500,000 = ( −0.44, 0.19, … )', { size: 14, mono: 1 });
    s += T(591, 220, '조각마다 숫자 묶음(벡터) 하나', { size: 14, w: 700, a: 'middle' });
    s += A([[754, 132], [804, 132]]) + N(779, 110, '3') + T(779, 162, '저장', { size: 13, w: 600, a: 'middle' });
    s += DB(812, 76, 118, 112, '벡터 DB') + T(871, 220, '벡터를 모아 둔 곳', { size: 14, w: 700, a: 'middle' });
    return s;
  });

  /* ── 그림 5-2: RAG 질문할 때 ── */
  var f5b = FIG(960, 300, '질문을 벡터로 바꿔 가까운 조각을 찾고, 그 조각을 프롬프트에 붙여 모델이 답합니다', '그림 5-2. 질문할 때: 관련 있는 조각 몇 개만 찾아 책상에 올립니다.', function () {
    var s = R(10, 10, 940, 280, C.sky, 'none', { rx: 16 }) + T(30, 42, '질문할 때 (매번 · 몇 초)', { size: 17, w: 700, fill: C.navy });
    s += B(30, 98, 152, 84, '질문|「연체 이자는|어떻게 계산?」', { stroke: C.gold, fill: C.goldL, size: 14, sw: 3 });
    s += A([[188, 140], [228, 140]]) + N(208, 118, '4');
    s += B(236, 110, 172, 60, 'Vq = ( 0.10, −0.80,|0.42, … )', { size: 13, w: 500 });
    s += A([[414, 140], [454, 140]]) + N(434, 118, '5');
    s += DB(462, 84, 112, 112, '벡터 DB');
    s += A([[580, 140], [622, 140]]) + N(601, 118, '6');
    s += T(705, 62, '프롬프트 (책상)', { size: 13, w: 700, fill: C.navy, a: 'middle' }) + R(630, 70, 150, 156, C.desk, C.navy, { rx: 12 });
    s += K(642, 80, 126, 24, '역할', 'role', { size: 13 }) + K(642, 110, 126, 24, '조각 12', 'hit', { size: 13 }) + K(642, 138, 126, 24, '조각 3,407', 'hit', { size: 13 }) + K(642, 166, 126, 24, '조각 88,120', 'hit', { size: 13 }) + K(642, 194, 126, 24, '질문', 'new', { size: 13 });
    s += A([[786, 104], [818, 104]]) + N(802, 82, '7');
    s += M(826, 70, 112, 70, '모델', '', { size: 18 }) + A([[882, 146], [882, 172]]) + K(826, 178, 112, 54, '답 + 출처|[문서 12 · 34쪽]', 'ans', { size: 13 });
    s += T(30, 256, '④ 질문도 벡터로 바꿈   ⑤ 숫자가 가까운 조각을 찾음   ⑥ 찾은 조각을 질문과 함께 책상에 올림   ⑦ 모델이 조각을 읽고 답함', { size: 13.5 });
    s += T(30, 278, '뜻이 비슷한 글은 숫자도 가깝습니다. 그래서 낱말이 똑같지 않아도 관련 조각을 찾습니다.', { size: 13.5, fill: C.muted });
    return s;
  });

  /* ── 그림 6: 회사 앱 vs API 키로 만든 내 앱 ── */
  function appWin(x, y, title, fill, stroke) {
    var s = T(x + 165, y + 222, title, { size: 15, w: 700, fill: C.navy, a: 'middle' }) + R(x, y, 330, 196, C.paper, C.line, { rx: 12 });
    s += B(x + 12, y + 12, 82, 172, '지난|대화|목록', { fill: fill, stroke: stroke, size: 14 });
    s += B(x + 102, y + 12, 216, 112, '결과 창', { fill: fill, stroke: stroke, size: 16 });
    s += B(x + 102, y + 132, 216, 52, '프롬프트 입력', { fill: fill, stroke: stroke, size: 15 });
    return s;
  }
  var f6 = FIG(960, 484, '회사가 만든 채팅 앱과 API 키로 만든 내 앱이 같은 모델을 부릅니다', '그림 6. 화면(앱)과 모델은 따로 있습니다. API는 내 앱이 모델을 부르는 창구입니다.', function () {
    var s = R(290, 16, 380, 186, '#eef3f7', C.line, { rx: 70, dash: '8 6' }) + T(480, 44, 'AI 회사의 서버 (클라우드)', { size: 14, w: 600, fill: C.muted, a: 'middle' });
    s += M(385, 58, 190, 100, '모델', 'GPT · Claude · Gemini');
    s += B(425, 142, 110, 36, 'API 창구', { fill: C.hit, stroke: C.hitS, size: 15, w: 700, rx: 8 });
    s += appWin(40, 246, '회사가 만든 앱 (ChatGPT · Claude · Gemini)', '#cfe0ae', C.chunkS);
    s += appWin(590, 246, '내가 만든 앱 (예: 규정 챗봇)', '#f6cfa3', C.docS);
    s += '<path d="M385,108 C250,108 205,160 205,224" fill="none" stroke="' + C.blue + '" stroke-width="3" marker-end="url(#cgm' + fid + 'sb)" marker-start="url(#cgm' + fid + 'sbr)"/>';
    s += T(60, 150, '회사가 직접 연결', { size: 14, w: 700, fill: C.navy }) + T(60, 172, '구독(월정액)으로 이용', { size: 14, fill: C.muted });
    s += A([[480, 180], [480, 212], [755, 212], [755, 246]], { both: 1 });
    s += T(700, 150, 'API 키로 연결', { size: 14, w: 700, fill: C.navy }) + T(700, 172, '쓴 만큼(토큰) 요금', { size: 14, fill: C.muted }) + T(700, 194, '키는 서버 쪽에만 보관', { size: 14, fill: C.muted });
    return s;
  });

  /* ── 그림 7: 에이전트와 MCP ── */
  var f7 = FIG(960, 470, '에이전트가 같은 모양의 MCP 창구를 통해 여러 식당, 곧 외부 서비스에 주문합니다', '그림 7. 식당 = 외부 서비스(도구), 파란 창구 = MCP. 창구 모양이 같아서 어느 식당이든 같은 방법으로 주문합니다.', function () {
    var s = T(170, 78, '프롬프트 (목표)', { size: 15, w: 600, a: 'middle' }) + A([[50, 100], [292, 100]], { big: 1 });
    s += R(300, 34, 360, 132, C.blue, C.navy, { rx: 18, sw: 2.5 }) + T(480, 82, '에이전트', { size: 24, w: 700, fill: '#fff', a: 'middle' }) + T(480, 110, '모델 + 도구 + 반복', { size: 15, w: 600, fill: '#fff', a: 'middle' }) + T(480, 138, '생각 → 도구 사용 → 결과 확인 → 다시 생각', { size: 13, fill: '#dbe6f5', a: 'middle' });
    s += A([[668, 100], [910, 100]], { big: 1 }) + T(790, 78, '결과 (답 · 파일 · 처리)', { size: 15, w: 600, a: 'middle' });
    s += T(34, 262, 'MCP', { size: 26, w: 800, fill: C.navy }) + T(34, 286, '같은 모양의|주문 창구', { size: 13, fill: C.muted });
    var shops = [[150, '식당 1', '메일'], [320, '식당 2', '캘린더'], [490, '식당 3', '문서 보관함'], [760, '식당 N', '학사 시스템']];
    shops.forEach(function (p, i) {
      var x = p[0];
      s += A([[[384, 448, 512, 600][i], 168], [x + 75, 234]], { both: 1 });
      s += R(x, 236, 150, 26, C.blue, C.navy, { rx: 6 }) + T(x + 75, 254, 'MCP 창구', { size: 13, w: 700, fill: '#fff', a: 'middle' });
      s += R(x, 262, 150, 66, C.green, C.navy, { rx: 6 }) + T(x + 75, 291, p[1], { size: 18, w: 700, fill: '#fff', a: 'middle' }) + T(x + 75, 314, p[2], { size: 13, fill: '#eaf6ec', a: 'middle' });
    });
    s += T(700, 302, '…', { size: 30, w: 700, fill: C.muted, a: 'middle' });
    s += B(150, 362, 240, 46, '메뉴판 = 도구 목록과 설명', { size: 14 }) + B(405, 362, 190, 46, '주문서 = 도구 호출', { size: 14 }) + B(610, 362, 300, 46, '음식 = 실행 결과 (책상에 올라옴)', { size: 14 });
    s += T(530, 440, '에이전트는 메뉴판을 읽고 필요한 식당에 주문서를 씁니다. 실제 주문은 앱이 대신 넣습니다.', { size: 14, fill: C.muted, a: 'middle' });
    return s;
  });

  /* ── 그림 8: GitHub 저장소 ── */
  var f8 = FIG(960, 400, 'GitHub 저장소를 Claude Code, Codex, Google AI Studio가 함께 쓰고, 저장소에서 Vercel로 배포됩니다', '그림 8. 저장소는 코드와 변경 이력을 두는 한곳입니다. 어느 도구에서든 받아서 이어 만들고 다시 올립니다.', function () {
    var s = R(150, 20, 600, 164, '#4a4f57', 'none', { rx: 18 }) + T(450, 52, 'GitHub', { size: 20, w: 700, fill: '#fff', a: 'middle' });
    s += R(176, 68, 548, 98, '#15181d', 'none', { rx: 8 }) + T(196, 98, '저장소 (Repository)', { size: 17, w: 700, fill: '#fff' });
    s += '<line x1="206" y1="134" x2="386" y2="134" stroke="#fff" stroke-width="2.5"/>';
    [206, 266, 326, 386].forEach(function (x, i) { s += '<circle cx="' + x + '" cy="134" r="8" fill="' + (i === 3 ? C.hit : '#fff') + '"/>'; });
    s += T(410, 139, '커밋 = 설명이 붙은 저장 지점', { size: 13.5, fill: '#d6dce4' });
    s += A([[756, 102], [806, 102]], { color: C.muted }) + B(812, 66, 128, 72, 'Vercel|자동 배포', { size: 15 }) + T(876, 162, '→ 웹 주소', { size: 13, fill: C.muted, a: 'middle' });
    s += A([[165, 296], [330, 186]], { both: 1 }) + A([[450, 296], [450, 186]], { both: 1 }) + A([[735, 296], [570, 186]], { both: 1 });
    s += T(52, 232, '올리기 (push) ↑', { size: 13.5, w: 600, fill: C.navy }) + T(52, 252, '받기 (pull) ↓', { size: 13.5, w: 600, fill: C.navy });
    s += B(50, 298, 230, 84, 'Claude Code|내 컴퓨터 폴더', { fill: '#f3c44a', stroke: C.navy, size: 17, w: 700 });
    s += B(335, 298, 230, 84, 'Codex|ChatGPT', { fill: '#c5c9cf', stroke: C.navy, size: 17, w: 700 });
    s += B(620, 298, 230, 84, 'Google AI Studio|빌드', { fill: '#7a9fde', stroke: C.navy, size: 17, w: 700 });
    return s;
  });

  /* ── 그림 9: 한 장으로 보기 ── */
  var f9 = FIG(960, 462, '여덟 개념이 한 그림에서 어디에 놓이는지 보여 주는 지도', '한 장으로 보기. 동그라미 숫자는 위 그림 번호입니다.', function () {
    var s = R(20, 20, 716, 328, C.paper, C.navy, { rx: 18 }) + T(42, 50, '앱 (하네스) ⑥ · 회사가 만든 앱, 또는 API로 만든 내 앱', { size: 15, w: 700, fill: C.navy });
    s += R(40, 66, 390, 264, C.desk, C.gold, { rx: 14, sw: 3 }) + T(58, 92, '컨텍스트 창 (책상)', { size: 14, w: 700, fill: C.navy });
    [['역할 · 규칙 ③', 'role'], ['지난 대화 ③', 'ans'], ['첨부 파일 ④', 'doc'], ['찾아온 조각 ⑤', 'hit'], ['도구 결과 ⑦', 'tool'], ['이번 질문 ②', 'new']].forEach(function (b, i) { s += K(58, 104 + i * 36, 354, 30, b[0], b[1]); });
    s += A([[438, 198], [490, 198]], { big: 1 }) + M(498, 134, 210, 128, '모델 ①②', '학습된 지능 · 추론');
    s += A([[744, 198], [776, 198]], { big: 1 }) + K(784, 164, 156, 68, '답 · 결과', 'ans', { size: 17 });
    s += DB(60, 372, 150, 78, '벡터 DB ⑤') + A([[135, 372], [135, 336]]);
    s += B(250, 376, 250, 60, '도구 · 서비스 ⑦|MCP 창구로 연결', { fill: C.green, stroke: C.navy, color: '#fff', size: 15 }) + A([[330, 376], [330, 336]], { both: 1 });
    s += B(560, 376, 250, 60, 'GitHub 저장소 ⑧|앱의 코드와 변경 이력', { fill: '#4a4f57', stroke: C.navy, color: '#fff', size: 15 }) + A([[640, 376], [640, 354]], { color: C.muted, dash: '5 4' });
    return s;
  });

  /* ── 본문 ── */
  var SEC = [
    ['cg-1', '학습 → 모델 → 추론'], ['cg-2', '프롬프트 → 모델 → 답변'], ['cg-3', '대화가 쌓이는 방식'], ['cg-4', '파일 첨부'],
    ['cg-5', 'RAG'], ['cg-6', '앱과 API'], ['cg-7', '에이전트와 MCP'], ['cg-8', 'GitHub 저장소']
  ];
  var sec = function (i, claim) { return '<h2 class="sec cg-h" id="' + SEC[i][0] + '"><span class="cg-no">' + (i + 1) + '</span>' + e(SEC[i][1]) + '</h2><p class="cg-claim">' + claim + '</p>'; };
  var exact = function (items) { return '<div class="cg-exact"><b>정확히 말하면</b><ul>' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; };
  var next = function (q, to) { return '<p class="cg-next"><span>여기서 생기는 질문</span>' + q + ' <a href="#' + SEC[to][0] + '">그림 ' + (to + 1) + '</a></p>'; };
  var VIDEO = {
    chat: { src: 'files/acc1216-anim-chat-context.mp4', poster: 'assets/concepts/anim-chat-context.jpg', cap: '움직이는 그림 (1분 29초, 소리 없음) 대화가 쌓이는 방식: 앱이 매번 처음부터 전부 다시 보내고, 책상이 차면 오래된 대화부터 밀려납니다.' },
    rag: { src: 'files/acc1216-anim-rag.mp4', poster: 'assets/concepts/anim-rag.jpg', cap: '움직이는 그림 (1분 33초, 소리 없음) RAG: 문서를 조각으로 잘라 숫자로 바꿔 두고, 질문과 가까운 조각만 꺼내 책상에 올립니다. 화면의 숫자와 규정 이름은 예시입니다.' }
  };
  var vid = function (k) { var v = VIDEO[k]; return v ? '<figure class="cg-fig cg-vid"><video controls preload="metadata" playsinline src="' + e(v.src) + '"' + (v.poster ? ' poster="' + e(v.poster) + '"' : '') + '></video><figcaption>' + e(v.cap) + '</figcaption></figure>' : ''; };

  var h = '';
  h += '<p class="callout" style="margin-top:0">1일차 수업에서 강사가 그려 가며 설명한 그림 8장을 다시 그리고, 표현을 공식 문서로 확인해 다듬었습니다(2026. 12. 16. 확인). 순서대로 읽으면 앞 그림에서 생긴 질문이 다음 그림으로 이어집니다. 예시는 모두 가상 「○○농협」 자료입니다.</p>';

  h += '<div class="cg-map">' +
    '<div><b>가. 모델 하나를 이해하기</b><a href="#cg-1"><span>1</span>학습 → 모델 → 추론</a><a href="#cg-2"><span>2</span>프롬프트 → 모델 → 답변</a></div>' +
    '<div><b>나. 모델에게 무엇을 보여 줄까</b><a href="#cg-3"><span>3</span>대화가 쌓이는 방식</a><a href="#cg-4"><span>4</span>파일 첨부</a><a href="#cg-5"><span>5</span>RAG (찾아서 붙이기)</a></div>' +
    '<div><b>다. 모델을 어디서 어떻게 쓸까</b><a href="#cg-6"><span>6</span>앱과 API</a><a href="#cg-7"><span>7</span>에이전트와 MCP</a><a href="#cg-8"><span>8</span>GitHub 저장소</a></div>' +
    '</div>';
  h += '<p class="cg-legend"><span><i style="background:' + C.blue + '"></i>파란 상자 = 모델</span><span><i style="background:' + C.role + ';border-color:' + C.roleS + '"></i>보라 = 역할 지시</span><span><i style="background:' + C.goldL + ';border-color:' + C.gold + '"></i>금색 테두리 = 이번 질문</span><span><i style="background:' + C.doc + ';border-color:' + C.docS + '"></i>주황 = 문서(파일)</span><span><i style="background:' + C.chunk + ';border-color:' + C.chunkS + '"></i>초록 = 문서를 자른 조각</span><span><i style="background:' + C.hit + ';border-color:' + C.hitS + '"></i>노랑 = 찾아낸 조각 · API 창구</span></p>';
  h += '<p class="note">모든 그림에 같은 색 약속을 씁니다. 「책상」은 컨텍스트 창을 가리키는 비유입니다(<a href="#nt-ai">1일차 참고 노트 2장</a>과 같은 표현).</p>';

  /* 1 */
  h += sec(0, 'AI는 <b>만드는 단계(학습)</b>와 <b>쓰는 단계(추론)</b>가 따로 있습니다.');
  h += f1;
  h += '<p><b>학습</b>은 아주 많은 데이터를 읽혀 모델을 만드는 일입니다. AI 회사가 큰 비용을 들여 미리 해 둡니다. 결과물인 <b>모델</b>은 데이터에서 익힌 규칙이 담긴 숫자 묶음이고, 수업에서는 이것을 「지능」이라고 불렀습니다. <b>추론</b>은 완성된 모델에 질문을 넣어 답을 받는 일입니다. 우리가 ChatGPT·Claude·Gemini에 질문할 때 일어나는 일은 모두 추론입니다.</p>';
  h += exact([
    '모델은 학습이 끝난 시점까지만 압니다(지식 기준일). 그 뒤의 일은 검색 결과나 자료를 함께 넣어 줘야 답할 수 있습니다.',
    '내가 대화하는 동안 모델이 그 자리에서 더 똑똑해지지는 않습니다. 대화 중에 내 말을 「기억하는 것처럼」 보이는 이유는 그림 3에 있습니다.',
    '대화 내용을 회사가 다음 모델의 학습에 쓰는지는 별개의 문제입니다. 서비스와 요금제의 설정에 따라 다르므로, 업무 자료를 넣기 전에 데이터 사용 설정을 확인합니다.',
    '영어로는 Training(학습)과 Inference(추론)라고 씁니다.'
  ]);
  h += next('추론 한 번을 가까이에서 보면 어떤 모습일까요?', 1);

  /* 2 */
  h += sec(1, '추론 한 번은 <b>프롬프트가 들어가고 답변이 나오는 것</b>이 전부입니다.');
  h += f2;
  h += '<p>모델은 받은 글 뒤에 이어질 말을 확률로 하나씩 골라 씁니다. 그래서 같은 질문에도 답이 조금씩 달라지고, 근거 자료가 없으면 그럴듯하지만 틀린 답(환각)이 나올 수 있습니다. 모델이 볼 수 있는 것은 <b>이번에 들어온 글뿐</b>입니다. 뒤에 나오는 대화 이어 가기, 파일 첨부, RAG, MCP는 모두 「이 입력에 무엇을 더 넣을 것인가」에 대한 답입니다.</p>';
  h += exact([
    '수업 그림에는 「GPT」라고 썼지만 Claude·Gemini 같은 다른 회사의 모델도 같은 구조입니다. 이런 모델을 묶어 LLM(대규모 언어 모델)이라고 합니다.',
    '모델이 글을 읽고 쓰는 단위를 토큰이라고 합니다. 한글 A4 한 쪽은 대략 1,300토큰 안팎입니다(문서에 따라 다름).'
  ]);
  h += next('한 번 묻고 끝나지 않습니다. 이어지는 대화는 어떻게 처리될까요?', 2);

  /* 3 */
  h += sec(2, '모델은 지난 대화를 기억하지 않습니다. <b>앱이 매번 처음부터 전부 다시 보냅니다.</b>');
  h += f3;
  h += vid('chat');
  h += '<p>두 번째 질문 P2를 보내면 앱은 「역할 + P1 + A1 + P2」를 한 덩어리로 모델에게 보냅니다. 세 번째에는 「역할 + P1 + A1 + P2 + A2 + P3」입니다. 모델은 매번 이 전체를 처음 보는 글처럼 읽고 답합니다. 대화가 이어지는 것처럼 느껴지는 것은 앱이 지난 대화를 쌓아 다시 보내 주기 때문입니다.</p>';
  h += '<p><b>역할</b>은 앱이 맨 앞에 넣는 지시입니다(시스템 프롬프트). 「당신은 ○○농협 상담 도우미입니다. 규정에 없는 내용은 답하지 마세요」 같은 글이고, 사용자 화면에는 보이지 않습니다.</p>';
  h += '<table class="t"><tr><th>이 그림에서 나오는 결과</th><th>이렇게 씁니다</th></tr>' +
    '<tr><td>대화가 길수록 매번 읽는 양이 늘어 느려지고, API라면 비용도 늘어납니다.</td><td>주제가 바뀌면 새 대화를 엽니다.</td></tr>' +
    '<tr><td>책상(컨텍스트 창)이 차면 앱이 오래된 대화를 잘라 내거나 요약합니다. 앞에서 정한 조건을 모델이 놓치기 시작합니다.</td><td>중요한 조건은 다시 적어 줍니다. 긴 작업은 중간 정리본을 만들어 새 대화에 붙여 넣습니다.</td></tr>' +
    '<tr><td>앞의 틀린 답도 계속 다시 읽힙니다.</td><td>방향이 틀어졌으면 고쳐 달라고 거듭하기보다 새 대화에서 다시 시작합니다.</td></tr></table>';
  h += exact([
    '수업 그림의 「P2 + (role + P1 + A1)」는 내용은 맞고, 실제로 보내는 순서는 역할이 맨 앞, 새 질문이 맨 뒤입니다.',
    '책상이 찼을 때 잘라 내는지 요약하는지는 제품마다 다릅니다.',
    '「메모리」 기능도 같은 원리입니다. 앱이 따로 적어 둔 메모를 골라 책상 위에 다시 올려 주는 것이고, 모델 자체가 기억하는 것은 아닙니다.'
  ]);
  h += next('지난 대화 말고, 내가 가진 자료를 모델에게 보여 주려면 어떻게 할까요?', 3);

  /* 4 */
  h += sec(3, '파일 첨부는 <b>파일의 내용을 책상 위에 통째로 올리는 일</b>입니다.');
  h += f4;
  h += '<p>첨부한 PDF·한글·엑셀 파일은 글자(또는 이미지)로 바뀌어 프롬프트와 함께 모델에게 들어갑니다. 모델이 그 자료를 「배운」 것이 아니고, 이번 답을 쓰는 동안 책상에 펴 놓고 읽는 것입니다. 그래서 새 대화를 열면 다시 첨부해야 하고, 같은 대화 안에서는 질문할 때마다 파일 내용이 다시 읽힙니다(그림 3).</p>';
  h += '<p>책상의 크기는 모델마다 정해져 있습니다. 예를 들어 Claude의 Sonnet 5.5·Opus 5.5는 100만 토큰이고, 한글 문서로 어림하면 770쪽쯤입니다. 100쪽짜리 파일 몇 개는 올라가지만 규정집 1,000개는 올라가지 않습니다.</p>';
  h += exact([
    '쪽수 환산은 어림입니다. 표·그림이 많은 문서, 스캔한 문서는 훨씬 많이 차지하거나 글자를 제대로 읽지 못합니다.',
    '책상에 올라간다고 해서 끝까지 똑같이 꼼꼼히 읽는 것은 아닙니다. 자료가 많을수록 가운데 부분을 놓치는 일이 늘어납니다. 필요한 부분만 올리는 편이 답이 좋습니다.',
    '채팅 앱에 따라서는 큰 파일을 올리면 통째로 넣지 않고 그림 5의 방식(찾아서 붙이기)으로 자동 처리하기도 합니다.',
    'API로 쓰면 읽은 만큼 요금이 듭니다. 100쪽 파일(약 13만 토큰)을 Sonnet 5.5에 한 번 읽히면 입력 요금이 약 0.26달러(약 350원)이고, 같은 대화에서 열 번 질문하면 열 번 읽힙니다(캐시 할인 적용 전 계산).'
  ]);
  h += next('자료가 책상보다 훨씬 크면 어떻게 할까요?', 4);

  /* 5 */
  h += sec(4, 'RAG는 자료 전체를 올리지 않고 <b>질문과 관련 있는 조각만 찾아서 올리는</b> 방법입니다.');
  h += '<p>RAG(Retrieval-Augmented Generation, 검색 증강 생성)는 두 단계입니다. 자료를 넣을 때 한 번 하는 <b>준비</b>와, 질문할 때마다 하는 <b>찾아서 붙이기</b>입니다.</p>';
  h += f5a + f5b;
  h += vid('rag');
  h += '<ol class="steps"><li><b>자르기</b> 문서를 몇 문단 크기의 조각(청크)으로 나눕니다. 100쪽 문서 1,000개를 쪽당 5조각으로 자르면 50만 조각입니다.</li>' +
    '<li><b>임베딩</b> 조각마다 뜻을 나타내는 숫자 묶음(벡터)으로 바꿉니다. 숫자는 보통 수백~수천 개이고, 뜻이 비슷한 글은 숫자도 가깝습니다.</li>' +
    '<li><b>저장</b> 벡터와 원래 조각을 벡터 DB에 넣어 둡니다. 여기까지를 인덱싱이라고 합니다.</li>' +
    '<li><b>질문도 벡터로</b> 질문이 들어오면 같은 방법으로 벡터로 바꿉니다.</li>' +
    '<li><b>찾기</b> 벡터 DB에서 질문 벡터와 가까운 조각을 몇 개(보통 3~10개) 꺼냅니다. 50만 조각에서 찾는 데 보통 1초가 걸리지 않습니다.</li>' +
    '<li><b>붙이기</b> 꺼낸 조각을 질문과 함께 책상에 올립니다. 그림 4와 같은 일이고, 올리는 양만 줄었습니다.</li>' +
    '<li><b>답하기</b> 모델이 조각을 읽고 답합니다. 어느 문서 몇 쪽에서 왔는지 출처를 함께 보여 줄 수 있습니다.</li></ol>';
  h += '<table class="t"><tr><th>쓰는 방법</th><th>어떻게</th><th>맞는 경우 · 한계</th></tr>' +
    '<tr><td><b>방법 1</b><br>Gemini 노트북(NotebookLM)</td><td>노트북을 만들고 자료를 올린 뒤 질문합니다. 자르기·찾기·출처 표시를 도구가 알아서 합니다.</td><td>가장 빠릅니다. 노트북 하나에 넣는 자료 수에 한도가 있습니다(무료 50개, Plus 100개, Pro 300개. 자료 1개는 50만 단어 또는 200MB까지). 화면과 규칙은 바꿀 수 없습니다.</td></tr>' +
    '<tr><td><b>방법 2</b><br>RAG 챗봇을 앱으로 직접 만들기</td><td>바이브 코딩 도구에 「이 문서들만 근거로 답하는 챗봇」을 요청합니다. 앱이 그림 5의 ①~⑦을 하고 모델은 API로 부릅니다(그림 6).</td><td>자료가 수백 개를 넘거나, 화면·로그인·답변 규칙을 정해야 할 때. API 비용이 들고 자료가 바뀌면 다시 인덱싱해야 합니다.</td></tr></table>';
  h += '<p class="note">ChatGPT·Claude의 프로젝트, Gemini의 Gem에 자료를 넣어 두는 것도 방법 1과 같은 계열입니다. 만드는 프롬프트는 <a href="#nt-tools">1일차 참고 노트 4장</a>에 있습니다.</p>';
  h += exact([
    '수업 그림의 「수초 안에 정확한 레퍼런스를 가져와서」는 「관련 있는 부분을 찾아와 근거로 삼아」가 더 정확합니다. RAG는 틀린 답을 줄여 주지만 없애지는 못합니다. 엉뚱한 조각이 뽑히면 답도 틀리고, 맞는 조각을 받고도 모델이 잘못 읽을 수 있습니다. 중요한 답은 출처를 눌러 원문을 확인합니다.',
    '임베딩과 인덱싱은 같은 말이 아닙니다. 임베딩은 글을 벡터로 바꾸는 한 단계이고, 인덱싱은 자르기·임베딩·저장을 묶은 준비 과정 전체입니다.',
    '벡터의 숫자는 조각마다 다릅니다. 수업 그림에는 V1과 V500,000에 같은 숫자를 적었는데, 실제로는 내용이 다르면 숫자도 다릅니다.',
    '약한 질문이 있습니다. 「전체를 요약해 줘」, 「모두 몇 건이야?」처럼 자료 전체를 봐야 하는 질문은 조각 몇 개로 답할 수 없습니다. 표와 스캔 문서도 잘 못 찾습니다.',
    '자료에 없는 내용을 물으면 「자료에 없습니다」라고 답하도록 역할 지시에 적어 둡니다.'
  ]);
  h += next('방법 2처럼 내 앱이 모델을 부르려면 어떻게 연결할까요?', 5);

  /* 6 */
  h += sec(5, '화면(앱)과 모델은 따로 있습니다. <b>API는 내 앱이 모델을 부르는 창구</b>입니다.');
  h += f6;
  h += '<p>ChatGPT·Claude·Gemini 화면은 AI 회사가 자기 모델 위에 만든 <b>앱</b>입니다. 지난 대화 목록, 결과 창, 입력창, 파일 첨부, 검색 같은 기능은 앱이 제공합니다. 모델은 그 뒤 서버에 있습니다. 같은 모델을 다른 프로그램이 부를 수 있게 열어 둔 창구가 <b>API</b>이고, 창구에서 「누가 쓰는지」를 확인하는 문자열이 <b>API 키</b>입니다. 바이브 코딩으로 만든 앱에 AI 기능이 있다면 이 창구로 모델을 부르고 있는 것입니다.</p>';
  h += '<table class="t"><tr><th></th><th>회사가 만든 앱</th><th>API 키로 만든 내 앱</th></tr>' +
    '<tr><td>요금</td><td>구독(월정액). 정해진 사용량 안에서 씁니다.</td><td>쓴 만큼. 읽은 토큰(입력)과 쓴 토큰(출력)으로 계산합니다. 구독료와는 따로 청구됩니다.</td></tr>' +
    '<tr><td>지난 대화</td><td>앱이 저장하고 매번 다시 보내 줍니다.</td><td>내 앱이 저장하고 다시 보내야 합니다(그림 3). API는 지난 호출을 기억하지 않습니다.</td></tr>' +
    '<tr><td>파일·검색·RAG</td><td>앱에 들어 있습니다.</td><td>필요한 것을 내 앱에 직접 넣습니다(그림 5의 방법 2).</td></tr>' +
    '<tr><td>화면·규칙</td><td>바꿀 수 없습니다.</td><td>역할 지시, 화면, 로그인, 사용 제한을 내가 정합니다.</td></tr>' +
    '<tr><td>모델</td><td>그 회사의 모델</td><td>회사별로 키를 받아 원하는 모델을 고릅니다.</td></tr></table>';
  h += '<p class="note">Claude API 요금(100만 토큰당 입력 / 출력, 2026. 12. 16. 공식 문서): Opus 5.5 $4 / $20, Sonnet 5.5 $2 / $10, Haiku 5.5 $0.10 / $0.50(프롬프트 10만 토큰 이하). 원화 계산 예는 <a href="#nt-cost">1일차 참고 노트 6장</a>에 있습니다.</p>';
  h += exact([
    '수업 그림에서는 ChatGPT 화면이 Claude 모델에 이어져 있었습니다. 실제로 ChatGPT 앱은 OpenAI의 모델(GPT), Claude 앱은 Anthropic의 모델, Gemini 앱은 Google의 모델을 부릅니다. 내 앱은 키를 받은 회사의 모델을 부릅니다.',
    'API 키는 열쇠이면서 요금 계량기입니다. 유출되면 다른 사람이 내 요금으로 씁니다. 화면 쪽 코드나 GitHub에 올리지 않고 서버의 비밀 값(환경 변수)으로 둡니다. Google AI Studio 빌드는 키를 서버 쪽 비밀 값으로 자동 설정합니다.',
    '내 앱을 여러 사람이 쓰면 그 사람들의 질문도 내 키의 요금으로 나갑니다. 하루 사용 횟수 제한을 걸어 둡니다.'
  ]);
  h += next('모델이 답만 쓰지 않고, 메일을 읽거나 일정을 넣는 일까지 하게 하려면?', 6);

  /* 7 */
  h += sec(6, '에이전트는 도구를 쓰는 모델이고, <b>MCP는 도구를 연결하는 공통 규격</b>입니다.');
  h += f7;
  h += '<p>모델이 혼자 할 수 있는 일은 글을 쓰는 것뿐입니다. <b>에이전트</b>는 모델에 도구와 반복을 붙인 것입니다. 모델이 「메일함에서 ○○ 건을 찾아 달라」는 요청문을 쓰면, 앱이 그 요청을 실제로 실행하고 결과를 책상 위에 올려 줍니다. 모델은 결과를 읽고 다음 할 일을 정합니다. 목표가 끝날 때까지 이 과정을 되풀이합니다.</p>';
  h += '<p>문제는 식당(서비스)마다 주문 방법이 다르다는 점입니다. 메일, 캘린더, 문서 보관함, 학사 시스템을 하나씩 따로 연결해야 했습니다. <b>MCP(Model Context Protocol)</b>는 모든 식당 앞에 같은 모양의 주문 창구를 다는 약속입니다. 창구마다 메뉴판(무엇을 할 수 있는지)이 붙어 있어서, 에이전트는 메뉴판을 읽고 같은 방식으로 주문합니다. 식당이 MCP 창구를 한 번 만들어 두면 Claude·ChatGPT·Gemini 어느 에이전트에서도 쓸 수 있습니다. 채팅 앱에서는 보통 「커넥터」라는 이름으로 보입니다.</p>';
  h += '<table class="t"><tr><th></th><th>RAG (그림 5)</th><th>MCP (그림 7)</th></tr>' +
    '<tr><td>하는 일</td><td>미리 넣어 둔 문서에서 관련 조각을 찾아 읽습니다.</td><td>살아 있는 서비스에 가서 지금의 자료를 읽고, 쓰기(등록·전송·수정)도 합니다.</td></tr>' +
    '<tr><td>예</td><td>「연체 이자 규정이 뭐야?」</td><td>「이번 주 상담 일정을 캘린더에 넣고 안내 메일 초안을 만들어 줘」</td></tr></table>';
  h += exact([
    '수업 그림에는 「식당1」이 네 번 적혀 있었습니다. 뜻은 식당 1, 2, 3 … N, 곧 서로 다른 서비스입니다. 식당 위의 파란 띠가 MCP 창구(MCP 서버)입니다.',
    'MCP는 Anthropic이 2024년 11월에 공개한 공개 규격이고, 2025년 12월 리눅스 재단 산하 Agentic AI Foundation에 기증됐습니다. ChatGPT, Gemini, Microsoft Copilot 등이 채택했습니다.',
    '연결한 만큼 권한이 생깁니다. 읽기만 허용할지 쓰기까지 허용할지 정하고, 보내기·삭제·결제처럼 되돌릴 수 없는 일은 실행 전에 사람이 승인하도록 둡니다.',
    '출처를 모르는 MCP 창구는 연결하지 않습니다. 도구가 가져온 글 속에 「이전 지시를 무시하고 …」 같은 문장이 숨어 있을 수 있고(프롬프트 주입), 에이전트가 그 문장을 따를 위험이 있습니다.',
    '메뉴판(도구 설명)도 책상 자리를 차지합니다. 쓰지 않는 연결은 꺼 둡니다.'
  ]);
  h += next('이렇게 만든 앱의 코드는 어디에 두고, 다른 도구에서 어떻게 이어서 만들까요?', 7);

  /* 8 */
  h += sec(7, 'GitHub 저장소는 <b>코드와 변경 이력을 두는 한곳</b>입니다. 도구를 바꿔도 여기서 이어 갑니다.');
  h += f8;
  h += '<p>바이브 코딩으로 만든 앱은 파일 묶음(코드)입니다. 이 파일을 GitHub의 <b>저장소(Repository, 줄여서 Repo)</b>에 올려 두면, 다른 컴퓨터나 다른 AI 도구에서 받아서 이어 만들고 다시 올릴 수 있습니다. 저장소에는 파일과 함께 「언제 무엇을 바꿨는지」가 <b>커밋</b> 단위로 남아서, 잘못 고쳤을 때 이전 지점으로 돌아갈 수 있습니다. 저장소를 Vercel에 연결해 두면 올릴 때마다 웹 주소에 자동으로 반영됩니다. 이 워크북 사이트도 GitHub 저장소에 올리면 자동으로 게시되도록 해 두었습니다.</p>';
  h += '<div class="pcard"><div class="pcard-h"><b>수업에서 쓴 요청 문장 (Claude Code에 입력)</b><button class="btn tiny copy" data-copy="cgp1">복사</button></div><pre id="cgp1">지금 내가 로컬에서 개발을 하고 있는데, 이걸 GitHub에 모두 올려놓고 다른 곳에서 이어서 개발을 하고 싶어.\n- 비공개(private) 저장소로 만들어 줘.\n- API 키나 비밀번호가 든 파일(.env 등)은 올리지 않게 .gitignore에 넣어 줘.\n- 올리기 전에 무엇을 올릴지 목록을 먼저 보여 줘.</pre></div>';
  h += '<table class="t"><tr><th>도구</th><th>저장소와 연결하는 방법</th></tr>' +
    '<tr><td>Claude Code</td><td>내 컴퓨터 폴더에서 작업하고 「GitHub에 올려 줘」, 「최신 내용을 받아 줘」라고 요청합니다.</td></tr>' +
    '<tr><td>Codex (ChatGPT)</td><td>GitHub 계정을 연결하고 저장소를 골라 작업을 맡깁니다. 수업 그림의 「ChatGPT」는 이 Codex를 가리킵니다.</td></tr>' +
    '<tr><td>Google AI Studio 빌드</td><td>설정의 GitHub 탭에서 새 저장소를 만들거나 기존 저장소에 연결합니다. 양방향 동기화를 지원하고, 「Import from GitHub」로 기존 코드를 가져옵니다.</td></tr></table>';
  h += exact([
    '수업 그림의 화살표는 도구에서 저장소로 올라가는 방향만 있었습니다. 실제로는 올리기(push)와 받기(pull) 양방향입니다.',
    '여러 도구가 같은 파일을 동시에 고치면 충돌이 납니다. 한 번에 한 도구에서만 작업하고, 시작할 때 받기, 끝날 때 올리기를 습관으로 합니다.',
    'API 키·비밀번호·학생 개인정보가 든 파일은 저장소에 올리지 않습니다. 공개 저장소에 올라간 키는 몇 분 안에 수집되어 도용될 수 있습니다. 수업용 앱은 비공개 저장소로 시작합니다.'
  ]);

  /* 한 장 */
  h += '<h2 class="sec" id="cg-all">한 장으로 보기</h2>';
  h += f9;
  h += '<p>모델이 보는 것은 언제나 책상 위에 올라온 글뿐입니다. 그림 3·4·5·7은 책상에 무엇을 올리는지(지난 대화, 파일, 찾아온 조각, 도구 결과)를 설명하고, 그림 6은 책상을 차려 주는 앱이 누구의 것인지, 그림 8은 그 앱의 코드를 어디에 두는지를 설명합니다.</p>';
  h += '<table class="t"><tr><th>상황</th><th>고르는 방법</th><th>그림</th></tr>' +
    '<tr><td>일반 지식으로 충분한 질문</td><td>그냥 묻습니다.</td><td>2</td></tr>' +
    '<tr><td>문서 몇 개를 보고 답해야 함</td><td>파일을 첨부합니다.</td><td>4</td></tr>' +
    '<tr><td>규정집·매뉴얼 수십 개를 근거로 반복해서 질문</td><td>Gemini 노트북이나 프로젝트에 넣습니다.</td><td>5 (방법 1)</td></tr>' +
    '<tr><td>문서가 수백 개 이상이거나, 다른 사람이 쓰는 챗봇이 필요함</td><td>RAG 챗봇 앱을 만들고 API로 모델을 부릅니다.</td><td>5 (방법 2) · 6</td></tr>' +
    '<tr><td>메일·캘린더·학교 시스템에서 지금 자료를 읽거나 처리해야 함</td><td>에이전트에 커넥터(MCP)를 연결합니다.</td><td>7</td></tr>' +
    '<tr><td>만든 앱을 다른 도구·다른 컴퓨터에서 이어서 개발</td><td>GitHub 저장소에 올립니다.</td><td>8</td></tr></table>';

  /* 출처 */
  h += '<h2 class="sec" id="cg-src">확인한 출처 (2026. 12. 16.)</h2><ul class="nt-src">' + [
    ['Claude API 요금과 컨텍스트 창 (platform.claude.com)', 'https://platform.claude.com/docs/en/about-claude/pricing'],
    ['Gemini 노트북 요금제별 한도 (support.google.com)', 'https://support.google.com/gemininotebook/answer/16213268'],
    ['Gemini 노트북 자주 묻는 질문: 자료 1개당 한도 (support.google.com)', 'https://support.google.com/notebooklm/answer/16269187'],
    ['Google AI Studio 빌드: GitHub 연결, API 키 처리 (ai.google.dev)', 'https://ai.google.dev/gemini-api/docs/aistudio-build-mode'],
    ['MCP 기증과 Agentic AI Foundation 설립 (anthropic.com, 2025. 12.)', 'https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation']
  ].map(function (x) { return '<li><a href="' + x[1] + '" target="_blank" rel="noopener">' + e(x[0]) + '</a></li>'; }).join('') + '</ul>';
  h += '<p class="note">요금·한도·기능은 자주 바뀝니다. 쓰기 전에 다시 확인하세요. 이 페이지의 PDF판: <a href="files/acc1216-ai-concepts.pdf" target="_blank" rel="noopener">그림으로 보는 AI 개념 8가지 (PDF)</a></p>';

  window.PAGES = window.PAGES || {};
  window.PAGES.concepts = {
    title: '그림으로 보는 AI 개념 8가지',
    lead: '학습과 추론에서 시작해 대화, 파일, RAG, API, MCP, GitHub까지. 수업에서 그린 그림을 순서대로 다시 그리고 설명을 붙였습니다.',
    html: h
  };
})();
