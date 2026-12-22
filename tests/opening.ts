import {opening,clearance,Prop,R} from '../assets/Dynamics';
let seed=1923,previous:Prop[]=[];
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function screen(p:{x:number,y:number}){
 const k=1310/(1500-.8*p.y-.6*R);
 return {x:p.x*k,y:(.6*p.y-.8*R)*k,r:R*k};
}
const totals=new Set<number>();
for(let i=0;i<2002;i++){
 const {layout,teams}=opening(previous,i===2000?()=>0:i===2001?()=>.99999:random);
 previous=layout;
 const n=teams[0].length;
 if(n!==teams[1].length||n<3||n>6)throw Error('team count');
 totals.add(n);
 for(const [side,team] of teams.entries())for(const b of team){
  if(Math.abs(b.x)>520||Math.abs(b.y)>366||(b.y<0)!==!!side)throw Error('half');
  if(team.some(p=>p!==b&&Math.hypot(p.x-b.x,p.y-b.y)<96))throw Error('spacing');
  const a=screen(b);
  for(const other of team)if(other!==b){
   const c=screen(other);
   if(Math.hypot(a.x-c.x,a.y-c.y)<a.r+c.r+5)throw Error('projected overlap');
  }
  if(layout.some(p=>clearance(p,b)<R+24||p.kind==='books'&&clearance(p,{x:b.x,y:b.y+42})<R+14))throw Error('prop');
 }
}
if(totals.size!==4)throw Error('missing team sizes');
console.log('2002 balanced openings passed');
