import {ComicScene} from './ComicScene';
import {SchoolOpening} from './SchoolOpening';
import {SummerEnding} from './SummerEnding';
import {ChapterTransition} from './ChapterTransition';
import {characters} from './Characters';
import {Match,rageCost,Skill} from './Match';
import {Progression,boxSlots,upgrades,rare,legend,chapter,chapters,chapterIndex,seniorSlot} from './Progression';
import {coverPop,entranceDuration} from './Acting';
import {utilityX,utilityTile,statsTile,skillY} from './ComicControls';
import {modelSkins} from './GlassModels';
import {R,Venue,venues} from './Dynamics';
const venueNames=['放学后的教室','小卖部门口','雨后的操场','奶奶家的院子'];
const venueSpot=(i:number)=>({x:618+i%2*436,y:373+Math.floor(i/2)*142});
import {Glass,CoreMeshes,rewardDesign} from './Glass';
import {Camera,Material,Rect,Mesh,MeshRenderer,EffectAsset,Sprite,SpriteFrame,Texture2D,Node,Label,Color,Graphics,UITransform,Layers} from 'cc';
import {Sound} from './Sound';

const ink=new Color(16,12,25),cream=new Color(255,251,220),gold=new Color(255,211,54);
const cyan=new Color(91,226,255),blue=new Color(18,104,239),ruby=new Color(232,31,62);
const center=836,mid=470.5;
const bookTabs=['教室','小卖部','操场','院子'];
const bookSpot=(i:number)=>({x:266+i%3*212,y:390+Math.floor(i/3)*274});
const shortcuts=[['quick',446,'快速对战',blue],['book',706,'同学录',ruby],['collection',966,'弹珠铁盒',blue],['settings',1226,'声音设置',ruby]] as const;
const statsX=403;
const offerX=(i:number,count:number)=>center+(i-(count-1)/2)*404;
const previewOffset=25;
const slot=(i:number)=>({x:356+i%4*320,y:349+Math.floor(i/4)*270});
const frameRarity=['普通','普通','普通','稀有','稀有','史诗','史诗','传说'] as const;
const near=(a:number,b:number,r:number)=>Math.abs(a-b)<=r;

