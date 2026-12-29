import {Color,Graphics,Label,Material,Node,Rect,Sprite,SpriteFrame,Texture2D,UITransform} from 'cc';
import {layer,polygon} from './Teacher';
import {Pose} from './Acting';
import {chapter,chapterIndex,seniorSlot} from './Progression';
import {Sound} from './Sound';

const ink=new Color(24,14,33),paper=new Color(255,250,226),gold=new Color(255,212,42);
const red=new Color(224,36,52),blue=new Color(16,98,217),mint=new Color(115,242,210);
const themes=[red,new Color(240,116,22),blue,new Color(18,133,95)];
const traits=['开局满怒 · 先声夺人','重铁弹 · 双倍质量','烈焰弹 · 爆破冲击','绝地反击 · 越战越勇'];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const k=clamp(x);return k*k*(3-2*k)};
function label(parent:Node,text:string,x:number,y:number,size:number,c:Color,outline=0){
 const l=layer(parent,text).addComponent(Label);
 l.string=text;l.fontSize=size;l.lineHeight=size+2*outline+18;l.color=c;l.isBold=true;l.isItalic=true;
 l.enableOutline=outline>0;l.outlineWidth=outline;l.outlineColor=ink;
 l.node.setPosition(x,y);return l.node;
}
function disk(g:Graphics,c:Color,x:number,y:number,r:number){
 g.fillColor=c;g.circle(x,y,r);g.fill();
}
function star(g:Graphics,c:Color,x:number,y:number,r:number){
 polygon(g,c,x,y+r,x+r*.21,y+r*.17,x+r*.79,y,x+r*.18,y-r*.24,x,y-r,x-r*.19,y-r*.17,x-r*.83,y,x-r*.22,y+r*.26);
}
function picture(parent:Node,size:number,mat?:Material){
 const s=layer(parent,'Ink cel').addComponent(Sprite);
 s.sizeMode=Sprite.SizeMode.CUSTOM;
 s.node.getComponent(UITransform).setContentSize(size,size);
 if(mat)s.customMaterial=mat;
 return s;
}
function headline(parent:Node,text:string,size:number){
 const n=layer(parent,'Headline');
 label(n,text,8,-12,size,ink,12);
 label(n,text,0,0,size,paper,11);
 label(n,text,0,0,size,gold,4);
 return n;
}
export function rageFire(g:Graphics,x:number,y:number,t:number,r:number){
 for(let i=-3;i<=3;i++){
  const k=Math.sin(i*4+t*17),a=x+r*i*.27,b=y+r*(.61-.036*i*i);
  const h=r*(.47+.18*k+.16*Math.cos(i*6+t*12)),w=r*.27;
  polygon(g,ink,a-w,b,a-w*.91,b+h*.53,a-w*.5,b+h*.38,a+w*k,b+h*1.13,a+w,b+h*.46,a+w,b);
  polygon(g,red,a-w*.84,b,a-w*.73,b+h*.37,a-w*.39,b+h*.21,a+w*k*.87,b+h*.94,a+w*.86,b);
  polygon(g,gold,a-w*.55,b,a+w*k*.65,b+h*.61,a+w*.58,b);
 }
}

