import {recallPose,recallDuration,touchdown,liftOff} from './Recall';
import {Sidelines} from './Spectators';
import {Light,SkillArt,rivalInk} from './SkillArt';
import {Strike,closeUpBeat,closeUpDuration} from './Strike';
import {drawStrike,drawCloseUp} from './StrikeArt';
import {homePieces,homePose,homeBall,homeZoom} from './HomeArt';
import {Pull,cancelRadius,fullPull as pull} from './Pull';
import {AimArt,animateAim,drawAim,originRing,teachPull} from './ComicAim';
import {RivalTalk} from './RivalLines';
import {rageFire} from './ComicScene';
import {characters} from './Characters';
import {loadBacks,loadPortraits,loadCast,loadScenery,venueBundle} from './ChapterAssets';
import {Glass,CoreMeshes,rewardDesign} from './Glass';
import {Progression,seniorSlot,chapter,chapters,chapterIndex} from './Progression';
import {FaceOff} from './FaceOff';
import {skillColors,marbleCount,skillTile,readySkill,skillX,skillY} from './ComicControls';
import {turnBanner,Notice} from './TurnBanner';
import {finish} from './Finish';
import {drawSweep} from './Sweep';
import {drawWipe,wipingPlayer} from './Wipe';
import {wipeDuration} from './Incidents';
import {drawLoan,hand,lenders,lendPose} from './Loan';
import {loanFlight,contacts,releaseAt,sweepBatch,sweepProps,sweepDuration} from './Incidents';
import {drawDeskImpact} from './DeskImpact';
import {drawCrosswind} from './Crosswind';
import {Events,Incident,bump,deskKick,chooseLender,loanSpot,sweatFactor} from './Incidents';
import {Teacher} from './Teacher';
import {schoolSupplies} from './Stationery';
import {Menu,GameButton} from './Menu';
import {Sound} from './Sound';
import {insetBall,toss,Match,Planner,Skill,names,maxSpeed,rageFull} from './Match';
import { _decorator, game, Game, Component, Quat, Node, Camera, Rect, MeshRenderer, Material, EffectAsset, resources,
 Texture2D, primitives, utils, Vec3, Vec4, Layers, view, ResolutionPolicy, Graphics, Color, UITransform, Label, input, Input, EventTouch, sys } from 'cc';
declare const wx: {vibrateShort?:(options:{type:'light',fail:()=>void})=>void,getMenuButtonBoundingClientRect?:()=>{left:number},getWindowInfo?:()=>{windowWidth:number}};
import {Acting,gesture,celebrate,Motion,Pose,duelDuration,duelBeat,sweepTime,challenger,flyIn,faceOffDuration} from './Acting';
import {Venue,Body,advance,inPuddle,resolve,opening,maxTeam,deskDepth,slide,movingProps,bookColor,Prop,R,tick,speed} from './Dynamics';
const {ccclass}=_decorator;
const W=1672,H=941,F=1310,D=deskDepth,mid=W/2,cy=H/2;
// Project the painted desk onto an inclined plane. Units along its length and width are equal.
function desk(x:number,y:number){
 const d=D/(1+(y-cy)/(.75*F));return {x:(x-mid)*d/F,y:(D-d)*1.25};
}
function world(x:number,y:number,h=0){return new Vec3(x,-.6*y+.8*h,-D+.8*y+.6*h)}
function screen(p:Vec3){return {x:mid-F*p.x/p.z,y:cy+F*p.y/p.z,k:-F/p.z}}
function skillSpot(b:{x:number,y:number},r=R){
 const k=F/(D-.8*b.y-.6*r);
 return {x:b.x*k,y:(-.6*b.y+.8*r)*k,r:r*k};
}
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
type Ball=Body & {red:number,ball:Node,shade:Node,shadow:Material,light:Vec4,glass:Glass,rotation:Quat,flash:number,dustDistance:number,waterDistance:number,drift:number};
const dead=12,guideKey='marbles.firstShot.v1';
function needsGuide(){
 try{return !sys.localStorage.getItem(guideKey)}catch{return true}
}
const trailCapacity=36,impactCapacity=28;
@ccclass('Marbles')
export class Marbles extends Component{
 private ink:EffectAsset;private root:Node;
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
 private swept:Prop[]=[];
 private stageTag:Label;
 // Separate from noticeTime: incidents use that clock for physics and input locks.
 private perkWord:Label;
 private perkTime=-10;
 private perkRank=0;
 private perk(text:string,rank=1){
  if(this.t-this.perkTime<.72&&rank<=this.perkRank)return;
  this.perkTime=this.t;this.perkRank=rank;
  this.perkWord.string=text;
 }
 private speech:Label;
 private talk=new RivalTalk();
 private slow=0;
 private slowed=false;
 private speechUntil=0;
 private sizes=[0,0];
 private bumpTime=-10;
 private bumpSide=1;
 private displacement=0;
 private notice:Notice=null;
 private noticeTime=-10;
 private dragTime=0;
 private pullGesture=new Pull();
 private learning=needsGuide();
 private instruction:Label;
 private readyAt=[-10,-10];
 private wasReady=[false,false];
 private deniedAt=[-10,-10];
 private borrowed:Ball=null;
 private supplies:MeshRenderer[]=[];
 private models=new Map<string,ReturnType<typeof utils.createMesh>>();
 private propPaint:Material[]=[];
 private yard:Material;
 private yardShadow:Material;
 private deskPaint:Material;
 private daylight=new Vec4();
 private summer=new Vec4(247,636,0,-1);
 private topAngle=0;
 private tilt=new Quat();
 private cups:{prop:Prop,tea:Vec4,vx:number,vy:number}[]=[];
 private sports:Material;
 private sportsShadow:Material;
 private water=new Vec4();
 private courtRegistration=new Vec4(233,640,0,1);
 private rollingProps=new Map<Prop,{x:number,y:number,angle:number,rotation:Quat}>();
 private readonly wakes=['wakeA','wakeB','wakeC'];
 private wakeIndex=0;
 private normal=new Vec3(0,-.8,-.6);
 private sender=-1;
 private duel:ReturnType<typeof toss>;
 private duelTime=-1;
 private portraits:Node[]=[];

