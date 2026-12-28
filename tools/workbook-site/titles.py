"""원본 슬라이드·워크북 파일의 문서 제목을 이 과정 이름으로 맞춥니다(브라우저 탭에 보이는 제목). build_pdfs.mjs가 부릅니다."""
import json, os, re, sys, zipfile
from xml.sax.saxutils import escape
from pypdf import PdfReader, PdfWriter

site = sys.argv[1]
for it in json.load(sys.stdin):
    path, title = os.path.join(site, it['href']), it['title']
    if path.endswith('.pdf'):
        r = PdfReader(path)
        if (r.metadata or {}).get('/Title') == title:
            continue
        w = PdfWriter(clone_from=r)
        w.add_metadata({'/Title': title, '/Author': 'MindCanvas'})
        w.write(path)
    elif path.endswith('.docx'):
        with zipfile.ZipFile(path) as z:
            parts = [(i, z.read(i)) for i in z.infolist()]
        core = next(b for i, b in parts if i.filename == 'docProps/core.xml').decode()
        new = re.sub(r'<dc:title>.*?</dc:title>|<dc:title/>', '', core, flags=re.S)
        new = re.sub(r'<dc:creator>.*?</dc:creator>', '<dc:creator>MindCanvas</dc:creator>', new)
        new = re.sub(r'<cp:lastModifiedBy>.*?</cp:lastModifiedBy>', '<cp:lastModifiedBy>MindCanvas</cp:lastModifiedBy>', new)
        new = new.replace('</cp:coreProperties>', f'<dc:title>{escape(title)}</dc:title></cp:coreProperties>')
        if new != core:
            with zipfile.ZipFile(path, 'w', zipfile.ZIP_DEFLATED) as z:
                for i, b in parts:
                    z.writestr(i, new.encode() if i.filename == 'docProps/core.xml' else b)
