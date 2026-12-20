import {advance,obstacles,prop,tick,R} from '../assets/Dynamics';
import {slide,movingProps} from '../assets/Dynamics';
import {Planner,Match} from '../assets/Match';
import {arrange,clearance,Prop,resolve,speed} from '../assets/Dynamics';
function check(ok:boolean){if(!ok)throw Error('Stationery collision failed')}
function push(kind:Prop['kind'],v:number,heavy=false,offset=0){
 const p=prop(kind,0,0),layout=[p];
 const b={x:offset,y:p.h+R-.1,vx:0,vy:-v,spin:0,rollX:0,rollY:0,fall:0};
 obstacles(b,()=>{},layout,heavy?b:null);
 check(p.vy<0);
 const start=p.y;
 for(let i=0;i<1000&&movingProps(layout);i++){slide(layout);resolve([],layout,null,()=>{})}
 check(!movingProps(layout));
 return {distance:start-p.y,p,layout};
}
for(const kind of ['case','tape','eraser','books'] as const){
 const d=[180,540,1000,1600,2300].map(v=>push(kind,v).distance);
 console.log(kind,d.map(x=>x.toFixed(1)));
 check(d.every((n,i)=>n>0&&(!i||n>d[i-1])));
}
check(push('books',350).layout.length===1);
const split=push('books',1800);
check(split.layout.length===3&&split.layout.every(p=>p.count===1));
check(Math.abs(split.layout[2].x-split.p.x)>120);
check(push('case',1400,false,74).p.angle>.1||push('case',1400,false,74).p.angle<-.1);
check(push('case',1200,true).distance>push('case',1200).distance);
const m=new Match();m.layout=[prop('books',0,0)];
const ai=new Planner([0,1].map(red=>({red,x:0,y:red?-280:280,vx:0,vy:0,spin:0,rollX:0,rollY:0,fall:0})),m);
const before=JSON.stringify(m.layout);while(!ai.evaluate()){}
check(before===JSON.stringify(m.layout));
for(const [x,y] of [[-438,365],[-110,328],[378,326],[-329,22],[-189,227],[-391,-223],[-58,-174],[398,-211],[148,95]]){
 const b={x,y,vx:0,vy:0,spin:0,rollX:0,rollY:0,fall:0};
 obstacles(b,()=>check(false),[prop('case',-119,12,.29),prop('tape',335,28)]);check(b.x===x&&b.y===y);
}
console.log('Stationery passed');

let seed=5,last:Prop[]=[];
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const quiet=()=>{};
const positions=[[-438,365],[-110,328],[378,326],[-329,22],[-189,227],[-391,-223],[-58,-174],[398,-211],[148,95]];
for(let trial=0;trial<500;trial++){
 const balls=positions.map(([x,y])=>({x,y,vx:0,vy:0,spin:0,rollX:0,rollY:0,fall:0}));
 const layout=arrange(balls,last,random);
 check(layout.some(p=>p.kind==='case')&&layout.some(p=>p.kind==='tape')&&layout.some(p=>p.kind==='books'));
 for(const p of layout){
  check(balls.every(b=>clearance(p,b)>R));
  check(layout.every(q=>p===q||Math.abs(p.x-q.x)>=p.ex+q.ex+96||Math.abs(p.y-q.y)>=p.ey+q.ey+96));
 }
 last=layout;
 const b=balls[trial%9],target=layout.find(p=>p.kind==='books')!;
 const a=Math.atan2(target.y-b.y,target.x-b.x)+random()*.4-.2;
 const v=[2300,3150,1840][trial%3];
 b.vx=v*Math.cos(a);b.vy=v*Math.sin(a);
 for(let step=0;step<960;step++){
  slide(layout);
  for(const ball of balls){
   if(ball.fall)continue;
   advance(ball,tick);
  }
  resolve(balls,layout,v===1840?b:null,quiet);
  if(!movingProps(layout)&&balls.every(ball=>ball.fall||!speed(ball)))break;
 }
 check(!movingProps(layout));
 for(const ball of balls)if(!ball.fall){
  check(speed(ball)===0&&layout.every(p=>p.fall||clearance(p,ball)>R-.01));
 }
}
const corner=prop('books',0,0);
const pinned=[corner];
const trapped=[108,184,260].map(y=>({x:0,y,vx:0,vy:-800,spin:0,rollX:0,rollY:0,fall:0}));
for(let i=0;i<360;i++){
 slide(pinned);for(const b of trapped)advance(b,tick);
 resolve(trapped,pinned,null,quiet);
 check(trapped.every(b=>clearance(corner,b)>=R-.001));
}
console.log('500 random tables + multi-ball pin passed');
