import {sweatFactor} from './Incidents';
import {Body,crosswind,advance,slide,movingProps,resolve,Prop,speed,tick} from './Dynamics';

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
 private peak=0;
 private bank=false;
 constructor(private striker:Piece,private skill:Skill){this.chain.add(striker)}
 impact(victim:Piece,source:Piece|null,speed:number){
  if(speed<150)return;
  if(!source){
   if(victim===this.striker&&!this.targets.size)this.bank=true;
   return;
  }
  if(!this.chain.has(source))return;
  this.chain.add(victim);
  if(victim.red===this.striker.red)return;
  this.targets.add(victim);
  this.peak=Math.max(this.peak,speed);
 }
 score(){
  const gains=[0,0],side=this.striker.red;
  if(!this.targets.size)return gains;
  const impact=this.peak>=1300?30:this.peak>=650?20:10;
  let drops=0;
  this.targets.forEach(b=>{if(b.fall)drops++});
  if(!this.skill)gains[side]=impact+(this.bank?15:0)+(this.targets.size>1?15:0)+20*drops;
  gains[1-side]=20*drops;
  return gains;
 }
}

export class Match {
 layout:Prop[]=[];
 side:number;
 constructor(readonly first=0,readonly boosts:Record<string,number>={},readonly accuracy=.078){this.side=first}
 round=1;
 result:Result=null;
 private patrolRound=0;
 private windyUntil=0;
 private windForce=0;
 private sweatRound=0;
 beginWind(){this.windyUntil=this.round+2;this.windForce=Math.random()<.5?-crosswind:crosswind}
 get wind(){return !this.result&&this.round<this.windyUntil?this.windForce:0}
 get windyRounds(){return this.wind?this.windyUntil-this.round:0}
 beginSweat(){this.sweatRound=this.round}
 get sweating(){return !this.result&&this.sweatRound===this.round}
 beginPatrol(){this.patrolRound=this.round}
 get patrolling(){return !this.result&&this.round===this.patrolRound}
 get limit(){return this.patrolling?.6:1}
 available(side:number,skill:Skill){
  return !this.result&&(!skill||(!this.patrolling&&this.rageReady(side,skill)));
 }
 readonly rage=[0,0];
 readonly lastGain=[0,0];
 private charging:ShotRage|null=null;
 needed(side:number,skill:Skill){
  return Math.max(0,rageCost(skill,side?undefined:this.boosts)-this.rage[side]);
 }
 rageReady(side:number,skill:Skill){return !this.needed(side,skill)}
 use(skill:Skill,striker:Piece){
  if(this.charging||striker.red!==this.side||!this.available(this.side,skill))return false;
  if(skill)this.rage[this.side]=0;
  this.charging=new ShotRage(striker,skill);
  return true;
 }
 impact(victim:Piece,source:Piece|null,speed:number){
  this.charging?.impact(victim,source,speed);
 }
 settle(pieces:Piece[],shot=true){
  if(this.result)return;
  const gains=shot&&this.charging?this.charging.score():[0,0];
  this.charging=null;
  for(let i=0;i<2;i++){
   this.lastGain[i]=Math.min(gains[i],rageFull-this.rage[i]);
   this.rage[i]+=this.lastGain[i];
  }
  const blue=pieces.some(b=>!b.red&&!b.fall),red=pieces.some(b=>b.red&&!b.fall);
  if(!blue||!red){
   this.result=blue?'blue':red?'red':'draw';
   return;
  }
  if(!shot)return;
  this.side=1-this.side;
  if(this.side===this.first)this.round++;
 }
}

const quiet=()=>{};
function margin(b:Body){return Math.min(b.y+442,480-b.y,600+.036*(b.y+442)-Math.abs(b.x))}

// Try a handful of shots on a private copy of the table, one per frame.
export class Planner {
 private candidates:(Shot & {bonus:number})[]=[];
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
   this.candidates.push({index,angle,force:(1900+400*Math.random())*match.limit,skill:Skill.Normal,bonus:0});
   if(match.available(1,Skill.Fire)){
    this.candidates.push({index,angle,force:maxSpeed[Skill.Fire],skill:Skill.Fire,bonus:d>530?16:-10});
   }
   if(match.available(1,Skill.Steel)){
    this.candidates.push({index,angle,force:maxSpeed[Skill.Steel],skill:Skill.Steel,bonus:cluster?21:d<250?9:-12});
   }
  }
  for(const {index,angle,d} of routes.slice(0,2)){
   for(const sign of [-1,1])this.candidates.push({index,angle:angle+sign*26/d,force:2150*match.limit,skill:Skill.Normal,bonus:0});
  }
 }
 evaluate(){
  const shot=this.candidates.pop();
  if(!shot)return true;
  if(this.match.sweating){
   const q=(Math.sqrt(.55*.55+1.8*shot.force/maxSpeed[shot.skill])-.55)/.9*sweatFactor(this.releaseDelay);
   shot.force=maxSpeed[shot.skill]*q*(.55+.45*q);
  }
  const trial=this.pieces.map(({x,y,fall,red})=>({x,y,fall,red,vx:0,vy:0,rollX:0,rollY:0,spin:0}));
  const layout=this.match.layout.map(p=>({...p}));
  const striker=trial[shot.index];
  striker.vx=Math.cos(shot.angle)*shot.force;
  striker.vy=Math.sin(shot.angle)*shot.force;
  for(let step=0;step<600;step++){
   slide(layout);
   for(const b of trial){
    if(b.fall)continue;
    advance(b,tick,this.match.wind,layout,trial);

   }
   resolve(trial,layout,shot.skill===Skill.Steel?striker:null,quiet);
   if(!movingProps(layout)&&!trial.some(b=>!b.fall&&speed(b)))break;
  }
  let score=shot.bonus+Math.random()*6;
  trial.forEach((b,i)=>{
   const before=this.pieces[i];if(before.fall)return;
   if(b.fall)score+=b.red?-115:100;
   else score+=(margin(before)-margin(b))*(b.red?-.022:.05);
  });
  if(score>this.bestScore){
   this.bestScore=score;
   this.best={...shot,angle:shot.angle+(Math.random()-.5)*this.match.accuracy};
  }
  return !this.candidates.length;
 }
}
