import {rageCost,Skill} from './Match';
import {Progression,marbles,upgrades} from './Progression';
import {coverPop,entranceDuration} from './Acting';
import {utilityX,utilityTile,statsTile,skillY} from './ComicControls';
import {modelSkins} from './GlassModels';
import {R,Venue,venues} from './Dynamics';
const venueNames=['放学后的教室','小卖部门口','雨后的操场','奶奶家的院子'];
const venueX=(i:number)=>836+(i-1.5)*200;
import {Glass,CoreMeshes} from './Glass';
import {Camera,Mesh,MeshRenderer,EffectAsset,Sprite,SpriteFrame,Texture2D,Node,Label,Color,Graphics,UITransform,Layers} from 'cc';
import {Sound} from './Sound';

const ink=new Color(16,12,25),cream=new Color(255,251,220),gold=new Color(255,211,54);
const cyan=new Color(91,226,255),blue=new Color(18,104,239),ruby=new Color(232,31,62);
const center=836,mid=470.5;
const statsX=403;
const offerX=(i:number,count:number)=>center+(i-(count-1)/2)*404;
const previewOffset=25;
const slot=(i:number)=>({x:356+i%4*320,y:349+Math.floor(i/4)*270});
const near=(a:number,b:number,r:number)=>Math.abs(a-b)<=r;

