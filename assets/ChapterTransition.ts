import {Sound} from './Sound';
import {handover,journeyTime} from './StoryBeats';
import {flight,flightTime,flightTrail} from './PaperFlight';
import {ChapterProps} from './ChapterProps';
import {EffectAsset,resources,Color,Graphics,Label,Layers,Mask,Node,Sprite,SpriteFrame,Texture2D,UIOpacity,UITransform} from 'cc';
import {chapters} from './Progression';

const ink=new Color(34,22,33),paper=new Color(255,250,222),gold=new Color(255,206,57);
const red=new Color(205,48,30),orange=new Color(255,128,29),sky=new Color(127,220,255);
const green=new Color(152,207,52),stripe=new Color(25,101,47),shadow=new Color(29,15,24,100);
const blue=new Color(17,92,161),dots=new Color(28,13,32,125);
const rain=new Color(211,247,255,145);
const accents=[ink,red,blue,stripe];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t)};
const tau=2*Math.PI;

function layer(parent:Node,name:string){
 const node=new Node(name);node.layer=Layers.Enum.UI_2D;node.parent=parent;
 node.addComponent(UITransform);return node;
}
function scenery(parent:Node,texture:Texture2D){
 const sprite=layer(parent,'Panorama').addComponent(Sprite);
 const frame=new SpriteFrame();frame.texture=texture;frame.packable=false;
 sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=frame;
 return sprite;
}

