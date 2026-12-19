# 11/3 공통편 워크북 → 12/19판 (혁신지원센터장 특별교육 12/22~23)
import sys, copy, docx
from docx.oxml.ns import qn

src, out = sys.argv[1], sys.argv[2]
d = docx.Document(src)
body = d.element.body
W = lambda tag: qn('w:' + tag)

def ptext(p):
    return ''.join(t.text or '' for t in p.iter(W('t')))

def set_p(p, text):
    runs = p.findall(W('r'))
    if not runs:
        return
    keep = runs[0]
    for r in runs[1:]:
        p.remove(r)
    ts = keep.findall(W('t'))
    for t in ts[1:]:
        keep.remove(t)
    ts[0].text = text
    ts[0].set('{http://www.w3.org/XML/1998/namespace}space', 'preserve')

def set_cell(tc, text):
    ps = tc.findall(W('p'))
    set_p(ps[0], text)
    for p in ps[1:]:
        tc.remove(p)

def paras():
    return [el for el in body.iterchildren() if el.tag == W('p')]

def find_p(start):
    for p in paras():
        if ptext(p).startswith(start):
            return p
    raise KeyError(start)

def tables():
    return [el for el in body.iterchildren() if el.tag == W('tbl')]

def clone_p(proto, text):
    n = copy.deepcopy(proto)
    for br in n.findall('.//' + W('br')):
        br.getparent().remove(br)
    set_p(n, text)
    return n

def rows(tbl):
    return tbl.findall(W('tr'))

def fill_table(proto_tbl, data):
    """data[0] = header; rows built by cloning proto rows (header row + body row 1)."""
    t = copy.deepcopy(proto_tbl)
    rs = rows(t)
    head, body_proto = rs[0], rs[1]
    for r in rs[1:]:
        t.remove(r)
    for c, v in zip(head.findall(W('tc')), data[0]):
        set_cell(c, v)
    for row in data[1:]:
        r = copy.deepcopy(body_proto)
        for c, v in zip(r.findall(W('tc')), row):
            set_cell(c, v)
        t.append(r)
    return t

def set_widths(t, fr):
    grid = t.find(W('tblGrid'))
    cols = grid.findall(W('gridCol'))
    total = sum(int(c.get(W('w'))) for c in cols)
    ws = [int(total * f / sum(fr)) for f in fr]
    for c, w in zip(cols, ws):
        c.set(W('w'), str(w))
    for tr in t.findall(W('tr')):
        for tc, w in zip(tr.findall(W('tc')), ws):
            tcw = tc.find(W('tcPr')).find(W('tcW'))
            if tcw is not None:
                tcw.set(W('w'), str(w)); tcw.set(W('type'), 'dxa')
    return t

def page_break(proto):
    p = copy.deepcopy(proto)  # paragraph that holds a page break
    return p

# ---------- 표지 ----------
set_p(find_p('공통편'), '공통편 — 용어집 · 키 카드 · 지시문 카드 · 양식 · 12월 최신 정보')
set_p(find_p('2026. 11.'), '2026. 12. 22.(화) ~ 23.(수)')
T = tables()
cover = T[0]
r = copy.deepcopy(rows(cover)[2])
set_cell(r.findall(W('tc'))[0], '소 속 센 터')
set_cell(r.findall(W('tc'))[1], '')
# 소속 칸 아래 "소속 센터" 대신 기존 행 유지 (추가하지 않음)

# ---------- 1. 이틀의 지도 ----------
m = T[1]
mr = rows(m)
def setrow(tr, vals):
    for c, v in zip(tr.findall(W('tc')), vals):
        if v is not None:
            set_cell(c, v)
