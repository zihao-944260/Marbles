import {characters} from '../assets/Characters';
import {chapter,Progression} from '../assets/Progression';
import {Match,Skill} from '../assets/Match';
import {opening,collide} from '../assets/Dynamics';
import {Events} from '../assets/Incidents';

function check(ok:boolean,what:string){if(!ok)throw Error(what)}
const data:Record<string,string>={};
const store={getItem:(k:string)=>data[k],setItem:(k:string,v:string)=>{data[k]=v}};
const run='marbles.adventure.v1',collection='marbles.collection.v1';
const game=(id:number,levels:Record<string,number>={},random=()=>.07)=>new Match(0,levels,.05,0,random,id);
const ball=(red=0,x=0)=>({red,x,y:90,vx:0,vy:0,rollX:0,rollY:0,spin:0,fall:0});
let p=new Progression(store);
check(characters.length===chapter.length+1&&new Set(characters.map(c=>c.skill)).size===21,'every role has a distinct skill');
check(!p.selectCharacter(1)&&!p.selectCharacter(-1)&&!p.selectCharacter(NaN)&&!p.selectCharacter(.5),'locked character');
p.start();p.finish('draw');p.finish('blue');p.resume();p.finish('red');p.resume();
for(let id=1;id<=20;id++){
 check(!p.selectCharacter(id),'early unlock '+id);
 p.finish('blue');p.finish('blue');
 check(p.newClassmate===id&&p.unlocked===id&&p.records[id-1].wins===1,'win once '+id);
 check(p.selectCharacter(id),'equip '+id);
 const before=JSON.stringify(p.levels);
 game(id,p.levels);
 check(JSON.stringify(p.levels)===before,'passive persisted '+id);
 p=new Progression(store);
 check(p.character===id&&p.unlocked===id,'saved choice '+id);
 if(id<20){p.resume();check(p.choose(p.offers[0]),'reward '+id)}
}
check(p.records[0].wins===1&&p.records[0].draws===1&&p.records[0].losses===1,'record retried matches');
p.start();p.leave();p.finish('blue');p=new Progression(store);
check(p.character===20&&p.unlocked===20&&p.records[0].wins===1&&p.wins===0,'permanent; no quick-match credit');
check(p.selectCharacter(0)&&new Progression(store).character===0,'restore hero');
data[run]=JSON.stringify({phase:'battle',wins:1,lives:2,levels:{aim:1},farthest:13});
data[collection]=JSON.stringify({owned:['cat','orange']});
p=new Progression(store);
check(p.unlocked===12&&p.records.every(r=>!r.wins&&!r.losses)&&p.selectCharacter(12)&&!p.selectCharacter(13),'migration');
data[run]='bad';data[collection]=JSON.stringify({book:{character:19,unlocked:2,records:[{wins:-1,draws:'1'}]}});
p=new Progression(store);
check(!p.character&&p.unlocked===2&&!p.records[0].wins&&!p.records[0].draws,'bad records');
check(game(1).boosts.extra===1&&opening([],Math.random,'classroom',3,true,1).teams[0].length===4,'spare');
for(const stage of [14,19])check(opening([],Math.random,stage===14?'court':'yard',0,true,stage).teams[0].length===(stage===14?2:1),'fixed challenge');
check(game(2,{aim:1}).aim===980,'aim');
const flower=game(3);check(flower.rescue(0)&&!flower.rescue(0),'save');
const qiang=game(4);qiang.lost(0);check(qiang.rage[0]===20,'loss');
check(game(5).rage[0]===50&&game(5,{start:1}).rage[0]===100,'opening rage');
const chili=game(6),a=ball(),b=ball(1,76);
chili.use(Skill.Normal,a);chili.impact(b,a,850);chili.settle([a,b]);check(chili.rage[0]===30,'rage multiplier');
a.vx=100;game(7).rebound(a);check(a.vx===120,'soda');
check(game(8).rage[0]===50&&game(8,{},()=>.5).rescue(0)&&game(8,{},()=>.9).blueDefense===.12,'lucky cards');
check(game(9).blueDefense===.18&&game(9).redDefense===0,'defense');
check(game(10).steelMass(0)===3.75&&game(10).steelMass(1)===2.5,'steel');
check(game(11).power(2)===1.18&&game(11).power(2,Skill.Fire)===1,'normal shot');
const rope=game(12),c=ball(1);
rope.use(0,a);rope.impact(b,a,950);rope.impact(c,a,950);b.fall=c.fall=1;rope.settle([a,b,c,ball(1)]);
check(rope.repeated&&rope.side===0,'double');
const sprint=game(13);check(sprint.power(3)===1.35,'sprint start');
sprint.use(0,a);sprint.settle([a,ball(1)]);check(sprint.power(3)===1,'sprint spent');
function hit(mass:number){
 const striker=ball(),victim=ball(1,77);striker.vx=500;
 collide(striker,victim,null,()=>{},0,0,2.5,1,mass);return victim.vx;
}
check(hit(game(14).blueMass)>hit(1),'weight');
check(game(15).power(3)===1.15,'captain');
check(game(16).power(3,0,.6)===1.25&&game(16).power(3,0,.7)===1,'short shot');
const events=new Events();events.reset(false,0,!!game(17).boosts.support);
const pieces=[a,ball(1),{...ball(),fall:1}];
check(events.teammate(pieces,[])?.ball.red===0&&!events.teammate(pieces,[]),'one support');
const herder=game(18);herder.use(0,a);herder.impact(a,null,400);herder.impact(a,null,400);
check(herder.rage[0]===20,'bank rage once');
check(game(19).power(2)===1.1&&game(19).blueDefense===.1,'cousin');
check(game(20).power(1)===1.5&&game(20).power(2)===1&&game(20,{last:1}).power(1)===3,'king');
console.log('Yearbook, migration and all 20 playable classmates passed');

check(characters.every(c=>Object.values(c.bonus).some(v=>v>0)),'all 21 roles have a real bonus');
for(const stage of [0,1]){
 const hero=new Match(0,{},.05,stage),blue=ball(),red=ball(1);
 function play(speed:number,skill=Skill.Normal){
  check(hero.use(skill,blue),'hero launch');
  hero.impact(red,blue,speed);hero.settle([blue,red]);
  const extra=hero.lastStreakGain;
  check(hero.use(Skill.Normal,red),'opponent launch');
  hero.impact(blue,red,500);hero.settle([blue,red]);
  check(hero.lastStreakGain===0,'opponent cannot use hero passive');
  return extra;
 }
 check(play(500)===0&&hero.streakReady&&hero.rage[0]===10,'first hit primes passive');
 hero.settle([blue,red],false);
 check(play(500)===10&&hero.rage[0]===30&&play(500)===10,'consecutive hits plus ten');
 check(play(0)===0&&!hero.streakReady&&play(500)===0,'miss resets streak');
 hero.rage[0]=86;
 check(play(500)===4&&hero.rage[0]===100,'actual bonus respects cap');
 check(play(500,Skill.Fire)===0&&!hero.streakReady&&hero.rage[0]===0,'skill resets without refund');
 check(play(500)===0&&play(149)===0&&!hero.streakReady,'weak contact does not qualify');
}
check(!game(0).streakReady&&characters.slice(1).every(c=>!c.bonus.streakRage),'fresh rack and exclusive bonus');
console.log('Hero passive in quick play and adventure passed');
