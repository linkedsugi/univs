# 대학 AI 교육 참고자료실 (`/ref`) 운영 방법

주소: https://univs.mindcanvas.co.kr/ref/ · 소스: `ref/` · 게시: `main`에 push하면 `.github/workflows/pages.yml`의
「Add university reference library (ref)」 단계가 `ref/`를 통째로 올립니다. 이 `tools/` 폴더는 사이트에 올라가지 않습니다.

## 기본 원칙 (2026.12 결정)

- 브랜딩은 마인드캔버스 홈페이지와 같게: 상단 M 심볼(`ref/assets/logo-symbol-light.svg`) + 「MindCanvas」, 하단은 홈페이지 푸터(남색 `#233455`, Company/Services/Research/Contact Us).
- 모든 자료에 제작·저작권 표시
  - PDF: 모든 쪽 하단 가운데 「제작 주식회사 마인드캔버스 (MindCanvas) · © 연도 MindCanvas. All rights reserved.」 + 메타데이터
  - 영상: 오른쪽 위에 로고+「© 연도 MindCanvas」를 새겨 다시 인코딩 + 메타데이터
- 자료별 학교·과정 이름은 보이지 않게 합니다(카드, 뷰어, 검색, 내려받기 파일명).
- 각 대학 고유 수업자료(강의 슬라이드, 워크북, 워크숍 배포물, 진행 안내)는 넣지 않습니다. 교수·학생 실명이 든 자료도 넣지 않습니다.
- 원본 파일(다른 학교 사이트 폴더 포함)은 건드리지 않고, 표시를 넣은 사본만 `ref/files/`에 둡니다.

## 새 자료 추가

```bash
python3 tools/ref/add_ref.py 원본.pdf --topic 3 --title "제목" --desc "한 줄 설명" --date 20261218
python3 tools/ref/add_ref.py 원본.mp4 --topic 1 --title "제목" --desc "한 줄 설명" --date 202612 --vtt 자막.srt
```

- `--topic`: 1 AI원리·LLM·동향 / 2 프롬프트·지시문 / 3 AI도구·에이전트 / 4 바이브코딩·웹앱배포·API / 5 수업설계·과제·평가 (`ref/data.js`의 `topics` 순서)
- 스크립트가 표시 넣기, 썸네일, `data.js` 항목 추가, `index.html` 캐시 버전 올리기를 합니다.
- 필요한 것: python3(pypdf, reportlab, Pillow), poppler(pdftoppm), ffmpeg, node, npm(Pretendard 폰트를 처음 한 번 내려받음)
- 영상 표시 그림은 `tools/ref/video-mark.png`(로고 + © 2026 MindCanvas). 연도가 바뀌면 이 그림도 새로 만드세요.

## 빼기·고치기

- 빼기: `ref/data.js`의 `items`에서 항목을 지우고 `ref/files/`, `ref/thumbs/`의 같은 id 파일을 지운 뒤 `index.html`의 `?v=`를 올립니다.
- 주제 추가: `data.js`의 `topics`에 `["06","이름"]`을 더하고 `app.js`의 `ICONS`·`COLORS`에 하나씩 더합니다.

## 올리기 전 확인

1. `node --check ref/app.js && node --check ref/data.js`
2. 다른 작업도 이 저장소를 고치므로 `git fetch` 후 `rebase`하고 push
3. Actions 배포가 「artifact」 오류로 실패하면 재실행하지 말고 workflow_dispatch로 새로 돌림
4. 실제 주소에서 모든 파일이 열리는지 확인(브라우저 콘솔에서 `REF.items`의 url·thumb를 HEAD로 확인)