setrow(mr[1], [None, 'AI 최신 트렌드와 도구 (11~12월)', '앱 주제 · 사용자 카드, 목표 자기 점검 시작 (1장 · 4장)'])
setrow(mr[4], [None, '첫 배포 · 데이터베이스 · 로그인', '① 공개 URL · 풀스택 앱 1차본 (Vercel 플러그인 배포도 시연)'])
setrow(mr[6], [None, '앱이냐 에이전트냐 — 일 맡기기', '③ 위임 지시서 · 앱/에이전트 판정표 (6장 양식)'])
setrow(mr[7], [None, '앱에 AI 기능 넣기', '④ AI 기능 배포본 · 품질 측정표 (6장 양식)'])
setrow(mr[8], [None, '데모데이 · 운영 기준 · 센터 확산 로드맵', '⑤ 운영 체크리스트 ⑥ 센터 확산 로드맵, 목표 점검 마무리 (4장 · 6장)'])

# 과정 목표 12항목 — '막혔을 때 3단계' 표 뒤에 넣는다
h_small = find_p('막혔을 때 3단계')
stuck = T[2]
goals = [
    ['영역', '이틀 뒤 내가 할 수 있는 것', '시작', '마무리'],
    ['AI 기본 이해', '① 11~12월 모델 · 에이전트 · 코딩 도구를 등급과 날짜로 설명한다', '□', '□'],
    ['AI 기본 이해', '② 학생 · 교수 · 직원이 AI를 쓰는 방식이 바뀐 점과 AI 기본법의 의무를 말한다', '□', '□'],
    ['AI 기본 이해', '③ 무료 · 유료 조건과 개인정보 입력 기준을 안다', '□', '□'],
    ['활용 원리', '④ 토큰 · 컨텍스트 윈도우로 “AI는 기억하지 않는다”를 설명한다', '□', '□'],
    ['활용 원리', '⑤ 목표 · 맥락 · 검증으로 지시하고 결과 확인 기준 3줄로 검수한다', '□', '□'],
    ['활용 원리', '⑥ 하네스와 에이전트 루프로 같은 모델이 다르게 일하는 이유를 안다', '□', '□'],
    ['바이브코딩', '⑦ 사양서 1쪽으로 화면을 만들고 GitHub 저장소로 관리한다', '□', '□'],
    ['바이브코딩', '⑧ Supabase로 저장 · 로그인 · RLS를 붙여 공개 URL로 배포한다', '□', '□'],
    ['바이브코딩', '⑨ 브랜치 → 미리보기 → PR → 병합 → 되돌리기를 한 번 돈다', '□', '□'],
    ['에이전트 활용', '⑩ 판단 질문 5개로 앱으로 만들 일과 에이전트에게 맡길 일을 가른다', '□', '□'],
    ['에이전트 활용', '⑪ 5줄 지시서로 일을 맡기고 승인 · 검수한다', '□', '□'],
    ['에이전트 활용', '⑫ 운영 5대 점검과 AI 활용 규칙으로 센터 확산 계획을 세운다', '□', '□'],
]
gt = set_widths(fill_table(T[22], goals), [16, 60, 12, 12])
gh = clone_p(h_small, '과정 목표 12항목 — 시작(1일차 09:00)과 마무리(2일차 16:50)에 체크')
gn = clone_p(find_p('※ ‘아니오’가'), '※ 마무리에도 비어 있는 한 항목을 4장 「센터 확산 로드맵」 1주 차 할 일로 옮깁니다.')
stuck.addnext(gh); gh.addnext(gt); gt.addnext(gn)

# ---------- 2. 용어집: 행 추가 ----------
g = T[3]
last = rows(g)[-1]
for k, v in [
    ('플러그인', '코딩 에이전트에 서비스 지식 · 명령을 더하는 확장. 예: Vercel 플러그인 → “Vercel에 배포해 줘”로 배포'),
    ('MCP · 스킬', 'AI를 외부 도구 · 데이터에 잇는 공개 표준 / 반복 지시를 묶어 저장한 작업 설명서'),
    ('관리형 에이전트', '회사 서버에서 오래 도는 에이전트(예: Claude Managed Agents, Gemini Agent). 사람은 목표 · 승인 · 검수'),
    ('판단 질문 5개', '절차 · 결과 일관성 · 입력 형식 · 빈도 · 틀렸을 때 피해 — 앱으로 만들지 에이전트에게 맡길지 가르는 질문'),
]:
    nr = copy.deepcopy(last)
    tcs = nr.findall(W('tc'))
    set_cell(tcs[0], k); set_cell(tcs[1], v)
    g.append(nr)

