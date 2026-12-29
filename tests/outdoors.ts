import {advance,clearance,inPuddle,movingProps,obstacles,opening,prop,R,resolve,slide,tick} from '../assets/Dynamics';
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
// The court shader uses local unit normals and one material ID per mesh.
// The solid mesh must match its collision bounds even after recentring for roll.
for(const [id,kind] of (['puddle','tennis','cone','baton'] as const).entries()){
 const p=prop(kind,0,0);
 const mesh=schoolSupplies((x,y,z)=>({x,y,z}),[p]);
 const {positions,normals,indices,uvs}=mesh;
 check(indices.every(i=>i>=0&&i<positions.length/3),kind+' triangle bounds');
 check(uvs.length*3===positions.length*2&&normals.length===positions.length,kind+' attributes');
 for(let i=0;i<positions.length/3;i++){
  check(uvs[2*i]===id,kind+' material');
  check(Math.abs(Math.hypot(normals[3*i],normals[3*i+1],normals[3*i+2])-1)<1e-6,kind+' normal');
 }
 if(kind==='puddle'){
  check(positions.every((z,i)=>i%3!==2||z>0&&z<1.2),'water below contact shadows');
  continue;
 }
 const bounds=[0,1].map(axis=>Math.max(...positions.filter((_,i)=>i%3===axis)));
 check(Math.abs(bounds[0]-p.w)<1e-6&&Math.abs(bounds[1]-p.h)<1e-6,kind+' footprint');
 const shadow=schoolSupplies((x,y,z)=>({x,y,z}),[p],true);
 check(shadow.indices.length===6&&shadow.uvs[0]===id,kind+' soft shadow');
}
const rotated=prop('puddle',83,129,.57);
const probe=(r:number)=>({x:rotated.x+rotated.c*r,y:rotated.y+rotated.s*r});
check(inPuddle([rotated],probe(114))&&!inPuddle([rotated],probe(116)),'rotated water edge');
check(!inPuddle([prop('cone',0,0)],{x:0,y:0}),'solid props stay dry');
const wet=ball(-50,0,600),dry={...wet},water=prop('puddle',0,0);
for(let i=0;i<48;i++){
 advance(wet,tick,0,[water]);advance(dry,tick);
 check(!obstacles(wet,()=>{},[water]),'water is traversable');
}
check(wet.x>dry.x&&wet.vx>dry.vx,'water slides');
const a=ball(-99,0,900),b=ball(99,0,-900),top=prop('top',0,0);
for(const body of [a,b])obstacles(body,()=>{},[top]);
check(a.vy<0&&b.vy>0&&a.vx<0&&b.vx>0&&!movingProps([top]),'spinning top');

// Independently verify the yard material IDs, surface normals and silhouette
// extents. Only the loop handle projects beyond the cup's collision cylinder.
for(const [id,kind] of (['top','melon','cup','fan'] as const).entries()){
 const p=prop(kind,0,0);
 const mesh=schoolSupplies((x,y,z)=>({x,y,z}),[p]);
 const {positions,normals,indices,uvs}=mesh;
 const parts=new Set<number>();
 let w=0,h=0,handle=0;
 check(indices.every(i=>Number.isInteger(i)&&i>=0&&i<positions.length/3),kind+' triangle index');
 check(positions.length===normals.length&&uvs.length*3===positions.length*2,kind+' attribute count');
 for(let i=0;i<positions.length/3;i++){
  const part=uvs[2*i+1],x=positions[3*i],y=positions[3*i+1],z=positions[3*i+2];
  check(uvs[2*i]===id&&Number.isInteger(part),kind+' material ID');
  check(Math.abs(Math.hypot(normals[3*i],normals[3*i+1],normals[3*i+2])-1)<1e-6,kind+' normal');
  check(z>0&&Number.isFinite(z),kind+' height');
  parts.add(part);
  if(kind==='cup'&&part===4){handle=Math.max(handle,x);continue}
  if(kind==='cup'&&part===3)check(z<65&&normals[3*i+2]>.8,'tea is recessed and faces up');
  w=Math.max(w,Math.abs(x));h=Math.max(h,Math.abs(y));
 }
 const required={top:[0,1,2,3],melon:[0,1,2],cup:[0,1,2,3,4],fan:[0,1,2,3,4]}[kind];
 check(required.every(id=>parts.has(id)),kind+' missing finish');
 check(Math.abs(w-p.w)<1&&Math.abs(h-p.h)<1,kind+' footprint');
 if(kind==='cup')check(handle>p.w+15,'open handle');
 const shadow=schoolSupplies((x,y,z)=>({x,y,z}),[p],true);
 check(shadow.indices.length===6&&shadow.uvs[0]===id,kind+' shadow');
}

// The whole melon spins about the centre of its rind. The short stalk is
// decorative and must not increase the footprint used by the planner.
const fruit=prop('melon',0,0);
fruit.tint=1;
const whole=schoolSupplies((x,y,z)=>({x,y,z}),[fruit]);
const skin=new Set<number>();
for(let i=0;i<whole.positions.length;i+=3){
 const x=whole.positions[i],y=whole.positions[i+1],z=whole.positions[i+2],part=whole.uvs[i/3*2+1];
 skin.add(part);
 check(Math.abs(Math.hypot(...whole.normals.slice(i,i+3))-1)<1e-6,'whole melon normal');
 if(part===5)check(Math.abs(Math.hypot(x,y,z-fruit.r)-fruit.r)<5,'rolling centre');
 else check(part===6&&z>130,'stalk');
}
check(skin.size===2&&skin.has(5)&&skin.has(6)&&fruit.r===72,'whole melon finishes');
