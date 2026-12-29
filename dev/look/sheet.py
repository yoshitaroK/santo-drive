# 絵を並べる： sh.py <出力> <列> <横幅> <絵の名前…>
import sys,os
from PIL import Image
P=os.environ['WORK']+'/look/';o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);L=sys.argv[4:];I=[Image.open(P+k+'.png').convert('RGB') for k in L];h=round(w*I[0].height/I[0].width);s=Image.new('RGB',(c*w,-(-len(L)//c)*h))
for i,a in enumerate(I):s.paste(a.resize((w,h),Image.LANCZOS),(i%c*w,i//c*h))
s.save(P+o+'.jpg',quality=91)
