# 대학 교육 워크북 사이트 도구

슬라이드와 참가자 워크북이 있는 2일(14교시) 교육을 `univs.mindcanvas.co.kr/<슬러그>` 웹 워크북으로 만듭니다.
이 폴더는 사이트에 올라가지 않습니다. 완성 예: `kcn1228`(교원·직원 두 트랙), `kuma1230`(교원만).

| 파일 | 하는 일 |
|---|---|
| `engine/` | 모든 학교가 같이 쓰는 화면(app.js, notes-render.js, style.css, index.html). 학교 이름과 예시를 넣지 않습니다. |
| `sync.mjs` | 엔진을 사이트 폴더에 복사하고 캐시 버전을 바꿉니다. `node tools/workbook-site/sync.mjs kcn1228 20261226a` |
| `guides.mjs` | 참고자료 PDF의 공통 본문. 학교별 예시는 `data.js`의 `guide`에서 읽습니다. |
| `build_pdfs.mjs` | 수업 노트·참고자료 PDF, 전체 묶음 PDF·ZIP을 만들고 쪽수 표기를 고칩니다. |
| `check.mjs` | 화면, 저장·백업, 파일·쪽수, 쓰지 않는 표현, 공개하면 안 되는 내용을 점검합니다. |

## 준비
`npm i puppeteer-core pretendard`를 실행한 폴더의 node_modules 경로를 `WB_MODULES`에 넣습니다. google-chrome, poppler(pdfinfo·pdftotext·pdftoppm), python3 pypdf가 필요합니다.

## 사이트 폴더
- `data.js` 과정 정보, 교시별 워크북 양식, 자료 목록, PDF에 넣을 예시(`guide`)
- `notes.js` 1·2일차 수업 노트(`day: 1`, `day: 2`)와 강사 수업 메모 정리(`day: 0`, 「추가 자료」에 표시). 수업 뒤 보완할 때도 이 파일만 고칩니다.
- `gemini.js` Gemini 에이전트 안내. 쓰지 않으면 `export const gemini = null;`
- `assets/`(로고, slides/ 노트용 슬라이드 그림), `files/`(슬라이드·워크북 원본, 만든 PDF)
- app.js, notes-render.js, style.css, index.html은 `sync.mjs`가 복사하므로 직접 고치지 않습니다.

## 순서
data.js·notes.js·gemini.js 작성 → `build_pdfs.mjs` → `sync.mjs` → `check.mjs` → pages.yml에 배포 단계 추가 → main에 push → 실제 주소 확인

저장소가 공개이므로 제안서, 강사 진행표, 발표자 노트 원문, 메일 주소, 인원수는 올리지 않습니다.
`course.slug`와 `STORAGE_KEY`는 게시 뒤에 바꾸지 않습니다. 바꾸면 참가자가 입력한 내용이 보이지 않습니다.
