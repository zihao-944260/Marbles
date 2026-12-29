import {Progression,legend,upgrades,chapter} from '../assets/Progression';
import {opening,clearance,crowded,R,collide} from '../assets/Dynamics';
import {Match,Skill,Planner} from '../assets/Match';
import {Events,Incident} from '../assets/Incidents';
function check(ok:boolean,message:string){if(!ok)throw Error(message)}
let seed=675;
const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const run='marbles.adventure.v1';
const names=['辣条小王子','汽水妹','集卡少年','隔壁班胖虎','老板家的儿子'];
for(let i=0;i<60;i++){
 const db:Record<string,string>={};
 const storage={getItem:(k:string)=>db[k],setItem:(k:string,v:string)=>{db[k]=v}};
 let p=new Progression(storage);
 p.start();
 for(let n=1;n<=10;n++){
  check(p.stage===n&&p.special===(n%5===0)&&p.venue===(n>5?'shop':'classroom'),'stage '+n);
  if(n>5)check(p.opponent===names[n-6],'opponent '+n);
  if(n===5||n===10){
   p.finish('red');p.resume();check(p.lives===2,'lost life');
  }
  p.finish('blue',roll);p.finish('blue',roll);
  const offers=p.offers.slice();
  check(offers.length===3&&new Set(offers).size===3&&offers.every(j=>!!upgrades[j]&&(j>=legend)===(n%5===0)),'choices '+n);
  if(n%5===0)check(p.lives===3,'boss restores once');
  p=new Progression(storage);p.resume();
  check(p.offers.join()===offers.join()&&p.phase==='choice','resume choice');
  const selected=offers.find(j=>i%2?j>=7:j<7)??offers[0];
  check(p.choose(selected)&&!p.choose(selected),'unique award');
  if(n===5){
   const old=JSON.parse(db[run]);old.phase='clear';old.farthest=5;db[run]=JSON.stringify(old);
   p=new Progression(storage);
   check(p.resumable&&p.stage===6&&p.levels[upgrades[selected].id]===1&&p.canEquip('cyclone')&&!p.canEquip('orange'),'legacy clear');
   p.resume();
  }
 }
 check(!p.completed&&p.phase==='battle'&&p.stage===11&&p.equip('orange'),'reward');
 p=new Progression(storage);
 check(p.resumable&&p.equipped==='orange'&&p.farthest===11,'saved collection');
 p.start();check(p.stage===1&&p.canEquip('orange'),'fresh run');
}
for(let stage=6;stage<=10;stage++)for(let i=0;i<200;i++){
 const {teams,layout}=opening([],i===0?()=>.99999:i===1?()=>0:roll,'shop',chapter[stage-1].count,i%2===0,stage);
 check(layout.length===([7,9].includes(stage)?12:9),'layout count');
 check(layout.filter(p=>p.kind==='cap').length===(stage===7?6:3),'caps');
 for(const p of layout)for(const q of layout)if(q!==p)
  check(Math.abs(p.x-q.x)>=p.ex+q.ex+96||Math.abs(p.y-q.y)>=p.ey+q.ey+96,'prop clearance '+stage);
 check(teams[0].length===teams[1].length+Number(i%2===0),'team bonus');
 for(const team of teams)for(const b of team){
  check(!team.some(a=>a!==b&&crowded(a,b)),'crowding');
  check(layout.every(p=>clearance(p,b)>=R+24),'obstacle spacing '+stage);
 }
}
const events=new Events();events.reset(true,8);
for(let n=1;n<21;n++){
 check(events.draw(n,[],[])===(n%2?null:Incident.Bump),'bump '+n);
 check(events.draw(n,[],[])===null,'single bump');
}
const ball=(red:number,x:number)=>({red,x,y:0,vx:0,vy:0,rollX:0,rollY:0,spin:0,fall:0});
const a=ball(1,0),b=ball(0,77);
const hot=new Match(1,{},.05,6);
hot.use(0,a);hot.impact(b,a,780);hot.settle([a,b]);check(hot.rage[1]===30,'faster rage');
for(let i=0;i<3;i++){
 const m=new Match(0,{},.05,8,()=>i/3);
 check([m.rage[1]===50,m.rescue(1),m.redDefense===.12][i],'cards');
}
const tank=new Match(0,{},.05,9);
b.vx=-1000;collide(a,b,null,()=>{},0,tank.redDefense);
check(Math.abs(a.vx+679)<.01,'resistance');
const boss=new Match(1,{},.018,10),ai=new Planner([ball(1,0),ball(0,172)],boss);
while(!ai.evaluate()){}
check(ai.best.skill===Skill.Steel&&boss.steelMass(1)===5&&boss.steelMass(0)===2.5,'boss');
const hero=new Match(0,{blast:1,anvil:1,revive:1,double:1,final:1,fuel:1},.05,6,()=>.1);
const player=ball(0,0),enemy=ball(1,80),next=ball(1,190);
hero.rage[0]=100;
check(hero.use(Skill.Fire,player)&&hero.rage[0]===100,'double');
hero.impact(enemy,player,1000);hero.blast(player,enemy,[player,enemy,next]);
check(next.vx>0&&hero.steelMass(0)===5,'blast and steel');
hero.rage[0]=0;enemy.fall=1;hero.settle([player,enemy,next]);
check(hero.rage[0]===30&&hero.rageReady(0,Skill.Steel),'fuel and final');
check(hero.rescue(0,true)&&!hero.rescue(0,true),'one revive');
console.log('60 ten-stage runs, legacy saves, 1000 layouts, abilities and rewards passed');
