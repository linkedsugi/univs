// 질문과 가까운 자료 조각을 찾습니다(두 글자 단위 BM25). 답변 서버와 로컬 시험이 같이 씁니다.
const STOP = new Set(['있나', '나요', '어떻', '떻게', '알려', '려줘', '주세', '세요', '뭐예', '예요', '인가', '가요', '무엇', '하나', '해야', '되나', '습니', '니다', '합니', '하는', '에서', '으로']);
const JOSA = /(에서는|에서|으로는|으로|에게|까지|부터|이란|란|은|는|이|가|을|를|의|에|로|와|과|도|만)$/;
// 같은 뜻으로 쓰는 말. 질문에 앞의 말이 있으면 뒤의 말도 함께 찾습니다
const SAME = [[/거짓|지어내|틀린 답/, '환각'], [/프롬프트/, '지시문 원문'], [/지시문/, '프롬프트'], [/스킬/, 'skill'], [/skill/i, '스킬'], [/플러그인|플러그 인/, 'plug in'], [/plugin/i, 'plug in'], [/배포/, '공개 주소 vercel'], [/에이전트/, 'agent 태스크'], [/task/i, '태스크'], [/노트북lm|notebooklm/i, '노트북 근거형'], [/rag/i, '근거형 노트북'], [/요금|가격|돈/, '비용 무료'], [/개인정보|환자|학생 이름/, '넣지 않습니다 가상'], [/안 보여|안 나와|안 돼|안돼|오류|에러/, '막힐 때 보이지 않으면'], [/공유/, '공유 주소'], [/동영상|유튜브/, '참고 영상']];
export const widen = q => SAME.filter(([re]) => re.test(q)).map(x => x[1]).join(' ');
export function terms(text) {
  const out = [];
  for (const w of String(text).toLowerCase().normalize('NFC').match(/[가-힣]+|[a-z0-9]+/g) || []) {
    if (/[a-z0-9]/.test(w)) { out.push(w); continue; }
    const s = w.length > 2 ? w.replace(JOSA, '') : w;
    if (s.length === 1) { out.push(s); continue; }
    for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); if (!STOP.has(g)) out.push(g); }
  }
  return out;
}
export function buildIndex(chunks) {
  const df = new Map(); let total = 0;
  const docs = chunks.map(c => {
    const tf = new Map(); const body = terms(c.x), head = terms(c.t);
    for (const t of body) tf.set(t, (tf.get(t) || 0) + 1);
    for (const t of head) tf.set(t, (tf.get(t) || 0) + 2);      // 제목에 있는 말은 더 크게 봅니다
    for (const t of tf.keys()) df.set(t, (df.get(t) || 0) + 1);
    total += body.length; return { tf, len: body.length };
  });
  return { chunks, docs, df, avg: total / Math.max(1, chunks.length) };
}
// weighted: [[글, 가중치], …]  예: 이번 질문 1, 바로 앞 질문 0.35
export function search(ix, weighted, { budget = 18000, max = 20 } = {}) {
  const q = new Map();
  for (const [text, w] of weighted.flatMap(([t, w]) => [[t, w], [widen(t), w * .6]])) for (const t of new Set(terms(text))) q.set(t, Math.max(q.get(t) || 0, w));
  // 「1일차 4교시」처럼 교시를 적은 질문은 그 교시 자료를 먼저 봅니다
  const m = String(weighted[0]?.[0] || '').match(/(?:([12])\s*일\s*차)?\s*([1-7])\s*교시/), day = String(weighted[0]?.[0] || '').match(/([12])\s*일\s*차/)?.[1];
  const N = ix.chunks.length, scored = [];
  ix.docs.forEach((d, i) => {
    let s = 0;
    for (const [t, w] of q) { const f = d.tf.get(t); if (!f) continue; const n = ix.df.get(t); s += w * Math.log(1 + (N - n + .5) / (n + .5)) * f * 2.2 / (f + 1.2 * (.25 + .75 * d.len / ix.avg)); }
    const c = ix.chunks[i];
    if (m && c.s?.endsWith(`p${m[2]}`) && (!day || c.s[1] === day)) s = s * 1.6 + 6;
    else if (day && !m && c.s?.[1] === day) s *= 1.15;
    if (s > 0) scored.push([s, i]);
  });
  scored.sort((a, b) => b[0] - a[0]);
  const out = []; let used = 0;
  for (const [s, i] of scored) { const c = ix.chunks[i]; if (out.length >= max) break; if (used + c.x.length > budget) continue; if (out.length > 5 && s < scored[0][0] * .18) break; out.push(c); used += c.x.length; }
  return out;
}
