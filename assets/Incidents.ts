import {Body,Prop,R,clearance,crowded} from './Dynamics';

export const titles=['老师来了','谁撞桌子了','窗户没关','借你一颗','值日生来了','手心出汗了'];
export enum Incident { Teacher, Bump, Wind, Loan, Sweep, Sweat }
type Piece=Body & {red:number};

export function chooseLender(count:number,previous:number,random=Math.random){
 const skip=previous>=0&&previous<count&&count>1;
 const index=Math.floor(random()*(count-Number(skip)));
 return skip&&index>=previous?index+1:index;
}

export function loanSpot(balls:Piece[],props:Prop[],random:(()=>number)|null=Math.random,recipient?:number){
 const count=[0,0];
 for(const b of balls)if(!b.fall)count[b.red]++;
 if(recipient===undefined&&count[0]===count[1])return null;
 const side=recipient??+(count[0]>count[1]);
 const ball=balls.find(b=>b.red===side&&b.fall);
 if(!ball)return null;
 // Probe without rolling during event selection. Only use the far half if necessary.
 const home=side?-1:1;
 for(const sign of [home,-home]){
  const spots:{x:number,y:number}[]=[];
  for(let depth=60;depth<=340;depth+=35)for(let x=-490;x<=490;x+=35){
   const y=sign*depth,pos={x,y};
   if(y>306&&Math.abs(x)<130)continue;
   if(balls.some(b=>!b.fall&&(Math.hypot(b.x-x,b.y-y)<2*R+12||crowded(b,pos))))continue;
   if(props.some(p=>!p.fall&&(clearance(p,pos)<=R+12||
    (p.kind==='books'&&clearance(p,{x,y:y+42})<=R+14))))continue;
   if(!random)return {ball,pos};
   spots.push(pos);
  }
  if(spots.length)return {ball,pos:spots[Math.floor(random()*spots.length)]};
 }
 return null;
}

export class Events {
 friendly=0;
 private remaining:Incident[]=[];
 private budget=0;
 private due=0;
 private cleaning=false;
 private regularBump=false;
 private support=0;
 private blueSupport=false;
 private fang=false;
 // Count confirmed losses, even when a previously returned ball falls again.
 teammate(balls:Piece[],props:Prop[],losses=0){
  if(!(this.support||this.blueSupport)||!balls.some(b=>b.red&&!b.fall)||!balls.some(b=>!b.red&&!b.fall))return null;
  if(this.blueSupport){
   const blue=loanSpot(balls,props,Math.random,0);
   if(blue){this.blueSupport=false;return blue}
  }
  if(!this.support||losses<2*(3-this.support))return null;
  const spot=loanSpot(balls,props,Math.random,1);
  if(spot)this.support--;
  return spot;
 }
 reset(outside=false,stage=0,blueSupport=false){
  this.blueSupport=blueSupport;
  this.fang=stage===17;this.support=this.fang?2:0;this.cleaning=stage===4;this.regularBump=stage===8;
  this.remaining=outside?[Incident.Bump,Incident.Loan,Incident.Sweat]:[0,1,2,3,4,5];
  this.budget=1+Math.floor(Math.random()*3);
  if(stage===3)this.remaining=this.remaining.filter(id=>id!==Incident.Teacher);
  this.due=this.cleaning||this.regularBump?2:2+Math.floor(Math.random()*3);
 }
 draw(round:number,balls:Piece[],props:Prop[]){
  if(round<this.due)return null;
  if(this.regularBump){this.due=round+2;return Incident.Bump}
  if(this.cleaning){
   // Alternate cleanup and table bumps until the last piece of stationery is gone.
   if(round>8)return null;
   this.due=round+1;
   if(round%2===0&&props.some(p=>!p.fall))return Incident.Sweep;
   if(round%2===1)return Incident.Bump;
   return null;
  }
  if(!this.budget)return null;
  const options=this.remaining.filter(id=>{
   if(id===Incident.Loan){
    const spot=loanSpot(balls,props,null);
    return !!spot&&(!this.fang||!spot.ball.red);
   }
   if(id===Incident.Sweep)return props.some(p=>!p.fall);
   return true;
  });
  if(!options.length)return null;
  // 好人缘: weight the loan event more heavily, once per level.
  const pool=[...options];
  const loan=options.indexOf(Incident.Loan);
  if(loan>=0)for(let i=0;i<this.friendly;i++)pool.push(Incident.Loan);
  const id=pool[Math.floor(Math.random()*pool.length)];
  this.remaining.splice(this.remaining.indexOf(id),1);
  this.budget--;this.due=round+3+Math.floor(Math.random()*2);
  return id;
 }
}

