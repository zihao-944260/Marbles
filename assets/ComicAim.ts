import {skillColors} from './ComicControls';
import {Color,Graphics} from 'cc';
import {Skill} from './Match';

const ink=new Color(18,12,27),paper=new Color(255,253,227),gold=new Color(255,218,32);
const orange=new Color(255,106,16),red=new Color(248,40,58),ice=new Color(84,243,255);
const blue=new Color(15,111,232),track=new Color(66,56,81),tau=Math.PI*2;

// All marks use the same projected coordinates as the ball. Local +X is the
// direction of travel, including on the second leg of a bank shot.
type Point={x:number,y:number};
type Marker=Point & {u:number,v:number,k:number,bank:boolean};
export type AimArt=Point & {
 r:number,u:number,v:number,charge:number,skill:Skill,cancel:boolean,
 marks:Marker[],bounce?:Point,hit?:Point & {r:number}
};

const arrow=[31,0,-9,23,-3,8,-14,10,-10,0,-14,-10,-3,-8,-9,-23];
const chevron=[13,0,-6,14,-13,10,-6,0,-13,-10,-6,-14];
const inset=[8,0,-6,10,-8,9,-2,0,-8,-9,-6,-10];
const divider=[-6,0,6,-4,6,0,-6,3];
const facet=[19,0,-2,0,-5,-9];
const spark=[0,19,3,4,14,0,3,-3,0,-19,-3,-4,-14,0,-3,3];
const bolt=[0,0,16,6,13,1,35,4,10,-7,12,-2];
const streak=[0,0,9,4,44,1,29,0,58,-3,8,-4];
const burst=[-25,6,-11,9,-14,23,-1,14,10,27,11,12,26,17,17,3,28,-6,12,-8,13,-22,2,-14,-11,-26,-11,-11,-27,-14,-17,-1];
function cut(g:Graphics,x:number,y:number,u:number,v:number,p:number[],k:number,c:Color){
 g.fillColor=c;
 for(let i=0;i<p.length;i+=2){
  const a=x+k*(p[i]*u-p[i+1]*v),b=y+k*(p[i]*v+p[i+1]*u);
  if(i)g.lineTo(a,b);else g.moveTo(a,b);
 }
 g.close();g.fill();
}
function arc(g:Graphics,x:number,y:number,r:number,start:number,span:number,w:number,c:Color){
 g.lineWidth=w;g.strokeColor=c;
 if(span>=tau)g.circle(x,y,r);
 else g.arc(x,y,r,start,start-span,false);
 g.stroke();
}
function color(a:AimArt){
 if(a.skill>=Skill.Ghost)return skillColors[a.skill];
 return a.skill===Skill.Fire?orange:a.skill===Skill.Steel||a.charge>=.98?ice:gold;
}
function target(g:Graphics,x:number,y:number,r:number){
 // A broken silhouette keeps the target and the contact point readable.
 for(let i=0;i<4;i++){
  const t=i*Math.PI/2;
  arc(g,x,y,r,t-.18,1.21,8,ink);
  arc(g,x,y,r,t-.18,1.21,3.5,paper);
  const u=Math.cos(t),v=Math.sin(t);
  cut(g,x+r*u,y+r*v,u,v,[-6,0,9,6,9,-6],1,ink);
  cut(g,x+r*u,y+r*v,u,v,[-2,0,7,3,7,-3],1,gold);
 }
}

