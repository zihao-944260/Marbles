// One indexed mesh per obstacle, including the small details. Courtyard.effect
// shades the surface IDs (uv.y) using local coordinates and desk-space normals.
type Point=[number,number,number];
type Add=(p:Point,n:Point,part:number)=>number;
const tau=Math.PI*2;
export const yardKinds={top:0,melon:1,cup:2,fan:3};
export function yardModel(kind:keyof typeof yardKinds,add:Add,indices:number[],whole=false){
 function strip(a:number,b:number,count:number){
  for(let i=0;i<count;i++){
   const j=(i+1)%count;
   indices.push(a+i,a+j,b+i,b+i,a+j,b+j);
  }
 }
 // Each profile entry is radius, height and the finish of the following band.
 function turn(profile:number[][],steps=48){
  for(let k=1;k<profile.length;k++){
   const [r,h,part]=profile[k-1],[r2,h2]=profile[k];
   const len=Math.hypot(h2-h,r2-r),nr=(h2-h)/len,nz=(r-r2)/len;
   let first=0;
   for(const [radius,z] of [profile[k-1],profile[k]]){
    for(let i=0;i<steps;i++){
     const a=i*tau/steps,x=Math.cos(a),y=Math.sin(a);
     const idx=add([radius*x,radius*y,z],[nr*x,nr*y,nz],part);
     if(i===0&&radius===r&&z===h)first=idx;
    }
   }
   strip(first,first+steps,steps);
  }
 }
 // Sweep a circular section along a curved rib, binding or mug handle.
 function cord(path:Point[],radius:number,part:number,vertical=false,sides=8){
  let previous=0;
  path.forEach(([x,y,z],i)=>{
   const a=path[Math.max(i-1,0)],b=path[Math.min(i+1,path.length-1)];
   const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);
   const u=dx/len,v=dy/len,w=dz/len;
   const l=vertical?Math.hypot(u,w):Math.hypot(u,v);
   const [f,g,h]=vertical?[-w/l,0,u/l]:[-v/l,u/l,0];
   let start=0;
   for(let j=0;j<sides;j++){
    const t=j*tau/sides,c=Math.cos(t),s=Math.sin(t);
    const nx=c*f+s*(v*h-w*g),ny=c*g+s*(w*f-u*h),nz=c*h+s*(u*g-v*f);
    const idx=add([x+nx*radius,y+ny*radius,z+nz*radius],[nx,ny,nz],part);
    if(!j)start=idx;
   }
   if(i)strip(previous,start,sides);
   previous=start;
  });
 }
 if(kind==='top'){
  // A hardwood whip top. The two narrow grooves are cut into the barrel.
  turn([[0,.4,1],[4,3,1],[6,10,1],[6,17,1],[10,19,0],[13,23,0],[31,40,0],
   [49,61,0],[58,72,0],[61,78,0],[61,81,2],[59.4,83,2],[61,85,0],[61,94,2],
   [59,96,2],[61,98,0],[60,104,0],[57,108,0],[52,110,3],[44,111,3],[42,110,2],
   [40,111,3],[26,112,3],[23,113,2],[21,115,0],[17,119,0],[15,120,3],[7,120,1],
   [6,122,1],[0,123,1]],56);
  return;
 }
 if(kind==='melon'){
  // The whole fruit rolls about its centre. Both shapes use the same radius.
  if(whole){
   const steps=56;
   let previous=0;
   for(let j=0;j<=32;j++){
    const lat=(j/32-.5)*Math.PI,r=Math.cos(lat),z=Math.sin(lat);
    let start=0;
    for(let i=0;i<steps;i++){
     const a=i*tau/steps,x=r*Math.cos(a),y=r*Math.sin(a);
     const radius=71.48+.52*Math.sin(9*a)*r*r;
     const idx=add([x*radius,y*radius,72+z*71-3*Math.max(0,z)**40],[x,y,z],5);
     if(!i)start=idx;
    }
    if(j)strip(previous,start,steps);
    previous=start;
   }
   cord([[0,0,139],[1,0,143],[5,1,145],[10,3,144],[13,5,142]],2.45,6);
  }else{
   // A slightly oblique knife cut, with a rolled skin edge. Use the same
   // UV projection across the pith and flesh so the seed chambers line up.
   const steps=64;
   let previous=-1;
   for(const [r,z,slope,part] of [[0,1,0,0],[22,1,1.22,0],[36,7,1.02,0],
      [49,16,.77,0],[60,28,.56,0],[67,41,.34,0],[71,55,.14,0],
      [72,65,0,0],[71.5,66,0,1],[70,66.6,0,1],[66,67,0,2],[55,67,0,2],
      [38,67,0,2],[18,67,0,2],[0,67,0,2]]){
    let start=0;
    for(let i=0;i<steps;i++){
     const a=i*tau/steps,x=Math.cos(a),y=Math.sin(a);
     const cut=.065*x*r+.044*y*r+.35*Math.sin(5*a)*r/72;
     const skin=part===0,off=skin?0:-.065,side=skin?0:-.044;
     const nx=skin?x*Math.cos(slope):off,ny=skin?y*Math.cos(slope):side,nz=skin?-Math.sin(slope):1;
     const len=Math.hypot(nx,ny,nz);
     const idx=add([r*x,r*y,z+cut*Math.max(0,(z-26)/41)],[nx/len,ny/len,nz/len],part);
     if(!i)start=idx;
    }
    if(previous>=0)strip(previous,start,steps);
    previous=start;
   }
  }
  return;
 }
 if(kind==='cup'){
  // Straight-sided tin mug, rolled lip, inset foot, recessed bowl and tea.
  turn([[0,1,1],[41,1,1],[44,2,1],[46,4,0],[46,7,0],[45,9,0],[46,15,0],
   [46.5,78,0],[47,81,1],[49,81.5,1],[50,83,1],[49.6,85,1],[48,86,1],
   [46,86,1],[44.7,84.5,1],[44,82,2],[43,60,2],[42,48,2],[0,48,2]],64);
  turn([[43.5,61,3],[41,60,3],[34,60,3],[17,60,3],[0,60,3]],64);
  // Two rounded corners and a long grip, with flattened attachment tabs.
  cord([[43,0,69],[52,0,69],[61,0,69],[66,0,67],[70,0,63],[71,0,58],
   [70,0,35],[68,0,29],[64,0,24],[58,0,21],[44,0,18]],4.9,4,true,12);
  return;
 }
 // Palm-leaf fan. The ribs spread from the binding and curve with the
 // shallow corrugations of the leaf. The stitched rim follows the scallops.
 function leaf(t:number,f:number):Point{
  const x=Math.sin(t)*63*(1-.065*Math.cos(t));
  const y=-19-65*Math.cos(t)+2.8*Math.cos(t*2);
  const fold=.9*Math.sin(t*21)+.5*Math.cos(t*35);
  return [x*f,37+(y-37)*f,9+3.8*f*f+fold*f+2.2*Math.sin(t*2)*f];
 }
 let last=0;
 for(let i=0;i<=6;i++){
  let start=0;
  for(let j=0;j<112;j++){
   const t=j*tau/112,f=i/6;
   const h=.18*f*Math.cos(t*21),z=Math.sqrt(1-h*h);
   const idx=add(leaf(t,f),[h*Math.cos(t),h*Math.sin(t),z],0);
   if(!j)start=idx;
  }
  if(i)strip(last,start,112);
  last=start;
 }
 cord(Array.from({length:113},(_,i)=>leaf(tau*i/112,1)),1.9,1);
 for(let j=-8;j<=8;j++){
  const path:Point[]=[];
  for(let i=0;i<=6;i++){
   const f=i/6,q=leaf(j*.315*(.8+.2*f),f);
   q[2]+=.62;path.push(q);
  }
  cord(path,j===0?1.6:.93,2,false,5);
 }
 cord([[0,27,8],[0,58,7],[0,78,6]],5.6,3,false,12);
 for(let i=0;i<5;i++)cord([[-7,31+3*i,12],[0,31+3*i,15],[7,31+3*i,12]],1.9,4);
 cord([[-4,77,6],[-4,80,6],[0,81,6],[5,80,6],[4,76,6]],1.8,4);
}
