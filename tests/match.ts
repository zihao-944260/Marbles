import {Match,Planner} from '../assets/Match';
function check(ok:boolean){if(!ok)throw Error('Match invariant failed')}
function piece(red:number,x:number,fall=0){
 return {x,y:200,red,fall,vx:0,vy:0,spin:0,rollX:0,rollY:0};
}
const table=[piece(0,-300),piece(1,0),piece(1,120,1)];
const match=new Match();
check(match.side===0&&match.round===1);
match.settle(table);
check(match.side===1&&match.round===1&&!match.result);
const before=JSON.stringify(table);
const planner=new Planner(table);
while(!planner.evaluate()){}
check(planner.best.index===1&&Math.cos(planner.best.angle)<-.95&&JSON.stringify(table)===before);
match.settle(table);
check(match.side===0&&match.round===2);
for(const lost of [1,2,3]){
 const m=new Match();
 m.settle([piece(0,0,lost&1),piece(1,100,lost&2)]);
 check(m.result===['','red','blue','draw'][lost]);
 m.settle(table);
 check(m.side===0&&m.round===1);
}
console.log('Match passed');
