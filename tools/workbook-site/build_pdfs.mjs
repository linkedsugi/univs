// 참고자료·수업 노트 PDF와 전체 묶음을 만들고, data.js·notes.js·gemini.js의 쪽수 표기를 실제 쪽수로 고칩니다.
// 실행: node tools/workbook-site/build_pdfs.mjs <슬러그>
// 필요: npm 꾸러미 puppeteer-core·pretendard(환경 변수 WB_MODULES에 node_modules 경로), google-chrome, pdfinfo, python3 pypdf
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import * as G from './guides.mjs';

const slug = process.argv[2];
if (!slug) throw Error('슬러그를 적습니다. 예: node tools/workbook-site/build_pdfs.mjs kcn1228');
const HERE = dirname(fileURLToPath(import.meta.url));
const SITE = join(HERE, '../..', slug);
const MODS = process.env.WB_MODULES || join(HERE, 'node_modules');
const puppeteer = createRequire(join(MODS, 'x.js'))('puppeteer-core');
const load = f => import(pathToFileURL(join(SITE, f)).href);
const d = { ...(await load('data.js')), ...(await load('notes.js')), ...(await load('gemini.js')) };
const c = d.course;
// docs.js 가 있으면 그 과정에서만 쓰는 참고자료(extraDocs)를 함께 만듭니다.
const extra = existsSync(join(SITE, 'docs.js')) ? (await load('docs.js')).extraDocs : [];

const b64 = (p, type) => `data:${type};base64,${readFileSync(p).toString('base64')}`;
const font = n => b64(join(MODS, `pretendard/dist/web/static/woff2/Pretendard-${n}.woff2`), 'font/woff2');
const img = p => b64(join(SITE, p), p.endsWith('.png') ? 'image/png' : 'image/jpeg');
const css = G.css(font), logo = b64(join(dirname(fileURLToPath(import.meta.url)), 'engine/assets/mindcanvas-logo.svg'), 'image/svg+xml');
const when = c.dates.split(' · ')[0];

// 공통 참고자료. data.js 에 baseDocs(이름 목록)가 있으면 적은 것만 만듭니다.
const base = [
  ['prompt-cards', '지시문 원문 카드 모음', '14개 교시의 지시문 원문과 바꿀 곳', () => G.promptCards(d)],
  ['tool-guide', '도구별 시작 순서', `Google 도구 다섯 가지를 여는 순서와 막힐 때 할 일 · ${d.guide.toolsAsOf} 확인`, () => G.toolGuide(d)],
  ['checklists', '점검표 모음', '위임 판단, 공유 전 점검, 검수표, 스킬, 6대 가치', () => G.checklists(d)],
  ['rule-examples', 'AI 사용 표시·규칙 문장 예시', '2일차 6교시에 쓰는 문장 예시', () => G.ruleExamples(d)],
  ...(d.gemini ? [['gemini-agent', 'Gemini 에이전트 소개와 실습', '선택 자료 · 기능, 이용 조건, 실습 4개', () => G.agentGuide(d, img)]] : []),
  ['webapp-deploy-guide', '웹앱 공개와 데이터 연결 안내', '선택 자료 · Claude Code, GitHub, Vercel, Supabase · 2026. 12. 15. 확인', () => G.deployGuide(d)],
  ['api-guide', 'API와 API 키 이해하기', '선택 자료 · 키 보관 규칙과 비용 계산 방법', () => G.apiGuide(d)]
].filter(([n]) => !d.baseDocs || d.baseDocs.includes(n));
const slide = f => img(`assets/slides/${f}`);
const docs = [
  ...d.notes.map(n => [n.pdf.href, n.title, n.pdf.sub || `${n.day}일차 일곱 교시의 핵심 설명과 결과 예시`, () => G.notePrint(n, slide)]),
  ...base,
  ...extra.map(x => [x.name, x.title, x.sub, () => G.notePrint({ id: x.name, ...x }, slide)])
].map(([n, ...r]) => [n.startsWith('files/') ? n : `files/${slug}-${n}.pdf`, ...r]);

const foot = `<div style="font-family:Pretendard,sans-serif;font-size:7.5pt;color:#6b7280;width:100%;padding:0 14mm;display:flex;justify-content:space-between"><span>${c.school} ${c.title} · © ${String(c.month).match(/\d{4}/)[0]} MindCanvas. All rights reserved.</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`;
const only = process.argv[3];
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
for (const [href, title, sub, body] of docs) {
  if (only && !href.includes(only)) continue;
  const p = await browser.newPage();
  await p.setContent(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>${G.esc(title)} · ${c.school}</title><style>${css}</style></head><body><div class="cover"><div class="ey">${c.school} ${c.title} · ${when}</div><h1>${G.esc(title)}</h1><p>${G.esc(sub)}</p></div>${body()}<p class="made"><img src="${logo}" alt="MindCanvas"></p></body></html>`, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready.then(() => 1));
  await p.pdf({ path: join(SITE, href), format: 'A4', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: foot, margin: { top: '14mm', bottom: '16mm', left: '14mm', right: '14mm' } });
  await p.close();
}
await browser.close();

// 전체 묶음(자료실 순서대로)
const items = d.files.flatMap(g => g.items).filter(x => x.href.startsWith('files/'));
const missing = items.filter(x => !existsSync(join(SITE, x.href)));
if (missing.length) throw Error('파일 없음: ' + missing.map(x => x.href).join(', '));
const originals = items.filter(x => /-(slides-day\d|workbook)\./.test(x.href)).map(({ href, title }) => ({ href, title: `${c.school} ${c.title} · ${title}` }));
execFileSync('python3', ['-I', join(HERE, 'titles.py'), SITE], { input: JSON.stringify(originals), stdio: ['pipe', 'inherit', 'inherit'] });
execFileSync('python3', ['-I', join(HERE, 'bundle.py'), SITE, slug, c.filePrefix], { input: JSON.stringify(items.map(({ href, title }) => ({ href, title }))), stdio: ['pipe', 'inherit', 'inherit'] });

// 쪽수 표기 고치기: 한 줄에 href와 meta가 같이 있는 항목만
const pages = f => +execFileSync('pdfinfo', [join(SITE, f)]).toString().match(/Pages:\s+(\d+)/)[1];
for (const f of ['data.js', 'notes.js', 'gemini.js']) {
  const path = join(SITE, f), src = readFileSync(path, 'utf8');
  const out = src.split('\n').map(l => {
    const m = l.match(/href: '(files\/[^']+\.(pdf|zip))'/); if (!m) return l;
    return m[2] === 'pdf' ? l.replace(/meta: 'PDF \d+쪽/, `meta: 'PDF ${pages(m[1])}쪽`) : l.replace(/meta: 'ZIP[^']*'/, `meta: 'ZIP · 파일 ${items.length}개'`);
  }).join('\n');
  if (out !== src) writeFileSync(path, out);
}
for (const [href] of docs) console.log(href, pages(href));
