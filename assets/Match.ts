import {Body,advance,slide,movingProps,resolve,Prop,speed,tick} from './Dynamics';

type Piece=Body & {red:number};
export enum Skill { Normal, Fire, Steel }
export const maxSpeed=[2300,3150,1840];
export const names=['','烈焰弹','重铁弹'];
export type Shot={skill:Skill,index:number,angle:number,force:number};
export type Result='blue'|'red'|'draw'|null;

export class Match {
 layout:Prop[]=[];
 side=0;
 round=1;
 result:Result=null;
 private patrolRound=0;
 beginPatrol(){this.patrolRound=this.round}
 get patrolling(){return !this.result&&this.round===this.patrolRound}
 get limit(){return this.patrolling?.6:1}
 available(side:number,skill:Skill){
  return !this.result&&(!skill||(!this.patrolling&&!this.cooldown(side,skill)));
 }
 private readyAt=[[1,1,1],[1,1,1]];
 cooldown(side:number,skill:Skill){
  return Math.max(0,this.readyAt[side][skill]-this.round);
 }
 use(skill:Skill){
  if(!this.available(this.side,skill))return false;
  if(skill)this.readyAt[this.side][skill]=this.round+3;
  return true;
 }
 settle(pieces:Piece[]){
  if(this.result)return;
  const blue=pieces.some(b=>!b.red&&!b.fall),red=pieces.some(b=>b.red&&!b.fall);
  if(!blue||!red){
   this.result=blue?'blue':red?'red':'draw';
   return;
  }
  this.side=1-this.side;
  if(!this.side)this.round++;
 }
}

const quiet=()=>{};
function margin(b:Body){return Math.min(b.y+442,480-b.y,600+.036*(b.y+442)-Math.abs(b.x))}

// Try a handful of shots on a private copy of the table, one per frame.
export class Planner {
 private candidates:(Shot & {bonus:number})[]=[];
 private bestScore=-Infinity;
 best:Shot=null;
 constructor(private pieces:Piece[],private match=new Match()){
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
  const trial=this.pieces.map(({x,y,fall,red})=>({x,y,fall,red,vx:0,vy:0,rollX:0,rollY:0,spin:0}));
  const layout=this.match.layout.map(p=>({...p}));
  const striker=trial[shot.index];
  striker.vx=Math.cos(shot.angle)*shot.force;
  striker.vy=Math.sin(shot.angle)*shot.force;
  for(let step=0;step<600;step++){
   slide(layout);
   for(const b of trial){
    if(b.fall)continue;
    advance(b,tick);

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
   this.best={...shot,angle:shot.angle+(Math.random()-.5)*.078};
  }
  return !this.candidates.length;
 }
}
