// ic1222/data.js 생성: 덱(decks.js) + 워크북 12/19판(wb.json)
const fs = require('fs');
const D = require('../build/decks.js');
const W = JSON.parse(fs.readFileSync(__dirname + '/wb.json', 'utf8'));
const out = process.argv[2];
const CARDS_BY = { 'D1-1': [1], 'D1-2': [], 'D1-3': [2, 3, 4, 7], 'D1-4': [5, 6, 11, 7], 'D2-1': [7, 8], 'D2-2': [12], 'D2-3': [9, 7], 'D2-4': [10, 13], 'EX': [14, 15, 7] };
const FORMS_BY = { 'D1-1': ['f41', 'goals'], 'D1-2': ['f42'], 'D1-3': ['f43'], 'D1-4': ['keys'], 'D2-1': [], 'D2-2': ['f63', 'f62'], 'D2-3': ['f61'], 'D2-4': ['f64', 'f65', 'f44', 'goals'], 'EX': ['f64', 'f44', 'keys'] };
const plain = s => String(s || '').replace(/\*\*|==/g, '');
const sessions = D.map(d => ({
  id: d.id, short: d.short, day: d.day, time: d.time, area: d.area,
  title: plain(d.title).replace(/\n/g, ' '), sub: plain(d.sub), out: plain(d.out), n: d.slides.length,
  outline: d.slides.map((s, i) => ({ i: i + 1, t: plain(s.title || (s.t === 'cover' ? '표지' : s.t === 'three' ? '이것만 가져가세요' : '')).replace(/\n/g, ' '), over: plain(s.over || s.step || '') })),
  practice: d.slides.filter(s => s.t === 'practice').map(s => ({ time: s.time, title: plain(s.title), sub: plain(s.sub), do: (s.do || []).map(plain), done: (s.done || []).map(plain), stuck: plain(s.stuck || ''), pick: plain(s.pick || '') })),
  three: (d.slides.find(s => s.t === 'three') || {}).lines?.map(plain) || [],
  thumb: (d.slides.findIndex((s, i) => i > 1 && (s.img || s.imgs || s.t === 'diagram')) + 1) || 1,
  cards: CARDS_BY[d.id], forms: FORMS_BY[d.id]
}));
const data = { sessions, ...W };
fs.writeFileSync(out, '// 자동 생성 — gen.js (덱 decks.js + 워크북 12/19판). 직접 고치지 말고 다시 생성\nwindow.IC = ' + JSON.stringify(data, null, 0) + ';\n');
console.log('ok', sessions.length, fs.statSync(out).size);
