import math
from PIL import Image, ImageDraw, ImageFont, ImageChops, ImageFilter
import os; O=os.path.dirname(os.path.abspath(__file__))+'/'
S=2048;c=S/2
def ann(a,b,w):
    m=Image.new('L',(S,S),0);d=ImageDraw.Draw(m);d.ellipse((c-a,c-b,c+a,c+b),fill=255);d.ellipse((c-a+w,c-b+w,c+a-w,c+b-w),fill=0);return m
def half(top):
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).rectangle((0,0,S,c) if top else (0,c,S,S),fill=255);return m
def glow(im,col,box,blur,strength=1):
    m=Image.new('L',(S,S),0);ImageDraw.Draw(m).ellipse(box,fill=int(255*strength));m=m.filter(ImageFilter.GaussianBlur(blur));im.paste(col,mask=m)
def partial(bg,disc,light,shift,ring=False,tilt=22):
    """il sole (luce) al centro, il disco scuro spostato in basso a sinistra: resta una falce di luce in alto a destra"""
    R=S*.25;im=Image.new('RGB',(S,S),bg);d=ImageDraw.Draw(im)
    glow(im,light,(c-R*1.2,c-R*1.2,c+R*1.2,c+R*1.2),S*.05,.45)
    d.ellipse((c-R,c-R,c+R,c+R),fill=light)
    ang=math.radians(135+ (tilt if ring else 0));dx,dy=R*shift*math.cos(ang),R*shift*math.sin(ang)
    if ring:
        a,b,w=S*.46,S*.15,S*.03;im.paste(light,mask=ImageChops.multiply(ann(a,b,w),half(True)))
        # il disco scuro sta davanti all'anello di dietro e al sole
    Rd=R*1.0;d.ellipse((c+dx-Rd,c+dy-Rd,c+dx+Rd,c+dy+Rd),fill=disc)
    if ring:
        g=S*.018;im.paste(bg,mask=ImageChops.multiply(ann(a+g,b+g,w+2*g),half(False)))
        im.paste(light,mask=ImageChops.multiply(ann(a,b,w),half(False)))
        t=.62*2*math.pi;x,y=c+(a-w/2)*math.cos(t),c+(b-w/2)*math.sin(t);r1=S*.024;d.ellipse((x-r1,y-r1,x+r1,y+r1),fill=light)
        return im.rotate(tilt,resample=Image.BICUBIC,fillcolor=bg)
    return im
P={'M':partial('#111111','#111111','#ffffff',.22,ring=True),'N':partial('#111111','#111111','#ffffff',.45,ring=True),
   'P':partial('#5b4fe9','#2a2178','#ffffff',.22),'Q':partial('#5b4fe9','#2a2178','#ffffff',.45)}
for k,im in P.items():im.resize((512,512),Image.LANCZOS).save(O+k+'.png')
ALL={'I':Image.open(O+'I.png'),'M':P['M'],'N':P['N'],'L':Image.open(O+'L.png'),'P':P['P'],'Q':P['Q']}
W=len(ALL)*240;H=330;sheet=Image.new('RGB',(W,H),'#3b5b7a');d=ImageDraw.Draw(sheet)
fs=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',26);fl=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',40)
for i,(k,im) in enumerate(ALL.items()):
    sz=180;ic=im.convert('RGB').resize((sz,sz),Image.LANCZOS);m=Image.new('L',(sz,sz),0);ImageDraw.Draw(m).rounded_rectangle((0,0,sz-1,sz-1),radius=int(sz*.225),fill=255)
    x=i*240+30;sheet.paste(ic,(x,40),m);d.text((x+sz/2,250),'Orbita',font=fs,fill='white',anchor='mm');d.text((x+sz/2,300),k,font=fl,fill='#ffd84d',anchor='mm')
sheet.save(O+'home4.png')
big=Image.new('RGB',(4*512+3*24,512),'white')
for i,k in enumerate('MNPQ'):big.paste(P[k].resize((512,512),Image.LANCZOS),(i*536,0))
big.save(O+'big4.png')
