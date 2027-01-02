import {CoreMotion} from './CoreMotion';
import {CoreAtlas,CoreRig,decodeCore} from './CoreAtlas';
import {Voltage} from './Thunder';
import {ThunderAtlas} from './ThunderAtlas';
import {Camera,EffectAsset,Material,Mesh,Node,MeshRenderer,utils,Texture2D,Vec4} from 'cc';
import {modelGeometry,modelSkins} from './GlassModels';
import {R} from './Dynamics';
import {loadCore,loadInclusions} from './ChapterAssets';
import {stir} from './Current';

// Shader design numbers are independent of acquisition order and saved progress.
const designs:Record<string,number>={melon:11,storm:10,orange:9,cyclone:12,thunder:14,shark:15,phantom:16,glass:0,green:1,milk:2,cat:3,rainbow:4,night:5,lava:6,dragon:7,ruby:8};
// Rewards with an analytic core also tint the focused light on the table.
export function rewardDesign(id:string){
 const index=designs[id];
 return (index>=9&&index<=12)||index>=14?index:0;
}
function usesInclusions(id:string){
 return id==='orange'||id==='storm'||id==='melon';
}
// Reuse the same indexed buffers across every marble in the scene.
export class CoreMeshes {
 private thunder?:ThunderAtlas;
 constructor(private lens:Camera){}
 arcs(effect:EffectAsset){
  if(!this.thunder)this.thunder=new ThunderAtlas(effect,this.lens);
  return this.thunder;
 }
 private scene?:CoreAtlas;
 readonly rigs=new Map<string,CoreRig>();
 private jobs=new Map<string,Promise<void>>();
 get ready(){return !!this.inclusions&&this.rigs.size===2}
 characters(effect:EffectAsset){
  if(!this.scene)this.scene=new CoreAtlas(effect,this.lens);
  return this.scene;
 }
 flush(){this.thunder?.flush();this.scene?.flush()}
 private textureJob:Promise<void>;
 inclusions:Texture2D;
 prepare(id?:string):Promise<void>{
  if(!id)return Promise.all(['orange','shark','phantom'].map(key=>this.prepare(key))).then(()=>{});
  if(id==='shark'||id==='phantom'){
   if(!this.jobs.has(id))this.jobs.set(id,loadCore(id).then(data=>{
    this.rigs.set(id,decodeCore(data));
   }).catch(err=>{this.jobs.delete(id);throw err}));
   return this.jobs.get(id);
  }
  if(!usesInclusions(id))return Promise.resolve();
  if(!this.textureJob)this.textureJob=loadInclusions().then(texture=>{
   this.inclusions=texture;
  }).catch(err=>{this.textureJob=null;throw err});
  return this.textureJob;
 }
 private meshes=new Map<string,Mesh>();
 get(id:string){
  if(!this.meshes.has(id))this.meshes.set(id,utils.createMesh(modelGeometry(id)));
  return this.meshes.get(id);
 }
 destroy(){this.thunder?.destroy();this.scene?.destroy();this.rigs.forEach(r=>r.mesh.destroy());this.meshes.forEach(mesh=>mesh.destroy())}
}
export class Glass {
 private shell:Material;
 private interior:Material;
 private model:MeshRenderer;
 private curtain:Material;
 private solid:Material;
 private luminous:Material;
 private modeled=false;
 private skillOn=false;
 destroy(){this.mat.destroy();this.shell?.destroy();this.solid?.destroy();this.luminous?.destroy();this.curtain?.destroy()}
 private animate(phase:number){
  if(!this.modeled)return;
  this.shell.setProperty('params',this.params);
  this.interior.setProperty('flow',this.flow);
  const t=this.flow.x;
  this.model.node.setRotationFromEuler(this.pitch*57.296+14*Math.sin(.71*t),
    this.yaw*57.296+phase,7*Math.sin(t*.44));
 }
 private display(){
  if(!this.host)return;
  const on=this.modeled&&!this.skillOn;
  if(this.model)this.model.node.active=on;
  this.host.setSharedMaterial(on?this.shell:this.mat,0);
 }
 readonly mat=new Material();
 private flow=new Vec4();
 private yaw=0;
 private pitch=0;
 private voltage?:Voltage;
 private motion?:CoreMotion;
 private rig?:CoreRig;
 private volts=new Vec4();
 private slot=0;
 private previous=-1;
 private hold=0;
 private heldPhase=0;
 private holdUntil=-1;
 // Keep the case still briefly after release, then resume from that angle.
 rotate(dx:number,dy:number,time:number){
  this.yaw+=dx*.019;
  this.pitch+=dy*.019;
  this.heldPhase=this.flow.x;
  this.holdUntil=time+1.2;
 }
 private params=new Vec4(-1,0,0,0);
 constructor(private effect:EffectAsset,private room:Texture2D,preview=false,private host?:MeshRenderer,private library?:CoreMeshes){
  this.mat.initialize({effectAsset:effect,technique:preview?1:0});
  this.mat.setProperty('mainTexture',room);
  this.mat.setProperty('classroom',room);
 }
 setEnvironment(room:Texture2D,rims:Vec4,registration:Vec4){
  this.mat.setProperty('rails',rims);
  this.mat.setProperty('field',registration);
  if(this.room===room)return;
  this.room=room;
  this.mat.setProperty('mainTexture',room);
  for(const mat of [this.mat,this.shell,this.interior])mat?.setProperty('classroom',room);
 }
 setDesign(id:string){
  // A returning player may see the cover before their bundle has arrived.
  const textured=usesInclusions(id);
  const rig=this.library?.rigs.get(id);
  const pending=(textured&&!this.library?.inclusions)||(designs[id]>=15&&!rig);
  const index=pending?0:(designs[id]??0);
  if(index===this.params.x)return;
  if(textured&&index)this.mat.setProperty('inclusions',this.library.inclusions);
  this.rig=rig;
  this.motion=rig?new CoreMotion():undefined;
  if(this.motion){
   this.motion.reset(this.slot);this.previous=-1;this.hold=0;
   this.mat.setProperty('arcMap',this.library.characters(this.effect).texture);
  }
  if(id==='thunder'){
   this.voltage=new Voltage();
   this.voltage.reset(this.slot);
   this.previous=-1;this.hold=0;
   this.mat.setProperty('arcMap',this.library.arcs(this.effect).texture);
  }else this.voltage=undefined;
  this.modeled=modelSkins.includes(id);
  this.skillOn=false;
  if(this.modeled){
   if(!this.model){
    const node=new Node('3D inclusion');node.parent=this.host.node;node.layer=this.host.node.layer;
    node.setScale(R,R,R);
    this.model=node.addComponent(MeshRenderer);
    this.shell=new Material();this.shell.initialize({effectAsset:this.effect,technique:2});
    this.shell.setProperty('classroom',this.room);
   }
   if(id==='rainbow'){
    if(!this.curtain){this.curtain=new Material();this.curtain.initialize({effectAsset:this.effect,technique:4})}
    this.interior=this.curtain;
   }else if(id==='lava'||id==='dragon'){
    if(!this.luminous){this.luminous=new Material();this.luminous.initialize({effectAsset:this.effect,technique:5})}
    this.interior=this.luminous;
   }else{
    if(!this.solid){this.solid=new Material();this.solid.initialize({effectAsset:this.effect,technique:3})}
    this.interior=this.solid;
   }
   this.interior.setProperty('classroom',this.room);
   this.model.mesh=this.library.get(id);
   this.model.setSharedMaterial(this.interior,0);
   this.model.node.name='Inclusion · '+id;
  }
  this.params.set(index,+(id==='ruby'),0,0);
  this.mat.setProperty('params',this.params);
  if(this.modeled)this.interior.setProperty('params',this.params);
  this.display();
 }
 reset(slot:number){
  this.slot=slot;
  this.voltage?.reset(slot);this.motion?.reset(slot);
  this.previous=-1;this.hold=0;
  this.flow.set(.8+slot*1.63,0,0,0);
  this.params.z=this.params.w=0;
  this.skillOn=false;this.display();this.animate(0);
  this.mat.setProperty('params',this.params);
  this.mat.setProperty('flow',this.flow);
 }
 impact(strength:number){
  if(this.params.x===15)this.motion?.punch(strength);
 }
 fire(charge:number){this.voltage?.fire(charge);this.motion?.fire(charge)}
 private drawCharacter(dt:number,aim:number,detail:boolean,flash=0){
  const s=this.motion;
  s.advance(dt,aim,flash);
  this.library.characters(this.effect).draw(this.mat,this.rig,this.params.x===15,s,this.host?.node,detail,this.yaw,this.pitch);
  this.flow.set(s.clock,s.power,s.reach,0);
  this.mat.setProperty('flow',this.flow);
 }
 private drawThunder(dt:number,aim:number,detail:boolean){
  const state=this.voltage;
  state.advance(dt,aim);
  const yaw=detail?this.yaw:0,pitch=detail?this.pitch:0;
  this.flow.set(0,state.power,yaw,pitch);
  this.mat.setProperty('flow',this.flow);
  this.volts.set(state.phase,state.burst,state.clock,state.age);
  this.mat.setProperty('voltage',this.volts);
  this.library.arcs(this.effect).draw(this.mat,state,this.host?.node,this.slot,detail,yaw,pitch);
 }
 showcase(time:number,i:number,pressed=0){
  if(this.voltage||this.motion){
   const dt=this.previous<0?0:Math.min(.05,Math.max(0,time-this.previous));
   this.previous=time;
   if(pressed<0)this.hold=0;
   else if(pressed>0)this.hold=Math.min(1,this.hold+dt);
   else if(this.hold){this.fire(this.hold);this.hold=0}
   if(this.motion)this.drawCharacter(dt,this.hold,true);
   else this.drawThunder(dt,this.hold,true);
   return;
  }
  if(this.params.x>=9&&this.params.x<=12){
   // Show the front of each reward until the player turns the marble.
   this.flow.set(0,0,this.yaw,this.pitch);
  }else if(this.params.x===0||this.params.x===3){
   const phase=this.holdUntil<0?time*1.54+i*1.63:this.heldPhase+Math.max(0,time-this.holdUntil)*1.54;
   this.flow.set(phase,0,this.yaw,this.pitch);
  }else this.flow.set(time*1.54+i*1.63,.24+.58*pressed,.07*Math.sin(time+i),.09*Math.cos(time+i));
  this.mat.setProperty('flow',this.flow);
  this.animate(24*Math.sin(this.flow.x*.44));
 }
 roll(dt:number,x:number,y:number,spin:number,flash:number,skill:number,charge=0){
  if(this.motion&&!skill)this.drawCharacter(dt,charge,false,flash);
  else if(this.voltage&&!skill)this.drawThunder(dt,charge,false);
  else{
   stir(this.flow,dt,x,y,spin,flash);
   this.mat.setProperty('flow',this.flow);
  }
  if(this.modeled){
   if(this.skillOn!==(skill>0)){this.skillOn=skill>0;this.display()}
   this.params.z=flash;this.params.w=skill;
   this.animate(0);
   this.mat.setProperty('params',this.params);
   return;
  }
  if(this.params.z===flash&&this.params.w===skill)return;
  this.params.z=flash;this.params.w=skill;
  this.mat.setProperty('params',this.params);
 }
}
