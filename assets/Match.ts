import {playerBonuses} from './Characters';
import {sweatFactor} from './Incidents';
import {Body,R,crosswind,advance,slide,movingProps,resolve,Prop,tick} from './Dynamics';

type Piece=Body & {red:number};
export enum Skill { Normal, Fire, Steel }
export const maxSpeed=[2300,3150,1840];
export const names=['','烈焰弹','重铁弹'];
export type Shot={skill:Skill,index:number,angle:number,force:number};
export type Result='blue'|'red'|'draw'|null;

// Cyclic order: rock beats scissors, scissors beats paper, paper beats rock.
export enum Hand { Rock, Scissors, Paper }
export function toss(random=Math.random){
 const blue:Hand=Math.floor(random()*3);
 const red:Hand=(blue+1+Math.floor(random()*2))%3;
 return {hands:[blue,red],first:(blue+1)%3===red?0:1};
}

export const rageFull=100;
export function rageCost(skill:Skill,boosts:Record<string,number>={}){
 const level=skill===Skill.Fire?boosts.fire:boosts.steel;
 return rageFull-20*Math.min(2,level||0);
}

// Only impulses propagated from the launched marble count, never loose props or wind.
class ShotRage {
 private chain=new Set<Piece>();
 private targets=new Set<Piece>();
 private relayed=new Set<Piece>();
 private startX:number;
 private startY:number;
 private peak=0;
 private bank=false;
 constructor(private striker:Piece,private skill:Skill){
  this.chain.add(striker);this.startX=striker.x;this.startY=striker.y;
 }
 impact(victim:Piece,source:Piece|null,speed:number){
  if(speed<150)return;
  if(!source){
   if(victim===this.striker&&!this.targets.size)this.bank=true;
   return;
  }
  if(!this.chain.has(source))return;
  this.chain.add(victim);
  if(victim.red===this.striker.red)return;
  if(source.red===victim.red)this.relayed.add(victim);
  else this.relayed.delete(victim);
  this.targets.add(victim);
  this.peak=Math.max(this.peak,speed);
 }
 isStriker(b:Piece){return this.striker===b}
 get normalHit(){return this.skill===Skill.Normal&&this.targets.size>0}
 get drops(){let n=0;this.targets.forEach(b=>{if(b.fall)n++});return n}
 dramaticDrop(piece:Piece,decisive:boolean){
  return this.targets.has(piece)&&(decisive||this.drops>=2||this.bank||this.relayed.has(piece));
 }
 highlights(){
  const labels:string[]=[],drops=this.drops;
  if(drops>=2)labels.push(drops>=4?'横扫千军':drops===3?'三连爆破':'一箭双雕');
  if(drops&&this.bank)labels.push('神仙角度');
  if(drops&&Array.from(this.relayed).some(b=>b.fall))labels.push('借刀杀人');
  const b=this.striker;
  if(!b.fall&&margin(b)>=0&&margin(b)<=12&&Math.hypot(b.x-this.startX,b.y-this.startY)>2*R)labels.push('命悬一线');
  return labels;
 }
 score(){
  const gains=[0,0],side=this.striker.red;
  if(!this.targets.size)return gains;
  const impact=this.peak>=1300?30:this.peak>=650?20:10;
  const drops=this.drops;
  if(!this.skill)gains[side]=impact+(this.bank?15:0)+(this.targets.size>1?15:0)+20*drops;
  gains[1-side]=20*drops;
  return gains;
 }
}

