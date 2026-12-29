import {Color,Graphics,Label,Layers,Material,Node,Rect,Sprite,SpriteFrame,Texture2D,UITransform} from 'cc';
import {Pose} from './Acting';
import {chapter,chapterIndex,seniorSlot} from './Progression';
import {ease,endingDuration,photoRows,photoTime,shutter} from './SummerPhoto';
import {Sound} from './Sound';

const ink=new Color(32,19,35),paper=new Color(255,249,218),gold=new Color(255,209,46);
const red=new Color(223,44,56),blue=new Color(32,125,199),line=new Color(161,203,201);
const colors=[red,blue,gold,new Color(88,193,124),paper];
function layer(parent:Node,name:string){
 const n=new Node(name);n.layer=Layers.Enum.UI_2D;n.parent=parent;n.addComponent(UITransform);return n;
}
function caption(parent:Node,value:string,size:number,color:Color,edge:number){
 const label=layer(parent,value).addComponent(Label);
 label.string=value;label.fontSize=size;label.lineHeight=size+24;label.isBold=true;
 label.color=color;label.enableOutline=edge>0;label.outlineWidth=edge;label.outlineColor=ink;
 return label.node;
}
function rect(g:Graphics,c:Color,x:number,y:number,w:number,h:number,r=0){
 g.fillColor=c;
 if(r)g.roundRect(x-w/2,y-h/2,w,h,r);else g.rect(x-w/2,y-h/2,w,h);
 g.fill();
}
function sprite(parent:Node,name:string,w:number,h:number){
 const s=layer(parent,name).addComponent(Sprite);s.sizeMode=Sprite.SizeMode.CUSTOM;
 s.node.getComponent(UITransform).setContentSize(w,h);return s;
}