export function bump(balls:Piece[],props:Prop[]){
 const direction=Math.random()*Math.PI*2;
 for(const b of [...balls,...props]){
  if(b.fall||("mass" in b&&!Number.isFinite(b.mass)))continue;
  const angle=direction+(Math.random()-.5)*2.5,v=220+Math.random()*240;
  b.vx=v*Math.cos(angle);b.vy=v*Math.sin(angle);
 }
 for(const p of props)if(!p.fall&&Number.isFinite(p.mass))p.omega=(Math.random()-.5)*4;
 return Math.cos(direction)>0?-1:1;
}

export function sweatFactor(seconds:number){
 return .675-.325*Math.cos(seconds*2*Math.PI/1.24);
}


// Displacement in table units. Start and finish at rest, with two rebounds.
export function deskKick(age:number,side:number){
 if(age<0||age>=.48)return 0;
 return -side*30*Math.sin(age*34)*Math.exp(-7.4*age)*(1-age/.48);
}

// The bristles and the cleanup simulation share the same leading edge.
export const sweepDuration=1.5;
export function sweepFront(age:number){
 const t=Math.min(1,Math.max(0,age/1.37));
 return -1080+2920*(t*.64+.36*t*t);
}
export function sweepBatch(props:Prop[],partial:boolean){
 const rest=props.filter(p=>!p.fall).sort((a,b)=>a.x-b.x);
 return partial?rest.slice(0,Math.ceil(rest.length/2)):rest;
}
export function sweepProps(props:Prop[],age:number,dt:number){
 const edge=sweepFront(age);
 for(const p of props){
  if(p.fall>=.34)continue;
  if(!p.vx){
   const contact=p.x-p.ex;
   if(contact>edge)continue;
   p.vx=2220;
   p.omega=p.kind==='tape'?10:p.y<0?2.7:-2.7;
   p.x+=Math.min(p.vx*dt,edge-contact);
  }else p.x+=p.vx*dt;
  p.angle+=p.omega*dt;
  if(p.x>600+.036*(p.y+442))p.fall+=dt;
 }
}

// Seconds since the cut-in closed. Each contact starts a smaller rebound.
export const releaseAt=.44, contacts=[1.09,1.33,1.47];
export function loanFlight(age:number,red:number){
 const [first,second,end]=contacts;
 const phase=age<first?0:age<second?1:2;
 const start=phase?contacts[phase-1]:releaseAt;
 const u=Math.min(1,Math.max(0,(age-start)/(contacts[phase]-start)));
 const peak=phase===0?(red?148:320):phase===1?52:14;
 return {travel:phase?1:u,lift:4*peak*u*(1-u),done:age>=end};
}

export const wipeDuration=1.14;
export function wipeBeat(t:number){
 const rise=Math.max(0,Math.min(1,t/.16,(wipeDuration-t)/.16));
 const cycles=Math.max(0,Math.min(2,(t-.21)/.39));
 const beat=Math.min(1,Math.floor(cycles)),phase=cycles-beat;
 return {rise,beat,phase,stroke:rise*Math.cos(cycles*2*Math.PI)};
}
