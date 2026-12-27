// Object-space models in units of one marble radius. The integer part of U
// selects the material region. Its fractional part is distance along a strand.
type Point=[number,number,number];
const {sin,cos,PI}=Math,tau=PI*2;
export const modelSkins=['green','rainbow','lava','dragon'];
export function modelGeometry(id:string){
 const positions:number[]=[],normals:number[]=[],indices:number[]=[],uvs:number[]=[];
 function grid(m:number,n:number,part:number,point:(u:number,v:number)=>Point){
  const base=positions.length/3;
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   const k=base+j*(m+1)+i;
   // Smooth parametric normals for the deformed mesh and its light envelope.
   const u=i/m,v=j/n,h=.0001;
   const a=point(u+h,v),b=point(u-h,v),c=point(u,v+h),d=point(u,v-h);
   const x=a[0]-b[0],y=a[1]-b[1],z=a[2]-b[2];
   const dx=c[0]-d[0],dy=c[1]-d[1],dz=c[2]-d[2];
   const nx=y*dz-z*dy,ny=z*dx-x*dz,nz=x*dy-y*dx;
   const len=Math.hypot(nx,ny,nz);
   const pos=point(u,v);
   if(id==='lava'&&(part===1||part===2)){
    // The halo needs the radial direction, independent of sharp bends.
    const far=point(u,v+.5),radial=pos.map((x,i)=>x-far[i]);
    const radius=Math.hypot(...radial);
    normals.push(...radial.map(x=>x/radius));
   }else if(len<1e-14)normals.push(0,1,0);
   else normals.push(nx/len,ny/len,nz/len);
   positions.push(...pos);uvs.push(part+.999*u,v);
   if(i<m&&j<n)indices.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1);
  }
 }
 function pearl(c:Point,r:number,part:number,m=10){
  grid(m,m/2,part,(u,v)=>{
   const a=u*tau,b=(v-.5)*PI;
   return [c[0]+r*cos(a)*cos(b),c[1]+r*sin(b),c[2]+r*sin(a)*cos(b)];
  });
 }
 if(id==='green'){
  // A bowl of water closed by a rippling surface, with a crest curling
  // back on itself. The vertex shader moves the seam as a single edge.
  grid(48,12,0,(u,v)=>[.76*cos(u*tau)*cos(v*PI/2),-.76*sin(v*PI/2),.76*sin(u*tau)*cos(v*PI/2)]);
  grid(48,14,1,(u,v)=>[.76*v*cos(u*tau),0,.76*v*sin(u*tau)]);
  grid(32,18,2,(u,v)=>{
   const z=(v-.5)*1.02,s=sin(PI*v),a=u*4.27;
   const radius=(.34-.205*u)*s;
   return [.06+radius*cos(a)-.16*z,.23*s-.10+radius*sin(a-.86),z];
  });
  for(let j=0;j<16;j++){
   const a=2.4*j;
   pearl([.47*cos(a),.08+.34*(.5+.5*sin(4.2*j)),.43*sin(a)],.015+.025*(j%4)/3,3,6);
  }
 }else if(id==='rainbow'){
  // Three separate pleated, curved auroral curtains.
  for(let j=0;j<3;j++)grid(56,10,j,(u,v)=>{
   const x=(u-.5)*1.29,z=(j-1)*.245+.115*sin(8*u+j*2.1);
   const y=(.64*v-.28+.147*sin(9*u+j*2.1))*(.24+.76*sin(PI*u))+.135*(j-1);
   return [x,y,z];
  });
 }else if(id==='lava'){
  pearl([0,0,0],.147,0,24);
  // Tubular lightning with a fork joined halfway down each radial path.
  for(let j=0;j<8;j++){
   const a=j*2.4,y=1-(j+.5)/4,r=Math.sqrt(1-y*y);
   const axis:Point=[r*cos(a),y,r*sin(a)];
   const tangent:Point=[-sin(a),0,cos(a)],side:Point=[-y*cos(a),r,-y*sin(a)];
   function tube(fork:boolean){
    grid(fork?8:16,6,fork?2:1,(u,v)=>{
     const k=fork?8+u*8:u*16,t=k/16;
     const radius=(fork ? .012:.022)*(1-.66*u);
     const w=.039*sin(k*7.91+j)*sin(PI*t)+radius*cos(tau*v)+(fork ? .21*u:0);
     const h=.043*cos(k*9.4+j*3)*sin(PI*t)+radius*sin(tau*v);
     return axis.map((d,i)=>d*(.09+.69*t)+w*tangent[i]+h*side[i]) as Point;
    });
   }
   tube(false);tube(true);
   pearl(axis.map(v=>v*.78) as Point,.031,3,8);
  }
 }else if(id==='dragon'){
  pearl([0,0,0],.318,0,36);
  // Three braided loops in different orbital planes surround the eclipse.
  for(let j=0;j<3;j++)grid(80,8,j+1,(u,v)=>{
   const a=u*tau,b=v*tau,theta=.4+j*1.02;
   const radius=.443+.066*j+.055*sin(3*a+j)+(.022+.013*sin(5*a+j))*cos(b);
   const x=radius*cos(a),y=radius*sin(a),z=.031*sin(b)+.065*cos(2*a+j);
   return [x,y*cos(theta)-z*sin(theta),y*sin(theta)+z*cos(theta)];
  });
  for(let j=0;j<18;j++)pearl([.67*cos(j*2.4),.53*sin(j*2.4),.33*sin(j*5)],.012+.009*(j%3),4,6);
 }else throw Error('No glass model for '+id);
 return {positions,normals,indices,uvs};
}
