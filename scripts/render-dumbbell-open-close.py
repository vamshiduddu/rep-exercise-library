from PIL import Image,ImageDraw,ImageFont
import math
from pathlib import Path
import numpy as np
W=480; SCALE=174
fontpath='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
boldpath='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font=lambda size,bold=False:ImageFont.truetype(boldpath if bold else fontpath,size)
right=np.array([.91,-.415,0]); right/=np.linalg.norm(right)
cam=np.array([.415,.91,.72]);cam/=np.linalg.norm(cam)
up=np.cross(right,cam);up/=np.linalg.norm(up)
center=np.array([0,.12,.17]);
def p(v):
 v=np.array(v)-center
 return (240+SCALE*v.dot(right), 252-SCALE*v.dot(up))
def depth(v):return np.array(v).dot(cam)
BG='#f7faf8'; dark='#172e32'; skin='#bd845f'; skinshade='#9f684a'; skinglow='#d6a180'; teal='#1b8177'; tealshadow='#12615e'; pants='#344b5d'; pantshade='#253c4c'; shoe='#27343a'; white='#f5f6ef'
def mix(a,b,t):return tuple(np.array(a)*(1-t)+np.array(b)*t)
def ellipse(draw,pos,rx,ry,fill,outline=None,w=1):
 x,y=pos;draw.ellipse((x-rx,y-ry,x+rx,y+ry),fill=fill,outline=outline,width=w)
def roundseg(d,a,b,ra,rb,fill,edge, highlight=None):
 a=np.array(p(a));b=np.array(p(b));v=b-a;n=np.linalg.norm(v);perp=np.array([-v[1],v[0]])/max(n,.001);r1=ra*SCALE;r2=rb*SCALE
 pts=[tuple(a+perp*r1),tuple(b+perp*r2),tuple(b-perp*r2),tuple(a-perp*r1)]
 d.polygon(pts,fill=fill);ellipse(d,a,r1,r1,fill);ellipse(d,b,r2,r2,fill);d.line([pts[0],pts[1]],fill=edge,width=2);d.line([pts[2],pts[3]],fill=edge,width=2)
 if highlight:d.line([tuple(a+perp*r1*.40),tuple(b+perp*r2*.40)],fill=highlight,width=3)
def disk(d,x,y,z,r,fill,outline=None):
 q=[p((x+r*math.cos(t),y+r*math.sin(t),z)) for t in np.linspace(0,2*math.pi,64)];d.polygon(q,fill=fill)
 if outline:d.line(q+[q[0]],fill=outline,width=2)
def dumbbell(d):
 for z in np.linspace(.018,.056,4): disk(d,0,.74,z,.106,'#2d3b41')
 disk(d,0,.74,.058,.106,'#4d6267','#24343a');
 for z in np.linspace(.06,.255,18):disk(d,0,.74,z,.024,'#9aa6a5')
 for z in np.linspace(.258,.312,5):disk(d,0,.74,z,.10,'#26363c')
 disk(d,0,.74,.314,.10,'#566a70','#25373d');disk(d,0,.74,.316,.047,'#37494e');disk(d,0,.74,.319,.023,'#839396')
def leg_positions(t):
 # Lift apart first, close over the obstacle, reopen then lower. No foot/weight contact.
 if t<.14: lift=0;close=0
 elif t<.36: lift=(1-math.cos(math.pi*(t-.14)/.22))/2;close=0
 elif t<.48: lift=1;close=(1-math.cos(math.pi*(t-.36)/.12))/2
 elif t<.62: lift=1;close=1
 elif t<.76: lift=1;close=(1+math.cos(math.pi*(t-.62)/.14))/2
 elif t<.94: lift=(1+math.cos(math.pi*(t-.76)/.18))/2;close=0
 else:lift=0;close=0
 legs=[]
 for sign in (-1,1):
  hip=(sign*.095,-.045,.13);ax=sign*(.43-.355*close);az=.12+.31*lift
  dy=math.sqrt(max(.36,.91**2-(ax-hip[0])**2-(az-hip[2])**2)); ankle=(ax,hip[1]+dy,az)
  knee=mix(hip,ankle,.49);knee=(knee[0],knee[1],knee[2]+.035)
  toe=(ax,ankle[1]+.10,az+.02)
  legs.append((sign,hip,knee,ankle,toe))
 return legs,lift,close
