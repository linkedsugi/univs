"""자료실 파일을 PDF 한 개(책갈피 포함)와 ZIP 한 개로 묶습니다. build_pdfs.mjs가 부릅니다."""
import json, os, sys, zipfile
from pypdf import PdfReader, PdfWriter

site, slug, prefix = sys.argv[1:4]
items = json.load(sys.stdin)
w = PdfWriter()
for it in items:
    if it['href'].endswith('.pdf'):
        start = len(w.pages)
        w.append(PdfReader(os.path.join(site, it['href'])), import_outline=False)
        w.add_outline_item(it['title'], start)
w.add_metadata({'/Title': f'{prefix} 전체 문서'})
w.write(os.path.join(site, f'files/{slug}-all-docs.pdf'))
with zipfile.ZipFile(os.path.join(site, f'files/{slug}-all-docs.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
    for i, it in enumerate(items, 1):
        name = it['title'].replace('/', '·').replace(' ', '_')
        z.write(os.path.join(site, it['href']), f"{prefix}/{i:02d}_{name}{os.path.splitext(it['href'])[1]}")
print('묶음', len(w.pages), '쪽,', len(items), '개')
