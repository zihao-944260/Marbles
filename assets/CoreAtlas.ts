import {Camera,Color,EffectAsset,Material,MeshRenderer,Node,Quat,RenderTexture,utils,Vec3,Vec4} from 'cc';
import {CoreMotion} from './CoreMotion';

const stride=132,layer=1<<12;
const {sin,cos,min,max,floor}=Math;
function ease(t:number){
 t=min(1,max(0,t));
 return t*t*(3-2*t);
}

// The offline sculpt and clearance solver in tools/cores use joint-local
// positions. Ten 3x4 joint transforms, two wrists and one expression per frame.
export function decodeCore(buffer:ArrayBuffer){
 const [magic,count,length,idle,pull,shot]=new Uint32Array(buffer,0,6);
 const start=24+count*18;
 if(magic!==0x434f5245||start+length*2+(idle+pull+shot)*stride*2!==buffer.byteLength)
  throw Error('Invalid marble model');
 const positions:number[]=[],normals:number[]=[],colors:number[]=[],uvs:number[]=[],tangents:number[]=[];
 const d=new DataView(buffer);
 for(let i=24;i<start;i+=18){
  positions.push(d.getInt16(i,true)/30000,d.getInt16(i+2,true)/30000,d.getInt16(i+4,true)/30000);
  normals.push(d.getInt8(i+6)/127,d.getInt8(i+7)/127,d.getInt8(i+8)/127);
  colors.push(d.getUint8(i+9)/255,d.getUint8(i+10)/255,d.getUint8(i+11)/255,1);
  uvs.push(d.getUint8(i+12),d.getUint8(i+13));
  tangents.push(d.getInt8(i+14)/1000,d.getInt8(i+15)/1000,d.getInt8(i+16)/1000,1);
 }
 const indices=Array.from(new Uint16Array(buffer,start,length));
 const mesh=utils.createMesh({positions,normals,colors,uvs,tangents,indices,
  minPos:new Vec3(-1,-1,-1),maxPos:new Vec3(1,1,1)});
 return {mesh,idle,pull,shot,frames:new Int16Array(buffer,start+length*2)};
}
export type CoreRig=ReturnType<typeof decodeCore>;

