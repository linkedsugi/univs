// 수업 노트 그리기: 사이트 화면과 PDF(build_pdfs.mjs)가 같이 씁니다.
// 절 { id: 'd1p1', h: '1교시 · …', b: [블록…] }
// 절에 at: ['d1p4', …]를 적으면 관련 교시를 표시하고, 그 교시 화면에도 이 절의 링크가 나옵니다.
// 블록: ['p', 글] ['ul', [글…]] ['ol', [글…]] ['t', [머리칸…], [[칸…]…]] ['fig', 파일, 설명] ['pr', 제목, 지시문] ['c', 글] ['h', 작은 제목]
// ['v', [{ id, title, len }…]]는 화면에서 유튜브 미리보기 카드로, PDF에서는 링크로 표시합니다.
// ['h', 작은 제목, 표시]에서 표시(예: '메모', '보강')는 선택입니다. 글에서는 **굵게**와 [글](https://주소) 링크를 쓸 수 있습니다.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');

// 유튜브 영상 카드: 유튜브의 미리보기 그림을 그대로 불러옵니다. 그림을 못 받으면 남색 바탕에 재생 표시만 보입니다.
export const videoCard = v => `<a class="vcard" href="https://youtu.be/${esc(v.id)}" target="_blank" rel="noopener"><span class="vthumb"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="" loading="lazy" width="480" height="270"><i aria-hidden="true">▶</i><em>${esc(v.len)}</em></span><b>${esc(v.title)}</b>${v.slide ? `<span class="fmeta">슬라이드 ${v.slide}쪽</span>` : ''}</a>`;

export function noteHTML(note, { print = false, imgSrc = f => `assets/slides/${f}` } = {}) {
  let k = 0;
  const block = ([t, a, b]) => {
    if (t === 'p') return `<p>${rich(a)}</p>`;
    if (t === 'h') return `<h4>${esc(a)}${b ? ` <span class="nt-tag${b === '보강' ? ' add' : ''}">${esc(b)}</span>` : ''}</h4>`;
    if (t === 'ul' || t === 'ol') return `<${t}>${a.map(x => `<li>${rich(x)}</li>`).join('')}</${t}>`;
    if (t === 't') return `<div class="tw"><table class="ro-table"><tr>${a.map(x => `<th>${esc(x)}</th>`).join('')}</tr>${b.map(r => `<tr>${r.map(c => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
    if (t === 'fig') return `<figure class="nt-fig"><img src="${imgSrc(a)}" alt="${esc(b)}"${print ? '' : ' loading="lazy"'}><figcaption>${esc(b)}</figcaption></figure>`;
    if (t === 'c') return `<p class="note nt-c">${rich(a)}</p>`;
    if (t === 'v') return print ? `<p>관련 영상: ${a.map(v => `<a href="https://youtu.be/${v.id}">${esc(v.title)}</a> (${esc(v.len)})`).join(' · ')}</p>` : `<div class="nt-v"><strong>관련 영상</strong><div class="vgrid">${a.map(videoCard).join('')}</div></div>`;
    if (t === 'pr') { const id = `np-${note.id}-${++k}`; return `<div class="nt-pr"><div class="dyn-head"><strong>${esc(a)}</strong>${print ? '' : `<button class="btn small" data-copy-el="${id}">복사</button>`}</div><pre id="${id}">${esc(b)}</pre></div>`; }
    throw Error(`모르는 노트 블록: ${t}`);
  };
  const toc = print ? '' : `<nav class="nt-toc" aria-label="노트 목차">${note.sections.map(s => `<a href="#${note.id}/${s.id}">${esc(s.h)}</a>`).join('')}</nav>`;
  const src = note.sources?.length ? `<section class="card nt-sec" id="n-src"><h3>확인한 출처</h3><ul class="rules">${note.sources.map(s => `<li>${s.href ? `<a href="${s.href}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</li>`).join('')}</ul></section>` : '';
  return `${toc}${note.sections.map(s => `<section class="card nt-sec" id="n-${s.id}"><h3>${esc(s.h)}</h3>${s.b.map(block).join('')}${!print && /^d[12]p\d$/.test(s.id) ? `<p class="nt-go"><a href="#${s.id}">이 교시 워크북 쓰기 →</a></p>` : ''}${s.at ? `<p class="nt-go">관련 교시: ${s.at.map(a => { const t = `${a[1]}일차 ${a[3]}교시`; return print ? t : `<a href="#${a}">${t}</a>`; }).join(' · ')}</p>` : ''}</section>`).join('')}${src}`;
}
