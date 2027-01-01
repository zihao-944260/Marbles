import {Match,Planner,Skill,maxSpeed} from '../assets/Match';
import {opening} from '../assets/Dynamics';

function check(ok:boolean,label:string){if(!ok)throw Error(label)}
const ball=(red:number,x:number,y=0)=>({red,x,y,vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0});
const game=(stage:number)=>new Match(1,{},0,stage,()=>.5);
for(let stage=0;stage<=10;stage++){
 const m=game(stage);
 check(!m.rival&&!m.signature&&m.redPower===1&&m.redCost===100,'legacy '+stage);
 m.rage[1]=100;
 check(m.available(1,Skill.Fire)===(stage!==3)&&!m.available(1,Skill.Thunder),'original loadout');
}
for(let stage=11;stage<=20;stage++){
 const m=new Match(0,{magnet:1},0,stage);
 const extra=stage===14?2:stage===13||stage===19?1:0;
 check(m.totalSaves===1+extra&&m.savesLeft===m.totalSaves,'stack saves '+stage);
 check(m.rage[0]===([14,19].includes(stage)?100:0),'challenge rage '+stage);
}
function launch(stage:number){
 const m=game(stage),a=ball(1,0),b=ball(0,78),ally=ball(1,400),near=ball(0,190);
 const pieces=[a,b,ally,near];
 if(stage===20)m.startRack(1);
 m.rage[1]=100;
 const skill=m.signature;
 check(!!skill&&m.use(skill,a,pieces)&&m.special,'special '+stage);
 a.vx=1000;
 m.launchRed(a,pieces,{index:0,target:1,skill,angle:0,force:1000});
 return {m,a,b,ally,near,pieces};
}
for(const stage of [11,14,15,20]){
 const {m,a,b,ally,near,pieces}=launch(stage);
 m.redContact(b,a,1600,pieces);
 const v=near.vx;
 m.redContact(b,a,1600,pieces);
 check(v>0&&near.vx===v&&!ally.vx,'one radial wave '+stage);
}
{
 const {m,a,b,near,pieces}=launch(12);
 m.settle(pieces);check(m.repeated&&m.side===1&&m.redPower===1.25*.75,'double jump');
 m.use(Skill.Normal,a,pieces);m.impact(b,a,900);m.impact(near,a,900);
 b.fall=near.fall=1;m.settle([...pieces,ball(0,300)]);
 check(m.side===0&&!m.repeated&&m.redPower===1.25,'no third jump');
 m.rage[1]=100;check(!m.redReady&&!m.available(1,Skill.Fire),'double jump once per match');
}
{
 const {m,a,b,ally,pieces}=launch(13);
 check(a.vx===1400&&!m.windFor(a)&&m.windFor(b)===m.wind&&m.windFor(ally)===m.wind*.4,'dash');
 a.vx=0;m.redContact(b,a,1000,pieces);check(a.vx===720,'carry through');
}
{
 const {m,a,ally,pieces}=launch(14);
 const defense=m.defenseFor(pieces);
 if(typeof defense!=='function')throw Error('guard');
 check(defense(a)===.10,'alone');ally.x=150;
 check(defense(a)===.20,'paired');ally.fall=1;check(defense(a)===.10,'lost coverage');
}
{
 const m=game(15),a=ball(1,0),b=ball(0,300),rack=[a,b,ball(1,260)];
 check(!m.rescue(1),'no captain save');
 m.use(Skill.Fire,a,rack);m.settle(rack);
 check(m.repeated&&m.phase===2&&m.rage[1]===100&&m.redPower===1.45,'sprint');
 m.use(Skill.Fire,a,rack);m.settle(rack);check(m.side===0&&m.rage[1]===10,'one extra shot');
}
{
 const {m,a,b,pieces}=launch(16);
 m.redContact(b,a,900,pieces);const first=b.vx;
 check(m.pending&&first>0,'first push');
 for(let i=0;i<40;i++)m.stepRed(a);
 check(!m.pending&&b.vx===first+1150,'delayed push');
}
{
 const {m,ally}=launch(17);
 check(m.partner===ally&&ally.vx<0,'pincer');
}
{
 const {m,a,b,pieces}=launch(18);
 b.y=200;
 for(let i=0;i<60;i++)m.stepRed(a);
 check(a.vy>0,'curve');
 a.vx=100;for(let i=0;i<3;i++)m.redContact(a,null,200,pieces);
 check(a.vx===169,'two banks only');
}
for(let id=1;id<=6;id++){
 const m=new Match(0,{},0,19,()=>.5,0,[id,id===1?2:1]);
 const a=ball(1,0),b=ball(0,320),rack=[a,b];
 check(m.use(id,b,rack)&&m.signature===id&&m.rage[1]===75,'copy '+id);
 m.settle(rack);
 check(m.use(id,a,rack)&&m.special&&m.rage[1]===0,'mirror cast '+id);
}
{
 const m=game(20),a=ball(1,0),rack=[a,ball(0,100)];
 check(!m.rescue(1),'shield reserved for last phase');
 m.startRack(3);check(m.redCost===60&&m.phase===2,'phase two');
 m.settle(rack,false);check(m.phase===3&&m.rescue(1,true)&&!m.rescue(1,true),'one shield');
 m.use(Skill.Steel,a,rack);check(m.ultimate,'crown');
 m.settle(rack);check(!m.signature&&m.rage[1]===100&&!m.rescue(1,true),'no second ultimate');
 for(let id=1;id<=6;id++)check(m.available(1,id),'king skill '+id);
}
let seed=123;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let stage=11;stage<=20;stage++){
 const m=game(stage);
 const {teams,layout}=opening([],rand,stage<16?'court':'yard',4,false,stage);
 const rack=teams.flatMap((team,side)=>team.map(p=>ball(side,p.x,p.y)));
 m.layout=layout;m.rage[1]=100;
 const before=JSON.stringify({m,rack});
 const ai=new Planner(rack,m);while(!ai.evaluate()){}
 const {skill,index,force}=ai.best;
 check(JSON.stringify({m,rack})===before&&rack[index].red===1&&m.available(1,skill)&&force<=maxSpeed[skill],'legal isolated search '+stage);
}
console.log('Elite opponents, all signatures, phases and planning passed');
