/* 대학 AI 교육 참고자료실 */
(() => {
  const { topics, items } = window.REF;
  const COLORS = ['--c1', '--c2', '--c3', '--c4', '--c5', '--c6', '--c7'];
  const ICONS = [
    '<path d="M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3Z"/><path d="M9.5 21h5M10 17v4M14 17v4"/>',
    '<path d="M4 5h16v11H8l-4 4V5Z"/><path d="M8 9h8M8 12h5"/>',
    '<rect x="5" y="7" width="14" height="11" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9.5 15h5"/>',
    '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    '<path d="M9 11l2 2 4-4"/><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 17h8"/>',
    '<path d="M3 7l9-4 9 4-9 4-9-4Z"/><path d="M7 9v5c0 1.5 2.2 3 5 3s5-1.5 5-3V9M21 7v6"/>',
    '<path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M6 21h13M9 7h6M9 11h4"/>'
  ];
  const TNAME = topics.map(t => t[1]);
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const col = t => `var(${COLORS[(t - 1) % 7]})`;
  const fmtDate = d => d.length === 8 ? `${d.slice(0, 4)}. ${+d.slice(4, 6)}. ${+d.slice(6)}.` : `${d.slice(0, 4)}. ${+d.slice(4, 6)}.`;
  const fmtDur = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const fmtSize = b => b > 1e6 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB';
  const norm = s => s.toLowerCase().replace(/[\s·・,.()「」"“”\-_]/g, '');

  const state = { topic: 0, type: 'all', sort: 'topic', q: '' };

  /* ---------- hero ---------- */
  const pdfs = items.filter(i => i.type === 'pdf');
  const vids = items.filter(i => i.type === 'video');
  const pages = pdfs.reduce((a, i) => a + (i.pages || 0), 0);
  const mins = Math.round(vids.reduce((a, i) => a + (i.duration || 0), 0) / 60);
  $('#stats').innerHTML = [
    [items.length, '자료'], [topics.length, '주제'], [pages.toLocaleString(), 'PDF 쪽'], [vids.length + '편', `영상 · ${mins}분`]
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');

  const stackIds = ['t1-11', 't3-04', 't4-01', 't5-05', 't3-02'];
  const pos = [
    'left:2%;top:14%;transform:rotate(-9deg) translateZ(0)',
    'left:40%;top:0;transform:rotate(6deg)',
    'left:12%;top:44%;transform:rotate(3deg)',
    'left:44%;top:40%;transform:rotate(-5deg)',
    'left:26%;top:22%;transform:rotate(-1deg)'
  ];
  $('#stack').innerHTML = stackIds.map((id, k) => {
    const it = items.find(i => i.id === id); if (!it) return '';
    return `<div class="sheet" style="${pos[k]};z-index:${k + 1}" data-id="${id}"><img src="${it.thumb}" alt="" loading="eager"><span class="tag">${esc(TNAME[it.topic - 1])}</span></div>`;
  }).join('');
  $('#stack').removeAttribute('aria-hidden');
  $('#stack').addEventListener('click', e => { const s = e.target.closest('.sheet'); if (s) open(s.dataset.id); });

  /* ---------- topic grid + chips ---------- */
  const countBy = t => items.filter(i => i.topic === t).length;
  $('#topicGrid').innerHTML = topics.map((t, k) =>
    `<button class="tcard" style="--c:${col(k + 1)}" data-topic="${k + 1}">
      <span class="no">${t[0]}</span>
      <span class="ico"><svg viewBox="0 0 24 24">${ICONS[k]}</svg></span>
      <strong>${esc(t[1])}</strong><small>${countBy(k + 1)}개 자료</small>
    </button>`).join('');
  $('#topicGrid').addEventListener('click', e => {
    const b = e.target.closest('.tcard'); if (!b) return;
    setTopic(+b.dataset.topic === state.topic ? 0 : +b.dataset.topic);
    $('#library').scrollIntoView({ behavior: 'smooth' });
  });
  $('#topicChips').innerHTML = `<button class="chip on" data-topic="0" style="--c:var(--text)">전체 <em>${items.length}</em></button>` +
    topics.map((t, k) => `<button class="chip" data-topic="${k + 1}" style="--c:${col(k + 1)}"><i></i>${esc(t[1])} <em>${countBy(k + 1)}</em></button>`).join('');
  $('#topicChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) setTopic(+b.dataset.topic); });
  function setTopic(t) {
    state.topic = t;
    document.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', +c.dataset.topic === t));
    document.querySelectorAll('.tcard').forEach(c => c.classList.toggle('on', +c.dataset.topic === t));
    const chip = document.querySelector(`.chip[data-topic="${t}"]`);
    chip && chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    render();
  }

  /* ---------- type + sort ---------- */
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('#typeSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    state.type = b.dataset.type;
    document.querySelectorAll('#typeSeg button').forEach(x => x.classList.toggle('on', x === b));
    render();
  });
  let qt;
  $('#q').addEventListener('input', e => {
    clearTimeout(qt);
    qt = setTimeout(() => {
      state.q = e.target.value.trim(); render();
      if (state.q && window.scrollY < $('#library').offsetTop - 200) $('#library').scrollIntoView({ behavior: 'smooth' });
    }, 180);
  });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#q').focus(); }
    if (!$('#viewer').hidden) {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight' && document.activeElement.tagName !== 'VIDEO') step(1);
      if (e.key === 'ArrowLeft' && document.activeElement.tagName !== 'VIDEO') step(-1);
    }
  });

  /* ---------- video reel ---------- */
  $('#reel').innerHTML = vids.map(v => `
    <button class="vcard" data-id="${v.id}">
      <div class="vthumb"><img src="${v.thumb}" alt="" loading="lazy"><div class="play"><span></span></div><span class="dur">${fmtDur(v.duration)}</span></div>
      <h4>${esc(v.title)}</h4><p>${esc(v.desc)}</p>
    </button>`).join('');
  $('#reel').addEventListener('click', e => { const b = e.target.closest('.vcard'); if (b) open(b.dataset.id); });

  /* ---------- YouTube series ---------- */
  const SERIES = window.SERIES || [];
  const EPS = [];
  SERIES.forEach(sr => sr.parts.forEach(p => p.eps.forEach((e, k) =>
    EPS.push({ id: e[0], yt: e[1], title: e[2], desc: e[3], duration: e[4], no: k + 1, series: sr, part: p }))));
  const ytThumb = y => `https://i.ytimg.com/vi/${y}/hqdefault.jpg`;
  const ycard = e => `
    <button class="vcard ycard" data-id="${e.id}">
      <div class="vthumb"><img src="${ytThumb(e.yt)}" alt="" loading="lazy"><div class="play"><span></span></div><span class="dur">${fmtDur(e.duration)}</span></div>
      <h4><em>${e.no}편</em>${esc(e.title)}</h4><p>${esc(e.desc)}</p>
    </button>`;
  if ($('#seriesList')) {
    $('#seriesList').innerHTML = SERIES.map(sr => `<div class="series">
      <div class="series-head">
        <div><span class="yt-badge">YouTube 재생목록</span><h3>${esc(sr.title)}</h3><p>${esc(sr.desc)}</p></div>
        <a class="btn" href="https://www.youtube.com/playlist?list=${sr.playlist}" target="_blank" rel="noopener">YouTube에서 재생목록 보기</a>
      </div>
      ${sr.parts.map(p => `<div class="part">
        <h4>${esc(p.name)}<small>${p.eps.length < p.total ? `전체 ${p.total}편 중 ${p.eps.length}편 공개` : `${p.total}편`}</small></h4>
        <div class="ytrow">${p.eps.map(e => ycard(EPS.find(x => x.id === e[0]))).join('')}</div>
      </div>`).join('')}
    </div>`).join('');
    $('#seriesList').addEventListener('click', e => { const b = e.target.closest('.ycard'); if (b) open(b.dataset.id); });
  }

  /* ---------- results ---------- */
  let visible = [];
  const hl = (s, q) => {
    const t = esc(s); if (!q) return t;
    const i = t.toLowerCase().indexOf(q.toLowerCase());
    return i < 0 ? t : t.slice(0, i) + '<mark>' + t.slice(i, i + q.length) + '</mark>' + t.slice(i + q.length);
  };
  function match(i) {
    if (state.topic && i.topic !== state.topic) return false;
    if (state.type !== 'all' && i.type !== state.type) return false;
    if (state.q) {
      const hay = norm([i.title, i.desc, TNAME[i.topic - 1], i.type === 'video' ? '영상 동영상 애니메이션' : 'pdf 문서'].join(' '));
      return norm(state.q).split(/\s+/).every(w => hay.includes(w)) || state.q.split(/\s+/).every(w => hay.includes(norm(w)));
    }
    return true;
  }
  function card(i) {
    const v = i.type === 'video';
    return `<button class="card" style="--c:${col(i.topic)}" data-id="${i.id}">
      <div class="cthumb${v ? ' video' : ''}">
        <img src="${i.thumb}" alt="" loading="lazy">
        <span class="badge${v ? ' v' : ''}">${v ? '영상' : 'PDF'}</span>
        ${v ? `<div class="play"><span></span></div><span class="dur">${fmtDur(i.duration)}</span>` : `<span class="pgs">${i.pages}쪽</span>`}
      </div>
      <div class="cbody">
        <h4>${hl(i.title, state.q)}</h4>
        <p>${hl(i.desc, state.q)}</p>
        <div class="cmeta"><span class="course">${v ? fmtDur(i.duration) + ' 영상' : i.pages + '쪽 PDF'}</span><span class="date">${fmtDate(i.date)}</span></div>
      </div>
    </button>`;
  }
  function render() {
    let list = items.filter(match);
    if (state.sort === 'new') list = [...list].sort((a, b) => (b.date.padEnd(8, '0')).localeCompare(a.date.padEnd(8, '0')));
    visible = list;
    $('#count').textContent = `${list.length}개 자료`;
    if (!list.length) { $('#results').innerHTML = `<div class="empty">조건에 맞는 자료가 없습니다. 검색어를 줄이거나 다른 주제를 골라 보세요.</div>`; return; }
    if (state.sort === 'new') {
      $('#results').innerHTML = `<section class="group"><div class="cards">${list.map(card).join('')}</div></section>`;
    } else {
      $('#results').innerHTML = topics.map((t, k) => {
        const g = list.filter(i => i.topic === k + 1); if (!g.length) return '';
        return `<section class="group" id="t${k + 1}">
          <div class="ghead" style="--c:${col(k + 1)}"><span class="gno">${t[0]}</span><h3>${esc(t[1])}</h3><span class="gline"></span><small>${g.length}개</small></div>
          <div class="cards">${g.map(card).join('')}</div></section>`;
      }).join('');
    }
    document.querySelectorAll('.card').forEach((c, n) => c.style.animationDelay = Math.min(n * 25, 400) + 'ms');
  }
  $('#results').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(c.dataset.id); });

  /* ---------- viewer ---------- */
  const mobile = () => matchMedia('(max-width: 980px)').matches && /iPhone|iPad|Android|Mobile/i.test(navigator.userAgent);
  const IC = {
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    open: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
  };
  let cur = null, lastFocus = null;
  function openYt(e, push) {
    cur = e; lastFocus = lastFocus || document.activeElement;
    const stage = $('#vStage');
    stage.className = 'viewer-stage video';
    stage.innerHTML = `<div class="vwrap yt"><iframe src="https://www.youtube-nocookie.com/embed/${e.yt}?autoplay=1&rel=0&playsinline=1" title="${esc(e.title)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    $('.viewer-side').style.setProperty('--c', '#e62117');
    $('#vTopic').textContent = `YouTube · ${e.series.title}`;
    $('#vTitle').textContent = e.title;
    $('#vDesc').textContent = e.desc;
    $('#vMeta').innerHTML = [['순서', `${e.part.name.split(' · ')[0]} ${e.no}편`], ['길이', fmtDur(e.duration)], ['공개', 'YouTube 전체 공개']]
      .map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('');
    const yurl = `https://www.youtube.com/watch?v=${e.yt}&list=${e.series.playlist}`;
    $('#vActions').innerHTML =
      `<a class="btn primary" href="${yurl}" target="_blank" rel="noopener">${IC.open}YouTube에서 보기</a>
       <a class="btn" href="https://www.youtube.com/playlist?list=${e.series.playlist}" target="_blank" rel="noopener">${IC.open}재생목록 전체</a>
       <button class="btn" id="vCopy">${IC.link}링크 복사</button>`;
    $('#vCopy').onclick = () => {
      const u = location.href.split('#')[0] + '#' + e.id;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(
        () => { $('#vCopy').innerHTML = IC.link + '복사했습니다'; },
        () => { prompt('링크', u); });
    };
    $('#viewer').hidden = false;
    document.body.style.overflow = 'hidden';
    $('.viewer-side .x').focus({ preventScroll: true });
    if (push && location.hash !== '#' + e.id) history.pushState(null, '', '#' + e.id);
  }
  function open(id, push = true) {
    const ep = EPS.find(x => x.id === id); if (ep) return openYt(ep, push);
    const i = items.find(x => x.id === id); if (!i) return;
    cur = i; lastFocus = lastFocus || document.activeElement;
    const v = i.type === 'video';
    const stage = $('#vStage');
    stage.className = 'viewer-stage' + (v ? ' video' : '');
    if (v) {
      stage.innerHTML = `<div class="vwrap"><video controls autoplay playsinline preload="metadata" poster="${i.thumb}" src="${i.url}">
        ${i.vtt ? `<track kind="subtitles" srclang="ko" label="한국어 자막" src="${i.vtt}" default>` : ''}</video></div>`;
    } else if (mobile()) {
      stage.innerHTML = `<div class="mobile-pdf"><img src="${i.thumb}" alt=""><p>휴대폰에서는 PDF를 새 창으로 엽니다.</p></div>`;
    } else {
      stage.innerHTML = `<iframe src="${i.url}#view=FitH" title="${esc(i.title)}"></iframe>`;
    }
    $('.viewer-side').style.setProperty('--c', col(i.topic));
    $('#vTopic').textContent = `${topics[i.topic - 1][0]} · ${TNAME[i.topic - 1]}`;
    $('#vTitle').textContent = i.title;
    $('#vDesc').textContent = i.desc;
    $('#vMeta').innerHTML = [
      ['만든 날', fmtDate(i.date)],
      v ? ['길이', fmtDur(i.duration) + (i.vtt ? ' · 자막' : '')] : ['분량', i.pages + '쪽'],
      ['크기', fmtSize(i.size)]
    ].map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('');
    $('#vActions').innerHTML =
      `<a class="btn primary" href="${i.url}" download="${esc(i.dl)}">${IC.dl}내려받기</a>
       <a class="btn" href="${i.url}" target="_blank" rel="noopener">${IC.open}새 창에서 열기</a>
       <button class="btn" id="vCopy">${IC.link}링크 복사</button>`;
    $('#vCopy').onclick = () => {
      const u = location.href.split('#')[0] + '#' + i.id;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(
        () => { $('#vCopy').innerHTML = IC.link + '복사했습니다'; },
        () => { prompt('링크', u); });
    };
    $('#viewer').hidden = false;
    document.body.style.overflow = 'hidden';
    $('.viewer-side .x').focus({ preventScroll: true });
    if (push && location.hash !== '#' + i.id) history.pushState(null, '', '#' + i.id);
  }
  function step(d) {
    const list = cur.yt ? EPS : (visible.length ? visible : items);
    let k = list.findIndex(x => x.id === cur.id);
    if (k < 0) k = 0;
    open(list[(k + d + list.length) % list.length].id, false);
    history.replaceState(null, '', '#' + cur.id);
  }
  function close(fromPop) {
    if ($('#viewer').hidden) return;
    $('#vStage').innerHTML = '';
    $('#viewer').hidden = true;
    document.body.style.overflow = '';
    if (!fromPop && /^#(t\d-\d\d|y\d+-\d\d)$/.test(location.hash)) history.pushState(null, '', location.pathname + location.search);
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); lastFocus = null; cur = null;
  }
  $('#viewer').addEventListener('click', e => { if (e.target.closest('[data-close]')) close(); });
  $('#vPrev').onclick = () => step(-1);
  $('#vNext').onclick = () => step(1);
  function route() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (/^(t\d-\d\d|y\d+-\d\d)$/.test(h)) open(h, false);
    else close(true);
  }
  window.addEventListener('popstate', route);

  render();
  route();
})();
