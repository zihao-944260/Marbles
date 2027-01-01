import {Progression,chapter,legend,upgrades} from '../assets/Progression';
import {Match,Skill,Planner} from '../assets/Match';
import {opening,clearance,crowded,R,advance,tick,resolve,prop,obstacles} from '../assets/Dynamics';
import {Events} from '../assets/Incidents';
function check(pass:boolean,label:string){if(!pass)throw Error(label)}
let seed=2048;
const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const rivals=['村口二狗','隔壁小芳','放牛娃','城里来的表哥','孩子王'];
const key='marbles.adventure.v1';
check(chapter.length===20,'twenty stages');
for(let run=0;run<60;run++){
 const db:Record<string,string>={};
 const storage={getItem:(k:string)=>db[k],setItem:(k:string,v:string)=>{db[k]=v}};
 let p=new Progression(storage);
 p.start();
 for(let n=1;n<=20;n++){
  if(n>=16)check(p.stage===n&&p.opponent===rivals[n-16]&&p.venue==='yard'&&p.special===(n===20),'stage '+n);
  if(n===20){
   check(!p.canEquip('melon'),'final prize locked');
   p.finish('draw');p.resume();p.finish('red');p.resume();
   check(p.lives===2&&p.stage===20,'boss retry');
  }
  p.recordShot(1);
  p.finish('blue',roll);
  if(n===20){
   check(p.completed&&p.phase==='clear'&&!p.resumable&&p.lives===2&&p.offers.length===0&&!p.choose(0),'direct clear');
   check(p.reward==='盛夏西瓜'&&p.equip('melon')&&p.drops===20&&p.owned.length===6&&p.canEquip('thunder'),'prize');
   p.finish('blue',roll);check(p.wins===20&&p.owned.length===6&&p.canEquip('thunder'),'idempotent');
   break;
  }
  const cards=p.offers.slice();
  check(cards.length===3&&new Set(cards).size===3&&cards.every(j=>upgrades[j]&&(j>=legend)===(n%5===0)),'cards '+n);
  p=new Progression(storage);p.resume();
  check(p.phase==='choice'&&p.offers.join()===cards.join(),'resume choice '+n);
  const selected=cards.find(j=>run%2?j<7:j>=7)??cards[0];
  check(p.choose(selected)&&!p.choose(selected),'claim once');
  if(n===15){
   const old=JSON.parse(db[key]);old.phase='clear';old.farthest=15;delete old.melon;
   db[key]=JSON.stringify(old);
   p=new Progression(storage);p.resume();
   check(p.stage===16&&p.phase==='battle'&&p.drops===15&&p.canEquip('storm')&&p.levels[upgrades[selected].id]===1,'legacy clear');
  }
 }
 p=new Progression(storage);
 check(p.completed&&p.phase==='clear'&&p.farthest===20&&p.equipped==='melon'&&p.lives===2,'reload victory');
 p.start();check(p.wins===0&&p.equipped==='melon'&&p.farthest===20,'replay');
}
for(let stage=16;stage<=20;stage++)for(let i=0;i<200;i++){
 const extra=i%2===0;
 const {layout,teams}=opening([],i===0?()=>.999999:i===1?()=>0:roll,'yard',chapter[stage-1].count,extra,stage);
 check(stage===19?teams[0].length===1&&teams[1].length===4:teams[0].length===teams[1].length+Number(extra),'sizes '+stage);
 check(layout.filter(p=>p.kind==='melon').length===(stage===18?4:2),'fruit');
 check(layout[0].kind==='top'&&layout[0].fastTop===(stage===17),'spinner');
 for(const p of layout)for(const q of layout)if(p!==q)
  check(Math.abs(p.x-q.x)>=p.ex+q.ex+96||Math.abs(p.y-q.y)>=p.ey+q.ey+96,'prop clearance '+stage);
 for(const team of teams)for(const b of team){
  check(!team.some(c=>c!==b&&crowded(c,b)),'crowded '+stage);
  check(layout.every(p=>clearance(p,b)>=R+24),'clearance '+stage);
  if(stage===18)check(!layout.some(p=>p.kind==='melon'&&b.y<p.y&&crowded(p,b,p.r)),'ball behind a melon');
 }
}
const ball=(red:number,x:number,y=0)=>({red,x,y,rollX:0,rollY:0,vx:0,vy:0,spin:0,fall:0});
const kick=(stage:number)=>{
 const top=opening([],roll,'yard',0,false,stage).layout[0];
 const b=ball(0,99);b.vx=-1000;obstacles(b,()=>{},[top]);return b.vy;
};
check(kick(17)>kick(16)&&kick(16)===kick(18),'high speed rim');
const e=new Events(),red=ball(1,200),blue=ball(0,-200),out=ball(1,300);
const table=[red,blue,out];
e.reset(true,17);check(!e.teammate(table,[]),'no spare ball');
out.fall=1;
check(!e.teammate(table,[],1),'wait for second loss');const aid=e.teammate(table,[],2);
check(aid?.ball===out&&!e.teammate(table,[],3)&&!!e.teammate(table,[],4)&&!e.teammate(table,[],6),'one support per pair, capped at two');
e.reset(true,16);check(!e.teammate(table,[]),'support limited to stage 17');
e.reset(true,17);red.fall=1;check(!e.teammate(table,[]),'no return after defeat');
const deflect=new Match(1,{},0,18),a=ball(1,0,-320),b=ball(0,-325,100);
deflect.rage[1]=0;deflect.layout=[prop('top',0,0)];
const ai=new Planner([a,b],deflect);while(!ai.evaluate()){}
deflect.use(Skill.Normal,a,[a,b]);
a.vx=deflect.redPower*ai.best.force*Math.cos(ai.best.angle);a.vy=deflect.redPower*ai.best.force*Math.sin(ai.best.angle);
let bank=false,hit=false;
for(let i=0;i<300&&!a.fall&&!hit;i++){
 advance(a,tick);resolve([a,b],deflect.layout,null,(v,s,speed,x,y,kind)=>{
  deflect.redContact(v as typeof a,s as typeof a,speed,[a,b]);
  if(kind==='top')bank=true;
  if(s===a&&v===b&&bank)hit=true;
 });
}
check(hit,'AI routes off the top before hitting blue');
const cousin=new Match(0,{start:1,final:1},0,19);
check(cousin.rage[0]===100&&cousin.lastBlue&&cousin.redPower===1.25&&cousin.redDefense===.20,'cousin');
cousin.rage[0]=0;check(cousin.available(0,Skill.Fire),'last marble upgrade active from opening');
const king=new Match(1,{},0,20);
check(king.rage[1]===100&&king.redDefense===.22&&king.redPower===1.35,'king opening');
const team=[ball(0,0),ball(1,100),ball(1,200)];
king.settle(team,false);check(king.redPower===1.5,'king two');
team[2].fall=1;king.settle(team,false);check(king.redPower===1.8,'king last');
king.returned(1);check(king.redPower===1.8,'loan cannot retrigger awakening');
console.log('Yard: 60 full runs, 1000 layouts, support, deflection, boss tiers and final saves passed');
