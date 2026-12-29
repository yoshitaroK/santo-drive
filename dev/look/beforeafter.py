# 前後の絵を1枚に： beforeafter.py <出力> <前の絵> <今の絵> [<前> <今> …]
import sys,os
from PIL import Image,ImageDraw,ImageFont
P=os.environ['WORK']+'/look/';o=sys.argv[1];L=sys.argv[2:];f=ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf',44)
w,h=1200,554;s=Image.new('RGB',(w*2+12,(h+12)*(len(L)//2)-12),'white')
for i,k in enumerate(L):
    a=Image.open(P+k+'.png').convert('RGB').resize((w,h),Image.LANCZOS);d=ImageDraw.Draw(a);t='前' if i%2==0 else '今';d.rounded_rectangle((16,14,92,74),12,fill=(20,24,32) if i%2==0 else (200,40,30));d.text((32,20),t,font=f,fill='white');s.paste(a,(i%2*(w+12),i//2*(h+12)))
s.save(P+o,quality=92)
