import {Color,Graphics} from 'cc';
import {homeBall,homePose,homeZoom} from './HomeArt';

const ink=new Color(17,12,26),gold=new Color(255,234,35),white=new Color(255,255,242);
const ice=new Color(148,235,255,208),sun=new Color(255,233,132,112),light=new Color(255,255,246,195);
const skin=new Color(255,177,116),lid=new Color(41,16,15);
const cx=836,cy=470.5;

// This canvas contains only transient marks. Menu labels and cutout geometry
// are retained when the screen is idle.
export function homeEffects(g:Graphics,t:number,w:number,h:number,press:number,flick:number){
 g.clear();
 const zoom=homeZoom(t,w,h);
 // A short closed-eye cel, inked in the coordinates of the classroom plate.
 const blink=(t+1.87)%4.93;
 if(blink<.105){
  g.node.setScale(zoom,zoom,1);
  g.fillColor=skin;
  g.moveTo(394-cx,cy-404);g.lineTo(482-cx,cy-477);
  g.bezierCurveTo(468-cx,cy-538,333-cx,cy-464,394-cx,cy-404);g.fill();
  g.moveTo(514-cx,cy-493);g.lineTo(598-cx,cy-444);
  g.bezierCurveTo(604-cx,cy-495,528-cx,cy-562,514-cx,cy-493);g.fill();
  g.fillColor=lid;
  g.moveTo(387-cx,cy-437);g.quadraticCurveTo(420-cx,cy-457,475-cx,cy-475);
  g.quadraticCurveTo(438-cx,cy-482,387-cx,cy-437);g.fill();
  g.moveTo(519-cx,cy-493);g.quadraticCurveTo(558-cx,cy-477,594-cx,cy-473);
  g.quadraticCurveTo(557-cx,cy-490,519-cx,cy-493);g.fill();
 }else g.node.setScale(1,1,1);
 const scale=blink<.105?1/zoom:1;
 const X=(x:number)=>(x-cx)*scale,Y=(y:number)=>(cy-y)*scale;
 const star=(x:number,y:number,r:number,color:Color)=>{
  const a=X(x),b=Y(y),v=r*scale,u=v*.7;
  g.fillColor=color;
  g.moveTo(a,b+v);g.lineTo(a+u*.25,b+v*.19);g.lineTo(a+u,b);g.lineTo(a+u*.24,b-v*.15);
  g.lineTo(a,b-v);g.lineTo(a-u*.22,b-v*.17);g.lineTo(a-u,b);g.lineTo(a-u*.24,b+v*.16);
  g.close();g.fill();
 };
 const spark=(x:number,y:number,r:number)=>{
  if(r<2)return;
  star(x,y,r,ink);star(x,y,r*.72,gold);
 };
 const flash=(x:number,y:number,r:number)=>{
  if(r<2)return;
  star(x,y,r*1.7,sun);star(x,y,r,white);
 };
 const a=homeBall(false,t,w,h,flick),b=homeBall(true,t,w,h,flick);
 // Curved, tapered ink lines hint at the shot, without crossing the glass.
 for(let i=0;i<3;i++){
  const v=(t*1.32+i*.29)%1;
  const x=b.x+b.r*(.08+i*.44),y=b.y-b.r*(1.05-i*.3);
  const len=58+82*(1-v),dip=24+14*i;
  g.fillColor=i===1?light:ice;
  g.moveTo(X(x),Y(y));
  g.quadraticCurveTo(X(x+len*.41),Y(y-dip),X(x+len),Y(y-dip-13));
  g.quadraticCurveTo(X(x+len*.43),Y(y-dip+Math.sin(v*Math.PI)*7),X(x),Y(y));
  g.fill();
 }
 const entry=Math.max(0,Math.min(1,(t-.31)*4));
 spark(a.x-185,a.y+12,entry*(32+9*Math.cos(t*4.7)));
 spark(a.x+161,a.y-66,entry*(27+8*Math.sin(t*4.7)));
 const glint=Math.pow(.5+.5*Math.sin(4.1*t),5);
 flash(a.x-a.r*.72,a.y-a.r*.67,11+24*glint);
 flash(a.x+a.r*.78,a.y+a.r*.56,7+15*(1-glint));
 flash(b.x-34,b.y-36,4+14*Math.pow(.5+.5*Math.cos(5*t),5));
 // A tap on the foreground marble kicks up a fan of short gold sparks.
 const age=t-flick;
 if(age<.52)for(let i=0;i<9;i++){
  const u=age/.52,angle=3.24+i*.36;
  const distance=a.r+(24+100*(1-(1-u)**2))*(.65+i%3*.19);
  flash(a.x+distance*Math.cos(angle),a.y+distance*Math.sin(angle),(1-u)*(10+i%3*6));
 }
 // A specular dash travels along the gold rail; it never runs over the label.
 const phase=(t+.38)%3.6;
 if(phase<.83){
  const p=homePose('start',t,press,w),u=phase/.83;
  const x=p.x+(-307+551*u)*p.scale,y=p.y+(107-59*u)*p.scale;
  const size=Math.sin(Math.PI*u);
  g.fillColor=white;
  g.moveTo(X(x-91*size),Y(y+10*size));g.lineTo(X(x),Y(y-3*size));
  g.lineTo(X(x+39*size),Y(y-4*size));g.lineTo(X(x),Y(y+3*size));g.fill();
  flash(x,y,size*22);
 }
 const logo=homePose('logo',t,0,w);
 flash(logo.x+390*logo.scale,logo.y-84*logo.scale,25*Math.max(0,Math.cos(2.2*t))**8);
}
