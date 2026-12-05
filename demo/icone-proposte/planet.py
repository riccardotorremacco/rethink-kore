import math
from PIL import Image, ImageDraw, ImageFont, ImageChops
import os; O=os.path.dirname(os.path.abspath(__file__))+'/'
S=2048;c=S/2
def ann(a,b,w):  # anello ellittico pieno (maschera)
    m=Image.new('L',(S,S),0);d=ImageDraw.Draw(m);d.ellipse((c-a,c-b,c+a,c+b),fill=255);d.ellipse((c-a+w,c-b+w,c+a-w,c+b-w),fill=0);return m
def half(top):
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).rectangle((0,0,S,c) if top else (0,c,S,S),fill=255);return m
def planet(bg,fg,dim,solid=False,tilt=22):
    a,b,w=S*.46,S*.15,S*.032;R=S*.27
    im=Image.new('RGB',(S,S),bg)
    im.paste(fg,mask=ImageChops.multiply(ann(a,b,w),half(True)))           # dietro
    d=ImageDraw.Draw(im);d.ellipse((c-R,c-R,c+R,c+R),fill=fg)                    # il pianeta: la O
    if not solid:r=R*.5;d.ellipse((c-r,c-r,c+r,c+r),fill=bg)
    g=S*.022;im.paste(bg,mask=ImageChops.multiply(ann(a+g,b+g,w+2*g),half(False)))  # filo che stacca l'anello dal pianeta
    im.paste(fg,mask=ImageChops.multiply(ann(a,b,w),half(False)))                # davanti
    t=.18*2*math.pi;x,y=c+(a-w/2)*math.cos(t),c+(b-w/2)*math.sin(t);r1=S*.05;r0=r1+g    # la luna sull'anello, davanti
    d.ellipse((x-r0,y-r0,x+r0,y+r0),fill=bg);d.ellipse((x-r1,y-r1,x+r1,y+r1),fill=fg)
    t=.62*2*math.pi;x,y=c+(a-w/2)*math.cos(t),c+(b-w/2)*math.sin(t);r1=S*.026     # e una piccola dietro
    if (x-c)**2+(y-c)**2>R*R:d.ellipse((x-r1,y-r1,x+r1,y+r1),fill=fg)
    return im.rotate(tilt,resample=Image.BICUBIC,fillcolor=bg)
P={'E':planet('#111111','#ffffff','#8a8a8a'),'F':planet('#ffffff','#111111','#9a9a9a'),'G':planet('#5b4fe9','#ffffff','#c9c4fa'),'H':planet('#111111','#ffffff','#8a8a8a',solid=True)}
for k,im in P.items():im.resize((512,512),Image.LANCZOS).save(O+k+'.png')
W=4*240;H=330;sheet=Image.new('RGB',(W,H),'#3b5b7a');d=ImageDraw.Draw(sheet)
fs=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',26);fl=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',40)
for i,(k,im) in enumerate(P.items()):
    sz=180;ic=im.resize((sz,sz),Image.LANCZOS);m=Image.new('L',(sz,sz),0);ImageDraw.Draw(m).rounded_rectangle((0,0,sz-1,sz-1),radius=int(sz*.225),fill=255)
    x=i*240+30;sheet.paste(ic,(x,40),m);d.text((x+sz/2,250),'Orbita',font=fs,fill='white',anchor='mm');d.text((x+sz/2,300),k,font=fl,fill='#ffd84d',anchor='mm')
sheet.save(O+'home2.png')
big=Image.new('RGB',(1060,512),'white');big.paste(P['E'].resize((512,512),Image.LANCZOS),(0,0));big.paste(P['G'].resize((512,512),Image.LANCZOS),(548,0));big.save(O+'big2.png')
