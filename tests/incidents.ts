import {wipeBeat,wipeDuration,loanFlight,contacts as loanContacts,releaseAt,Events,Incident,bump,deskKick,sweepProps,sweepFront,sweepDuration,loanSpot,sweatFactor} from '../assets/Incidents';
import {Match,Planner,maxSpeed} from '../assets/Match';
import {advance,prop,clearance,tick,speed} from '../assets/Dynamics';
function check(ok:boolean,msg:string){if(!ok)throw Error(msg)}
const balls=[0,0,1,1].map((red,i)=>({red,x:i*120-180,y:0,vx:0,vy:0,fall:0,spin:0,rollX:0,rollY:0}));
const props=[prop('books',0,-330)];
check(!loanSpot(balls,props),'tied teams');
balls[3].fall=1;
const spot=loanSpot(balls,props);
check(spot.ball===balls[3]&&clearance(props[0],spot.pos)>39,'safe loan');
for(const side of [0,1]){
 const team=balls.map((b,i)=>({...b,fall:+(i===side*2)}));
 const positions=new Set<string>();
 for(let i=0;i<100;i++){
  const {ball,pos}=loanSpot(team,props,()=>i/100);
  check(ball===team[side*2]&&pos.y*(side?-1:1)>0,'recipient half');
  check(clearance(props[0],pos)>51&&team.every(b=>b.fall||Math.hypot(b.x-pos.x,b.y-pos.y)>=90),'clear landing');
  positions.add(pos.x+','+pos.y);
 }
 check(positions.size>50,'varied loan positions');
}
const blocked=Array.from({length:33},(_,i)=>({...balls[0],x:i%11*100-500,y:-60-130*Math.floor(i/11)}));
check(loanSpot([...balls,...blocked],[],()=>0).pos.y>0,'fallback to other half');
check(!loanSpot([...balls,...blocked,...blocked.map(b=>({...b,y:-b.y}))],[]),'no safe spots');
for(let k=0;k<100;k++){
 const schedule=new Events();schedule.reset();
 const seen=new Set<number>();let prev=-2;
 for(let r=1;r<20;r++){
  const id=schedule.draw(r,balls,props);
  if(id===null)continue;
  check(!seen.has(id)&&r-prev>=3,'repeat or overlap');
  if(!seen.size)check(r>=2&&r<=4,'first round');
  seen.add(id);prev=r;
 }
 check(seen.size>=1&&seen.size<=3,'count');
 schedule.reset();
 for(let r=2;r<20;r++){
  const id=schedule.draw(r,balls.slice(1,3),[]);
  check(id!==Incident.Sweep&&id!==Incident.Loan,'ineligible event');
 }
}
const m=new Match();
m.beginWind();
const ball={...balls[0],vy:1800};
for(let i=0;i<1100;i++)advance(ball,tick,m.wind);
check((ball.x-balls[0].x)*m.wind>0,'wind direction');
const slow={...balls[0],vy:360};
for(let i=0;i<1100;i++)advance(slow,tick,m.wind);
check(!speed(slow),'wind ends at rest');
for(let i=0;i<4;i++){check(!!m.wind,'two full rounds');m.settle(balls)}
check(!m.wind,'wind ends');
m.beginSweat();
check(sweatFactor(0)>.34&&sweatFactor(.62)===1,'meter range');
m.settle(balls);
const planner=new Planner(balls,m);while(!planner.evaluate()){}
check(planner.best.force<=maxSpeed[planner.best.skill]*sweatFactor(planner.releaseDelay)+.001,'AI timed');
m.settle(balls);check(!m.sweating,'sweat expires');
bump(balls,props);check(speed(balls[1])>0&&props[0].vx!==0&&!speed(balls[3]),'bump live pieces');
m.settle(balls,false);check(m.side===0&&m.round===4,'environment keeps turn');
m.settle([],false);check(m.result==='draw','environment can finish');
for(const side of [-1,1]){
 const kick=deskKick(.04,side),rebound=deskKick(.13,side);
 check(kick*side<0&&rebound*side>0&&Math.abs(kick)>Math.abs(rebound),'desk rebounds against impact');
 check(deskKick(0,side)===0&&deskKick(.48,side)===0&&deskKick(1,side)===0,'desk returns to rest');
}
const row=[prop('books',-330,-140),prop('case',0,80),prop('eraser',430,0)];
const initial=row.map(p=>p.x);
const contacts=[0,0,0];
for(let frame=1;frame<=Math.ceil(sweepDuration/tick);frame++){
 const age=frame*tick;
 sweepProps(row,age,tick);
 row.forEach((p,i)=>{
  if(p.x!==initial[i]&&!contacts[i])contacts[i]=frame;
  if(sweepFront(age)<initial[i]-p.ex)check(p.x===initial[i],'wait for bristles');
  if(p.fall)check(p.x>600,'slide off edge before falling');
 });
}
check(contacts[0]>0&&contacts[0]<contacts[1]&&contacts[1]<contacts[2],'broom moves left to right');
check(row.every(p=>p.fall>=.34),'complete prop exit');
for(const red of [0,1]){
 check(loanFlight(releaseAt,red).travel===0,'release from hand');
 for(const [i,t] of loanContacts.entries()){
  const frame=loanFlight(t,red);
  check(frame.lift===0&&frame.travel===1&&frame.done===(i===2),'contact and settle');
  check(loanFlight((t+(i?loanContacts[i-1]:releaseAt))/2,red).lift>0,'airborne');
 }
}
check(wipeBeat(0).rise===0&&wipeBeat(wipeDuration).rise===0,'wipe exits cleanly');
for(const i of [0,1]){
 const t=.21+.39*i;
 check(wipeBeat(t+.01).beat===i&&wipeBeat(t+.01).stroke>.95&&wipeBeat(t+.195).stroke<-.99,'wipe pass');
}
// 好人缘: a friendly grade should raise how often the loan (同学送弹珠) event is picked.
function loanShare(friendly:number){
 let loans=0,drawn=0;
 for(let t=0;t<3000;t++){
  const ev=new Events();ev.reset();ev.friendly=friendly;
  for(let r=2;r<30;r++){
   const id=ev.draw(r,balls,props);
   if(id===null)continue;
   drawn++;
   if(id===Incident.Loan)loans++;
  }
 }
 return loans/Math.max(1,drawn);
}
check(loanShare(3)>loanShare(0)+.05,'friendly raises loan share');
console.log('Incidents passed');

import {chooseLender} from '../assets/Incidents';
for(let last=-1;last<4;last++){
 const n=last<0?4:3;
 const pool=new Set(Array.from({length:n},(_,i)=>chooseLender(4,last,()=>(i+.5)/n)));
 check(pool.size===n&&!pool.has(last)&&[...pool].every(i=>i>=0&&i<4),'rotate classmates');
}
