// 공용 엔진을 사이트 폴더에 복사하고 캐시 버전을 새로 넣습니다.
// 사용: node tools/workbook-site/sync.mjs <슬러그> <버전>     예: node tools/workbook-site/sync.mjs kcn1228 20261226a
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const [slug, ver] = process.argv.slice(2);
if (!/^[a-z]+\d{4}[a-z]*$/.test(slug || '') || !/^\d{8}[a-z0-9]*$/.test(ver || '')) { console.error('사용: node tools/workbook-site/sync.mjs <슬러그> <버전 예: 20261226a>'); process.exit(1); }
const site = resolve(here, '../..', slug);
for (const f of ['data.js', 'notes.js', 'gemini.js']) if (!existsSync(join(site, f))) { console.error(`${slug}/${f} 가 없습니다.`); process.exit(1); }
const { course } = await import(pathToFileURL(join(site, 'data.js')));
if (course.slug !== slug) { console.error(`data.js 의 course.slug(${course.slug})가 폴더 이름과 다릅니다.`); process.exit(1); }
for (const f of ['app.js', 'notes-render.js', 'style.css', 'index.html']) {
  const out = readFileSync(join(here, 'engine', f), 'utf8').replaceAll('__V__', ver)
    .replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!course[k]) throw Error(`course.${k} 가 비어 있습니다.`); return course[k]; });
  writeFileSync(join(site, f), out);
}
console.log(`${slug} 엔진 복사 완료 · 버전 ${ver}`);
