import {Color,Graphics,Label} from 'cc';
import {sweepFront} from './Incidents';

const ink=new Color(39,20,19),light=new Color(255,249,211),gold=new Color(255,202,64);
const amber=new Color(221,126,32),shade=new Color(143,66,24),red=new Color(207,43,27);
const dust=new Color(255,247,204,186),shadow=new Color(59,23,10,76);
const layers:[number,Color][]=[[1,ink],[.94,light],[.85,red]];

export function drawSweep(g:Graphics,word:Label,age:number,project:(x:number,y:number)=>{x:number,y:number}){
 const edge=sweepFront(age);
 const center=project(edge,70);
 const x=center.x-236,y=center.y+149+23*Math.sin(age*6);
 const poly=(color:Color,...points:number[])=>{
  g.fillColor=color;g.moveTo(points[0],points[1]);
  for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.close();g.fill();
 };
 const stroke=(color:Color,w:number,x0:number,y0:number,x1:number,y1:number)=>{
  g.strokeColor=color;g.lineWidth=w;g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
 };
 // Streaks and sparkling crumbs trail behind the contact line.
 for(let i=0;i<24;i++){
  const t=(age*2.8+i*.618)%1,p=project(edge,-389+(i*139)%810);
  const u=p.x-68-t*445,v=p.y+95*t*t,r=(1-t)*(8+i%6);
  if(i%3===0)poly(light,u-r*2,v,u-r*.34,v+r*.34,u,v+r*2,u+r*.34,v+r*.34,u+r*2,v,u+r*.34,v-r*.34,u,v-r*2,u-r*.34,v-r*.34);
  else{g.fillColor=dust;g.circle(u,v,r);g.fill()}
 }
 for(let i=0;i<6;i++){
  const p=project(edge,-340+i*148),u=p.x-102,v=p.y;
  poly(i%2?gold:light,u,v,u-135,v-12,u-352-(i%3)*47,v-3);
 }
 // Lacquered handle, highlight and grip.
 const handleX=x-410,handleY=y+219;
 stroke(ink,43,handleX,handleY,x+12,y-6);
 stroke(shade,32,handleX,handleY,x+12,y-6);
 stroke(amber,19,handleX,handleY+4,x+12,y-2);
 stroke(gold,5,handleX,handleY+10,x+12,y+4);
 for(let i=0;i<5;i++){
  const u=handleX+i*11,v=handleY-i*6;
  stroke(ink,8,u-9,v-16,u+9,v+16);
 }
 // Fan the straw bundles along the projected depth of the desk.
 const tip=(i:number)=>project(edge-17*Math.cos(i*3+age*31),-445+54*i);
 const far=tip(0),near=tip(16);
 poly(shadow,far.x-3,far.y,near.x+18,near.y-13,near.x-50,near.y-30,far.x-80,far.y-15);
 for(let i=0;i<16;i++){
  const a=tip(i),b=tip(i+1);
  const u=x+(i-8)*3,v=y-(i-8)*6;
  const mx=(a.x+b.x)/2+7,my=(a.y+b.y)/2;
  poly(ink,u-6,v+9,a.x,a.y+4,mx,my,b.x,b.y-5,u-8,v-10);
  poly(i%3===0?amber:gold,u,v+3,a.x-6,a.y-1,mx-7,my,b.x-6,b.y+1,u+1,v-6);
  stroke(i%3?amber:shade,2,u+13,v-3,mx-12,my);
  stroke(light,2,(u+mx)*.5,(v+my)*.5,mx-8,my+4);
 }
 // Red binding around the neck of the brush.
 for(let i=0;i<2;i++){
  const u=x+i*29,v=y-i*15;
  stroke(ink,34,u-29,v+54,u+29,v-54);
  stroke(red,24,u-29,v+54,u+29,v-54);
  stroke(gold,5,u-33,v+50,u+25,v-58);
 }
 const k=Math.max(0,Math.min(1,(age-.26)/.12,(1.16-age)/.18))*(1+.07*Math.sin(age*17));
 word.node.active=k>0;
 if(!k)return;
 const cx=Math.max(-542,Math.min(485,x-160)),cy=-55+53*Math.sin(age*4);
 word.node.setPosition(cx,cy);word.node.angle=9;word.node.setScale(k,k,1);
 for(const [scale,color] of layers){
  const s=k*scale;
  poly(color,cx-231*s,cy+35*s,cx-116*s,cy+37*s,cx-142*s,cy+79*s,
   cx+246*s,cy+103*s,cx+166*s,cy+21*s,cx+227*s,cy-35*s,
   cx-133*s,cy-98*s,cx-110*s,cy-61*s,cx-258*s,cy-89*s,cx-197*s,cy-19*s);
 }
}