// Both panels use the actual match portraits. Frame ownership stays local to the scene.
export class ComicScene {
 private root:Node;
 private art:Graphics;
 private actor:Sprite;
 private title:Node;
 private caption:Node;
 private hint:Node;
 private frames:SpriteFrame[]=[];
 private age=0;
 private group:number;
 private poses:SpriteFrame[]=[];
 private get boss(){return this.group>=0}
 constructor(parent:Node,mat:Material,private sound:Sound,slot:number,faces:Texture2D,
  venue?:Texture2D,feat?:{player:number,faces:Texture2D,words:string[],drops:number}){
  const root=this.root=layer(parent,'Comic cut');
  this.group=feat?-1:chapterIndex(slot);
  const cell=(sheet:Texture2D,id:number,pose:Pose)=>{
   const f=new SpriteFrame(),s=sheet.width/4,row=id>seniorSlot?(id-1)%seniorSlot:id;
   f.packable=false;f.texture=sheet;
   f.rect=new Rect(pose%4*s+1,(row*2+Math.floor(pose/4))*s+1,s-2,s-2);
   this.frames.push(f);return f;
  };
  if(venue){
   const f=new SpriteFrame();f.texture=venue;f.packable=false;this.frames.push(f);
   const bg=picture(root,1672);bg.spriteFrame=f;
   bg.node.getComponent(UITransform).setContentSize(1672,941);
  }
  this.art=layer(root,'Action lines').addComponent(Graphics);
  if(feat){
   const hit=layer(root,'Reaction');
   const left=picture(hit,426,mat),right=picture(hit,386,mat);
   left.spriteFrame=cell(feat.faces,feat.player,Pose.Cheer);
   right.spriteFrame=cell(faces,slot,Pose.Flinch);
   left.node.setPosition(-560,-12);right.node.setPosition(565,16);
   this.actor=left;
   this.title=headline(root,feat.words[0]+'！',138);
   const detail=[feat.drops?'单杆击落 '+feat.drops+' 颗':'桌沿极限停球',...feat.words.slice(1)].join('  ·  ');
   this.caption=label(root,detail,0,-133,Math.min(43,680/detail.length),paper,5);
   this.caption.angle=4;
  }else{
   const rival=chapter[slot-1];
   this.poses=[Pose.Idle,Pose.Windup,Pose.Flick,Pose.Sight].map(p=>cell(faces,slot,p));
   this.actor=picture(root,788,mat);
   this.title=layer(root,'Boss title');
   const panel=this.title.addComponent(Graphics);
   polygon(panel,ink,-470,282,396,264,337,195,387,137,-449,151,-379,206);
   polygon(panel,themes[this.group],-451,271,375,254,318,195,365,149,-430,162,-364,207);
   label(this.title,'第 '+slot+' 关   /   首领登场',-38,211,56,paper,4);
   const name=headline(this.title,rival.rival,rival.rival.length>5?116:140);
   name.setPosition(-34,39);
   polygon(panel,ink,-452,-100,372,-84,310,-176,-488,-181);
   label(this.title,traits[this.group],-62,-134,46,mint);
   this.caption=layer(root,'Taunt');
   const talk=this.caption.addComponent(Graphics);
   polygon(talk,ink,-441,70,390,51,358,-62,-329,-53,-505,1,-407,-10);
   polygon(talk,paper,-427,59,376,41,347,-50,-326,-42,-465,-5,-393,-22);
   label(this.caption,rival.line,-26,3,46,ink);
  }
  this.hint=label(root,'点击跳过  »',0,0,29,paper,4);
 }
 destroy(){
  this.root.destroy();this.frames.forEach(f=>f.destroy());this.sound.stopStory();
 }
 update(dt:number,width:number,height:number){
  const prev=this.age,t=this.age+=dt,duration=this.boss?3.14:1.14;
  if(t>=duration)return true;
  const scale=Math.min(width/1672,height/941),w=width/scale/2,h=height/scale/2;
  const enter=smooth(t/(this.boss ? .29 : .13)),exit=smooth((t-duration+.21)/.21);
  this.root.setScale(scale,scale,1);
  const kickAge=t-(this.boss ? .84 : .08);
  const jolt=kickAge<0?0:Math.sin(kickAge*82)*Math.exp(-kickAge*12)*17;
  this.root.setPosition(width*((1-enter)-exit)+jolt,jolt*.42);
  this.hint.setPosition(w-142,this.boss?57-h:-308);
  const g=this.art;g.clear();
  if(!this.boss){
   if(prev<.08&&t>=.08)this.sound.scene('smash',.53);
   const kick=Math.sin(Math.PI*clamp(t/.33));
   polygon(g,new Color(23,6,33,82),-w,-h,w,-h,w,h,-w,h);
   for(const [r,c] of [[248,ink],[236,paper],[223,ink]] as const)
    polygon(g,c,-w,-r-w*.055,w,-r+w*.055,w,r+w*.055,-w,r-w*.055);
   for(const side of [-1,1]){
    const a=side*w;
    polygon(g,side<0?blue:red,a,-214+a*.055,side*316,-191,side*453,210,a,214+a*.055);
    for(let j=0;j<17;j++){
     const y=j*25-201+a*.055;
     polygon(g,j%3?gold:paper,a,y,side*(370+j%4*56),y*.36,a,y+11);
    }
    star(g,gold,side*407,side*120,36+kick*25);
   }
   const burst:number[]=[];
   for(let i=0;i<36;i++){
    const a=i*Math.PI/18,k=i%2?.64:1;
    burst.push(Math.cos(a)*387*k,26+Math.sin(a)*167*k+Math.cos(a)*31);
   }
   polygon(g,red,...burst);
   for(const side of [-1,1])for(let i=0;i<6;i++)for(let j=0;j<3;j++)
    disk(g,paper,side*(326-i*15),side*(144+j*14-i*2),4.5-i*.65);
   const z=1+kick*.12;
   this.actor.node.parent.setScale(z,z,1);
   this.title.setScale(z*.93,z,1);this.title.angle=5+kick*3;this.title.setPosition(-6,26+kick*14);
   return false;
  }
  const group=this.group,accent=themes[group];
  if(prev<.19&&t>=.19)this.sound.scene(['paper-snap','cap-pop','dribble','palm'][group],.54);
  if(prev<.84&&t>=.84)this.sound.scene(['smash','steel','fire','melon-thud'][group],.64);
  const slam=Math.sin(Math.PI*clamp((t-.8)/.32));
  polygon(g,new Color(16,9,28,127),-w,-h,w,-h,w,h,-w,h);
  polygon(g,ink,-w,-h,-279,-h,203,h,-w,h);
  polygon(g,accent,-w,-h,-308,-h,158,h,-w,h);
  for(let i=0;i<26;i++){
   const y=(i/13-1)*h;
   polygon(g,i%4?ink:paper,-w,y,-116-i%4*61,y*.24,-w,y+26+slam*13);
  }
  // Chalk cuts, a brass shutter, storm lightning and a spreading palm fan.
  if(group===0){
   for(let i=0;i<13;i++){
    const x=(t*875+135*i)%1960-1000,y=427-69*i;
    polygon(g,i%2?paper:gold,x-311,y-72,x+92,y+19,x-128,y-48,x-102,y-31);
   }
   rageFire(g,-426,-50,t,337);
  }else if(group===1){
   for(let i=0;i<11;i++){
    const y=552-i*97+h*smooth((t-.27)/.68)*2;
    polygon(g,i%2?gold:ink,-w,y,w,y+22,w,y-66,-w,y-85);
   }
   for(let j=0;j<9;j++){
    const a=j*6.283/9+t*.87,x=-434+350*Math.cos(a),y=326*Math.sin(a);
    for(const [r,c] of [[57,ink],[49,gold],[39,ink],[31,accent]] as const)disk(g,c,x,y,r);
    star(g,paper,x,y,23);
   }
  }else if(group===2){
   for(let i=0;i<67;i++){
    const x=(i*349)%(2*w)-w,y=h-((i*173+t*1070)%(2*h));
    polygon(g,i%3?mint:paper,x,y,x+5,y,x-44,y-104);
   }
   for(const s of [-1,1]){
    const x=-391+s*(313+slam*58);
    polygon(g,slam>.5?paper:gold,x+98,h,x-82,23,x,58,x-115,-h,x+151,146,x+41,105);
   }
  }else{
   const span=1.58*smooth((t-.11)/.75);
   for(let i=0;i<24;i++){
    const a=span*(i/12-1),b=span*((i+1)/12-1);
    polygon(g,i%2?gold:paper,-438,-336,-438+745*Math.sin(a),-336+745*Math.cos(a),-438+745*Math.sin(b),-336+745*Math.cos(b));
   }
   for(let i=0;i<20;i++){
    const x=w-(t*512+i*437)%(2*w),y=427*Math.sin(i*41+t*2);
    polygon(g,i%2?mint:accent,x-48,y-16,x+9,y+19,x+53,y+12,x+13,y-12);
   }
  }
  const actor=this.actor.node;
  const pose=t<.51?0:t<.84?1:t<1.34?2:[3,0,3,0][group];
  this.actor.spriteFrame=this.poses[pose];
  const u=smooth((t-.15)/.52);
  const zoom=[1.38-.38*u,.66+.34*u,1+.18*slam,.84+.16*u][group]+.09*slam;
  actor.setScale(zoom,zoom,1);
  actor.setPosition(-427-[521,0,0,330][group]*(1-u),-149-[0,581,-642,122][group]*(1-u)+12*Math.sin(4*t));
  actor.angle=[-8,14,8,-14][group]*(1-u)+4*slam;
  const stamp=smooth((t-.56)/.29);
  this.title.setPosition(412+(w+540)*(1-stamp),52+9*slam);
  this.title.angle=4+slam*2;
  this.caption.setPosition(399,-265-(h+293)*(1-smooth((t-1.22)/.29)));
  this.caption.angle=-3;
  return false;
 }
}
