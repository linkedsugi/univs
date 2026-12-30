# 대학 교육 워크북 사이트 도구

슬라이드와 참가자 워크북이 있는 2일(14교시) 교육을 `univs.mindcanvas.co.kr/<슬러그>` 웹 워크북으로 만듭니다.
이 폴더는 사이트에 올라가지 않습니다. 완성 예: `kcn1228`(교원·직원 두 트랙), `kuma1230`(교원만), `kuma1230adv`(교원 심화, 연습 앱과 과정 전용 참고자료 포함).

| 파일 | 하는 일 |
|---|---|
| `engine/` | 모든 학교가 같이 쓰는 화면(app.js, notes-render.js, style.css, index.html). 학교 이름과 예시를 넣지 않습니다. |
| `sync.mjs` | 엔진을 사이트 폴더에 복사하고 캐시 버전을 바꿉니다. `node tools/workbook-site/sync.mjs kcn1228 20261226a` |
| `guides.mjs` | 참고자료 PDF의 공통 본문. 학교별 예시는 `data.js`의 `guide`에서 읽습니다. |
| `build_pdfs.mjs` | 수업 노트·참고자료 PDF, 전체 묶음 PDF·ZIP을 만들고 쪽수 표기를 고칩니다. |
| `build_qna.mjs` | 챗봇(선택)이 답의 근거로 쓰는 `qna-data.json`을 사이트에 공개된 자료로 만듭니다. 자료를 고칠 때마다 다시 실행합니다. |
| `qna-server/` | 챗봇 답변 서버(Supabase Edge Function `workbook-qna`)의 원본 코드와 DB 표(schema.sql) |
| `check.mjs` | 화면, 저장·백업, 파일·쪽수, 쓰지 않는 표현, 공개하면 안 되는 내용을 점검합니다. 파일 이름에 `-raw-`가 있는 PDF(AI가 쓴 원문)는 표현 점검에서 뺍니다. |

## 준비
`npm i puppeteer-core pretendard`를 실행한 폴더의 node_modules 경로를 `WB_MODULES`에 넣습니다. google-chrome, poppler(pdfinfo·pdftotext·pdftoppm), python3 pypdf가 필요합니다.

## 사이트 폴더
- `data.js` 과정 정보, 교시별 워크북 양식, 자료 목록, PDF에 넣을 예시(`guide`)
- `notes.js` 1·2일차 수업 노트(`day: 1`, `day: 2`)와 강사 수업 메모 정리(`day: 0`, 「추가 자료」에 표시). 수업 뒤 보완할 때도 이 파일만 고칩니다.
- `gemini.js` Gemini 에이전트 안내. 쓰지 않으면 `export const gemini = null;`
- `docs.js` 그 과정에서만 쓰는 참고자료 PDF(선택). `extraDocs` 목록을 `build_pdfs.mjs`가 읽습니다. 공통 참고자료를 일부만 만들려면 `data.js`에 `baseDocs`를 적습니다.
- `assets/`(`sync.mjs`가 복사하는 MindCanvas 로고, slides/ 노트용 슬라이드 그림), `files/`(슬라이드·워크북 원본, 만든 PDF)
- app.js, notes-render.js, style.css, index.html은 `sync.mjs`가 복사하므로 직접 고치지 않습니다.

참고 영상(선택): `data.js`에 `videos`(교시별 `sessions`, 재생목록 `lists`)를 적으면 `#refs` 「참고 영상 모음」 화면과 교시 화면 끝의 「참고 영상」이 생깁니다. `slide`를 적은 영상은 그 슬라이드 하단에도 주소를 넣고, 교시마다 마지막 슬라이드 하단에 `#refs` 주소를 안내합니다. `check.mjs`가 슬라이드 PDF와 맞는지 확인합니다. 교육 자료마다 넣습니다(2026. 12. 27. 규칙). 링크는 마인드캔버스 채널의 개념 영상만 쓰고, 학교 납품 영상은 쓰지 않습니다.

자료실: 내려받는 자료는 `#docs` 「자료실」 한 화면에만 모읍니다. 예전 주소 `#files`도 같은 화면을 엽니다. 같은 이름의 PDF와 Word는 한 줄에 표시하고, 교시 화면에 넣은 실습용 웹앱(`practice/*.html`)과 공식 사이트도 이 화면에 나옵니다. 메뉴에 `/ref` 사이트(예전 개념 영상)를 연결하지 않습니다. 개념 영상은 「참고 영상 모음」만 안내합니다. 필요한 안내서는 PDF로 `files`에 넣습니다(2026. 12. 27. Mark 의견). 2026. 12. 28. kcn1228과 kuma1230에도 적용했습니다. `videos`가 없는 사이트에 `sync.mjs`를 실행하면 메뉴가 바뀌므로 먼저 `videos`를 적습니다.

브랜드(2026. 12. 27. 규칙): 모든 워크북 사이트는 MindCanvas 로고, 이름, 저작권 표시를 화면 하단에만 둡니다. 상단과 메뉴에는 학교명과 과정명만 적습니다. COCC 로고와 이름은 쓰지 않습니다. 노트용 슬라이드 그림에도 COCC 로고가 없어야 합니다.

