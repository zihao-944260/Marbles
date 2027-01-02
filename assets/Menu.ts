import {BookTurn} from './BookTurn';
import {homeEffects} from './HomeEffects';
import {ComicScene} from './ComicScene';
import {SchoolOpening} from './SchoolOpening';
import {SummerEnding} from './SummerEnding';
import {ChapterTransition} from './ChapterTransition';
import {characters} from './Characters';
import {Match,rageCost,rageFull,Skill,names,Loadout} from './Match';
import {Progression,boxSlots,upgrades,rare,legend,chapter,chapters,chapterIndex,seniorSlot} from './Progression';
import {homeHit,homePose,homeBall,homeOffset,homeEntrance} from './HomeArt';
import {skillColors,skillIcon,skillX,utilityX,utilityTile,statsTile,skillY} from './ComicControls';
import {modelSkins} from './GlassModels';
import {R,Venue,venues} from './Dynamics';
const venueNames=['放学后的教室','小卖部门口','雨后的操场','奶奶家的院子'];
const skillSpot=(id:number)=>({x:313+(id-1)%3*324,y:id<=3?355:671});
const venueSpot=(i:number)=>({x:618+i%2*436,y:373+Math.floor(i/2)*142});
import {Glass,CoreMeshes,rewardDesign} from './Glass';
import {Camera,Material,Rect,Mesh,MeshRenderer,EffectAsset,Sprite,SpriteFrame,Texture2D,Node,Label,Color,Graphics,UITransform,Layers} from 'cc';
import {Sound} from './Sound';

const ink=new Color(16,12,25),cream=new Color(255,251,220),gold=new Color(255,211,54);
const cyan=new Color(91,226,255),blue=new Color(18,104,239),ruby=new Color(232,31,62);
const center=836,mid=470.5;
const turnDuration=.34;
const classmateName=(i:number)=>i?chapter[i-1].rival:'蓝发带';
const bookTabs=['教室','小卖部','操场','院子'];
const bookSpot=(i:number)=>({x:266+i%3*212,y:390+Math.floor(i/3)*274});
const tips=['','高速击发，适合远射','加重球身，强力击退','穿过己方球和障碍','出界后返回击发点','连锁击退附近两球','首次碰撞后随机分裂'];
const statsX=403;
const offerX=(i:number,count:number)=>center+(i-(count-1)/2)*468;
const previewOffset=34,caseRadius=90;
const slot=(i:number)=>({x:332+i%4*336,y:363+Math.floor(i/4)*283});

const near=(a:number,b:number,r:number)=>Math.abs(a-b)<=r;

