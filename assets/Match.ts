import {touchdown} from './Recall';
import {playerBonuses} from './Characters';
import {sweatFactor} from './Incidents';
import {Body,R,clearance,crosswind,advance,slide,movingProps,resolve,Prop,tick} from './Dynamics';

type Piece=Body & {red:number};
export enum Skill { Normal, Fire, Steel, Ghost, Substitute, Thunder, Split }
export const maxSpeed=[1800,3150,1840,2300,2300,2300,2300];
export const names=['','烈焰弹','重铁弹','幽灵弹','替身弹','雷霆弹','分裂弹'];
export type Loadout=[Skill,Skill];
export function validLoadout(pair:unknown):pair is Loadout{
 return Array.isArray(pair)&&pair.length===2&&pair[0]!==pair[1]&&
  pair.every(id=>Number.isInteger(id)&&id>Skill.Normal&&id<names.length);
}
export type Shot={skill:Skill,index:number,angle:number,force:number,target?:number};
export type Result='blue'|'red'|'draw'|null;

// Cyclic order: rock beats scissors, scissors beats paper, paper beats rock.
export enum Hand { Rock, Scissors, Paper }
export function toss(random=Math.random){
 const blue:Hand=Math.floor(random()*3);
 const red:Hand=(blue+1+Math.floor(random()*2))%3;
 return {hands:[blue,red],first:(blue+1)%3===red?0:1};
}