// The meter and flight path stay cached until the drag or the table changes.
export function drawAim(g:Graphics,a:AimArt){
 const {x,y,u,v,r,charge:q}=a;
 const accent=color(a);
 for(const m of a.marks){
  cut(g,m.x,m.y,m.u,m.v,chevron,m.k,ink);
  cut(g,m.x,m.y,m.u,m.v,inset,m.k,m.bank?gold:paper);
 }
 if(a.hit)target(g,a.hit.x,a.hit.y,a.hit.r);
 arc(g,x,y-2,r,0,tau,22,ink);
 arc(g,x,y,r,0,tau,21,ink);
 arc(g,x,y,r,0,tau,15,paper);
 arc(g,x,y,r,0,tau,11,ink);
 arc(g,x,y,r,0,tau,8,track);
 if(a.cancel){
  arc(g,x,y,r,0,tau,10,red);
  return;
 }
 if(q>0){
  arc(g,x,y,r,Math.PI/2,q*tau,10,accent);
  arc(g,x,y,r+3,Math.PI/2,q*tau,2,paper);
 }
 // Twelve slanted cuts across a continuous fill retain small power changes.
 for(let i=0;i<12;i++){
  const t=Math.PI/2-i*tau/12,u=Math.cos(t),v=Math.sin(t);
  cut(g,x+r*u,y+r*v,u,v,divider,1,ink);
 }
 if(!q)return;
 // On close banks, shrink the pointer instead of covering the bounce point.
 const gap=a.bounce?Math.hypot(a.bounce.x-x,a.bounce.y-y)-r:
  a.hit?Math.hypot(a.hit.x-x,a.hit.y-y)-a.hit.r-r:Infinity;
 const k=Math.min(1,Math.max(.48,(gap-(a.bounce?25:9))/36));
 const ax=x+u*(r+4),ay=y+v*(r+4);
 cut(g,ax,ay,u,v,arrow,k*1.13,ink);
 cut(g,ax,ay,u,v,arrow,k*.88,paper);
 cut(g,ax,ay,u,v,arrow,k*.68,accent);
 cut(g,ax,ay,u,v,facet,k,accent===ice?blue:accent===orange?red:orange);
 if(a.bounce){
  const {x:bx,y:by}=a.bounce,scale=Math.min(1,Math.max(.5,gap/45));
  cut(g,bx,by,1,0,burst,scale,ink);
  cut(g,bx,by,1,0,burst,scale*.76,gold);
  cut(g,bx,by,1,0,spark,scale*.69,ink);
  cut(g,bx,by,1,0,spark,scale*.45,paper);
 }
}

const chip=[-10,0,1,5,10,0,-1,-5];
const ray=[-4,0,5,6,33,0,17,-1,24,-4,4,-5];
const frost=new Color(97,239,255,66),ember=new Color(255,133,36,80);

// The front of the marble is reserved for the pointer. A bank can also
// bring the route behind the marble, so leave space for its indicators.
function clearOfGuide(a:AimArt,x:number,y:number){
 const h=a.hit,b=a.bounce;
 if(h&&(x-h.x)**2+(y-h.y)**2<(h.r+18)**2)return false;
 if(!b)return true;
 if((x-b.x)**2+(y-b.y)**2<42**2)return false;
 for(const m of a.marks)if(m.bank&&(x-m.x)**2+(y-m.y)**2<25**2)return false;
 return true;
}

// Use elapsed time for every particle, keeping the same rhythm at 30/60 fps
// without spawning nodes or consuming random numbers used by the match.
function fullCharge(g:Graphics,a:AimArt,age:number,accent:Color){
 const {x,y,r,u,v}=a,heading=Math.atan2(v,u);
 const fire=a.skill===Skill.Fire,halo=fire?ember:frost;
 // A single outward snap as the last segment fills.
 if(age<.28){
  const t=age/.28,fade=1-t,rad=r+13+55*(1-fade*fade);
  for(let i=0;i<10;i++){
   const angle=heading+.82+i*(tau-1.64)/9;
   const dx=Math.cos(angle),dy=Math.sin(angle);
   const px=x+rad*dx,py=y+rad*dy;
   if(!clearOfGuide(a,px,py))continue;
   const k=fade*(i%3===0?1.28:.82);
   cut(g,px,py,dx,dy,ray,k,ink);
   cut(g,px+dx*2,py+dy*2,dx,dy,ray,k*.69,i%2?paper:accent);
   if(i%2)arc(g,x,y,rad-4,angle-.04,.35*fade,5*fade,accent);
  }
 }
 // Stagger twinkles and trailing shards along the two flanks and the rear.
 const rise=Math.min(1,age/.18);
 for(let i=0;i<14;i++){
  const t=(age*(1.23+.13*(i%5))+i*.618)%1;
  const star=i%4===0;
  const k=rise*Math.sin(Math.PI*t)*(star?.78:.62+.12*(i%3));
  if(k<.1)continue;
  const angle=heading+.95+i*(tau-1.9)/13+.19*Math.sin(4*t+i);
  const dx=Math.cos(angle),dy=Math.sin(angle);
  const rad=r+16+(star?28:45)*t;
  const px=x+dx*rad-u*24*t*t,py=y+dy*rad-v*24*t*t;
  if(!clearOfGuide(a,px,py))continue;
  if(star){
   const tilt=.46*Math.sin(age*5+i),c=Math.cos(tilt),s=Math.sin(tilt);
   g.fillColor=halo;g.circle(px,py,k*20);g.fill();
   cut(g,px,py,c,s,spark,k*1.17,ink);
   cut(g,px,py,c,s,spark,k,i===8?gold:accent);
   cut(g,px,py,c,s,spark,k*.63,paper);
  }else{
   cut(g,px,py,dx,dy,chip,k,ink);
   cut(g,px,py,dx,dy,chip,k*.64,i%3?accent:gold);
   g.fillColor=paper;g.circle(px-dx*11,py-dy*11,k*2.2);g.fill();
  }
 }
}