export class Match {
 layout:Prop[]=[];
 side:number;
 private banked=false;
 lastDrops=0;
 highlights:string[]=[];
 private blueLost=false;
 private comeback=false;
 dramaticDrop(piece:Piece,last=false){
  return !!(piece.red&&!this.side&&this.charging?.dramaticDrop(piece,last&&(this.comeback||!this.blueLost)));
 }
 private hitStreak=0;
 lastStreakGain=0;
 get streakReady(){return this.hitStreak>0}
 repeated=false;
 private saves:number[];
 private revived=false;
 private exploded=false;
 lastBlue=false;
 readonly card:string;
 private redLeft=3;
 get redPower(){
  if(this.stage===20)return this.redLeft===1?1.50:this.redLeft===2?1.30:1.15;
  if(this.stage===19||this.stage===11)return 1.15;
  return this.stage===13?1.2:this.stage===15?1.35:1;
 }
 returned(side:number){if(side)this.redLeft++;else this.lastBlue=false}
 get redMass(){return this.stage===14?1.5:1}
 get redDefense(){return this.stage===9?.30:(this.stage===19||this.stage===20||this.card==='铁壁防守')?.12:0}
 get blueMass(){return 1+(this.boosts.mass||0)/100}
 get blueDefense(){return Math.min(1,.12*(this.boosts.defense||0)+(this.boosts.guard||0)/100)}
 get aim(){return 480+250*(this.boosts.aim||0)}
 steelMass(side:number){return ((side?this.stage===10:this.boosts.anvil)?5:2.5)*(!side&&this.boosts.heavy?1.5:1)}
 readonly boosts:Record<string,number>;
 readonly playerCard:string;
 private launched=false;
 constructor(readonly first=0,levels:Record<string,number>={},readonly accuracy=.078,readonly stage=0,private random=Math.random,readonly character=0){
  const {boosts,card}=playerBonuses(character,levels,random);
  this.boosts=boosts;
  this.playerCard=card==='openingRage'?'开局怒气 +50':card==='magnet'?'额外救球 1 次':card==='defense'?'碰撞减伤 12%':'';
  this.side=first;
  this.card=stage===8?['开门红','磁铁体质','铁壁防守'][Math.floor(random()*3)]:'';
  this.saves=[boosts.magnet||0,stage===3||this.card==='磁铁体质'?1:0];
  this.lastBlue=stage===19;
  this.rage[0]=stage===19?rageFull:Math.min(rageFull,(boosts.start?50:0)+(boosts.openingRage||0));
  if(stage===5||stage===10||stage===15||stage===20)this.rage[1]=rageFull;
  if(stage===13)this.beginWind();
  if(this.card==='开门红')this.rage[1]=50;
 }
 rescue(side:number,last=false){
  if(!this.saves[side]){
   if(side||!last||!this.boosts.revive||this.revived)return false;
   this.revived=true;return true;
  }
  this.saves[side]--;return true;
 }
 // Called only after a rescue failed. Self-drops and table events count too.
 lost(side:number){
  if(side)return;
  this.blueLost=true;
  this.rage[0]=Math.min(rageFull,this.rage[0]+(this.boosts.revenge?30:0)+(this.boosts.lossRage||0));
 }
 get skillsLocked(){return this.stage===3||this.patrolling}
 power(left:number,skill=Skill.Normal,charge=1){
  const b=this.boosts;
  return (1+.15*(b.power||0)+(b.strength||0)/100)*(b.last&&left===1?2:1)
   *(b.king&&left===1?1.5:1)*(b.kick&&!skill?1.18:1)
   *(b.sprint&&!this.launched?1.35:1)*(b.short&&charge<=.6?1.25:1);
 }
 rebound(b:Piece){
  if(b.red)return;
  const factor=1+(this.boosts.bank ? .30 : 0)+(this.boosts.bankSpeed||0)/100;
  b.vx*=factor;b.vy*=factor;
 }
 round=1;
 result:Result=null;
 private patrolRound=0;
 private windyUntil=0;
 private windForce=0;
 private sweatRound=0;
 beginWind(){this.windyUntil=this.round+2;this.windForce=this.random()<.5?-crosswind:crosswind}
 get wind(){return !this.result&&(this.stage===13||this.round<this.windyUntil)?this.windForce:0}
 get windyRounds(){return this.wind&&this.stage!==13?this.windyUntil-this.round:0}
 beginSweat(){this.sweatRound=this.round}
 get sweating(){return !this.result&&this.sweatRound===this.round}
 beginPatrol(){this.patrolRound=this.round}
 get patrolling(){return !this.result&&this.round===this.patrolRound}
 get limit(){return this.patrolling?.6:1}
 available(side:number,skill:Skill){
  return !this.result&&(!skill||(!this.skillsLocked&&this.rageReady(side,skill)));
 }
 readonly rage=[0,0];
 readonly lastGain=[0,0];
 private charging:ShotRage|null=null;
 needed(side:number,skill:Skill){
  if(!side&&this.boosts.final&&this.lastBlue)return 0;
  return Math.max(0,rageCost(skill,side?undefined:this.boosts)-this.rage[side]);
 }
 rageReady(side:number,skill:Skill){return !this.needed(side,skill)}
 use(skill:Skill,striker:Piece,pieces?:Piece[]){
  if(this.charging||striker.red!==this.side||!this.available(this.side,skill))return false;
  if(skill&&(this.side||!this.boosts.double||this.random()>=.35))this.rage[this.side]=0;
  this.exploded=false;
  this.banked=false;this.repeated=false;
  this.highlights=[];
  if(!this.side&&pieces){
   const own=pieces.filter(b=>!b.red&&!b.fall).length;
   if(own>1)this.comeback=false;
   else if(pieces.filter(b=>b.red&&!b.fall).length>1)this.comeback=true;
  }
  this.charging=new ShotRage(striker,skill);
  return true;
 }
 impact(victim:Piece,source:Piece|null,speed:number){
  this.charging?.impact(victim,source,speed);
  if(!this.banked&&!source&&speed>=35&&this.charging?.isStriker(victim)){
   this.rebound(victim);this.banked=true;
   if(!victim.red&&this.boosts.bankRage)this.rage[0]=Math.min(rageFull,this.rage[0]+this.boosts.bankRage);
  }
 }
 // Only the first direct contact releases a radial shock. Credit its drops to this shot.
 blast(striker:Piece,victim:Piece,pieces:Piece[]){
  if(this.exploded||!this.charging?.isStriker(striker))return;
  if(striker.red?this.stage!==15:!this.boosts.blast)return;
  this.exploded=true;
  this.shockwave(striker,victim,pieces,this.charging);
 }
 shockwave(striker:Piece,victim:Piece,pieces:Piece[],charge?:ShotRage){
  const resistance=striker.red?this.blueDefense:this.redDefense;
  for(const b of pieces){
   if(b.red===striker.red||b.fall||b===victim)continue;
   const x=b.x-victim.x,y=b.y-victim.y,d=Math.hypot(x,y);
   if(d<1||d>=265)continue;
   const force=(1-d/265)*1550*(1-resistance)/(b.red?this.redMass:this.blueMass);
   b.vx+=x/d*force;b.vy+=y/d*force;
   charge?.impact(b,striker,Math.max(150,force));
  }
 }
 settle(pieces:Piece[],shot=true){
  if(this.result)return;
  const gains=shot&&this.charging?this.charging.score():[0,0];
  this.lastDrops=shot&&this.charging?this.charging.drops:0;
  this.highlights=shot&&!this.side&&this.charging?this.charging.highlights():[];
  this.lastStreakGain=0;
  if(shot&&!this.side&&this.charging){
   this.launched=true;
   // Only the player's own shots advance or break the streak.
   if(this.boosts.streakRage)this.hitStreak=this.charging.normalHit?this.hitStreak+1:0;
  }
  if(this.boosts.hot)gains[0]=Math.round(gains[0]*1.5);
  if(!this.side&&this.boosts.fuel)gains[0]+=this.lastDrops*30;
  if(shot&&!this.side&&this.charging&&this.hitStreak>=2){
   this.lastStreakGain=Math.min(this.boosts.streakRage,Math.max(0,rageFull-this.rage[0]-gains[0]));
   gains[0]+=this.lastStreakGain;
  }
  if(this.stage===6)gains[1]=Math.round(gains[1]*1.5);
  this.redLeft=pieces.filter(b=>b.red&&!b.fall).length;
  this.lastBlue=pieces.filter(b=>!b.red&&!b.fall).length===1;
  this.charging=null;
  for(let i=0;i<2;i++){
   this.lastGain[i]=Math.min(gains[i],rageFull-this.rage[i]);
   this.rage[i]+=this.lastGain[i];
  }
  const blue=pieces.some(b=>!b.red&&!b.fall),red=this.redLeft>0;
  if(!blue||!red){
   this.result=blue?'blue':red?'red':'draw';
   if(this.result==='blue'&&!this.side&&this.lastDrops){
    if(this.comeback&&this.lastBlue)this.highlights.push('绝地翻盘');
    if(!this.blueLost&&!pieces.some(b=>!b.red&&b.fall))this.highlights.push('完美碾压');
   }
   return;
  }
  if(!shot)return;
  if(this.lastDrops>=2&&(this.side?this.stage===12:this.boosts.again)){this.repeated=true;return}
  this.side=1-this.side;
  if(this.side===this.first)this.round++;
 }
}

