// 게시 전 점검. 로컬 서버로 사이트를 열어 화면·저장·파일·표현을 확인합니다.
// 실행: node tools/workbook-site/check.mjs <슬러그> [화면 캡처를 저장할 폴더]
import { createRequire } from 'module';
import { createServer } from 'http';
import { execFileSync } from 'child_process';
import { readFileSync, writeFileSync, existsSync, statSync, mkdtempSync, readdirSync, mkdirSync } from 'fs';
import { dirname, join, extname } from 'path';
import { tmpdir } from 'os';
import { fileURLToPath, pathToFileURL } from 'url';

const [slug, shotDir] = process.argv.slice(2);
const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '../..'), SITE = join(ROOT, slug);
const MODS = process.env.WB_MODULES || join(HERE, 'node_modules');
const puppeteer = createRequire(join(MODS, 'x.js'))('puppeteer-core');
const imp = f => import(pathToFileURL(join(SITE, f)).href);
const d = { ...(await imp('data.js')), ...(await imp('notes.js')), ...(await imp('gemini.js')) };
const bad = []; const err = m => { bad.push(m); console.log('✗', m); };
const ok = m => console.log('✓', m);

// 1. 파일과 쪽수
const linked = [...d.files.flatMap(g => g.items), ...d.bundle, ...d.notes.map(n => n.pdf), ...(d.gemini ? [d.gemini.pdf] : [])];
for (const x of linked) {
  const p = join(SITE, x.href);
  if (!existsSync(p)) { err(`파일 없음 ${x.href}`); continue; }
  if (x.href.endsWith('.pdf') && !x.href.includes('all-docs')) { const t = execFileSync('pdfinfo', [p]).toString().match(/Title:\s+(.*)/)?.[1] || ''; if (!t.includes(d.course.school)) err(`PDF 제목에 학교 이름이 없음 ${x.href}: ${t}`); }
  const m = /^PDF (\d+)쪽/.exec(x.meta || '');
  if (m) { const n = execFileSync('pdfinfo', [p]).toString().match(/Pages:\s+(\d+)/)[1]; if (n !== m[1]) err(`쪽수 다름 ${x.href}: 표기 ${m[1]}, 실제 ${n}`); }
}
// 따로 만든 설명 페이지(data.js의 pages)
for (const x of d.pages || []) if (!existsSync(join(SITE, x.href))) err(`파일 없음 ${x.href}`);
// 자료 목록의 page(화면으로 보기): 파일이나 이 사이트의 화면
for (const f of d.files.flatMap(g => g.items).filter(f => f.page)) if (f.page.startsWith('#') ? !['#gemini', '#tools', ...d.notes.map(n => `#${n.id}`)].includes(f.page) : !existsSync(join(SITE, f.page))) err(`화면 없음 ${f.page}`);
// 교시 화면의 카드(연습 앱, 실습 자료)
for (const f of d.sessions.flatMap(s => s.blocks.filter(b => b.k === 'refs').flatMap(b => b.items))) if (!/^https?:/.test(f.href) && !existsSync(join(SITE, f.href))) err(`파일 없음 ${f.href}`);
// 참고 영상(선택): 주소 형식, 교시 이름, 슬라이드 쪽에 적힌 주소
const videoList = Object.entries(d.videos?.sessions || {}).flatMap(([sid, l]) => l.map(v => ({ ...v, sid })));
const slideText = {};
for (const v of videoList) {
  const s = d.sessions.find(x => x.id === v.sid);
  if (!s || !/^[\w-]{11}$/.test(v.id) || !v.title || !v.len) { err(`참고 영상 값 확인 ${v.sid} ${v.id}`); continue; }
  if (!v.slide) continue;
  const t = slideText[s.day] ??= execFileSync('pdftotext', [join(SITE, `files/${slug}-slides-day${s.day}.pdf`), '-'], { maxBuffer: 1e8 }).toString().split('\f').map(p => p.replace(/[\u2010\u2011]/g, '-').replace(/\s/g, ''));
  if (!t[v.slide - 1]?.includes(`youtu.be/${v.id}`)) err(`슬라이드 ${s.day}일차 ${v.slide}쪽에 참고 영상 주소가 없음 ${v.id}`);
}
if (videoList.length) ok(`참고 영상 ${videoList.length}개 확인`);
ok(`자료 ${linked.length}개 확인`);