 private focusX=0;
 private faceOff:FaceOff;
 private arenaUI:Node[]=[];
 private coverActors:((m:Motion)=>void)[]=[];
 private rivalSlot:number=seniorSlot;
 private rivalSheets=new Map<number,Texture2D>();
 private actors:((m:Motion)=>void)[]=[];
 private sidelines:Sidelines;
 private audience:((m:Motion)=>void)[]=[];
 private redShift=0;
 private startX=0;private startY=0;private remainder=0;
 private strike=new Strike();
 private materialHit=false;
 private mirror=new Vec4();
 private reflectNearest(b:Ball){
  let closest:Ball=null,limit=250*250;
  for(const other of this.balls){
   if(other===b||other.fall)continue;
   const d=(b.x-other.x)**2+(b.y-other.y)**2;
   if(d<limit){limit=d;closest=other}
  }
  const dx=closest?closest.x-b.x:0,dy=closest?closest.y-b.y:0;
  this.mirror.set(dx,-.6*dy,.8*dy,closest?(closest.red?R:-R):0);
  b.glass.mat.setProperty('nearby',this.mirror);
 }
 private get usesMaterialImpact(){return this.skill===Skill.Steel||this.skill===Skill.Split}
 private closeUp:{ball:Ball,age:number,travel:number}=null;
 private moving=false;
 private delta=new Quat();private axis=new Vec3();
 private pool:Ball[]=[];
 // Render-only satellites. Identity is stable even when the other one disappears.
 private satellites:{light:Vec4,body:Match['shards'][number],ball:Node,shade:Node,glass:Glass,shadow:Material,rotation:Quat,old:Quat,x:number,y:number}[]=[];
 private balls:Ball[]=[];private g:Graphics;private banner:Label[];private counts:Label[]=[];private rageWords:Label[]=[];
 private status:Graphics;
 private statusKey='';
 private guide:Graphics;
 private lastAim:{ball:Ball,dx:number,dy:number,power:Skill,cancel:boolean,art:AimArt,fullAt:number}=null;
 private t=0;private match=new Match();
 private ai:Planner=null;private aimTime=-1;private turnTime=0;
 private title:Label;private summary:Label;private replay:Label;
 private picked:Ball=null;private power=Skill.Normal;
 private returning:{ball:Ball,from:{x:number,y:number},at:number}=null;
 private cast:Ball=null;private skill=Skill.Normal;private fired=-10;
 private impactTime=-10;
 private windWord:Label;
 private deficits:Label[]=[];
 private buttons:Label[]=[];private callout:Label;
 private dx=0;private dy=0;private extra=0;
 private gainTime=-10;
 private awakening=-10;
 private cores:CoreMeshes;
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
  resources.load(['Inked','Glass','Court','Courtyard','Yearbook'],EffectAsset,(err,effects)=>{if(err)throw err;this.ink=effects[0];
   resources.load(['room/texture','home-classroom/texture','home-art/texture'],Texture2D,(err,images)=>{
    if(err)throw err;
    this.sports=new Material();this.sports.initialize({effectAsset:effects[2]});
    this.sportsShadow=new Material();this.sportsShadow.initialize({effectAsset:effects[2],technique:1});
    this.yard=new Material();this.yard.initialize({effectAsset:effects[3]});
    this.yardShadow=new Material();this.yardShadow.initialize({effectAsset:effects[3],technique:1});
    this.init(images[0],effects[1],effects[4],images[1],images[2]);
   });
  });
 }
 private backgrounds=new Map<Venue,Texture2D>();
 private sceneryJobs=new Map<Venue,Promise<void>>();
 private backs=new Map<number,Texture2D>();
 private async prepareBacks(group:number){
  if(this.backs.has(group))return;
  const sheet=await loadBacks(group);
  if(this.isValid)this.backs.set(group,sheet);
 }
 private faces:Texture2D;
 private async portraitSheet(group:number){
  if(!group){await this.prepareCast();return this.faces}
  if(!this.rivalSheets.has(group)){
   const sheet=await loadPortraits(chapters[group].venue);
   if(this.isValid&&!this.rivalSheets.has(group)){
    this.rivalSheets.set(group,sheet);this.registerEyes(sheet,group);
   }
  }
  return this.rivalSheets.get(group);
 }
 private registerEyes(sheet:Texture2D,group:number){
  const venue=chapters[group].venue;
  const centers=venue==='court'?[.47,.53,.50,.46,.413]:venue==='yard'?[.47,.44,.47,.45,.42]:[];
  this.faceOff?.addEyes(sheet,group*seniorSlot+1,centers);
 }
 private prepareScenery(venue:Venue){
  if(this.backgrounds.has(venue))return Promise.resolve();
  const pending=this.sceneryJobs.get(venue);
  if(pending)return pending;
  const job=loadScenery(venue).then(([image,rivals,surfaces])=>{
   if(!this.isValid)return;
   const group=chapters.findIndex(c=>c.venue===venue);
   if(rivals&&!this.rivalSheets.has(group)){
    this.rivalSheets.set(group,rivals);
    this.registerEyes(rivals,group);
   }
   if(venue==='court')this.sports.setProperty('mainTexture',image);
   if(venue==='yard'){
    this.yard.setProperty('mainTexture',image);
    this.yard.setProperty('surfaces',surfaces);
   }
   this.backgrounds.set(venue,image);
  });
  this.sceneryJobs.set(venue,job);
  const clear=()=>this.sceneryJobs.delete(venue);
  job.then(clear,clear);
  return job;
 }
 private material(tex:Texture2D,mode=0,red=0){
  const m=new Material();m.initialize({effectAsset:this.ink,technique:mode>=2&&mode<4?1:0});
  if(tex)m.setProperty('mainTexture',tex);
  m.setProperty('params',new Vec4(mode,red,0,1));return m;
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
 private cel(name:string,tex:Texture2D,rows:number,start:number,stride:number,x:number,y:number,size:number,d:number,badge=-1,rival=false){
  const mat=this.material(tex,4);
  const n=this.plane(name,mat,size/2,size/2);
  const rear=name==='Blue player',player=name==='Blue challenger'||name==='Blue mood';
  let frame=-1,current=tex;
  return (m:Motion)=>{
   const role=rear?this.match.character:rival?this.rivalSlot:player?this.progress.character:0;
   const group=role?chapterIndex(role):0;
   const useBack=rear&&role>0;
   const texture=useBack?this.backs.get(group):group?this.rivalSheets.get(group):tex;
   if(!texture){n.active=false;return}
   if(name==='Blue challenger')n.active=true;
   if(current!==texture){
    current=texture;frame=-1;
    mat.setProperty('mainTexture',texture);
   }
   // Front sheet 0 starts with the hero. Every new rear sheet starts at the first opponent.
   const local=useBack||group?(role-1)%seniorSlot:role;
   const id=(role?local*8:start)+m.pose*stride;
   if(id!==frame){mat.setProperty('params',new Vec4(badge<0?4:5,id,useBack||group?seniorSlot*2:rows,Math.max(badge,0)));frame=id}
   const angle=m.angle*Math.PI/180;
   // Keep the head behind the near rim, but show shoulders and lifted arms on the smaller cels.
   const scale=useBack ? .74 : 1;
   const arm=badge<0?size*scale*(useBack ? .45 : .33):0;
   let anchorY=y+m.y;
   if(useBack){
    // A raised arm pulls the shoulder up. Keep the hem below the viewport even at full tilt.
    const hem=this.height/2+cy-arm+75*Math.abs(Math.sin(angle));
    anchorY=Math.max(hem,anchorY-46);
   }
   n.angle=m.angle;
   this.place(n,x+m.x-arm*Math.sin(angle),anchorY+arm*(1-Math.cos(angle)),d,scale);
   if(name==='Blue challenger')n.setScale(-d/F,d/F,1);
  }
 }
 private players:Node[]=[];
 private castJob:Promise<void>;
 private prepareCast(){
  if(!this.castJob)this.castJob=loadCast().then(({faces,fans,teacher,incidents,gestures})=>{
   if(!this.isValid)return;
   this.faces=faces;
   // Two rows per character, followed by the player’s rear poses.
   const rows=(seniorSlot+2)*2;
   const coverStart=this.root.children.length;
   this.coverActors=[this.cel('Blue challenger',faces,rows,0,1,305,462,558,710),
    this.cel('Red challenger',faces,rows,0,1,1367,462,558,710,-1,true)];
   this.portraits=this.root.children.slice(coverStart);
   const fieldStart=this.root.children.length;
   const blue=this.cel('Blue player',faces,rows,(seniorSlot+1)*8,1,836,902,345,380);
   const red=this.cel('Red player',faces,rows,0,1,838,198,214,2150,-1,true);
   const badgeStart=this.root.children.length;
   const badgeB=this.cel('Blue mood',faces,rows,0,1,90,81,154,300,0);
   const badgeR=this.cel('Red mood',faces,rows,0,1,1582,81,154,300,1,true);
   this.arenaUI.push(...this.root.children.slice(badgeStart));
   this.actors=[blue,red,badgeB,badgeR];
   this.audience=lenders.map(({x,y,size},i)=>this.cel('Classmate '+i,fans,4,i,4,x,y,size,2400+i*45));
   this.players=this.root.children.slice(fieldStart);
   for(const n of this.players)n.active=false;
   this.faceOff=new FaceOff(this.node,faces,gestures);
   this.rivalSheets.forEach((sheet,group)=>this.registerEyes(sheet,group));
   this.teacher=new Teacher(this.node,teacher,incidents);
   this.cover();
  }).catch(error=>{this.castJob=null;throw error});
  return this.castJob;
 }
 private init(room:Texture2D,glassEffect:EffectAsset,yearbook:EffectAsset,backdrop:Texture2D,art:Texture2D){
  this.backgrounds.set('classroom',room);
  this.root=new Node('Classroom 3D');this.root.parent=this.node.scene;
  const camera=new Node('Table camera');camera.parent=this.root;
  const cam=camera.addComponent(Camera);this.lens=cam;cam.visibility=Layers.Enum.DEFAULT;cam.near=10;cam.far=5000;cam.priority=0;
  this.cores=new CoreMeshes(cam);
  cam.fov=360/Math.PI*Math.atan(cy/F);
  const wood=this.deskPaint=this.material(room,-2);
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
  this.createCover(backdrop,art);
  const fieldStart=this.root.children.length;
  // Near desk edge covers the audience waistlines as they lean over it.
  const deskLip=[220,325,288,319,341,294,416,295,421,283,724,283,724,448,220,448];
  const freezerLip=[145,267,329,267,330,319,379,348,420,283,724,283,724,448,145,448];
  const lips=[deskLip,freezerLip].map(lip=>this.mesh('Spectator desk lip',wood,lip.reduce((v,a,i)=>{if(!(i%2))v.push((a-mid)*2060/F,(cy-lip[i+1])*2060/F,-2060);return v},[] as number[]),lip.map((v,i)=>v/(i%2?H:W)),cut(lip)));
  const hudStart=this.node.children.length;
  this.burst=this.label(0,0,69);this.burst.color=new Color(255,228,87);this.burst.node.angle=12;
  const layer=(name:string)=>{
   const node=new Node(name);node.layer=Layers.Enum.UI_2D;node.parent=this.node;
   node.addComponent(UITransform);return node.addComponent(Graphics);
  };
  this.status=layer('Scores and skills');
  this.guide=layer('Aim guide');
  this.g=layer('Events and sparks');
  this.instruction=this.label(mid,0,36);
  this.instruction.node.active=false;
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
  this.deficits=skillX.map(x=>this.label(x,skillY-85,23));
  this.buttons=skillX.map(x=>{
   const l=this.label(x,skillY,29);l.isItalic=true;l.outlineWidth=2;return l;
  });
  this.perkWord=this.label(188,230,28);this.perkWord.isItalic=true;this.perkWord.node.active=false;
  this.stageTag=this.label(180,187,23);this.stageTag.isItalic=true;
  this.speech=this.label(1170,183,27);this.speech.enableOutline=false;
  this.callout=this.label(1110,83,40);this.callout.node.angle=6;
  this.title=this.label(mid,383,104);this.title.isItalic=true;this.title.outlineWidth=9;
  this.summary=this.label(mid,477,33);
  this.replay=this.label(mid,587,43);this.replay.string='再来一局';this.replay.outlineWidth=0;this.replay.color=new Color(53,26,16);
  const hud=this.node.children.slice(hudStart);
  this.arenaUI.push(...hud.filter(n=>n!==this.g.node));
  const sphere=utils.createMesh(primitives.sphere(R,{segments:40}));
  for(let i=0;i<(maxTeam+1)*2;i++){
   const red=+(i>maxTeam);
   let ball=new Node(red?'Ruby':'Lagoon');ball.parent=this.root;
   let renderer=ball.addComponent(MeshRenderer);renderer.mesh=sphere;
   const surface=new Glass(glassEffect,room,false,renderer,this.cores);
   const shadow=this.material(null,2);
   this.pool.push({ball,shadow,light:new Vec4(2,0,0,0),shade:this.plane('Contact shadow',shadow,2.4*R,2.4*R),x:0,y:0,vx:0,vy:0,red,glass:surface,fall:0,
    rotation:new Quat(),rollX:0,rollY:0,spin:0,flash:0,dustDistance:0,waterDistance:-1,drift:0});
  }
  const field=this.root.children.slice(fieldStart);
  // Preserve the menu visibility list before grouping the moving parts.
  for(const b of this.pool){b.ball.parent=this.table;b.shade.parent=this.table}
  for(let i=0;i<2;i++){
   const ball=new Node('Amber satellite');ball.parent=this.table;
   const renderer=ball.addComponent(MeshRenderer);renderer.mesh=sphere;
   const glass=new Glass(glassEffect,room,false,renderer,this.cores);
   glass.setDesign('glass');glass.roll(0,0,0,0,0,Skill.Split);
   const shadow=this.material(null,2);
   shadow.setProperty('params',new Vec4(2,9,i?1:-1,.15));
   const shade=this.plane('Amber focus',shadow,2.4*R,2.4*R);shade.parent=this.table;
   ball.active=shade.active=false;
   this.satellites.push({light:new Vec4(),body:null,ball,shade,glass,shadow,rotation:new Quat(),old:new Quat(),x:0,y:0});
  }
  // Pool outside the menu visibility group so hidden puffs stay hidden.
  for(let i=0;i<trailCapacity+impactCapacity;i++){
   const mat=this.material(null,3.25);
   const node=this.plane('Table particle',mat,1,1);node.parent=this.table;node.active=false;
   this.particles.push({node,mat,params:new Vec4(3.25,0,0,0),born:0,x:0,y:0,size:0,opacity:0,dx:0,dy:0,life:0,lift:0});
  }
  const show=(home:boolean)=>{
   this.homeRoot.active=home;
   for(const n of this.portraits)n.active=home;
   for(const n of field)n.active=!home;
   for(const n of this.players)n.active=!home;
   lips[0].active=!home&&this.menu.venue==='classroom';
   lips[1].active=!home&&this.menu.venue==='shop';
   for(const n of hud)n.active=!home;
   if(home)this.g.clear();
   this.reset(home);
  };
  this.menu=new Menu(this.node,this.sound,show,(x,y)=>this.gameHit(x,y),key=>this.gameClick(key),this.progress,glassEffect,room,this.cores,sphere,this.backgrounds,venue=>{
   const environment=this.backgrounds.get(venue);
   // Painted left/right endpoints of the back and front rims (2043 x 770).
   const rims=venue==='court'?new Vec4(677,1356,425,1608):
    venue==='yard'?new Vec4(648,1344,419,1579):new Vec4();
   const vertical=venue==='court'?this.courtRegistration:
    venue==='yard'?this.summer:new Vec4(0,0,venue==='shop'?11:0,0);
   for(const mat of [wood,this.scenery]){
    mat.setProperty('mainTexture',environment);
    mat.setProperty('rims',rims);
    mat.setProperty('registration',vertical);
   }
   for(const b of this.satellites)b.glass.setEnvironment(environment,rims,vertical);
   for(const b of this.pool)b.glass.setEnvironment(environment,rims,vertical);
  },async venue=>{
   const selected=this.progress.character;
   const group=selected?chapterIndex(selected):0;
   await Promise.all([this.prepareScenery(venue),this.prepareCast(),this.cores.prepare(this.progress.equipped),
    selected?this.prepareBacks(group):null,
    group&&chapters[group].venue!==venue?this.portraitSheet(group):null]);
  },yearbook,group=>this.portraitSheet(group),()=>this.match);
  this.cores.prepare(this.progress.equipped).catch(error=>console.warn('Cover texture unavailable',error));
  show(true);this.cover();this.ready=true;
  // Let the cover render before warming the case and match bundles.
  this.scheduleOnce(()=>{
   this.cores.prepare().catch(error=>console.warn('Collection preload failed',error));
   this.prepareCast().catch(error=>console.warn('Character preload failed',error));
   if(this.progress.character>seniorSlot)this.portraitSheet(chapterIndex(this.progress.character)).catch(error=>console.warn('Portrait unavailable',error));
   if(this.progress.resumable)this.preloadNextChapter();
  },0);
  game.on(Game.EVENT_HIDE,this.interruptTouch,this);
  input.on(Input.EventType.TOUCH_START,this.press,this);input.on(Input.EventType.TOUCH_MOVE,this.move,this);
  input.on(Input.EventType.TOUCH_END,this.release,this);input.on(Input.EventType.TOUCH_CANCEL,this.cancel,this);
 }
 onDestroy(){
  this.lights.forEach(l=>l.mat.destroy());
  for(const b of this.satellites){b.glass.destroy();b.shadow.destroy()}
  game.off(Game.EVENT_HIDE,this.interruptTouch,this);
  input.off(Input.EventType.TOUCH_START,this.press,this);
input.off(Input.EventType.TOUCH_MOVE,this.move,this);
input.off(Input.EventType.TOUCH_END,this.release,this);
input.off(Input.EventType.TOUCH_CANCEL,this.cancel,this);this.root?.destroy();this.homeMaterials.forEach(m=>m.destroy());this.yard?.destroy();this.yardShadow?.destroy();this.sports?.destroy();this.sportsShadow?.destroy();this.pool.forEach(b=>{b.glass.destroy();b.shadow.destroy()});this.menu?.destroy();this.cores?.destroy();this.particles.forEach(p=>p.mat.destroy());this.models.forEach(mesh=>mesh.destroy());this.propPaint.forEach(mat=>mat.destroy())}
 private preloadNextChapter(){
  const {group,stage}=this.progress,next=chapters[group+1];
  if(next&&stage>=(group+1)*seniorSlot-1)
   venueBundle(next.venue).catch(error=>console.warn(next.title+'预加载失败',error));
 }
 private reset(home=false){
  this.endCloseUp(!home);this.strike.reset();
  // Keep the same character through the end animation even after finish() increments wins.
  const run=this.progress,stage=run.active&&!home?run.stage:0;
  this.talk=new RivalTalk();this.slow=0;this.slowed=false;this.speechUntil=0;this.swept=[];
  this.rivalSlot=stage||seniorSlot;
  this.sidelines=new Sidelines(this.menu.venue,this.t,stage);
  if(stage)this.preloadNextChapter();
  // A resumed final can lack the middle chapters. Never block the match on the group photo.
  if(stage===chapter.length)for(let i=1;i<chapters.length-1;i++)
   this.portraitSheet(i).catch(error=>console.warn('Optional class photo unavailable',error));
  this.instruction.node.active=false;
  this.wasReady.fill(false);this.readyAt.fill(-10);this.deniedAt.fill(-10);
  this.statusKey='';this.status.clear();this.guide.clear();this.lastAim=null;
  this.faceOff?.setRival(this.rivalSlot,home?0:run.character);
  this.menu.setAim();
  const previous=this.match.layout;
  this.sweepAge=0;this.swish.node.active=this.loanWord.node.active=this.wipeWord.node.active=false;
  this.awakening=-10;this.sound.reset();this.bumpTime=-10;this.shiftDesk(0);this.bang.node.active=false;
  this.teacher?.reset();this.disturbance=false;this.noticeTime=-10;this.notice=null;this.borrowed=null;this.perkTime=-10;
  for(const puff of this.particles)puff.node.active=false;
  for(const b of this.satellites){b.body=null;b.ball.active=b.shade.active=false}
  this.returning=null;this.clearLights();this.skillArt.reset();this.zapTime=-10;
  this.cast=null;this.skill=0;this.fired=this.impactTime=-10;
  this.acting=new Acting(home?0:run.character,this.rivalSlot);this.remainder=0;this.moving=false;
  this.touch=-1;this.heavy=null;this.events.friendly=this.progress.active?this.progress.friendly:0;this.duel=home?null:toss();
  this.match=new Match(this.duel?.first,stage?{...run.levels}:{},stage?run.level.accuracy:.078,stage,Math.random,home?0:run.character,[...run.loadout]);
  this.events.reset(this.menu.venue!=='classroom',stage,!!this.match.boosts.support);
  this.ai=null;this.aimTime=-1;this.turnTime=this.t;this.power=0;this.picked=null;
  const start=home?null:opening(previous,Math.random,this.menu.venue,stage?run.level.count:0,!!this.match.boosts.extra,stage);
  if(start){this.sizes=start.teams.map(team=>team.length);this.match.startRack(this.sizes[1])}
  this.match.layout=start?start.layout:previous;
  this.rollingProps.clear();this.previous.clear();
  this.cups=[];
  if(start&&this.menu.venue==='yard'){
   this.topAngle=0;this.daylight.y=0;
   // Place the cut half where a tall whole melon would hide the most marbles.
   const melons=start.layout.filter(p=>p.kind==='melon');
   const overlap=(p:Prop)=>{
    const a=screen(world(p.x,p.y,p.r));
    let occlusion=0;
    for(const team of start.teams)for(const b of team){
     if(b.y>=p.y)continue;
     const q=screen(world(b.x,b.y,R));
     occlusion+=Math.max(0,a.k*p.r+q.k*R-Math.hypot(a.x-q.x,a.y-q.y));
    }
    return occlusion;
   };
   melons.sort((a,b)=>overlap(a)-overlap(b)||a.y-b.y);
   for(const melon of melons.slice(0,-1))melon.tint=1;
   for(const prop of start.layout)if(prop.kind==='cup')
    this.cups.push({prop,tea:new Vec4(prop.x,prop.y,-5,0),vx:0,vy:0});
  }
  if(start&&this.menu.venue==='court'){
   const p=start.layout.find(item=>item.kind==='puddle');
   this.water.set(p.w,p.h,p.r,this.t);
   for(const key of this.wakes)this.sports.setProperty(key,new Vec4(0,0,-1,0));
   this.wakeIndex=0;
  }
  // Keep the cover flat. Each rolling core tints a different part of the focus.
  const caustic=home?0:rewardDesign(this.progress.equipped);
  this.balls=[];
  this.pool.forEach((b,i)=>{
   b.light.set(2,b.red?0:caustic,0,0);
   b.shadow.setProperty('params',b.light);
   const slot=i%(maxTeam+1);
   const pos=start?.teams[b.red][slot];
   b.ball.active=b.shade.active=home?slot===0:!!pos;
   if(!b.ball.active)return;
   this.balls.push(b);
   Object.assign(b,pos,{vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0,flash:0,dustDistance:0,waterDistance:-1,drift:0});
   // The local Y axis of the shadow follows the slope of the playing surface.
   b.shade.setRotationFromEuler(home?0:-Math.atan2(.8,.6)*180/Math.PI,0,0);
   b.glass.setDesign(b.red?'ruby':this.progress.equipped);b.glass.reset(slot);
   Quat.fromEuler(b.rotation,0,0,slot*137.5);
  });
  if(home)for(const model of this.supplies)model.node.active=false;
  else {
   if(this.menu.venue==='yard')this.updateYard(0,true);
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
 // Keep the final two physics samples for drawing between ticks. Never feed
 // interpolated positions back into collisions, the planner or the next shot.
 private previous=new Map<Body|Prop,{x:number,y:number,fall:number,angle:number,rotation?:Quat}>();
 private rememberStep(){
  for(const b of this.balls){
   let old=this.previous.get(b);
   if(!old){old={x:0,y:0,fall:0,angle:0,rotation:new Quat()};this.previous.set(b,old)}
   old.x=b.x;old.y=b.y;old.fall=b.fall;
   Quat.copy(old.rotation,b.rotation);
  }
  for(const p of this.match.layout){
   let old=this.previous.get(p);
   if(!old){old={x:0,y:0,fall:0,angle:0};this.previous.set(p,old)}
   old.x=p.x;old.y=p.y;old.fall=p.fall;old.angle=p.angle;
  }
 }
 private drawSupplies(){
  this.spinningTop=null;
  let index=0;
  for(let i=0;i<this.match.layout.length;i++){
   const p=this.match.layout[i];
   const old=this.previous.get(p),alpha=this.remainder/tick;
   const x=old?old.x+(p.x-old.x)*alpha:p.x,y=old?old.y+(p.y-old.y)*alpha:p.y;
   const fall=old?old.fall+(p.fall-old.fall)*alpha:p.fall;
   const angle=old?old.angle+(p.angle-old.angle)*alpha:p.angle;
   if(fall>=.34)continue;
   const count=p.kind==='books'?p.count:1;
   if(p.kind==='top')this.orientTop();
   else Quat.fromAxisAngle(this.delta,this.normal,angle);
   const k=1-fall*1.8;
   for(let j=-1;j<count;j++){
    const shadow=j<0;
    if(shadow&&(fall||p.kind==='puddle'))continue;
    const tint=p.kind==='melon'?p.tint:shadow?0:p.kind==='books'?p.tint||bookColor(count,j):p.kind==='cap'?p.tint:p.kind==='eraser'?(i?0xd24438:0x524e95):0;
    const model=this.supplyModel(index++,p,shadow,tint);
    if(!shadow&&p.kind==='top')this.spinningTop=model.node;
    const rolling=!shadow&&this.rolls(p);
    const pos=world(x,y,shadow?0:p.z+j*27+(rolling?p.r*k:0));
    pos.y-=fall*fall*3100;
    const roundShadow=shadow&&p.kind!=='cup'&&p.w===p.r&&p.h===p.r&&p.kind!=='tape';
    model.node.setPosition(pos);
    model.node.setRotation(rolling?this.rollSphere(p,x,y,angle):roundShadow?Quat.IDENTITY:this.delta);
    model.node.setScale(k,k,k);
   }
  }
  for(;index<this.supplies.length;index++)this.supplies[index].node.active=false;
 }
 private rolls(p:Prop){return p.kind==='tennis'||(p.kind==='melon'&&p.tint===1)}
 // Rotation is visual only. Its origin is the centre of the sphere,
 // independent of the planar spin used to resolve contact impulses.
 private rollSphere(p:Prop,px:number,py:number,yaw:number){
  let state=this.rollingProps.get(p);
  if(!state){
   state={x:px,y:py,angle:yaw,rotation:this.delta.clone()};
   this.rollingProps.set(p,state);
  }
  const x=(px-state.x)/p.r,y=(py-state.y)/p.r,spin=yaw-state.angle;
  const axis=this.axis.set(y,.6*x-.8*spin,-.8*x-.6*spin);
  const angle=axis.length();
  if(angle){
   Quat.fromAxisAngle(this.delta,axis.normalize(),angle);
   Quat.multiply(state.rotation,this.delta,state.rotation);Quat.normalize(state.rotation,state.rotation);
   state.x=px;state.y=py;state.angle=yaw;
  }
  return state.rotation;
 }
 private supplyModel(index:number,p:Prop,shadow:boolean,tint:number){
  const key=p.kind+':'+tint+':'+shadow+':'+p.w;
  let mesh=this.models.get(key);
  if(!mesh){
   const local={...p,x:0,y:0,c:1,s:0,count:1,tint};
   const origin=!shadow&&this.rolls(p)?p.r:0;
   mesh=utils.createMesh(schoolSupplies((x,y,z)=>world(x,y,z-origin).add3f(0,0,D),[local],shadow));
   this.models.set(key,mesh);
  }
  let model=this.supplies[index];
  if(!model){
   const n=new Node('Desk prop');n.parent=this.table;
   model=n.addComponent(MeshRenderer);this.supplies.push(model);
  }
  model.node.active=true;
  if(model.mesh!==mesh)model.mesh=mesh;
  const venue=this.menu.venue;
  if(venue==='court'||venue==='yard'){
   const paint=venue==='yard'?(shadow?this.yardShadow:this.yard):(shadow?this.sportsShadow:this.sports);
   if(model.getSharedMaterial(0)!==paint)model.setSharedMaterial(paint,0);
   return model;
  }
  const slot=shadow?1:0;
  if(!this.propPaint[slot]){
   const mat=this.material(null,shadow?2:0);
   mat.setProperty('params',new Vec4(6,0,0,shadow?.16:1));this.propPaint[slot]=mat;
  }
  if(model.getSharedMaterial(0)!==this.propPaint[slot])model.setSharedMaterial(this.propPaint[slot],0);
  return model;
 }
 private point(e:EventTouch){let p=e.getUILocation();return {x:p.x-this.extra,y:H-p.y+(this.height-H)/2}}
 private gameHit(x:number,y:number):GameButton{
  if(this.match.result)return Math.abs(x-mid+(y-587)*.36)<185&&Math.abs(y-587)<55?'again':null;
  if(this.wiping||this.borrowed||this.moving||this.match.side)return null;
  if(Math.abs(y-skillY)<80){
   if(Math.abs(x-skillX[0])<77)return 'slot0';
   if(Math.abs(x-skillX[1])<77)return 'slot1';
  }
  return null;
 }
 private gameClick(key:GameButton){
  if(key==='reset'||key==='again'){
   if(this.progress.active){
    if(this.progress.phase==='battle')this.menu.confirmRetry();
    else if(this.progress.phase==='choice')this.menu.showUpgrades();
    else if(this.progress.phase==='retry')this.menu.showChapter();
    else this.menu.showReport();
    return;
   }
   this.reset();return;
  }
  if(this.match.skillsLocked)return;
  const i=key==='slot0'?0:1,p=this.match.loadout[i];
  if(!this.match.rageReady(0,p)){this.deniedAt[i]=this.t;return}
  this.power=this.power===p?0:p;
 }
 private press(e:EventTouch){
  this.sound.startMusic();
  if(this.touch!==-1||this.teacher?.active)return;
  if(this.closeUp){this.endCloseUp();return}
  if(this.duelTime>=0){this.duelTime=duelDuration;return}
  let {x,y}=this.point(e);
  if(this.menu.press(e.getID(),x,y))return;
  if(this.match.result||this.moving||this.match.side||this.wiping||this.borrowed||this.acting.reacting(this.t))return;
  let best=82;
  for(const b of this.balls){
   const a=screen(world(b.x,b.y,R)),d=Math.hypot(x-a.x,y-a.y);
   if(!b.red&&!b.fall&&d<best){best=d;this.picked=b}
  }
  if(!this.picked)return;
  this.pullGesture.reset();
  this.dragTime=this.t;this.startX=x;this.startY=y;this.touch=e.getID();this.move(e);
 }
 private move(e:EventTouch){
  const pt=this.point(e);
  if(this.menu.move(e.getID(),pt.x,pt.y))return;
  if(this.match.side||!this.picked||e.getID()!==this.touch)return;
  this.menu.setAim(pt);
  if(this.menu.overCancel){
   this.dx=this.dy=0;this.pullGesture.returnToOrigin();this.sound.charge(0);this.acting.stop();
   return;
  }
  const {x,y}=pt;
  this.dx=this.startX-x;this.dy=this.startY-y;
  if(this.pullGesture.move(this.startX-mid,this.startY-cy,this.dx,this.dy,this.width,this.height)){
   try{if(typeof wx!=='undefined')wx.vibrateShort?.({type:'light',fail:()=>{}})}catch{/* Optional haptics */}
  }
  this.trackAim(this.picked);
 }
 private trackAim(b:Ball){
  const q=this.charge(),scale=245*q/(Math.hypot(this.dx,this.dy)||1);
  this.sound.charge(q);
  this.acting.target(b.red,this.dx*scale,this.dy*scale,b.x,this.t,this.power);
 }
 private charge(){
  const q=this.touch!==-1?this.pullGesture.value:
   Math.max(0,Math.min(1,(Math.hypot(this.dx,this.dy)-dead)/(pull-dead)));
  if(!this.match.sweating)return q;
  const age=this.match.side&&this.ai?Math.min(this.ai.releaseDelay,this.t-this.aimTime):this.t-this.dragTime;
  return q*sweatFactor(age);
 }
 private velocity(b:Ball){
  // Invert the perspective derivative at the centre of the selected marble.
  const a=screen(world(b.x,b.y,R));
  const y=this.dy/(.6+.8*(a.y-cy)/F),x=this.dx-.8*(a.x-mid)*y/F;
  const q=this.charge(),v=maxSpeed[this.power]*(b.red?this.match.redPower:this.match.power(this.balls.filter(v=>!v.red&&!v.fall).length,this.power,q))*this.match.limit*q*(.55+.45*q);
  const k=v/(Math.hypot(x,y)||1);
  return {vx:x*k,vy:y*k};
 }
 private interruptTouch(){
  this.menu.interruptTouch();
  if(this.touch!==-1)this.stopAim();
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
  const m=this.match;
  if(!m.use(this.power,b,this.balls))return;
  if(!b.red&&this.learning){
   this.learning=false;
   try{sys.localStorage.setItem(guideKey,'1')}catch{/* Keep it dismissed for this session. */}
  }
  if(!this.power&&!b.red)b.glass.fire(this.charge());
  if(!b.red){
   if(this.power&&m.boosts.final&&m.lastBlue)this.perk('最后一战 · 无限施放',2);
   else if(this.power&&m.rage[0]>0)this.perk('双重施法 · 保留怒气',2);
   else if(this.power===Skill.Steel&&m.boosts.anvil)this.perk('重铁无双 · 质量翻倍');
   else if(m.lastBlue&&m.boosts.last)this.perk('绝地反击 · 力度翻倍');
  }
  this.slowed=false;this.strike.reset();
  this.cast=this.power?b:null;this.skill=this.power;this.fired=this.t;this.impactTime=-10;
  Object.assign(b,this.velocity(b));this.moving=true;b.dustDistance=0;
  if(b.red&&this.match.rival)this.match.launchRed(b,this.balls,this.ai.best);
  if(this.skill)this.skillArt.begin(b);
  this.sound.launch(this.power,this.charge());
  this.acting.shoot(b.red,this.t,b.vx,speed(b),this.power);
  this.heavy=this.power===Skill.Steel?b:null;this.power=0;
  this.picked=null;this.touch=-1;this.ai=null;
 }
 private computer(){
  if(!this.ai)this.ai=new Planner(this.balls,this.match);
  if(this.aimTime<0){
   // Share a short time slice across candidates. A dense collision can yield
   // partway through a shot without dropping any simulation steps.
   const deadline=Date.now()+2;
   const yieldFrame=()=>Date.now()>=deadline;
   while(!this.ai.evaluate(yieldFrame))if(yieldFrame())return;
   if(this.t-this.turnTime<.55)return;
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
  this.trackAim(b);
  if(this.t-this.aimTime>=this.ai.releaseDelay)this.launch(b);
 }
 private heavy:Ball=null;

 private particles:{node:Node,mat:Material,params:Vec4,born:number,x:number,y:number,
  dx:number,dy:number,size:number,life:number,opacity:number,lift:number}[]=[];
 private trailIndex=0;
 private impactIndex=0;
 // Sample by travel distance at the fixed physics rate, even on slow frames.
 private disturbWater(b:Ball){
  const v=speed(b);
  if(v<100||!inPuddle(this.match.layout,b)){b.waterDistance=-1;return}
  if(b.waterDistance<0){
   this.sound.splash(this.t,Math.min(1,v/1400));
   b.waterDistance=0;
   this.spray(b.x,b.y,b.vx,b.vy,v);
  }
  b.waterDistance+=v*tick;
  if(b.waterDistance>=62){
   b.waterDistance-=62;
   this.spray(b.x,b.y,b.vx,b.vy,v);
  }
 }
 // Leave each wave at its point of origin. Droplets use the existing
 // particle pool and retain their own trajectory after the ball exits.
 private spray(x:number,y:number,vx:number,vy:number,v:number){
  const strength=Math.min(1,v/1600),born=this.t-this.remainder;
  this.sports.setProperty(this.wakes[this.wakeIndex++%this.wakes.length],new Vec4(x,y,born,.45+.55*strength));
  for(let j=0;j<2+Math.round(4*strength);j++){
   const i=this.trailIndex++,p=this.particles[i%trailCapacity];
   const k=.5+.5*Math.sin(i*2.39),sign=i%2?1:-1;
   const a=Math.atan2(vy,vx)+sign*(1.12+.82*k);
   const distance=(49+54*strength)*(.76+.54*k);
   p.x=x;p.y=y;p.dx=Math.cos(a)*distance;p.dy=Math.sin(a)*distance;
   p.born=born;p.life=.19+.14*k;p.lift=(19+44*strength)*(1.23-.57*k);
   p.opacity=.96;p.size=4+3*k;
   p.params.x=3;p.node.angle=-Math.cos(a)*36;p.node.active=true;
  }
 }
 private comicTrail(b:Ball){
  return !b.red&&(this.progress.equipped==='shark'||this.progress.equipped==='phantom')&&b!==this.cast;
 }
 private shedChalk(b:Ball){
  const v=speed(b);
  if(v<420)return;
  b.dustDistance+=v*tick;
  if(b.dustDistance<24)return;
  const i=this.trailIndex++,p=this.particles[i%trailCapacity];
  const size=.5+.5*Math.sin(i*2.39),side=Math.sin(i*4.13+.3);
  const strength=Math.min(1,(v-420)/970);
  b.dustDistance-=26+7*Math.sin(i*1.75);
  const u=b.vx/v,w=b.vy/v;
  p.x=b.x-u*28-w*side*7;
  p.y=b.y-w*28+u*side*7;
  p.dx=-u*10-w*side*13;p.dy=-w*10+u*side*13;
  p.opacity=strength*(.63+.24*size)*(b===this.cast&&this.usesMaterialImpact ? .28 : 1);
  p.born=this.t-this.remainder;
  p.life=.14+.075*strength+.035*size;
  p.size=(33+23*size)*(.65+.35*strength);
  p.params.x=3.25;p.params.y=i%31;
  if(this.comicTrail(b)){
   // Project desk velocity onto the camera-facing streak (positive desk Y points down).
   p.params.y=(i%3?-1:-2)-(this.progress.equipped==='phantom'?2:0);
   p.node.angle=Math.atan2(-.6*D*w,(D-.8*b.y)*u+.8*b.x*w)*180/Math.PI;
   p.size*=1.65;p.life=.13;p.opacity=strength*.92;
  }else p.node.angle=side*18;
  p.node.active=true;
 }
 // Use the normal closing speed, so grazing hits raise less dust. Reserve
 // separate slots so a fast rolling ball cannot erase a fresh impact.
 private splashChalk(b:Ball,other:Ball|null,v:number,x:number,y:number){
  const mass=this.heavy&&(this.heavy===b||this.heavy===other)?1.22:1;
  const force=Math.min(1,(v-35)*mass*(other?1:.72)/2150);
  const power=Math.pow(force,.76);
  const subdued=this.usesMaterialImpact&&(this.cast===b||this.cast===other);
  const count=2+Math.round((subdued?6:12)*power);
  const normal=Math.atan2(b.y-y,b.x-x);
  const reach=37+169*power;
  for(let j=0;j<count;j++){
   const i=this.impactIndex++,p=this.particles[trailCapacity+i%impactCapacity];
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
   p.opacity=(.76+.21*seed)*(subdued ? .44 : 1);
   p.params.x=3.25;p.params.y=i%31;p.node.angle=side*(15+seed*39);
   p.node.active=true;
  }
 }
 private drawParticles(){
  for(const p of this.particles){
   if(!p.node.active)continue;
   const age=Math.max(0,(this.t-p.born)/p.life);
   if(age>=1){p.node.active=false;continue}
   const drop=p.params.x===3;
   const travel=drop?age:p.lift?1-(1-age)**3:age;
   const height=p.lift?(drop?5:R)*(1-age)+4*p.lift*age*(1-age):15+age*20;
   const scale=p.size*(drop?1-age*.39:p.lift?.74+.8*travel:.8+.55*age);
   p.node.setPosition(world(p.x+travel*p.dx,p.y+travel*p.dy,height));
   p.node.setScale(scale,scale*(drop?1.27:.82),1);
   p.params.z=age;
   p.params.w=p.opacity*(1-age*age)*Math.min(1,age*15);
   p.mat.setProperty('params',p.params);
  }
 }
 private incomingSpeed=0;
 private contact=(victim:Ball,other:Ball|null,v:number,x:number,y:number,kind?:string)=>{
  const b=this.cast;
  if(this.skill===Skill.Split&&b&&(b===victim||b===other)&&
     this.match.splitOnContact(b,x,y,this.incomingSpeed,!other)){
   this.satellites.forEach((s,i)=>{
    s.body=this.match.shards[i];s.x=b.x;s.y=b.y;
    s.old.set(b.rotation);s.rotation.set(b.rotation);
   });
   this.skillArt.addShards(this.match.shards,this.t);
  }
  if(v>35){victim.dustDistance=0;if(other)other.dustDistance=0}
  if(v<35)return;
  if(kind==='top')this.daylight.y=Math.max(this.daylight.y,Math.min(1,v/1200));
  if(this.menu.venue!=='court')this.splashChalk(victim,other,v,x,y);
  else if(inPuddle(this.match.layout,{x,y}))this.spray(x,y,victim.vx,victim.vy,v);
  if(this.match.impact(victim,other,v))this.perk('借力打力 · 反弹 +30%');
  if(!victim.red&&other?.red&&v>=150&&this.match.boosts.defense)
   this.perk('铁壁防守 · 击退减免 '+Math.round(this.match.blueDefense*100)+'%');
  if(this.match.rival&&this.match.side)this.match.redContact(victim,other,v,this.balls);
  if(!this.match.side&&other&&this.skill===Skill.Fire&&this.cast===other&&this.match.blast(other,victim,this.balls))this.perk('烈焰爆破 · 冲击波',2);
  if(other&&this.skill===Skill.Thunder&&this.cast===other&&!this.match.arcs.length){
   this.match.thunder(other,victim,this.balls,v);this.zapTime=this.t;
  }
  this.sound.contact(v,!other,kind);
  const p=screen(world(x,y,R)),strength=Math.min(1,v/1350);
  if(this.cast&&(victim===this.cast||other===this.cast)&&this.t-this.impactTime>.24){
   const center=skillSpot(this.cast);
   this.skillArt.hit({x:p.x-mid,y:cy-p.y,r:R*p.k},this.t,this.skill,false,
    Math.atan2(cy-p.y-center.y,p.x-mid-center.x),strength,{x,y});
   this.impactTime=this.t;
  }
  victim.flash=strength;if(other)other.flash=strength;
  const target=screen(world(victim.x,victim.y,R));
  const angle=Math.atan2(p.y-target.y,target.x-p.x);
  const skill=this.cast&&(victim===this.cast||other===this.cast)?this.skill:Skill.Normal;
  if(skill===Skill.Normal){
   victim.glass.impact(strength);
   other?.glass.impact(strength);
  }
  const comic=skill===Skill.Normal&&v>1000&&(this.comicTrail(victim)||(other&&this.comicTrail(other)));
  const word=comic?(this.progress.equipped==='phantom'?'噗!':'轰!'):
   skill===Skill.Fire?'轰!':skill===Skill.Steel?'铛!':v>=1450?'嘭!':'砰!';
  const opponent=!!other&&other.red!==victim.red&&!this.disturbance&&!this.closeUp;
  if(this.strike.contact(v,opponent,!other,p.x-mid,cy-p.y,angle,word)){
   this.materialHit=skill===Skill.Steel||skill===Skill.Split;
   if(opponent&&v>600)this.sidelines.hit(this.t);
   if(other)this.acting.impact(victim.red,this.t,v,p.x);
  }
 };
 private get sweeping(){return this.disturbance&&this.teacher.incident===Incident.Sweep}
 // Reuse a small pool of camera-facing quads. Only active light footprints
 // are shaded, and no texture atlas is added to the WeChat package.
 private lights:{node:Node,mat:Material,state:Vec4,bounds:Vec4}[]=[];
 private lightCount=0;
 private clearLights(){
  while(this.lightCount)this.lights[--this.lightCount].node.active=false;
 }
 private skillArt=new SkillArt(skillSpot,(kind,p,angle,length,power,phase)=>{
  if(power<.02||this.lightCount>=10)return;
  if(this.lightCount===this.lights.length){
   const mat=new Material();mat.initialize({effectAsset:this.ink,technique:2});
   const node=this.plane('Skill light',mat,1,1);
   this.lights.push({node,mat,state:new Vec4(),bounds:new Vec4()});
  }
  const {node,mat,state,bounds}=this.lights[this.lightCount++];
  const offsetTrail=kind===Light.Flame||kind===Light.Glint,arc=kind===Light.Arc;
  const h=arc?Math.max(52,length*.31):p.r*(kind===Light.Burst?3.85:2.55);
  const w=(arc?45:h)+length*.5,offset=offsetTrail?length*.5:0;
  node.active=true;
  node.setPosition(p.x+offset*Math.cos(angle),p.y+offset*Math.sin(angle),-F);
  node.setRotationFromEuler(0,0,angle*180/Math.PI);node.setScale(w,h,1);
  mat.setProperty('state',state.set(kind,this.t,power,phase));
  mat.setProperty('bounds',bounds.set(w,h,p.r,length));
 });
 private zapTime=-10;
 private step(){
  // The broom only carries props. Skip collision resolution so it cannot push marbles.
  if(this.sweeping){
   this.sweepAge+=tick;
   sweepProps(this.swept,this.sweepAge,tick);
   this.moving=this.sweepAge<sweepDuration;
   return;
  }
  const idle=!this.moving,wind=this.match.wind;
  if(!idle)slide(this.match.layout);
  this.match.stepRecall(this.balls);
  if(this.cast?.red&&this.match.special)this.match.stepRed(this.cast);
  let dropped=false;
  for(const b of this.balls){
   if(b===this.match.airborne||b.fall>=.42)continue;
   const out=b.fall,oldX=b.x,resting=wind&&!out&&!b.vx&&!b.vy;
   advance(b,tick,this.match.windFor(b),this.match.layout,this.match.onTable(this.balls));
   if(!b.fall){
    if(this.menu.venue==='court')this.disturbWater(b);
    if(this.menu.venue!=='court'||this.comicTrail(b))this.shedChalk(b);
   }
   if(!out&&b.fall&&!this.rescue(b)){
    const bonus=this.match.lost(b.red);
    if(bonus)this.perk('不甘示弱 · 怒气 +'+bonus,3);
    if(!this.disturbance)this.sidelines.drop(this.t);
    dropped=true;this.sound.drop(this.t);this.acting.drop(b.red,this.t,b.x);
    if(!idle&&!this.disturbance&&this.match.finalStrike(b,this.balls)){
     const p=screen(world(b.x,b.y,R));
     const travel=p.k*Math.hypot(b.vx+.8*b.vy*(p.x-mid)/F,b.vy*(.6+.8*(p.y-cy)/F));
     this.slow=0;this.slowed=true;this.closeUp={ball:b,age:0,travel};
     this.menu.setCinematic(true);
     for(const n of this.arenaUI)n.active=false;
    }else if(!idle&&!this.disturbance&&!this.slowed&&this.match.dramaticDrop(b)){
     this.slow=.44;this.slowed=true;
    }
   }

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
  if(this.match.shards.length){
   for(const s of this.satellites)if(s.body){
    s.x=s.body.x;s.y=s.body.y;s.old.set(s.rotation);
   }
   this.match.stepSplit(this.cast,this.balls);
   for(const s of this.satellites)if(s.body){
    if(!this.match.shards.includes(s.body)){s.body=null;continue}
    const {rollX,rollY}=s.body;
    const axis=this.axis.set(rollY,.6*rollX,-.8*rollX),omega=axis.length()/(.6*R);
    if(omega){
     Quat.fromAxisAngle(this.delta,axis.normalize(),omega*tick);
     Quat.multiply(s.rotation,this.delta,s.rotation);Quat.normalize(s.rotation,s.rotation);
    }
   }
  }
  if(this.skill===Skill.Split&&this.cast)this.incomingSpeed=speed(this.cast);
  const ghost=this.skill===Skill.Ghost?this.cast:null;
  resolve(this.match.onTable(this.balls),this.match.layout,this.heavy,this.contact,this.match.blueDefense,this.match.defenseFor(this.balls),this.match.steelMass(this.match.side),this.match.redMass,this.match.blueMass,ghost);
  if(ghost&&!ghost.fall&&!speed(ghost))this.match.restore(ghost,this.balls,false);
  if(this.skill)this.skillArt.sample(this.match.shards,this.t);
  this.moving=!!this.returning||this.match.pending||!!this.match.shards.length||movingProps(this.match.layout)||this.balls.some(b=>b.fall?b.fall<.42:speed(b)>0||b.rollX!==0||b.rollY!==0);
 }
 // Return a rescued marble inside the rim before counting any drops or rage.
 private rescue(b:Ball){
  if(b===this.cast&&this.skill===Skill.Substitute&&!this.match.recalled){
   const from={x:b.x,y:b.y};
   if(!this.match.startRecall(b,this.balls))return false;
   const at=this.t-this.remainder+tick;
   this.previous.delete(b);
   this.returning={ball:b,from,at};
   this.skillArt.returnTo(skillSpot(from),b,at,age=>{
    const p=recallPose(from,b,age),a=screen(world(p.x,p.y,R+p.height));
    return {x:a.x-mid,y:cy-a.y,r:R*a.k*p.scale};
   });
   this.notice=['替身弹','回旋归位'];this.noticeTime=this.t;
   return true;
  }
  const saves=this.match.savesLeft;
  if(b.fall<=0||!this.match.rescue(b.red,!this.balls.some(v=>v.red===b.red&&!v.fall)))return false;
  insetBall(b);
  const rescueName=this.match.stage===20?'全村的希望':this.match.card||'小花救球';
  const rescue=saves?(this.match.boosts.magnet?'磁铁救球':'关卡救球'):'起死回生';
  this.notice=[b.red?rescueName:rescue,'弹珠被救了回来'];this.noticeTime=this.t;
  this.sound.bounce(0);
  return true;
 }
 private effects(skill:Skill){
  const fire=skill===Skill.Fire,g=this.g,b=this.cast||this.picked;
  const rim=skillColors[skill];
  const light=fire?new Color(255,232,95):new Color(211,251,255);
  const shard=(x:number,y:number,a:number,len:number,w:number,c:Color)=>{
   const u=Math.cos(a),v=Math.sin(a);
   g.fillColor=c;g.moveTo(x-mid-v*w,cy-y-u*w);g.lineTo(x-mid+len*u,cy-y-len*v);
   g.lineTo(x-mid+v*w,cy-y+u*w);g.close();g.fill();
  };
  const p=b&&!b.fall?screen(b.ball.position):null;
  const q=this.cast?Math.min(1,speed(b)/1300):this.charge();
  const named=b?.red&&(this.cast?this.match.special:skill===this.match.signature);
  if(!named||this.match.stage===15||this.match.stage===19)this.skillArt.draw(g,skill,p?{x:p.x-mid,y:cy-p.y,r:R*p.k}:null,this.t,q,!!this.cast,this.match.origin,this.match.recalled);
  if(named&&p){
   const target=this.ai?this.balls[this.ai.best.target]:null;
   const ally=this.cast?this.match.partner:this.match.stage===17&&target?this.match.wingmate(b,this.balls,target):null;
   this.skillArt.rival(g,this.match.stage,skillSpot(b),this.t,ally&&!ally.fall?skillSpot(ally):null,
    target?skillSpot(target):null,this.t-this.impactTime);
  }
  if(this.cast&&skill===Skill.Thunder)this.skillArt.lightning(this.match.arcs,this.t-this.zapTime);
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
 // Leave tessellated controls in place between changes. The selected skill
 // bobs continuously, while the flames and other effects use a separate layer.
 private renderStatus(white:Color,gold:Color,black:Color){
  const {side,result,skillsLocked:patrol,rage,lastGain}=this.match;
  let blue=0,red=0;
  for(const b of this.balls)if(!b.fall){if(b.red)red++;else blue++}
  const locked=!!(side||this.moving||this.wiping||this.borrowed||patrol);
  const showGain=this.t-this.gainTime<1.2;
  const slots=this.match.loadout;
  const needed=slots.map(id=>this.match.needed(0,id));
  const depth=slots.map((_,i)=>this.menu.depth('slot'+i));
  const offsets=needed.map((missing,i)=>{
   const ready=!missing&&!patrol&&!result;
   if(!locked&&ready&&!this.wasReady[i])this.readyAt[i]=this.t;
   if(!ready||!locked)this.wasReady[i]=ready;
   const jump=Math.min(1,(this.t-this.readyAt[i])/.38);
   const shake=Math.min(1,(this.t-this.deniedAt[i])/.3);
   return {x:missing?Math.round(12*(1-shake)*Math.sin(6*Math.PI*shake)):0,
    y:ready?Math.round(26*Math.sin(jump*Math.PI)):0};
  });
  const key=[blue,red,this.redShift,side,result,patrol,locked,rage[0],rage[1],lastGain[0],lastGain[1],
   showGain,...slots,...needed,...depth,...offsets.map(o=>o.x+100*o.y),this.power].join('|');
  if(!locked&&!result)for(let i=0;i<slots.length;i++){
   if(!needed[i]&&slots[i]!==this.power)readySkill(this.g,skillX[i]-mid,cy-skillY+offsets[i].y,depth[i],this.t);
  }
  if(key===this.statusKey&&(!this.power||locked))return;
  this.statusKey=key;
  const g=this.status;g.clear();
  this.counts.forEach((l,i)=>{
   const n=i?red:blue;
   marbleCount(g,l,i,i?1582-mid-this.redShift:90-mid,cy-81,n,this.sizes[i],!result&&side===i,382-(i?this.redShift:0));
  });
  // 怒气值：显示在双方头像下方，满了才能使用烈焰弹/重铁弹。
  this.rageWords.forEach((l,i)=>{
   l.node.active=!result;
   if(result)return;
   const v=this.match.rage[i],gain=this.match.lastGain[i],ready=i?this.match.redReady:v>=rageFull;
   const k=i?Math.max(.68,Math.min(1,(382-this.redShift)/382)):1;
   const x=i?1582-this.redShift-103*k:193,y=146,w=132,h=11;
   g.lineWidth=3;g.strokeColor=black;g.roundRect(x-mid-w/2,cy-y-h/2,w,h,h/2);g.stroke();
   g.fillColor=black;g.roundRect(x-mid-w/2+3,cy-y-h/2+3,w-6,h-6,(h-6)/2);g.fill();
   if(v){
    g.fillColor=ready?gold:new Color(255,103,18);
    const fw=Math.max(h-6,(w-6)*v/rageFull);
    g.roundRect(i?x-mid-w/2+3+(w-6)-fw:x-mid-w/2+3,cy-y-h/2+3,fw,h-6,(h-6)/2);g.fill();
   }
   g.fillColor=new Color(255,252,218,80);
   for(let j=20;j<rageFull;j+=20){
    const tx=i?x-mid-w/2+3+(w-6)*j/rageFull-2:x-mid-w/2+3+(w-6)*j/rageFull;
    g.rect(tx,cy-y-h/2+3,2,h-6);g.fill();
   }
   const flash=gain>0&&showGain;
   l.string=flash?'+'+gain:v+'/'+rageFull;l.color=flash||ready?gold:white;
   l.node.setPosition(i?x-mid-w/2-58:x-mid+w/2+58,cy-y);
  });
  this.buttons.forEach((l,i)=>{
   l.node.active=!result;
   const missing=needed[i],hint=this.deficits[i];
   hint.node.active=!result&&!patrol&&!!missing;
   if(result)return;
   if(hint.node.active){
    const denied=this.t-this.deniedAt[i]<.3;
    hint.string=(denied?'还差 ':'差 ')+missing+' 怒';
    hint.color=denied?gold:white;
   }
   const disabled=locked||!!missing;
   skillTile(g,l,skillX[i]-mid+offsets[i].x,cy-skillY+offsets[i].y,slots[i],!disabled&&this.power===slots[i],
    disabled,patrol,missing,depth[i],this.t);
  });
 }
 private clearGuide(){
  if(!this.lastAim)return;
  this.guide.clear();this.lastAim=null;
 }
 private renderGuide(){
  if(!this.picked){this.clearGuide();return}
  const local=this.touch!==-1&&!this.menu.overCancel;
  const back=local&&this.pullGesture.extended&&!this.pullGesture.value;
  const last=this.lastAim,cancel=this.menu.overCancel||back;
  if(!last||last.ball!==this.picked||last.dx!==this.dx||last.dy!==this.dy||last.power!==this.power||
   last.cancel!==cancel||this.match.wind||this.match.sweating){
   const art=this.traceAim(this.picked,cancel);
   // A slight wobble at the drag limit must not replay the initial burst.
   const held=last?.ball===this.picked&&last.fullAt>=0&&art.charge>.96;
   const fullAt=held?last.fullAt:art.charge>=.995?this.t:-1;
   this.lastAim={ball:this.picked,dx:this.dx,dy:this.dy,power:this.power,cancel,art,fullAt};
   this.guide.clear();drawAim(this.guide,art);
  }
  if(local){
   originRing(this.g,this.startX-mid,cy-this.startY,cancelRadius,back);
   if(back){
    const x=Math.max(115,Math.min(W-115,this.startX));
    const y=this.startY>235?this.startY-126:this.startY+126;
    this.prompt('松手取消',x,y);
   }
  }
  const {art,fullAt}=this.lastAim;
  animateAim(this.g,art,this.t-(this.match.side?this.aimTime:this.dragTime),fullAt<0?-1:this.t-fullAt);
 }
 private traceAim(b:Ball,cancel:boolean){
  const a=screen(world(b.x,b.y,R)),q=this.charge(),length=Math.hypot(this.dx,this.dy)||1;
  const art:AimArt={x:a.x-mid,y:cy-a.y,r:R*a.k+17,u:this.dx/length,v:-this.dy/length,
   charge:q*this.match.limit,skill:this.power,cancel,marks:[]};
  if(q){
   let lastX=art.x,lastY=art.y;
   const ghost={x:b.x,y:b.y,red:b.red,fall:0,rollX:b.rollX,rollY:b.rollY,spin:b.spin,...this.velocity(b)};
   const copy=this.match.layout.filter(p=>this.power!==Skill.Ghost||p.kind==='puddle').map(p=>({...p}));
   const preview=[ghost];
   const {wind,aim,redMass,blueMass}=this.match;
   const steelMass=this.match.steelMass(ghost.red),heavy=this.power===Skill.Steel?ghost:null;
   let dist=0,next=R+58,stop=false,bank=false;
   const touch=(_:Body,other:Body|null,v:number)=>{if(!stop&&!bank&&!other&&v>=35)this.match.rebound(ghost);stop=true};
   for(let i=0;i<960&&!stop&&(ghost.vx||ghost.vy)&&dist<aim;i++){
    advance(ghost,tick,wind,copy);if(ghost.fall)break;
    // Props are settled until the first contact. Only run the full pair solver
    // when a prop is in reach or the rebound has put the layout in motion.
    if(bank||copy.some(p=>!p.fall&&p.kind!=='puddle'&&(p.x-ghost.x)**2+(p.y-ghost.y)**2<=(p.w+p.h+R)**2)){
     slide(copy);resolve(preview,copy,heavy,touch,0,0,steelMass,redMass,blueMass);
    }
    if(stop&&!bank){
     const bounce=screen(world(ghost.x,ghost.y,R));
     lastX=bounce.x-mid;lastY=cy-bounce.y;
     art.bounce={x:lastX,y:lastY};
     bank=true;stop=false;next=dist+35;
    }
    for(const target of this.balls){
     if(target!==b&&!target.fall&&(this.power!==Skill.Ghost||target.red!==b.red)&&(ghost.x-target.x)**2+(ghost.y-target.y)**2<=4*R*R){stop=true;break}
    }
    dist+=speed(ghost)*tick;
    if(!stop&&dist<next)continue;
    const p=screen(world(ghost.x,ghost.y,R));
    const x=p.x-mid,y=cy-p.y;
    if(stop){art.hit={x,y,r:R*p.k};break}
    const dx=x-lastX,dy=y-lastY,d=Math.hypot(dx,dy);
    if(d>0&&Math.hypot(x-art.x,y-art.y)>art.r+43){
     art.marks.push({x,y,u:dx/d,v:dy/d,k:1-.36*dist/aim,bank});
    }
    lastX=x;lastY=y;next+=29/p.k;
   }
   // Keep the rebound burst and the predicted marble silhouette legible.
   if(art.bounce||art.hit)art.marks=art.marks.filter(m=>
    (!art.bounce||Math.hypot(m.x-art.bounce.x,m.y-art.bounce.y)>30)&&
    (!art.hit||Math.hypot(m.x-art.hit.x,m.y-art.hit.y)>art.hit.r+9));
  }
  return art;
 }
 private prompt(text:string,x:number,y:number){
  const l=this.instruction;
  l.node.active=true;l.node.setPosition(x-mid,cy-y);
  l.string=text;l.color=new Color(255,232,96);
 }
 private teach(){
  if(!this.learning||this.picked||this.moving||this.match.side||this.wiping||this.borrowed||
   this.menu.holdingSkill||this.acting.reacting(this.t)||this.teacher.active||this.t-this.turnTime<.35)return;
  let point:ReturnType<typeof screen>,best=Infinity;
  for(const b of this.balls){
   if(b.red||b.fall)continue;
   const a=screen(world(b.x,b.y,R)),distance=Math.hypot(a.x-mid,a.y-550);
   if(distance<best){best=distance;point=a}
  }
  if(!point)return;
  // Slide the caption sideways just enough to keep nearby marbles visible.
  const r=R*point.k,top=point.y-r-156;
  const row=this.balls.filter(b=>!b.fall).map(b=>screen(world(b.x,b.y,R)))
   .filter(a=>Math.abs(a.y-top)<R*a.k+35);
  let badge=point.x,penalty=Infinity;
  for(const shift of [0,-36,36,-72,72,-108,108]){
   const x=point.x+shift;
   if(x<135||x>W-135)continue;
   const cost=row.reduce((sum,a)=>sum+Math.max(0,125+R*a.k-Math.abs(x-a.x)),Math.abs(shift)*.15);
   if(cost<penalty){badge=x;penalty=cost}
  }
  const cue=teachPull(this.g,point.x-mid,cy-point.y,r,this.t-this.turnTime-.35,-this.height/2,badge-mid);
  this.prompt(cue.word,badge,cy-cue.h);
  this.instruction.color=Color.WHITE;
 }
 private renderHud(){
  this.instruction.node.active=false;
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
  const white=new Color(255,252,218),gold=new Color(255,216,45),black=new Color(31,19,22);
  const {side,result,skillsLocked:patrol,stage}=this.match;
  this.stageTag.node.active=!!stage&&!result;
  const rivalSpeaking=this.t<this.speechUntil;
  const quiet=!!result||!!this.menu.modal||!!this.borrowed||this.disturbance||this.match.patrolling||
   this.wiping||!!this.power||!!this.skill||this.t-this.perkTime<1.22;
  const crowd=this.sidelines;
  crowd.update(this.t,quiet||rivalSpeaking);
  const i=crowd.speaker;
  this.speech.node.active=!result&&this.menu.modal!=='comic'&&(rivalSpeaking||i>=0);
  if(this.speech.node.active){
   const fan=i>=0;
   const head=fan?lenders[i].x+this.spectatorOffset(i):838;
   if(fan)this.speech.string=crowd.line;
   const half=fan?Math.max(65,14*this.speech.string.length+18):202;
   const x=(fan?Math.max(366+half,Math.min(head,1250-half)):1155)-mid;
   const y=cy-(fan?144:206),h=fan?24:35;
   g.fillColor=black;g.roundRect(x-half,y-h,2*half,2*h,17);g.fill();
   g.fillColor=fan?gold:white;g.roundRect(x-half+4,y-h+4,2*half-8,2*h-8,14);g.fill();
   if(fan){
    const tail=Math.max(x-half+18,Math.min(x+half-18,head-mid));
    g.moveTo(tail-12,y-h+6);g.lineTo(head-mid,y-h-16);g.lineTo(tail+12,y-h+6);
   }else{
    g.moveTo(x-185,y+13);g.lineTo(x-226,y+20);g.lineTo(x-191,y-12);
   }
   g.fill();this.speech.color=black;this.speech.node.setPosition(x,y);
  }
  if(stage&&!result){
   this.stageTag.string=stage+'/'+chapter.length+'  '+chapter[stage-1].name+'  ·  '+this.progress.lives+' 次机会';
   this.stageTag.color=gold;
  }
  const age=this.t-this.perkTime;
  this.perkWord.node.active=!result&&age<1.22;
  if(this.perkWord.node.active){
   const scale=1+.12*Math.sin(Math.PI*Math.min(1,age/.22));
   this.perkWord.node.setScale(scale,scale,1);
   this.perkWord.node.setPosition(189-mid,cy-236+12*Math.min(1,age*4));
   this.perkWord.color=this.perkRank>1?gold:white;
  }
  this.renderStatus(white,gold,black);
  if(!result&&!patrol)for(let i=0;i<2;i++){
   if(i?this.match.redReady:this.match.rage[i]>=rageFull)rageFire(g,(i?1582-this.redShift:90)-mid,cy-61,this.t,48);
  }
  turnBanner(g,this.banner,this.match,this.height/2,this.t-this.turnTime,this.t-this.noticeTime,
   this.borrowed?null:this.notice,this.picked&&!this.menu.overCancel&&this.match.sweating?Math.round(100*this.charge()):null);
  const selected=this.power||this.skill;
  this.callout.node.active=!result&&!!selected;
  if(selected){
   const age=this.t-this.fired,pop=this.cast?Math.sin(Math.PI*Math.min(1,age/.32)):0;
   this.callout.node.setPosition(494,cy-189);
   const named=side&&(this.cast?this.match.special:selected===this.match.signature);
   this.callout.string=(named?this.match.rival.name+(stage===19?' · '+names[selected]:''):names[selected])+(this.cast?'！':'');
   this.callout.color=named?rivalInk[stage-11]:skillColors[selected];
   this.callout.node.setScale(1+pop*.3,1+pop*.3,1);
  }
  this.title.node.active=this.summary.node.active=this.replay.node.active=!!result;
  if(result){
   this.clearGuide();
   this.bang.node.active=false;this.burst.node.active=false;
   this.summary.fontSize=this.progress.active?25:33;
   const p=this.progress;
   this.replay.string=p.active?(p.phase==='choice'?p.bossWon?'传说强化':'选择强化':p.phase==='retry'?'重试本关':'查看战绩'):'再来一局';
   this.summary.string='剩余弹珠    蓝方 '+this.counts[0].string+'   :   '+this.counts[1].string+' 红方';
   if(p.active)this.summary.string=p.phase==='choice'&&p.bossWon?p.clearedTitle+'通关 · '+p.prize+'已入盒':p.phase==='ended'?'机会用尽 · 止步第 '+stage+' 关':
    (result==='draw'?'平局不扣机会':result==='red'?'失去一次机会':'通过第 '+stage+' 关')+' · 剩余 '+p.lives+' 次';
   if(p.active&&p.newClassmate&&result==='blue')this.summary.string+=' · 解锁 '+chapter[p.newClassmate-1].rival;
   finish(g,this.title,this.summary,this.replay,result,this.t-this.turnTime,this.width,this.height,this.menu.depth('again'));
   return;
  }
  if(selected&&!this.menu.overCancel)this.effects(selected);
  this.skillArt.finish(g,this.t);
  if(stage===15||stage===20)this.skillArt.awaken(g,stage===20,this.t-this.awakening,this.match.phase===3);
  this.teach();
  this.renderGuide();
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
  drawStrike(g,this.burst,this.strike,!this.materialHit);
 }
 // Keep the left spectator behind the freezer, including the loan release point.
 private spectatorOffset(i:number){
  if(this.menu.venue==='shop'&&i===0)return -64;
  return this.menu.venue==='yard'||this.menu.venue==='court'?110-i*17:0;
 }
 private homeRoot:Node;
 private homeBackdrop:Node;
 private homeMaterials:Material[]=[];
 private homeLayers:Node[]=[];
 private createCover(backdrop:Texture2D,art:Texture2D){
  this.homeRoot=new Node('After school');this.homeRoot.parent=this.root;
  const paint=this.material(backdrop),print=this.material(art);
  this.homeMaterials.push(paint,print);
  this.homeBackdrop=this.plane('After-school classroom',paint,mid,cy);
  this.homeBackdrop.parent=this.homeRoot;
  this.homeLayers=homePieces.map(({key,x,y,path})=>{
   const p:number[]=Array.from(path),positions:number[]=[];
   for(let i=0;i<p.length;i+=2)positions.push(p[i]-x,y-p[i+1],0);
   const layer=this.mesh(key,print,positions,p.map((v,i)=>v/(i%2?H:W)),cut(p));
   layer.parent=this.homeRoot;
   return layer;
  });
 }
 lateUpdate(){this.cores?.flush()}
 private cover(){
  const t=this.menu.homeTime,show=this.menu.onCover;
  this.homeRoot.active=show;
  for(const n of this.portraits)n.active=!show;
  for(const b of this.balls)b.ball.active=b.shade.active=show;
  if(!show){
   const intro=this.menu.modal==='intro';
   this.rivalSlot=intro?this.progress.opponentSlot:seniorSlot;
   if(intro){
    this.coverActors[0]({pose:Pose.Idle,x:-2500-this.extra,y:0,angle:0});
    const entrance=gesture(challenger(1,t,this.extra),this.rivalSlot,Math.max(0,t-.58));
    this.coverActors[1]({pose:this.progress.special&&this.progress.stage!==20?Pose.Windup:Pose.Idle,
     x:-104+entrance.x,y:-27+entrance.y,angle:entrance.angle});
   }else this.coverActors.forEach((draw,i)=>draw(challenger(i,t,this.extra)));
   return;
  }
  const w=this.width||W,h=this.height||H;
  // The camera pushes in with the flick, leaving the action controls stationary.
  const zoom=homeZoom(t,w,h);
  this.place(this.homeBackdrop,mid,cy,685,zoom);
  for(let i=0;i<this.homeLayers.length;i++){
   const key=homePieces[i].key,layer=this.homeLayers[i];
   const pose=homePose(key,t,this.menu.depth(key),w);
   this.place(layer,pose.x,pose.y,300+i,pose.scale);
   layer.angle=pose.angle;
  }
  for(const b of this.balls){
   const {x,y,r,floor,angle}=homeBall(!!b.red,t,w,h,this.menu.flickTime);
   if(!b.red)b.glass.setDesign(this.progress.equipped);
   const size=r*490/(R*F);
   b.ball.setPosition((x-mid)*490/F,(cy-y)*490/F,-490);
   b.ball.setScale(size,size,size);
   b.ball.setRotationFromEuler(0,Math.sin(t*.8+b.red)*24,angle+(!b.red&&this.progress.equipped==='cat'?34:0));
   b.glass.showcase(t,b.red,this.menu.depth('flick'));
   const shadowScale=r*570/(R*F);
   b.shade.setPosition((x-mid)*570/F,(cy-floor+r*.1)*570/F,-570);
   b.shade.setScale(shadowScale,.43*shadowScale,1);
  }
 }
 private giveBall(spot:NonNullable<ReturnType<typeof loanSpot>>,support=false){
  this.noticeTime=this.t;
  this.sender=chooseLender(lenders.length,this.sender);
  const b=this.borrowed=spot.ball as Ball;
  Object.assign(b,spot.pos,{vx:0,vy:0,rollX:0,rollY:0,spin:0,flash:0,dustDistance:0,waterDistance:-1,drift:0});
  b.glass.reset(this.balls.indexOf(b));
  Quat.identity(b.rotation);
  this.notice=support?['同伴支援',(b.red?'红方':'蓝方')+'补回一颗弹珠']:['借你一颗',(b.red?'红方':'蓝方')+' 获得一颗普通弹珠'];
 }
 private applyEvent(id:Incident){
  this.noticeTime=this.t;this.notice=null;
  switch(id){
   case Incident.Teacher:
    if(this.match.stage===3){
     this.notice=['老师来了','本关双方禁用技能'];
     this.sound.patrol(false);
     break;
    }
    this.match.beginPatrol();this.power=Skill.Normal;
    this.acting.patrol(this.t);this.sound.patrol(true);break;
   case Incident.Wind:
    this.match.beginWind();break;
   case Incident.Sweat:
    this.match.beginSweat();break;
   case Incident.Loan:{
    const spot=loanSpot(this.balls,this.match.layout);
    if(spot)this.giveBall(spot);
    break;
   }
   case Incident.Sweep:
    this.notice=['值日生','正在清扫桌面'];
    this.swept=sweepBatch(this.match.layout,this.match.stage===4);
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
  const a=this.table.angle*Math.PI/180;
  const shift=new Vec4(dx,Math.abs(dx)*.32,Math.cos(a),Math.sin(a));
  for(const b of this.pool)if(!b.red)b.glass.mat.setProperty('tablePose',shift);
  for(const b of this.satellites)b.glass.mat.setProperty('tablePose',shift);
  if(this.menu.venue==='court'){
   this.sports.setProperty('shift',shift);
   this.sportsShadow.setProperty('shift',shift);
  }
  this.scenery.setProperty('params',new Vec4(-1,this.width,this.height,dx));
 }
 // Precess about the steel point, keeping the contact centre fixed.
 private orientTop(){
  const phase=this.t*2.6,y=Math.sin(phase);
  this.axis.set(Math.cos(phase),-.6*y,.8*y);
  Quat.fromAxisAngle(this.tilt,this.axis,.016+.063*this.daylight.y);
  Quat.fromAxisAngle(this.delta,this.normal,this.topAngle);
  Quat.multiply(this.delta,this.tilt,this.delta);
 }
 // The painted courtyard supplies both the light patches on the slab and
 // the light falling on the models. Keep the drifting offset in image pixels.
 private updateYard(dt:number,moved:boolean){
  const sun=this.daylight;
  sun.x=this.t;sun.y*=Math.exp(-4*dt);
  sun.z=3.8*Math.sin(this.t*1.13)+1.9*Math.sin(this.t*2.2);
  sun.w=2.4*Math.sin(this.t*.89);
  this.summer.z=sun.z;this.summer.w=sun.w-5;
  this.deskPaint.setProperty('registration',this.summer);
  this.yard.setProperty('daylight',sun);
  const base=this.match.stage===17?17:5;
  this.topAngle=(this.topAngle+dt*(base+12*sun.y))%(2*Math.PI);
  // Each cup carries its own decaying waves, including after the cup stops.
  if(moved)for(let i=0;i<this.cups.length;i++){
   const cup=this.cups[i],p=cup.prop,tea=cup.tea;
   const impulse=Math.hypot(p.vx-cup.vx,p.vy-cup.vy);
   if(impulse>95){
    tea.z=this.t;tea.w=Math.min(1,impulse/740);
   }
   cup.vx=p.vx;cup.vy=p.vy;tea.x=p.x;tea.y=p.y;
   this.yard.setProperty(i?'teaB':'teaA',tea);
  }
 }
 private afterShot(newRound:boolean){
  if(this.match.result)return;
  const help=this.events.teammate(this.balls,this.match.layout,this.match.redLosses);
  if(help)this.giveBall(help,true);
  else if(newRound){
   const id=this.events.draw(this.match.round,this.balls,this.match.layout);
   if(id!==null)this.teacher.play(id);
  }
 }
 private endAdventure(){
  this.g.clear();
  for(const n of this.arenaUI)n.active=false;
  this.menu.showEnding(new Map(this.rivalSheets).set(0,this.faces));
 }
 private endCloseUp(show=true){
  if(!this.closeUp)return;
  this.closeUp=null;this.lens.node.setRotationFromEuler(0,0,0);
  this.lens.fov=360/Math.PI*Math.atan(this.height*.5/F);
  this.menu.setCinematic(false);this.statusKey='';this.g.clear();
  for(const n of this.arenaUI)n.active=show;
 }
 private filmDrop(){
  const {ball,age}=this.closeUp;
  const {focus}=closeUpBeat(age),zoom=1+.54*focus;
  const p=ball.ball.worldPosition;
  // Pivot about the eye. Limit the pan to the newly cropped part of the backdrop.
  const limit=(span:number)=>Math.atan(span/(2*F))-Math.atan(span/(2*F*zoom));
  const steer=(offset:number,span:number)=>limit(span)*Math.max(-1,Math.min(1,-offset*F/(p.z*span*.32)));
  const degrees=180/Math.PI;
  this.lens.node.setRotationFromEuler(.94*degrees*steer(p.y,this.height),-.90*degrees*steer(p.x,this.width),0);
  this.lens.fov=360/Math.PI*Math.atan(this.height*.5/(F*zoom));
  const v=this.lens.node.inverseTransformPoint(this.axis,p);
  drawCloseUp(this.g,this.width,this.height,-F*zoom*v.x/v.z,-F*zoom*v.y/v.z,age,focus,!ball.red);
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
  // Stretch real time for the fall, keeping the physics step and all forces unchanged.
  dt=this.strike.advance(dt);
  let shake=this.strike.kick;
  if(this.cast?.red&&this.match.ultimate){
   const time=this.t-this.fired;
   shake+=9*Math.sin(time*95)*Math.exp(-time*6);
  }
  if(this.closeUp){
   this.closeUp.age+=dt;
   dt*=closeUpBeat(this.closeUp.age,this.closeUp.travel).speed;
   // Keep the HUD off until the ball disappears, avoiding a flash before the win panel.
   if(this.closeUp.age>=closeUpDuration&&this.closeUp.ball.fall>=.42)this.endCloseUp();
  }else if(this.slow>0){
   const age=.44-this.slow;
   this.slow=Math.max(0,this.slow-dt);
   shake=11*Math.sin(age*108)*Math.exp(-age*11);
   dt*=.32+.68*Math.max(0,1-this.slow/.16)**2;
  }
  this.clearLights();
  this.t+=dt;
  if(this.menu.venue==='court'){
   this.water.w=this.t;this.sports.setProperty('water',this.water);
   this.courtRegistration.w=1+this.t;
   this.scenery.setProperty('registration',this.courtRegistration);
  }
  this.shiftDesk(deskKick(this.t-this.bumpTime,this.bumpSide)+shake);
  if(this.duelTime<0&&!this.borrowed&&this.match.side&&!this.moving&&!this.match.result)this.computer();
  const inFlight=this.moving;
  if(this.returning){
   const {at,ball}=this.returning,age=this.t-at;
   if(age>=liftOff&&age-dt<liftOff)this.sound.toss();
   if(age>=touchdown&&age-dt<touchdown){
    this.sound.bounce(0);ball.flash=1;
    this.notice=['替身弹','已安全归位'];this.noticeTime=this.t;
   }
   if(age>=recallDuration)this.returning=null;
  }
  this.remainder+=dt;
  // Keep the opening layout intact while the toss or a loan covers the table.
  const drift=this.match.wind&&this.duelTime<0&&!this.borrowed&&!this.wiping;
  while(this.remainder>=tick){
   if(this.moving&&this.remainder<2*tick)this.rememberStep();
   const filming=!!this.closeUp;
   if(this.moving||drift)this.step();
   this.remainder-=tick;
   if(!filming&&this.closeUp){
    // Start tracking at the rim even if a long frame would otherwise run past it.
    this.previous.clear();
    this.remainder*=closeUpBeat(0,this.closeUp.travel).speed;
   }
   if(this.strike.paused){
    // Hold the exact collision pose, even on frames spanning several solver ticks.
    this.previous.clear();
    this.remainder=this.strike.advance(this.remainder);
   }
  }
  if(this.closeUp&&(!this.moving||!this.balls.some(b=>!b.fall)))this.endCloseUp();
  if(!this.moving&&this.previous.size)this.previous.clear();
  // Wind and sweat can change the pose and pull sound even with a still finger.
  if(this.touch!==-1&&this.picked&&!this.menu.overCancel&&(drift||this.match.sweating))this.trackAim(this.picked);
  if(this.menu.venue==='yard')this.updateYard(dt,inFlight);
  if(inFlight)this.drawSupplies();
  else if(this.spinningTop){
   this.orientTop();
   this.spinningTop.setRotation(this.delta);
  }
  let highlight=false,newRound=false;
  if(inFlight&&!this.moving){
   const patrol=this.match.patrolling;
   const shot=!this.disturbance;
   if(this.sweeping){
    this.match.layout=this.match.layout.filter(p=>!p.fall&&!this.swept.includes(p));
    this.swept=[];this.drawSupplies();
    this.noticeTime=this.t;this.notice=['清扫完毕',this.match.layout.length?'剩余 '+this.match.layout.length+' 件文具':'桌面已清空，放手一击！'];
   }
   this.disturbance=false;
   const striker=this.match.side,round=this.match.round;
   this.cast=null;this.skill=0;this.match.settle(this.balls,shot);
   if(shot){
    this.gainTime=this.t;
    if(this.match.lastFuelGain)this.perk('无限火力 · 怒气 +'+this.match.lastFuelGain,4);
    if(!striker)this.progress.recordShot(this.match.lastDrops);
    const passive=characters[this.match.character].skill;
    if(this.match.repeated){
     this.notice=striker?[this.match.stage===15?'最后冲刺':'跳绳连击','对手再出手一次']:[characters[this.match.character].bonus.again?passive:'再来一杆','连续击落，继续出手'];
     this.noticeTime=this.t;
    }else if(this.match.lastStreakGain){
     this.notice=[passive,'连续命中 · 怒气 +'+this.match.lastStreakGain];this.noticeTime=this.t;
    }
    highlight=this.match.highlights.length>0&&this.match.result!=='draw';
    if(!this.match.result&&this.t>=this.speechUntil){
     const left=this.balls.filter(b=>b.red&&!b.fall).length;
     const line=this.talk.react(this.rivalSlot,this.t,!!striker,this.match.lastDrops,left,this.match.redReady);
     if(line){this.speechUntil=this.t+1.72;this.speech.string=line}
    }
   }
   if(this.match.phaseNotice&&!this.match.result){
    this.awakening=this.t;
    this.notice=[this.match.phaseNotice,this.match.stage===15?'满怒 · 追加一杆':this.match.phase===3?'护盾 · 每回合满怒':'满怒 · 技能消耗 60'];
    this.noticeTime=this.t;
    this.speech.string=this.match.stage===15?'热身结束，认真了！':this.match.phase===3?'赌上孩子王的名号！':'该拿出真本事了！';
    this.speechUntil=this.t+1.65;
   }
   if(patrol&&!this.match.patrolling){
    this.acting.leave(this.t);this.sound.patrol(false);
   }
   newRound=shot&&this.match.round!==round;
   if(!highlight)this.afterShot(newRound);
   this.turnTime=this.t;this.aimTime=-1;this.heavy=null;
  }
  if(this.match.result&&this.progress.active&&this.progress.phase==='battle'){
   this.progress.finish(this.match.result);
   if(this.progress.completed&&!highlight){this.endAdventure();return}
  }
  if(!this.moving&&this.displacement)this.shiftDesk(0);
  if(highlight){
   const faces=(slot:number)=>slot>seniorSlot?this.rivalSheets.get(chapterIndex(slot)):this.faces;
   this.sound.pauseEffects();
   this.menu.showHighlight(this.rivalSlot,faces(this.rivalSlot),faces(this.match.character),()=>{
    if(this.progress.active&&this.progress.completed)this.endAdventure();
    else{
     if(this.match.result)for(const n of this.arenaUI)n.active=true;
     this.afterShot(newRound);
    }
   });
  }
  this.drawParticles();
  let fastest=0;
  for(const b of this.balls){
   const age=this.t-this.noticeTime;
   if(this.borrowed===b){
    if(age>=releaseAt&&age-dt<releaseAt)this.sound.toss();
    contacts.forEach((at,i)=>{
     if(age>=at&&age-dt<at){this.sound.bounce(i);b.flash=.54/(i+1)}
    });
    if(loanFlight(age,b.red).done){
     b.fall=0;this.match.returned(b.red);this.borrowed=null;this.noticeTime=this.t;
    }
   }
   const loan=this.borrowed===b;
   const old=this.previous.get(b),alpha=this.remainder/tick;
   const fall=old?old.fall+(b.fall-old.fall)*alpha:b.fall;
   b.ball.active=loan?age>=.09:fall<.42;b.shade.active=!fall;
   if(!b.ball.active)continue;
   const x=old?old.x+(b.x-old.x)*alpha:b.x,y=old?old.y+(b.y-old.y)*alpha:b.y;
   const flight=this.returning?.ball===b&&!b.fall?recallPose(this.returning.from,b,this.t-this.returning.at):null;
   const point=flight?world(flight.x,flight.y,R+flight.height):loan?this.loanPoint(b,age):world(x,y,R);
   if(!loan)point.y-=fall*fall*2600;
   b.ball.setPosition(point);
   if(flight){
    Quat.fromEuler(this.delta,flight.spin,0,0);
    b.ball.setRotation(Quat.multiply(this.delta,this.delta,b.rotation));
   }else if(loan)b.ball.setRotationFromEuler(0,Math.max(0,age-releaseAt)*720/(contacts[2]-releaseAt),0);
   else b.ball.setRotation(old?Quat.slerp(this.delta,old.rotation,b.rotation,alpha):b.rotation);
   const size=flight?flight.scale:loan?.72+.28*loanFlight(age,b.red).travel:1-fall*1.4;
   b.ball.setScale(size,size,size);
   b.flash=Math.max(0,b.flash-dt*6);
   const drift=this.match.wind?b.drift:0;
   let active=b===this.cast?this.skill:b===this.picked?this.power:Skill.Normal;
   // Leave the glass visible under the custom crest instead of the fire shader.
   if(b.red&&active===Skill.Fire&&this.match.stage!==15&&this.match.stage!==19&&
      (this.cast?this.match.special:active===this.match.signature))active=Skill.Normal;
   if(active===Skill.Steel)this.reflectNearest(b);
   b.glass.roll(dt,b.rollX+drift,b.rollY,loan?12:b.spin,b.flash,active,
    b===this.picked&&!this.menu.overCancel?this.charge():0);
   const dye=active===Skill.Split?9:active===Skill.Steel||b.red?0:rewardDesign(this.progress.equipped);
   if(b.light.y!==dye){b.light.y=dye;b.shadow.setProperty('params',b.light)}
   const gy=-.6*point.y+.8*(point.z+D);
   if(flight)b.shade.active=gy>=-442&&gy<=480&&Math.abs(point.x)<=600+.036*(gy+442);
   else if(loan)b.shade.active=age>=releaseAt&&gy>-442;
   // Project along the desk normal. A small lift keeps the quad above the wood.
   b.shade.setPosition(world(point.x,gy,1.2));
   const height=flight?flight.height:loan?Math.max(0,.8*point.y+.6*(point.z+D)-R):0;
   const spread=1+Math.min(.85,height/260);
   b.shade.setScale(spread,spread,1);
   if(b.light.y){
    // Project the core's rotated X axis onto the sloped table.
    const q=b.ball.rotation;
    const x=1-2*(q.y*q.y+q.z*q.z);
    const y=-1.2*(q.x*q.y+q.z*q.w)+1.6*(q.x*q.z-q.y*q.w);
    if(x!==b.light.z||y!==b.light.w){
     b.light.z=x;b.light.w=y;b.shadow.setProperty('params',b.light);
    }
   }
   const v=speed(b);
   if(!b.fall)fastest=Math.max(fastest,v);
  }
  for(const s of this.satellites){
   const b=s.body;
   s.ball.active=s.shade.active=!!b;
   if(!b)continue;
   const alpha=this.remainder/tick,x=s.x+(b.x-s.x)*alpha,y=s.y+(b.y-s.y)*alpha;
   // Grow out of the main sphere as the real paths diverge. A soft
   // launch must not produce two full-size overlapping marbles.
   const separation=Math.hypot(x-this.cast.x,y-this.cast.y);
   const u=Math.min(1,separation/(R*1.6));
   const size=.6*Math.max(.002,u*u*(3-2*u));
   s.ball.setPosition(world(x,y,R*size));s.ball.setScale(size,size,size);
   s.ball.setRotation(Quat.slerp(this.delta,s.old,s.rotation,alpha));
   s.shade.setPosition(world(x,y,1.2));s.shade.setScale(size,size,1);
   const rot=s.ball.rotation;
   s.shadow.setProperty('params',s.light.set(2,9,1-2*(rot.y*rot.y+rot.z*rot.z),
    -1.2*(rot.x*rot.y+rot.z*rot.w)+1.6*(rot.x*rot.z-rot.y*rot.w)));
  }
  if(!highlight)this.sound.update(this.t,fastest);
  this.acting.followAim(dt);
  for(let side=0;side<2;side++){
   let motion=this.wiping?wipingPlayer(this.t-this.noticeTime,side):this.acting.player(side,this.t);
   if(this.match.result){
    const won=this.match.result===(side?'red':'blue');
    motion.pose=this.match.result==='draw'?Pose.Worry:won?Pose.Cheer:Pose.Loss;
    if(won)motion=celebrate({pose:Pose.Cheer,x:0,y:0,angle:0},side?this.rivalSlot:this.match.character,this.t-this.turnTime);
   }
   // Keep the throwing hand clear of the near screen edge.
   if(!side && motion.pose===Pose.Flick)motion.y-=18;
   if(side)this.actors[side](motion);
   else this.actors[side]({...motion,y:motion.y+(this.height-H)/2});
   const furious=(side?this.match.redReady:this.match.rage[side]>=rageFull)&&!this.match.result&&!this.match.skillsLocked;
   this.actors[side+2]({pose:furious&&motion.pose===Pose.Idle?Pose.Windup:motion.pose,x:side?-this.redShift:0,y:motion.y*.06,angle:motion.angle*.25});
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
   if(this.match.boosts.start&&![14,19].includes(this.match.stage))this.perk('开门红 · 怒气 +50');
   if(this.match.playerCard){
    this.notice=['幸运抽卡',this.match.playerCard];this.noticeTime=this.t;
   }
   if(this.match.card){
    this.speech.string='我抽到了「'+this.match.card+'」！';this.speechUntil=this.t+2;
   }
   if(this.match.stage===3){
    this.teacher.play(Incident.Teacher);
    this.sound.patrol(true);
   }
  }
  if(this.closeUp){this.filmDrop();return}
  if(highlight&&this.match.result){
   this.g.clear();
   for(const n of this.arenaUI)n.active=false;
   return;
  }
  this.renderHud();
 }
}