// A continuous pull-back from the courtyard close-up to the class photo. The snapshot
// uses the same poses and textures as the match, including on a resumed run.
export class SummerEnding {
 private root:Node;
 private card:Node;
 private fx:Graphics;
 private dialogue:Node;
 private heading:Node;
 private inscription:Node;
 private skip:Node;
 private frames:SpriteFrame[]=[];
 private cast:{sprite:Sprite,id:number,row:number,col:number,count:number,idle:SpriteFrame,cheer:SpriteFrame}[]=[];
 private age=0;
 constructor(parent:Node,material:Material,yard:Texture2D,sheets:ReadonlyMap<number,Texture2D>,player:number,private sound:Sound){
  const root=this.root=layer(parent,'Summer finale');
  const page=layer(root,'Notebook').addComponent(Graphics);
  rect(page,paper,0,0,6000,4000);
  for(let i=-22;i<=22;i++)rect(page,line,0,i*49,6000,2);
  rect(page,red,-742,0,3,4000);
  const card=this.card=layer(root,'Last day of summer');
  const mat=layer(card,'Print').addComponent(Graphics);
  rect(mat,new Color(41,23,32,90),18,-62,1490,854);
  rect(mat,ink,0,-45,1490,854);rect(mat,paper,0,-45,1476,840);
  const bg=sprite(card,'Grandma’s yard',1440,708);
  const panorama=new SpriteFrame();panorama.texture=yard;panorama.packable=false;
  const w=Math.min(yard.width,yard.height*1440/708),h=w*708/1440;
  panorama.rect=new Rect((yard.width-w)/2,(yard.height-h)/2,w,h);
  bg.spriteFrame=panorama;this.frames.push(panorama);
  const shade=layer(card,'Late afternoon').addComponent(Graphics);
  rect(shade,new Color(55,18,15,65),0,0,1440,708);
  const rows=photoRows(player,id=>sheets.has(id?chapterIndex(id):0));
  rows.forEach((row,i)=>row.forEach((id,j)=>{
   const group=id?chapterIndex(id):0,sheet=sheets.get(group);
   const local=group?(id-1)%seniorSlot:id;
   const frame=(pose:Pose)=>{
    const f=new SpriteFrame(),s=sheet.width/4;
    f.texture=sheet;f.packable=false;
    f.rect=new Rect(pose%4*s+1,(local*2+Math.floor(pose/4))*s+1,s-2,s-2);
    this.frames.push(f);return f;
   };
   const pic=sprite(card,'Friend '+id,224,224);pic.customMaterial=material;
   this.cast.push({sprite:pic,id,row:i,col:j,count:row.length,idle:frame(Pose.Idle),cheer:frame(Pose.Cheer)});
  }));
  const strip=layer(card,'Photo border').addComponent(Graphics);
  rect(strip,paper,0,-408,1474,110);
  rect(strip,red,535,-408,290,69,10);
  caption(card,'明天，老地方见！',57,ink,0).setPosition(-42,-406);
  caption(card,'盛夏 · 留念',40,paper,0).setPosition(535,-408);
  this.fx=layer(root,'Confetti').addComponent(Graphics);
  this.dialogue=caption(root,'以后你就是孩子王了！',48,ink,0);
  this.heading=caption(root,'全村最强！',88,gold,8);this.heading.angle=4;
  this.inscription=caption(root,'放学别走！',84,gold,8);this.inscription.angle=4;
  this.skip=caption(root,'跳过  »',31,paper,2);
  sound.pauseEffects();sound.toss();
 }
 destroy(){
  this.root.destroy();
  for(const frame of this.frames)frame.destroy();
 }
 update(dt:number,width:number,height:number){
  const prev=this.age,t=this.age+=dt;
  if(t>=endingDuration)return true;
  if(prev<.48&&t>=.48)this.sound.bounce(0);
  if(prev<2.12&&t>=2.12)this.sound.sweep();
  if(prev<3.85&&t>=3.85)this.sound.countIn(2);
  if(prev<shutter&&t>=shutter)this.sound.preview();
  const {pull,print,flash,fade}=photoTime(t);
  const k=Math.min(width/1672,height/941),w=width/k,h=height/k;
  this.root.setScale(k,k,1);
  const g=this.fx;g.clear();
  const a=1.42-.27*pull-.27*print;
  this.card.setScale(a,a,1);this.card.setPosition(0,-32+55*print);
  this.card.angle=print*(-3+1.2*Math.sin(7*(t-shutter))*Math.exp(-3*(t-shutter)));
  const now=Math.min(t,shutter);
  for(const p of this.cast){
   const lead=p.id===chapter.length||p.row===2&&Math.abs(p.col-(p.count-1)/2)<1;
   const delay=.045*Math.abs(p.col-(p.count-1)/2)+.12*p.row;
   const rise=lead?1:ease((now-2.32-delay)/.67);
   const n=p.sprite.node;n.active=rise>0;
   if(!n.active)continue;
   const jump=Math.sin(Math.PI*ease((now-3.76-delay)/.57));
   const x=(p.col-(p.count-1)/2)*(p.row===2?175:185);
   const y=147-p.row*179;
   const start=lead?(p.id===chapter.length?211:-211):x;
   const zoom=(lead?1+1.02*(1-pull):1)*rise;
   n.setScale(zoom,zoom,1);
   n.setPosition(start+(x-start)*pull,(lead?-119*(1-pull)+y*pull:y-95*(1-rise))+jump*32+4*Math.sin(5*now+p.id));
   n.angle=(lead?(p.id===chapter.length?5:-5)*(1-pull):0)+jump*(p.col%2?5:-5);
   p.sprite.spriteFrame=(lead&&p.id!==chapter.length)||now>3.75+delay?p.cheer:p.idle;
  }
  // Tapered white streaks pull back with the opening exclamation.
  const burst=ease(t/.28)*(1-ease((t-.48)/1.44));
  if(burst>0){
   g.fillColor=new Color(255,246,195,185);
   for(let i=0;i<58;i++){
    const r=i*Math.PI/29,dx=Math.cos(r),dy=Math.sin(r);
    const d=Math.min(w/2/Math.abs(dx),h/2/Math.abs(dy))+8;
    const b=(3+i%6)*burst,tip=d-(56+i%7*19)*burst;
    g.moveTo(dx*d-dy*b,dy*d+dx*b);g.lineTo(dx*tip,dy*tip);
    g.lineTo(dx*d+dy*b,dy*d-dx*b);g.close();
   }
   g.fill();
  }
  const talk=ease((t-.35)/.28)*(1-ease((t-2.05)/.27));
  this.dialogue.active=talk>0;
  if(talk){
   const x=210,y=253;
   rect(g,ink,x,y,586*talk,108*talk,45*talk);rect(g,paper,x,y,570*talk,92*talk,38*talk);
   g.moveTo(x+47*talk,y-36*talk);g.lineTo(x+91*talk,y-82*talk);g.lineTo(x+111*talk,y-36*talk);g.close();g.fill();
   this.dialogue.setScale(talk,talk,1);this.dialogue.setPosition(x,y);
  }
  const punch=ease(t/.4)*(1-ease((t-1.98)/.36));
  this.heading.setPosition(-325,253);this.heading.setScale(punch,punch,1);
  this.inscription.active=print>0;
  this.inscription.setPosition(-375,379+180*(1-print));
  if(t>3.65){
   for(let i=0;i<82;i++){
    const age=t-3.65-(i%19)*.055;if(age<0)continue;
    const x=(i%2?1:-1)*(w*.51-age*(57+i%13*17))+33*Math.sin(age*4+i);
    const y=-195+(400+i%17*43)*age-263*age*age;
    const r=6+i%5;
    if(y<-h/2||Math.abs(x)<610&&y<275)continue;
    rect(g,colors[i%5],x,y,3+r*Math.abs(Math.cos(i+age*8)),r*1.8);
   }
  }
  rect(g,ink,w/2-127,-h/2+61,151,62,30);
  this.skip.setPosition(w/2-127,-h/2+61);
  if(fade||flash)rect(g,flash?new Color(255,254,235,Math.round(255*flash)):new Color(28,15,32,Math.round(255*fade)),0,0,w,h);
  return false;
 }
}