const quiet=()=>{};
function margin(b:Body){return Math.min(b.y+442,480-b.y,600+.036*(b.y+442)-Math.abs(b.x))}

// Each route owns its simulation until it settles, even across frame boundaries.
export class Planner {
 private candidates:(Shot & {bonus:number})[]=[];
 private resume:((yieldFrame?:()=>boolean)=>boolean)|null=null;
 private bestScore=-Infinity;
 best:Shot=null;
 readonly releaseDelay:number;
 constructor(private pieces:Piece[],private match=new Match()){
  this.releaseDelay=match.sweating?1.54+Math.random()*.45:.9;
  const routes:{index:number,angle:number,d:number,cluster:boolean}[]=[];
  pieces.forEach((a,index)=>{
   if(!a.red||a.fall)return;
   for(const b of pieces){
    if(b.red||b.fall)continue;
    const cluster=pieces.some(c=>c!==b&&!c.red&&!c.fall&&Math.hypot(b.x-c.x,b.y-c.y)<210);
    routes.push({index,cluster,angle:Math.atan2(b.y-a.y,b.x-a.x),d:Math.hypot(b.x-a.x,b.y-a.y)});
   }
  });
  routes.sort((a,b)=>a.d-b.d);
  // Keep long-range shots in consideration even on a crowded table.
  const options=routes.length>8?routes.slice(0,6).concat(routes.slice(-2)):routes;
  for(const {index,angle,d,cluster} of options){
   this.candidates.push({index,angle,force:(1900+400*Math.random())*match.limit,skill:Skill.Normal,bonus:match.stage===16?Math.max(0,42-d*.08):0});
   if(match.stage===13){
    // Test a shot into the wind alongside the direct route. The same simulation scores both.
    const offset=Math.sign(match.wind)*Math.sin(angle)*Math.min(.4,d/2450);
    this.candidates.push({index,angle:angle+offset,force:2200,skill:Skill.Normal,bonus:0});
   }
   if(match.stage!==10&&match.available(1,Skill.Fire)){
    this.candidates.push({index,angle,force:maxSpeed[Skill.Fire],skill:Skill.Fire,bonus:match.stage===15?60:d>530?16:-10});
   }
   if(match.stage!==15&&match.available(1,Skill.Steel)){
    // A full-strength heavy shot can carry the striker over the edge.
    if(match.stage===10)this.candidates.push({index,angle,force:1160,skill:Skill.Steel,bonus:56});
    this.candidates.push({index,angle,force:maxSpeed[Skill.Steel],skill:Skill.Steel,bonus:match.stage===10?56:cluster?21:d<250?9:-12});
   }
  }
  if(match.stage===7||match.stage===18){
   // Aim just off-centre on nearby props. Reward only a simulated bank that reaches a blue marble.
   const banks=pieces.flatMap((a,index)=>a.red&&!a.fall?match.layout.filter(p=>!p.fall&&(match.stage===18?p.kind==='top':p.y>a.y)).map(p=>
    ({index,p,d:Math.hypot(p.x-a.x,p.y-a.y),angle:Math.atan2(p.y-a.y,p.x-a.x)})):[]);
   for(const {index,p,d,angle} of banks.sort((a,b)=>a.d-b.d).slice(0,6)){
    const radii=match.stage===18?[.62,.91,.98]:[.8];
    for(const radius of radii){
     const offset=Math.asin(Math.min(.999,(Math.min(p.w,p.h)+R)*radius/d));
     for(const sign of [-1,1])this.candidates.push({index,angle:angle+sign*offset,force:2260*match.limit,skill:Skill.Normal,bonus:0});
    }
   }
  }
  for(const {index,angle,d} of routes.slice(0,2)){
   for(const sign of [-1,1])this.candidates.push({index,angle:angle+sign*26/d,force:2150*match.limit,skill:Skill.Normal,bonus:0});
  }
 }
 evaluate(yieldFrame?:()=>boolean){
  if(!this.resume){
   const shot=this.candidates.pop();
   if(!shot)return true;
   this.resume=this.simulate(shot);
  }
  if(!this.resume(yieldFrame))return false;
  this.resume=null;
  return !this.candidates.length;
 }
 private simulate(shot:Shot & {bonus:number}){
  if(this.match.sweating){
   const q=(Math.sqrt(.55*.55+1.8*shot.force/maxSpeed[shot.skill])-.55)/.9*sweatFactor(this.releaseDelay);
   shot.force=maxSpeed[shot.skill]*q*(.55+.45*q);
  }
  const trial=this.pieces.map(({x,y,fall,red})=>({x,y,fall,red,vx:0,vy:0,rollX:0,rollY:0,spin:0}));
  const layout=this.match.layout.map(p=>({...p}));
  const striker=trial[shot.index];
  const launch=shot.force*this.match.redPower;
  striker.vx=Math.cos(shot.angle)*launch;
  striker.vy=Math.sin(shot.angle)*launch;
  let banked=false,hit=false,bankHit=false;
  let blast=this.match.stage===15&&shot.skill===Skill.Fire;
  const bankStage=this.match.stage===7||this.match.stage===18;
  const contact:Parameters<typeof resolve>[3]=!blast&&!bankStage?quiet:(victim,source,v,x,y,kind)=>{
   if(blast&&source===striker&&v>=35){
    blast=false;this.match.shockwave(striker,victim as Piece,trial);
   }
   if(!bankStage||v<150)return;
   if(!source&&victim===striker&&!hit)banked=this.match.stage===7||kind==='top';
   if(source===striker&&victim.red===0){if(!hit)bankHit=banked;hit=true}
  };
  // Score relative to the same starting positions if wind moves the live table.
  const margins=trial.map(b=>b.fall?null:margin(b));
  const {wind,blueDefense,redDefense,redMass,blueMass}=this.match;
  const heavy=shot.skill===Skill.Steel?striker:null,steelMass=this.match.steelMass(1);
  let steps=0;
  return (yieldFrame?:()=>boolean)=>{
   while(steps<600){
    slide(layout);
    for(const b of trial)if(!b.fall)advance(b,tick,wind,layout,trial);
    resolve(trial,layout,heavy,contact,blueDefense,redDefense,steelMass,redMass,blueMass);
    steps++;
    if(!movingProps(layout)&&!trial.some(b=>!b.fall&&(b.vx||b.vy)))break;
    if(steps%16===0&&yieldFrame?.())return false;
   }
   let score=shot.bonus+Math.random()*6+(bankHit?38:0);
   trial.forEach((b,i)=>{
    const before=margins[i];if(before===null)return;
    if(b.fall)score+=b.red?-115:100;
    else score+=(before-margin(b))*(b.red?-.022:.05);
   });
   if(score>this.bestScore){
    this.bestScore=score;
    this.best={...shot,angle:shot.angle+(Math.random()-.5)*this.match.accuracy};
   }
   return true;
  };
 }
}
