import {Camera,EffectAsset,Material,MeshRenderer,Node,utils,Vec4} from 'cc';

type P=[number,number,number];
const tau=Math.PI*2;
type Kind='ball'|'melon'|'cap'|'plane';

// uv.x selects the surface, uv.y carries a local feature (e.g. the fold of a wing).
function model(kind:Kind){
 const positions:number[]=[],normals:number[]=[],uvs:number[]=[],indices:number[]=[];
 function vertex(p:P,n:P,s:number,k=0){
  positions.push(...p);normals.push(...n);uvs.push(s,k);
 }
 function grid(cols:number,rows:number,sample:(u:number,v:number)=>void){
  const start=positions.length/3;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   sample(i/cols,j/rows);
   if(i&&j){
    const d=start+j*(cols+1)+i,b=d-cols-1;
    indices.push(b-1,b,d,b-1,d,d-1);
   }
  }
 }
 if(kind==='ball'||kind==='melon'){
  const melon=kind==='melon';
  grid(112,64,(u,v)=>{
   const a=u*tau,b=(v-.5)*Math.PI,c=Math.cos(b);
   const x=c*Math.cos(a),y=Math.sin(b),z=c*Math.sin(a);
   const seam=Math.min(Math.abs(x),Math.abs(y),Math.abs(Math.abs(x)-.76*z*z));
   const radius=melon?1+.012*Math.cos(11*a)*c*c-.035*y**12:1-.017*Math.exp(-1300*seam*seam);
   vertex([x*radius,y*radius*(melon?1.085:1),z*radius],[x,y,z],melon?1:0);
  });
  if(melon){
   // Bent stem, coiled tendril and a creased, serrated leaf.
   grid(12,22,(u,v)=>{
    const a=u*tau,x=Math.cos(a),z=Math.sin(a),r=.05-.024*v;
    vertex([r*x+.15*Math.sin(v*4),1+v*.37,r*z+.11*v],[x,0,z],2);
   });
   grid(8,40,(u,v)=>{
    const a=v*8.8-2.1,r=.12-.082*v,q=u*tau;
    const x=Math.cos(q)*Math.cos(a),y=Math.cos(q)*Math.sin(a),z=Math.sin(q);
    vertex([.225+r*Math.cos(a)+.015*x,1.30+r*Math.sin(a)+.015*y,.09+.015*z],[x,y,z],2);
   });
   grid(6,16,(u,v)=>{
    const f=2*u-1,l=Math.sin(Math.PI*v)*(.13+.023*Math.cos(v*8*Math.PI));
    vertex([.12-.56*v,1.23+.1*Math.sin(v*4)+l*f,.11+.13*v-.078*Math.abs(f)],[.15,.58*f,1],3,Math.abs(f));
   });
  }
 }else if(kind==='cap'){
  grid(168,1,(u,v)=>{
   const a=u*tau,x=Math.cos(a),y=Math.sin(a),r=.88*v;
   vertex([r*x,r*y,.2],[0,0,1],4);
  });
  grid(168,6,(u,v)=>{
   const a=u*tau,x=Math.cos(a),y=Math.sin(a),flute=Math.cos(a*21);
   const r=.88+.135*v+.052*flute*v;
   vertex([r*x,r*y,.2-.39*v],[x+y*Math.sin(21*a),y-x*Math.sin(21*a),.45],5,v);
  });
 }else{
  for(const side of [-1,1]){
   const tip:P=[1.18,0,0],fold:P=[-.64,.08*side,-.29],wing:P=[-1,.69*side,.08];
   const n:P=[.12,-.56*side,1];
   vertex(tip,n,6,0);vertex(fold,n,6,0);vertex(wing,n,6,1);
   vertex(tip,[0,side,.1],7);vertex(fold,[0,side,.1],7);vertex([-.44,0,-.67],[0,side,.1],7);
  }
  indices.push(0,1,2,3,4,5,6,7,8,9,10,11);
 }
 return utils.createMesh({positions,normals,uvs,indices});
}

// The models use their own depth buffer so the chapter reveal mask stays behind them.
export class ChapterProps {
 private root=new Node('Chapter props');
 private camera:Camera;
 private material=new Material();
 private params=new Vec4();
 private anchor=new Node('Contact');
 private spin=new Node('Rotation');
 private render:MeshRenderer;
 private shapes=new Map<Kind,ReturnType<typeof model>>();
 constructor(parent:Node,effect:EffectAsset,group:number){
  const layer=1<<10;
  this.root.parent=parent.scene;
  const eye=new Node('Prop camera');eye.parent=this.root;eye.setPosition(0,0,3000);
  const cam=this.camera=eye.addComponent(Camera);
  cam.projection=Camera.ProjectionType.ORTHO;cam.near=1;cam.far=4500;
  cam.priority=1073741901;cam.visibility=layer;cam.clearFlags=Camera.ClearFlag.DEPTH_ONLY;
  this.anchor.parent=this.root;this.spin.parent=this.anchor;this.spin.layer=layer;
  this.render=this.spin.addComponent(MeshRenderer);
  this.material.initialize({effectAsset:effect});
  this.render.setSharedMaterial(this.material,0);
  for(const kind of (group===3?['ball','melon']:group===1?['plane']:['cap']) as Kind[])this.shapes.set(kind,model(kind));
 }
 frame(height:number,opacity:number){
  this.camera.orthoHeight=height*.5;
  this.params.x=opacity;this.material.setProperty('params',this.params);
 }
 pose(kind:Kind,x:number,y:number,rx:number,ry:number,pitch:number,yaw:number,roll:number){
  const mesh=this.shapes.get(kind);
  if(this.render.mesh!==mesh)this.render.mesh=mesh;
  this.anchor.setPosition(x,y,0);this.anchor.setScale(rx,ry,rx);
  // Bank about the fuselage after aligning the parent to the screen-space tangent.
  if(kind==='plane'){
   this.anchor.setRotationFromEuler(0,0,roll);
   this.spin.setRotationFromEuler(pitch,0,0);
  }else this.spin.setRotationFromEuler(pitch,yaw,roll);
 }
 destroy(){
  this.root.destroy();this.material.destroy();
  this.shapes.forEach(mesh=>mesh.destroy());
 }
}
