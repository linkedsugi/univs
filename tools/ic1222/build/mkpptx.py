import sys,os,glob
from pptx import Presentation
from pptx.util import Emu
for d in ['D1-1','D1-2','D1-3','D1-4','D2-1','D2-2','D2-3','D2-4']:
    p=Presentation(); p.slide_width=Emu(12192000); p.slide_height=Emu(6858000)
    for f in sorted(glob.glob(f'out/png/{d}/*.jpg')):
        s=p.slides.add_slide(p.slide_layouts[6])
        s.shapes.add_picture(f,0,0,p.slide_width,p.slide_height)
    p.save(f'out/{d}.pptx'); print(d, len(p.slides))
