// 챗봇이 답의 근거로 쓰는 자료(qna-data.json)를 만듭니다. 사이트에 이미 공개한 내용만 넣습니다.
// 사용: node tools/workbook-site/build_qna.mjs <슬러그>     자료(data.js, notes.js, files)를 고칠 때마다 다시 실행합니다.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const slug = process.argv[2];
const site = join(dirname(fileURLToPath(import.meta.url)), '../..', slug || '');
if (!slug || !existsSync(join(site, 'data.js'))) { console.error('사용: node tools/workbook-site/build_qna.mjs <슬러그>'); process.exit(1); }
const imp = f => import(pathToFileURL(join(site, f)).href);
const d = await imp('data.js'), { notes } = await imp('notes.js'), { gemini } = await imp('gemini.js');
const { course, sessions } = d, T = course.tracks;
const MAX = 1500, chunks = [];                      // { t 제목, u 주소, s 교시, x 본문 }
const clean = s => String(s ?? '').replace(/\*\*/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
function add(t, u, x, s) {
  x = clean(x); if (x.length < 20) return;
  const parts = []; let cur = '';
  for (const line of x.split('\n')) { if (cur && cur.length + line.length > MAX) { parts.push(cur); cur = ''; } cur += (cur ? '\n' : '') + line; }
  if (cur) { if (parts.length && cur.length < 250) parts[parts.length - 1] += '\n' + cur; else parts.push(cur); }
  parts.forEach(p => chunks.push({ t, u, ...(s ? { s } : {}), x: p }));
}
const lbl = x => Array.isArray(x) ? x.filter(Boolean).join(': ') : x;
const tr = b => b.tr && T ? `(${T[b.tr]}) ` : '';
const row = r => r.map(clean).join(' | ');
function block(b) {
  switch (b.k) {
    case 'prompt': return `${tr(b)}지시문 원문 · ${b.tool} · 바꿀 곳 ${b.swap}\n${b.text}`;
    case 'form': return `${tr(b)}작성 칸: ${b.title}\n- ${b.items.map(lbl).join('\n- ')}${b.checks ? `\n확인: ${b.checks.join(', ')}` : ''}`;
    case 'table': return `${tr(b)}작성 표: ${b.title}\n열: ${b.cols.map(c => c.h).join(' | ')}\n${b.rows.map((r, i) => row([r, ...b.cols.filter(c => c.t === 'ro').map(c => (c.ro || b.ro)[i])])).filter(r => !/^\d+$/.test(r)).join('\n')}`;
    case 'info': return `${b.title}\n${row(b.cols)}\n${b.rows.map(row).join('\n')}`;
    case 'steps': case 'list': case 'checks': case 'summary': case 'copyline': return `${b.title || '정리'}\n- ${b.items.map(lbl).join('\n- ')}`;
    case 'guide': return `실습 안내(${b.time}): ${b.how}\n${Object.entries(T || { all: '' }).filter(([k]) => b[k]).map(([k, n]) => `${n} 고를 소재: ${b[k][0]} / 완료 기준: ${b[k][1]}`).join('\n')}`;
    case 'refs': return `${b.title}\n- ${b.items.map(i => `${i.title}: ${i.desc}`).join('\n- ')}`;
    case 'note': return b.text;
    case 'chain': return `${b.title}\n${Object.entries(d.chain).map(([k, c]) => `${T?.[k] || ''} ${c.docFull} 6칸: ${c.six.join(', ')}`).join('\n')}\n${Object.values(d.chain)[0].levels}`;
    case 'submit': return `제출 확인표\n${d.submitRows.map(r => `${r.name}: ${typeof r.what === 'string' ? r.what : Object.entries(r.what).map(([k, v]) => `${T[k]} ${v}`).join(' / ')} (${r.form})`).join('\n')}`;
  }
  return '';
}
for (const s of sessions) {
  const name = `${s.day}일차 ${s.period}교시`;
  add(`${name} 워크북 · ${s.title}`, `#${s.id}`, `${name}(${s.time}) ${s.title}\n목표: ${s.goal}\n핵심: ${s.message}\n결과물: ${s.output}\n워크북 ${s.wb.join(', ')}쪽, 슬라이드 ${s.slide}쪽부터\n\n${s.blocks.map(block).filter(Boolean).join('\n\n')}`, s.id);
  const v = d.videos?.sessions[s.id];
  if (v) add(`${name} 참고 영상`, `#refs/${s.id}`, `${name} 「${s.title}」 참고 영상\n${v.map(x => `- ${x.title} (${x.len}) https://youtu.be/${x.id}`).join('\n')}`, s.id);
}
const nb = ([t, a, b]) => t === 't' ? `${row(a)}\n${b.map(row).join('\n')}` : t === 'ul' || t === 'ol' ? `- ${a.join('\n- ')}` : t === 'pr' ? `${a}\n${b}` : t === 'fig' ? '' : a;
for (const n of notes) for (const s of n.sections) add(`${n.title} · ${s.h}`, `#${n.id}/${s.id}`, `${s.h}\n${s.b.map(nb).filter(Boolean).join('\n')}`, /^d[12]p\d$/.test(s.id) ? s.id : undefined);
if (gemini) {
  add(gemini.title, '#gemini', `${gemini.lead}\n${gemini.what}\n- ${gemini.diff.join('\n- ')}\n이용 조건\n${gemini.conditions.map(row).join('\n')}\n에이전트 탭이 보이지 않을 때\n- ${gemini.fallback.join('\n- ')}\n사전 준비\n- ${gemini.prep.join('\n- ')}\n안전 원칙\n- ${gemini.safety.join('\n- ')}`);
  for (const e of gemini.exercises) add(`${gemini.title} · ${e.no} ${e.title}`, '#gemini', `${e.title} (${e.time}, 연결: ${e.apps})\n${e.desc}\n${e.prompts.map(p => p.text).join('\n')}\n완료 기준: ${e.done}\n막힐 때: ${e.stuck}`);
}
add('용어집', '#tools', d.glossary.map(g => `${g[0]}: ${g[1]} (${g[2]})`).join('\n'));
add('사용 도구와 이용 조건', '#tools', `${course.basis}\n${d.tools.map(row).join('\n')}\n계정과 보안\n- ${d.toolNotes.join('\n- ')}`);
add('실습 규칙', '#home', `실습 규칙\n- ${d.rules.join('\n- ')}`);
add('이틀 동안 만드는 결과물', '#home', d.outputs.map(o => `${o.no} ${o.name}: ${typeof o.what === 'string' ? o.what : Object.entries(o.what).map(([k, v]) => `${T[k]} ${v}`).join(' / ')}`).join('\n'));
add('공식 사이트', '#docs', d.links.map(l => `${l.title}: ${l.desc} ${l.href}`).join('\n'));
if (d.videos?.lists) add('주제별 영상 재생목록', '#refs/lists', d.videos.lists.map(l => `${l.title}: ${l.desc} https://www.youtube.com/playlist?list=${l.id}`).join('\n'));

// PDF는 쪽마다 한 조각입니다. 위에서 이미 넣은 자료(워크북, 노트, 지시문 카드, Gemini 안내)는 뺍니다.
const skip = new Set([...notes.map(n => n.pdf.href), ...(gemini ? [gemini.pdf.href] : []), ...(d.qna?.skip || []).map(f => `files/${slug}-${f}.pdf`)]);
const pdfs = [...new Map(d.files.flatMap(g => g.items).filter(f => f.href.endsWith('.pdf') && !skip.has(f.href)).map(f => [f.href, f])).values()];
for (const f of pdfs) {
  const day = f.href.match(/slides-day(\d)/)?.[1];
  const pages = execFileSync('pdftotext', ['-layout', join(site, f.href), '-'], { maxBuffer: 1e8 }).toString().split('\f');
  const lines = new Map(); pages.forEach(p => new Set(p.split('\n').map(l => l.trim())).forEach(l => lines.set(l, (lines.get(l) || 0) + 1)));
  pages.forEach((p, i) => {
    const x = p.split('\n').map(l => l.trim()).filter(l => l && !(lines.get(l) > pages.length * .5 && pages.length > 3) && !l.startsWith(`${course.school} ${course.title}`))
      .map(l => l.replace(/(?<=^|\s)(\S )+\S(?=\s{2,}|$)/g, m => m.split(' ').every(c => c.length === 1) && m.length > 7 ? m.replace(/ /g, '') : m).replace(/ {2,}/g, '  ')).join('\n');
    const at = day && sessions.filter(s => s.day === +day && s.slide <= i + 1).at(-1)?.id;
    add(`${f.title} ${i + 1}쪽`, `${f.href}#page=${i + 1}`, x, at || undefined);
  });
}
// 모든 질문에 함께 보내는 과정 개요
const outline = clean(`${course.school} ${course.title} (${course.sub})
일정: ${course.dates}. 교시마다 50분 수업, 10분 휴식, 점심 12:00~13:00
${sessions.map(s => `- ${s.day}일차 ${s.period}교시 ${s.time} ${s.title} / 결과물: ${s.output}`).join('\n')}
자료실에서 받는 파일
${d.files.flatMap(g => g.items).map(f => `- ${f.title} (${f.meta}): ${f.desc}`).join('\n')}
화면으로 보는 설명자료
${(d.pages || []).map(p => `- ${p.title}: ${p.desc}`).join('\n')}
화면 메뉴: 시작하기, 교시별 워크북, 수업 노트, 참고 영상 모음, 자료실, 내 기록 전체, 도구 조건과 용어집. 입력한 내용은 참가자 브라우저에만 저장됩니다.`);
const kst = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium' }).format(new Date());
writeFileSync(join(site, 'qna-data.json'), JSON.stringify({ site: slug, school: course.school, course: course.title, built: kst, outline, chunks }));
console.log(`${slug} 자료 조각 ${chunks.length}개, 본문 ${chunks.reduce((a, c) => a + c.x.length, 0)}자, 개요 ${outline.length}자`);
