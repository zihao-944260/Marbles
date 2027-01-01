// Compile with tsc --target es2019 --module commonjs --outDir temp/balance tools/balance.ts
// node temp/balance/tools/balance.js <stage> [games=100] [seed=7142] [skill1=1] [skill2=2] [character=0]
import {Match,Skill,Shot,Planner,toss,maxSpeed,insetBall} from '../assets/Match';
import {advance,opening,resolve,tick,slide,movingProps,speed,Body,crosswind} from '../assets/Dynamics';
import {Events,Incident,loanSpot,bump,sweatFactor,sweepBatch} from '../assets/Incidents';
import {Progression} from '../assets/Progression';

declare const process:{argv:string[]};
type Ball=Body&{red:number};
function stream(s:number){
 return ()=>{s=(s+0x6D2B79F5)|0;let v=Math.imul(s^s>>>15,s|1);
  v^=v+Math.imul(v^v>>>7,v|61);return ((v^v>>>14)>>>0)/4294967296};
}
function build(stage:number,seed:number){
 const random=stream(seed),p=new Progression();
 p.start();
 if(!p.equipSkills([one,two]))throw Error('loadout');
 p.unlocked=20;if(!p.selectCharacter(character))throw Error('character');
 const preference=[1.3,.85,1.1,.95,1.35,.55,1.2,1.35,1.1,.85,1.2,1.1,1.2,1.25,1,1.2,1.35,1.2,1.3];
 while(p.stage<stage){
  p.finish('blue',random);
  const choices=p.offers.map(i=>({i,value:preference[i]*(.55+random())}));
  if(!p.choose(choices.sort((a,b)=>b.value-a.value)[0].i))throw Error('upgrade');
 }
 if(Object.values(p.levels).reduce((a,b)=>a+b,0)!==stage-1)throw Error('growth');
 return p;
}
function fallen(m:Match,rack:Ball[],b:Ball,recall:boolean){
 if(recall&&!m.recalled)m.restore(b,rack,true);
 else if(m.rescue(b.red,!rack.some(c=>c.red===b.red&&!c.fall)))insetBall(b);
 else m.lost(b.red);
}
function play(m:Match,rack:Ball[],shot?:Shot){
 const {layout}=m,skill=shot?.skill||0,a=shot?rack[shot.index]:null;
 if(shot){
  if(a.fall||!m.use(skill,a,rack))throw Error('illegal shot');
  const force=shot.force*(a.red?m.redPower:m.power(rack.filter(b=>!b.red&&!b.fall).length,skill));
  a.vx=force*Math.cos(shot.angle);a.vy=force*Math.sin(shot.angle);
  if(a.red)m.launchRed(a,rack,shot);
 }
 const defense=m.defenseFor(rack),ghost=skill===Skill.Ghost?a:null;
 let incoming=0;
 const hit=(v:Ball,s:Ball,f:number,x:number,y:number)=>{
  if(skill===Skill.Split&&(v===a||s===a))m.splitOnContact(a,x,y,incoming,!s);
  if(f<35)return;
  m.impact(v,s,f);
  if(m.side)m.redContact(v,s,f,rack);
  if(!m.side&&skill===Skill.Fire&&s===a)m.blast(a,v,rack);
  if(skill===Skill.Thunder&&s===a)m.thunder(a,v,rack,f);
 };
 for(let k=0;k<3600;k++){
  slide(layout);
  if(a?.red&&m.special)m.stepRed(a);
  for(const b of rack)if(b.fall<.42){
   const out=b.fall;
   advance(b,tick,m.windFor(b),layout,rack);
   if(!out&&b.fall)fallen(m,rack,b,b===a&&skill===Skill.Substitute);
  }
  if(m.shards.length)m.stepSplit(a,rack);
  if(skill===Skill.Split)incoming=speed(a);
  resolve(rack,layout,skill===Skill.Steel?a:null,hit,m.blueDefense,defense,m.steelMass(m.side),m.redMass,m.blueMass,ghost);
  if(ghost&&!ghost.fall&&!speed(ghost))m.restore(ghost,rack,false);
  if(!m.pending&&!m.shards.length&&!movingProps(layout)&&!rack.some(b=>b.fall?b.fall<.42:speed(b)||b.rollX||b.rollY)){
   m.settle(rack,!!shot);return;
  }
 }
 throw Error('motion timeout');
}
const margin=(b:Ball)=>Math.min(b.y+442,480-b.y,600+.036*(b.y+442)-Math.abs(b.x));
function human(m:Match,rack:Ball[],rand:()=>number){
 // Compare a handful of obvious shots, then apply touch error. No bank search.
 const routes:Shot[]=[];
 rack.forEach((a,index)=>{
  if(a.red||a.fall)return;
  for(const b of rack)if(b.red&&!b.fall){
   const d=Math.hypot(b.x-a.x,b.y-a.y);
   const angle=Math.atan2(b.y-a.y,b.x-a.x)+m.wind/crosswind*(b.y-a.y)/3000;
   const steel=d<330&&m.available(0,Skill.Steel);
   const skill=steel?Skill.Steel:m.loadout.find(id=>m.available(0,id))||Skill.Normal;
   routes.push({index,angle,skill,force:maxSpeed[skill],target:rack.indexOf(b)});
  }
 });
 const rank=(s:Shot)=>{
  const a=rack[s.index],b=rack[s.target];
  return Math.hypot(b.x-a.x,b.y-a.y)+margin(b)*.85;
 };
 routes.sort((a,b)=>rank(a)-rank(b));
 const options=routes.slice(0,4);
 if(routes.length>4)options.push(routes[Math.floor(rand()*(routes.length-4))+4]);
 for(const s of options.slice())for(const other of m.loadout)
  if(other!==s.skill&&m.available(0,other))options.push({...s,skill:other,force:maxSpeed[other]});
 for(const s of options.slice(0,2))options.push({...s,skill:0,force:1550});
 let best=options[0],high=-Infinity;
 for(const s of options){
  s.force*=m.limit;
  const trial=m.trial(m.layout.map(p=>({...p})));trial.side=0;
  const board=rack.map(b=>({...b}));play(trial,board,s);
  let score=rand()*20+(s.skill?4:0);
  board.forEach((b,i)=>{
   if(rack[i].fall)return;
   score+=b.fall?(b.red?100:-95):(margin(rack[i])-margin(b))*(b.red?.055:-.035);
  });
  score-=20*(m.savesLeft-trial.savesLeft);
  if(trial.result==='blue')score+=300;
  if(trial.result==='red')score-=300;
  if(score>high){high=score;best=s}
 }
 const angle=best.angle+(rand()+rand()-1)*(m.aim>480?.04:.065);
 const q=(.93+.07*rand())*(m.sweating?sweatFactor(.46+.32*rand()):1);
 return {...best,angle,force:best.force*q*(.55+.45*q)};
}
function game(stage:number,seed:number){
 const p=build(stage,seed),base=seed+stage*1000003;
 const rand=stream(base),touch=stream(base+1),events=new Events(),incident=stream(base+2);
 const first=toss(rand).first;
 const m=new Match(first,p.levels,p.level.accuracy,stage,stream(base+3),p.character,p.loadout);
 Math.random=incident;events.reset(p.venue!=='classroom',stage,!!m.boosts.support);events.friendly=p.friendly;
 const {teams,layout}=opening([],rand,p.venue,p.level.count,!!m.boosts.extra,stage);
 m.startRack(teams[1].length);m.layout=layout;
 const rack=teams.flatMap((team,red)=>team.map(({x,y})=>({red,x,y,vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0})));
 let shots=0,specials=0,blueShots=0,redShots=0;
 while(!m.result&&shots<120){
  const round=m.round;
  if(m.wind){
   for(let j=0;j<Math.round((m.side?1.45:1.7)*240);j++)for(const b of rack)if(!b.fall){
    advance(b,tick,m.windFor(b),layout,rack);
    if(b.fall)fallen(m,rack,b,false);
   }
   if([0,1].some(i=>!rack.some(b=>b.red===i&&!b.fall))){m.settle(rack,false);break}
  }
  if(m.side){
   Math.random=stream(base+101+redShots++*37);
   const ai=new Planner(rack,m);while(!ai.evaluate()){}
   play(m,rack,ai.best);if(m.special)specials++;
  }else{blueShots++;play(m,rack,human(m,rack,touch))}
  shots++;
  if(m.result)break;
  Math.random=incident;
  let spot=events.teammate(rack,layout,m.redLosses);
  if(!spot&&m.round!==round){
   const event=events.draw(m.round,rack,layout);
   if(event===Incident.Teacher)m.beginPatrol();
   if(event===Incident.Wind)m.beginWind();
   if(event===Incident.Sweep){
    const swept=sweepBatch(layout,stage===4);
    for(const prop of swept)layout.splice(layout.indexOf(prop),1);
   }
   if(event===Incident.Loan)spot=loanSpot(rack,layout);
   if(event===Incident.Sweat)m.beginSweat();
   if(event===Incident.Bump){bump(rack,layout);play(m,rack)}
  }
  if(spot){Object.assign(spot.ball,spot.pos,{vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0});m.returned(spot.ball.red)}
 }
 return {seed,stage,first,levels:p.levels,result:m.result||'timeout',shots,blueShots,redShots,specials,phase:m.phase};
}
const [stage,count=100,seed=7142,one=1,two=2,character=0]=process.argv.slice(2).map(Number);
const games=Array.from({length:count},(_,i)=>game(stage,seed+i*31337));
console.log(JSON.stringify(games));