// Below the red portrait and the WeChat capsule, in the same design space as touch events.
const cancelX=1546,cancelY=226;
type DragState='idle'|'aim'|'cancel';
export type GameButton='reset'|'again'|'slot0'|'slot1';
type Button=string;
export class Menu {
 home=true;
 venue:Venue='classroom';
 modal: ''|'skills'|'comic'|'opening'|'ending'|'venues'|'book'|'collection'|'upgrades'|'stats'|'intro'|'report'|'retry'='';
 readonly transition:ChapterTransition;
 private quickVenue:Venue='classroom';
 private requestedVenue:Venue=null;
 private requestId=0;
 // A saved boss reward still belongs to the chapter just completed.
 private get resumeVenue(){
  const p=this.progress;
  return p.phase==='choice'&&p.bossWon?chapters[p.group-1].venue:p.venue;
 }
 private loadingHint='';
 private async openCollection(){
  const id=this.requestId;
  try{
   if(!this.cores.ready){
    this.loadingHint='正在打开弹珠铁盒…';this.draw();
    await this.cores.prepare();
   }
   if(id!==this.requestId)return;
   this.loadingHint='';this.modal='collection';
  }catch(error){
   if(id!==this.requestId)return;
   this.loadingHint='弹珠加载失败，请点击铁盒重试';
   console.warn('Collection unavailable',error);
  }
  this.draw();
 }
 private async loadSelection(venue:Venue,action:'quick'|'new'|'start'|'cross'|'enter'){
  const id=this.requestId;
  this.requestedVenue=venue;
  this.loadingHint=action==='quick'?'正在加载'+venueNames[venues.indexOf(venue)]+'…':'正在准备对局…';
  const boss=action==='enter'&&this.progress.special;
  let first:Texture2D;
  try{
   [first]=await Promise.all([action==='new'?this.getFaces(0):boss?this.getFaces(this.progress.group):null,this.prepare(venue),
    action==='cross'?this.transition.prepare():null]);
  }catch(error){
   if(id!==this.requestId)return;
   this.requestedVenue=null;
   this.loadingHint='加载失败，请检查网络后重新选择';
   console.warn('Bundle load failed',venue,error);
   if(this.modal==='upgrades'||this.modal==='report'){this.modal='';this.setHome(true)}
   else this.draw();
   return;
  }
  // A newer tap may have selected another venue while a download was in flight.
  if(id!==this.requestId)return;
  this.loadingHint='';this.requestedVenue=null;
  if(action==='cross'){
   const group=this.progress.group;
   this.transition.start(group,this.backgrounds.get(chapters[group-1].venue),this.backgrounds.get(venue),
    venueNames[venues.indexOf(venue)],()=>this.showChapter());
   return;
  }
  if(boss){
   this.showComic(new ComicScene(this.canvas.node,this.photoInk,this.sound,this.progress.stage,first,this.backgrounds.get(venue)),()=>this.setHome(false));
   return;
  }
  if(action==='enter'){this.modal='';this.setHome(false);return}
  if(action==='new'){
   this.progress.start();this.selectVenue('classroom');
   this.modal='opening';
   if(!this.home)this.setHome(true);else this.draw();
   this.opening=new SchoolOpening(this.canvas.node,this.sheet,first,this.photoInk,this.sound);
   this.opening.update(0,this.width,this.height);
   return;
  }
  if(action==='start'){this.showChapter();return}
  this.quickVenue=venue;this.selectVenue(venue);
  this.modal='';this.progress.leave();this.setHome(false);
 }
 private selectVenue(venue:Venue){
  if(this.venue===venue)return;
  this.venue=venue;this.switchVenue(venue);this.sound.select(venue);
 }
 showChapter(){
  this.progress.resume();
  this.selectVenue(this.resumeVenue);
  this.modal=this.progress.phase==='choice'?'upgrades':'intro';
  this.homeTime=0;
  if(!this.home)this.setHome(true);
  this.draw();
 }
 private comic:ComicScene;
 private afterComic:()=>void;
 private showComic(scene:ComicScene,after:()=>void){
  this.down=null;this.pending=false;this.finger=-1;this.travel=0;
  this.comic=scene;this.afterComic=after;this.modal='comic';
  this.draw();scene.update(0,this.width,this.height);
 }
 showHighlight(slot:number,faces:Texture2D,playerFaces:Texture2D,after:()=>void){
  const m=this.currentMatch();
  this.showComic(new ComicScene(this.canvas.node,this.photoInk,this.sound,slot,faces,null,
   {player:m.character,faces:playerFaces,words:m.highlights,drops:m.lastDrops}),after);
 }
 private finishComic(){
  const after=this.afterComic;
  this.comic.destroy();this.comic=null;this.afterComic=null;this.modal='';
  this.draw();after();
 }
 private opening:SchoolOpening;
 private finishOpening(){
  this.opening.destroy();this.opening=null;this.showChapter();
 }
 private ending:SummerEnding;
 showEnding(sheets:ReadonlyMap<number,Texture2D>){
  this.modal='ending';
  this.down=null;this.pending=false;this.finger=-1;
  this.draw();
  this.ending=new SummerEnding(this.canvas.node,this.photoInk,this.backgrounds.get('yard'),sheets,this.currentMatch().character,this.sound);
  this.ending.update(0,this.width,this.height);
 }
 private finishEnding(){
  this.ending.destroy();this.ending=null;this.showReport();
 }
 showReport(){this.modal='report';this.draw()}
 private exiting=false;
 confirmRetry(exit=false){this.exiting=exit;this.settings=false;this.modal='retry';this.draw()}
 showUpgrades(){this.modal='upgrades';this.draw()}
 homeTime=0;
 setCinematic(active:boolean){this.canvas.node.active=!active}
 settings=false;
 private drag:DragState='idle';
 get overCancel(){return this.drag==='cancel'}
 setAim(point?:{x:number,y:number}){
  const next=!point?'idle':near(point.x,cancelX,119)&&near(point.y,cancelY,70)?'cancel':'aim';
  if(this.drag===next)return;
  this.drag=next;this.dirty=true;
 }
 private coverMarks:Graphics;
 private skillSticker:Node;
 flickTime=-1;
 private canvas:Graphics;
 private words:Label[]=[];
 private previews:{node:Node,glass:Glass}[]=[];
 private sheet=new SpriteFrame();
 private displayRoot:Node;
 private caseCamera:Camera;
 destroy(){this.comic?.destroy();this.opening?.destroy();this.ending?.destroy();this.photoRequest++;this.photoJobs.clear();this.photoInk.destroy();this.photoFrames.forEach(f=>f.destroy());this.transition.destroy();this.requestId++;this.previews.forEach(p=>p.glass.destroy());this.skillSamples.forEach(p=>p.glass.destroy());this.displayRoot?.destroy();this.sheet.destroy()}
 private count=0;
 private finger=-1;
 private turnPreview:{i:number,x:number,y:number,dragged:boolean}|null=null;
 private slider=-1;
 private dirty=false;
 private settled=false;
 private down:Button=null;
 private inside=false;
 private travel=0;
 private released=-1;
 private releaseDepth=0;
 private pending=false;
 private originX=0;private originY=0;private scale=1;private offset=0;
 private width=1672;private height=941;
 constructor(parent:Node,private sound:Sound,private change:(home:boolean)=>void,private gameHit:(x:number,y:number)=>GameButton,private gameClick:(key:GameButton)=>void,private progress:Progression,private glassEffect:EffectAsset,private room:Texture2D,private cores:CoreMeshes,private sphere:Mesh,private backgrounds:ReadonlyMap<Venue,Texture2D>,private switchVenue:(venue:Venue)=>void,private prepare:(venue:Venue)=>Promise<void>,yearbook:EffectAsset,private getFaces:(group:number)=>Promise<Texture2D>,private currentMatch:()=>Match){
  this.photoInk.initialize({effectAsset:yearbook});
  this.transition=new ChapterTransition(parent,this.sound);
  this.sheet.texture=room;this.sheet.packable=false;
  const marks=new Node('Glass reflections');marks.layer=Layers.Enum.UI_2D;marks.parent=parent;
  marks.addComponent(UITransform);this.coverMarks=marks.addComponent(Graphics);
  const n=new Node('Classroom menus');n.layer=Layers.Enum.UI_2D;n.parent=parent;
  n.addComponent(UITransform);this.canvas=n.addComponent(Graphics);
  this.skillSticker=this.createSkillSticker(n);
  this.draw();
 }
 resize(w:number,h:number){this.width=w;this.height=h;this.draw()}
 depth(key:Button){return key===this.down?this.travel:0}
 private transform(key:Button,x:number,y:number,draw:()=>void){
  const d=this.depth(key);
  this.originX=x;this.originY=y;this.scale=1-d*.085;this.offset=d*9;
  draw();this.scale=1;this.offset=0;
 }
 private tx(x:number){return this.originX+(x-this.originX)*this.scale}
 private ty(y:number){return this.originY+(y-this.originY)*this.scale+this.offset}
 private text(str:string,x:number,y:number,size:number,c=cream,edge=0,angle=0,outline=ink,italic=false,
  align:Label['horizontalAlign']=Label.HorizontalAlign.CENTER){
  let l=this.words[this.count++];
  if(!l){
   const n=new Node('Lettering');n.parent=this.canvas.node;n.layer=Layers.Enum.UI_2D;
   n.addComponent(UITransform);l=n.addComponent(Label);l.isBold=true;this.words.push(l);
  }
  if(l.node.parent!==this.canvas.node)l.node.parent=this.canvas.node;
  l.horizontalAlign=align;
  const ax=align===Label.HorizontalAlign.LEFT?0:align===Label.HorizontalAlign.RIGHT?1:.5;
  l.node.getComponent(UITransform).anchorX=ax;
  l.node.active=true;l.node.setPosition(this.tx(x)-center,mid-this.ty(y));l.node.setScale(this.scale,this.scale,1);l.node.angle=angle;
  l.isItalic=italic;l.fontSize=size;l.lineHeight=size+edge*2+8;l.string=str;l.color=c;
  l.enableOutline=edge>0;l.outlineWidth=edge;l.outlineColor=outline;
 }
 private box(x:number,y:number,w:number,h:number,r:number,c:Color){
  const g=this.canvas;g.fillColor=c;w*=this.scale;h*=this.scale;g.roundRect(this.tx(x)-center-w/2,mid-this.ty(y)-h/2,w,h,r*this.scale);g.fill();
 }
 private dot(x:number,y:number,r:number,c:Color){
  const g=this.canvas;g.fillColor=c;g.circle(this.tx(x)-center,mid-this.ty(y),r*this.scale);g.fill();
 }
 private poly(p:number[],c:Color){
  const g=this.canvas;g.fillColor=c;g.moveTo(this.tx(p[0])-center,mid-this.ty(p[1]));
  for(let i=2;i<p.length;i+=2)g.lineTo(this.tx(p[i])-center,mid-this.ty(p[i+1]));
  g.close();g.fill();
 }
 private unreadDot(x:number,y:number){
  this.dot(x,y,18,ink);this.dot(x,y,15,Color.WHITE);this.dot(x,y,12,ruby);this.dot(x-4,y-4,3,cream);
 }
 private star(x:number,y:number,r:number,c:Color){
  this.poly([x,y-r,x+r*.24,y-r*.23,x+r*.84,y,x+r*.24,y+r*.23,x,y+r,x-r*.24,y+r*.23,x-r*.84,y,x-r*.24,y-r*.23],c);
 }
 private button(x:number,y:number,w:number,h:number,c:Color){
  const shape=[-1,.95,-.87,-.72,1.1,-1.12,.95,.38,1.04,.31,.85,.82,-.88,1.1];
  for(const [k,dy,color] of [[1.09,9,ink],[1.04,1,cream],[1,0,ink],[.92,0,c]] as [number,number,Color][])
   this.poly(shape.map((v,i)=>i%2?y+dy+v*h*k/2:x+v*w*k/2),color);
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)
   this.dot(x+w*.365+i*6-j*2,y-h*.32+j*h*.15,1.3+i,ink);
 }
 private gear(x:number,y:number,r:number,c:Color){
  const p:number[]=[];
  for(let i=0;i<32;i++){
   const a=(i+.5)*Math.PI/16,k=r*(i%4<2?1:.76);
   p.push(x+k*Math.cos(a),y+k*Math.sin(a));
  }
  this.poly(p,c);
 }
 private heldTime=0;
 private inspecting=false;
 get holdingSkill(){return this.finger!==-1&&(this.down==='slot0'||this.down==='slot1')}
 private skillTip(){
  const i=this.down==='slot0'?0:1,m=this.currentMatch(),id=m.loadout[i];
  const cost=m.boosts.final&&m.lastBlue?0:rageCost(id,m.boosts);
  const x=1430,y=622,tip=skillX[i];
  this.poly([tip-28,y+57,tip,y+94,tip+24,y+57],ink);
  this.box(x,y,441,147,16,ink);
  this.box(x,y,431,137,12,skillColors[id]);
  this.box(x,y,422,128,9,ink);
  this.text(names[id],x-105,y-29,36,skillColors[id],0,2,ink,true);
  this.text(m.skillsLocked?'巡视禁用':cost?cost+' 怒气':'不限怒气',x+103,y-29,30,gold);
  this.text(tips[id],x,y+26,32,cream);
 }
 private cancelTarget(){
  const hot=this.overCancel,x=cancelX,y=cancelY;
  const shape=[-111,46,-91,-39,106,-56,90,-4,112,-11,79,42,-62,55];
  if(hot){
   this.poly([x-84,y-25,x-96,y-65,x-55,y-40,x-24,y-70,x-11,y-34,x+49,y-66,x+43,y-17,x+120,y+26,x+60,y+24,x+18,y+64,x-5,y+37,x-70,y+66,x-62,y+20,x-127,y+3],gold);
  }
  for(const [k,c] of [[1,ink],[.93,hot?gold:cream],[.84,hot?ruby:ink]] as [number,Color][])
   this.poly(shape.map((v,i)=>i%2?y+v*k:x+v*k),c);
  const u=x-60,v=y+3;
  this.dot(u,v,26,hot?ink:ruby);
  this.poly([u-17,v-10,u-9,v-17,u,v-7,u+12,v-18,u+18,v-10,u+7,v,u+16,v+11,u+8,v+17,u,v+7,u-13,v+18,u-18,v+10,u-7,v],hot?gold:cream);
  this.text(hot?'松手取消':'取消',x+23,y-6,hot?28:41,hot?gold:cream,hot?3:0,5,ink,true);
  this.poly([x-31,y+26,x+73,y+16,x+61,y+26,x-36,y+33],hot?gold:ruby);
 }
 private draw(){
  this.dirty=false;this.coverMarks.node.active=this.onCover;
  this.skillSticker.active=this.onCover;
  if(this.onCover)this.poseSkillSticker();
  this.canvas.clear();this.count=0;
  if(this.bookLayers&&this.modal!=='book')this.bookLayers.root.active=false;
  if(this.displayRoot)this.displayRoot.active=this.modal==='collection';
  this.previews.forEach(p=>p.node.active=this.modal==='collection');
  this.skillSamples.forEach(p=>p.node.active=false);
  this.portraits.forEach(p=>p.node.active=false);
  if(this.modal==='comic'||this.modal==='ending'||this.modal==='opening'){
   for(const word of this.words)word.node.active=false;
   return;
  }
  if(this.modal==='skills')this.skillPanel();
  else if(this.modal==='venues')this.venuePanel();
  else if(this.modal==='book')this.bookPanel();
  else if(this.modal==='intro')this.introPanel();
  else if(this.modal==='report')this.reportPanel();
  else if(this.modal==='retry')this.retryPanel();
  else if(this.modal==='stats')this.statsPanel();
  else if(this.modal)this.progressPanel();
  else if(this.settings)this.panel();
  else if(this.home)this.cover();
  else if(!this.currentMatch().result){
   if(this.drag!=='idle')this.cancelTarget();
   if(this.inspecting&&this.inside)this.skillTip();
   utilityX.forEach((x,i)=>{
    const key=i?'gear':'reset';
    this.transform(key,x,skillY,()=>{
     utilityTile(this.canvas,x-center,mid-this.ty(skillY),!i,this.scale,this.depth(key)>.1);
     this.text(i?'设置':this.progress.active?'重试':'重开',x-5,skillY+40,29,cream,2,3,ink,true);
    });
   });
   this.transform('stats',statsX,skillY,()=>{
    statsTile(this.canvas,statsX-center,mid-this.ty(skillY),this.scale,this.depth('stats')>.1);
    this.text('属性',statsX-5,skillY+40,29,cream,2,3,ink,true);
   });
  }
  for(let i=this.count;i<this.words.length;i++)this.words[i].node.active=false;
 }
 get onCover(){return this.home&&!this.settings&&!this.modal}
 // Draw once in local coordinates. The lettering follows the same pivot as the bolt.
 private createSkillSticker(parent:Node){
  const node=new Node('Skill sticker');node.layer=Layers.Enum.UI_2D;node.parent=parent;
  node.addComponent(UITransform);
  const g=node.addComponent(Graphics),white=Color.WHITE;
  const bolt=(points:number[],color:Color)=>{
   g.fillColor=color;g.moveTo(points[0],764-points[1]);
   for(let i=2;i<points.length;i+=2)g.lineTo(points[i],764-points[i+1]);
   g.close();g.fill();
  };
  bolt([-43,821,-51,811,-23,756,-63,759,-72,745,-19,663,-10,658,62,654,73,666,41,705,67,703,76,718,76,729,-32,820],white);
  bolt([-42,815,-45,810,-16,751,-61,754,-66,745,-14,665,60,659,67,666,30,711,65,708,71,719,71,726,-34,815],ink);
  bolt([-59,745,-11,670,58,664,12,716,63,713,-38,807,-6,745,-55,750],new Color(252,118,13));
  bolt([-59,745,-11,670,58,664,10,710,63,713,-38,807,-2,737],ink);
  bolt([-56,741,-9,673,51,668,2,718,57,714,-32,798,5,735],gold);
  bolt([-56,741,-9,673,51,668,-11,697],new Color(255,239,30));
  bolt([-45,731,-7,676,33,673,-4,682],white);
  bolt([-24,787,12,725,45,719,17,731],new Color(255,248,133));
  for(const outer of [true,false]){
   const title=new Node('Skills');title.layer=node.layer;title.parent=node;
   title.addComponent(UITransform);title.setPosition(0,764-842);
   const l=title.addComponent(Label);
   l.isBold=l.isItalic=l.enableOutline=true;l.fontSize=45;l.lineHeight=outer?73:63;
   l.color=outer?ink:white;l.outlineColor=outer?white:ink;l.outlineWidth=outer?10:5;
   l.string='技 能';
  }
  return node;
 }
 private poseSkillSticker(){
  const p=homePose('skills',this.homeTime,this.depth('skills'),this.width);
  this.skillSticker.setPosition(p.x-center,mid-p.y);
  this.skillSticker.setScale(p.scale,p.scale,1);
  this.skillSticker.angle=p.angle;
 }
 private cover(){
  const run=this.progress;
  const x=320-homeOffset(this.width),y=905+Math.min(80,(this.height-941)*.26);
  this.poly([x-317,y-21,x-294,y-27,x+291,y-25,x+322,y-15,x+303,y-8,x+326,y-5,x+308,y+8,x+320,y+13,x+278,y+24,x-305,y+26,x-289,y+19,x-324,y+12,x-308,y+6,x-324,y+3,x-304,y-13],ink);
  const stats='出战  '+run.playerName+'    /    最高 '+run.best+' 连胜    /    '+(run.openCollection?'可用':'收藏')+' '+run.availableCount+'/'+boxSlots.length;
  this.text(stats,x,y-2,run.playerName.length>3?26:29,cream,1,0,ink,true);
  for(const key of ['book','collection'] as const){
   if(!(key==='book'?run.unreadClassmates:run.unreadMarbles).length)continue;
   const badge=homePose(key,this.homeTime,this.depth(key),this.width);
   if(badge.scale>.65)this.unreadDot(badge.x+78*badge.scale,badge.y-86*badge.scale);
  }
  const pose=homePose('start',this.homeTime,this.depth('start'),this.width);
  this.originX=pose.x;this.originY=pose.y;this.scale=pose.scale;
  const u=pose.x-1316,v=pose.y-320;
  this.poly([1361+u,212+v,1554+u,143+v,1522+u,196+v,1498+u,207+v,1516+u,175+v],gold);
  this.poly([1408+u,178+v,1548+u,136+v,1472+u,162+v],cream);
  if(run.resumable){
   this.poly([u+1158,v+266,u+1577,v+222,u+1574,v+354,u+1158,v+393],new Color(255,231,0));
   this.text('继续冒险',u+1368,v+304,94,ink,2,5,ink,true);
  }
  this.scale=1;
  const hint=this.loadingHint||(run.saveFailed?'进度保存失败，请检查存储空间':'');
  if(hint||run.resumable){
   const next=run.phase==='choice'?(run.bossWon?'领取传说强化':'选择强化'):'第 '+run.stage+' 关 · '+run.level.name;
   this.text(hint||next+'   /   剩余 '+run.lives+' 次机会',1300+homeOffset(this.width),104,29,hint?gold:cream,4,3,ink,true);
  }
 }
 private draft:Loadout=[Skill.Fire,Skill.Steel];
 private activeSlot=0;
 private skillSamples:{node:Node,glass:Glass}[]=[];
 private sample(id:Skill,x:number,y:number,r:number){
  let item=this.skillSamples[id];
  if(!item){
   const node=new Node('Skill · '+names[id]);node.parent=this.canvas.node;node.layer=Layers.Enum.UI_2D;
   const sprite=node.addComponent(Sprite);
   sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=this.sheet;
   node.getComponent(UITransform).setContentSize(100,100);
   const glass=new Glass(this.glassEffect,this.room,true);
   glass.setDesign('glass');glass.roll(0,0,0,0,0,id);sprite.customMaterial=glass.mat;
   item=this.skillSamples[id]={node,glass};
  }
  item.node.active=true;
  item.node.setPosition(this.tx(x)-center,mid-this.ty(y));
  item.node.setScale(r*this.scale/50,r*this.scale/50,1);
 }
 private stamp(x:number,y:number,w:number,h:number,c:Color){
  this.poly([x-w/2+10,y-h/2+3,x+w/2,y-h/2-3,x+w/2-10,y+h/2-3,x-w/2,y+h/2+3],c);
 }
 private checkMark(x:number,y:number,r:number){
  this.dot(x,y,r,ink);this.dot(x,y,r-4,gold);
  this.poly([-15,-1,-10,-6,-3,1,10,-12,15,-7,-3,12].map((v,i)=>(i%2?y:x)+v*r/24),ink);
 }
 private menuExit(key:string,title:string,x:number,y:number){
  this.transform(key,x,y,()=>{
   this.stamp(x,y+4,182,68,ink);this.stamp(x,y,174,60,cream);
   this.stamp(x,y,165,51,ink);
   this.poly([x-64,y,x-45,y-15,x-45,y-6,x-30,y-6,x-30,y+5,x-45,y+5,x-45,y+14],gold);
   this.text(title,x+17,y-2,31,cream,0,2,ink,true);
  });
 }
 private skillPanel(){
  const paper=new Color(255,246,211),ruling=new Color(199,201,179),navy=new Color(27,41,74);
  this.box(center,mid,this.width+4,this.height+4,1,new Color(13,13,31,169));
  // The binding and page edges stay fixed when a card is pressed.
  this.box(845,484,1500,823,38,ink);this.box(841,468,1493,812,32,blue);
  this.box(841,468,1471,800,27,ink);this.box(843,468,1458,788,22,new Color(208,173,111));
  this.box(838,461,1456,784,21,paper);
  for(let y=106;y<850;y+=40)this.box(835,y,1438,1.8,0,ruling);
  this.box(157,460,2,780,0,new Color(236,142,122));
  for(let y=127;y<=799;y+=61){
   this.dot(129,y,14,ink);this.box(104,y,67,20,9,ink);this.box(104,y-2,60,11,5,new Color(111,146,179));
   this.box(100,y-5,48,4,2,cream);
  }
  this.poly([171,102,529,66,502,109,550,98,502,180,163,199,189,158,147,162],ink);
  this.poly([178,105,512,76,482,119,536,107,497,173,177,191,204,149,160,155],ruby);
  this.star(203,129,18,gold);this.star(478,153,15,cream);
  this.text('技能搭配',345,131,59,cream,4,4,ink,true);
  const discounted=this.progress.resumable&&(this.progress.levels.fire||this.progress.levels.steel);
  this.text('点选右侧技能位，再点卡片替换',830,discounted?119:140,32,navy,0,0,ink,true);
  if(discounted)this.text('金色怒气值：快速对战 → 本次冒险',830,159,25,navy);
  this.menuExit('stay','取消',1449,137);
  const fills=[ink,new Color(199,34,28),new Color(53,79,121),new Color(97,41,177),
   new Color(6,130,107),new Color(26,73,183),new Color(204,82,10)];
  names.forEach((name,id)=>{
   if(!id)return;
   const {x,y}=skillSpot(id),index=this.draft.indexOf(id),accent=skillColors[id];
   const edge=index===0?gold:cyan;
   this.transform('equip'+id,x,y,()=>{
    this.box(x+4,y+7,300,285,16,ink);this.box(x,y,302,286,16,ink);
    this.box(x,y,292,276,12,index<0?cream:edge);
    this.box(x,y,278,262,8,ink);this.box(x,y-52,271,151,5,fills[id]);
    this.skillIllustration(id,x,y-53,accent);
    this.poly([x-135,y+28,x+135,y+13,x+135,y+127,x-135,y+127],index<0?new Color(255,253,233):edge);
    this.poly([x-136,y+21,x+136,y+5,x+136,y+14,x-136,y+30],ink);
    this.text(name,x-47,y+55,40,ink,0,2,ink,true);
    const cost=this.progress.skillCost(id),base=rageCost(id);
    this.stamp(x+76,y+51,114,40,ink);
    this.text(cost<base?base+'→'+cost:cost+'怒',x+76,y+50,cost<base?22:24,cost<base?gold:cream,0,2,ink,true);
    this.text(tips[id],x,y+101,26,navy);
    if(index>=0){
     this.stamp(x-106,y-111,97,46,ink);this.stamp(x-106,y-113,88,38,edge);
     this.text('位 '+(index+1),x-106,y-114,25,ink,0,3,ink,true);
    }
   });
  });
  // A folded strip of dark card holds the two equipped stickers.
  const cx=1338;
  this.box(cx+4,523,388,620,14,ink);this.box(cx,514,388,620,14,ink);
  this.box(cx,514,376,608,11,navy);
  this.poly([1191,199,1324,186,1321,195,1329,203,1322,211,1329,221,1192,236,1196,227,1188,218,1195,210],new Color(251,214,103,225));
  this.text('出战技能',cx,272,46,cream,3,2,ink,true);
  this.star(cx-129,278,16,gold);this.star(cx+129,264,16,gold);
  this.draft.forEach((id,i)=>{
   const y=376+i*141,hot=i===this.activeSlot,edge=i?cyan:gold;
   this.transform('pick'+i,cx,y,()=>{
    this.stamp(cx,y+6,342,113,ink);this.stamp(cx,y,342,113,hot?edge:new Color(115,142,179));
    this.stamp(cx,y,329,100,hot?edge:ink);
    this.dot(cx-99,y,43,ink);this.dot(cx-99,y,39,fills[id]);
    skillIcon(this.canvas,this.tx(cx-99)-center,mid-this.ty(y+9),.67*this.scale,id);
    const cost=this.progress.skillCost(id),base=rageCost(id);
    this.text(cost<base?'冒险 '+cost+' · 快速 '+base:'技能位 '+(i+1)+' · '+cost+'怒',cx+44,y-23,cost<base?21:23,hot?ink:edge,0,1,ink,true);
    this.text(names[id],cx+44,y+16,40,hot?ink:cream,0,1,ink,true);
    if(hot)this.poly([1130,y-23,1165,y,1130,y+23],edge);
   });
  });
  this.text('正在替换技能位 '+(this.activeSlot+1),cx,623,30,this.activeSlot?cyan:gold);
  this.text('点已携带的另一张卡可换位',cx,666,23,cream);
  this.transform('saveSkills',cx,751,()=>{
   this.button(cx,751,297,87,ruby);this.text('保存搭配',cx-6,748,41,cream,3,3,ink,true);
  });
 }
 private skillIllustration(id:Skill,x:number,y:number,accent:Color){
  const shade=new Color(10,8,40,72),flare=new Color(255,255,220,92);
  for(const side of [-1,1]){
   for(let j=0;j<4;j++)for(let k=0;k<5;k++)this.dot(x+side*(122-j*10),y-48+k*22,3.8-j*.77,shade);
   for(let j=-2;j<=2;j++){
    const u=x+side*133,v=y+j*29;
    this.poly([u,v,u,v+9,x+side*39,y+j*6],j%2?flare:shade);
   }
  }
  const cx=x+(id===Skill.Fire||id===Skill.Steel?15:0);
  this.dot(cx,y,61,shade);this.dot(cx,y,56,ink);this.dot(cx,y,52,accent);
  const cut=(c:Color,...pts:number[])=>this.poly(pts.map((v,i)=>(i%2?y:x)+v),c);
  if(id===Skill.Fire){
   cut(ruby,-120,30,-79,24,-100,0,-44,9,-107,-52,-21,-19,-39,-60,33,-21,20,37,-71,58,-46,35);
   cut(gold,-119,-33,-37,-4,-56,-29,11,-7,17,28,-69,44,-39,22,-98,8,-51,9);
   cut(cream,-92,-15,-18,7,-40,7,-12,19,31,14,11,2);
  }else if(id===Skill.Steel){
   for(let j=-2;j<=2;j++)cut(j%2?cream:cyan,-112+j*8,j*18+9,-14,j*16-5,15,j*15+3);
   this.star(x+74,y-38,24,cream);
  }else if(id===Skill.Ghost){
   for(let j=0;j<3;j++){
    this.dot(x-89+j*29,y+10,24+j*6,new Color(217,186,255,80+j*35));
    this.dot(x+85+j*10,y+26-j*26,8-j*2,cream);
   }
   cut(cream,-101,3,-97,-16,-85,-11,-86,2,-92,0,-97,5);
  }else if(id===Skill.Substitute){
   for(const d of [-1,1]){
    cut(cream,-103*d,8*d,-95*d,-22*d,-76*d,-44*d,-52*d,-51*d,-77*d,-30*d,-84*d,-5*d,-66*d,-10*d,-91*d,24*d,-118*d,0);
   }
  }else if(id===Skill.Thunder){
   for(const d of [-1,1]){
    cut(gold,29*d,15*d,78*d,-27*d,72*d,-8*d,131*d,-49*d,91*d,-28*d,96*d,-47*d);
    cut(cream,34*d,11*d,83*d,-28*d,81*d,-15*d,126*d,-45*d,76*d,-6*d,79*d,-20*d);
   }
  }else{
   for(const d of [-1,1]){
    cut(gold,0,-16,104*d,17,86*d,44);
    this.dot(x+d*90,y+25,27,ink);this.dot(x+d*90,y+25,23,accent);
    this.dot(x+d*86,y+20,16,gold);this.dot(x+d*82,y+15,7,cream);
   }
  }
  this.sample(id,cx,y,49);
  this.star(cx+46,y-35,12,cream);
 }
 private venuePanel(){
  this.comicFrame('选择场景');
  venues.forEach((venue,i)=>{
   const {x,y}=venueSpot(i);
   this.transform(venue,x,y,()=>{
    const selected=(this.requestedVenue||this.quickVenue)===venue;
    this.button(x,y,366,96,selected?gold:blue);
    this.text(venueNames[i],x,y-3,40,selected?ink:cream,selected?0:3,3,ink,true);
   });
  });
  this.text(this.loadingHint,center,608,26,gold);
  this.transform('stay',center,686,()=>{
   this.button(center,686,240,78,ruby);
   this.text('返回',center,683,38,cream,3,3,ink,true);
  });
 }
 private fromIntro=false;
 private page=0;
 private inspected=0;
 private photoRequest=0;
 private photoError=false;
 private portraits:Sprite[]=[];
 private photoFrames=new Map<number,SpriteFrame>();
 private photoInk=new Material();
 private bookLayers:BookTurn;
 private turn:{page:number,id:number,age:number}=null;
 private requestedPage=-1;
 private queuedPage:{page:number,slot:number,error:boolean}=null;
 private pageSlots(page=this.page){return [0,1,2,3,4,5].map(i=>i?page*seniorSlot+i:0)}
 private showClass(page:number,slot:number,error:boolean){
  this.requestedPage=-1;
  if(page!==this.page&&this.photoFrames.has(this.inspected)){
   if(!this.photoError)this.progress.readPage(this.page);
   this.turn={page:this.page,id:this.inspected,age:0};
   this.sound.turnPage();
  }
  this.page=page;this.inspected=slot;this.photoError=error;
  this.draw();
 }
 private switchClass(page:number){
  if(page===this.page){
   // A tap on the current tab cancels a queued destination.
   if(this.requestedPage>=0&&this.requestedPage!==this.page){
    this.photoRequest++;this.requestedPage=-1;this.queuedPage=null;
   }
   if(this.photoError)this.openClass(page,this.inspected);
   return;
  }
  if(page!==this.requestedPage)this.openClass(page,page*seniorSlot+1,true);
 }
 // Warm only the portrait sheets. Background completion never selects or marks a page read.
 private photoJobs=new Map<number,Promise<void>>();
 private preparePhotos(page:number){
  const pending=this.photoJobs.get(page);
  if(pending)return pending;
  const job=this.getFaces(page).then(sheet=>{
   if(!this.photoJobs.has(page))return; // Menu destroyed during download.
   for(const id of this.pageSlots(page)){
    if((page&&!id)||this.photoFrames.has(id))continue;
    const frame=new SpriteFrame(),size=sheet.width/4;
    const row=page?(id-1)%seniorSlot:id;
    frame.texture=sheet;frame.packable=false;
    frame.rect=new Rect(1,2*row*size+1,size-2,size-2);
    this.photoFrames.set(id,frame);
   }
  });
  this.photoJobs.set(page,job);
  job.catch(()=>this.photoJobs.delete(page)); // Retry on a later tap.
  return job;
 }
 private async openClass(page:number,slot:number,switching=false){
  this.queuedPage=null;
  this.requestedPage=page;
  if(!switching){this.page=page;this.inspected=slot;this.photoError=false}
  let failed=false;
  const request=++this.photoRequest;
  if(!this.pageSlots(page).every(id=>this.photoFrames.has(id))){
   this.draw();
   try{
    await Promise.all(page?[this.preparePhotos(0),this.preparePhotos(page)]:[this.preparePhotos(0)]);
   }catch(error){
    if(this.photoRequest!==request)return;
    failed=true;console.warn('Portrait load failed',error);
   }
   if(this.photoRequest!==request)return;
  }
  // Don't interrupt a sheet already in the air. Only the last tap is queued.
  if(this.turn)this.queuedPage={page,slot,error:failed};
  else this.showClass(page,slot,failed);
  if(!failed){
   for(let i=1;i<bookTabs.length;i++){
    if(i!==page&&!this.photoJobs.has(i))this.preparePhotos(i).catch(()=>{});
   }
  }
 }
 private photo(index:number,id:number,x:number,y:number,size:number){
  const frame=this.photoFrames.get(id);
  if(!frame){this.text(this.photoError?'重试':'···',x,y,30,cream,3);return}
  let sprite=this.portraits[index];
  if(!sprite){
   const n=new Node('Class photo');n.layer=Layers.Enum.UI_2D;n.parent=this.canvas.node;
   n.addComponent(UITransform);sprite=n.addComponent(Sprite);sprite.sizeMode=Sprite.SizeMode.CUSTOM;
   sprite.customMaterial=this.photoInk;this.portraits[index]=sprite;
  }
  if(sprite.node.parent!==this.canvas.node)sprite.node.parent=this.canvas.node;
  sprite.node.active=true;sprite.spriteFrame=frame;
  sprite.node.getComponent(UITransform).setContentSize(size,size);
  sprite.node.setPosition(x-center,mid-y);
 }
 private bookPanel(){
  const stationery=new Color(255,245,206),edge=new Color(209,171,117),rule=new Color(225,210,172);
  const slate=new Color(69,66,85);
  this.box(center,mid,this.width+4,this.height+4,0,new Color(15,11,27,215));
  this.box(center,497,1490,752,36,ink);
  this.box(center,490,1468,734,29,blue);
  for(const x of [479,1193]){
   this.box(x,496,706,694,17,ink);
   this.box(x,496,696,680,12,edge);
   this.box(x,485,696,680,12,stationery);
   for(let y=213;y<809;y+=46)this.box(x,y,682,2,1,rule);
  }
  const base=this.canvas,turn=this.turn;
  const layers=this.bookLayers??(this.bookLayers=new BookTurn(base.node));
  layers.reset(!!turn);
  if(turn){
   // Forward: old grid and new profile lie flat. The lifted sheet carries
   // the old profile on the front, the new grid on the back. Reverse to go back.
   const forward=this.page>turn.page;
   const leftPage=forward?turn.page:this.page,rightPage=forward?this.page:turn.page;
   const leftId=forward?turn.id:this.inspected,rightId=forward?this.inspected:turn.id;
   this.classGrid(leftPage,leftId,0);
   this.classProfile(rightId,6);
   this.canvas=layers.left;
   this.classGrid(rightPage,rightId,7);
   this.canvas=layers.right;
   this.classProfile(leftId,13);
   layers.update(turn.age/turnDuration,forward);
  }else{
   this.classGrid(this.page,this.inspected,0);
   this.classProfile(this.inspected,6);
  }
  this.canvas=layers.binding;
  for(let i=0;i<9;i++){
   const y=196+i*71;
   for(const x of [804,868])this.dot(x,y,13,ink);
   this.box(836,y,78,16,8,ink);this.box(836,y-2,70,8,4,cream);
  }
  this.poly([124,66,481,45,446,107,468,102,426,179,104,184,132,124,97,134],ink);
  this.poly([135,77,459,57,418,132,435,127,418,167,123,172,151,108,122,116],ruby);
  this.text('同学录',286,112,65,cream,5,3,ink,true);
  this.star(398,88,21,gold);
  bookTabs.forEach((label,i)=>{
   const x=583+i*202,hot=i===(this.requestedPage<0?this.page:this.requestedPage);
   this.transform('page'+i,x,107,()=>{
    this.box(x,108,191,80,13,ink);this.box(x,106,178,67,10,hot?gold:slate);
    this.text(label,x,105,32,hot?ink:cream,0,1,ink,true);
    if(this.progress.unreadClassmates.some(id=>chapterIndex(id)===i))this.unreadDot(x+77,78);
   });
  });
  this.transform('closeBook',1442,100,()=>{
   this.button(1442,100,181,66,blue);this.text('返回',1442,97,34,cream,3,3,ink,true);
  });
  this.canvas=base;
  layers.root.setSiblingIndex(-1);
 }
 private classGrid(page:number,id:number,offset:number){
  const run=this.progress,edge=new Color(209,171,117),slate=new Color(69,66,85);
  this.text('已解锁  '+run.unlocked+' / '+chapter.length,290,219,32,ink);
  this.text('出战  ·  '+run.playerName,600,219,30,blue);
  this.pageSlots(page).forEach((slot,i)=>{
   const {x,y}=bookSpot(i),hot=slot===id,owned=slot<=run.unlocked;
   const selected=slot===run.character,boss=slot!==0&&slot%seniorSlot===0;
   const c=hot?gold:owned?blue:slate;
   this.box(x+4,y+6,195,242,11,edge);
   this.box(x,y,195,242,11,ink);
   this.box(x,y,184,231,8,hot?gold:cream);
   this.box(x,y-24,174,173,5,owned?blue:slate);
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)this.dot(x-75+j*13,y+49-k*13,4-j*.5,ink);
   this.photo(i+offset,slot,x,y-21,166);
   this.text(classmateName(slot),x,y+88,Math.min(29,166/classmateName(slot).length),ink);
   this.box(x-51,y-99,86,35,5,ink);
   this.text(selected?'出战':boss?'首领':owned?'可用':'未解锁',x-51,y-100,21,selected?cyan:boss?gold:cream);
   if(run.unreadClassmates.includes(slot))this.unreadDot(x+75,y-99);
   else if(hot)this.star(x+81,y-100,23,c);
  });
 }
 private classProfile(id:number,index:number){
  const run=this.progress,info=characters[id],entry=chapter[id-1];
  const unlocked=id<=run.unlocked,chosen=id===run.character;
  const muted=new Color(87,78,83),slate=new Color(69,66,85);
  this.poly([902,206,1217,188,1199,462,912,476],ink);
  this.poly([911,214,1207,198,1189,454,921,467],id&&id%5===0?ruby:blue);
  for(let i=0;i<8;i++)this.poly([927,243+i*29,1053,340,927,253+i*29],ink);
  this.photo(index,id,1058,332,257);
  this.text(id?'第 '+id+' 关  /  '+entry.name:'初始角色',1361,239,26,muted);
  this.text(classmateName(id),1361,307,Math.min(54,290/classmateName(id).length),ink,0,3,ink,true);
  const row=run.records[id-1];
  if(row){
   const total=row.wins+row.losses+row.draws;
   this.text(!total&&unlocked?'已通关':('交手 '+total+' 次'),1361,382,30,ink);
   this.text(!total&&unlocked?'暂无交手记录':row.wins+' 胜  '+row.losses+' 负  '+row.draws+' 平',1361,433,27,blue);
  }else this.text('从教室出发！',1361,395,32,blue,0,3,ink,true);
  this.text(info.bio,1195,514,31,muted);
  this.poly([900,563,1503,548,1483,605,903,620],ink);
  this.text('被动  /  '+info.skill,1194,581,35,gold,0,1,ink,true);
  this.text(info.detail,1193,655,Math.min(32,605/info.detail.length),ink);
  const ready=this.photoFrames.has(id);
  const label=run.saveFailed&&unlocked?'存档失败，请重试':this.photoError?'重新加载':!ready?'载入中…':chosen?'正在出战':unlocked?'选择出战':'击败第 '+id+' 关对手解锁';
  this.transform('deploy',1192,754,()=>{
   this.button(1192,754,454,81,this.photoError?ruby:chosen?blue:unlocked?gold:slate);
   this.text(label,1192,750,36,unlocked&&!chosen&&!this.photoError?ink:cream,0,3,ink,true);
  });
 }
 // Reuse the same nodes on first open and subsequent visits. No hidden animation.
 private nextPreview=0;
 private preparePreview(i:number){
  if(this.previews[i])return;
  const id=boxSlots[i].id,modeled=modelSkins.includes(id);
  const node=new Node('Glass · '+id);
  node.active=this.modal==='collection';
  let glass:Glass;
  if(modeled){
   const layer=1<<9;
   if(!this.displayRoot){
    this.displayRoot=new Node('Collection models');this.displayRoot.active=node.active;this.displayRoot.parent=this.canvas.node.scene;
    const camera=new Node('Showcase camera');camera.parent=this.displayRoot;camera.setPosition(0,0,5000);
    const cam=this.caseCamera=camera.addComponent(Camera);
    cam.projection=Camera.ProjectionType.ORTHO;cam.near=1;cam.far=6000;
    cam.priority=1073741900;cam.visibility=layer;cam.clearFlags=Camera.ClearFlag.DEPTH_ONLY;
   }
   node.parent=this.displayRoot;node.layer=layer;
   const renderer=node.addComponent(MeshRenderer);renderer.mesh=this.sphere;
   glass=new Glass(this.glassEffect,this.room,false,renderer,this.cores);
  }else{
   node.parent=this.canvas.node;node.layer=Layers.Enum.UI_2D;
   const sprite=node.addComponent(Sprite);
   sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=this.sheet;
   node.getComponent(UITransform).setContentSize(2*caseRadius,2*caseRadius);
   glass=new Glass(this.glassEffect,this.room,true,undefined,this.cores);sprite.customMaterial=glass.mat;
  }
  glass.setDesign(id);
  this.previews[i]={node,glass};
 }
 private preview(i:number,x:number,y:number){
  this.preparePreview(i);
  const modeled=modelSkins.includes(boxSlots[i].id);
  if(modeled)this.caseCamera.orthoHeight=this.height*.5;
  const n=this.previews[i].node,k=this.scale*(modeled?caseRadius/R:1);
  n.setPosition(this.tx(x)-center,mid-this.ty(y));
  n.setScale(k,k,modeled?k:1);
 }
 private collectionPanel(){
  const p=this.progress,steel=new Color(125,162,189),shine=new Color(223,243,248),
   rim=new Color(54,86,114),foam=new Color(30,57,78),deep=new Color(12,26,45);
  this.box(center,mid,this.width+4,this.height+4,1,new Color(13,13,31,173));
  this.box(center,477,1496,835,61,ink);
  this.box(center,473,1482,822,57,rim);
  this.box(center,462,1478,808,55,shine);
  this.box(center,466,1468,805,51,steel);
  this.box(center,464,1450,789,46,ink);
  this.box(center,133,1439,119,40,blue);
  this.box(center,91,1360,5,2,new Color(118,203,255));
  this.box(center,186,1370,8,3,rim);
  for(const x of [192,550]){
   this.poly([x,185,x+56,78,x+88,78,x+32,185],gold);
   this.poly([x+42,185,x+98,78,x+110,78,x+54,185],cream);
  }
  this.text('弹珠铁盒',397,131,62,cream,5,3,ink,true);
  this.star(245,123,21,cream);this.star(536,145,17,gold);
  this.stamp(1030,133,515,70,ink);
  this.text((p.openCollection?'可用 ':'收藏 ')+p.availableCount+' / '+boxSlots.length,899,132,32,cream,0,2,ink,true);
  for(let i=0;i<boxSlots.length;i++){
   const x=1022+i*29;
   this.poly([x-12,150,x-3,116,x+17,116,x+8,150],i<p.availableCount?gold:rim);
  }
  this.menuExit('closeCollection','收好',1449,137);
  this.box(center,523,1437,649,34,steel);
  this.box(center,500,1415,592,31,shine);
  this.box(center,498,1408,588,29,rim);
  this.box(center,496,1397,579,25,deep);
  this.box(center,501,1386,565,22,foam);
  for(const x of [500,836,1172]){
   for(const y of [340,623]){
    this.box(x,y,8,158,4,rim);this.box(x,y-3,8,158,4,deep);
   }
  }
  for(const [x,y] of [[153,134],[153,818],[1519,818]]){
   this.dot(x,y,14,ink);this.dot(x,y,11,shine);this.dot(x,y+2,10,steel);
   this.poly([x-7,y+4,x+4,y-7,x+7,y-4,x-4,y+7],rim);
  }
  for(const x of [332,1340]){
   this.box(x,197,190,31,8,ink);this.box(x,197,183,23,6,steel);
   this.box(x,193,181,7,3,shine);
   for(const d of [-52,52])this.box(x+d,197,5,24,2,rim);
   this.box(x,839,138,67,12,ink);this.box(x,840,127,56,8,rim);
   this.box(x,831,126,40,6,shine);this.box(x,836,124,34,5,steel);
   this.box(x,834,88,9,4,rim);
  }
  this.text('轻点弹珠装配    /    拖动旋转查看内芯',center,816,29,deep,0,0,ink,true);
  boxSlots.forEach((m,i)=>{
   const {x,y}=slot(i),v=y-previewOffset,owned=m&&p.canEquip(m.id),selected=m?.id===p.equipped;
   this.transform('marble'+i,x,y,()=>{
    this.dot(x,v+4,106,rim);this.dot(x,v,106,deep);
    this.dot(x,v+2,102,selected?gold:m?steel:foam);
    this.dot(x,v,97,ink);this.dot(x,v+4,93,deep);
    if(!m){
     for(let j=0;j<32;j++)this.dot(x+82*Math.cos(j*Math.PI/16),v+82*Math.sin(j*Math.PI/16),3,rim);
     this.text('0'+(i+1),x,v,54,rim,2,0,ink,true);
     this.text('空 位',x,v+130,26,steel);
     return;
    }
    this.preview(i,x,v);
    const accent=m.rarity==='传说'?gold:m.rarity==='史诗'?new Color(226,187,255):cyan;
    this.stamp(x-112,v-76,90,44,ink);this.text(m.rarity,x-112,v-78,25,accent,0,3,ink,true);
    if(!selected&&p.unreadMarbles.includes(m.id))this.unreadDot(x+101,v-75);
    if(selected){
     this.checkMark(x+107,v-74,28);
     this.star(x-94,v+40,17,gold);this.star(x+90,v-41,13,cream);
    }else if(!owned){
     const u=x+108,t=v-71;
     this.dot(u,t,26,ink);this.dot(u,t-6,11,steel);this.dot(u,t-6,6,ink);
     this.box(u,t+6,28,20,4,shine);this.dot(u,t+5,4,ink);
    }
    this.box(x,v+133,286,48,11,rim);this.box(x,v+130,286,48,11,selected?gold:deep);
    this.text(m.name,x-54,v+129,30,selected?ink:cream,0,0,ink,true);
    this.box(x+20,v+130,2,25,0,selected?ink:rim);
    this.text(selected?'已装配':owned?'可装配':'过第'+m.wins+'关',x+81,v+130,23,selected?ink:owned?cyan:gold);
   });
  });
 }
 private abilityIcon(i:number,x:number,y:number,bg:Color){
   if(i===0)this.poly([x-3,y-21,x+15,y-21,x+3,y-4,x+16,y-4,x-12,y+22,x-4,y+4,x-17,y+4],gold);
   else if(i===1){
    this.dot(x,y,18,cream);this.dot(x,y,13,bg);this.dot(x,y,5,cream);
    for(const d of [-1,1]){
     this.box(x+17*d,y,13,4,1,cream);this.box(x,y+17*d,4,13,1,cream);
    }
   }else if(i===2){
    this.poly([x-17,y+6,x-12,y-11,x-7,y-3,x+2,y-23,x+16,y-2,x+16,y+8,x+8,y+17,x-8,y+17],gold);
    this.poly([x-8,y+10,x+1,y-4,x+8,y+11,x,y+19],ruby);
   }else if(i===3){
    this.dot(x,y,19,ink);this.dot(x,y,15,cream);this.dot(x+3,y+3,11,new Color(137,164,206));this.dot(x-5,y-6,5,cream);
   }else if(i===4){
    this.dot(x,y+3,16,cream);this.dot(x,y+3,7,bg);
    for(const d of [-1,1])this.box(x+11.5*d,y-6,9,21,1,cream);
   }else if(i===5){
    this.dot(x-9,y-6,10,cream);this.dot(x+9,y-6,10,cream);
    this.poly([x-18,y-2,x+18,y-2,x,y+18],cream);
   }else{
    this.poly([x-17,y-13,x,y-19,x+17,y-13,x+14,y+8,x,y+21,x-14,y+8],cream);
    this.poly([x,y-12,x+11,y-8,x+9,y+5,x,y+13],bg);
   }
 }
 // Keep one set of glyphs for the full card and the compact in-game badges.
 private upgradeIcon(index:number,x:number,y:number,size=1){
  const u=upgrades[index],skill=u.skill;
  const {originX,originY,scale,offset}=this;
  const target=this.ty(y);
  this.originX=x;this.originY=335;this.offset=target-335;this.scale*=size;
   if(u.id==='blast'){
    // Shock wave and a white-hot core.
    const rays:number[]=[];
    for(let i=0;i<20;i++){
     const a=i*Math.PI/10,r=i%2?35:64;
     rays.push(x+Math.cos(a)*r,335+Math.sin(a)*r);
    }
    this.poly(rays,gold);this.dot(x,335,30,ruby);this.dot(x,335,21,cream);
    this.star(x,335,14,gold);
   }else if(u.id==='anvil'){
    this.poly([x-52,309,x-23,309,x-23,300,x+54,300,x+54,321,x+40,321,x+24,339,x+24,353,x+42,364,x+42,371,x-39,371,x-39,364,x-20,353,x-20,332,x-37,327],cream);
    this.poly([x-14,324,x+29,324,x+14,338,x+14,351,x-8,351],new Color(113,152,204));
    this.star(x-33,294,15,gold);
   }else if(skill)this.sample(skill,x,335,63);
   else if(u.id==='revenge'){
    // Raised fist.
    this.poly([x-42,327,x+41,326,x+36,346,x+22,359,x+22,378,x-23,378,x-23,359,x-42,341],gold);
    for(let i=0;i<4;i++)this.box(x-31+i*21,310+Math.abs(i-1)*5,18,33,6,gold);
    this.box(x-17,338,55,23,9,ink);this.box(x-20,338,50,15,6,cream);
    this.box(x,368,47,11,2,ruby);
   }else if(u.id==='start'){
    // Checkered starting flag.
    this.box(x-35,337,8,94,4,cream);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
     const top=294+Math.round(5*Math.sin(i*1.4));
     this.box(x-23+i*16,top+j*16+8,16,16,0,(i+j)%2?ruby:cream);
    }
   }else if(u.id==='last'){
    this.dot(x,336,45,gold);this.dot(x,336,39,ruby);this.dot(x-14,318,10,cream);
    this.poly([x+12,288,x-12,339,x+5,338,x-18,384,x+23,327,x+4,329],ink);
    for(const d of [-1,1])this.star(x+d*49,335+d*24,13,gold);
   }else if(u.id==='revive'){
    this.dot(x,335,49,gold);this.dot(x,335,40,ink);
    this.box(x+40,329,27,23,0,ink);
    this.poly([x+25,310,x+61,306,x+48,335],gold);
    this.dot(x-12,329,14,ruby);this.dot(x+12,329,14,ruby);
    this.poly([x-25,335,x+25,335,x,361],ruby);
    this.box(x,335,23,7,1,cream);this.box(x,335,7,23,1,cream);
   }else if(u.id==='fuel'){
    this.poly([x-43,343,x-35,305,x-21,320,x+3,277,x+9,310,x+29,294,x+45,339,x+28,375,x-23,375],ruby);
    this.poly([x-32,348,x-23,330,x-15,339,x,306,x+9,333,x+23,320,x+32,350,x+15,372,x-16,372],gold);
    this.text('∞',x,349,64,cream,4,0,ink);
   }else if(u.id==='again'||u.id==='final'){
    const symbol=u.id==='again'?'+1':'∞';
    this.text(symbol,x-4,330,u.id==='final'?94:76,gold,0,4,ink,true);
   }else if(u.id==='double'){
    for(const d of [-1,1]){
     const a=x+20*d;
     this.poly([a-4,294,a+23,294,a+6,326,a+23,326,a-21,377,a-6,341,a-24,341],d<0?cyan:gold);
    }
   }else if(u.id==='bank'){
    this.poly([x-51,352,x-10,308,x+24,339,x+38,324,x+55,365,x+12,359,x+16,352,x-9,331,x-39,365],gold);
   }else{
    // Enlarge the same symbols used on the in-game attribute sheet.
    const scale=this.scale;
    this.scale*=2.38;
    this.abilityIcon(u.id==='extra'?3:index,x,335,ink);
    this.scale=scale;
   }
  this.originX=originX;this.originY=originY;this.offset=offset;this.scale=scale;
 }
 private reward:{index:number,x:number,age:number}|null=null;
 private drawReward(){
  const {age,index,x}=this.reward;
  const pop=Math.sin(Math.PI*Math.min(1,age/.22));
  const fly=Math.min(1,Math.max(0,(age-.19)/.25))**2;
  const cx=x+(center-x)*fly,cy=468+312*fly-27*pop;
  const shine=index>=legend?gold:index>=rare?new Color(215,174,255):cyan;
  if(fly<1)this.upgradeCard(index,cx,(1+.105*pop)*(1-fly),cy-468);
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6+age*.7,r=(1-fly)*245+55+42*pop;
   this.star(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.83,(i%2?14:24)*(pop+fly),i%2?cream:shine);
  }
 }
 private upgradeCard(index:number,x:number,zoom=1,dy=0){
  const u=upgrades[index],p=this.progress,level=p.levels[u.id]||0;
  const top=index>=legend,special=index>=rare,accent=top?gold:special?new Color(215,174,255):cyan;
  const face=top?new Color(219,71,16):special?new Color(112,45,192):blue;
  const skill=u.skill;
  this.transform('upgrade'+index,x,468,()=>{
   this.scale*=zoom;this.offset+=dy;
   this.box(x+6,479,438,519,26,ink);this.box(x,468,438,519,26,ink);
   this.box(x,468,426,507,21,accent);this.box(x,468,410,491,15,ink);
   this.box(x,468,400,481,11,cream);this.box(x,342,400,229,11,face);
   const shade=new Color(12,8,49,78),light=new Color(255,255,221,102);
   for(const d of [-1,1]){
    for(let j=0;j<5;j++)for(let k=0;k<8;k++)this.dot(x+d*(189-j*12),247+k*23,4-j*.7,shade);
    for(let j=-3;j<=3;j++){
     const y=335+j*29;
     this.poly([x+d*199,y-9,x+d*199,y+9,x+d*36,338+j*4],j%2?light:shade);
    }
    if(special)for(let j=0;j<3;j++){
     const y=292+j*27,w=157-23*j;
     this.poly([x+d*48,y+9,x+d*w,y-8,x+d*(w-20),y+17,x+d*50,y+31],accent);
    }
   }
   this.dot(x,338,84,ink);this.dot(x,335,78,accent);this.dot(x,335,69,ink);
   this.upgradeIcon(index,x,335);
   this.star(x+76,287,19,cream);this.star(x-84,372,14,gold);
   this.stamp(x-157,253,140,56,ink);this.stamp(x-157,250,130,46,accent);
   this.text(top?'传说':special?'稀有':'普通',x-157,249,30,ink,0,3,ink,true);
   if(skill){
    const carried=p.loadout.includes(skill);
    this.stamp(x+141,257,118,42,ink);
    this.text(carried?'已携带':'未携带',x+141,256,24,carried?gold:cream,0,2,ink,true);
   }
   this.poly([x-212,425,x+217,404,x+202,479,x-220,501],ink);
   this.text(u.name,x,450,47,cream,0,3,ink,true);
   const desc=u.id==='friendly'?'同学送珠事件抽取权重':u.desc;
   this.text(desc,x,530,Math.min(32,378/desc.length),ink);
   if(this.reward){
    this.stamp(x,619,300,77,accent);
    this.text('已强化',x,618,42,ink,0,2,ink,true);
    return;
   }
   if(!special){
    this.text(p.upgradePreview(index),x-66,582,32,ink,0,0,ink,true);
    for(let i=0;i<u.max;i++){
     const cx=x+111+(i-(u.max-1)/2)*37;
     this.stamp(cx,587,43,30,ink);this.stamp(cx,587,35,22,i<level?blue:i===level?gold:cream);
    }
   }else{
    this.stamp(x,586,302,42,ink);
    this.text('本次闯关持续生效',x,585,25,accent,0,1,ink,true);
   }
   this.button(x,658,263,64,top?gold:face);
   this.text(special?'获得能力':'选择强化',x-8,656,34,top?ink:cream,0,2,ink,true);
  });
 }
 private upgradesPanel(){
  const p=this.progress,offers=p.offers,boss=p.bossWon;
  const chalk=new Color(194,229,202),board=new Color(22,70,70),wood=new Color(190,113,53);
  this.box(center,471,1516,809,39,ink);this.box(center,460,1504,801,34,wood);
  this.box(center,451,1498,780,31,new Color(255,198,115));
  this.box(center,462,1476,777,26,wood);this.box(center,458,1462,760,21,ink);
  this.box(center,458,1450,748,16,board);
  for(const x of [100,1572])for(const y of [84,837]){
   this.dot(x,y,8,ink);this.dot(x-1,y-2,5,cream);
  }
  // Chalk marks and a pair of underlines on the board.
  for(const d of [-1,1]){
   for(let j=0;j<3;j++){
    const x=center+d*(272+j*26);
    this.poly([x,170,x+d*26,117,x+d*32,117,x+d*5,171],chalk);
   }
   this.star(center+d*380,143,18,gold);
  }
  this.poly([566,98,1115,63,1083,123,1123,117,1085,192,542,210,583,150,543,161],ink);
  this.poly([578,105,1102,73,1069,136,1110,128,1080,184,556,202,599,138,557,149],boss?gold:ruby);
  this.text(boss?'传说强化':'过关强化',center,137,62,boss?ink:cream,boss?0:4,3,ink,true);
  this.star(631,148,20,cream);this.star(1041,125,20,cream);
  this.text(boss?p.clearedTitle+'通关':'第 '+p.wins+' 关通过',292,129,37,gold,0,2,ink,true);
  this.text(offers.length?'任选一张强化卡':'',292,177,26,cream);
  this.transform('home',1387,145,()=>{
   this.stamp(1387,148,258,71,ink);this.stamp(1387,145,248,61,cream);
   this.stamp(1387,145,239,52,ink);this.text('保存回主页',1387,143,31,cream,0,2,ink,true);
  });
  offers.forEach((index,i)=>this.upgradeCard(index,offerX(i,offers.length)));
  if(this.loadingHint)this.text(this.loadingHint,center,460,48,gold,4);
  else if(!offers.length&&!this.reward)this.text('强化已选好',center,460,48,gold,4);
  this.box(center,788,1350,65,12,new Color(13,44,52));
  this.stamp(293,789,234,51,boss||p.special?gold:cyan);
  this.text(boss?'收藏奖励':p.special?'首领登场':'下一关',293,787,30,ink,0,1,ink,true);
  const next='第 '+p.stage+' 关 · '+p.level.name;
  const opponent=p.special?'击败可得'+p.stagePrize:p.opponent;
  this.text(boss?p.prize+'    /    '+next:next+'    /    '+opponent,835,786,32,cream);
  this.text('剩余 '+p.lives+' 次机会',1362,787,30,gold);
  this.box(1294,836,80,12,4,cream);this.box(1366,836,48,12,4,cyan);
  if(this.reward)this.drawReward();
 }
 private introPanel(){
  const p=this.progress,level=p.level,c=p.special?ruby:blue;
  const left=center-this.width/2-20,right=center+this.width/2+20;
  // Keep a window onto the 3D challenger at the right of the desk.
  this.poly([left,-250,1040,-250,812,1190,left,1190],ink);
  this.poly([left,105,933,51,902,169,left,228],c);
  this.poly([left,202,869,160,763,187,left,236],cream);
  for(let i=0;i<10;i++)for(let j=0;j<7;j++){
   this.dot(84+i*13,81+j*13-i*.72,5-i*.42,new Color(16,12,25,110));
  }
  this.text(p.current.title+'    /    '+venueNames[venues.indexOf(p.venue)],474,136,44,cream,3,3,ink,true);
  for(let i=0;i<seniorSlot;i++){
   const x=224+i*122,n=i+1+p.group*seniorSlot,hot=p.stage===n;
   if(i)this.box(x-61,282,39,6,2,n<=p.stage?gold:new Color(83,80,103));
   this.dot(x,282,hot?42:32,hot?cream:n<=p.stage?gold:new Color(83,80,103));
   this.dot(x,282,hot?35:27,hot?c:ink);
   this.text((n<10?'0':'')+n,x,280,hot?36:26,n<=p.stage?gold:cream);
  }
  this.text(level.name,460,403,82,gold,3,3,ink,true);
  const rule=p.character===1&&p.stage<=2?'我方 '+(level.count+1)+' 颗，对手 '+level.count+' 颗 · 口袋有货':level.rule;
  this.text(rule,466,501,Math.min(35,704/rule.length),cream);
  this.text('挑战机会',326,585,32,cream);
  for(let i=0;i<3;i++){
   const x=466+74*i;
   this.dot(x,586,25,i<p.lives?gold:new Color(76,71,89));
   if(i<p.lives){this.dot(x,586,20,new Color(255,139,20));this.dot(x-7,578,8,cream)}
  }
  for(let i=0;i<16;i++){
   const y=20+i*60;
   this.poly([right,y-24,1470+i%4*49,465+(y-465)*.64,right,y+25],i%3?cream:c);
  }
  this.poly([976,103,1597,70,1544,169,1214,181,1173,221,1178,180,945,198],ink);
  this.poly([992,114,1575,84,1537,158,1206,171,1186,196,1190,170,966,186],cream);
  this.text(level.line,1268,132,37,ink,0,3,ink,true);
  this.poly([961,675,1591,633,1520,769,919,799],ink);
  this.poly([972,683,1571,645,1511,758,939,787],c);
  this.text((p.special?'首领 · ':'')+p.opponent,1256,709,54,cream,4,3,ink,true);
  for(const [x,key,title,width,color] of [[305,'home','回主页',245,blue],[668,'enter','开始挑战',337,gold]] as const){
   this.transform(key,x,720,()=>{
    this.button(x,720,width,97,color);this.text(title,x,716,43,key==='home'?cream:ink,0,3,ink,true);
   });
  }
  this.transform('book',1225,850,()=>{
   this.button(1225,850,467,68,blue);
   if(p.unreadClassmates.length)this.unreadDot(1450,814);
   this.text('换人  /  '+p.playerName+' · '+characters[p.character].skill,1225,848,29,cream,2,2,ink,true);
  });
  this.text(this.loadingHint||(p.saveFailed?'进度保存失败，请检查存储空间':p.special?'击败'+p.current.boss+'，解锁'+p.stagePrize:'开局后重试或退出将消耗 1 次机会'),452,845,26,cream,1);
 }
 private actionPair(left:string,right:string,a:string,b:string){
  for(const [x,key,title,color] of [[635,left,a,blue],[1037,right,b,gold]] as const){
   this.transform(key,x,662,()=>{
    this.button(x,662,300,88,color);this.text(title,x,659,38,x===635?cream:ink,0,3,ink,true);
   });
  }
 }
 private retryPanel(){
  this.comicFrame(this.exiting?'退出本关':'重试本关');
  this.text('将消耗 1 次挑战机会',center,389,52,gold);
  this.text(this.progress.lives===1?'这是最后一次机会，确认后本次冒险结束':this.exiting?'已选强化保留，继续冒险时从本关重新开始':'已选强化保留，本关重新摆球',center,498,34,cream);
  this.actionPair('stay','spend','继续对战',this.progress.lives===1?'结束冒险':this.exiting?'确认退出':'确认重试');
 }
 private reportPanel(){
  const p=this.progress;
  this.comicFrame(p.completed?'冒险通关':'挑战结束');
  this.text(p.completed?'已获得「'+p.prize+'」 · '+(p.newClassmate?'解锁同学「'+p.opponent+'」':'可在弹珠铁盒装配'):'止步第 '+p.stage+' 关 · '+p.level.name,center,343,40,gold,1);
  const stats=[['击败对手',p.wins],['累计击落',p.drops],['单杆最高',p.record],['最远关卡',p.farthest]];
  stats.forEach(([s,v],i)=>{
   const x=491+i*230;
   this.text(String(v),x,442,65,cream,0,3,ink,true);
   this.text(String(s),x,508,29,cyan);
  });
  this.text(p.saveFailed?'存档失败，请检查存储空间':p.completed?'剩余 '+p.lives+' 次机会   /   历史最高 '+p.best+' 连胜':'历史最高 '+p.best+' 连胜',center,575,29,cream);
  this.actionPair('home','restart','回主页','再来一趟');
 }
 private progressPanel(){
  this.box(center,mid,this.width+4,this.height+4,0,new Color(12,8,24,190));
  if(this.modal==='collection')this.collectionPanel();
  else this.upgradesPanel();
  if(this.progress.saveFailed)this.text('进度保存失败，请检查存储空间',center,894,24,gold,2);
 }
 private comicFrame(title:string){
  this.box(center,mid,this.width+4,this.height+4,1,new Color(12,8,24,182));
  const panel=[294,206,1390,141,1351,380,1405,352,1336,766,274,801,321,548,268,565];
  for(const [k,c] of [[1.05,ink],[1.03,blue],[1.012,cream],[1,ink]] as [number,Color][])
   this.poly(panel.map((v,i)=>{const o=i%2?mid:center;return o+(v-o)*k}),c);
  this.poly([561,158,1107,123,1050,232,1082,226,1038,268,539,292,592,232,539,240],cream);
  this.poly([574,167,1090,135,1028,238,1062,234,1031,258,561,281,611,221,557,228],ruby);
  this.text(title,center,205,69,cream,6,4,ink,true);
  this.star(636,230,25,gold);this.star(1021,181,23,gold);
 }
 private statsPanel(){
  const p=this.progress,m=this.currentMatch(),lv=m.boosts,role=characters[m.character];
  const paper=new Color(255,247,218),rule=new Color(210,207,181),navy=new Color(27,41,74);
  const left=Label.HorizontalAlign.LEFT,right=Label.HorizontalAlign.RIGHT;
  // A match sheet clipped to the blue board.
  this.box(center,mid,this.width+4,this.height+4,1,new Color(13,13,31,163));
  this.box(center+5,479,1444,821,42,ink);this.box(center,469,1440,815,39,ink);
  this.box(center,469,1426,801,34,blue);this.box(center,468,1396,776,21,ink);
  this.box(center,473,1384,756,16,new Color(196,153,89));this.box(center,464,1384,757,16,paper);
  for(let y=123;y<=828;y+=38)this.box(center,y,1374,2,0,rule);
  this.box(168,462,2,746,0,new Color(242,159,137));
  this.box(center,86,346,75,16,ink);this.box(center,84,333,65,12,new Color(136,169,197));
  this.box(center,70,322,28,9,new Color(227,242,255));this.box(center,96,255,9,4,navy);
  for(const d of [-1,1])this.dot(center+d*145,80,8,ink);
  this.stamp(355,148,388,101,ink);this.stamp(355,145,372,90,ruby);
  this.star(211,150,19,gold);this.star(493,138,17,cream);
  this.text('本局属性',354,142,57,cream,4,2,ink,true);
  const mode=p.active?'第 '+p.stage+' 关    /    剩余 '+p.lives+' 次机会':'快速对战';
  this.text(mode+'    /    第 '+m.round+' 回合',927,159,34,navy,0,0,ink,true);
  this.menuExit('closeStats','继续',1410,148);

  const power=m.power(m.lastBlue?1:2),friendly=lv.friendly||0;
  const rows=[
   {icon:0,name:'击发力度',value:'×'+power.toFixed(2),hot:power>1},
   {icon:1,name:'瞄准辅助线',value:m.aim+' 单位',hot:m.aim>480},
   {icon:6,name:'铁壁防守',value:'减免 '+Math.round(m.blueDefense*100)+'%',hot:m.blueDefense>0},
   {icon:4,name:'磁铁救球',value:m.totalSaves?'剩 '+m.savesLeft+' / '+m.totalSaves+' 次':'未获得',hot:m.savesLeft>0},
   {icon:5,name:'好友送珠',value:'抽取权重 ×'+(1+friendly),hot:!!friendly},
  ];
  this.stamp(324,244,289,60,navy);
  this.text('基础属性',324,242,36,cream,0,1,ink,true);
  this.star(621,242,16,ruby);this.text('黄色为加成',713,241,25,navy);
  rows.forEach((r,i)=>{
   const y=319+i*73;
   this.stamp(496,y+3,625,66,ink);this.stamp(496,y,619,60,r.hot?gold:cream);
   this.stamp(234,y,96,63,r.hot?ruby:blue);
   this.abilityIcon(r.icon,234,y,r.hot?ruby:blue);
   this.text(r.name,302,y-1,33,navy,0,0,ink,true,left);
   this.stamp(662,y,263,54,navy);
   this.text(r.value,662,y-1,32,r.hot?gold:cyan,0,0,ink,true);
  });

  const x=1166,rage=m.rage[0];
  this.box(x+4,436,666,433,20,ink);this.box(x,429,666,433,20,ink);
  this.box(x,429,654,421,15,navy);
  this.text('出战技能',953,261,37,cream,2,2,ink,true);
  this.abilityIcon(2,1207,259,navy);
  this.text('怒气  '+rage+' / '+rageFull,1460,260,31,gold,0,0,ink,true,right);
  this.box(x,309,604,33,8,ink);
  for(let i=0;i<10;i++){
   const start=x-295+i*59,fill=Math.min(1,rage*10/rageFull-i);
   this.box(start+27,309,54,21,3,new Color(69,87,122));
   if(fill>0)this.box(start+27*fill,309,54*fill,21,0,gold);
  }
  m.loadout.forEach((id,i)=>{
   const y=409+i*144,edge=i?cyan:gold,need=m.needed(0,id);
   const unlimited=lv.final&&m.lastBlue;
   const state=m.skillsLocked?(m.stage===3?'本关禁用':'巡查禁用'):unlimited?'无限施放':need?'还差 '+need+' 怒气':'可以施放';
   const ready=!m.skillsLocked&&!need;
   this.stamp(x,y+5,607,127,ink);this.stamp(x,y,607,127,edge);this.stamp(x,y,596,116,cream);
   this.poly([x-293,y-54,x-124,y-56,x-160,y+59,x-293,y+61],edge);
   this.dot(x-220,y,54,ink);this.sample(id,x-220,y,49);
   this.star(x-174,y-36,12,cream);
   this.text(names[id],x-130,y-22,39,ink,0,0,ink,true,left);
   this.text(unlimited?'不限怒气':'需要 '+rageCost(id,lv)+' 怒气',x-130,y+24,26,navy,0,0,ink,false,left);
   this.stamp(x+164,y,220,62,ready?ruby:navy);
   this.text(state,x+164,y-1,29,ready?cream:edge,0,1,ink,true);
  });

  const detail=m.streakReady?'下一杆普通弹命中对手，额外获得 '+lv.streakRage+' 怒气':m.playerCard||role.detail;
  this.stamp(410,704,467,76,ink);this.stamp(410,701,455,66,gold);
  this.text(p.playerName+' · '+role.skill,408,700,34,ink,0,1,ink,true);
  this.text(detail,662,700,29,navy,0,0,ink,false,left);
  const extras=upgrades.map((u,i)=>i).filter(i=>i>=rare&&p.active&&p.levels[upgrades[i].id]);
  const dense=extras.length>6,mute=new Color(144,155,177);
  this.box(center,791,1320,dense?96:78,11,navy);
  this.text(extras.length?'已强化':'攒怒技巧',275,790,31,gold,0,0,ink,true);
  this.box(375,791,3,49,1,cream);
  if(!extras.length)this.text('重击、反弹命中、连击和击落可攒怒，丢球也能回怒',408,790,29,cream,0,0,ink,false,left);
  extras.forEach((index,i)=>{
   const u=upgrades[index],x=414+i%6*180,y=dense?769+Math.floor(i/6)*44:791;
   const active=!u.skill||m.loadout.includes(u.skill);
   const edge=active?(index>=legend?gold:new Color(215,174,255)):mute;
   this.dot(x,y,dense?21:27,edge);this.dot(x,y,dense?19:24,ink);
   this.upgradeIcon(index,x,y,dense?.28:.36);
   this.text(u.name,x+32,y,25,active?cream:mute,0,0,ink,false,left);
  });
 }
 private panel(){
  const mute=new Color(136,138,157);
  this.comicFrame('声音设置');
  for(let i=0;i<2;i++){
   const y=375+i*151,on=this.sound.enabled[i],n=this.sound.levels[i],c=on?(i?gold:cyan):mute;
   this.poly([367,y-51,1314,y-69,1291,y+51,346,y+64],new Color(36,35,59));
   this.text(i?'游戏音效':'背景音乐',514,y,43,cream,3,3,ink,true);
   this.box(823,y,373,37,18,ink);
   this.box(823,y,358,22,11,new Color(72,76,108));
   if(n>0)this.box(648+1.75*n,y,3.5*n,22,Math.min(11,n),c);
   const x=648+3.5*n;
   if(this.slider===i)this.dot(x,y,41,new Color(255,255,255,100));
   this.dot(x,y,31,ink);this.dot(x,y,25,cream);this.dot(x,y,18,c);this.dot(x-5,y-6,6,cream);
   this.text(n+'%',1068,y,34,c);
  this.transform(i?'effects':'music',1204,y,()=>{
    this.box(1204,y,140,76,38,ink);this.box(1204,y,128,64,32,c);
    this.dot(1204+(on?31:-31),y,26,cream);
    this.text(on?'开':'关',1204+(on?-26:26),y,32,ink);
  });
  }
  if(this.home){
  this.transform('done',836,676,()=>{
    this.button(center,676,308,87,gold);this.text('完成',center,676,45,ink,0,3,ink,true);
  });
  }else{
  this.transform('home',652,676,()=>{
    this.button(652,676,286,87,cyan);this.text('返回主页',643,676,40,ink,0,3,ink,true);
  });
  this.transform('done',1020,676,()=>{
    this.button(1020,676,286,87,gold);this.text('继续游戏',1011,676,40,ink,0,3,ink,true);
  });
  }

 }
 private open(settings:boolean){
  this.settings=settings;
  if(settings)this.sound.pauseEffects();
  this.draw();
 }
 private backHome(){
  this.modal='';this.progress.leave();this.selectVenue(this.quickVenue);this.setHome(true);
 }
 private setHome(value:boolean){
  if(value){this.homeTime=0;this.flickTime=-1}
  this.home=value;this.settings=false;this.change(value);this.draw();
 }
 private hit(x:number,y:number):Button{
  if(this.modal){
   if(this.modal==='skills'){
    if(near(x,1449,98)&&near(y,137,43))return 'stay';
    for(let i=0;i<2;i++)if(near(x,1338,175)&&near(y,376+i*141,62))return 'pick'+i;
    for(let id=1;id<names.length;id++){
     const p=skillSpot(id);
     if(near(x,p.x,153)&&near(y,p.y,145))return 'equip'+id;
    }
    return near(x,1338,163)&&near(y,751,55)?'saveSkills':null;
   }
   if(this.modal==='venues'){
    if(near(x,center,130)&&near(y,686,50))return 'stay';
    return venues.find((_,i)=>{
     const pos=venueSpot(i);
     return near(x,pos.x,194)&&near(y,pos.y,58);
    })||null;
   }
   if(this.modal==='book'){
    if(near(y,100,47)&&near(x,1442,109))return 'closeBook';
    if(near(y,107,45))for(let i=0;i<4;i++)if(near(x,583+i*202,97))return 'page'+i;
    if(this.turn||this.requestedPage>=0)return null;
    for(const [i,id] of this.pageSlots().entries()){
     const p=bookSpot(i);
     if(near(x,p.x,99)&&near(y,p.y,124))return 'classmate'+id;
    }
    if(near(x,1192,238)&&near(y,754,54))return 'deploy';
    return null;
   }
   if(this.modal==='intro'){
    if(near(x,1225,252)&&near(y,850,49))return 'book';
    if(near(y,720,65)&&near(x,668,193))return 'enter';
    if(near(y,720,60)&&near(x,305,146))return 'home';
    return null;
   }
   if(this.modal==='report'||this.modal==='retry'){
    if(!near(y,662,57))return null;
    if(near(x,635,165))return this.modal==='report'?'home':'stay';
    if(near(x,1037,165))return this.modal==='report'?'restart':'spend';
    return null;
   }
   if(this.modal==='collection'){
    if(near(x,1449,98)&&near(y,137,43))return 'closeCollection';
    for(let i=0;i<boxSlots.length;i++)if(boxSlots[i]&&near(x,slot(i).x,149)&&near(y,slot(i).y,140))return 'marble'+i;
   }else if(this.modal==='stats'){
    if(near(x,1410,99)&&near(y,148,45))return 'closeStats';
   }else{
    const offers=this.progress.offers;
    for(let i=0;i<offers.length;i++)if(near(x,offerX(i,offers.length),219)&&near(y,468,260))return 'upgrade'+offers[i];
    if(near(x,1387,133)&&near(y,145,40))return 'home';
   }
   return null;
  }
  if(this.settings){
   if(near(x,1204,85)){
    if(near(y,375,63))return 'music';
    if(near(y,526,63))return 'effects';
   }
   if(near(y,676,63)){
    if(near(x,this.home?center:1020,this.home?170:160))return 'done';
    if(!this.home&&near(x,652,160))return 'home';
   }
   return null;
  }
  if(this.home){
   const key=homeHit(x,y,this.width);
   if(key)return key;
   for(const red of [false,true]){
    const ball=homeBall(red,this.homeTime,this.width,this.height,this.flickTime);
    if(Math.hypot(x-ball.x,y-ball.y)<ball.r+10)return 'flick';
   }
   return null;
  }
  if(this.currentMatch().result)return this.gameHit(x,y);
  if(near(y,skillY,80)){
   if(near(x,utilityX[0],77))return 'reset';
   if(near(x,utilityX[1],77))return 'gear';
   if(near(x,statsX,77))return 'stats';
  }
  return this.gameHit(x,y);
 }
 private activate(key:Button){
  if(!this.home&&!this.modal&&!this.settings&&this.currentMatch().result&&key!=='again')return;
  if(key==='flick'){this.flickTime=this.homeTime;return}
  this.requestId++;this.requestedVenue=null;this.loadingHint='';
  if(key.startsWith('pick')){this.activeSlot=Number(key.slice(4));return}
  if(key.startsWith('equip')){
   const id=Number(key.slice(5)),other=1-this.activeSlot;
   if(this.draft[other]===id)this.draft[other]=this.draft[this.activeSlot];
   this.draft[this.activeSlot]=id;this.activeSlot=other;return;
  }
  if(key.startsWith('classmate')){this.inspected=Number(key.slice(9));return}
  if(key.startsWith('marble')){const m=boxSlots[Number(key.slice(6))];if(m)this.progress.equip(m.id);return}
  if(key.startsWith('upgrade')){
   const index=Number(key.slice(7)),offers=this.progress.offers;
   if(!this.progress.choose(index))return;
   this.reward={index,x:offerX(offers.indexOf(index),offers.length),age:0};
   this.sound.reward();
   return;
  }

  switch(key){
   case 'shop':case 'classroom':case 'court':case 'yard':
    this.loadSelection(key,'quick');break;
   case 'start':
    if(this.progress.resumable)this.loadSelection(this.resumeVenue,'start');
    else this.loadSelection('classroom','new');
    break;
   case 'restart':this.loadSelection('classroom','new');break;
   case 'stay':this.modal='';break;
   case 'spend':
    this.progress.finish('red');
    if(this.exiting){this.backHome();break}
    if(this.progress.resumable)this.showChapter();else this.showReport();
    break;
   case 'enter':this.loadSelection(this.venue,'enter');break;
   case 'skills':this.draft=[...this.progress.loadout];this.activeSlot=0;this.modal='skills';break;
   case 'saveSkills':this.progress.equipSkills(this.draft);this.modal='';break;
   case 'quick':this.modal='venues';break;
   case 'book':{
    this.fromIntro=this.modal==='intro';this.modal='book';
    const slot=this.fromIntro?this.progress.newClassmate||this.progress.character:this.progress.character;
    this.openClass(slot?chapterIndex(slot):0,slot);break;
   }
   case 'closeBook':
    if(!this.photoError&&!this.turn&&this.photoFrames.has(this.inspected))this.progress.readPage(this.page);
    this.photoRequest++;this.requestedPage=-1;this.queuedPage=null;this.turn=null;
    this.modal=this.fromIntro?'intro':'';break;
   case 'deploy':
    if(this.photoError)this.openClass(this.page,this.inspected);
    else if(this.photoFrames.has(this.inspected))this.progress.selectCharacter(this.inspected);
    break;
   case 'collection':this.openCollection();break;
   case 'closeCollection':this.progress.readCollection();this.modal='';break;
   case 'stats':this.modal='stats';break;
   case 'closeStats':this.modal='';break;
   case 'home':
    if(!this.home&&this.settings&&this.progress.active&&this.progress.phase==='battle')this.confirmRetry(true);
    else this.backHome();
    break;
   case 'done':this.open(false);break;
   case 'settings':case 'gear':this.open(true);break;
   case 'music':case 'effects':{
    const i=key==='music'?0:1;
    this.sound.enabled[i]=!this.sound.enabled[i];
    this.sound.adjust();this.sound.save();if(i)this.sound.preview();break;
   }
   default:this.gameClick(key as GameButton);
  }
 }
 private finish(){
  const key=this.down,click=this.pending;
  this.down=null;this.travel=0;this.released=-1;this.pending=false;
  if(click)this.activate(key);
  this.draw();
 }
 update(dt:number){
  const settled=!this.home&&!!this.currentMatch().result;
  if(settled!==this.settled){this.settled=settled;this.dirty=true}
  if(this.reward){
   this.reward.age+=dt;
   if(this.reward.age<.48){this.draw();return}
   this.reward=null;
   if(this.progress.bossWon){this.loadSelection(this.progress.venue,'cross');this.draw()}
   else this.showChapter();
   return;
  }
  if(this.comic){
   if(this.comic.update(dt,this.width,this.height))this.finishComic();
   return;
  }
  if(this.opening){
   if(this.opening.update(dt,this.width,this.height))this.finishOpening();
   return;
  }
  if(this.ending){
   if(this.ending.update(dt,this.width,this.height))this.finishEnding();
   return;
  }
  this.transition.update(dt,this.width,this.height);
  if(this.turn){
   const t=(this.turn.age+=dt)/turnDuration;
   if(t<1)this.bookLayers.update(t,this.page>this.turn.page);
   else{
    this.turn=null;
    const next=this.queuedPage;this.queuedPage=null;
    if(next)this.showClass(next.page,next.slot,next.error);
    else this.dirty=true;
   }
  }
  const samples=this.modal==='stats'||this.modal==='upgrades';
  if(this.modal==='skills'||samples)this.skillSamples.forEach((p,id)=>{
   if(p.node.active)p.glass.showcase(this.homeTime,id,this.depth('equip'+id));
  });
  if(this.modal==='collection')this.previews.forEach((p,i)=>p.glass.showcase(this.homeTime,i,
   this.turnPreview?.i===i?(this.turnPreview.dragged?-1:1):this.depth('marble'+i)));
  // Spread material and mesh creation across idle cover frames.
  if(this.onCover&&!this.down&&this.cores.ready&&this.nextPreview<boxSlots.length){
   const i=this.nextPreview++;
   if(boxSlots[i])this.preparePreview(i);
  }
  const entering=this.onCover&&this.homeTime<homeEntrance;
  if((this.home&&!this.settings)||samples)this.homeTime+=dt;
  if(this.onCover)homeEffects(this.coverMarks,this.homeTime,this.width,this.height,this.depth('start'),this.flickTime);
  if(!this.down){
   if(entering||this.dirty)this.draw();
   else if(this.onCover)this.poseSkillSticker();
   return;
  }
  const old=this.travel;
  if(this.released<0){
   if(this.holdingSkill&&this.inside&&!this.inspecting){
    this.heldTime+=dt;
    if(this.heldTime>=.4){this.inspecting=true;this.dirty=true}
   }
   const target=this.inside?1:0;
   this.travel=target+(old-target)*Math.exp(-dt/.026);
   if(Math.abs(target-this.travel)<.005)this.travel=target;
  }else{
   // Even when down and up arrive in the same frame, draw the full press once.
   const f=Math.min(1,this.released/(this.pending?.09:.14));
   this.released+=dt;
   this.travel=this.releaseDepth*(1-f)*(1-f)*Math.cos(f*5.2);
   if(f===1||(this.pending&&f>=.65)){this.finish();return}
  }
  if(entering||this.dirty||old!==this.travel)this.draw();
  else if(this.onCover)this.poseSkillSticker();
 }
 press(id:number,x:number,y:number){
  if(this.comic){this.finishComic();return true}
  if(this.opening){this.finishOpening();return true}
  if(this.transition.active){this.transition.skip();return true}
  if(this.ending){
   const k=Math.min(this.width/1672,this.height/941);
   if(near(x,center+this.width/2-127*k,102*k)&&near(y,mid+this.height/2-61*k,48*k))this.finishEnding();
   return true;
  }
  if(this.reward||(this.modal==='upgrades'&&this.requestedVenue)||this.finger!==-1||this.pending)return true;
  if(this.down)this.finish();
  if(this.settings&&near(x,823,207)){
   for(let i=0;i<2;i++)if(near(y,375+i*151,63)){
    this.finger=id;this.slider=i;this.move(id,x,y);this.dirty=true;return true;
   }
  }
  const key=this.hit(x,y);
  if(!key)return this.home||this.settings||!!this.modal;
  if(this.modal==='collection'&&key.startsWith('marble')){
   const i=Number(key.slice(6)),skin=boxSlots[i].id;
   if((skin==='glass'||skin==='cat'||rewardDesign(skin)||modelSkins.includes(skin))&&Math.hypot(x-slot(i).x,y-slot(i).y+previewOffset)<caseRadius+9)
    this.turnPreview={i,x,y,dragged:false};
  }
  this.heldTime=0;this.inspecting=false;
  this.down=key;this.inside=true;this.finger=id;this.travel=.52;this.dirty=true;
  return true;
 }
 move(id:number,x:number,y:number){
  if(this.finger!==id)return false;
  const spin=this.turnPreview;
  if(spin){
   const dx=x-spin.x,dy=y-spin.y;
   if(spin.dragged||Math.hypot(dx,dy)>9){
    spin.dragged=true;
    this.previews[spin.i].glass.rotate(dx,dy,this.homeTime);
    spin.x=x;spin.y=y;this.inside=false;
   }
   return true;
  }
  if(this.down){
   const inside=this.hit(x,y)===this.down;
   if(this.inside!==inside){this.heldTime=0;this.dirty=true}
   this.inside=inside;return true;
  }
  if(this.slider<0)return false;
  const n=Math.min(100,Math.max(0,Math.round((x-648)/3.5)));
  if(n!==this.sound.levels[this.slider]){
   this.sound.levels[this.slider]=n;
   this.sound.adjust();this.dirty=true;
  }
  return true;
 }
 interruptTouch(){
  if(this.finger!==-1)this.end(this.finger);
 }
 end(id:number,point?:{x:number,y:number}){
  if(this.finger!==id)return false;
  if(this.turnPreview){
   if(point)this.move(id,point.x,point.y);
   if(this.turnPreview.dragged)point=undefined;
   this.turnPreview=null;
  }
  if(this.slider>=0&&point)this.move(id,point.x,point.y);
  this.finger=-1;
  if(this.slider>=0){
   if(point&&this.slider===1)this.sound.preview();
   this.slider=-1;this.sound.save();this.dirty=true;return true;
  }
  const key=this.down;
  if(!key)return false;
  if(this.inspecting){this.inspecting=false;this.dirty=true;point=undefined}
  if(point&&this.hit(point.x,point.y)===key){
   // Open warmed content on release without waiting for a button rebound.
   if(key==='collection'||key.startsWith('page')){
    this.down=null;this.travel=0;this.dirty=true;
    if(key==='collection')this.activate(key);
    else this.switchClass(Number(key.slice(4)));
    return true;
   }
   this.travel=1;
   // Keep navigation on screen for the rebound. Skills remain immediately usable.
   if(key==='slot0'||key==='slot1'||key==='music'||key==='effects')this.activate(key);
   else this.pending=true;
  }
  this.releaseDepth=this.travel;this.released=0;this.dirty=true;return true;
 }
}
