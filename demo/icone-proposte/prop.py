import math
from PIL import Image, ImageDraw, ImageFont
import os; O=os.path.dirname(os.path.abspath(__file__))+'/'
F='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
S=2048  # disegno grande, poi rimpicciolisco: bordi puliti
def orbit(bg,fg,dim,letter=None,lcol=None,tilt=-27,rx=.40,ry=.135,w=.022):
    im=Image.new('RGBA',(S,S),bg);c=S/2
    if letter:
        d=ImageDraw.Draw(im);d.text((c,c+S*.01),letter,font=ImageFont.truetype(F,int(S*.5)),fill=lcol,anchor='mm')
    lay=Image.new('RGBA',(S,S),(0,0,0,0));d=ImageDraw.Draw(lay)
    a,b=S*rx,S*ry
    pts=[(c+a*math.cos(t/400*2*math.pi),c+b*math.sin(t/400*2*math.pi)) for t in range(401)]
    # l'orbita: tratto sottile chiaro, due archi più scuri come nel logo
    d.line(pts,fill=dim,width=int(S*w*.6),joint='curve')
    d.line(pts[380:401]+pts[0:62],fill=fg,width=int(S*w),joint='curve');d.line(pts[165:227],fill=fg,width=int(S*w),joint='curve')
    for t,r in [(225,.05),(60,.065),(328,.035)]:
        x,y=pts[t];R=S*r;d.ellipse((x-R,y-R,x+R,y+R),fill=fg)
    lay=lay.rotate(tilt,resample=Image.BICUBIC,center=(c,c))
    if letter:  # la lettera passa davanti a metà orbita: tagliare non serve, l'orbita sta sopra
        pass
    im.alpha_composite(lay);return im.convert('RGB')
def logo():
    im=Image.new('RGB',(S,S),'white');l=Image.open(O+'../../assets/rethink-logo-trasparente.png').convert('RGBA')
    k=S*.9/l.width;l=l.resize((int(l.width*k),int(l.height*k)),Image.LANCZOS);im.paste(l,((S-l.width)//2,(S-l.height)//2),l);return im
P={'A':logo(),
   'B':orbit('#ffffff','#111111','#9a9a9a'),
   'C':orbit('#111111','#ffffff','#7a7a7a',letter='R',lcol='#ffffff'),
   'D':orbit('#5b4fe9','#ffffff','#b9b3f6')}
for k,im in P.items():im.resize((512,512),Image.LANCZOS).save(O+k+'.png')
# come appaiono sulla Home: 60 pt, angoli arrotondati dall'iPhone, nome sotto
W=4*240;H=330;sheet=Image.new('RGB',(W,H),'#3b5b7a');d=ImageDraw.Draw(sheet);fs=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',26);fl=ImageFont.truetype(F,40)
for i,(k,im) in enumerate(P.items()):
    sz=180;ic=im.resize((sz,sz),Image.LANCZOS);m=Image.new('L',(sz,sz),0);ImageDraw.Draw(m).rounded_rectangle((0,0,sz-1,sz-1),radius=int(sz*.225),fill=255)
    x=i*240+30;sheet.paste(ic,(x,40),m);d.text((x+sz/2,250),'Orbita',font=fs,fill='white',anchor='mm');d.text((x+sz/2,300),k,font=fl,fill='#ffd84d',anchor='mm')
sheet.save(O+'home.png')