// Created only at a chapter boundary. Both panoramas share the venue textures already in memory.
export class ChapterTransition {
 private props:ChapterProps;
 private effect:EffectAsset;
 prepare(){
  return new Promise<void>((resolve,reject)=>resources.load('ChapterInk',EffectAsset,(err,asset)=>{
   if(err){reject(err);return}
   this.effect=asset;resolve();
  }));
 }
 private root:Node;
 private opacity:UIOpacity;
 private before:Sprite;
 private after:Sprite;
 private mask:Graphics;
 private art:Graphics;
 private hint:Label;
 private title:Label;
 private word:Label;
 private group=0;
 private age=0;
 private arrive:()=>void;
 constructor(private parent:Node,private sound:Sound){}
 get active(){return !!this.root}
 start(group:number,from:Texture2D,to:Texture2D,name:string,arrive:()=>void){
  this.props=new ChapterProps(this.parent,this.effect,group);
  this.group=group;this.age=0;this.arrive=arrive;
  const root=this.root=layer(this.parent,'Chapter journey');
  this.opacity=root.addComponent(UIOpacity);this.opacity.opacity=0;
  this.before=scenery(root,from);
  const window=layer(root,'Reveal');
  window.addComponent(Mask).type=Mask.Type.GRAPHICS_STENCIL;
  this.mask=window.getComponent(Graphics);
  this.after=scenery(window,to);
  this.art=layer(root,'Action').addComponent(Graphics);
  const word=this.word=layer(root,'Comic accent').addComponent(Label);
  word.fontSize=100;word.lineHeight=136;word.isItalic=word.isBold=word.enableOutline=true;
  word.outlineWidth=9;word.outlineColor=ink;word.color=gold;
  word.string=['','咻！','哗！','砰！'][group];word.node.active=false;
  const title=this.title=layer(root,'Destination').addComponent(Label);
  title.fontSize=56;title.lineHeight=78;title.isBold=true;title.isItalic=true;
  title.enableOutline=true;title.outlineColor=ink;title.outlineWidth=6;title.color=paper;
  const hint=this.hint=layer(root,'Skip journey').addComponent(Label);
  hint.string='点击跳过  »';hint.fontSize=30;hint.lineHeight=46;hint.isBold=true;
  hint.color=paper;hint.enableOutline=true;hint.outlineColor=ink;hint.outlineWidth=4;
  title.string=chapters[group].title+'   '+name;title.node.angle=3;
 }
 private handOver(){
  const arrive=this.arrive;this.arrive=null;
  arrive?.();
 }
 skip(){
  if(!this.active)return;
  this.handOver();this.destroy();
 }
 destroy(){
  if(!this.root)return;
  this.sound.stopStory();this.hint=null;
  this.props.destroy();this.props=null;
  this.root.destroy();this.root=null;
  this.before.spriteFrame.destroy();this.after.spriteFrame.destroy();
  this.before=this.after=null;this.art=this.mask=null;this.title=this.word=null;this.opacity=null;this.arrive=null;
 }
 update(dt:number,w:number,h:number){
  if(!this.active)return;
  const prev=this.age,t=this.age+=dt;
  if(t>=journeyTime){this.skip();return}
  this.sound.story(this.group,prev,t);
  this.hint.node.setPosition(w/2-147,64-h/2);
  this.opacity.opacity=Math.round(255*Math.min(smooth(t/.18),smooth((journeyTime-t)/.36)));
  for(const s of [this.before,this.after]){
   const tex=s.spriteFrame.texture,k=Math.max(w/tex.width,h/tex.height);
   s.node.getComponent(UITransform).setContentSize(tex.width*k,tex.height*k);
  }
  const g=this.art,m=this.mask;
  m.clear();g.clear();
  const half=w/2,top=h/2;
  const phase=clamp((t-1.08)/1.04);
  const reveal=this.group===2?phase:phase*.55+.45*smooth(phase);
  if(this.group===2){
   const radius=1+Math.hypot(half,top+94)*(1-(1-reveal)**2);
   m.circle(0,-90,radius);m.fill();
   if(reveal>0&&reveal<1){
    for(const d of [0,28,65]){
     g.circle(0,-90,Math.max(1,radius-d));this.line(d?sky:paper,d?5:13);
    }
   }
  }else{
   const dir=this.group===1?1:-1;
   const x=(half+top*.32+60)*(2*reveal-1);
   const edge=(a:number,b:number,c:Color,brush:Graphics)=>{
    const lean=top*.32;
    brush.moveTo(dir*(a-lean),-top);brush.lineTo(dir*(b-lean),-top);
    brush.lineTo(dir*(b+lean),top);brush.lineTo(dir*(a+lean),top);
    brush.close();brush.fillColor=c;brush.fill();
   };
   edge(-w-h,x,paper,m);
   edge(x-18,x+18,ink,g);edge(x-11,x+11,this.group===1?paper:gold,g);
   edge(x-48,x-40,this.group===1?red:stripe,g);
  }
  this.props.frame(h,this.opacity.opacity/255);
  this.strokes(t,half,top);
  if(this.group===1)this.plane(t,half,top);
  else if(this.group===2)this.soda(t,half,top);
  else this.bounce(t,half,top);
  if(t>=handover&&this.arrive)this.handOver();
  this.accent(t,half,top);
  const k=smooth((t-2.04)/.32),pop=clamp((t-2.23)/.32);
  const y=-top+166-(1-k)*310+24*Math.sin(pop*tau)*(1-pop);
  this.title.node.setPosition(0,y);this.title.node.active=k>0;
  if(k>0){
   for(const [pad,c] of [[19,ink],[11,paper],[5,ink],[0,accents[this.group]]] as const){
    const a=345+pad,b=54+pad;
    this.poly(c,[-a-22,y-b-18,a-20,y-b+18,a+22,y+b+18,-a+20,y+b-18]);
   }
   for(const side of [-1,1]){
    for(let i=0;i<4;i++)for(let j=0;j<5;j++){
     const x=side*(323-i*11)+(j-2)*4;
     this.oval(dots,x,y+x*.052+(j-2)*15,4-i*.8);
    }
    const x=side*(399+16*(1-pop)),v=y+side*16;
    this.poly(gold,[x,v+12,x+side*83,v+44,x+side*12,v-7,x+side*47,v-36,x-side*10,v-17],5);
    this.star(side*362,v+52,23+7*Math.sin(9*t),paper);
   }
  }
 }
 private line(c:Color,width:number){const g=this.art;g.strokeColor=c;g.lineWidth=width;g.stroke()}
 private poly(c:Color,p:number[],outline=0){
  const g=this.art;g.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
  g.close();g.fillColor=c;g.fill();if(outline)this.line(ink,outline);
 }
 private oval(c:Color,x:number,y:number,a:number,b=a){
  const g=this.art;g.fillColor=c;g.ellipse(x,y,a,b);g.fill();
 }
 private star(x:number,y:number,r:number,c:Color){
  this.poly(c,[x,y+r,x+r*.24,y+r*.2,x+r*.82,y,x+r*.23,y-r*.22,x,y-r,x-r*.23,y-r*.22,x-r*.82,y,x-r*.24,y+r*.2],3);
 }
 private strokes(t:number,w:number,h:number){
  const beat=[0,1.32,1.08,1.866][this.group];
  const pulse=1-smooth(Math.abs(t-beat)/.46);
  for(const side of [-1,1]){
   if(!pulse)continue;
   for(let i=0;i<12;i++){
    const a=side*w,b=h*(i/6-.92),k=pulse*(.16+.19*(i%3));
    this.poly(i%3?ink:paper,[a,b-9,a,b+9,a*(1-k),b*(1-k)]);
   }
  }
 }
 private accent(t:number,w:number,h:number){
  const u=(t-[0,1.16,1.06,1.81][this.group])/.63,node=this.word.node;
  node.active=u>0&&u<1;
  if(!node.active)return;
  const s=smooth(u/.19)*(1-smooth((u-.73)/.27))*(1+.19*Math.sin(11*u)*Math.exp(-3*u));
  const x=w*(this.group===1 ? .36 : .33),y=h*(this.group===1?-.24:.32)+32*u;
  const angle=.19+.09*(1-u);
  for(const [scale,c] of [[1.1,ink],[1.04,paper],[.96,this.group===2?blue:red]] as const){
   const pts:number[]=[];
   for(let i=0;i<24;i++){
    const a=i*tau/24,r=s*scale*(i%2?.68:1+.17*Math.sin(i*7));
    const dx=178*r*Math.cos(a),dy=119*r*Math.sin(a);
    pts.push(x+dx*Math.cos(angle)-dy*Math.sin(angle),y+dy*Math.cos(angle)+dx*Math.sin(angle));
   }
   this.poly(c,pts);
  }
  node.setScale(s,s,1);node.setPosition(x+16*s,y+3*s);node.angle=angle*360/tau;
  this.star(x+185*s,y+98*s,29*s,gold);this.star(x-175*s,y-77*s,21*s,paper);
 }
 private marks:ReturnType<typeof flightTrail>=[];
 private trailWidth=0;
 private trailHeight=0;
 private plane(t:number,w:number,h:number){
  if(this.trailWidth!==w||this.trailHeight!==h){
   this.marks=flightTrail(w,h);this.trailWidth=w;this.trailHeight=h;
  }
  const g=this.art;
  // Draw in from the tail and taper away without sliding the dashes along the curve.
  for(let i=0;i+1<this.marks.length;i+=2){
   const p=this.marks[i],q=this.marks[i+1],age=t-p.time;
   if(age<.055||age>1.06)continue;
   const k=smooth((age-.055)/.045)*(1-smooth((age-.48)/.58));
   if(k<.02)continue;
   for(const [c,d] of [[ink,8],[paper,4.5]] as const){
    g.moveTo(p.x,p.y);g.lineTo(p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k);this.line(c,d*k);
   }
  }
  if(t>flightTime)return;
  const p=flight(t,w,h);
  const size=42+108*smooth(t/1.1)-36*smooth((t-1.35)/1.04);
  const bank=9+35*Math.exp(-(((t-.93)/.34)**2))-23*Math.exp(-(((t-1.76)/.41)**2));
  this.props.pose('plane',p.x,p.y,size,size,bank,0,p.angle*360/tau);
  const streak=smooth((t-1.28)/.23)*(1-smooth((t-2.06)/.25));
  if(streak>0){
   const a=flight(t-.10,w,h),b=flight(t-.22,w,h);
   for(const side of [-1,1]){
    const x=a.x-side*43*Math.sin(a.angle),y=a.y+side*43*Math.cos(a.angle);
    this.poly(paper,[x,y,x+(b.x-x-side*57*Math.sin(b.angle))*streak,
     y+(b.y-y+side*57*Math.cos(b.angle))*streak,x,y+8*streak],2*streak);
   }
  }
 }
 private soda(t:number,w:number,h:number){
  const g=this.art,v=t-1.08;
  // Ease into the launch, retaining downward velocity at water contact.
  const phase=clamp((t-.12)/.96),u=phase*phase*(1.7-.7*phase);
  const r=(51+65*Math.sin(u*Math.PI))*(1-smooth(v/.19));
  this.props.pose('cap',w*.68*(1-u),-90+h*(.24*(1-u)+2.15*u*(1-u)),
   Math.max(.001,r),Math.max(.001,r),42*Math.cos(u*tau),28*Math.sin(u*tau),u*285);
  if(v<0){
   for(let i=0;i<9;i++){
    const f=(t*1.8+i*.17)%1,r=4+10*(1-f),x=w*.68*(1-u)+f*183+i*7;
    const y=-90+h*(.24*(1-u)+2.15*u*(1-u))+f*164;
    this.oval(paper,x,y,r);this.oval(orange,x,y,r*.68);
   }
   return;
  }
  if(v<.55){
   const k=1-v/.55;
   for(const side of [-1,1]){
    const x=side*(1-k)*263,y=-90;
    const crest=[x,y,x+side*52,y+156*k,x+side*66,y+62*k,x+side*192,y+218*k,x+side*127,y+38*k,x+side*247,y+73*k,x+side*145,y-9];
    this.poly(sky,crest,5);this.poly(paper,crest.map((n,i)=>i%2?y+(n-y)*.51:n));
   }
  }
  for(let i=0;i<26;i++){
   const f=v/(.52+.13*(i%5));
   if(f>=1)continue;
   const x=(i%2?1:-1)*(150+i*24)*f,y=-90+(920+i%4*280)*f*(1-f);
   const size=1-f;
   this.oval(ink,x,y,14*size,25*size);this.oval(sky,x,y,11*size,22*size);
   this.oval(paper,x-3*size,y+9*size,5*size,8*size);
  }
  for(let i=0;i<44;i++){
   const x=((i*.618)%1*2-1)*w,y=h*(1-2*((i*.371+v*1.3)%1));
   g.moveTo(x,y);g.lineTo(x-9,y-36);this.line(rain,3);
  }
 }
 private bounce(t:number,w:number,h:number){
  const u=clamp((t-.15)/2.2),base=-h*.18;
  // Slow on the stone slab and keep the fruit clear of the left edge on wide screens.
  const travel=(v:number)=>{
   const d=Math.max(0,v-.78);
   return w*(.81-1.57*v+3.56*d*d);
  };
  const x=travel(u);
  const f=u<.39?u/.39:u<.78?(u-.39)/.39:(u-.78)/.22;
  const arc=4*f*(1-f);
  const lift=arc*(u<.39?.86:u<.78?.63:.22*smooth((1-f)/.31))*h;
  const r=77+55*smooth(u/.49);
  const squash=.14*(1-smooth(Math.min(Math.abs(u-.39),Math.abs(u-.78))/.046));
  const rx=r*(1+squash),ry=r*(1-squash),y=base+lift+ry-r;
  const melon=u>=.78;
  const contact=1-clamp(lift/h);
  for(let i=0;i<4;i++)this.oval(new Color(34,13,32,18+32*contact),x,base-r,r*(1.28-.16*i),23-4*i);
  for(const hit of [.39,.78]){
   const a=(u-hit)/.15;
   if(a<0||a>=1)continue;
   const cx=travel(hit),cy=base-r;
   for(const side of [-1,1]){
    const sx=cx+side*(57+120*a);
    this.poly(gold,[sx,cy,sx+side*71,cy+130*(1-a),sx+side*60,cy+43*(1-a),sx+side*164,cy+74*(1-a),sx+side*86,cy-6],4);
    this.star(sx,cy+148+110*a,32*(1-a),paper);
   }
  }
  if(melon){
   // Roll to rest on the stone. Keep the stem and the distal pole on the same axis.
   const roll=-63+82*(1-(1-f)**2);
   this.props.pose('melon',x,y+7,rx,ry,16+6*Math.sin(smooth(f)*Math.PI),smooth(f)*28,roll);
  }else{
   this.props.pose('ball',x,y,rx,ry,24+12*Math.sin(8*u),-16+u*104,u*574);
  }
  if(t>1.45)for(let i=0;i<13;i++){
   const a=i*2.4+t*3,b=w*Math.sin(i*17)+65*Math.cos(a),c=h*(1-2*((i*.17+t*.4)%1));
   this.poly(i%2?green:gold,[b-24,c,b,c+6+14*Math.sin(a),b+24,c+12,b,c+6-11*Math.sin(a)],2);
  }
 }
}