// Below the red portrait and the WeChat capsule, in the same design space as touch events.
const cancelX=1546,cancelY=226;
type DragState='idle'|'aim'|'cancel';
export type GameButton='reset'|'again'|'fire'|'steel';
type Button=string;
export class Menu {
 home=true;
 venue:Venue='classroom';
 modal: ''|'comic'|'opening'|'ending'|'venues'|'book'|'collection'|'upgrades'|'stats'|'intro'|'report'|'retry'='';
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
  this.loadingHint='正在打开弹珠铁盒…';
  try{
   await this.cores.prepare();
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
 confirmRetry(){this.modal='retry';this.draw()}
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
 private canvas:Graphics;
 private words:Label[]=[];
 private previews:{node:Node,glass:Glass}[]=[];
 private sheet=new SpriteFrame();
 private displayRoot:Node;
 private caseCamera:Camera;
 destroy(){this.comic?.destroy();this.opening?.destroy();this.ending?.destroy();this.photoRequest++;this.photoInk.destroy();this.photoFrames.forEach(f=>f.destroy());this.transition.destroy();this.requestId++;this.previews.forEach(p=>p.glass.destroy());this.displayRoot?.destroy();this.sheet.destroy()}
 private count=0;
 private finger=-1;
 private turnPreview:{i:number,x:number,y:number,dragged:boolean}|null=null;
 private slider=-1;
 private dirty=false;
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
  const n=new Node('Classroom menus');n.layer=Layers.Enum.UI_2D;n.parent=parent;
  n.addComponent(UITransform);this.canvas=n.addComponent(Graphics);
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
  this.dirty=false;
  this.canvas.clear();this.count=0;
  if(this.displayRoot)this.displayRoot.active=this.modal==='collection';
  for(const p of this.previews)p.node.active=this.modal==='collection';
  this.portraits.forEach(p=>p.node.active=false);
  if(this.modal==='comic'||this.modal==='ending'||this.modal==='opening'){
   for(const word of this.words)word.node.active=false;
   return;
  }
  if(this.modal==='venues')this.venuePanel();
  else if(this.modal==='book')this.bookPanel();
  else if(this.modal==='intro')this.introPanel();
  else if(this.modal==='report')this.reportPanel();
  else if(this.modal==='retry')this.retryPanel();
  else if(this.modal==='stats')this.statsPanel();
  else if(this.modal)this.progressPanel();
  else if(this.settings)this.panel();
  else if(this.home)this.cover();
  else{
   if(this.drag!=='idle')this.cancelTarget();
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
 private cover(){
  // Frame the two animated challengers without covering their faces or the desk.
  const t=this.homeTime;
  const left=center-this.width/2,top=mid-this.height/2;
  for(const dir of [1,-1]){
   const team=dir===1?blue:ruby;
   const mirror=(p:number[],c:Color)=>this.poly(p.map((v,i)=>i%2?v:center+dir*(v-center)),c);
   const edge=[left-3,top-4,661,top-4,284,103,363,117,16,208,78,220,left+25,492,42,436,left+55,693,42,670,left+77,848,454,941-top+3,left-3,941-top+3];
   for(const [dx,c] of [[30,ink],[17,cream],[7,ink],[0,team]] as [number,Color][])
    mirror(edge.map((v,i)=>i%2||v<left?v:v+dx),c);
   for(let i=0;i<9;i++)for(let j=0;j<8;j++){
    const x=left+14+i*16+(j%2)*7;
    this.dot(center+dir*(x-center),top+16+j*16,6-i*.58,ink);
   }
   for(let i=0;i<10;i++){
    const y=top+153+i*72;
    mirror([left,y,Math.min(63,left+85+i*33%128),y+(470-y)*.26,left,y+9],i%3?ink:cream);
   }
   // Taper the ink trails as the challengers brake.
   if(t<.52){
    const length=Math.sin(Math.PI*t/.52);
    for(let i=0;i<7;i++){
     const y=260+61*i,u=left+12+(68*i)%91;
     mirror([u,y-6*length,u+(204+i*83%196)*length,y+(440-y)*.19,u,y+6*length],i%2?ink:cream);
    }
   }
   mirror([left,941-top-67,215,886,113,853,535,941-top+2,left,941-top+2],ink);
   mirror([left,941-top-38,166,902,135,882,396,941-top+2,left,941-top+2],team);
  }
  const plate=coverPop(t-.31);
  if(plate>0){
   this.originX=center;this.originY=212;this.scale=plate;
   const burst=[331,264,449,193,348,146,558,138,474,36,737,94,819,19,877,103,1193,28,1134,102,1334,71,1234,169,1352,202,1177,245,1253,302,1058,277,1031,357,883,303,783,375,720,314,450,366,513,286];
   for(const [k,c] of [[1,ink],[.95,cream],[.89,ink]] as [number,Color][])
    this.poly(burst.map((v,i)=>{const o=i%2?212:center;return o+(v-o)*k}),c);
   this.poly([418,170,825,97,766,174,864,149,737,296,445,330,531,266,393,252,490,208],blue);
   this.poly([868,109,1238,90,1165,156,1286,194,1149,231,1181,263,830,300,893,198,809,231],ruby);
   this.poly([847,56,906,48,840,162,884,143,767,337,811,207,761,229],gold);
   this.scale=1;
  }
  const title=['玻','璃','球','冲','冲','冲','！'];
  for(let layer=0;layer<3;layer++)title.forEach((ch,i)=>{
   const start=.42+.06*i,age=t-start,k=coverPop(age);
   const x=836+(i-3)*114,y=234-i*6,size=i===6?114:i===2?106:100;
   this.originX=x;this.originY=y;this.scale=k;
   this.offset=45*Math.max(0,1-age/.12);
   const angle=(i%2?-6:4)+(i%2?-1:1)*10*(1-k);
   this.text(ch,x+(layer?0:6),y+(layer?0:16),size,
    layer===0?ink:i<2?cream:gold,layer===0?22:layer===1?12:2,angle,layer===2?cream:ink,true);
   this.scale=1;this.offset=0;
   if(layer===0&&(i===2||i===6)&&age>0&&age<.24){
    const u=age/.24;
    for(const dir of [-1,1]){
     const a=x+dir*(55+34*u),b=y-70-44*u;
     this.star(a,b,30*(1-u),ink);this.star(a,b,22*(1-u),gold);
    }
   }
  });
  for(const [x,y] of [[411,131],[1284,233],[503,336],[1170,57],[560,485],[1098,580]]){
   const k=coverPop(t-(x<center?.4:.8));
   if(k>0){this.star(x,y,30*k,ink);this.star(x,y,21*k,gold)}
  }
  this.transform('start',center,545,()=>{
   this.button(center,545,450,125,gold);
   this.poly([661,526,691,552,658,583,684,581,717,550,687,524],ink);
   this.text(this.progress.resumable?'继续冒险':'放学别走',864,541,64,ink,1,4,ink,true);
  });
  const run=this.progress;
  const next=run.phase==='choice'?(run.bossWon?'领取传说强化':'选择强化'):'第 '+run.stage+' 关 · '+run.level.name;
  if(run.resumable)this.text(next+'   /   剩余 '+run.lives+' 次机会',center,635,29,cream,3);
  for(const [key,x,label,c] of shortcuts){
   this.transform(key,x,739,()=>{this.button(x,739,212,84,c);this.text(label,x,736,36,cream,3,3,ink,true)});
  }
  this.text('出战 · '+run.playerName+'   /   最高 '+this.progress.best+' 连胜   /   '+(this.progress.openCollection?'可用':'收藏')+' '+this.progress.availableCount+' / '+boxSlots.length,center,846,30,gold,3);
  this.text(this.loadingHint||(run.saveFailed?'进度保存失败，请检查存储空间':'冒险自动保存到当前关'),center,894,22,this.loadingHint?gold:cream,2);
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
 private pageSlots(){return [0,1,2,3,4,5].map(i=>i?this.page*seniorSlot+i:0)}
 private async openClass(page:number,slot:number){
  this.page=page;this.inspected=slot;this.photoError=false;
  const request=++this.photoRequest;
  this.draw();
  try{
   const [first,faces]=await Promise.all([this.getFaces(0),this.getFaces(page)]);
   if(this.photoRequest!==request)return;
   for(const id of this.pageSlots()){
    if(this.photoFrames.has(id))continue;
    const frame=new SpriteFrame(),sheet=id?faces:first,size=sheet.width/4;
    const row=id&&page?(id-1)%seniorSlot:id;
    frame.texture=sheet;frame.packable=false;
    frame.rect=new Rect(1,2*row*size+1,size-2,size-2);
    this.photoFrames.set(id,frame);
   }
  }catch(error){
   if(this.photoRequest!==request)return;
   this.photoError=true;console.warn('Portrait load failed',error);
  }
  this.draw();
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
  sprite.node.active=true;sprite.spriteFrame=frame;
  sprite.node.getComponent(UITransform).setContentSize(size,size);
  sprite.node.setPosition(x-center,mid-y);
 }
 private bookPanel(){
  const run=this.progress,id=this.inspected,info=characters[id],entry=chapter[id-1];
  const unlocked=id<=run.unlocked,chosen=id===run.character;
  const stationery=new Color(255,245,206),edge=new Color(209,171,117),rule=new Color(225,210,172);
  const muted=new Color(87,78,83),slate=new Color(69,66,85);
  const name=(i:number)=>i?chapter[i-1].rival:'蓝发带';
  this.box(center,mid,this.width+4,this.height+4,0,new Color(15,11,27,215));
  this.box(center,497,1490,752,36,ink);
  this.box(center,490,1468,734,29,blue);
  for(const x of [479,1193]){
   this.box(x,496,706,694,17,ink);
   this.box(x,496,696,680,12,edge);
   this.box(x,485,696,680,12,stationery);
   for(let y=213;y<809;y+=46)this.box(x,y,682,2,1,rule);
  }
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
   const x=583+i*202,hot=i===this.page;
   this.transform('page'+i,x,107,()=>{
    this.box(x,108,191,80,13,ink);this.box(x,106,178,67,10,hot?gold:slate);
    this.text(label,x,105,32,hot?ink:cream,0,1,ink,true);
   });
  });
  this.transform('closeBook',1442,100,()=>{
   this.button(1442,100,181,66,blue);this.text('返回',1442,97,34,cream,3,3,ink,true);
  });
  this.text('已解锁  '+run.unlocked+' / '+chapter.length,290,219,32,ink);
  this.text('出战  ·  '+run.playerName,600,219,30,blue);
  this.pageSlots().forEach((slot,i)=>{
   const {x,y}=bookSpot(i),hot=slot===id,owned=slot<=run.unlocked;
   const selected=slot===run.character,boss=slot!==0&&slot%seniorSlot===0;
   const c=hot?gold:owned?blue:slate;
   this.box(x+4,y+6,195,242,11,edge);
   this.box(x,y,195,242,11,ink);
   this.box(x,y,184,231,8,hot?gold:cream);
   this.box(x,y-24,174,173,5,owned?blue:slate);
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)this.dot(x-75+j*13,y+49-k*13,4-j*.5,ink);
   this.photo(i,slot,x,y-21,166);
   this.text(name(slot),x,y+88,Math.min(29,166/name(slot).length),ink);
   this.box(x-51,y-99,86,35,5,ink);
   this.text(selected?'出战':boss?'首领':owned?'可用':'未解锁',x-51,y-100,21,selected?cyan:boss?gold:cream);
   if(hot)this.star(x+81,y-100,23,c);
  });
  this.poly([902,206,1217,188,1199,462,912,476],ink);
  this.poly([911,214,1207,198,1189,454,921,467],id&&id%5===0?ruby:blue);
  for(let i=0;i<8;i++)this.poly([927,243+i*29,1053,340,927,253+i*29],ink);
  this.photo(6,id,1058,332,257);
  this.text(id?'第 '+id+' 关  /  '+entry.name:'初始角色',1361,239,26,muted);
  this.text(name(id),1361,307,Math.min(54,290/name(id).length),ink,0,3,ink,true);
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
 // Draw the actual game models above the tray in an isolated depth buffer.
 private preview(i:number,x:number,y:number){
  const id=boxSlots[i].id,modeled=modelSkins.includes(id);
  if(!this.previews[i]){
   const node=new Node('Glass · '+id);
   let glass:Glass;
   if(modeled){
    const layer=1<<9;
    if(!this.displayRoot){
     this.displayRoot=new Node('Collection models');this.displayRoot.parent=this.canvas.node.scene;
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
    node.getComponent(UITransform).setContentSize(152,152);
    glass=new Glass(this.glassEffect,this.room,true,undefined,this.cores);sprite.customMaterial=glass.mat;
   }
   glass.setDesign(id);
   this.previews[i]={node,glass};
  }
  if(modeled)this.caseCamera.orthoHeight=this.height*.5;
  const n=this.previews[i].node,k=this.scale*(modeled?76/R:1);
  n.setPosition(this.tx(x)-center,mid-this.ty(y));
  n.setScale(k,k,modeled?k:1);
 }
 private collectionPanel(){
  const p=this.progress;
  this.wideFrame('我的弹珠铁盒',true);
  this.text((p.openCollection?'可用 ':'收藏 ')+p.availableCount+' / '+boxSlots.length,354,171,37,gold,2,3,ink,true);
  this.text('点击弹珠装配',1308,142,32,cream,1,3,ink,true);
  this.text('拖动可旋转查看内芯',center,195,24,cream);
  const palette={
   普通:[new Color(43,88,154),new Color(196,223,255)],
   稀有:[new Color(0,125,153),cyan],
   史诗:[new Color(105,53,183),new Color(230,178,255)],
   传说:[new Color(198,54,23),gold],
  };
  const muted=new Color(57,56,79),shadow=new Color(16,12,25,100);
  boxSlots.forEach((m,i)=>{
   const {x,y}=slot(i),v=y-previewOffset,owned=m&&p.canEquip(m.id),selected=m?.id===p.equipped;
   const [face,accent]=palette[(m?.rarity??frameRarity[i]) as keyof typeof palette];
   this.transform('marble'+i,x,y,()=>{
    const shape=[-137,-116,151,-127,137,115,-151,127];
    for(const [k,c] of [[1,selected?gold:cream],[selected?.94:.97,ink],[.91,!m||owned?face:muted]] as [number,Color][])
     this.poly(shape.map((n,j)=>j%2?y+n*k:x+n*k),c);
    for(const d of [-1,1]){
     for(let j=0;j<3;j++)for(let k=0;k<4;k++)
      this.dot(x+d*(102+j*10),v-9+k*11,1.5+j*.7,shadow);
     for(const h of [-1,1])
      this.poly([x+d*122,v+h*42,x+d*122,v+h*58,x+d*43,v+h*11],accent);
    }
    this.dot(x,v+4,85,shadow);
    this.dot(x,v,82,selected?gold:ink);
    this.poly([x-146,y+64,x+142,y+52,x+133,y+109,x-151,y+121],selected?gold:ink);
    if(!m)return;
    this.preview(i,x,v);
    this.poly([x-146,y-112,x-62,y-116,x-74,y-76,x-156,y-72],ink);
    this.text(m.rarity,x-109,y-96,24,accent,0,3,ink,true);
    if(selected){
     this.dot(x+104,y-86,27,ink);this.dot(x+104,y-86,22,gold);
     this.poly([x+88,y-86,x+94,y-92,x+102,y-84,x+116,y-101,x+123,y-95,x+102,y-71],ink);
     this.star(x-88,v+27,16,gold);this.star(x+79,v-34,12,cream);
    }
    this.text(m.name,x-(selected||!owned?43:4),y+85,31,selected?ink:cream,0,3,ink,true);
    if(selected)this.text('已装配',x+82,y+81,24,ink,0,3,ink,true);
    else if(!owned)this.text('过第'+m.wins+'关',x+81,y+81,22,gold,0,3,ink,true);
   });
  });
  this.transform('closeCollection',center,807,()=>{
   this.button(center,807,302,72,blue);this.text('收好铁盒',center,804,35,cream,2,3,ink,true);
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
 private upgradeCard(index:number,x:number,accent:Color){
  const u=upgrades[index],level=this.progress.levels[u.id]||0;
  this.transform('upgrade'+index,x,490,()=>{
   const shape=[-173,-174,183,-190,170,169,-185,187];
   for(const [k,dy,c] of [[1.05,9,ink],[1.025,0,cream],[1,0,ink],[.96,0,cream]] as [number,number,Color][])
    this.poly(shape.map((v,i)=>i%2?490+dy+v*k:x+v*k),c);
   this.poly([x-166,323,x+175,308,x+169,483,x-173,499],accent);
   // Speed lines and a halftone screen behind the ability badge.
   for(const d of [-1,1]){
    for(let j=0;j<4;j++)for(let k=0;k<5;k++)
     this.dot(x+d*(114+j*13),342+k*12,1.5+j*.65,new Color(15,12,30,90));
    for(let j=0;j<3;j++){
     const y=411+j*28;
     this.poly([x+d*161,y,x+d*161,y+13,x+d*45,397+j*8],cream);
    }
   }
   this.dot(x,398,68,ink);this.dot(x,395,61,cream);this.dot(x,395,55,ink);
   const scale=this.scale;
   this.scale*=1.95;
   if(index>=rare){
    const y=490-95/1.95;
    this.abilityIcon([1,2,0,2,0,3,2,3,1,5,4,0][index-rare],x,y,ink);
    this.star(x+18,y-17,9,index>=legend?gold:cyan);
   }
   else this.abilityIcon(index,x,490-95/1.95,ink);
   this.scale=scale;
   this.star(x-83,367,18,cream);this.star(x+79,422,13,gold);
   this.poly([x-188,472,x+191,455,x+174,522,x-195,539],ink);
   this.text(u.name,x,494,43,cream,2,3,ink,true);
   this.text(u.desc,x-4,564,Math.min(27,304/u.desc.length),ink,0,2);
   this.poly([x-140,602,x+131,590,x+117,641,x-153,654],ink);
   this.text(index>=legend?'传说':index>=rare?'稀有':'等级 '+level+' → '+(level+1)+' / '+u.max,x-10,620,30,gold,0,3,ink,true);
  });
 }
 private wideFrame(title:string,collection=false){
  const frame=[190,173,1501,124,1466,381,1517,356,1454,821,155,851,201,546,151,565];
  for(const [k,c] of [[1.05,ink],[1.03,blue],[1.012,cream],[1,ink]] as [number,Color][])
   this.poly(frame.map((v,i)=>{const o=i%2?mid:center;return o+(v-o)*k*(collection?(i%2?1.135:1.065):1)}),c);
  const dy=collection?-50:0;
  this.poly([548,89,1150,55,1095,134,1142,124,1073,212,521,240,566,182,511,192].map((v,i)=>i%2?v+dy:v),cream);
  this.poly([557,98,1127,66,1072,147,1121,136,1067,202,542,229,590,169,531,180].map((v,i)=>i%2?v+dy:v),ruby);
  this.text(title,center,147+dy,collection?55:71,cream,6,4,ink,true);
  this.star(630,166+dy,26,gold);this.star(1021,121+dy,22,gold);
 }
 private upgradesPanel(){
  const p=this.progress,offers=p.offers;
  this.wideFrame(p.bossWon?'传说强化':'选一招！');
  this.text(p.bossWon?p.clearedTitle+'通关':'通过第 '+p.wins+' 关',363,222,43,gold,4,4,ink,true);
  this.text(p.bossWon?'收藏奖励':p.special?'首领登场！':'下一关',1287,186,27,p.special?gold:cyan,0,3,ink,true);
  this.text(p.bossWon?p.prize:p.opponent,1283,232,37,cream,1,3,ink,true);
  this.text('第 '+p.stage+' 关 · '+p.level.name+'   /   剩余 '+p.lives+' 次机会',center,262,26,cream);
  const colors=[blue,ruby,new Color(0,162,148)];
  offers.forEach((index,i)=>this.upgradeCard(index,offerX(i,offers.length),p.bossWon?new Color(247,121,28):colors[i]));
  if(this.loadingHint)this.text(this.loadingHint,center,460,48,gold,4);
  else if(!offers.length){
   for(const d of [-1,1]){
    this.star(center+d*356,425,58,gold);this.star(center+d*438,374,24,cream);
   }
   this.text('所有能力已练满！',center,422,64,gold,4,3,ink,true);
   this.transform('upgrade-1',center,595,()=>{
    this.button(center,595,365,92,gold);this.text('继续挑战',center,590,44,ink,0,3,ink,true);
   });
  }
  this.transform('home',center,765,()=>{
   this.button(center,765,318,72,blue);this.text('保存回主页',center,762,32,cream,2,3,ink,true);
  });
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
   this.button(1225,850,467,68,blue);this.text('换人  /  '+p.playerName+' · '+characters[p.character].skill,1225,848,29,cream,2,2,ink,true);
  });
  this.text(this.loadingHint||(p.saveFailed?'进度保存失败，请检查存储空间':p.special?'击败'+p.current.boss+'，解锁'+p.stagePrize:'中途退出可从本关开局继续'),452,845,26,cream,1);
 }
 private actionPair(left:string,right:string,a:string,b:string){
  for(const [x,key,title,color] of [[635,left,a,blue],[1037,right,b,gold]] as const){
   this.transform(key,x,662,()=>{
    this.button(x,662,300,88,color);this.text(title,x,659,38,x===635?cream:ink,0,3,ink,true);
   });
  }
 }
 private retryPanel(){
  this.comicFrame('重试本关');
  this.text('将消耗 1 次挑战机会',center,389,52,gold);
  this.text(this.progress.lives===1?'这是最后一次机会，重试将结束本次冒险':'已选强化保留，本关重新摆球',center,498,34,cream);
  this.actionPair('stay','spend','继续对战',this.progress.lives===1?'结束冒险':'确认重试');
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
  const p=this.progress,match=this.currentMatch(),lv=match.boosts,on=p.active;
  const role=characters[match.character];
  const L=(k:string)=>lv[k]||0;
  this.comicFrame('属性面板');
  const cost=(skill:Skill)=>on&&p.stage===3?'本关禁用':rageCost(skill,on?lv:undefined)+' 点';
  const rows=[
   {n:'击发力度',v:'×'+match.power(match.lastBlue?1:2).toFixed(2),hot:match.power(match.lastBlue?1:2)>1},
   {n:'瞄准辅助线',v:(480+250*L('aim'))+' 单位',hot:L('aim')>0},
   {n:'烈焰弹怒气',v:cost(Skill.Fire),hot:L('fire')>0},
   {n:'重铁弹怒气',v:cost(Skill.Steel),hot:L('steel')>0},
   {n:'磁铁体质',v:'每局救 '+L('magnet')+' 颗',hot:L('magnet')>0},
   {n:'好人缘',v:L('friendly')?'送珠率 +'+L('friendly')+'级':'默认送珠率',hot:L('friendly')>0},
   {n:'铁壁防守',v:'减免 '+Math.round(match.blueDefense*100)+'%',hot:match.blueDefense>0},
  ];
  // Keep each value close to its label, with a separate ink strip for the number.
  const slate=new Color(39,39,66),navy=new Color(26,26,46);
  const strip=(x:number,y:number,face:Color,accent:Color)=>{
   this.poly([x-222,y-36,x+236,y-41,x+222,y+36,x-236,y+41],face);
   this.poly([x-222,y-36,x-153,y-37,x-167,y+40,x-236,y+41],accent);
   this.poly([x-148,y-37,x-143,y-37,x-157,y+40,x-162,y+40],accent);
  };
  strip(1077,337,blue,cream);
  this.star(882,337,23,ruby);
  this.text(on?'第 '+p.stage+' 关':'快速对战',940,337,32,cream,3,2,ink,true,Label.HorizontalAlign.LEFT);
  this.text(on?p.lives+' 次机会':role.skill,1272,335,31,gold,3,2,ink,true,Label.HorizontalAlign.RIGHT);
  rows.forEach((r,i)=>{
   const x=i<4?595:1077,y=337+(i<4?i:i-3)*92;
   const accent=r.hot?gold:cyan;
   strip(x,y,r.hot?gold:slate,r.hot?ruby:blue);
   this.poly([x+39,y-30,x+222,y-33,x+211,y+28,x+28,y+31],navy);
   this.abilityIcon(i,x-195,y,r.hot?ruby:blue);
   this.text(r.n,x-56,y,31,r.hot?ink:cream,0,1,ink,true);
   this.text(r.v,x+125,y-1,30,accent);
  });
  const detail=match.streakReady?'下一杆普通弹命中对手，额外获得 '+lv.streakRage+' 怒气':match.playerCard||role.detail;
  this.text(p.playerName+' · '+role.skill+'   '+detail,center,811,26,gold,3);
  const extras=upgrades.slice(rare).filter(u=>on&&p.levels[u.id]).map(u=>u.name);
  this.text(extras.length?'强化 · '+extras.join(' / '):'重击、反弹命中、连击和击落可攒怒，丢球也能回怒',center,675,extras.length>6?19:24,cream);
  this.transform('closeStats',center,738,()=>{
   this.button(center,738,320,74,blue);
   this.text(on?'继续':'关闭',center,736,39,cream,3,3,ink,true);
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
 private setHome(value:boolean){
  if(value)this.homeTime=0;
  this.home=value;this.settings=false;this.change(value);this.draw();
 }
 private hit(x:number,y:number):Button{
  if(this.modal){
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
    if(near(x,center,165)&&near(y,807,41))return 'closeCollection';
    for(let i=0;i<boxSlots.length;i++)if(boxSlots[i]&&near(x,slot(i).x,143)&&near(y,slot(i).y,129))return 'marble'+i;
   }else if(this.modal==='stats'){
    if(near(x,center,165)&&near(y,738,46))return 'closeStats';
   }else{
    const offers=this.progress.offers;
    for(let i=0;i<offers.length;i++)if(near(x,offerX(i,offers.length),188)&&near(y,490,190))return 'upgrade'+offers[i];
    if(!offers.length&&near(x,center,190)&&near(y,595,52))return 'upgrade-1';
    if(near(x,center,160)&&near(y,765,44))return 'home';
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
   if(near(x,center,238)&&near(y,545,77))return 'start';
   if(near(y,739,56))for(const [key,cx] of shortcuts)if(near(x,cx,124))return key;
   return null;
  }
  if(near(y,skillY,80)){
   if(near(x,utilityX[0],77))return 'reset';
   if(near(x,utilityX[1],77))return 'gear';
   if(near(x,statsX,77))return 'stats';
  }
  return this.gameHit(x,y);
 }
 private activate(key:Button){
  this.requestId++;this.requestedVenue=null;this.loadingHint='';
  if(key.startsWith('page')){
   const page=Number(key.slice(4));
   this.openClass(page,page*seniorSlot+1);return;
  }
  if(key.startsWith('classmate')){this.inspected=Number(key.slice(9));return}
  if(key.startsWith('marble')){const m=boxSlots[Number(key.slice(6))];if(m)this.progress.equip(m.id);return}
  if(key.startsWith('upgrade')){
   if(!this.progress.choose(Number(key.slice(7))))return;
   if(this.progress.bossWon){
    // Save the chosen card before the first crossing. A failed request can resume on the home screen.
    this.loadSelection(this.progress.venue,'cross');
   }else this.showChapter();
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
    if(this.progress.resumable)this.showChapter();else this.showReport();
    break;
   case 'enter':this.loadSelection(this.venue,'enter');break;
   case 'quick':this.modal='venues';break;
   case 'book':{
    this.fromIntro=this.modal==='intro';this.modal='book';
    const slot=this.fromIntro?this.progress.newClassmate||this.progress.character:this.progress.character;
    this.openClass(slot?chapterIndex(slot):0,slot);break;
   }
   case 'closeBook':
    this.photoRequest++;this.modal=this.fromIntro?'intro':'';break;
   case 'deploy':
    if(this.photoError)this.openClass(this.page,this.inspected);
    else if(this.photoFrames.has(this.inspected))this.progress.selectCharacter(this.inspected);
    break;
   case 'collection':this.openCollection();break;
   case 'closeCollection':this.modal='';break;
   case 'stats':this.modal='stats';break;
   case 'closeStats':this.modal='';break;
   case 'home':this.modal='';this.progress.leave();this.selectVenue(this.quickVenue);this.setHome(true);break;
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
  if(this.modal==='collection')this.previews.forEach((p,i)=>p.glass.showcase(this.homeTime,i,this.depth('marble'+i)));
  const entering=this.home&&!this.settings&&!this.modal&&this.homeTime<entranceDuration;
  if(this.home&&!this.settings)this.homeTime+=dt;
  if(!this.down){
   if(entering||this.dirty)this.draw();
   return;
  }
  const old=this.travel;
  if(this.released<0){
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
  if((this.modal==='upgrades'&&this.requestedVenue)||this.finger!==-1||this.pending)return true;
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
   if((skin==='glass'||skin==='cat'||rewardDesign(skin)||modelSkins.includes(skin))&&Math.hypot(x-slot(i).x,y-slot(i).y+previewOffset)<86)
    this.turnPreview={i,x,y,dragged:false};
  }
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
  if(this.down){this.inside=this.hit(x,y)===this.down;return true}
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
  if(point&&this.hit(point.x,point.y)===key){
   this.travel=1;
   // Keep navigation on screen for the rebound. Skills remain immediately usable.
   if(key==='fire'||key==='steel'||key==='music'||key==='effects')this.activate(key);
   else this.pending=true;
  }
  this.releaseDepth=this.travel;this.released=0;this.dirty=true;return true;
 }
}