# ---------- 3. 키 카드: 규칙 5번째 ----------
set_p(find_p('키 규칙 4가지'), '키 규칙 5가지')
r4 = find_p('□  환경변수를 바꾼 뒤에는')
r5 = clone_p(r4, '□  Gemini API는 결제 계정에 사용량 상한을 먼저 건다 — Gemini 4 계열 API 단가가 12. 7.부터 두 배로 올랐다')
r4.addnext(r5)

# ---------- 4-4 센터 확산 로드맵 ----------
set_p(find_p('4-4.'), '4-4. 센터 확산 로드맵 — 내 앱과 우리 센터의 첫 30일 (D2-4)')
rt = T[8]
rr = rows(rt)
setrow(rr[0], ['1주 · 정리', 'README · 관리자 2인 · 운영 5대 점검 판정 · 목표 점검에서 남은 1항목 — '])
setrow(rr[1], ['2주 · 동료 시험', '써 볼 교수 · 직원 2~3명과 받을 의견: '])
setrow(rr[2], ['3~4주 · 한 반 공개', '과목 · 부서와 AI 활용 규칙 단계(6-5): '])
setrow(rr[3], ['30일 · 센터 공유', '센터 앱 갤러리 등록 · 다음 학기 계획: '])
for k in [('센터 지원 구조', '□ 교원 연수   □ 교육과정 워크숍   □ 학과 앱 지원   — 먼저 할 것과 담당: '),
          ('확산 대상', '첫 학기 함께할 학과 · 부서와 인원: ')]:
    nr = copy.deepcopy(rr[3]); setrow(nr, list(k)); rt.append(nr)

# ---------- 5. 지시문 카드: 11 · 12 추가 ----------
c10 = T[18]
def card(no, tool, title, text):
    n = copy.deepcopy(c10)
    ps = n.findall('.//' + W('p'))
    set_p(ps[0], no); set_p(ps[1], tool); set_p(ps[2], title); set_p(ps[3], text)
    return n
c11 = card('카드 11', 'Claude Code + Vercel 플러그인', '말로 배포하기 (D1-4 시연 · 선택)',
           '“Vercel 플러그인을 설치했어요(/plugin install vercel). 이 저장소를 Vercel에 배포해 주세요. VITE_SUPABASE_URL과 VITE_SUPABASE_ANON_KEY는 Vercel 프로젝트 환경변수에 넣고, 비밀 키는 넣지 마세요. 끝나면 공개 주소와 배포 로그 요약을 알려 주세요.”')
c12 = card('카드 12', 'Claude · Gemini · ChatGPT', '앱이냐 에이전트냐 판정 (D2-2)',
           '“아래 업무를 판단 질문 5개(절차가 정해져 있나 · 결과가 매번 같아야 하나 · 입력 형식이 일정한가 · 자주 여러 사람이 반복하나 · 틀리면 피해가 큰가)로 따져 ‘앱 / 에이전트 / 에이전트로 먼저 해 보고 앱’ 중 하나로 판정해 주세요. 표로: 질문 | 판단 | 근거. 업무: ___”')
c13 = card('카드 13', 'Claude · Gemini · ChatGPT', 'AI 활용 규칙 문장 (D2-4)',
           '“우리 센터가 지원하는 ___ 과목 과제에 쓸 AI 활용 규칙을 써 주세요. 허용 단계(1 금지 ~ 5 자유)를 하나 고르고, 학생이 할 수 있는 것 · 하면 안 되는 것 · 제출할 AI 사용 기록 · AI 사용 표기 문장을 각각 두세 줄로. 학생이 읽을 쉬운 말로.”')
