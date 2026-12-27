import {opening,clearance,prop,R,obstacles,slide,resolve,tick,advance,movingProps} from '../assets/Dynamics';
import {schoolSupplies} from '../assets/Stationery';
import {Events,Incident} from '../assets/Incidents';
function assert(ok:boolean){if(!ok)throw Error('Shop check failed')}

const goods=['cap','soda','chips','milk','chocolate','biscuit','candy'];
let seed=79;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let fallbackCount=0;
for(let n=0;n<1002;n++){
 const {layout,teams}=opening([],n===0?()=>.99:n===1?()=>0:random,'shop');
 if(n>1&&layout[0].x===-245&&layout[0].y===0)fallbackCount++;
 assert(layout.length===9);
 assert(layout.filter(p=>p.kind==='cap').length===3);
 assert(goods.every(kind=>layout.some(p=>p.kind===kind)));
 assert(teams[0].length===teams[1].length);
 for(const p of layout){
  assert(goods.includes(p.kind));
  for(const q of layout)if(q!==p)assert(Math.abs(p.x-q.x)>=p.ex+q.ex+96||Math.abs(p.y-q.y)>=p.ey+q.ey+96);
  for(const b of teams.flat())assert(clearance(p,b)>=R+24);
 }
}
assert(fallbackCount<10);
for(const p of opening([],random,'shop').layout){
 const mesh=schoolSupplies((x,y,z)=>({x,y,z}),[p]);
 assert(mesh.positions.length>0&&mesh.positions.every(Number.isFinite));
 assert(mesh.indices.every(i=>i>=0&&i<mesh.positions.length/3));
}
const cap=prop('cap',0,0);
const ball=(x:number,vx:number)=>({x,y:0,vx,vy:0,spin:0,rollX:0,rollY:0,fall:0});
const shot=ball(-R-cap.r+.1,1400),target=ball(190,0);
obstacles(shot,()=>{},[cap]);
assert(cap.vx>shot.vx);
for(let i=0;i<30;i++){
 slide([cap]);
 for(const b of [shot,target])advance(b,tick);
 resolve([shot,target],[cap],null,()=>{});
}
assert(target.vx>0);
cap.x=680;slide([cap]);assert(cap.fall>0);
function impact(kind:Parameters<typeof prop>[0],offset=0){
 const item=prop(kind,0,0);
 const b={...ball(offset,0),y:item.h+R-.1,vy:-1000};
 obstacles(b,()=>{},[item]);
 const spin=item.omega;
 for(let i=0;i<1000&&movingProps([item]);i++)slide([item]);
 assert(!movingProps([item])&&item.y<0);
 return {spin,vy:b.vy,distance:-item.y};
}
const soda=impact('soda'),chips=impact('chips');
assert(soda.vy>300&&Math.abs(chips.vy)<soda.vy);
assert(impact('soda',38).spin!==0&&impact('chips',29).spin!==0);
assert(soda.distance<chips.distance);
assert(opening().layout.every(p=>!goods.includes(p.kind)));
for(const k of ['milk','chocolate','biscuit','candy'] as const)impact(k);
const events=new Events();
events.reset(true);
for(let round=1;round<40;round++){
 const event=events.draw(round,[],[]);
 assert(event===null||event===Incident.Bump||event===Incident.Sweat);
}
console.log('1000 shop layouts, meshes, impacts, drop and events passed. Random fallbacks:',fallbackCount);
