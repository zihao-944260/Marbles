import {Glass,CoreMeshes} from './Glass';
import {Progression} from './Progression';
import {FaceOff} from './FaceOff';
import {marbleCount,skillTile,skillX,skillY} from './ComicControls';
import {turnBanner,Notice} from './TurnBanner';
import {finish} from './Finish';
import {drawSweep} from './Sweep';
import {drawWipe,wipingPlayer} from './Wipe';
import {wipeDuration} from './Incidents';
import {drawLoan,hand,lenders,lendPose} from './Loan';
import {loanFlight,contacts,releaseAt,sweepProps,sweepDuration} from './Incidents';
import {drawDeskImpact} from './DeskImpact';
import {drawCrosswind} from './Crosswind';
import {Events,Incident,bump,deskKick,chooseLender,loanSpot,sweatFactor} from './Incidents';
import {Teacher} from './Teacher';
import {schoolSupplies} from './Stationery';
import {Menu,GameButton} from './Menu';
import {Sound} from './Sound';
import {toss,Match,Planner,Skill,names,maxSpeed,rageFull} from './Match';
import { _decorator, Component, Quat, Node, Camera, Rect, MeshRenderer, Material, EffectAsset, resources,
 Texture2D, primitives, utils, Vec3, Vec4, Layers, view, ResolutionPolicy, Graphics, Color, UITransform, Label, input, Input, EventTouch, sys } from 'cc';
declare const wx: {getMenuButtonBoundingClientRect?:()=>{left:number},getWindowInfo?:()=>{windowWidth:number}};
import {Acting,Motion,Pose,duelDuration,duelBeat,sweepTime,challenger,flyIn,faceOffDuration} from './Acting';
import {Body,advance,clearance,resolve,opening,maxTeam,deskDepth,slide,movingProps,bookColor,Prop,R,tick,speed} from './Dynamics';
const {ccclass}=_decorator;
const W=1672,H=941,F=1310,D=deskDepth,mid=W/2,cy=H/2;
// Project the painted desk onto an inclined plane. Units along its length and width are equal.
function desk(x:number,y:number){
 const d=D/(1+(y-cy)/(.75*F));return {x:(x-mid)*d/F,y:(D-d)*1.25};
}
function world(x:number,y:number,h=0){return new Vec3(x,-.6*y+.8*h,-D+.8*y+.6*h)}
function screen(p:Vec3){return {x:mid-F*p.x/p.z,y:cy+F*p.y/p.z,k:-F/p.z}}
function cut(p:number[]){
 const ids=p.filter((_,i)=>i%2===0).map((_,i)=>i),tri:number[]=[];
 const cross=(a:number,b:number,c:number)=>(p[2*b]-p[2*a])*(p[2*c+1]-p[2*a+1])-(p[2*b+1]-p[2*a+1])*(p[2*c]-p[2*a]);
 if(ids.reduce((s,i)=>s+cross(0,i,(i+1)%ids.length),0)<0)ids.reverse();
 while(ids.length>2){
  let i=ids.findIndex((b,j)=>{let a=ids[(j+ids.length-1)%ids.length],c=ids[(j+1)%ids.length];
   if(cross(a,b,c)<=0)return false;
   if(ids.some(t=>t!==a&&t!==b&&t!==c&&cross(a,b,t)>=0&&cross(b,c,t)>=0&&cross(c,a,t)>=0))return false;
   tri.push(a,b,c);return true});
  if(i<0)break;ids.splice(i,1);
 }return tri;
}
type Ball=Body & {red:number,ball:Node,shade:Node,glass:Glass,rotation:Quat,flash:number,dustDistance:number,drift:number};
const pull=184,dead=12;
const trailCapacity=36,impactCapacity=28;
@ccclass('Marbles')
export class Marbles extends Component{
 private ink:EffectAsset;private atlas:Texture2D;private root:Node;
 private acting=new Acting();
 private sound=new Sound();
 private menu:Menu;
 private progress=new Progression(sys.localStorage);
 private teacher:Teacher;
 private events=new Events();
 private disturbance=false;
 private table:Node;
 private bang:Label;
 private wipeWord:Label;
 private get wiping(){return this.match.sweating&&this.t-this.noticeTime<wipeDuration}
 private loanWord:Label;
 private swish:Label;
 private sweepAge=0;
 private bumpTime=-10;
 private bumpSide=1;
 private displacement=0;
 private notice:Notice=null;
 private noticeTime=-10;
 private dragTime=0;
 private borrowed:Ball=null;
 private supplies:MeshRenderer[]=[];
 private models=new Map<string,ReturnType<typeof utils.createMesh>>();
 private propPaint:Material[]=[];
 private normal=new Vec3(0,-.8,-.6);
 private sender=-1;
 private duel:ReturnType<typeof toss>;
 private duelTime=-1;
 private portraits:Node[]=[];