// 2. 쓰지 않는 표현 (화면 문구와 새로 만든 PDF)
const BAN = /손에 남|와닿|한눈|디딤돌|따라 하기|맡기|맡겨|맡깁|먼저 한 줄|들어온 현장|뼈대|묶기|혁신적|최고의|압도|—|하는 법[^률령]|쓰는 법[^률령]/;
const PRIVATE = /[\w.]+@(?!example\.com)[\w-]+\.[a-z]{2,}|강사 대본|진행 메모/i;
const videoTitles = [...videoList, ...(d.videos?.lists || [])].map(v => v.title); // 영상과 재생목록의 이름은 고유한 제목이므로 표현 점검에서 뺍니다
const scan = (where, t) => videoTitles.reduce((a, x) => a.replaceAll(x, ''), t).split('\n').forEach(l => { if (BAN.test(l)) err(`표현 ${where}: ${l.trim().slice(0, 90)}`); if (PRIVATE.test(l)) err(`공개 금지 ${where}: ${l.trim().slice(0, 90)}`); });
// 내려받는 PDF에 이전 브랜드가 남아 있으면 이름만 알립니다(그림으로 들어간 로고는 찾지 못함).
const oldBrand = readdirSync(join(SITE, 'files')).filter(f => f.endsWith('.pdf') && !f.includes('all-docs') && /COCC/i.test(execFileSync('pdftotext', [join(SITE, 'files', f), '-']).toString()));
if (oldBrand.length) console.log(`! COCC 글자가 남은 PDF ${oldBrand.length}개: ${oldBrand.join(', ')}`);
for (const x of d.pages || []) if (existsSync(join(SITE, x.href))) scan(x.href, readFileSync(join(SITE, x.href), 'utf8').replace(/<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '\n'));
for (const f of readdirSync(join(SITE, 'files')).filter(f => f.endsWith('.pdf') && !/slides|workbook|all-docs|-raw-/.test(f))) scan(f, execFileSync('pdftotext', ['-layout', join(SITE, 'files', f), '-']).toString());

// 챗봇(선택): 답의 근거로 쓰는 자료가 지금 자료와 같은지 다시 만들어 비교
if (d.qna) {
  const f = join(SITE, 'qna-data.json'), pick = t => { const { built, ...x } = JSON.parse(t); return JSON.stringify(x); }, old = readFileSync(f, 'utf8');
  execFileSync('node', [join(HERE, 'build_qna.mjs'), slug]);
  const now = readFileSync(f, 'utf8'); writeFileSync(f, old);
  pick(old) === pick(now) ? ok('챗봇 자료가 최신') : err('챗봇 자료가 예전 내용입니다. build_qna.mjs 를 실행합니다.');
  if (/sk-ant-/.test(old + readFileSync(join(SITE, 'data.js'), 'utf8'))) err('공개 파일에 API 키가 있습니다.');
  if (PRIVATE.test(old)) err(`공개 금지 qna-data.json: ${old.match(PRIVATE)[0]}`);
}