export function animateAim(g:Graphics,a:AimArt,time:number,fullAge:number){
 const {x,y,r,u,v,charge:q}=a;
 if(a.cancel||!q)return;
 const accent=color(a);
 if(fullAge>=0&&q>=.995)fullCharge(g,a,fullAge,accent);
 const phase=time*2.1;
 // A fixed spacing keeps the colour chase moving forward as the line grows.
 for(let i=Math.floor(time*10)%8;i<a.marks.length;i+=8){
  const m=a.marks[i];
  cut(g,m.x,m.y,m.u,m.v,inset,m.k,m.bank?orange:accent);
 }
 // A glint rides the leading edge of the power meter.
 const tip=Math.PI/2-q*tau,sx=x+r*Math.cos(tip),sy=y+r*Math.sin(tip);
 const pulse=.48+.13*Math.sin(phase*6)+.23*q;
 cut(g,sx,sy,1,0,spark,pulse,ink);
 cut(g,sx,sy,1,0,spark,pulse*.72,paper);
 for(const side of [-1,1]){
  // Leave the central lane open. Short, staggered streaks trail the marble.
  for(let i=0;i<3;i++){
   const k=Math.min(1,Math.max(0,(q-.1-i*.21)*3));
   if(!k)continue;
   const t=(phase+i*.36+(side<0?.47:0))%1;
   const d=r+18+i*9,back=7+t*27;
   const px=x-v*side*d-u*back,py=y+u*side*d-v*back;
   const size=k*Math.sin(Math.PI*t)*(i===1?1.14:.8);
   if(size<.08)continue;
   cut(g,px,py,-u,-v,streak,size,ink);
   cut(g,px-3*u,py-3*v,-u,-v,streak,size*.58,i===1?accent:paper);
  }
  if(q>.55){
   const fade=Math.min(1,(q-.55)*4);
   g.fillColor=ink;
   for(let i=0;i<5;i++){
    const d=r+6+(i%2)*7,back=32+10*i;
    g.circle(x-v*side*d-u*back,y+u*side*d-v*back,(3.4-.48*i)*fade);
   }
   g.fill();
  }
  if(q>.72){
   const t=Math.atan2(v,u)+side*(1.04+.08*Math.sin(phase*4));
   const dx=Math.cos(t),dy=Math.sin(t),px=x+dx*(r+10),py=y+dy*(r+10);
   const k=(q-.72)/.28*(.93+.18*Math.sin(phase*7+side));
   cut(g,px,py,dx,dy,bolt,k*1.22,ink);
   cut(g,px+dx*3,py+dy*3,dx,dy,bolt,k*.86,accent);
  }
 }
}

const wash=new Color(255,249,207,83);
export function originRing(g:Graphics,x:number,y:number,r:number,back:boolean){
 g.fillColor=wash;g.circle(x,y,r);g.fill();
 arc(g,x,y,r,0,tau,6,ink);
 arc(g,x,y,r,0,tau,3,back?red:paper);
 if(back){
  for(const sign of [-1,1])cut(g,x,y,.707,sign*.707,[-14,-3,14,-3,14,3,-14,3],1,paper);
 }
}

const gloveShadow=new Color(161,196,236),gloveWhite=new Color(255,254,248);
const clamp01=(v:number)=>Math.min(1,Math.max(0,v));
function ease(t:number){const f=clamp01(t);return f*f*(3-2*f)}

