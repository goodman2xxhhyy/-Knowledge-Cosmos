import numpy as np,io,base64,json
from scipy.ndimage import map_coordinates
from PIL import Image,ImageDraw
np.random.seed(21)
out=[]
def pack(a):
 b=io.BytesIO()
 Image.fromarray(np.clip(a,0,255).astype('uint8')).save(b,'JPEG',quality=91)
 out.append('data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode())
def noise(k,m=None):
 m=m or k
 return map_coordinates(np.random.randn(m,k*2),[y*m,x*k*2],order=1,mode='grid-wrap')
def fb(k):
 return sum(noise(k*2**i)*.65**i for i in range(6))
def color(z,p):
 return np.stack([np.interp(z,np.linspace(-2,2,len(c)),c) for c in zip(*[bytes.fromhex(t) for t in p.split()])],-1)
y,x=np.mgrid[:512,:1024]/512
x=x/2
for i,p in enumerate(['e94a02 ff8606 ffc53c ffe881 fffff4','352120 a05632 dd9263 ffdaa6 fff2d6','132845 235497 348daa 8eb48a e2dfca','492820 a65636 dcaa7a f9e5bf fff8ea','18344a 217782 46c2bc b2eef2 ffffff','392a41 735895 9584cc ecc4e9 fffaff','351710 903222 c35330 f78b57 ffd7ab','101c48 223ba3 426fe2 88c6ff edfdff','504335 95775e d0b892 f2dca6 fffbef','292d39 626574 99958c dad7d5 ffffff']):
 z=fb(5)+.38*fb(44)
 if i==0:z=.5*fb(13)+.7*fb(68)+.5*noise(240)
 if i in [3,5,7,8]:
  t=y+.006*fb(5)+.002*fb(25)
  z=.84*np.sin(t*50)+.35*np.sin(t*180)+.32*np.cos(t*470)+.21*z+.16*noise(80,400)
 a=color(z,p)
 if i in [2,4,7]:
  if i==2:a=color(z,'0b234f 123675 1764aa 247b9c 69aaca');a=np.where((z>.42)[...,None],color(fb(8),'1a4853 316554 648461 beae81 ece3c4'),a)
  a+=(np.clip((fb(10)+.45*fb(55)-.52)*.39,0,.94)[...,None])*(255-a)
 pack(a)
y,x=np.mgrid[:1200,:2160]/1200
x=x/1.8
d=y-.8+.69*x+.06*fb(4)
z=np.exp(-abs(d)*6)*np.exp(.43*fb(7)+.21*fb(60))
a=np.array([3.,6.,14.])+z[...,None]*[11,21,37]+np.maximum(0,fb(4))[...,None]*[2,2,5]
pack(a)
open('src/maps.js','w').write('const maps='+json.dumps(out)+';')
