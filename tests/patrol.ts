import {Match,Planner,Skill,maxSpeed} from '../assets/Match';
import {Acting,Fan,Pose} from '../assets/Acting';
function check(ok:boolean,msg:string){if(!ok)throw Error(msg)}
const table=[0,1].map(red=>({red,x:100-red*200,y:0,vx:0,vy:0,fall:0,spin:0,rollX:0,rollY:0}));
const m=new Match();
m.use(Skill.Fire);m.settle(table);m.settle(table);
m.beginPatrol();
for(const side of [0,1]){
 check(m.patrolling&&m.side===side&&m.limit===.6,'both turns restricted');
 check(!m.use(Skill.Fire)&&!m.use(Skill.Steel)&&m.use(Skill.Normal),'skills blocked');
 check(m.cooldown(side,Skill.Steel)===0,'no skill consumed');
 if(side){
  const plan=new Planner(table,m);
  while(!plan.evaluate()){}
  check(plan.best.skill===Skill.Normal&&plan.best.force<=maxSpeed[0]*.6,'quiet AI');
 }
 m.settle(table);
}
check(!m.patrolling&&m.limit===1&&m.use(Skill.Steel)&&m.cooldown(0,Skill.Fire)===1,'normal play and cooldown');
m.beginPatrol();m.settle(table.slice(0,1));
check(!m.patrolling&&!!m.result&&!new Match().patrolling,'game over and reset');
const a=new Acting();
a.patrol(1);
for(const side of [0,1]){
 check(a.player(side,1.14).pose===Pose.Flinch,'surprise');
 check(a.player(side,1.6).pose===Pose.Worry&&a.player(side,1.6).y>50,'duck');
}
check(a.reacting(2)&&!a.reacting(2.4),'input delay');
a.target(0,225,0,0,3);
check(a.player(0,3.3).pose===Pose.Sight,'no windup');
a.shoot(0,3.4,600,1200);a.drop(1,3.5,200);
for(let i=0;i<4;i++){
 const heights=Array.from({length:75},(_,k)=>a.fan(i,1+k/60).y);
 const duck=Math.max(...heights.slice(0,42));
 check(duck>75&&Math.min(...heights.slice(42))<duck-50,'duck behind desk then peek');
 for(let frame=0;frame<30;frame++){
  const fan=a.fan(i,3.5+frame/60);
  check(fan.y>25&&fan.pose===Fan.Lean,'stay low without cheering after a drop');
 }
}
a.leave(4);
check(a.fan(2,5).pose===Fan.Watch&&a.player(0,5).pose===Pose.Idle,'resume');
console.log('Patrol passed');
