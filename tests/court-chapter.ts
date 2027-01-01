import {Progression,legend,chapter,upgrades} from '../assets/Progression';
import {opening,crowded,clearance,R,inPuddle,collide,crosswind} from '../assets/Dynamics';
import {Match,Skill,Planner} from '../assets/Match';
function check(pass:boolean,what:string){if(!pass)throw Error(what)}
let seed=31;
const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const key='marbles.adventure.v1';
const rivals=['足球小子','跳绳女孩','短跑健将','篮球队长','体育委员'];
for(let i=0;i<60;i++){
 const db:Record<string,string>={};
 const storage={getItem:(k:string)=>db[k],setItem:(k:string,v:string)=>{db[k]=v}};
 let p=new Progression(storage);
 p.start();
 for(let n=1;n<=15;n++){
  if(n>10)check(p.stage===n&&p.opponent===rivals[n-11]&&p.venue==='court'&&p.special===(n===15),'court '+n);
  if(n===15){p.finish('red');p.resume();check(p.lives===2&&!p.equip('storm'),'retry')}
  p.finish('blue',roll);
  if(n===15)check(p.lives===3&&p.reward==='暴雨之眼'&&p.prize===p.reward,'boss prize');
  const cards=p.offers.slice();
  check(new Set(cards).size===3&&cards.every(j=>upgrades[j]&&(j>=legend)===(n%5===0)),'valid choice '+n);
  p=new Progression(storage);p.resume();
  check(p.phase==='choice'&&p.offers.join()===cards.join(),'resume pending choice '+n);
  const selected=cards[i%3];
  check(p.choose(selected)&&!p.choose(selected),'claim exactly once');
  if(n===10){
   const old=JSON.parse(db[key]);old.phase='clear';old.farthest=10;
   db[key]=JSON.stringify(old);
   p=new Progression(storage);p.resume();
   check(p.stage===11&&p.farthest===11&&p.phase==='battle'&&p.canEquip('orange')&&p.levels[upgrades[selected].id]===1,'legacy clear');
  }
 }
 check(!p.completed&&p.phase==='battle'&&p.equip('storm')&&p.resumable&&p.stage===16,'yard unlocked');
 p=new Progression(storage);
 check(p.equipped==='storm'&&p.owned.length===5&&p.canEquip('thunder')&&p.farthest===16,'permanent');
 p.start();check(p.stage===1&&p.equipped==='storm','restart');
}
for(let stage=11;stage<=15;stage++)for(let j=0;j<200;j++){
 const extra=j%2===0;
 const {teams,layout}=opening([],j===0?()=>.99999:j===1?()=>0:roll,'court',chapter[stage-1].count,extra,stage);
 check(stage===14?teams[0].length===2&&teams[1].length===5:teams[0].length===teams[1].length+Number(extra),'team sizes');
 check(layout.length===7&&layout.filter(p=>p.kind==='puddle').length===2,'court props');
 for(const p of layout){
  if(p.kind==='puddle')check(inPuddle([p],{x:p.x+125*p.c,y:p.y+125*p.s})===(stage===12),'larger wet region');
  for(const q of layout)if(q!==p)
   check(Math.abs(p.x-q.x)>=p.ex+q.ex+96||Math.abs(p.y-q.y)>=p.ey+q.ey+96,'prop gap '+stage);
 }
 for(const team of teams)for(const b of team){
  check(!team.some(c=>c!==b&&crowded(c,b)),'crowding '+stage);
  check(layout.every(p=>clearance(p,b)>=R+24),'clear opening '+stage);
 }
}
const ball=(red:number,x:number)=>({red,x,y:0,vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0});
const game=(n:number)=>new Match(1,{},.015,n,()=>.4);
check(game(11).redPower===1.35&&game(0).redPower===1,'soccer');
const a=ball(1,0),b=ball(0,80),c=ball(0,180),d=ball(0,290);
const rope=game(12);
rope.use(Skill.Normal,a);rope.impact(b,a,1000);rope.impact(c,b,700);
b.fall=c.fall=1;rope.settle([a,b,c,d]);
check(rope.side===1&&rope.repeated&&rope.lastDrops===2,'red combo');
rope.use(Skill.Normal,a);rope.settle([a,d]);check(rope.side===0&&!rope.repeated,'pass turn');
const wind=game(13);
wind.round=60;check(wind.wind===-.65*crosswind&&wind.redPower===1.3,'permanent wind');
wind.settle([a]);check(wind.wind===0,'stop wind');
const heavy=game(14),block=ball(1,77),striker=ball(0,0);
striker.vx=1000;collide(striker,block,null,()=>{},0,0,2.5,heavy.redMass);
check(striker.vx<0&&block.vx>875&&block.vx<890,'mass affects both velocities');
const boss=game(15),target=ball(0,172),splash=ball(0,280),ally=ball(1,340);
const ai=new Planner([a,target],boss);while(!ai.evaluate()){}
check(ai.best.skill===Skill.Fire&&boss.redPower===1.25&&boss.use(Skill.Fire,a),'boss opening');
const pieces=[a,target,splash,ally];
boss.blast(a,target,pieces);const v=splash.vx;boss.blast(a,target,pieces);
check(v>0&&splash.vx===v&&!ally.vx&&!target.vx,'one shockwave, no friendly fire');
console.log('Court: 60 runs, 1000 openings, legacy saves, abilities and permanent reward passed');