# 카드 사이 간격 문단(원본에 있는 빈 문단) 유지
sp = None
for p in paras():
    if not ptext(p).strip() and not p.findall('.//' + W('br')):
        prev = p.getprevious()
        if prev is not None and prev.tag == W('tbl') and 'カ' not in 'x' and ptext(prev).startswith('카드'):
            sp = p; break
c10.addnext(c11)
gap1 = copy.deepcopy(sp) if sp is not None and sp.tag == W('p') else None
if gap1 is not None:
    c11.addnext(gap1); gap1.addnext(c12)
    gap2 = copy.deepcopy(sp); c12.addnext(gap2); gap2.addnext(c13)
else:
    c11.addnext(c12); c12.addnext(c13)

# ---------- 6-3 판정표 ----------
set_p(find_p('6-3.'), '6-3. 앱/에이전트 판정표 — 판단 질문 5개 (D2-2)')
old = T[21]
judge = [
    ['판단 질문', '업무 A: ', '업무 B: ', '업무 C: '],
    ['① 절차가 정해져 있나', '예 · 아니오', '예 · 아니오', '예 · 아니오'],
    ['② 결과가 매번 같아야 하나', '예 · 아니오', '예 · 아니오', '예 · 아니오'],
    ['③ 입력 형식이 일정한가', '예 · 아니오', '예 · 아니오', '예 · 아니오'],
    ['④ 자주 · 여러 사람이 반복하나', '예 · 아니오', '예 · 아니오', '예 · 아니오'],
    ['⑤ 틀렸을 때 피해가 큰가', '예 · 아니오', '예 · 아니오', '예 · 아니오'],
    ['판정', '앱 · 에이전트 · 먼저 에이전트', '앱 · 에이전트 · 먼저 에이전트', '앱 · 에이전트 · 먼저 에이전트'],
]
jt = set_widths(fill_table(T[22], judge), [31, 23, 23, 23])
old.addprevious(jt)
body.remove(old)
jn = clone_p(find_p('※ ‘아니오’가'), '※ ‘예’가 많으면 앱, ‘아니오’가 많으면 에이전트. 애매하면 실무 순서대로: 에이전트로 먼저 해 보고 → 절차가 굳으면 앱으로 → 에이전트가 그 앱을 도구로 씁니다.')
jt.addnext(jn)

# ---------- 6-5 AI 활용 규칙 ----------
last_note = find_p('※ ‘아니오’가')
set_p(last_note, '※ ‘아니오’가 나온 줄이 센터 확산 로드맵 1주 차의 할 일입니다. 학생 공개 전에는 실제 학생 정보 없이 시작합니다.')
h65 = clone_p(find_p('6-4.'), '6-5. AI 활용 규칙 — 과제 · 평가 AI 허용 단계와 AI 사용 표기 (D2-4)')
rules = [
    ['단계', '이름', '학생이 할 수 있는 것', '함께 내는 것'],
    ['1', '사용 금지', '평가 중 AI를 쓰지 않는다 (시험 · 실기 · 구술)', '—'],
    ['2', '아이디어 · 점검만', '주제 찾기 · 맞춤법 점검에만 쓴다. 본문은 직접 쓴다', 'AI 사용 표기 한 줄'],
    ['3', '초안 보조', 'AI 초안을 받아 고쳐 쓴다. 사실 확인은 본인 책임', '사용한 지시문 · 고친 부분 표시'],
    ['4', '함께 만들기', 'AI와 나눠 만든다. 과정과 판단을 기록한다', 'AI 사용 기록(대화 링크 · 판단 이유)'],
    ['5', '자유 사용', '도구 선택까지 자유. 결과의 품질과 책임은 본인', '결과 설명 · 검증 방법'],
]
rt2 = set_widths(fill_table(T[22], rules), [8, 16, 46, 30])
n65 = clone_p(last_note, '※ AI 사용 표기 예: 「이 과제의 초안 구성은 Claude(2026. 12.)로 정리했고, 사실 확인과 최종 문장은 직접 작성했습니다.」 인공지능 기본법(2026. 1. 22. 시행)은 생성형 AI 결과물 표시 의무를 정합니다.')
last_note.addnext(h65); h65.addnext(rt2); rt2.addnext(n65)