frames=[]
for n in range(36):
 t=n/36;legs,lift,close=leg_positions(t);i=Image.new('RGB',(W,W),BG);d=ImageDraw.Draw(i)
 d.rounded_rectangle((12,12,468,468),radius=23,fill='#ffffff',outline='#dce8e4',width=2)
 d.text((28,27),'CORE / CONTROLLED MOVEMENT',font=font(13,True),fill='#47736e')
 phase='TOGETHER ABOVE' if close>.65 else ('SPREAD TO SIDES' if lift<.35 else 'LIFT & OPEN')
 d.text((28,52),phase,font=font(25,True),fill=dark)
 d.line((28,87,452,87),fill='#e2eeea',width=2)
 # mat and shadows
 corners=[p(v) for v in [(-.62,-.85,0),(.62,-.85,0),(.62,1.15,0),(-.62,1.15,0)]]
 d.polygon(corners,fill='#dcebe7');d.line(corners+[corners[0]],fill='#b9d2c9',width=2)
 # body shadow
 for a,b in [((0,-.6,0),(0,.1,0)),*((((h[0],h[1],0),(an[0],an[1],0))) for _,h,k,an,toe in legs)]:
  d.line([p(a),p(b)],fill='#c2d7cf',width=23)
 # Far arm/leg, torso, dumbbell, near leg layered. All limbs fixed at hips and elbows.
 def drawleg(s,h,k,an,toe):
  far=s<0; mid=mix(h,k,.65);roundseg(d,h,mid,.105,.083,pantshade if far else pants,dark);roundseg(d,mid,k,.080,.061,skinshade if far else skin,dark);roundseg(d,k,an,.062,.043,skinshade if far else skin,dark, None if far else skinglow);roundseg(d,an,toe,.056,.045,shoe,dark);d.line([p((an[0],an[1],an[2]-.033)),p((toe[0],toe[1],toe[2]-.026))],fill=white,width=4)
 def arm(s):
  sh=(s*.155,-.52,.48);el=(s*.32,-.49,.075);wr=(s*.29,-.12,.057);hand=(s*.28,-.04,.045)
  roundseg(d,sh,el,.073,.052,tealshadow if s<0 else teal,dark);roundseg(d,el,wr,.047,.032,skinshade if s<0 else skin,dark);roundseg(d,wr,hand,.032,.037,skinshade if s<0 else skin,dark)
 arm(-1);drawleg(*legs[0]);
 # torso in a reclined pose, with pelvis on the mat.
 hips=(0,-.04,.17);waist=(0,-.22,.27);shoulder=(0,-.52,.48)
 roundseg(d,hips,waist,.138,.127,pants,dark);roundseg(d,waist,shoulder,.13,.167,teal,dark,'#61b1a3');
 # center seam and neck/head
 roundseg(d,shoulder,(0,-.60,.57),.068,.055,skin,dark)
 hp=p((0,-.65,.67));ellipse(d,hp,22,26,skin,dark,2);d.pieslice((hp[0]-22,hp[1]-26,hp[0]+22,hp[1]+26),175,355,fill='#243639')
 ellipse(d,(hp[0]-4,hp[1]+6),2.3,2.3,dark)
 arm(1);dumbbell(d);drawleg(*legs[1]);
 # Clear top-view key in footer: the two foot dots show actual separation.
 d.rounded_rectangle((28,398,452,449),radius=11,fill='#eef4f1');d.text((43,405),'Dumbbell stays on the floor',font=font(15,True),fill=dark)
 d.text((43,426),'Both feet lift, meet, then open under control.',font=font(12),fill='#47736e')
 # small diagram of the obstacle between feet
 bx=401;by=420;ellipse(d,(bx,by),9,9,'#647a7e'); sep=24-16*close
 y=by-13*lift
 ellipse(d,(bx-sep,y),5,9,'#1b8177');ellipse(d,(bx+sep,y),5,9,'#1b8177')
 frames.append(i)
# global palette reduces flicker and bytes
palette=frames[0].quantize(colors=96,method=Image.Quantize.MEDIANCUT)
fs=[f.quantize(palette=palette,dither=Image.Dither.NONE) for f in frames]
out=Path(__file__).resolve().parents[1] / 'public/exercise-media/seated-dumbbell-open-close.gif';fs[0].save(out,save_all=True,append_images=fs[1:],duration=100,loop=0,disposal=1,optimize=True)
print(out,out.stat().st_size, 'frames:',Image.open(out).n_frames)
