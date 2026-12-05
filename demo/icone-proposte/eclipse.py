import math
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter
import os; O=os.path.dirname(os.path.abspath(__file__))+'/'
S=2048;c=S/2
def ann(a,b,w):
    m=Image.new('L',(S,S),0);d=ImageDraw.Draw(m);d.ellipse((c-a,c-b,c+a,c+b),fill=255);d.ellipse((c-a+w,c-b+w,c+a-w,c+b-w),fill=0);return m
def half(top):
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).rectangle((0,0,S,c) if top else (0,c,S,S),fill=255);return m
def glow(im,col,box,blur,strength=1):
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).ellipse(box,fill=int(255*strength));m=m.filter(ImageFilter.GaussianBlur(blur))
    im.paste(col,mask=m)
def eclipse(bg,disc,light,ringcol=None,tilt=22):
    R=S*.25;im=Image.new('RGB',(S,S),bg)
    # la corona: luce morbida attorno al disco, più forte in alto a destra
    glow(im,light,(c-R*1.25,c-R*1.25,c+R*1.25,c+R*1.25),S*.05,.55)
    ox,oy=R*.05,-R*.05
    glow(im,light,(c-R*1.03+ox,c-R*1.03+oy,c+R*1.03+ox,c+R*1.03+oy),S*.008)
    d=ImageDraw.Draw(im)
    if ringcol:  # anello dietro
        a,b,w=S*.46,S*.15,S*.03;im.paste(ringcol,mask=ImageChops.multiply(ann(a,b,w),half(True)))
        glow(im,light,(c-R*1.03+ox,c-R*1.03+oy,c+R*1.03+ox,c+R*1.03+oy),S*.008)
    # l'anello di diamante: un lampo sul bordo. La luce prima, poi il disco sopra: il disco resta un'ombra piena
    t=math.radians(-40);x,y=c+R*1.0*math.cos(t),c+R*1.0*math.sin(t)
    glow(im,light,(x-S*.09,y-S*.09,x+S*.09,y+S*.09),S*.035,.9)
    d.ellipse((c-R,c-R,c+R,c+R),fill=disc)  # il disco scuro: la O è il bordo di luce
    r=S*.03;d.ellipse((x-r,y-r,x+r,y+r),fill=light)
    if ringcol:  # anello davanti, staccato dal disco da un filo scuro
        a,b,w=S*.46,S*.15,S*.03;g=S*.018
        im.paste(bg,mask=ImageChops.multiply(ann(a+g,b+g,w+2*g),half(False)))
        im.paste(ringcol,mask=ImageChops.multiply(ann(a,b,w),half(False)))
        t=.62*2*math.pi;x,y=c+(a-w/2)*math.cos(t),c+(b-w/2)*math.sin(t);r1=S*.024
        if (x-c)**2+(y-c)**2>R*R*1.2:d.ellipse((x-r1,y-r1,x+r1,y+r1),fill=ringcol)
        return im.rotate(tilt,resample=Image.BICUBIC,fillcolor=bg)
    return im
P={'I':eclipse('#111111','#111111','#ffffff','#ffffff'),'J':eclipse('#5b4fe9','#2a2178','#ffffff','#ffffff'),
   'K':eclipse('#111111','#111111','#ffffff'),'L':eclipse('#5b4fe9','#2a2178','#ffffff')}
import importlib.util
for k,im in P.items():im.resize((512,512),Image.LANCZOS).save(O+k+'.png')
P0={k:Image.open(O+k+'.png') for k in 'EG'}
ALL={'E':P0['E'],'G':P0['G'],**P}
W=len(ALL)*240;H=330;sheet=Image.new('RGB',(W,H),'#3b5b7a');d=ImageDraw.Draw(sheet)
fs=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',26);fl=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',40)
for i,(k,im) in enumerate(ALL.items()):
    sz=180;ic=im.convert('RGB').resize((sz,sz),Image.LANCZOS);m=Image.new('L',(sz,sz),0);ImageDraw.Draw(m).rounded_rectangle((0,0,sz-1,sz-1),radius=int(sz*.225),fill=255)
    x=i*240+30;sheet.paste(ic,(x,40),m);d.text((x+sz/2,250),'Orbita',font=fs,fill='white',anchor='mm');d.text((x+sz/2,300),k,font=fl,fill='#ffd84d',anchor='mm')
sheet.save(O+'home3.png')
big=Image.new('RGB',(4*512+3*24,512),'white')
for i,k in enumerate('IJKL'):big.paste(P[k].resize((512,512),Image.LANCZOS),(i*536,0))
big.save(O+'big3.png')
