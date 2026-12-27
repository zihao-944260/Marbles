import {advance,clearance,movingProps,obstacles,opening,prop,R,resolve,slide,tick} from '../assets/Dynamics';
import {schoolSupplies} from '../assets/Stationery';
import {bump} from '../assets/Incidents';
function check(ok:boolean,label:string){if(!ok)throw Error(label)}
let seed=513;
const rng=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
const ball=(x:number,y:number,vx:number,vy=0)=>({x,y,vx,vy,spin:0,rollX:0,rollY:0,fall:0});
for(const venue of ['court','yard'] as const){
 let fallbacks=0;
 for(let n=0;n<1002;n++){
  const {layout,teams}=opening([],n===0?()=>0:n===1?()=>.9999:rng,venue);
  const kinds=venue==='court'?['puddle','puddle','baton','cone','cone','tennis','tennis']:['top','melon','cup','fan','melon','cup'];
  check(kinds.join()===layout.map(p=>p.kind).join(),'inventory');
  if(n>1&&layout[1].angle===0)fallbacks++;
  for(const p of layout){
   for(const b of teams.flat())check(clearance(p,b)>=R+24,venue+' ball clearance '+p.kind);
   for(const q of layout)if(q!==p)check(Math.abs(p.x-q.x)>=p.ex+q.ex+96||Math.abs(p.y-q.y)>=p.ey+q.ey+96,venue+' '+p.kind+' '+q.kind);
   if(n===0){
    const mesh=schoolSupplies((x,y,z)=>({x,y,z}),[p]);
    check(mesh.positions.every(Number.isFinite)&&mesh.indices.length>0,'geometry');
   }
  }
  if(n<25){
   bump([],layout);
   for(let k=0;k<1200&&movingProps(layout);k++){slide(layout);resolve([],layout,null,()=>{})}
   check(!movingProps(layout),'settling');
   for(const p of layout)if(!Number.isFinite(p.mass))check(!p.vx&&!p.vy&&!p.omega&&!p.fall,'fixed');
  }
 }
 console.log(venue,'random fallbacks',fallbacks);
 check(fallbacks<20,'diversity');
}
const wet=ball(-50,0,600),dry={...wet},water=prop('puddle',0,0);
for(let i=0;i<48;i++){
 advance(wet,tick,0,[water]);advance(dry,tick);
 check(!obstacles(wet,()=>{},[water]),'water is traversable');
}
check(wet.x>dry.x&&wet.vx>dry.vx,'water slides');
const a=ball(-99,0,900),b=ball(99,0,-900),top=prop('top',0,0);
for(const body of [a,b])obstacles(body,()=>{},[top]);
check(a.vy<0&&b.vy>0&&a.vx<0&&b.vx>0&&!movingProps([top]),'spinning top');