// Each visible marble gets a separate depth-tested viewport. The case and
// cover share four large cells. A match uses nine, including bonus marbles.
export class CoreAtlas{
 readonly texture=new RenderTexture();
 private root=new Node('Sculpted cores');
 private camera:Camera;
 private pool:{renderer:MeshRenderer,mat:Material}[]=[];
 private used=0;
 private cells=0;
 private tile=new Vec4();
 private view=new Vec4();
 private rows=[new Vec4(),new Vec4(),new Vec4()];
 private pose=Array.from({length:33},()=>new Vec4());
 private values=new Float32Array(stride);
 private axis=new Quat();
 private turn=new Quat();
 private viewRotation=new Quat();
 private tumble=new Vec3(.27,1,.16).normalize();
 private right=new Vec3();
 private up=new Vec3();
 private eye=new Vec3();
 private column=new Vec3();
 constructor(private effect:EffectAsset,private lens:Camera){
  this.root.parent=lens.node.scene;
  this.texture.reset({width:640,height:640});
  const eye=new Node('Sculpt camera');eye.parent=this.root;eye.setPosition(0,0,5);
  const cam=this.camera=eye.addComponent(Camera);
  cam.projection=Camera.ProjectionType.ORTHO;cam.orthoHeight=2;cam.near=.01;cam.far=10;
  cam.visibility=layer;cam.priority=-11;
  cam.clearColor=new Color(0,0,0,0);cam.clearFlags=Camera.ClearFlag.SOLID_COLOR;
  cam.targetTexture=this.texture;
 }
 private sample(rig:CoreRig,s:CoreMotion,small:boolean){
  const {idle,pull,shot,frames}=rig;
  const loop=(s.clock*24)%idle;
  const firing=!small&&s.age<shot/24;
  const frame=firing?idle+pull+min(shot-1,s.age*24):idle+s.power*(pull-1);
  const weight=small?0:firing?ease((shot/24-s.age)/.21):ease(s.power/.17);
  const a=floor(loop)*stride,b=((floor(loop)+1)%idle)*stride,c=floor(frame)*stride,d=min(frames.length-stride,c+stride);
  const u=loop%1,v=frame%1;
  for(let i=0;i<stride;i++){
   const rest=frames[a+i]*(1-u)+frames[b+i]*u;
   this.values[i]=(rest*(1-weight)+(frames[c+i]*(1-v)+frames[d+i]*v)*weight)/16384;
  }
  for(let i=0;i<stride;i+=4)this.pose[i/4].set(this.values[i],this.values[i+1],this.values[i+2],this.values[i+3]);
 }
 private submit(rig:CoreRig,scale:number,x=0,y=0,z=0){
  if(this.used===this.pool.length){
   const node=new Node('Core');node.parent=this.root;node.layer=layer;
   const renderer=node.addComponent(MeshRenderer),mat=new Material();
   mat.initialize({effectAsset:this.effect,technique:7});
   renderer.setSharedMaterial(mat,0);
   this.pool.push({renderer,mat});
  }
  const {renderer,mat}=this.pool[this.used++];
  // Cocos skips model rebuilds on disabled renderers. Reactivate first
  // when a cell changes character between the case, cover and game.
  renderer.node.active=true;
  if(renderer.mesh!==rig.mesh)renderer.mesh=rig.mesh;
  const [a,b,c]=this.rows;
  const p=this.column;
  for(const key of ['x','y','z'] as const){
   p.set(0,0,0);p[key]=scale;
   Vec3.transformQuat(p,p,this.turn);
   a[key]=Vec3.dot(p,this.right);b[key]=Vec3.dot(p,this.up);c[key]=Vec3.dot(p,this.eye);
  }
  Vec3.transformQuat(p,p.set(x,y,z),this.axis);
  a.w=Vec3.dot(p,this.right);b.w=Vec3.dot(p,this.up);c.w=Vec3.dot(p,this.eye);
  mat.setProperty('rowX',a);mat.setProperty('rowY',b);mat.setProperty('rowZ',c);
  mat.setProperty('tile',this.tile);mat.setProperty('pose',this.pose);
 }
 draw(shell:Material,rig:CoreRig,fish:boolean,s:CoreMotion,host:Node|undefined,detail:boolean,yaw:number,pitch:number){
  const n=detail?2:3,i=this.cells++;
  this.tile.set((i%n)/n,floor(i/n)/n,1/n,s.clock);
  shell.setProperty('arcTile',this.tile);
  const {eye,right,up,axis,turn}=this;
  Quat.fromEuler(axis,4.58+pitch*57.296,(fish?-15.47:8.02)+yaw*57.296,-4.58);
  if(host){
   Vec3.subtract(eye,this.lens.node.worldPosition,host.worldPosition).normalize();
   Vec3.cross(right,Vec3.UP,eye).normalize();Vec3.cross(up,eye,right);
   Quat.multiply(axis,host.worldRotation,axis);
  }else{
   right.set(1,0,0);up.set(0,1,0);eye.set(0,0,1);
   if(s.age<1)Quat.multiply(axis,Quat.fromAxisAngle(turn,this.tumble,2*Math.PI*ease((s.age-.06)/.94)),axis);
  }
  // Camera-to-character rotation for the burst behind the mesh.
  Quat.fromAxes(turn,right,up,eye);
  Quat.multiply(turn,Quat.conjugate(this.viewRotation,axis),turn);
  this.view.set(turn.x,turn.y,turn.z,turn.w);
  shell.setProperty('voltage',this.view);
  this.sample(rig,s,false);
  turn.set(axis);
  this.submit(rig,1-s.power*.08+.018*s.reach);
  const split=fish?0:ease((s.age-.32)/.28)*(1-ease((s.age-1.13)/.47));
  if(split<=.285)return;
  this.sample(rig,s,true);
  // The surrounding shards belong to the full-size ghost only.
  for(let j=27;j<30;j++)this.pose[j].set(0,0,0,0);
  for(let j=0;j<3;j++){
   const a=j*2*Math.PI/3+s.age*3.65,r=split*(.426+.035*sin(6*s.age+j));
   Quat.fromEuler(turn,18.33*sin(a),43.54*cos(a),17.19*cos(a+j));
   Quat.multiply(turn,axis,turn);
   this.submit(rig,(.404+.038*sin(a))*ease((split-.285)/.715),r*cos(a),r*sin(a),.22*sin(a*2)*split);
  }
 }
 flush(){
  this.camera.enabled=this.used>0;
  for(let i=this.used;i<this.pool.length;i++)this.pool[i].renderer.node.active=false;
  this.cells=this.used=0;
 }
 destroy(){
  this.camera.targetTexture=null;
  this.root.destroy();this.pool.forEach(p=>p.mat.destroy());this.texture.destroy();
 }
}