 private focusX=0;
 private faceOff:FaceOff;
 private arenaUI:Node[]=[];
 private coverActors:((m:Motion)=>void)[]=[];
 private actors:((m:Motion)=>void)[]=[];
 private audience:((m:Motion)=>void)[]=[];
 private redShift=0;
 private startX=0;private startY=0;private remainder=0;
 private intensity=0;private moving=false;
 private delta=new Quat();private axis=new Vec3();
 private pool:Ball[]=[];
 private balls:Ball[]=[];private g:Graphics;private banner:Label[];private counts:Label[]=[];private rageWords:Label[]=[];
 private t=0;private match=new Match();
 private ai:Planner=null;private aimTime=-1;private turnTime=0;
 private title:Label;private summary:Label;private replay:Label;
 private picked:Ball=null;private power=Skill.Normal;
 private cast:Ball=null;private skill=Skill.Normal;private fired=-10;
 private impactTime=-10;private impactX=0;private impactY=0;
 private windWord:Label;
 private buttons:Label[]=[];private callout:Label;
 private hit=-1;private hx=0;private hy=0;private dx=0;private dy=0;private extra=0;
 private gainTime=-10;
 private cores=new CoreMeshes();
 private ready=false;private width=0;private height=0;private lens:Camera;private panorama:Node;private scenery:Material;private viewportHeight=1;private screenPolicy=-1;private burst:Label;private touch=-1;
 private fitScreen(){
  const frame=view.getFrameSize();
  // Use landscape coordinates even inside a tall desktop preview window.
  const policy=frame.width<=frame.height ? ResolutionPolicy.SHOW_ALL :
   frame.width*H<frame.height*W ? ResolutionPolicy.FIXED_WIDTH : ResolutionPolicy.FIXED_HEIGHT;
  // Match the perspective camera to the UI viewport when SHOW_ALL letterboxes.
  const h=policy===ResolutionPolicy.SHOW_ALL ? frame.width*H/(frame.height*W) : 1;
  if(this.lens && h>0 && h!==this.viewportHeight){
   this.viewportHeight=h;
   this.lens.rect=new Rect(0,(1-h)/2,1,h);
  }
  if(policy!==this.screenPolicy){
   this.screenPolicy=policy;
   view.setDesignResolutionSize(W,H,policy);
  }
 }
 start(){
  this.sound.load(this.node);
  this.fitScreen();
  resources.load(['Inked','Glass'],EffectAsset,(err,effects)=>{if(err)throw err;this.ink=effects[0];
   resources.load('atlas/texture',Texture2D,(err,atlas)=>{if(err)throw err;this.atlas=atlas;
    resources.load('room/texture',Texture2D,(err,room)=>{if(err)throw err;resources.load(['actors/texture','back/texture','fans/texture','teacher/texture','incidents/texture','throws/texture','shop/texture','court/texture','yard/texture'],Texture2D,(error,textures)=>{
     if(error)throw error;this.init(room,textures,effects[1])
    })})})})
 }
 private material(tex:Texture2D,mode=0,red=0){
  const m=new Material();m.initialize({effectAsset:this.ink,technique:mode>=2&&mode<4?1:0});
  m.setProperty('mainTexture',tex);m.setProperty('params',new Vec4(mode,red,0,1));return m;
 }
 private mesh(name:string,mat:Material,positions:number[],uvs:number[],indices:number[]){
  const n=new Node(name);n.parent=this.root;
  const normals=positions.map((_,i)=>i%3===2?1:0);
  const renderer=n.addComponent(MeshRenderer);renderer.mesh=utils.createMesh({positions,uvs,indices,normals});
  renderer.setSharedMaterial(mat,0);return n;
 }
 private place(n:Node,x:number,y:number,d:number,k=1){
  n.setPosition((x-mid)*d/F,(cy-y)*d/F,-d);n.setScale(d/F*k,d/F*k,1);
 }
 private plane(name:string,m:Material,w:number,h:number){
  return this.mesh(name,m,[-w,-h,0,w,-h,0,w,h,0,-w,h,0],[0,1,1,1,1,0,0,0],[0,1,2,0,2,3])
 }
 private label(x:number,y:number,size:number){
  let n=new Node('Ink');n.layer=Layers.Enum.UI_2D;n.parent=this.node;n.addComponent(UITransform);n.setPosition(x-mid,cy-y);
  let l=n.addComponent(Label);l.fontSize=size;l.lineHeight=size+6;l.isBold=true;l.enableOutline=true;l.outlineWidth=5;l.outlineColor=new Color(24,14,18);return l
 }
 // A cel pivots about the waist. The desk depth hides the cropped bottom edge.
 private cel(name:string,tex:Texture2D,rows:number,start:number,stride:number,x:number,y:number,size:number,d:number,badge=-1){
  const mat=this.material(tex,4);
  const n=this.plane(name,mat,size/2,size/2);
  let frame=-1;
  return (m:Motion)=>{
   const id=start+m.pose*stride;
   if(id!==frame){mat.setProperty('params',new Vec4(badge<0?4:5,id,rows,Math.max(badge,0)));frame=id}
   const angle=m.angle*Math.PI/180;
   const arm=badge<0?size*.33:0;
   this.place(n,x+m.x-arm*Math.sin(angle),y+m.y+arm*(1-Math.cos(angle)),d);
   n.angle=m.angle;
   if(name==='Blue challenger')n.setScale(-d/F,d/F,1);
  }
 }
 private init(room:Texture2D,textures:Texture2D[],glassEffect:EffectAsset){
  this.root=new Node('Classroom 3D');this.root.parent=this.node.scene;
  const camera=new Node('Table camera');camera.parent=this.root;
  const cam=camera.addComponent(Camera);this.lens=cam;cam.visibility=Layers.Enum.DEFAULT;cam.near=10;cam.far=5000;cam.priority=0;
  cam.fov=360/Math.PI*Math.atan(cy/F);
  const wood=this.material(room,-2);
  // The table and backdrop share one painting. Only the camera's visible crop changes.
  this.scenery=this.material(room,-1);
  this.panorama=this.plane('Classroom panorama',this.scenery,mid,cy);
  this.place(this.panorama,mid,cy,3400);
  let pos:number[]=[],uv:number[]=[],idx:number[]=[];
  for(let i=0;i<=32;i++){
   let y=283+526*i/32;
   for(let x of [413-324*i/32,1261+324*i/32]){
    let q=desk(x,y),v=world(q.x,q.y);pos.push(v.x,v.y,v.z);uv.push(x/W,y/H)
   }
   let j=i*2;if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
  }
  this.table=new Node('Desk assembly');this.table.parent=this.root;
  this.mesh('Wood playing surface',wood,pos,uv,idx).parent=this.table;
  const front:number[]=[];
  for(let [x,y] of [[92,809],[1580,809],[1580,871],[92,871]]){
   let depth=1500/(1+(809-cy)/(.75*F))+(y-809)*.53;
   front.push((x-mid)*depth/F,(cy-y)*depth/F,-depth)
  }
  this.mesh('Apron',wood,front,[92/W,809/H,1580/W,809/H,1580/W,871/H,92/W,871/H],[0,1,2,0,2,3]).parent=this.table;
  const [faces,back,fans,,,gestures]=textures;
  const coverStart=this.root.children.length;
  this.coverActors=[this.cel('Blue challenger',faces,4,8,1,305,462,558,710),
   this.cel('Red challenger',faces,4,0,1,1367,462,558,710)];
  this.portraits=this.root.children.slice(coverStart);
  const fieldStart=this.root.children.length;
  const blue=this.cel('Blue player',back,2,0,1,836,902,345,380);
  const red=this.cel('Red player',faces,4,0,1,838,198,214,2150);
  const badgeStart=this.root.children.length;
  const badgeB=this.cel('Blue mood',faces,4,8,1,90,81,154,300,0);
  const badgeR=this.cel('Red mood',faces,4,0,1,1582,81,154,300,1);
  this.arenaUI=this.root.children.slice(badgeStart);
  this.actors=[blue,red,badgeB,badgeR];
  this.audience=lenders.map(({x,y,size},i)=>this.cel('Classmate '+i,fans,4,i,4,x,y,size,2400+i*45));
  // Near desk edge covers the audience waistlines as they lean over it.
  const deskLip=[220,325,288,319,341,294,416,295,421,283,724,283,724,448,220,448];
  const freezerLip=[145,267,329,267,330,319,379,348,420,283,724,283,724,448,145,448];
  const lips=[deskLip,freezerLip].map(lip=>this.mesh('Spectator desk lip',wood,lip.reduce((v,a,i)=>{if(!(i%2))v.push((a-mid)*2060/F,(cy-lip[i+1])*2060/F,-2060);return v},[] as number[]),lip.map((v,i)=>v/(i%2?H:W)),cut(lip)));
  const hudStart=this.node.children.length;
  this.burst=this.label(0,0,69);this.burst.color=new Color(255,228,87);this.burst.node.angle=12;
  let overlay=new Node('Aim and sparks');overlay.layer=Layers.Enum.UI_2D;overlay.parent=this.node;overlay.addComponent(UITransform);this.g=overlay.addComponent(Graphics);
  this.counts=[0,1].map(()=>{
   const l=this.label(0,0,72);l.isItalic=true;l.outlineWidth=7;return l;
  });
  this.rageWords=[0,1].map(()=>{
   const l=this.label(0,0,26);l.outlineWidth=3;return l;
  });
  this.swish=this.label(0,0,81);this.swish.string='唰——!';
  this.swish.color=new Color(255,248,200);this.swish.outlineWidth=8;
  this.swish.isItalic=true;
  this.wipeWord=this.label(0,0,66);this.wipeWord.isItalic=true;this.wipeWord.outlineWidth=8;
  this.loanWord=this.label(0,0,54);this.loanWord.isItalic=true;this.loanWord.outlineWidth=6;
  this.bang=this.label(0,0,100);this.bang.string='咚!';
  this.bang.color=new Color(255,252,222);this.bang.outlineWidth=10;
  this.bang.isItalic=true;
  this.windWord=this.label(0,0,83);
  this.windWord.string='呼——';this.windWord.color=new Color(255,254,232);
  this.windWord.outlineWidth=8;this.windWord.isItalic=true;
  this.banner=[37,34,30,29].map((size,i)=>{
   const label=this.label(0,0,size);label.isItalic=i!==3;
   label.outlineWidth=i===1?3:0;label.node.active=i<2;
   return label;
  });
  this.buttons=skillX.map(x=>{
   const l=this.label(x,skillY,29);l.isItalic=true;l.outlineWidth=2;return l;
  });
  this.callout=this.label(1110,83,40);this.callout.node.angle=6;
  this.title=this.label(mid,383,104);this.title.isItalic=true;this.title.outlineWidth=9;
  this.summary=this.label(mid,477,33);
  this.replay=this.label(mid,587,43);this.replay.string='再来一局';this.replay.outlineWidth=0;this.replay.color=new Color(53,26,16);
  const hud=this.node.children.slice(hudStart);
  this.arenaUI.push(...hud.filter(n=>n!==overlay));
  this.faceOff=new FaceOff(this.node,faces,gestures);
  const sphere=utils.createMesh(primitives.sphere(R,{segments:40}));
  const shadow=this.material(this.atlas,2);
  for(let i=0;i<maxTeam*2;i++){
   const red=+(i>=maxTeam);
   let ball=new Node(red?'Ruby':'Lagoon');ball.parent=this.root;
   let renderer=ball.addComponent(MeshRenderer);renderer.mesh=sphere;
   const surface=new Glass(glassEffect,room,false,renderer,this.cores);
   this.pool.push({ball,shade:this.plane('Contact shadow',shadow,2.4*R,2.4*R),x:0,y:0,vx:0,vy:0,red,glass:surface,fall:0,
    rotation:new Quat(),rollX:0,rollY:0,spin:0,flash:0,dustDistance:0,drift:0});
  }
  const field=this.root.children.slice(fieldStart);
  // Preserve the menu visibility list before grouping the moving parts.
  for(const b of this.pool){b.ball.parent=this.table;b.shade.parent=this.table}
  // Pool outside the menu visibility group so hidden puffs stay hidden.
  for(let i=0;i<trailCapacity+impactCapacity;i++){
   const mat=this.material(this.atlas,3.25);
   const node=this.plane('Chalk dust',mat,1,1);node.parent=this.table;node.active=false;
   this.chalk.push({node,mat,params:new Vec4(3.25,0,0,0),born:0,x:0,y:0,size:0,opacity:0,dx:0,dy:0,life:0,lift:0});
  }
  const show=(home:boolean)=>{
   for(const n of this.portraits)n.active=home;
   for(const n of field)n.active=!home;
   lips[0].active=!home&&this.menu.venue==='classroom';
   lips[1].active=!home&&this.menu.venue==='shop';
   for(const n of hud)n.active=!home;
   if(home)this.progress.leave();
   this.reset(home);
  };
  this.menu=new Menu(this.node,this.sound,show,(x,y)=>this.gameHit(x,y),key=>this.gameClick(key),this.progress,glassEffect,room,this.cores,sphere,venue=>{
   const environment={classroom:room,shop:textures[6],court:textures[7],yard:textures[8]}[venue];
   // Painted left/right endpoints of the back and front rims (2043 x 770).
   const rims=venue==='court'?new Vec4(677,1356,425,1608):
    venue==='yard'?new Vec4(648,1344,419,1579):new Vec4();
   const vertical=venue==='court'?new Vec4(233,640,0,0):
    venue==='yard'?new Vec4(247,636,0,0):new Vec4(0,0,venue==='shop'?11:0,0);
   for(const mat of [wood,this.scenery]){
    mat.setProperty('mainTexture',environment);
    mat.setProperty('rims',rims);
    mat.setProperty('registration',vertical);
   }
   for(const b of this.pool)b.glass.setEnvironment(environment);
  });
  this.teacher=new Teacher(this.node,textures[3],textures[4]);
  show(true);this.cover();this.ready=true;
  input.on(Input.EventType.TOUCH_START,this.press,this);input.on(Input.EventType.TOUCH_MOVE,this.move,this);
  input.on(Input.EventType.TOUCH_END,this.release,this);input.on(Input.EventType.TOUCH_CANCEL,this.cancel,this);
 }
 onDestroy(){input.off(Input.EventType.TOUCH_START,this.press,this);
input.off(Input.EventType.TOUCH_MOVE,this.move,this);
input.off(Input.EventType.TOUCH_END,this.release,this);
input.off(Input.EventType.TOUCH_CANCEL,this.cancel,this);this.root?.destroy();this.pool.forEach(b=>b.glass.destroy());this.menu?.destroy();this.cores.destroy();this.chalk.forEach(p=>p.mat.destroy());this.models.forEach(mesh=>mesh.destroy());this.propPaint.forEach(mat=>mat.destroy())}
 private reset(home=false){
  this.menu.setAim();
  const previous=this.match.layout;
  this.sweepAge=0;this.swish.node.active=this.loanWord.node.active=this.wipeWord.node.active=false;
  this.sound.reset();this.bumpTime=-10;this.shiftDesk(0);this.bang.node.active=false;
  this.teacher.reset();this.events.reset(this.menu.venue!=='classroom');this.disturbance=false;this.noticeTime=-10;this.notice=null;this.borrowed=null;
  for(const puff of this.chalk)puff.node.active=false;
  this.cast=null;this.skill=0;this.fired=this.impactTime=-10;
  this.acting=new Acting();this.remainder=0;this.moving=false;
  this.touch=-1;this.heavy=null;this.magnetSaves=0;this.events.friendly=this.progress.active?this.progress.friendly:0;this.duel=home?null:toss();
  this.match=new Match(this.duel?.first,this.progress.active?{...this.progress.levels}:{},this.progress.active?(this.progress.special?.018:Math.max(.025,.12-this.progress.wins*.008)):.078);this.ai=null;this.aimTime=-1;this.turnTime=this.t;this.hit=-1;this.power=0;this.picked=null;
  const start=home?null:opening(previous,Math.random,this.menu.venue);
  this.match.layout=start?start.layout:previous;
  this.balls=[];
  this.pool.forEach((b,i)=>{
   const slot=i%maxTeam;
   const pos=start?.teams[b.red][slot];
   b.ball.active=b.shade.active=home?slot<3:!!pos;
   if(!b.ball.active)return;
   this.balls.push(b);
   Object.assign(b,pos,{vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0,flash:0,dustDistance:0,drift:0});
   // The local Y axis of the shadow follows the slope of the playing surface.
   b.shade.setRotationFromEuler(home?0:-Math.atan2(.8,.6)*180/Math.PI,0,0);
   b.glass.setDesign(b.red?'ruby':this.progress.equipped);b.glass.reset(slot);
   Quat.fromEuler(b.rotation,0,0,slot*137.5);
  });
  if(home)for(const model of this.supplies)model.node.active=false;
  else {
   this.drawSupplies();
   this.focusX=this.balls.reduce((x,b)=>!b.red&&Math.abs(b.x)>Math.abs(x)?b.x:x,0);
   this.duelTime=0;
   this.menu.setCinematic(true);
   for(const n of this.portraits)n.active=false;
   for(const n of this.arenaUI)n.active=false;
  }
 }
 // Each book has its own transform from the beginning. Splitting the stack
 // changes its owner without rebuilding geometry during a shot.
 private spinningTop:Node=null;
 private drawSupplies(){
  this.spinningTop=null;
  let index=0;
  for(let i=0;i<this.match.layout.length;i++){
   const p=this.match.layout[i];
   if(p.fall>=.34)continue;
   const count=p.kind==='books'?p.count:1;
   Quat.fromAxisAngle(this.delta,this.normal,p.kind==='top'?this.t*5:p.angle);
   const k=1-p.fall*1.8;
   for(let j=-1;j<count;j++){
    const shadow=j<0;
    if(shadow&&(p.fall||p.kind==='puddle'))continue;
    const tint=shadow?0:p.kind==='books'?p.tint||bookColor(count,j):p.kind==='cap'?p.tint:p.kind==='eraser'?(i?0xd24438:0x524e95):0;
    const model=this.supplyModel(index++,p,shadow,tint);
    if(!shadow&&p.kind==='top')this.spinningTop=model.node;
    const pos=world(p.x,p.y,shadow?0:p.z+j*27);
    pos.y-=p.fall*p.fall*3100;
    model.node.setPosition(pos);model.node.setRotation(shadow&&p.w===p.r&&p.h===p.r&&p.kind!=='tape'?Quat.IDENTITY:this.delta);model.node.setScale(k,k,k);
   }
  }
  for(;index<this.supplies.length;index++)this.supplies[index].node.active=false;
 }
 private supplyModel(index:number,p:Prop,shadow:boolean,tint:number){
  const key=p.kind+':'+tint+':'+shadow;
  let mesh=this.models.get(key);
  if(!mesh){
   const local={...p,x:0,y:0,c:1,s:0,count:1,tint};
   mesh=utils.createMesh(schoolSupplies((x,y,z)=>world(x,y,z).add3f(0,0,D),[local],shadow));
   this.models.set(key,mesh);
  }
  let model=this.supplies[index];
  if(!model){
   const n=new Node('Desk prop');n.parent=this.table;
   model=n.addComponent(MeshRenderer);this.supplies.push(model);
  }
  model.node.active=true;
  if(model.mesh!==mesh)model.mesh=mesh;
  const slot=shadow?1:0;
  if(!this.propPaint[slot]){
   const mat=this.material(this.atlas,shadow?2:0);
   mat.setProperty('params',new Vec4(6,0,0,shadow?.16:1));this.propPaint[slot]=mat;
  }
  if(model.getSharedMaterial(0)!==this.propPaint[slot])model.setSharedMaterial(this.propPaint[slot],0);
  return model;
 }
 private point(e:EventTouch){let p=e.getUILocation();return {x:p.x-this.extra,y:H-p.y+(this.height-H)/2}}
 private gameHit(x:number,y:number):GameButton{
  if(this.match.result)return Math.abs(x-mid+(y-587)*.36)<185&&Math.abs(y-587)<55?'again':null;
  if(this.wiping||this.borrowed||this.moving||this.match.side||this.match.patrolling)return null;
  if(Math.abs(x-skillX[0])<77&&Math.abs(y-skillY)<80&&this.match.rageReady(0,Skill.Fire))return 'fire';
  if(Math.abs(x-skillX[1])<77&&Math.abs(y-skillY)<80&&this.match.rageReady(0,Skill.Steel))return 'steel';
  return null;
 }
 private gameClick(key:GameButton){
  if(key==='reset'||key==='again'){
   if(this.progress.active){
    if(key==='reset'||this.progress.phase==='ended')this.progress.start();
    else if(this.progress.phase==='choice'){this.menu.showUpgrades();return}
   }
   this.reset();return;
  }
  if(this.match.patrolling)return;
  const p=key==='fire'?Skill.Fire:Skill.Steel;
  this.power=this.power===p?0:p;
 }
 private press(e:EventTouch){
  this.sound.startMusic();
  if(this.touch!==-1||this.teacher.active)return;
  if(this.duelTime>=0){this.duelTime=duelDuration;return}
  let {x,y}=this.point(e);
  if(this.menu.press(e.getID(),x,y))return;
  if(this.match.result||this.moving||this.match.side||this.wiping||this.borrowed||this.acting.reacting(this.t))return;
  let best=72;
  for(const b of this.balls){
   const a=screen(world(b.x,b.y,R)),d=Math.hypot(x-a.x,y-a.y);
   if(!b.red&&!b.fall&&d<best){best=d;this.picked=b}
  }
  if(!this.picked)return;
  this.dragTime=this.t;this.startX=x;this.startY=y;this.touch=e.getID();this.move(e);
 }
 private move(e:EventTouch){
  const pt=this.point(e);
  if(this.menu.move(e.getID(),pt.x,pt.y))return;
  if(this.match.side||!this.picked||e.getID()!==this.touch)return;
  this.menu.setAim(pt);
  if(this.menu.overCancel){
   this.dx=this.dy=0;this.sound.charge(0);this.acting.stop();
   return;
  }
  const {x,y}=pt,b=this.picked;
  this.dx=this.startX-x;this.dy=this.startY-y;
  const scale=245*this.charge()/(Math.hypot(this.dx,this.dy)||1);
  this.sound.charge(this.charge());
  this.acting.target(b.red,this.dx*scale,this.dy*scale,b.x,this.t,this.power);
 }
 private charge(){
  const q=Math.max(0,Math.min(1,(Math.hypot(this.dx,this.dy)-dead)/(pull-dead)));
  if(!this.match.sweating)return q;
  const age=this.match.side&&this.ai?Math.min(this.ai.releaseDelay,this.t-this.aimTime):this.t-this.dragTime;
  return q*sweatFactor(age);
 }
 private velocity(b:Ball){
  // Invert the perspective derivative at the centre of the selected marble.
  const a=screen(world(b.x,b.y,R));
  const y=this.dy/(.6+.8*(a.y-cy)/F),x=this.dx-.8*(a.x-mid)*y/F;
  const q=this.charge(),v=maxSpeed[this.power]*(this.progress.active&&!b.red?this.progress.power:1)*this.match.limit*q*(.55+.45*q);
  const k=v/(Math.hypot(x,y)||1);
  return {vx:x*k,vy:y*k};
 }
 private cancel(e:EventTouch){
  if(this.menu.end(e.getID()))return;
  if(e.getID()!==this.touch)return;
  this.stopAim();
 }
 private stopAim(){
  this.menu.setAim();this.sound.charge(0);this.acting.stop();this.picked=null;this.touch=-1;
 }
 private release(e:EventTouch){
  if(this.menu.end(e.getID(),this.point(e)))return;
  if(this.match.side||!this.picked||e.getID()!==this.touch)return;
  this.move(e);const b=this.picked;
  if(this.menu.overCancel||this.charge()===0){this.cancel(e);return}
  this.menu.setAim();this.launch(b);
 }
 private launch(b:Ball){
  if(!this.match.use(this.power,b))return;
  this.cast=this.power?b:null;this.skill=this.power;this.fired=this.t;this.impactTime=-10;
  Object.assign(b,this.velocity(b));this.moving=true;b.dustDistance=0;
  this.sound.launch(this.power,this.charge());
  this.acting.shoot(b.red,this.t,b.vx,speed(b),this.power);
  this.heavy=this.power===2?b:null;this.power=0;
  this.picked=null;this.touch=-1;this.ai=null;
 }
 private computer(){
  if(!this.ai)this.ai=new Planner(this.balls,this.match);
  if(this.aimTime<0){
   if(!this.ai.evaluate()||this.t-this.turnTime<.55)return;
   this.aimTime=this.t;
  }
  const shot=this.ai.best,b=this.balls[shot.index];
  this.power=shot.skill;this.picked=b;
  // Map the chosen table direction and speed back to the player's drag controls.
  const a=screen(world(b.x,b.y,R)),y=Math.sin(shot.angle);
  const u=Math.cos(shot.angle)+.8*(a.x-mid)*y/F,v=y*(.6+.8*(a.y-cy)/F);
  let q=(Math.sqrt(.55*.55+1.8*shot.force/(maxSpeed[shot.skill]*this.match.limit))-.55)/.9;
  if(this.match.sweating)q/=sweatFactor(this.ai.releaseDelay);
  const f=Math.min(1,(this.t-this.aimTime)/.72);
  const amount=q*f*(2-f),scale=(dead+amount*(pull-dead))/Math.hypot(u,v);
  this.dx=u*scale;this.dy=v*scale;
  this.sound.charge(this.charge());
  this.acting.target(1,u*245*this.charge()/Math.hypot(u,v),v*245*this.charge()/Math.hypot(u,v),b.x,this.t,this.power);
  if(this.t-this.aimTime>=this.ai.releaseDelay)this.launch(b);
 }
 private heavy:Ball=null;
 private magnetSaves=0;
 private chalk:{node:Node,mat:Material,params:Vec4,born:number,x:number,y:number,
  dx:number,dy:number,size:number,life:number,opacity:number,lift:number}[]=[];
 private chalkIndex=0;
 private impactIndex=0;
 // Both teams disturb the same chalk. Sample by distance in the fixed-step
 // simulation, then let each patch drift independently of the moving ball.
 private shedChalk(b:Ball){
  const v=speed(b);
  if(v<420)return;
  b.dustDistance+=v*tick;
  if(b.dustDistance<24)return;
  const i=this.chalkIndex++,p=this.chalk[i%trailCapacity];
  const size=.5+.5*Math.sin(i*2.39),side=Math.sin(i*4.13+.3);
  const strength=Math.min(1,(v-420)/970);
  b.dustDistance-=26+7*Math.sin(i*1.75);
  const u=b.vx/v,w=b.vy/v;
  p.x=b.x-u*28-w*side*7;
  p.y=b.y-w*28+u*side*7;
  p.dx=-u*10-w*side*13;p.dy=-w*10+u*side*13;
  p.opacity=strength*(.63+.24*size);
  p.born=this.t-this.remainder;
  p.life=.14+.075*strength+.035*size;
  p.size=(33+23*size)*(.65+.35*strength);
  p.params.y=i%31;
  p.node.angle=side*18;
  p.node.active=true;
 }
 // Use the normal closing speed, so grazing hits raise less dust. Reserve
 // separate slots so a fast rolling ball cannot erase a fresh impact.
 private splashChalk(b:Ball,other:Ball|null,v:number,x:number,y:number){
  const mass=this.heavy&&(this.heavy===b||this.heavy===other)?1.22:1;
  const force=Math.min(1,(v-35)*mass*(other?1:.72)/2150);
  const power=Math.pow(force,.76);
  const count=2+Math.round(12*power);
  const normal=Math.atan2(b.y-y,b.x-x);
  const reach=37+169*power;
  for(let j=0;j<count;j++){
   const i=this.impactIndex++,p=this.chalk[trailCapacity+i%impactCapacity];
   // Start along the two tangents, then fan out with unequal heights.
   const side=j%2?1:-1;
   const spread=(Math.floor(j/2)*.618034+.5)%1-.5;
   const angle=normal+side*Math.PI*.5+spread*(1.65+power)+.11*Math.sin(i*3.9);
   const distance=reach*(j<2?1:.63+.27*Math.sin(i*2.37));
   const seed=.5+.5*Math.sin(i*4.27);
   p.born=this.t-this.remainder;
   p.x=x;p.y=y;p.dx=Math.cos(angle)*distance;p.dy=Math.sin(angle)*distance;
   p.lift=(10+48*power)*(.52+.48*seed);
   p.size=(17+21*power)*(.72+.56*seed);
   p.life=.21+.16*power+.06*seed;
   p.opacity=.76+.21*seed;
   p.params.y=i%31;p.node.angle=side*(15+seed*39);
   p.node.active=true;
  }
 }
 private drawChalk(){
  for(const p of this.chalk){
   if(!p.node.active)continue;
   const age=Math.max(0,(this.t-p.born)/p.life);
   if(age>=1){p.node.active=false;continue}
   const travel=p.lift?1-(1-age)**3:age;
   const height=p.lift?R*(1-age)+4*p.lift*age*(1-age):15+age*20;
   const scale=p.size*(p.lift?.74+.8*travel:.8+.55*age);
   p.node.setPosition(world(p.x+travel*p.dx,p.y+travel*p.dy,height));
   p.node.setScale(scale,scale*.82,1);
   p.params.z=age;
   p.params.w=p.opacity*(1-age*age)*Math.min(1,age*15);
   p.mat.setProperty('params',p.params);
  }
 }
 private contact=(victim:Ball,other:Ball|null,v:number,x:number,y:number,kind?:string)=>{
  if(v>35){victim.dustDistance=0;if(other)other.dustDistance=0}
  if(v<35)return;
  this.splashChalk(victim,other,v,x,y);
  this.match.impact(victim,other,v);
  this.sound.contact(v,!other,kind);
  const p=screen(world(x,y,R)),strength=Math.min(1,v/1350);
  if(this.cast&&(victim===this.cast||other===this.cast)&&this.t-this.impactTime>.24){
   this.impactX=p.x;this.impactY=p.y;this.impactTime=this.t;
  }
  victim.flash=strength;if(other)other.flash=strength;
  if(this.t-this.hit<.12&&strength<this.intensity)return;
  this.hx=p.x;this.hy=p.y;this.hit=this.t;this.intensity=strength;
  if(other)this.acting.impact(victim.red,this.t,v,p.x);
 };
 private get sweeping(){return this.disturbance&&this.teacher.incident===Incident.Sweep}
 private step(){
  // The broom only carries props. Skip collision resolution so it cannot push marbles.
  if(this.sweeping){
   this.sweepAge+=tick;
   sweepProps(this.match.layout,this.sweepAge,tick);
   this.moving=this.sweepAge<sweepDuration;
   return;
  }
  const idle=!this.moving,wind=this.match.wind;
  if(!idle)slide(this.match.layout);
  let dropped=false;
  for(const b of this.balls){
   if(b.fall>=.42)continue;
   const out=b.fall,oldX=b.x,resting=wind&&!out&&!b.vx&&!b.vy;
   advance(b,tick,wind,this.match.layout,this.balls);
   if(!b.fall)this.shedChalk(b);
   if(!out&&b.fall&&!this.rescue(b)){dropped=true;this.sound.drop(this.t);this.acting.drop(b.red,this.t,b.x)}

   // World-space angular velocity = table normal cross rolling velocity / radius.
   b.drift=resting?(b.x-oldX)/tick:0;
   const rollX=resting?b.drift:b.rollX;
   const axis=this.axis.set(b.rollY/R,.6*rollX/R+.8*b.spin,-.8*rollX/R+.6*b.spin);
   const omega=axis.length();
   if(omega){
    Quat.fromAxisAngle(this.delta,axis.normalize(),omega*tick);
    Quat.multiply(b.rotation,this.delta,b.rotation);Quat.normalize(b.rotation,b.rotation);
   }
  }
  if(idle){
   if(dropped){
    const ended=[0,1].some(side=>!this.balls.some(b=>b.red===side&&!b.fall));
    if(ended||this.picked?.fall||this.match.side){
     this.stopAim();this.ai=null;this.aimTime=-1;
     if(this.match.side)this.power=Skill.Normal;
    }
    // Finish the last fall before declaring a winner, without consuming a shot.
    if(ended)this.disturbance=this.moving=true;
   }
   return;
  }
  resolve(this.balls,this.match.layout,this.heavy,this.contact,this.progress.active?this.progress.shield:0);
  this.moving=movingProps(this.match.layout)||this.balls.some(b=>b.fall?b.fall<.42:speed(b)>0||b.rollX!==0||b.rollY!==0);
 }
 // 磁铁体质: the first own marbles about to fall off are pulled back into play.
 private rescue(b:Ball){
  const total=this.progress.active?this.progress.saves:0;
  if(b.red||b.fall<=0||this.magnetSaves>=total)return false;
  this.magnetSaves++;
  b.fall=0;
  const inset=10;
  if(b.y>480-inset)b.y=480-inset;else if(b.y<-442+inset)b.y=-442+inset;
  const halfW=600+.036*(b.y+442)-inset;
  if(b.x>halfW)b.x=halfW;else if(b.x<-halfW)b.x=-halfW;
  b.vx=b.vy=b.rollX=b.rollY=0;
  this.notice=['磁铁体质','弹珠被救了回来'];this.noticeTime=this.t;
  this.sound.bounce(0);
  return true;
 }
 private effects(skill:Skill){
  const fire=skill===Skill.Fire,g=this.g,b=this.cast||this.picked;
  const rim=fire?new Color(255,78,16):new Color(61,164,255);
  const light=fire?new Color(255,232,95):new Color(211,251,255);
  const stroke=(x:number,y:number,r:number,a:number,span:number,w:number,c:Color)=>{
   g.strokeColor=c;g.lineWidth=w;g.arc(x-mid,cy-y,r,a,a-span,false);g.stroke();
  };
  const shard=(x:number,y:number,a:number,len:number,w:number,c:Color)=>{
   const u=Math.cos(a),v=Math.sin(a);
   g.fillColor=c;g.moveTo(x-mid-v*w,cy-y-u*w);g.lineTo(x-mid+len*u,cy-y-len*v);
   g.lineTo(x-mid+v*w,cy-y+u*w);g.close();g.fill();
  };
  if(b&&!b.fall){
   const p=screen(world(b.x,b.y,R)),r=R*p.k;
   const q=this.cast?Math.min(1,speed(b)/1300):this.charge();
   const n=fire?9:6;
   for(let i=0;i<n;i++){
    const a=this.t*(fire?4:-2)+i*Math.PI*2/n;
    const radius=r+5+2*Math.sin(this.t*14+i);
    stroke(p.x,p.y,radius,a,fire?.65:.82,7,rim);
    stroke(p.x,p.y,radius,a,fire?.39:.58,3,light);
    if(fire&&!this.cast)shard(p.x+Math.cos(a)*radius,p.y+Math.sin(a)*radius,a+.38,7+q*(12+7*Math.sin(this.t*34+i)),4,light);
   }
  }
  const age=this.t-this.impactTime;
  if(age<.36){
   const f=age/.36,x=this.impactX,y=this.impactY;
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,dist=32+Math.sqrt(f)*(fire?112:86);
    if(!fire)stroke(x,y,dist,a,.46,7*(1-f),light);
    shard(x+Math.cos(a)*dist,y+Math.sin(a)*dist,a,(1-f)*(i%2?34:61),8*(1-f),i%2?light:rim);
   }
  }
  // Match the short burst of speed lines to the throwing player's follow-through.
  const ageShot=this.t-this.fired;
  if(this.cast&&ageShot<.38){
   const f=ageShot/.38,sign=this.cast.red?1:-1;
   const y=sign>0?198:869+(this.height-H)/2;
   for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=mid+side*((sign>0?112:164)+j*16);
    shard(x,y+sign*(f*60-30),sign*Math.PI/2+side*.24,82*(1-f),7*(1-f),j%2?rim:light);
   }
  }
 }
 private loanPoint(b:Ball,t:number){
  const h=hand(t,this.sender),d=2050;
  h.x+=this.spectatorOffset(this.sender);
  const start=new Vec3((h.x-mid)*d/F,(cy-h.y)*d/F,-d);
  const {travel,lift}=loanFlight(t,b.red);
  const p=Vec3.lerp(new Vec3(),start,world(b.x,b.y,R),travel);
  p.y+=.8*lift;p.z+=.6*lift;
  return p;
 }
 private renderHud(){
  const g=this.g;g.clear();
  if(this.wiping)drawWipe(g,this.wipeWord,this.t-this.noticeTime,-this.height/2);
  else this.wipeWord.node.active=false;
  if(this.borrowed)drawLoan(g,this.loanWord,this.t-this.noticeTime,t=>{
   const p=screen(this.loanPoint(this.borrowed,t));return {x:p.x-mid,y:cy-p.y};
  });
  else this.loanWord.node.active=false;
  if(this.sweeping)drawSweep(g,this.swish,this.sweepAge,(x,y)=>{
   const p=screen(world(x,y,0));return {x:p.x-mid,y:cy-p.y};
  });
  else this.swish.node.active=false;
  if(this.match.wind)drawCrosswind(g,this.windWord,this.width,this.t-this.noticeTime,this.match.wind,!!this.picked);
  else this.windWord.node.active=false;
  const ring=(x:number,y:number,r:number,c:Color,w=4)=>{g.strokeColor=c;g.lineWidth=w;g.circle(x-mid,cy-y,r);g.stroke()};
  const dot=(x:number,y:number,r:number,c:Color)=>{g.fillColor=c;g.circle(x-mid,cy-y,r);g.fill()};
  const white=new Color(255,252,218),gold=new Color(255,216,45),black=new Color(31,19,22);
  if(this.menu.venue==='court'&&this.moving){
   for(const b of this.balls){
    const v=speed(b);
    if(b.fall||v<120||!this.match.layout.some(p=>p.kind==='puddle'&&clearance(p,b)<0))continue;
    for(let i=0;i<8;i++){
     const u=(this.t*4+i*.367)%1,side=(i%2?1:-1)*(29+u*45);
     const x=b.x-(b.vx*u*86+b.vy*side)/v,y=b.y+(b.vx*side-b.vy*u*86)/v;
     const q=screen(world(x,y,6+Math.sin(u*Math.PI)*51));
     dot(q.x,q.y,(6-3*u)*q.k,new Color(190,246,255,245*(1-u)));
    }
   }
  }
  const {side,result,patrolling:patrol}=this.match;
  this.counts.forEach((l,i)=>{
   const n=this.balls.filter(b=>b.red===i&&!b.fall).length;
   marbleCount(g,l,i,i?1582-mid-this.redShift:90-mid,cy-81,n,this.balls.length/2,!result&&side===i,382-(i?this.redShift:0));
  });
  // 怒气值：显示在双方头像下方，满了才能使用烈焰弹/重铁弹。
  this.rageWords.forEach((l,i)=>{
   l.node.active=!result;
   if(result)return;
   const v=this.match.rage[i],gain=this.match.lastGain[i];
   const k=i?Math.max(.68,Math.min(1,(382-this.redShift)/382)):1;
   const x=i?1582-this.redShift-103*k:193,y=146,w=132,h=11;
   g.lineWidth=3;g.strokeColor=black;g.roundRect(x-mid-w/2,cy-y-h/2,w,h,h/2);g.stroke();
   g.fillColor=black;g.roundRect(x-mid-w/2+3,cy-y-h/2+3,w-6,h-6,(h-6)/2);g.fill();
   if(v){
    g.fillColor=v>=rageFull?gold:new Color(255,103,18);
    const fw=Math.max(h-6,(w-6)*v/rageFull);
    g.roundRect(i?x-mid-w/2+3+(w-6)-fw:x-mid-w/2+3,cy-y-h/2+3,fw,h-6,(h-6)/2);g.fill();
   }
   g.fillColor=new Color(255,252,218,80);
   for(let j=20;j<rageFull;j+=20){
    const tx=i?x-mid-w/2+3+(w-6)*j/rageFull-2:x-mid-w/2+3+(w-6)*j/rageFull;
    g.rect(tx,cy-y-h/2+3,2,h-6);g.fill();
   }
   const flash=gain>0&&this.t-this.gainTime<1.2;
   l.string=flash?'+'+gain:v+'/'+rageFull;l.color=flash||v>=rageFull?gold:white;
   l.node.setPosition(i?x-mid-w/2-58:x-mid+w/2+58,cy-y);
  });
  turnBanner(g,this.banner,this.match,this.height/2,this.t-this.turnTime,this.t-this.noticeTime,
   this.borrowed?null:this.notice,this.picked&&!this.menu.overCancel&&this.match.sweating?Math.round(100*this.charge()):null);
  const selected=this.power||this.skill;
  this.buttons.forEach((l,i)=>{
   l.node.active=!result;
   if(result)return;
   const missing=this.match.needed(0,i+1);
   const disabled=!!(side||this.moving||this.wiping||this.borrowed||patrol||missing);
   skillTile(g,l,skillX[i]-mid,cy-skillY,i+1,!disabled&&this.power===i+1,
    disabled,patrol,missing,this.menu.depth(i?'steel':'fire'),this.t);
  });
  this.callout.node.active=!result&&!!selected;
  if(selected){
   const age=this.t-this.fired,pop=this.cast?Math.sin(Math.PI*Math.min(1,age/.32)):0;
   this.callout.node.setPosition(494,cy-189);
   this.callout.string=names[selected]+(this.cast?'！':'');
   this.callout.color=selected===Skill.Fire?new Color(255,176,47):new Color(161,236,255);
   this.callout.node.setScale(1+pop*.3,1+pop*.3,1);
  }
  this.title.node.active=this.summary.node.active=this.replay.node.active=!!result;
  if(result){
   this.bang.node.active=false;this.burst.node.active=false;
   this.summary.fontSize=this.progress.active?25:33;
   this.replay.string=this.progress.active?(this.progress.phase==='choice'?'选择强化':'再挑战'):'再来一局';
   this.summary.string='剩余弹珠    蓝方 '+this.counts[0].string+'   :   '+this.counts[1].string+' 红方';
   if(this.progress.active)this.summary.string=this.progress.wins+' 连胜 · 最高 '+this.progress.best+(this.progress.reward?' · 获得 '+this.progress.reward:result==='draw'?' · 平局，挑战结束':result==='red'?' · 挑战结束':' · 挑战继续');
   finish(g,this.title,this.summary,this.replay,result,this.t-this.turnTime,this.width,this.height,this.menu.depth('again'));
   return;
  }
  if(selected&&!this.menu.overCancel)this.effects(selected);
  if(this.picked){
   const b=this.picked,a=screen(world(b.x,b.y,R)),q=this.charge(),r=R*a.k+15;
   ring(a.x,a.y,r,black,16);ring(a.x,a.y,r,this.menu.overCancel?new Color(255,48,70):white,this.menu.overCancel?9:3);
   if(q){
    const length=Math.hypot(this.dx,this.dy);
    const tip=r+16;
    const ux=this.dx/length,uy=this.dy/length;
    const tx=a.x-mid+ux*tip,ty=cy-a.y-uy*tip;
    g.lineWidth=3;g.strokeColor=black;g.fillColor=white;
    g.moveTo(tx+ux*10,ty-uy*10);g.lineTo(tx-ux*7+uy*10,ty+uy*7+ux*10);
    g.lineTo(tx-ux*7-uy*10,ty+uy*7-ux*10);g.close();g.fill();g.stroke();
    const tint=q>.85?new Color(82,255,255):gold;
    g.lineWidth=10;g.strokeColor=tint;g.arc(a.x-mid,cy-a.y,r,Math.PI/2,Math.PI/2-q*this.match.limit*2*Math.PI,false);g.stroke();
    const ghost={...b,...this.velocity(b)};
    const copy=this.match.layout.map(p=>({...p}));
    const preview=[ghost];
    let dist=0,next=R+58,stop=false,bank=false;
    const touch=()=>{stop=true};
    for(let i=0;i<960&&!stop&&speed(ghost)>0&&dist<(this.progress.active?this.progress.aim:480);i++){
     advance(ghost,tick,this.match.wind,copy);if(ghost.fall)break;
     slide(copy);resolve(preview,copy,this.power===Skill.Steel?ghost:null,touch);
     if(stop&&!bank){
      const bounce=screen(world(ghost.x,ghost.y,R));
      ring(bounce.x,bounce.y,11,gold,4);
      bank=true;stop=false;next=dist+35;
     }
     for(const target of this.balls){
      if(target!==b&&!target.fall&&Math.hypot(ghost.x-target.x,ghost.y-target.y)<=2*R){stop=true;break}
     }
     dist+=speed(ghost)*tick;
     const p=screen(world(ghost.x,ghost.y,R));
     if(stop){ring(p.x,p.y,R*p.k,new Color(255,255,240,225),5);break}
     if(dist>=next){
      const size=8-3*dist/(this.progress.active?this.progress.aim:480);
      dot(p.x,p.y,size+2.5,black);dot(p.x,p.y,size,bank?gold:q>.7?tint:white);next+=29/p.k;
     }
    }
   }
  }
  // Small inked accent strokes stay outside the firing lane.
  const accent=(x:number,y:number,a:number,len:number)=>{
   const u=Math.cos(a),v=Math.sin(a);
   g.lineWidth=3;g.strokeColor=black;g.fillColor=gold;
   g.moveTo(x-mid,cy-y);g.lineTo(x-mid+u*len+v*5,cy-y-v*len+u*5);
   g.lineTo(x-mid+u*len-v*5,cy-y-v*len-u*5);g.close();g.fill();g.stroke();
  };
  for(let side=0;side<2;side++){
   const m=this.acting.player(side,this.t);
   const x=(side?838:836)+m.x,y=(side?197:869+(this.height-H)/2)+m.y;
   if(m.pose===Pose.Flinch||m.pose===Pose.Cheer){
    for(let i=0;i<3;i++){
     const a=-1.05+i*.43;
     accent(x+(side?91:143)+Math.cos(a)*12,y-36+Math.sin(a)*23,a,20+5*Math.sin(this.t*14+i));
    }
   }
   if(m.pose===Pose.Windup||m.pose===Pose.Flick){
    for(let i of [-1,1])for(let j=0;j<3;j++){
     const a=(i>0?0:Math.PI)+i*(j-1)*.42;
     accent(x+i*(side?105:162),y-20+(j-1)*23,a,18+10*Math.sin(this.t*36+j));
    }
   }
  }
  drawDeskImpact(g,this.bang,this.bumpSide,this.t-this.bumpTime);
  const age=this.t-this.hit;
  const strong=this.intensity>.55;
  this.burst.node.active=strong&&age<.34;
  if(!strong&&age<.18){
   ring(this.hx,this.hy,(6+age*125)*(.65+this.intensity),new Color(255,251,202,225*(1-age/.18)),3);
  }
  if(strong&&age<.34){
   let x=this.hx,y=this.hy,s=this.intensity*Math.min(1,age*40+.3,(.34-age)*8);
   const star=(r:number,c:Color)=>{
    g.fillColor=c;
    for(let i=0;i<22;i++){let a=i*Math.PI/11,q=r*s*(i%2?.49:1+.2*Math.sin(3*i)),u=x-mid+q*Math.cos(a),v=cy-y+q*Math.sin(a);
     if(i)g.lineTo(u,v);else g.moveTo(u,v)}
    g.close();g.fill()
   };
   star(64,black);star(55,gold);star(37,white);
   this.burst.string=this.t-this.impactTime<.34?(this.skill===Skill.Fire?'轰!':'铛!'):'砰!';this.burst.node.setPosition(x-mid+42,cy-y+95+age*145);this.burst.node.setScale(s,s,1);
   for(let i=0;i<5;i++)dot(x+Math.cos(i*2)*(65+age*135),y+Math.sin(i*2)*(58+age*125),6*s,white)
  }
 }
 // Keep the left spectator behind the freezer, including the loan release point.
 private spectatorOffset(i:number){
  if(this.menu.venue==='shop'&&i===0)return -64;
  return this.menu.venue==='yard'||this.menu.venue==='court'?110-i*17:0;
 }
 private cover(){
  const t=this.menu.homeTime;
  this.coverActors.forEach((draw,i)=>draw(challenger(i,t,this.extra)));
  const spots=[[267,718,79],[164,792,38],[334,814,26],[1405,718,79],[1508,792,38],[1338,814,26]];
  for(let i=0;i<6;i++){
   const b=this.balls[i], [x,y,r]=spots[i];
   if(!b.red)b.glass.setDesign(this.progress.equipped);
   b.glass.showcase(t,i);
   const size=r*490/(R*F);
   b.ball.setPosition((x-mid)*490/F,(cy-y)*490/F,-490);
   b.ball.setScale(size,size,size);
   b.ball.setRotationFromEuler(0,Math.sin(t*.8+i)*28,(i%3)*137.5);
   this.place(b.shade,x,y+r*.89,534,r/R);
   b.shade.setScale(r*534/(R*F),.48*r*534/(R*F),1);
  }
 }
 private applyEvent(id:Incident){
  this.noticeTime=this.t;this.notice=null;
  switch(id){
   case Incident.Teacher:
    this.match.beginPatrol();this.power=Skill.Normal;
    this.acting.patrol(this.t);this.sound.patrol(true);break;
   case Incident.Wind:
    this.match.beginWind();break;
   case Incident.Sweat:
    this.match.beginSweat();break;
   case Incident.Loan:{
    const spot=loanSpot(this.balls,this.match.layout);
    if(!spot)return;
    this.sender=chooseLender(lenders.length,this.sender);
    const b=this.borrowed=spot.ball as Ball;
    Object.assign(b,spot.pos,{vx:0,vy:0,rollX:0,rollY:0,spin:0,flash:0,dustDistance:0,drift:0});
    b.glass.reset(this.balls.indexOf(b));
    Quat.identity(b.rotation);
    this.notice=['借你一颗',(b.red?'红方':'蓝方')+' 获得一颗普通弹珠'];
    break;
   }
   case Incident.Sweep:
    this.notice=['值日生','正在清扫桌面'];
    this.sweepAge=0;this.sound.sweep();
    this.disturbance=this.moving=true;break;
   case Incident.Bump:
    this.notice=['桌子晃动','停稳后继续'];
    this.bumpTime=this.t;
    this.bumpSide=bump(this.balls,this.match.layout);
    this.sound.contact(1650,false);this.acting.impact(1,this.t,950,mid+this.bumpSide*400);
    this.disturbance=this.moving=true;break;
  }
 }
 private shiftDesk(dx:number){
  if(dx===this.displacement)return;
  this.displacement=dx;
  this.table.setPosition(dx,Math.abs(dx)*.32,0);
  this.table.angle=dx*.024;
  this.scenery.setProperty('params',new Vec4(-1,this.width,this.height,dx));
 }
 private playFlyIn(){
  const shot=flyIn(Math.min(1,this.duelTime/sweepTime)*faceOffDuration,this.focusX);
  // Pan and zoom about the original eye so the painted ground and the 3D rim stay registered.
  if(this.menu.venue==='court'||this.menu.venue==='yard')this.lens.node.setPosition(0,0,0);
  else this.lens.node.setPosition(shot.x,shot.y,shot.z);
  this.lens.node.setRotationFromEuler(shot.pitch,shot.yaw,shot.roll);
  this.lens.fov=360/Math.PI*Math.atan(this.height*.5/(F*shot.zoom));
 }
 update(dt:number){
  if(!this.ready)return;
  dt=Math.min(.05,dt);
  this.fitScreen();
  const w=view.getVisibleSize().width;
  if(this.width!==w||this.height!==view.getVisibleSize().height){this.width=w;this.extra=(w-W)/2;this.height=view.getVisibleSize().height;
   if(typeof wx!=='undefined'&&wx.getMenuButtonBoundingClientRect&&wx.getWindowInfo){
    const menu=wx.getMenuButtonBoundingClientRect();
    this.redShift=Math.max(0,1658+this.extra-menu.left*w/wx.getWindowInfo().windowWidth);
   }
   this.menu.resize(w,this.height);
   this.lens.fov=360/Math.PI*Math.atan(this.height*.5/F);
   this.panorama.setScale(3400/F*w/W,3400/F*this.height/H,1);
   this.scenery.setProperty('params',new Vec4(-1,w,this.height,this.displacement));
  }
  this.menu.update(dt);
  if(this.menu.home||this.menu.settings||this.menu.modal){
   if(this.menu.home)this.cover();
   this.sound.menu(dt);return;
  }
  if(this.teacher.active){
   this.teacher.update(dt);
   if(!this.teacher.active){
    this.applyEvent(this.teacher.incident);
   }
   return;
  }
  this.t+=dt;
  this.shiftDesk(deskKick(this.t-this.bumpTime,this.bumpSide));
  if(this.duelTime<0&&!this.borrowed&&this.match.side&&!this.moving&&!this.match.result)this.computer();
  const inFlight=this.moving;
  this.remainder+=dt;
  while(this.remainder>=tick){if(this.moving||this.match.wind)this.step();this.remainder-=tick}
  if(inFlight)this.drawSupplies();
  else if(this.spinningTop){
   Quat.fromAxisAngle(this.delta,this.normal,this.t*5);
   this.spinningTop.setRotation(this.delta);
  }
  if(inFlight&&!this.moving){
   const patrol=this.match.patrolling;
   const shot=!this.disturbance;
   if(this.sweeping){
    this.match.layout=[];this.drawSupplies();
    this.noticeTime=this.t;this.notice=['清扫完毕','桌面已清空，放手一击！'];
   }
   this.disturbance=false;
   this.cast=null;this.skill=0;this.match.settle(this.balls,shot);
   if(shot)this.gainTime=this.t;
   if(patrol&&!this.match.patrolling){
    this.acting.leave(this.t);this.sound.patrol(false);
   }
   if(shot&&!this.match.result&&this.match.side===this.match.first){
    const id=this.events.draw(this.match.round,this.balls,this.match.layout);
    if(id!==null)this.teacher.play(id);
   }
   this.turnTime=this.t;this.aimTime=-1;this.heavy=null;
  }
  if(this.match.result&&this.progress.active&&this.progress.phase==='battle')this.progress.finish(this.match.result);
  if(!this.moving&&this.displacement)this.shiftDesk(0);
  this.drawChalk();
  let fastest=0;
  for(const b of this.balls){
   const age=this.t-this.noticeTime;
   if(this.borrowed===b){
    if(age>=releaseAt&&age-dt<releaseAt)this.sound.toss();
    contacts.forEach((at,i)=>{
     if(age>=at&&age-dt<at){this.sound.bounce(i);b.flash=.54/(i+1)}
    });
    if(loanFlight(age,b.red).done){
     b.fall=0;this.borrowed=null;this.noticeTime=this.t;
    }
   }
   const loan=this.borrowed===b;
   b.ball.active=loan?age>=.09:b.fall<.42;b.shade.active=!b.fall;
   if(!b.ball.active)continue;
   const point=loan?this.loanPoint(b,age):world(b.x,b.y,R);
   if(!loan)point.y-=b.fall*b.fall*2600;
   b.ball.setPosition(point);
   if(loan)b.ball.setRotationFromEuler(0,Math.max(0,age-releaseAt)*720/(contacts[2]-releaseAt),0);
   else b.ball.setRotation(b.rotation);
   const size=loan?.72+.28*loanFlight(age,b.red).travel:1-b.fall*1.4;
   b.ball.setScale(size,size,size);
   b.flash=Math.max(0,b.flash-dt*6);
   const drift=this.match.wind?b.drift:0;
   b.glass.roll(dt,b.rollX+drift,b.rollY,loan?12:b.spin,b.flash,b===this.cast?this.skill:b===this.picked?this.power:0);
   const gy=-.6*point.y+.8*(point.z+D);
   if(loan)b.shade.active=age>=releaseAt&&gy>-442;
   // Project along the desk normal. A small lift keeps the quad above the wood.
   b.shade.setPosition(world(point.x,gy,1.2));
   const height=loan?Math.max(0,.8*point.y+.6*(point.z+D)-R):0;
   const spread=1+Math.min(.85,height/260);
   b.shade.setScale(spread,spread,1);
   const v=speed(b);
   if(!b.fall)fastest=Math.max(fastest,v);
  }
  this.sound.update(this.t,fastest);
  for(let side=0;side<2;side++){
   const motion=this.wiping?wipingPlayer(this.t-this.noticeTime,side):this.acting.player(side,this.t);
   if(this.match.result){
    const won=this.match.result===(side?'red':'blue');
    motion.pose=this.match.result==='draw'?Pose.Worry:won?Pose.Cheer:Pose.Loss;
    if(won)motion.y-=Math.abs(Math.sin((this.t-this.turnTime)*5))*16;
   }
   // Keep the throwing hand clear of the near screen edge.
   if(!side && motion.pose===Pose.Flick)motion.y-=18;
   if(side)this.actors[side](motion);
   else this.actors[side]({...motion,y:motion.y+(this.height-H)/2});
   this.actors[side+2]({pose:motion.pose,x:side?-this.redShift:0,y:motion.y*.06,angle:motion.angle*.25});
  }
  this.audience.forEach((draw,i)=>{
   const pose=this.borrowed?lendPose(this.t-this.noticeTime,i,this.sender):this.acting.fan(i,this.t);
   draw({...pose,x:pose.x+this.spectatorOffset(i)});
  });
  if(this.duelTime>=0){
   const prev=duelBeat(this.duelTime);
   this.duelTime+=dt;
   this.playFlyIn();
   if(this.duelTime<sweepTime){this.g.clear();return}
   if(this.duelTime<duelDuration){
    const beat=duelBeat(this.duelTime);
    if(beat>=0&&beat!==prev)this.sound.countIn(beat);
    this.faceOff.draw(this.duel,this.duelTime,this.width,this.height);
    return;
   }
   this.duelTime=-1;
   this.faceOff.hide();
   this.turnTime=this.t;
   this.menu.setCinematic(false);
   for(const n of this.arenaUI)n.active=true;
  }
  this.renderHud();
 }
}
