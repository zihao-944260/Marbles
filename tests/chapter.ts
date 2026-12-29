import {chapter} from '../assets/Progression';
import {Match,Skill,Planner} from '../assets/Match';
import {Events,Incident,sweepBatch,sweepDuration,sweepProps} from '../assets/Incidents';
import {opening,tick,crowded,clearance,R} from '../assets/Dynamics';
function check(ok:boolean,message:string){if(!ok)throw Error(message)}
function ball(red:number,x=0){return {x,y:red?-150:150,vx:0,vy:0,rollX:0,rollY:0,spin:0,fall:0,red}}
for(let i=0;i<5;i++){
 const level=chapter[i];
 for(let j=0;j<100;j++){
  const extra=i>=2&&j%2===1;
  const {teams,layout}=opening([],j===99?()=>.99999:Math.random,'classroom',level.count,extra);
  const n=teams[1].length;
  check(n===(i===0?3:i===1?4:n)&&n>=3&&n<=6&&teams[0].length===n+Number(extra),'stage '+(i+1)+' sizes');
  for(const team of teams)for(const b of team){
   check(!team.some(c=>c!==b&&crowded(c,b)),'visible opening');
   check(!layout.some(p=>clearance(p,b)<=R),'no overlap');
  }
 }
}
const table=[ball(0),ball(1)];
check(chapter[1].accuracy<.02&&chapter[1].accuracy<chapter[0].accuracy,'precise opponent');
const m=new Match(0,{magnet:2,start:1},.09,3);
check(m.rescue(1)&&!m.rescue(1)&&m.rescue(0)&&m.rescue(0)&&!m.rescue(0),'separate rescue budgets');
check(m.rage[0]===50,'opening bonus');
m.rage.fill(100);
for(let i=0;i<8;i++){
 check(m.limit===1&&m.skillsLocked&&!m.available(m.side,Skill.Fire)&&!m.use(Skill.Steel,table[m.side]),'teacher ban persists');
 if(m.side){
  const ai=new Planner(table,m);while(!ai.evaluate()){}
  check(ai.best.skill===Skill.Normal,'AI respects ban');
 }
 check(m.use(Skill.Normal,table[m.side]),'ordinary shot');
 m.settle(table);
}
const events=new Events();events.reset(false,4);
let props=opening().layout;
for(let round=2;round<=6;round++){
 const action=events.draw(round,table,props);
 check(action===(round%2?Incident.Bump:Incident.Sweep),'sweep schedule');
 check(events.draw(round,table,props)===null,'no duplicate events');
 if(action===Incident.Sweep){
  const batch=sweepBatch(props,true);
  check(batch.length>0&&(![2,4].includes(round)||batch.length<props.length),'gradual sweep');
  for(let age=0;age<sweepDuration;age+=tick)sweepProps(batch,age,tick);
  check(batch.every(p=>p.fall>0),'removed props');
  props=props.filter(p=>!p.fall);
 }
}
check(!props.length&&!events.draw(8,table,props),'no empty cleanup');
const boss=new Match(1,{},.018,5);
check(boss.rage[1]===100&&boss.available(1,Skill.Fire)&&boss.use(Skill.Steel,table[1])&&Number(boss.rage[1])===0,'boss spends rage');
check(new Match().rage[1]===0&&!new Match().skillsLocked,'ordinary duel has no modifiers');
const a=ball(0),b=ball(1),c=ball(1,155),d=ball(1,310);
const game=new Match(0,{bank:1,last:1,again:1,revenge:1});
check(game.power(1)===2&&game.power(2)===1,'last marble power');
game.use(Skill.Normal,a);a.vx=100;
game.impact(a,null,150);game.impact(a,null,150);check(a.vx===130,'first bank only');
game.impact(b,a,900);game.impact(c,b,550);b.fall=c.fall=1;
game.settle([a,b,c,d]);check(game.side===0&&game.lastDrops===2&&game.repeated,'combo');
game.use(Skill.Normal,a);game.settle([a,d]);check(game.side===1&&!game.repeated,'next shot normal');
game.rage[0]=0;game.use(Skill.Normal,d);game.impact(a,d,400);a.fall=1;game.lost(0);game.settle([a,d]);
check(game.rage[0]===50,'revenge rage');
game.lost(1);check(game.rage[0]===50,'enemy loss excluded');
game.lost(0);game.lost(0);check(game.rage[0]===100,'other falls count up to cap');
console.log('Five stages, 500 layouts, incidents and abilities passed');
