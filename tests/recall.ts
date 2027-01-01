import {recallPose,liftOff,touchdown,recallDuration} from '../assets/Recall';
for(const a of [{x:-615,y:0},{x:630,y:250},{x:0,y:481},{x:0,y:-443}]){
 for(const b of [{x:110,y:240},{x:0,y:-430},a]){
  const first=recallPose(a,b,0),last=recallPose(a,b,recallDuration);
  if(first.x!==a.x||first.y!==a.y||first.scale!==1||first.height!==0)throw Error('rim');
  if(last.x!==b.x||last.y!==b.y||last.scale!==1||last.height!==0)throw Error('landing');
  if(recallPose(a,b,(liftOff+touchdown)/2).height<100)throw Error('flat flight');
  for(const hz of [30,60,120]){
   for(let i=0;i<=hz;i++){
    const t=i/hz,p=recallPose(a,b,t);
    if(!(p.height>=0&&p.scale>=.71&&p.scale<=1))throw Error('invalid pose');
    if(t>=touchdown&&(p.x!==b.x||p.y!==b.y))throw Error('bounce drift');
   }
  }
 }
}
console.log('Substitute flight: rim, arc, landing and bounce passed');

import {Match} from '../assets/Match';
import {advance,resolve,R,tick} from '../assets/Dynamics';
const piece=(x:number,vx:number)=>({x,y:0,vx,vy:0,spin:0,rollX:0,rollY:0,red:0,fall:0});
const match=new Match(),ball=piece(660,900),other=piece(-150,440),control={...other};
const rack=[ball,other];
match.origin={x:0,y:0};ball.fall=.001;
if(!match.startRecall(ball,rack)||!match.pending)throw Error('no flight');
for(let n=1;n<Math.ceil(touchdown/tick);n++){
 match.stepRecall(rack);
 const table=match.onTable(rack);
 if(table.length!==1||table[0]!==other)throw Error('airborne collision');
 advance(other,tick);advance(control,tick);
 resolve(table,[],null,()=>{throw Error('invisible hit')});
 if(other.x!==control.x||other.vx!==control.vx)throw Error('motion changed');
}
if(Math.abs(other.x)>2*R)throw Error('origin not occupied');
match.stepRecall(rack);
if(match.pending||match.onTable(rack).length!==2||ball.fall||
 Math.hypot(ball.x-other.x,ball.y-other.y)<2*R||match.startRecall(ball,rack))throw Error('unsafe landing');
console.log('Substitute keeps other balls in motion, rechecks landing and only returns once');
