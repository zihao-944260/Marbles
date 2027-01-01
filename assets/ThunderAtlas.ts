import {Camera,Color,EffectAsset,Material,Mesh,MeshRenderer,Node,RenderTexture,utils,Vec3,Vec4} from 'cc';
import {Voltage,discharge} from './Thunder';

// The case and cover are mutually exclusive with the match. Reuse the full
// target there, or one cell per blue ball in a match (six plus one bonus).
const size=384,capacity=5200,layer=1<<11;
const {sqrt,sin,cos}=Math;
export class ThunderAtlas{
 readonly texture=new RenderTexture();
 private readonly root=new Node('Thunder atlas');
 private readonly mat=new Material();
 private readonly camera:Camera;
 private mesh:Mesh;
 private positions=new Float32Array(12*capacity);
 private normals=new Float32Array(12*capacity);
 private uvs=new Float32Array(8*capacity);
 private tangents=new Float32Array(16*capacity);
 private colors=new Float32Array(16*capacity);
 private indices=new Uint16Array(6*capacity);
 private count=0;
 private cell=new Vec4();
 constructor(effect:EffectAsset,private lens:Camera){
  this.root.parent=lens.node.scene;
  this.texture.reset({width:size,height:size});
  const eye=new Node('Discharge camera');eye.parent=this.root;eye.setPosition(0,0,5);
  const cam=this.camera=eye.addComponent(Camera);
  cam.projection=Camera.ProjectionType.ORTHO;cam.orthoHeight=2;cam.near=.01;cam.far=10;
  cam.visibility=layer;cam.priority=-10;
  cam.clearColor=new Color(0,0,0,0);cam.clearFlags=Camera.ClearFlag.SOLID_COLOR;
  cam.targetTexture=this.texture;
  this.mat.initialize({effectAsset:effect,technique:6});
  for(let i=0;i<capacity;i++){
   const v=4*i;
   this.indices.set([v,v+1,v+2,v,v+2,v+3],6*i);
  }
  this.mesh=utils.MeshUtils.createDynamicMesh(0,this.geometry(1),undefined,{
    maxSubMeshes:1,maxSubMeshVertices:4*capacity,maxSubMeshIndices:6*capacity
  });
  const light=new Node('Arc segments');light.parent=this.root;light.layer=layer;
  const view=light.addComponent(MeshRenderer);
  view.mesh=this.mesh;view.setSharedMaterial(this.mat,0);
 }
 private geometry(n:number){
  return {positions:this.positions.subarray(0,n*12),normals:this.normals.subarray(0,n*12),
   uvs:this.uvs.subarray(0,n*8),tangents:this.tangents.subarray(0,n*16),colors:this.colors.subarray(0,n*16),
   indices16:this.indices.subarray(0,n*6),minPos:new Vec3(-1,-1,-1),maxPos:new Vec3(1,1,1)};
 }
 private line=(a:number[],b:number[],w0:number,w1:number,g0:number,g1:number,color:number,star=0)=>{
  if(Math.max(g0,g1)<.012||this.count>=capacity)return;
  const {x,y,z}=this.cell;
  const aa=2/(size*z);
  // Subpixel channels still need a bright centre in a playing piece.
  const gain=z<.5?1.35:1;
  w0*=gain;w1*=gain;
  const pad=Math.min(.2,(star?22:13)*Math.max(w0,w1)+aa);
  const left=Math.min(a[0],b[0])-pad,right=Math.max(a[0],b[0])+pad;
  const bottom=Math.min(a[1],b[1])-pad,top=Math.max(a[1],b[1])+pad;
  const base=this.count++*4;
  for(let i=0;i<4;i++){
   const v=base+i,u=i===1||i===2?right:left,t=i>=2?top:bottom;
   this.positions[v*3]=2*x-1+z*(1+u);
   this.positions[v*3+1]=2*y-1+z*(1+t);
   this.normals[v*3]=star+Math.min(.999,color);
   this.normals[v*3+1]=aa;
   this.normals[v*3+2]=pad;
   this.uvs[v*2]=u;this.uvs[v*2+1]=t;
   this.tangents[v*4]=a[0];this.tangents[v*4+1]=a[1];
   this.tangents[v*4+2]=b[0];this.tangents[v*4+3]=b[1];
   this.colors[v*4]=w0;this.colors[v*4+1]=w1;
   this.colors[v*4+2]=g0;this.colors[v*4+3]=g1;
  }
 };
 private eye=new Vec3();
 private right=new Vec3();
 private up=new Vec3();
 private point=new Vec3();
 draw(mat:Material,state:Voltage,host:Node|null,slot:number,detail:boolean,yaw=0,pitch=0){
  const k=detail?1:1/3;
  this.cell.set(detail?0:slot%3*k,detail?0:Math.floor(slot/3)*k,k,0);
  mat.setProperty('arcTile',this.cell);
  const ca=cos(.655),sa=sin(.655),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch);
  const {eye,right,up,point}=this;
  const rotation=host?.worldRotation;
  if(host){
   Vec3.subtract(eye,this.lens.node.worldPosition,host.worldPosition).normalize();
   Vec3.cross(right,Vec3.UP,eye).normalize();Vec3.cross(up,eye,right);
  }
  // Invert the same 1.51 glass refraction used by Glass.effect. The collection
  // uses two drag angles. In the arena use the interpolated body quaternion.
  const project=([x,y,z]:number[])=>{
   const u=x*ca+y*sa,v=y*ca-x*sa;
   let X=u*cy+z*sy,D=z*cy-u*sy;
   let Y=v*cp+D*sp;
   D=D*cp-v*sp;
   if(rotation){
    Vec3.transformQuat(point,point.set(X,Y,D),rotation);
    X=Vec3.dot(point,right);Y=Vec3.dot(point,up);D=Vec3.dot(point,eye);
   }
   const rho=sqrt(X*X+Y*Y);
   if(rho<1e-7)return [0,0,D,1];
   let lo=0,hi=1;
   for(let i=0;i<(detail?12:9);i++){
    const r=(lo+hi)*.5,k=r/1.51;
    const a=sqrt(1-r*r),b=sqrt(1-k*k);
    if(rho*(a*b+r*k)-D*(r*b-k*a)>k)lo=r;
    else hi=r;
   }
   const r=(lo+hi)*.5;
   return [X*r/rho,Y*r/rho,D,Math.min(1,(1-r)*33)];
  };
  discharge(state,detail,project,this.line);
 }
 flush(){
  this.camera.enabled=!!this.count;
  if(this.count)this.mesh.updateSubMesh(0,this.geometry(this.count));
  this.count=0;
 }
 destroy(){
  this.camera.targetTexture=null;
  this.root.destroy();this.mat.destroy();this.mesh.destroy();this.texture.destroy();
 }
}
