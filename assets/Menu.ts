import {coverPop,letterStart,entranceDuration} from './Acting';
import {utilityX,utilityTile,skillY} from './ComicControls';
import {Node,Label,Color,Graphics,UITransform,Layers} from 'cc';
import {Sound} from './Sound';

const ink=new Color(16,12,25),cream=new Color(255,251,220),gold=new Color(255,211,54);
const cyan=new Color(91,226,255),blue=new Color(18,104,239),ruby=new Color(232,31,62);
const center=836,mid=470.5;
const near=(a:number,b:number,r:number)=>Math.abs(a-b)<=r;

// Below the red portrait and the WeChat capsule, in the same design space as touch events.
const cancelX=1546,cancelY=226;
type DragState='idle'|'aim'|'cancel';
export type GameButton='reset'|'again'|'fire'|'steel';
type Button=GameButton|'start'|'settings'|'gear'|'done'|'home'|'music'|'effects';
export class Menu {
 home=true;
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
 private count=0;
 private finger=-1;
 private slider=-1;
 private down:Button=null;
 private inside=false;
 private travel=0;
 private released=-1;
 private releaseDepth=0;
 private pending=false;
 private originX=0;private originY=0;private scale=1;private offset=0;
 private width=1672;private height=941;
 constructor(parent:Node,private sound:Sound,private change:(home:boolean)=>void,private gameHit:(x:number,y:number)=>GameButton,private gameClick:(key:GameButton)=>void){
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
 private text(str:string,x:number,y:number,size:number,c=cream,edge=0,angle=0,outline=ink,italic=false){
  let l=this.words[this.count++];
  if(!l){
   const n=new Node('Lettering');n.parent=this.canvas.node;n.layer=Layers.Enum.UI_2D;
   n.addComponent(UITransform);l=n.addComponent(Label);l.isBold=true;this.words.push(l);
  }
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
  if(this.settings)this.panel();
  else if(this.home)this.cover();
  else{
   if(this.drag!=='idle')this.cancelTarget();
   utilityX.forEach((x,i)=>{
    const key=i?'gear':'reset';
    this.transform(key,x,skillY,()=>{
     utilityTile(this.canvas,x-center,mid-this.ty(skillY),!i,this.scale,this.depth(key)>.1);
     this.text(i?'设置':'重开',x-5,skillY+40,29,cream,2,3,ink,true);
    });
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
  for(let layer=0;layer<3;layer++)['疯','狂','弹','珠'].forEach((ch,i)=>{
   const age=t-letterStart(i),k=coverPop(age);
   const x=535+193*i+(i>=2?28:0),y=235-i*13;
   this.originX=x;this.originY=y;this.scale=k;
   this.offset=45*Math.max(0,1-age/.12);
   this.text(ch,x+(layer?0:8),y+(layer?0:16),i===1||i===2?186:169,
    layer===0?ink:i<2?cream:gold,[16,11,2][layer],[10,3,9,2][i]+(i%2?-1:1)*16*(1-k),layer===2?cream:ink,true);
   this.scale=1;this.offset=0;
   if(layer===0&&age>0&&age<.24){
    const u=age/.24;
    for(const dir of [-1,1]){
     const a=x+dir*(81+49*u),b=y-86-50*u;
     this.star(a,b,32*(1-u),ink);this.star(a,b,24*(1-u),gold);
    }
   }
  });
  for(const [x,y] of [[411,131],[1284,233],[503,336],[1170,57],[560,485],[1098,580]]){
   const k=coverPop(t-(x<center?.4:.8));
   if(k>0){this.star(x,y,30*k,ink);this.star(x,y,21*k,gold)}
  }
  this.originX=center;this.originY=391;this.scale=coverPop(t-.35);
  if(this.scale>0){
   this.poly([649,394,835,369,1030,386,835,428],ink);
   this.poly([661,394,820,383,799,410],cyan);
   this.poly([1016,387,849,412,862,381],ruby);
  }
  this.text('VS',center,391,65,cream,8,6,ink,true);
  this.scale=1;
  this.transform('start',center,545,()=>{
   this.button(center,545,450,125,gold);
   this.poly([661,526,691,552,658,583,684,581,717,550,687,524],ink);
   this.text('开始对战',864,541,64,ink,1,4,ink,true);
  });
  this.transform('settings',center,719,()=>{
   this.button(center,719,336,92,blue);
   this.gear(724,725,27,ink);this.dot(724,725,10,cyan);
   this.text('声音设置',867,715,45,cream,4,4,ink,true);
  });
 }
 private panel(){
  const mute=new Color(136,138,157);
  this.box(center,mid,this.width+4,this.height+4,1,new Color(12,8,24,182));
  const panel=[294,206,1390,141,1351,380,1405,352,1336,766,274,801,321,548,268,565];
  for(const [k,c] of [[1.05,ink],[1.03,blue],[1.012,cream],[1,ink]] as [number,Color][])
   this.poly(panel.map((v,i)=>{const o=i%2?mid:center;return o+(v-o)*k}),c);
  this.poly([561,158,1107,123,1050,232,1082,226,1038,268,539,292,592,232,539,240],cream);
  this.poly([574,167,1090,135,1028,238,1062,234,1031,258,561,281,611,221,557,228],ruby);
  this.text('声音设置',center,205,69,cream,6,4,ink,true);
  this.star(636,230,25,gold);this.star(1021,181,23,gold);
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
   if(near(x,center,187)&&near(y,719,63))return 'settings';
   return null;
  }
  if(near(y,skillY,80)){
   if(near(x,utilityX[0],77))return 'reset';
   if(near(x,utilityX[1],77))return 'gear';
  }
  return this.gameHit(x,y);
 }
 private activate(key:Button){
  switch(key){
   case 'start':this.setHome(false);break;
   case 'home':this.setHome(true);break;
   case 'done':this.open(false);break;
   case 'settings':case 'gear':this.open(true);break;
   case 'music':case 'effects':{
    const i=key==='music'?0:1;
    this.sound.enabled[i]=!this.sound.enabled[i];
    this.sound.adjust();this.sound.save();if(i)this.sound.preview();break;
   }
   default:this.gameClick(key);
  }
 }
 private finish(){
  const key=this.down,click=this.pending;
  this.down=null;this.travel=0;this.released=-1;this.pending=false;
  if(click)this.activate(key);
  this.draw();
 }
 update(dt:number){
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
  if(!key)return this.home||this.settings;
  this.down=key;this.inside=true;this.finger=id;this.travel=.52;this.draw();
  return true;
 }
 move(id:number,x:number,y:number){
  if(this.finger!==id)return false;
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