// Below the red portrait and the WeChat capsule, in the same design space as touch events.
const cancelX=1546,cancelY=226;
type DragState='idle'|'aim'|'cancel';
export type GameButton='reset'|'again'|'fire'|'steel';
type Button=string;
export class Menu {
 home=true;
 venue:Venue='classroom';
 modal: ''|'collection'|'upgrades'|'stats'='';
 showUpgrades(){this.modal='upgrades';this.draw()}
 homeTime=0;
 setCinematic(active:boolean){this.canvas.node.active=!active}
 settings=false;
 private drag:DragState='idle';
 get overCancel(){return this.drag==='cancel'}
 setAim(point?:{x:number,y:number}){
  const next=!point?'idle':near(point.x,cancelX,119)&&near(point.y,cancelY,70)?'cancel':'aim';
  if(this.drag===next)return;
  this.drag=next;this.draw();
 }
 private canvas:Graphics;
 private words:Label[]=[];
 private previews:{node:Node,glass:Glass}[]=[];
 private sheet=new SpriteFrame();
 private displayRoot:Node;
 private caseCamera:Camera;
 destroy(){this.previews.forEach(p=>p.glass.destroy());this.displayRoot?.destroy();this.sheet.destroy()}
 private count=0;
 private finger=-1;
 private turnPreview:{i:number,x:number,y:number,dragged:boolean}|null=null;
 private slider=-1;
 private down:Button=null;
 private inside=false;
 private travel=0;
 private released=-1;
 private releaseDepth=0;
 private pending=false;
 private originX=0;private originY=0;private scale=1;private offset=0;
 private width=1672;private height=941;
 constructor(parent:Node,private sound:Sound,private change:(home:boolean)=>void,private gameHit:(x:number,y:number)=>GameButton,private gameClick:(key:GameButton)=>void,private progress:Progression,private glassEffect:EffectAsset,private room:Texture2D,private cores:CoreMeshes,private sphere:Mesh,private switchVenue:(venue:Venue)=>void){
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
  this.canvas.clear();this.count=0;
  if(this.displayRoot)this.displayRoot.active=this.modal==='collection';
  for(const p of this.previews)p.node.active=this.modal==='collection';
  if(this.modal==='stats')this.statsPanel();
  else if(this.modal)this.progressPanel();
  else if(this.settings)this.panel();
  else if(this.home)this.cover();
  else{
   if(this.drag!=='idle')this.cancelTarget();
   utilityX.forEach((x,i)=>{
    const key=i?'gear':'reset';
    this.transform(key,x,skillY,()=>{
     utilityTile(this.canvas,x-center,mid-this.ty(skillY),!i,this.scale,this.depth(key)>.1);
     this.text(i?'设置':this.progress.active?'重挑战':'重开',x-5,skillY+40,29,cream,2,3,ink,true);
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
  venues.forEach((venue,i)=>{
   const x=venueX(i),selected=this.venue===venue;
   this.transform(venue,x,405,()=>{
    this.box(x,409,199,78,15,ink);
    this.box(x,403,188,65,11,selected?gold:cream);
    this.box(x,403,180,57,8,selected?gold:ink);
    this.text(venueNames[i],x,402,27,selected?ink:cream);
   });
  });
  this.transform('start',center,545,()=>{
   this.button(center,545,450,125,gold);
   this.poly([661,526,691,552,658,583,684,581,717,550,687,524],ink);
   this.text('放学别走',864,541,64,ink,1,4,ink,true);
  });
  this.text(this.progress.openCollection?'连胜挑战 · 每胜一场选择强化':'连胜挑战 · 赢取 8 款收藏弹珠',center,635,29,cream,3);
  for(const [key,x,label,c] of [['quick',505,'快速对战',blue],['collection',836,'弹珠铁盒',ruby],['settings',1167,'声音设置',blue]] as [string,number,string,Color][]){
   this.transform(key,x,739,()=>{this.button(x,739,270,88,c);this.text(label,x,736,38,cream,3,3,ink,true)});
  }
  this.text('最高 '+this.progress.best+' 连胜   /   '+(this.progress.openCollection?'可用':'收藏')+' '+this.progress.availableCount+' / '+marbles.length,center,846,30,gold,3);
  this.text('收藏与纪录自动保存 · 退出挑战后连胜重新开始',center,894,22,cream,2);
 }
 // Draw the actual game models above the tray in an isolated depth buffer.
 private preview(i:number,x:number,y:number){
  const id=marbles[i].id,modeled=modelSkins.includes(id);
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
    glass=new Glass(this.glassEffect,this.room,true);sprite.customMaterial=glass.mat;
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
  this.text((p.openCollection?'可用 ':'收藏 ')+p.availableCount+' / '+marbles.length,354,171,37,gold,2,3,ink,true);
  this.text('点击弹珠装配',1308,142,32,cream,1,3,ink,true);
  this.text('拖动可旋转查看内芯（奶糖、星河除外）',center,195,24,cream);
  const palette={
   普通:[new Color(43,88,154),new Color(196,223,255)],
   稀有:[new Color(0,125,153),cyan],
   史诗:[new Color(105,53,183),new Color(230,178,255)],
   传说:[new Color(198,54,23),gold],
  };
  const muted=new Color(57,56,79),shadow=new Color(16,12,25,100);
  marbles.forEach((m,i)=>{
   const {x,y}=slot(i),v=y-previewOffset,owned=p.canEquip(m.id),selected=m.id===p.equipped;
   const [face,accent]=palette[m.rarity as keyof typeof palette];
   this.transform('marble'+i,x,y,()=>{
    const shape=[-137,-116,151,-127,137,115,-151,127];
    for(const [k,c] of [[1,selected?gold:cream],[selected?.94:.97,ink],[.91,owned?face:muted]] as [number,Color][])
     this.poly(shape.map((n,j)=>j%2?y+n*k:x+n*k),c);
    for(const d of [-1,1]){
     for(let j=0;j<3;j++)for(let k=0;k<4;k++)
      this.dot(x+d*(102+j*10),v-9+k*11,1.5+j*.7,shadow);
     for(const h of [-1,1])
      this.poly([x+d*122,v+h*42,x+d*122,v+h*58,x+d*43,v+h*11],accent);
    }
    this.dot(x,v+4,85,shadow);
    this.dot(x,v,82,selected?gold:ink);
    this.preview(i,x,v);
    this.poly([x-146,y-112,x-62,y-116,x-74,y-76,x-156,y-72],ink);
    this.text(m.rarity,x-109,y-96,24,accent,0,3,ink,true);
    if(selected){
     this.dot(x+104,y-86,27,ink);this.dot(x+104,y-86,22,gold);
     this.poly([x+88,y-86,x+94,y-92,x+102,y-84,x+116,y-101,x+123,y-95,x+102,y-71],ink);
     this.star(x-88,v+27,16,gold);this.star(x+79,v-34,12,cream);
    }
    this.poly([x-146,y+64,x+142,y+52,x+133,y+109,x-151,y+121],selected?gold:ink);
    this.text(m.name,x-(selected||!owned?43:4),y+85,31,selected?ink:cream,0,3,ink,true);
    if(selected)this.text('已装配',x+82,y+81,24,ink,0,3,ink,true);
    else if(!owned)this.text(m.wins+'胜解锁',x+81,y+81,22,gold,0,3,ink,true);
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
   this.abilityIcon(index,x,490-95/1.95,ink);
   this.scale=scale;
   this.star(x-83,367,18,cream);this.star(x+79,422,13,gold);
   this.poly([x-188,472,x+191,455,x+174,522,x-195,539],ink);
   this.text(u.name,x,494,43,cream,2,3,ink,true);
   this.text(u.desc,x-4,564,27,ink,0,2);
   this.poly([x-140,602,x+131,590,x+117,641,x-153,654],ink);
   this.text('等级 '+level+' → '+(level+1)+' / '+u.max,x-10,620,30,gold,0,3,ink,true);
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
  this.wideFrame(offers.length?'选一招！':'全满级！');
  this.text(p.wins+' 连胜！',363,222,52,gold,4,4,ink,true);
  this.text(p.special?'高手登场！':'下一场',1287,186,27,p.special?gold:cyan,0,3,ink,true);
  this.text(p.opponent,1283,232,37,cream,1,3,ink,true);
  this.text(p.reward?'新收藏：'+p.reward:'强化仅本次挑战有效 · 下场双方补满弹珠',center,262,26,p.reward?gold:cream);
  const colors=[blue,ruby,new Color(0,162,148)];
  offers.forEach((index,i)=>this.upgradeCard(index,offerX(i,offers.length),colors[i]));
  if(!offers.length){
   for(const d of [-1,1]){
    this.star(center+d*356,425,58,gold);this.star(center+d*438,374,24,cream);
   }
   this.text('所有能力已练满！',center,422,64,gold,4,3,ink,true);
   this.transform('upgrade-1',center,595,()=>{
    this.button(center,595,365,92,gold);this.text('继续挑战',center,590,44,ink,0,3,ink,true);
   });
  }
  this.transform('home',center,765,()=>{
   this.button(center,765,318,72,blue);this.text('结束并回主页',center,762,32,cream,2,3,ink,true);
  });
 }
 private progressPanel(){
  this.box(center,mid,this.width+4,this.height+4,0,new Color(12,8,24,190));
  if(this.modal==='collection')this.collectionPanel();
  else this.upgradesPanel();
  if(this.progress.saveFailed)this.text('保存失败，当前收藏仅保留在本次游戏',center,894,24,gold,2);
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
  const p=this.progress,lv=p.levels,on=p.active;
  const L=(k:string)=>on?(lv[k]||0):0;
  this.comicFrame('属性面板');
  const cost=(skill:Skill)=>rageCost(skill,on?lv:undefined)+' 点';
  const rows=[
   {n:'击发力度',v:'×'+(1+.15*L('power')).toFixed(2),hot:L('power')>0},
   {n:'瞄准辅助线',v:(480+250*L('aim'))+' 单位',hot:L('aim')>0},
   {n:'烈焰弹怒气',v:cost(Skill.Fire),hot:L('fire')>0},
   {n:'重铁弹怒气',v:cost(Skill.Steel),hot:L('steel')>0},
   {n:'磁铁体质',v:'每局救 '+L('magnet')+' 颗',hot:L('magnet')>0},
   {n:'好人缘',v:L('friendly')?'送珠率 +'+L('friendly')+'级':'默认送珠率',hot:L('friendly')>0},
   {n:'铁壁防守',v:'减免 '+Math.round(Math.min(1,.12*L('defense'))*100)+'%',hot:L('defense')>0},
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
  this.text(on?'连胜挑战':'快速对战',940,337,32,cream,3,2,ink,true,Label.HorizontalAlign.LEFT);
  this.text(on?p.wins+' 连胜':'暂无强化',1272,335,31,gold,3,2,ink,true,Label.HorizontalAlign.RIGHT);
  rows.forEach((r,i)=>{
   const x=i<4?595:1077,y=337+(i<4?i:i-3)*92;
   const accent=r.hot?gold:cyan;
   strip(x,y,r.hot?gold:slate,r.hot?ruby:blue);
   this.poly([x+39,y-30,x+222,y-33,x+211,y+28,x+28,y+31],navy);
   this.abilityIcon(i,x-195,y,r.hot?ruby:blue);
   this.text(r.n,x-56,y,31,r.hot?ink:cream,0,1,ink,true);
   this.text(r.v,x+125,y-1,30,accent);
  });
  this.text('重击、反弹命中、连击和击落可攒怒，丢球也能回怒',center,675,24,cream);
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
   if(this.modal==='collection'){
    if(near(x,center,165)&&near(y,807,41))return 'closeCollection';
    for(let i=0;i<marbles.length;i++)if(near(x,slot(i).x,143)&&near(y,slot(i).y,129))return 'marble'+i;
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
   if(near(y,405,45))return venues.find((_,i)=>near(x,venueX(i),99))||null;
   if(near(x,center,238)&&near(y,545,77))return 'start';
   if(near(y,739,56)){if(near(x,505,145))return 'quick';if(near(x,836,145))return 'collection';if(near(x,1167,145))return 'settings'}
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
  if(key.startsWith('marble')){this.progress.equip(marbles[Number(key.slice(6))].id);return}
  if(key.startsWith('upgrade')){if(this.progress.choose(Number(key.slice(7)))){this.modal='';this.gameClick('again')}return}

  switch(key){
   case 'shop':case 'classroom':case 'court':case 'yard':
    this.venue=key;this.switchVenue(key);this.sound.select(key);break;
   case 'start':this.progress.start();this.setHome(false);break;
   case 'quick':this.progress.leave();this.setHome(false);break;
   case 'collection':this.modal='collection';break;
   case 'closeCollection':this.modal='';break;
   case 'stats':this.modal='stats';break;
   case 'closeStats':this.modal='';break;
   case 'home':this.modal='';this.setHome(true);break;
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
  if(this.modal==='collection')this.previews.forEach((p,i)=>p.glass.showcase(this.homeTime,i,this.depth('marble'+i)));
  const entering=this.home&&!this.settings&&this.homeTime<entranceDuration;
  if(this.home&&!this.settings)this.homeTime+=dt;
  if(!this.down){
   if(entering)this.draw();
   return;
  }
  const old=this.travel;
  if(this.released<0){
   const target=this.inside?1:0;
   this.travel=target+(old-target)*Math.exp(-dt/.026);
   if(Math.abs(target-this.travel)<.005)this.travel=target;
  }else{
   // Even when down and up arrive in the same frame, draw the full press once.
   const f=Math.min(1,this.released/.14);
   this.released+=dt;
   this.travel=this.releaseDepth*(1-f)*(1-f)*Math.cos(f*5.2);
   if(f===1||(this.pending&&f>=.65)){this.finish();return}
  }
  if(entering||old!==this.travel)this.draw();
 }
 press(id:number,x:number,y:number){
  if(this.finger!==-1||this.pending)return true;
  if(this.down)this.finish();
  if(this.settings&&near(x,823,207)){
   for(let i=0;i<2;i++)if(near(y,375+i*151,63)){
    this.finger=id;this.slider=i;this.move(id,x,y);this.draw();return true;
   }
  }
  const key=this.hit(x,y);
  if(!key)return this.home||this.settings||!!this.modal;
  if(this.modal==='collection'&&key.startsWith('marble')){
   const i=Number(key.slice(6)),skin=marbles[i].id;
   if((skin==='glass'||skin==='cat'||modelSkins.includes(skin))&&Math.hypot(x-slot(i).x,y-slot(i).y+previewOffset)<86)
    this.turnPreview={i,x,y,dragged:false};
  }
  this.down=key;this.inside=true;this.finger=id;this.travel=.52;this.draw();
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
   this.sound.adjust();this.draw();
  }
  return true;
 }
 end(id:number,point?:{x:number,y:number}){
  if(this.finger!==id)return false;
  if(this.turnPreview){
   if(point)this.move(id,point.x,point.y);
   if(this.turnPreview.dragged)point=undefined;
   this.turnPreview=null;
  }
  this.finger=-1;
  if(this.slider>=0){
   if(point&&this.slider===1)this.sound.preview();
   this.slider=-1;this.sound.save();this.draw();return true;
  }
  const key=this.down;
  if(!key)return false;
  if(point&&this.hit(point.x,point.y)===key){
   this.travel=1;
   // Keep navigation on screen for the rebound. Skills remain immediately usable.
   if(key==='fire'||key==='steel'||key==='music'||key==='effects')this.activate(key);
   else this.pending=true;
  }
  this.releaseDepth=this.travel;this.released=0;this.draw();return true;
 }
}
