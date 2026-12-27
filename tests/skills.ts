import {Match,Planner,Skill,maxSpeed} from '../assets/Match';
import {Acting,Pose,Fan} from '../assets/Acting';

function check(ok:boolean,description:string){if(!ok)throw Error(description)}
function layout(distance:number){
 return [0,1].map(red=>({red,x:(.5-red)*distance,y:200,vx:0,vy:0,rollX:0,rollY:0,spin:0,fall:0}));
}
function plan(distance:number,m:Match){
 const ai=new Planner(layout(distance),m);
 while(!ai.evaluate()){}
 check(ai.best.force<=maxSpeed[ai.best.skill],'legal force');
 return ai.best.skill;
}
const match=new Match(),table=layout(650);
check(!match.use(Skill.Fire,table[0])&&plan(850,match)===Skill.Normal,'empty rage');
match.rage.fill(100);
check(match.use(Skill.Fire,table[0])&&!match.use(Skill.Steel,table[0]),'shared meter');
match.settle(table);
check(plan(850,match)===Skill.Fire,'long fire');
check(plan(140,match)===Skill.Steel,'near steel');
check(plan(300,match)===Skill.Normal,'conserve skill');
check(match.use(Skill.Fire,table[1]),'separate inventories');
check(plan(850,match)===Skill.Normal,'AI respects rage');
check(new Match().rage[0]===0,'replay');
for(const skill of [Skill.Fire,Skill.Steel]){
 const actor=new Acting();
 actor.target(1,200,0,100,1,skill);
 check(actor.player(1,1.15).pose===Pose.Windup,'windup');
 actor.shoot(1,2,500,1700,skill);
 check(actor.player(1,2.1).pose===Pose.Flick&&actor.player(0,2.1).pose===Pose.Flinch,'cast');
 check(actor.fan(2,2.1).pose===(skill===Skill.Fire?Fan.Jump:Fan.Gasp),'crowd');
}
console.log('Skills passed');
