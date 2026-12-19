import sys,glob
from PIL import Image
d=sys.argv[1];fs=sorted(glob.glob(f'png/{d}/*.jpg'))
s=int(sys.argv[2]) if len(sys.argv)>2 else 0
fs=fs[s:s+12]
W,H=640,360;cols=3;rows=(len(fs)+cols-1)//cols
c=Image.new('RGB',(W*cols,H*rows),'white')
for k,f in enumerate(fs):
    im=Image.open(f).resize((W-6,H-6));c.paste(im,((k%cols)*W+3,(k//cols)*H+3))
c.save(f'/tmp/sheet_{d}_{s}.jpg',quality=80)