// Local origin at the fingertip. Bend the cuff away from the marble on release.
function glove(g:Graphics,x:number,y:number,size:number,angle:number,side:number){
 if(size<.02)return;
 const u=Math.cos(angle)*size,v=Math.sin(angle)*size;
 const X=(a:number,b:number)=>x+side*(a*u+b*v),Y=(a:number,b:number)=>y+a*v-b*u;
 const start=(a:number,b:number)=>g.moveTo(X(a,b),Y(a,b));
 const line=(a:number,b:number)=>g.lineTo(X(a,b),Y(a,b));
 const bend=(a:number,b:number,c:number,d:number)=>g.quadraticCurveTo(X(a,b),Y(a,b),X(c,d),Y(c,d));
 const paint=(color:Color,w=0)=>{
  g.close();g.fillColor=color;g.fill();
  if(w){g.strokeColor=ink;g.lineWidth=w*size;g.stroke()}
 };
 start(-11,52);line(-12,12);bend(-12,-3,0,-3);bend(12,-3,12,11);
 line(13,30);bend(23,23,32,33);bend(43,29,50,41);bend(65,40,66,56);
 bend(69,75,56,94);line(8,95);bend(-7,89,-17,74);
 line(-32,54);bend(-39,43,-29,39);bend(-21,36,-11,52);
 paint(gloveWhite,6);
 start(-32,47);bend(-20,62,-10,63);bend(25,96,57,65);line(63,53);
 bend(66,72,54,91);line(10,93);bend(-11,82,-32,47);paint(gloveShadow);
 for(const [a,b] of [[13,30],[32,33],[50,41]]){
  start(a-2,b);line(a+3,b);bend(a+4,b+10,a,b+17);paint(ink);
 }
 start(-13,51);bend(-2,53,1,68);bend(-5,59,-15,56);paint(ink);
 start(2,88);line(60,88);bend(66,88,66,94);line(64,107);line(0,107);line(-2,94);bend(-2,88,2,88);paint(blue,6);
 start(2,92);line(61,92);line(61,97);line(2,97);paint(ice);
 start(34,83);line(20,97);line(30,97);line(25,111);line(45,93);line(35,93);line(42,83);paint(gold,3);
}

export function teachPull(g:Graphics,x:number,y:number,r:number,t:number,bottom:number,badgeX:number){
 const phase=t%2.65,press=ease((phase-.21)/.17),pull=ease((phase-.6)/.96);
 const lift=ease((phase-1.8)/.32),shot=clamp01((phase-1.8)/.47);
 const radius=r+14+5*(1-press)*Math.cos(phase*11);
 const distance=Math.min(142,Math.max(78,y-bottom-120));
 const side=x>380?-1:1;
 const step=phase<.6?0:phase<1.8?1:2;
 // The three cues stay anchored while the finger travels down the screen.
 const h=y+r+156;
 cut(g,badgeX,h,1,0,[-128,-32,-108,30,126,34,108,-29],1,ink);
 cut(g,badgeX,h,1,0,[-118,-25,-103,24,116,27,102,-23],1,step===2?gold:blue);
 for(let i=0;i<3;i++){
  const a=badgeX-32+i*32;
  cut(g,a,h-31,1,0,[-16,-6,-10,5,16,5,10,-6],1,ink);
  cut(g,a,h-31,1,0,[-12,-3,-9,2,12,2,9,-3],1,i<=step?gold:paper);
 }
 arc(g,x,y,radius,0,tau,11,ink);
 arc(g,x,y,radius,0,tau,6,step===0?gold:paper);
 if(pull>0&&shot===0){
  arc(g,x,y,radius,Math.PI/2,tau*pull,7,gold);
  const end=y-distance*pull;
  for(let b=y-radius-15;b>end+8;b-=19){
   arc(g,x,b,4,0,tau,6,ink);arc(g,x,b,3,0,tau,3,gold);
  }
 }
 if(phase>.26&&phase<.58){
  const pop=(phase-.26)/.32;
  for(let i=0;i<5;i++){
   const a=.3+i*.64,c=Math.cos(a),s=Math.sin(a);
   cut(g,x+c*(radius+pop*20),y+s*(radius+pop*20),c,s,ray,Math.sin(pop*Math.PI)*.7,gold);
  }
 }
 if(pull>0&&shot<1){
  const fly=1-(1-shot)**2,scale=Math.min(1,pull*3)*(1-ease((shot-.55)/.45));
  const a=y+radius+13+28*pull+fly*46;
  cut(g,x,a,0,1,arrow,scale*1.12,ink);
  cut(g,x,a,0,1,arrow,scale*.81,shot?gold:ice);
  if(shot>0){
   for(const sign of [-1,1])cut(g,x+sign*18,a-16,0,-1,ray,scale*.88,paper);
   cut(g,x,y,1,0,spark,1.5*Math.sin(shot*Math.PI),paper);
  }
 }
 const size=(.96-.13*press+.15*lift)*ease(phase/.16)*(1-ease((phase-2.04)/.34));
 glove(g,x+side*(22*(1-press)+51*lift),y-29*(1-press)-distance*pull+42*lift,
  size,.46-.18*pull+.25*lift,side);
 return {h,word:step===0?'按住弹珠':step===1?'向后拉':'松手发射！'};
}