export const rageFull=100;
export const basePower=(b:Record<string,number>)=>1+.15*(b.power||0)+(b.strength||0)/100;
export const baseDefense=(b:Record<string,number>)=>Math.min(1,.12*(b.defense||0)+(b.guard||0)/100);
export const aimLength=(b:Record<string,number>)=>480+250*(b.aim||0);
export function rageCost(skill:Skill,boosts:Record<string,number>={}){
 if(skill===Skill.Ghost||skill===Skill.Substitute)return 80;
 if(skill!==Skill.Fire&&skill!==Skill.Steel)return rageFull;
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

// Only opponents use these profiles. The skill id selects the underlying ball physics.
function profile(name:string,power:number,guard:number,opening:number,cost:number,skill=Skill.Fire,gain=1){
 return {name,power,guard,opening,cost,skill,gain};
}
const opponents=[
 profile('世界波',1.35,.15,50,80),
 profile('双摇跳',1.25,.15,40,80,Skill.Fire,1.3),
 profile('百米冲刺',1.30,.12,80,80),
 profile('暴力扣篮',1.12,.10,30,90,Skill.Steel),
 profile('超级烈焰',1.25,.16,100,90,Skill.Fire,1.2),
 profile('二连崩',1.40,.22,60,70),
 profile('姐妹齐心',1.22,.18,40,85,Skill.Fire,1.25),
 profile('神龙摆尾',1.35,.25,80,75),
 profile('以牙还牙',1.25,.20,50,75),
 profile('霸王弹',1.35,.22,100,100,Skill.Steel,1.5),
];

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
 // Only follow an actual opponent knocked out by this shot, after any rescue.
 finalStrike(piece:Piece,pieces:Piece[]){
  return piece.fall>0&&!!this.charging?.dramaticDrop(piece,true)
   &&!pieces.some(b=>b.red===piece.red&&!b.fall)&&pieces.some(b=>b.red!==piece.red&&!b.fall);
 }
 private hitStreak=0;
 lastStreakGain=0;
 lastFuelGain=0;
 get streakReady(){return this.hitStreak>0}
 repeated=false;
 private saves:number[];
 readonly totalSaves:number;
 get savesLeft(){return this.saves[0]}
 private revived=false;
 private exploded=false;
 lastBlue=false;
 readonly card:string;
 private redLeft=4;
 get rival(){return opponents[this.stage-11]}
 phase=1;
 phaseNotice='';
 private extraTurn=false;
 private second=false;
 private jumpUsed=false;
 get jumpSpent(){return this.jumpUsed}
 private reduced=false;
 private firstDash=true;
 private mirror=Skill.Normal;
 private crowned=false;
 private shield=false;
 get signature(){
  if(!this.rival||this.second||this.jumpUsed)return Skill.Normal;
  if(this.stage===19)return this.mirror;
  if(this.stage===20&&(this.phase!==3||this.crowned))return Skill.Normal;
  return this.rival.skill;
 }
 get redPower(){
  if(this.stage===20)return this.phase===3?1.8:this.phase===2?1.5:this.rival.power;
  if(this.stage===15&&this.phase===2)return 1.45;
  return (this.rival?.power||1)*(this.reduced?.75:1);
 }
 returned(side:number){if(side)this.redLeft++;else this.lastBlue=false}
 get redMass(){return this.stage===14?1.2:1}
 get redDefense(){
  if(this.stage===20&&this.phase>1)return .28;
  return this.rival?.guard??(this.stage===9?.30:this.card==='铁壁防守'?.12:0);
 }
 defenseFor(pieces:Piece[]){
  const base=this.redDefense;
  return this.stage!==14?base:(b:Body)=>base+(pieces.some(p=>p!==b&&p.red&&!p.fall&&(p.x-b.x)**2+(p.y-b.y)**2<180**2)?.10:0);
 }
 private awaken(){
  if(this.stage===15&&this.phase===1&&this.redLeft<=2){
   this.phase=2;this.phaseNotice='最后冲刺';this.extraTurn=true;this.rage[1]=100;
  }
  if(this.stage===20){
   if(this.phase===1&&this.redLeft<=3){this.phase=2;this.phaseNotice='孩子王的威严';this.rage[1]=100}
   if(this.phase===2&&this.redLeft===1){this.phase=3;this.phaseNotice='一颗定乾坤';this.shield=true}
   if(this.phase===3)this.rage[1]=100;
  }
 }
 startRack(red:number){this.redLeft=red;this.awaken()}
 get blueMass(){return 1+(this.boosts.mass||0)/100}
 get blueDefense(){return baseDefense(this.boosts)}
 get aim(){return aimLength(this.boosts)}
 steelMass(side:number){return ((side?this.stage===10:this.boosts.anvil)?5:2.5)*(!side&&this.boosts.heavy?1.5:1)}
 readonly boosts:Record<string,number>;
 readonly playerCard:string;
 private launched=false;
 constructor(readonly first=0,levels:Record<string,number>={},readonly accuracy=.078,readonly stage=0,private random=Math.random,readonly character=0,readonly loadout:Loadout=[Skill.Fire,Skill.Steel]){
  const {boosts,card}=playerBonuses(character,levels,random);
  this.boosts=boosts;
  this.playerCard=card==='openingRage'?'开局怒气 +50':card==='magnet'?'额外救球 1 次':card==='defense'?'碰撞减伤 12%':'';
  this.side=first;
  this.card=stage===8?['开门红','磁铁体质','铁壁防守'][Math.floor(random()*3)]:'';
  const bonusSaves=stage===14?2:stage===13||stage===19?1:0;
  this.totalSaves=(boosts.magnet||0)+bonusSaves;
  this.saves=[this.totalSaves,stage===3||this.card==='磁铁体质'?1:0];
  this.lastBlue=stage===19;
  this.rage[0]=stage===14||stage===19?rageFull:Math.min(rageFull,(boosts.start?50:0)+(boosts.openingRage||0));
  if(this.rival)this.rage[1]=this.rival.opening;
  else if(stage===5||stage===10)this.rage[1]=rageFull;
  if(stage===13)this.beginWind();
  if(this.card==='开门红')this.rage[1]=50;
 }
 rescue(side:number,last=false){
  if(side&&last&&this.shield){this.shield=false;return true}
  if(!this.saves[side]){
   if(side||!last||!this.boosts.revive||this.revived)return false;
   this.revived=true;return true;
  }
  this.saves[side]--;return true;
 }
 // Called only after a rescue failed. Self-drops and table events count too.
 lost(side:number){
  if(side){this.redLosses++;return 0}
  this.blueLost=true;
  const before=this.rage[0];
  this.rage[0]=Math.min(rageFull,this.rage[0]+(this.boosts.revenge?30:0)+(this.boosts.lossRage||0));
  return Math.max(0,this.rage[0]-before-(this.boosts.lossRage||0));
 }
 get skillsLocked(){return this.stage===3||this.patrolling}
 power(left:number,skill=Skill.Normal,charge=1){
  const b=this.boosts;
  return basePower(b)*(b.last&&left===1?2:1)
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
 beginWind(){this.windyUntil=this.round+2;this.windForce=(this.random()<.5?-crosswind:crosswind)*(this.stage===13?.65:1)}
 get wind(){return !this.result&&(this.stage===13||this.round<this.windyUntil)?this.windForce:0}
 get windyRounds(){return this.wind&&this.stage!==13?this.windyUntil-this.round:0}
 beginSweat(){this.sweatRound=this.round}
 get sweating(){return !this.result&&this.sweatRound===this.round}
 beginPatrol(){this.patrolRound=this.round}
 get patrolling(){return !this.result&&this.round===this.patrolRound}
 get limit(){return this.patrolling?.6:1}
 available(side:number,skill:Skill){
  return !this.result&&(!skill||((side?this.allowed(skill):this.loadout.includes(skill))&&!this.skillsLocked&&this.rageReady(side,skill)));
 }
 // No mutations to the live rack or its random stream during route search.
 trial(layout:Prop[]){
  const copy:Match=Object.assign(Object.create(Match.prototype),this,{
   layout,side:1,random:()=>.5,saves:this.saves.slice(),rage:this.rage.slice(),lastGain:[0,0],
  });
  return copy;
 }
 redLosses=0;
 private allowed(skill:Skill){
  if(this.stage===20)return skill>=1&&skill<=6;
  if(this.stage===19)return this.mirror?skill===this.mirror:skill===Skill.Fire||skill===Skill.Steel;
  if(this.rival)return skill===this.signature;
  return skill===Skill.Fire||skill===Skill.Steel;
 }
 get redCost(){return this.stage===20&&this.phase>1?60:this.rival?.cost??100}
 get redReady(){return !this.jumpUsed&&this.rage[1]>=this.redCost}
 readonly rage=[0,0];
 readonly lastGain=[0,0];
 private charging:ShotRage|null=null;
 needed(side:number,skill:Skill){
  if(side&&this.rival)return Math.max(0,this.redCost-this.rage[1]);
  if(!side&&this.boosts.final&&this.lastBlue)return 0;
  return Math.max(0,rageCost(skill,side?undefined:this.boosts)-this.rage[side]);
 }
 rageReady(side:number,skill:Skill){return !this.needed(side,skill)}
 use(skill:Skill,striker:Piece,pieces?:Piece[]){
  if(this.charging||striker.red!==this.side||!this.available(this.side,skill))return false;
  if(skill&&this.side&&this.rival)this.rage[1]-=this.redCost;
  else if(skill&&(this.side||!this.boosts.double||this.random()>=.35))this.rage[this.side]=0;
  this.board=pieces||[];
  this.special=!!(this.side&&skill&&skill===this.signature);
  if(this.special&&this.stage===20)this.crowned=true;
  if(this.special&&this.stage===12)this.jumpUsed=true;
  if(!this.side&&skill&&this.stage===19){this.mirror=skill;this.rage[1]=Math.min(100,this.rage[1]+25)}
  this.partner=null;this.delayed=null;this.curve=null;this.banks=0;this.struck=false;
  this.exploded=false;
  this.origin={x:striker.x,y:striker.y};this.recalled=false;
  this.arcs=[];this.shards=[];this.splitSource=skill===Skill.Split?striker:null;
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
 private board:Piece[]=[];
 special=false;
 partner:Piece|null=null;
 private banks=0;
 private struck=false;
 private delayed:{b:Piece,x:number,y:number,time:number}|null=null;
 private curve:{b:Piece,time:number}|null=null;
 get pending(){return !!this.delayed||!!this.airborne}
 get ultimate(){return this.special&&this.stage===20}
 windFor(b:Piece){return this.stage===13&&b.red?this.special&&this.charging?.isStriker(b)?0:this.wind*.4:this.wind}
 // Shared by the planner and the live table. Capture the target before it moves.
 launchRed(b:Piece,pieces:Piece[],shot:Shot){
  const target=pieces[shot.target];
  if(this.stage===13&&this.firstDash){b.vx*=1.4;b.vy*=1.4;this.firstDash=false}
  if(!this.special||!target)return;
  const angle=(p:Piece)=>Math.atan2(target.y-p.y,target.x-p.x);
  if(this.stage===17){
   const ally=this.partner=this.wingmate(b,pieces,target);
   if(ally){const v=Math.hypot(b.vx,b.vy)*.8;ally.vx=v*Math.cos(angle(ally));ally.vy=v*Math.sin(angle(ally))}
  }
  if(this.stage===18){
   this.curve={b:target,time:Math.max(tick,Math.hypot(target.x-b.x,target.y-b.y)*.44/Math.hypot(b.vx,b.vy))};
  }
 }
 wingmate(b:Piece,pieces:Piece[],target:Piece){
  const angle=(p:Piece)=>Math.atan2(target.y-p.y,target.x-p.x);
  const spread=(p:Piece)=>Math.cos(angle(p)-angle(b));
  return pieces.filter(p=>p!==b&&p.red&&!p.fall).sort((a,c)=>spread(a)-spread(c))[0];
 }
 stepRed(b:Piece){
  if(this.curve&&(this.curve.time-=tick)<=0){
   const target=this.curve.b;this.curve=null;
   if(!target.fall&&!b.fall){
    const a=Math.atan2(target.y-b.y,target.x-b.x),v=Math.hypot(b.vx,b.vy);
    b.vx=v*Math.cos(a);b.vy=v*Math.sin(a);
   }
  }
  if(this.delayed&&(this.delayed.time-=tick)<=0){
   const {b:target,x,y}=this.delayed;this.delayed=null;
   if(!target.fall)this.push(b,target,x,y,1150);
  }
 }
 redContact(victim:Piece,source:Piece|null,v:number,pieces:Piece[]){
  if(!this.side||!this.rival||v<35)return;
  if(!source){
   if(this.stage===18&&this.banks<2&&this.charging?.isStriker(victim)){
    victim.vx*=1.3;victim.vy*=1.3;this.banks++;
   }
   return;
  }
  if(this.struck||victim.red||!this.charging?.isStriker(source))return;
  this.struck=true;this.curve=null;
  const x=(victim.x-source.x)/(2*R),y=(victim.y-source.y)/(2*R);
  const d=Math.hypot(source.x-this.origin.x,source.y-this.origin.y);
  if(this.stage===11||this.stage===16){
   const boost=this.stage===11?Math.min(.3,d/2400):Math.max(0,.4-d/750);
   this.push(source,victim,x,y,v*boost);
  }
  if(!this.special)return;
  if(this.stage===13){source.vx+=x*v*.72;source.vy+=y*v*.72}
  if(this.stage===16)this.delayed={b:victim,x,y,time:.105};
  this.blast(source,victim,pieces);
 }
 impact(victim:Piece,source:Piece|null,speed:number){
  this.charging?.impact(victim,source,speed);
  if(!this.banked&&!source&&speed>=35&&this.charging?.isStriker(victim)){
   this.rebound(victim);this.banked=true;
   if(!victim.red&&this.boosts.bankRage)this.rage[0]=Math.min(rageFull,this.rage[0]+this.boosts.bankRage);
   return !victim.red&&!!this.boosts.bank;
  }
 }
 origin={x:0,y:0};
 recalled=false;
 // Keep the returning marble alive for scoring, but off the collision table.
 airborne:Piece=null;
 private grounded:Piece[]=[];
 private flightTicks=0;
 startRecall(b:Piece,pieces:Piece[]){
  if(this.recalled)return false;
  this.restore(b,pieces,true);
  if(!this.recalled)return false;
  this.airborne=b;
  this.grounded=pieces.filter(p=>p!==b);
  this.flightTicks=Math.ceil(touchdown/tick);
  return true;
 }
 onTable(pieces:Piece[]){return this.airborne?this.grounded:pieces}
 stepRecall(pieces:Piece[]){
  if(!this.airborne||--this.flightTicks>0)return;
  // A moving marble or prop may have taken the original spot during flight.
  this.restore(this.airborne,pieces,true);
  this.airborne=null;
  this.grounded=[];
 }
 arcs:{from:Piece,to:Piece}[]=[];
 shards:Piece[]=[];
 // Find a clear resting spot if another marble or a prop occupies the return point.
 restore(b:Piece,pieces:Piece[],recall:boolean){
  const center=recall?this.origin:b;
  for(let ring=0;ring<=70;ring++){
   const count=Math.max(1,ring*6);
   for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count,x=center.x+ring*20*Math.cos(a),y=center.y+ring*20*Math.sin(a);
    if(y< -442||y>480||Math.abs(x)>600+.036*(y+442))continue;
    if(pieces.some(p=>p!==b&&!p.fall&&(p.x-x)**2+(p.y-y)**2<4*R*R))continue;
    if(this.layout.some(p=>!p.fall&&p.kind!=='puddle'&&clearance(p,{x,y})<R))continue;
    Object.assign(b,{x,y,fall:0,vx:0,vy:0,rollX:0,rollY:0,spin:0});
    if(recall)this.recalled=true;
    return;
   }
  }
 }
 private push(striker:Piece,target:Piece,dx:number,dy:number,force:number){
  const guard=this.defenseFor(this.board);
  const resistance=target.red?(typeof guard==='number'?guard:guard(target)):this.blueDefense;
  const impulse=force*(1-resistance)/(target.red?this.redMass:this.blueMass);
  target.vx+=dx*impulse;target.vy+=dy*impulse;
  this.charging?.impact(target,striker,Math.max(150,impulse));
 }
 thunder(striker:Piece,victim:Piece,pieces:Piece[],speed:number){
  if(this.exploded||victim.red===striker.red||!this.charging?.isStriker(striker))return;
  this.exploded=true;
  const distance=(p:Piece)=>Math.hypot(p.x-victim.x,p.y-victim.y);
  const targets=pieces.filter(p=>!p.fall&&p!==victim&&p.red===victim.red&&distance(p)<=320)
   .sort((a,b)=>distance(a)-distance(b)).slice(0,2);
  for(const p of targets){
   const d=distance(p)||1;
   this.push(striker,p,(p.x-victim.x)/d,(p.y-victim.y)/d,Math.min(1250,speed*.65)*(1-d/800));
   this.arcs.push({from:victim,to:p});
  }
 }
 private splitSource:Piece|null=null;
 // Use the incoming speed, since a head-on collision may stop the striker.
 // Scatter across the contact normal, away from solid obstacle interiors.
 splitOnContact(b:Piece,x:number,y:number,incoming:number,obstacle:boolean){
  if(!this.splitSource||b!==this.splitSource||b.fall||incoming<=0)return false;
  this.splitSource=null;
  const normal=Math.atan2(y-b.y,x-b.x);
  this.shards=[-1,1].map(side=>{
   const angle=normal+side*((obstacle?100:60)+45*this.random())*Math.PI/180;
   return {red:b.red,x:b.x,y:b.y,fall:0,rollX:0,rollY:0,spin:0,
    vx:incoming*Math.cos(angle),vy:incoming*Math.sin(angle)};
  });
  return true;
 }
 // Echoes have no team slots, rescue rolls or turns. Each vanishes at first impact.
 stepSplit(striker:Piece,pieces:Piece[]){
  this.shards=this.shards.filter(s=>{
   advance(s,tick,this.wind,this.layout);
   const r=.6*R;
   if(s.fall||this.layout.some(p=>!p.fall&&p.kind!=='puddle'&&clearance(p,s)<r))return false;
   for(const p of pieces){
    if(p.fall||p===striker)continue;
    const dx=p.x-s.x,dy=p.y-s.y,d=Math.hypot(dx,dy);
    if(d>=R+r||!d)continue;
    const v=(dx*s.vx+dy*s.vy)/d;
    if(v<=0)continue;
    this.push(striker,p,dx/d,dy/d,v*.58/3);
    return false;
   }
   return !!(s.vx||s.vy);
  });
 }
 // Only the first direct contact releases a radial shock. Credit its drops to this shot.
 blast(striker:Piece,victim:Piece,pieces:Piece[]){
  if(this.exploded||!this.charging?.isStriker(striker))return;
  if(striker.red?!this.special||![11,14,15,20].includes(this.stage):!this.boosts.blast)return;
  this.exploded=true;
  this.shockwave(striker,victim,pieces,this.charging);
  return true;
 }
 shockwave(striker:Piece,victim:Piece,pieces:Piece[],charge?:ShotRage){
  const guard=this.defenseFor(pieces);
  const radius=striker.red?(this.stage===20?390:300):265;
  const strength=striker.red?(this.stage===20?2350:this.stage===15?1650:1750):1550;
  for(const b of pieces){
   if(b.red===striker.red||b.fall||b===victim)continue;
   const x=b.x-victim.x,y=b.y-victim.y,d=Math.hypot(x,y);
   if(d<1||d>=radius)continue;
   const resistance=striker.red?this.blueDefense:typeof guard==='number'?guard:guard(b);
   const force=(1-d/radius)*strength*(1-resistance)/(b.red?this.redMass:this.blueMass);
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
  const fuel=!this.side&&this.boosts.fuel?this.lastDrops*30:0;
  this.lastFuelGain=Math.min(fuel,Math.max(0,rageFull-this.rage[0]-gains[0]));
  gains[0]+=fuel;
  if(shot&&!this.side&&this.charging&&this.hitStreak>=2){
   this.lastStreakGain=Math.min(this.boosts.streakRage,Math.max(0,rageFull-this.rage[0]-gains[0]));
   gains[0]+=this.lastStreakGain;
  }
  if(this.stage===6)gains[1]=Math.round(gains[1]*1.5);
  if(this.rival)gains[1]=Math.round(gains[1]*this.rival.gain);
  if(this.stage===15&&this.side)gains[1]+=25*this.lastDrops;
  this.redLeft=pieces.filter(b=>b.red&&!b.fall).length;
  this.lastBlue=pieces.filter(b=>!b.red&&!b.fall).length===1;
  this.charging=null;this.splitSource=null;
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
    if(!this.highlights.length)this.highlights.push('决胜一击');
   }
   return;
  }
  this.phaseNotice='';this.awaken();
  if(!shot)return;
  if(this.side&&this.extraTurn){this.extraTurn=false;this.repeated=true;return}
  if(this.side&&this.stage===12){
   if(!this.second&&(this.special||this.lastDrops>=2)){
    this.reduced=this.special;this.second=true;this.repeated=true;return;
   }
   this.reduced=this.second=false;
  }
  if(this.lastDrops>=2&&!this.side&&this.boosts.again){this.repeated=true;return}
  this.side=1-this.side;
  if(this.side===this.first)this.round++;
 }
}