// 3. 화면
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.pdf': 'application/pdf' };
const srv = createServer((q, r) => { const p = join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!p.startsWith(ROOT) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p)); }).listen(0);
await new Promise(r => srv.once('listening', r));
const base = `http://127.0.0.1:${srv.address().port}/${slug}/`;
const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const open = async () => {
  const pg = await (await browser.createBrowserContext()).newPage();
  pg.on('pageerror', e => err(`스크립트 오류 ${e.message}`));
  pg.on('response', r => { if (r.status() >= 400 && !r.url().includes('favicon')) err(`${r.status()} ${r.url()}`); });
  pg.on('dialog', x => x.accept());
  await pg.setRequestInterception(true); // 유튜브 미리보기 그림은 외부에서 불러오므로 빈 그림으로 대신합니다
  pg.on('request', q => q.url().startsWith('https://i.ytimg.com/') ? q.respond({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><rect width="480" height="360" fill="#9fb0cc"/></svg>' }) : q.continue());
  return pg;
};
const go = async (page, h) => { await page.evaluate(x => { location.hash = x; }, h); await new Promise(r => setTimeout(r, 60)); };
const routes = ['home', ...d.sessions.map(s => s.id), 'all', 'files', 'docs', 'tools', ...(d.prep ? ['prep'] : []), ...(d.videos ? ['refs', 'refs/day2', 'refs/lists'] : []), ...d.notes.map(n => n.id), ...(d.gemini ? ['gemini'] : [])];
if (shotDir) mkdirSync(shotDir, { recursive: true });
await Promise.all([[1440, 900, 'pc'], [390, 844, 'mobile']].map(async ([w, h, name]) => {
  const page = await open();
  await page.setViewport({ width: w, height: h });
  await page.goto(base, { waitUntil: 'networkidle0' });
  for (const tr of d.course.tracks ? ['f', 's'] : ['']) {
    if (tr) await go(page, 'home'); // 트랙 단추는 시작 화면에만 있음
    if (tr) await page.evaluate(t => document.querySelector(`[data-track="${t}"]`)?.click(), tr);
    for (const r of routes) {
      await go(page, r);
      const x = await page.evaluate(() => ({ t: document.querySelector('#main').innerText, over: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src), copy: [...document.querySelectorAll('[data-copy-el]')].filter(b => !document.getElementById(b.dataset.copyEl)).length }));
      if (x.t.length < 80) err(`빈 화면 ${name} ${r}`);
      if (/undefined|\[object|NaN/.test(x.t)) err(`값 누락 ${name} ${r}: ${x.t.match(/.{0,30}(undefined|\[object|NaN).{0,20}/)[0]}`);
      if (x.over > 1) err(`가로 넘침 ${name} ${r} ${x.over}px`);
      if (x.broken.length) err(`그림 ${r}: ${x.broken}`);
      if (x.copy) err(`복사 단추 대상 없음 ${r}`);
      if (name === 'pc') scan(`화면 ${r}`, x.t);
      const brand = await page.evaluate(() => { const f = document.querySelector('.site-footer'), i = f?.querySelector('img'); return { old: /cocc(?!:)/i.test(document.documentElement.outerHTML), ok: !!i?.naturalWidth && /© \d{4} MindCanvas/.test(f.textContent), top: !!document.querySelector('#sidebar .brand img, .topbar img') }; });
      if (brand.old) err(`화면 ${r}: COCC 표시가 남아 있음`);
      if (!brand.ok || brand.top) err(`화면 ${r}: MindCanvas 로고와 저작권은 하단에만 표시`);
      if (shotDir && tr !== 's' && (name === 'pc' || ['home', 'prep', 'd1p4', 'notes1', 'refs'].includes(r))) await page.screenshot({ path: join(shotDir, `${name}-${r.replace('/', '-')}.png`), fullPage: false });
    }
  }
}));
ok(`화면 ${routes.length}개 × PC·휴대폰 확인`);

// 4. 저장, 다시 열기, 백업, 지우기, 불러오기, Word
const page = await open();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(base, { waitUntil: 'networkidle0' });
if (d.course.tracks) await page.evaluate(() => document.querySelector('[data-track="f"]').click());
await go(page, 'd1p1');
const key = await page.evaluate(() => { const e = document.querySelector('#main textarea[data-f],#main input[type=text][data-f],#main input:not([type])[data-f]'); e.value = '저장 시험'; e.dispatchEvent(new Event('input', { bubbles: true })); return e.dataset.f; });
await new Promise(r => setTimeout(r, 900));
await page.reload({ waitUntil: 'networkidle0' });
const read = () => page.evaluate(([sk, k]) => JSON.parse(localStorage.getItem(sk) || '{}').v?.[k], [d.STORAGE_KEY, key]);
(await read()) === '저장 시험' ? ok('자동 저장과 다시 열기') : err('자동 저장 실패');
const dl = mkdtempSync(join(tmpdir(), 'wb-'));
// 받기 단추는 파일 이름과 내용을 가로채서 확인합니다.
await page.evaluate(() => { window.__dl = []; const c = URL.createObjectURL; URL.createObjectURL = x => { window.__last = x; return c(x); }; const k = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.download) { const n = this.download; window.__last.text().then(t => window.__dl.push([n, t])); } else k.call(this); }; });
const act = async k => { await page.evaluate(() => document.querySelector('#toolsBtn').click()); await page.evaluate(x => document.querySelector(`#dialog [data-d="${x}"]`).click(), k); await new Promise(r => setTimeout(r, 300)); await page.evaluate(() => document.querySelector('#dialog').open && document.querySelector('#dialog').close()); };
await act('backup'); await act('word');
const got = await page.evaluate(() => window.__dl);
const json = got.find(f => f[0].endsWith('.json')), doc = got.find(f => f[0].endsWith('.doc'));
if (json && doc?.[1].includes('저장 시험')) { writeFileSync(join(dl, 'backup.json'), json[1]); ok(`받은 파일 ${json[0]}, ${doc[0]}`); } else err('백업·Word 받기 실패');
await act('reset'); if (await read()) err('모두 지우기 실패');
await (await page.$('#importFile')).uploadFile(join(dl, 'backup.json')); await new Promise(r => setTimeout(r, 400));
(await read()) === '저장 시험' ? ok('백업 불러오기') : err('백업 불러오기 실패');
await go(page, 'all'); await page.pdf({ path: join(dl, 'print.pdf'), format: 'A4' });
ok(`인쇄본 ${execFileSync('pdfinfo', [join(dl, 'print.pdf')]).toString().match(/Pages:\s+(\d+)/)[1]}쪽`);
if (shotDir) execFileSync('cp', [join(dl, 'print.pdf'), shotDir]);
await browser.close(); srv.close();
console.log(bad.length ? `문제 ${bad.length}건` : '모든 점검 통과'); process.exit(bad.length ? 1 : 0);