`course`의 선택 값: `outputsLabel`(결과물 개수), `accountNote`(계정 안내), `composeNote`(자동 정리 안내), `submitNote`(제출 안내). 과정의 범위를 표로 보여 주려면 `intro`를 내보냅니다.
화면에 쓰는 말은 `course.labels`로 바꿉니다(선택: `prompt`, `swap`, `message`, `output`, `outputsTitle`, `outputsCol`, `outputsNote`). 적지 않으면 기존 말을 씁니다. 검색 설명은 `course.desc`, `course.ogDesc`로 바꿉니다.
교육 전 사전준비 화면(선택): `data.js`에 `prep`(제목, 안내, 준비할 항목 표, 블록)을 적으면 `#prep` 화면과 메뉴, 시작 화면의 단추가 생깁니다. 완성 예: `kuma1230video`.

따로 만든 설명 페이지(선택): 사이트 폴더에 HTML 파일을 두고 `data.js`에 `pages`(`href`, `title`, `desc`, `meta`)를 적으면 메뉴 「추가 자료」와 자료실 「화면으로 보는 설명자료」에 나옵니다. `check.mjs`가 파일이 있는지와 쓰지 않는 표현을 점검합니다. 완성 예: `kcn1228/agent-map.html`, `kcn1228/skill-plugin.html`.
수업 자료 Q&A 챗봇(선택): `data.js`에 `qna`(`api`, `title`, `skip` 근거에서 뺄 PDF, `examples` 예시 질문)를 적으면 `sync.mjs`가 `qna.js`, `admin.html`, `qna-admin.js`도 복사합니다.
- 다른 사이트에 붙일 때: `data.js`에 `qna` 추가 → `build_qna.mjs <슬러그>` → DB에 `insert into qna.sites (site) values ('<슬러그>')` → sync, 점검, 게시 → `/<슬러그>/admin.html`에서 API 키 저장.
- 버튼은 API 키를 저장하고 챗봇을 켠 동안에만 보입니다. API 키, 관리자 계정, Google 클라이언트 ID는 DB(`qna.config`, Vault)에만 두고 이 저장소에는 적지 않습니다.
- `qna-server/`를 고치면 함수를 다시 배포합니다. JWT 확인은 끄고(함수가 Google 로그인을 직접 확인), `index.ts`와 `search.js`를 함께 올립니다.

같은 날짜의 다른 과정은 슬러그 뒤에 영문을 붙입니다(예: `kuma1230adv`).

## 순서
data.js·notes.js·gemini.js 작성 → `build_pdfs.mjs` → `build_qna.mjs`(챗봇을 쓸 때) → `sync.mjs` → `check.mjs` → pages.yml에 배포 단계 추가 → main에 push → 실제 주소 확인

저장소가 공개이므로 제안서, 강사 진행표, 발표자 노트 원문, 메일 주소, 인원수는 올리지 않습니다.
`course.slug`와 `STORAGE_KEY`는 게시 뒤에 바꾸지 않습니다. 바꾸면 참가자가 입력한 내용이 보이지 않습니다.

## 짧은 메뉴와 영상 썸네일 (선택, 2026. 12. 30.)

- `course.menu: 'short'`: 왼쪽 메뉴를 시작하기, 사전준비(있을 때), 1·2일차(접고 펴기), 참고 영상, 참고자료 · 자료실, 내 기록 · 인쇄로 줄입니다. 강사 메모, Gemini 안내, 설명 페이지는 메뉴에 나오지 않고 자료실과 관련 교시 화면 아래의 「참고자료」에서 엽니다.
- `navTitles`: 메뉴에 쓰는 짧은 교시 이름. `{ d1p1: '…' }`. 없으면 교시 제목을 그대로 씁니다.
- `files` 항목의 `page`: 같은 내용을 화면으로 여는 주소(`agent-map.html`, `#classmemo` 등). 「화면으로 보기」 버튼이 생깁니다.
- `pages` 항목의 `at`: 링크를 넣을 교시 목록(`['d1p1']`).
- 참고 영상은 `videos`의 `id`로 YouTube 썸네일(i.ytimg.com)을 보여 줍니다. 교시마다 3편까지 보이고 나머지는 「더 볼 영상」에 들어갑니다. 노트에서는 `['v', [{ id, title, len }]]` 블록을 씁니다.
- 날짜별 파일(선택): 워크북이나 슬라이드를 날짜별로 새로 만들었을 때 `course.wbFiles`, `course.slideFiles`에 `{ 1: '파일 이름.pdf' }`를 적으면 교시 화면의 링크가 그 파일을 엽니다. 적지 않은 날짜는 기존 이름을 씁니다. 예: `kuma1230video` 1일차

## 교시 이름과 접어 두는 양식(선택, 2026. 12. 31.)

- 세션에 `name`(예: `'보충'`)을 적으면 「○교시」 대신 그 이름을 보여 줍니다. `time`은 빈 글자로 둡니다.
- 블록에 `fold: '제목'`을 적으면 그 블록부터 끝까지 접어 둡니다. 참가자가 이미 적은 칸이 있으면 펼쳐서 보여 주고, 인쇄와 「내 기록」에는 모두 나옵니다. 지난 버전의 양식을 지우지 않고 남길 때 씁니다.