# ---------- 7. 12월 최신 정보 ----------
brp = None
for p in paras():
    if p.findall('.//' + W('br')) and not ptext(p).strip():
        brp = p
h1proto = find_p('6. 2일차 양식')
pb = copy.deepcopy(brp)
h7 = clone_p(h1proto, '7. 12월 최신 정보 — 2026. 12. 19. 기준')
lead = clone_p(find_p('그대로 복사해 쓰고'), '11월 3일판 이후 바뀐 것만 모았습니다. 요금 · 무료 조건은 바뀔 수 있어 교육 당일 아침 다시 확인합니다.')
models = [
    ['구분', 'Anthropic (Claude)', 'Google (Gemini)', 'OpenAI (GPT)'],
    ['최상위', 'Fable 5.2 (11. 9.)', 'Gemini 4 Carbon (11. 10. 일반 공개)', 'GPT-6.3 Astra (12. 11.)'],
    ['일상 · 코딩', 'Opus 5.5 · Sonnet 5.5', 'Gemini 4 Argon · 3.8 Flash', 'GPT-6.2 Sol · 6.1 Terra'],
    ['가볍고 싼', 'Haiku 5.5', 'Flash-Lite · Gemini Helium (12. 18.)', 'GPT-6 Luna'],
    ['12월 에이전트', 'Managed Agents 베타 (12. 2.)', 'Gemini Agent에 타사 모델 (12. 10.)', 'Codex 지속 모드 (6.3 Astra)'],
]
mt = set_widths(fill_table(T[22], models), [16, 28, 28, 28])
upd = [
    ['바뀐 것', '이번 과정에 주는 의미', '날짜', '확인'],
    ['AI Studio 무료(Starter) 게시 앱 2개 → 10개(지역별)', '센터 실습 앱을 결제 없이 더 올릴 수 있음 (Workspace 계정 제외)', '12. 15.', '□'],
    ['AI Studio Firestore 데이터 보기 · 게시 앱 분석 탭', '저장된 데이터와 방문 · 오류를 화면에서 확인', '12. 15.', '□'],
    ['Gemini 4 Carbon · Argon API 단가 2배', 'API 키에 사용량 상한, 실습은 3.8 Flash 권장', '12. 7.', '□'],
    ['Claude Code + Vercel 플러그인', '“배포해 줘”로 배포 · 환경변수 설정까지', '3월~', '□'],
    ['Supabase Free: 활성 2개 · 500MB · 1주 미사용 일시정지', '교육 뒤 1주 안에 한 번 열어 두기', '12. 16. 확인', '□'],
    ['Vercel Hobby: 개인 · 비상업', '학교 공식 운영은 Pro 또는 학교 계정 검토', '—', '□'],
]
ut = set_widths(fill_table(T[22], upd), [36, 42, 12, 10])
mnote = clone_p(find_p('※ ‘아니오’가'), '※ 모델 이름과 날짜는 각 회사 공식 발표 기준입니다. 실습 기본 모델: Claude Code는 플랜 기본값, Gemini API는 gemini-3.8-flash.')
# 문서 끝(sectPr 앞)에 붙이기
sect = body.find(W('sectPr'))
for el in [pb, h7, lead, mt, clone_p(find_p('막혔을 때 3단계'), '도구 · 무료 조건에서 바뀐 것'), ut, mnote]:
    sect.addprevious(el)

d.save(out)
print('saved', out)
