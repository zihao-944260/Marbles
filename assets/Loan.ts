import {Graphics,Label,Color} from 'cc';
import {Fan,Motion} from './Acting';
import {contacts,releaseAt} from './Incidents';

const clamp=(u:number)=>Math.min(1,Math.max(0,u));
export const lenders=[{x:338,y:246,size:161},{x:435,y:225,size:153},
 {x:537,y:212,size:168},{x:635,y:223,size:154}];
export function lendPose(t:number,i:number,sender:number):Motion{
 if(i!==sender){
  const u=clamp((t-.28-.08*i)/.8);
  const hop=Math.sin(Math.PI*clamp((t-contacts[0]-.04*i)/.26));
  return {pose:hop>0?Fan.Jump:u>0&&u<1?Fan.Gasp:Fan.Watch,
   x:6*Math.sin(Math.PI*u),y:-17*hop,angle:-4*Math.sin(Math.PI*u)};
 }
 const up=clamp(t/.23),swing=clamp((t-.3)/.18),rest=1-clamp((t-.53)/.42);
 return {pose:t<.09||t>.65?Fan.Lean:Fan.Jump,x:(-11*up+38*swing)*rest,
  y:(-25*up+12*swing)*rest,angle:(9*up-22*swing)*rest};
}
// Fist in the raised-arm cel, rotated about the same waist pivot as the spectator.
export function hand(t:number,sender:number){
 const lender=lenders[sender];
 const m=lendPose(Math.min(t,releaseAt),sender,sender),a=m.angle*Math.PI/180;
 const h=lender.size*.63;
 return {x:lender.x+m.x+lender.size*.37*Math.cos(a)-h*Math.sin(a),
  y:lender.y+m.y+lender.size*.33-h*Math.cos(a)-lender.size*.37*Math.sin(a)};
}

type XY={x:number,y:number};
const ink=new Color(13,10,20),paper=new Color(255,249,215),yellow=new Color(255,211,40),mint=new Color(64,238,172);
export function drawLoan(g:Graphics,label:Label,t:number,at:(time:number)=>XY){
 const hit=t-contacts[0];
 const poly=(p:number[],c:Color)=>{
  g.fillColor=c;g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.close();g.fill();
 };
 if(t>releaseAt&&hit<.16){
  for(let i=5;i>=1;i--){
   const age=t-.033*i;
   if(age<releaseAt||age>=contacts[0])continue;
   const p=at(age),q=at(Math.min(age+.022,contacts[0]));
   for(const w of [11,6]){
    g.lineWidth=w*(1-i*.12);g.strokeColor=w===11?ink:paper;
    g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
   }
  }
 }
 const land=at(contacts[0]);
 if(hit>=0){
  const r=28+hit*200;
  g.strokeColor=new Color(255,232,99,255*clamp(1-hit/.34));g.lineWidth=6;
  g.ellipse(land.x,land.y-23,r,r*.33);g.stroke();
 }
 const impact=hit>=0,air=t>releaseAt&&!impact;
 const anchor=impact?land:at(t);
 const x=impact?anchor.x+165:air?anchor.x+68:anchor.x-262;
 const y=impact?anchor.y+72:air?anchor.y+52:anchor.y+34;
 const age=impact?hit:air?t-releaseAt:t;
 const remaining=(impact?contacts[2]:air?contacts[0]:releaseAt)-t;
 const s=Math.min(clamp(age/.064),clamp(remaining/.075))*(1+.17*Math.sin(Math.PI*clamp(age/.18)))*(air?.71:1);
 label.node.active=s>.01;
 if(!label.node.active)return;
 const shape=impact?[-87,-63,-61,-12,-91,16,-50,22,-61,60,-21,41,9,77,21,43,77,58,61,21,98,-9,58,-17,67,-53,20,-34,-7,-65,-23,-37]:
  [-114,-51,-96,38,120,62,94,-3,132,-55,58,-29];
 if(!air)for(const [k,c] of [[1.13,ink],[1.05,paper],[1,impact?yellow:mint]] as const)
  poly(shape.map((v,i)=>(i%2?y:x)+v*k*s),c);
 label.string=impact?'嗒!':air?'咻!':'接着!';
 label.color=air?yellow:paper;
 label.node.setPosition(x,y+3);label.node.angle=air?-12:9;label.node.setScale(s,s,1);
}
