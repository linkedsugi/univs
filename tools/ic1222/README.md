# ic1222 빌드 도구 (사이트에는 올라가지 않음)

혁신지원센터장 특별교육(2026. 12. 22.~23.) 슬라이드 8덱 · 웹 워크북 데이터 생성 스크립트.

- build/decks.js — 8개 덱 내용, build/engine.js — 슬라이드 HTML 엔진(도식 D.*), build/slides.css — 1920×1080 디자인
- build/render.js — `node render.js [덱ID]` → out/ID.html, out/png/ID/NN.jpg, out/ID.pdf (out/에 slides.css·캡처 caps/·폰트·로고를 먼저 복사; render는 out/slides.css를 읽음)
- build/mkpptx.py — 슬라이드 이미지로 PPTX, build/sheet.py — 점검용 모아보기
- build/wb_docx.py — 워크북 11/3판 → 12/19판 docx (`python3 -I wb_docx.py wb1103.docx wb1219.docx`, PDF는 soffice)
- site/wbx.py — 워크북 docx → wb.json, site/gen.js — decks.js + wb.json → ic1222/data.js
- 화면 캡처 원본은 맥 교육커리큘럼/Claude outputs/바이브코딩풀스택_캡처/ (공개 저장소에 원본 캡처 폴더는 두지 않음)