export function insetBall(b:Body){
 b.fall=0;
 b.y=Math.min(470,Math.max(-432,b.y));
 const halfW=590+.036*(b.y+442);
 b.x=Math.min(halfW,Math.max(-halfW,b.x));
 b.vx=b.vy=b.rollX=b.rollY=0;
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
  const normal=maxSpeed[Skill.Normal];
  const routes:{index:number,angle:number,d:number,cluster:boolean,target:number}[]=[];
  pieces.forEach((a,index)=>{
   if(!a.red||a.fall)return;
   for(const b of pieces){
    if(b.red||b.fall)continue;
    const cluster=pieces.some(c=>c!==b&&!c.red&&!c.fall&&Math.hypot(b.x-c.x,b.y-c.y)<210);
    routes.push({index,cluster,target:pieces.indexOf(b),angle:Math.atan2(b.y-a.y,b.x-a.x),d:Math.hypot(b.x-a.x,b.y-a.y)});
   }
  });
  routes.sort((a,b)=>a.d-b.d);
  // Keep long-range shots in consideration even on a crowded table.
  const options=routes.length>8?routes.slice(0,6).concat(routes.slice(-2)):routes;
  if(match.rival){
   // Include a route to each exposed ball even if all the shortest paths are crowded.
   for(const r of routes)if(!options.some(o=>o.target===r.target))options.push(r);
   for(const {index,target,angle,d,cluster} of options){
    const add=(skill:Skill,force:number,bonus=0,offset=0)=>{
     this.candidates.push({index,target,angle:angle+offset,skill,force:force*match.limit,bonus});
    };
    const bias=match.stage===16?Math.max(0,18-d*.06):0;
    add(Skill.Normal,normal,bias);
    add(Skill.Normal,Math.min(normal*.83,800+d*.8),bias);
    if(match.wind)add(Skill.Normal,normal*.96,0,Math.sign(match.wind)*Math.sin(angle)*Math.min(.3,d/3400));
    if(!match.redReady)continue;
    for(let id=1;id<=Skill.Split;id++){
     if(!match.available(1,id))continue;
     const special=id===match.signature;
     if(match.stage===17&&!pieces.some((b,i)=>b.red&&!b.fall&&i!==index))continue;
     const bonus=special?(match.stage===20?54:match.stage===12?44:25):
      cluster&&id===Skill.Thunder?18:id===Skill.Split&&cluster?12:id===Skill.Steel&&d<240?8:-5;
     if(match.stage===18){
      for(const offset of [-.44,.44,-.17,.17])add(id,2820,bonus,offset);
     }else{
      add(id,maxSpeed[id],bonus);
      if(id===Skill.Steel||special)add(id,Math.min(1660,1050+d*.48),bonus);
     }
    }
   }
   pieces.forEach((b,index)=>{
    if(b.red&&!b.fall&&margin(b)<120)this.candidates.push({index,angle:Math.atan2(-b.y,-b.x),force:620,skill:Skill.Normal,bonus:0});
   });
  }else for(const {index,angle,d,cluster} of options){
   this.candidates.push({index,angle,force:normal*(.83+.17*Math.random())*match.limit,skill:Skill.Normal,bonus:0});
   if(match.stage!==10&&match.available(1,Skill.Fire)){
    this.candidates.push({index,angle,force:maxSpeed[Skill.Fire],skill:Skill.Fire,bonus:d>530?16:-10});
   }
   if(match.available(1,Skill.Steel)){
    // A full-strength heavy shot can carry the striker over the edge.
    if(match.stage===10)this.candidates.push({index,angle,force:1160,skill:Skill.Steel,bonus:56});
    this.candidates.push({index,angle,force:maxSpeed[Skill.Steel],skill:Skill.Steel,bonus:match.stage===10?56:cluster?21:d<250?9:-12});
   }
  }
  if(match.stage===7||match.stage===18){
   // Aim just off-centre on nearby props. Reward only a simulated bank that reaches a blue marble.
   const banks=pieces.flatMap((a,index)=>a.red&&!a.fall?match.layout.filter(p=>!p.fall&&(match.stage===18?p.kind==='top'||p.kind==='melon':p.y>a.y)).map(p=>
    ({index,p,d:Math.hypot(p.x-a.x,p.y-a.y),angle:Math.atan2(p.y-a.y,p.x-a.x)})):[]);
   for(const {index,p,d,angle} of banks.sort((a,b)=>a.d-b.d).slice(0,6)){
    const radii=match.stage===18?[.62,.91,.98]:[.8];
    for(const radius of radii){
     const offset=Math.asin(Math.min(.999,(Math.min(p.w,p.h)+R)*radius/d));
     for(const sign of [-1,1])this.candidates.push({index,angle:angle+sign*offset,force:normal*match.limit,skill:Skill.Normal,bonus:0});
    }
   }
  }
  for(const {index,angle,d} of routes.slice(0,2)){
   for(const sign of [-1,1])this.candidates.push({index,angle:angle+sign*26/d,force:normal*.94*match.limit,skill:Skill.Normal,bonus:0});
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
  const sim=this.match.rival?this.match.trial(layout):null;
  if(sim){sim.use(shot.skill,striker,trial);sim.launchRed(striker,trial,shot)}
  let banked=false,hit=false,bankHit=false,incoming=0,saves=0;
  const contact:Parameters<typeof resolve>[3]=!sim&&this.match.stage!==7?quiet:(victim,source,v,x,y)=>{
   if(sim){
    if(shot.skill===Skill.Split&&(source===striker||victim===striker))sim.splitOnContact(striker,x,y,incoming,!source);
    sim.redContact(victim as Piece,source as Piece,v,trial);
    if(shot.skill===Skill.Thunder&&source===striker&&v>=35)sim.thunder(striker,victim as Piece,trial,v);
   }
   if(v<150)return;
   if(!source&&victim===striker&&!hit)banked=this.match.stage===7||this.match.stage===18;
   if((sim?source?.red:source===striker)&&victim.red===0){if(!hit)bankHit=banked;hit=true}
  };
  // Score relative to the same starting positions if wind moves the live table.
  const margins=trial.map(b=>b.fall?null:margin(b));
  const {wind,blueDefense,redMass,blueMass}=this.match;
  const redDefense=this.match.defenseFor(trial);
  const ghost=shot.skill===Skill.Ghost?striker:null;
  const heavy=shot.skill===Skill.Steel?striker:null,steelMass=this.match.steelMass(1);
  let steps=0;
  return (yieldFrame?:()=>boolean)=>{
   while(steps<600){
    slide(layout);
    sim?.stepRecall(trial);
    sim?.stepRed(striker);
    for(const b of trial)if(!b.fall&&b!==sim?.airborne){
     advance(b,tick,sim?sim.windFor(b):wind,layout,sim?sim.onTable(trial):trial);
     if(sim&&b.fall){
      if(b===striker&&shot.skill===Skill.Substitute&&!sim.recalled)sim.startRecall(b,trial);
      else if(sim.rescue(b.red,!trial.some(p=>p.red===b.red&&!p.fall))){
       saves+=b.red?-42:68;insetBall(b);
      }
     }
    }
    if(sim?.shards.length)sim.stepSplit(striker,trial);
    if(shot.skill===Skill.Split)incoming=Math.hypot(striker.vx,striker.vy);
    resolve(sim?sim.onTable(trial):trial,layout,heavy,contact,blueDefense,redDefense,steelMass,redMass,blueMass,ghost);
    if(ghost&&!ghost.fall&&!ghost.vx&&!ghost.vy)sim.restore(ghost,trial,false);
    steps++;
    if(!sim?.pending&&!sim?.shards.length&&!movingProps(layout)&&!trial.some(b=>!b.fall&&(b.vx||b.vy)))break;
    if(steps%16===0&&yieldFrame?.())return false;
   }
   let score=shot.bonus+Math.random()*6+(bankHit?38:0);
   trial.forEach((b,i)=>{
    const before=margins[i];if(before===null)return;
    if(b.fall)score+=b.red?-115:100;
    else score+=(before-margin(b))*(b.red?-.022:.05);
   });
   if(sim){
    let drops=0;
    trial.forEach((b,i)=>{
     if(margins[i]===null)return;
     if(b.fall){if(!b.red)drops++;return}
     const danger=(d:number)=>Math.max(0,145-d);
     score+=(danger(margin(b))-danger(margins[i]))*(b.red?-.23:.17);
    });
    score+=saves+Math.max(0,drops-1)*48;
    if(!hit&&shot.skill&&!drops)score-=65;
    if(!trial.some(b=>b.red&&!b.fall))score-=650;
    if(!trial.some(b=>!b.red&&!b.fall))score+=540;
   }
   if(score>this.bestScore){
    this.bestScore=score;
    this.best={...shot,angle:shot.angle+(Math.random()-.5)*this.match.accuracy};
   }
   return true;
  };
 }
}
