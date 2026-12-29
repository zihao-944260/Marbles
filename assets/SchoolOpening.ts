import {Color,Graphics,Label,Layers,Material,Node,Rect,Sprite,SpriteFrame,Texture2D,UITransform} from 'cc';
import {Pose} from './Acting';
import {Sound} from './Sound';
import {openingTime} from './StoryBeats';

const ink=new Color(31,21,36),cream=new Color(255,249,212),gold=new Color(255,209,41);
const red=new Color(218,41,48),blue=new Color(26,84,140),white=new Color(255,255,246);
const shadow=new Color(36,12,21,125),green=new Color(59,146,66);
function ease(t:number){
 const u=Math.max(0,Math.min(t,1));return u*u*(3-2*u);
}
function node(parent:Node,name:string){
 const n=new Node(name);n.parent=parent;n.layer=Layers.Enum.UI_2D;n.addComponent(UITransform);return n;
}
function words(parent:Node,text:string,x:number,y:number,size:number,color:Color,edge=0){
 const l=node(parent,text).addComponent(Label);
 l.fontSize=size;l.lineHeight=size+edge*2+12;l.string=text;l.isBold=true;l.color=color;
 l.enableOutline=edge>0;l.outlineColor=ink;l.outlineWidth=edge;l.node.setPosition(x,y);return l.node;
}
function box(g:Graphics,c:Color,x:number,y:number,w:number,h:number,r=0){
 g.fillColor=c;
 if(r)g.roundRect(x-w/2,y-h/2,w,h,r);else g.rect(x-w/2,y-h/2,w,h);
 g.fill();
}
function poly(g:Graphics,c:Color,p:number[]){
 g.fillColor=c;g.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
 g.close();g.fill();
}
function disk(g:Graphics,c:Color,x:number,y:number,r:number){
 g.fillColor=c;g.circle(x,y,r);g.fill();
}
function picture(parent:Node,frame:SpriteFrame,w:number,h:number){
 const s=node(parent,'Panel').addComponent(Sprite);s.sizeMode=Sprite.SizeMode.CUSTOM;s.spriteFrame=frame;
 s.node.getComponent(UITransform).setContentSize(w,h);return s;
}

// The pencil, soda, ball and melon are doodles on the same torn notebook page.
function stop(parent:Node,i:number){
 const n=node(parent,'Stop '+i),g=n.addComponent(Graphics);
 disk(g,ink,0,0,67);disk(g,white,0,0,61);disk(g,[gold,new Color(140,219,240),blue,new Color(211,232,142)][i],0,0,53);
 if(i===0){
  poly(g,ink,[-42,-41,-33,-9,19,44,44,20,-10,-33]);
  poly(g,red,[-27,-10,19,36,36,20,-10,-26]);
  poly(g,cream,[-31,-28,-28,-15,-15,-28]);
  poly(g,white,[-21,-8,15,28,19,24,-17,-12]);
 }else if(i===1){
  box(g,ink,0,-9,48,72,13);box(g,ink,0,30,27,32);box(g,ink,0,43,34,10,4);
  box(g,new Color(255,137,28),0,-10,37,60,10);box(g,cream,0,0,37,22);
  disk(g,red,0,0,8);box(g,white,-10,-25,4,16,2);
 }else if(i===2){
  disk(g,ink,0,0,46);disk(g,new Color(255,133,44),0,0,41);
  g.strokeColor=ink;g.lineWidth=5;
  g.moveTo(-40,0);g.lineTo(40,0);g.moveTo(0,-40);g.lineTo(0,40);
  for(const side of [-1,1]){g.moveTo(side*26,31);g.quadraticCurveTo(side*8,0,side*26,-31)}
  g.stroke();
 }else{
  for(const [r,c] of [[46,ink],[41,green],[35,cream],[31,red]] as const){
   g.fillColor=c;g.arc(0,8,r,Math.PI,Math.PI*2,true);g.close();g.fill();
  }
  for(const x of [-16,0,16])disk(g,ink,x,x?0:-10,3.5);
 }
 words(n,['教室','小卖部','操场','奶奶家院子'][i],0,-96,33,blue);
 return n;
}
export class SchoolOpening {
 private root:Node;
 private room:Node;
 private tag:Node;
 private bell:Node;
 private boy:Sprite;
 private poses:SpriteFrame[]=[];
 private bubble:Node;
 private letter:Node;
 private stops:Node[]=[];
 private stamp:Node;
 private curtain:Graphics;
 private hint:Node;
 private age=0;
 constructor(parent:Node,room:SpriteFrame,faces:Texture2D,material:Material,private sound:Sound){
  const root=this.root=node(parent,'Last school bell');
  this.room=picture(root,room,room.rect.width,room.rect.height).node;
  const shade=node(root,'Afternoon').addComponent(Graphics);
  box(shade,new Color(87,21,10,45),0,0,6000,4000);
  this.tag=node(root,'Last class');
  const tag=this.tag.addComponent(Graphics);
  poly(tag,ink,[-782,396,-155,396,-197,300,-801,300]);
  poly(tag,gold,[-775,389,-168,389,-202,311,-792,311]);
  words(this.tag,'暑假前的最后一节课',-481,351,46,ink);
  this.bell=words(root,'叮——铃铃！',84,105,116,gold,10);this.bell.angle=10;
  for(const pose of [Pose.Flick,Pose.Sight]){
   const s=faces.width/4,f=new SpriteFrame();f.texture=faces;f.packable=false;
   f.rect=new Rect(pose*s+1,2*s+1,s-2,s-2);this.poses.push(f);
  }
  this.boy=picture(root,this.poses[0],774,774);this.boy.customMaterial=material;
  const bubble=this.bubble=node(root,'Challenge');
  const g=bubble.addComponent(Graphics);
  for(const [c,r] of [[ink,12],[white,0]] as const){
   box(g,c,0,0,745+r*2,296+r*2,83);
   poly(g,c,[-310,-42+r,-473-r,-165-r,-247,-124-r]);
  }
  words(bubble,'放学别走！',0,50,85,red,4);
  words(bubble,'孩子王的战书，敢接吗？',0,-60,48,ink);
  bubble.angle=4;
  const letter=this.letter=node(root,'Challenge letter');
  const page=letter.addComponent(Graphics);
  box(page,shadow,21,-26,1260,736,12);box(page,ink,0,0,1250,730,10);box(page,cream,0,0,1232,712,5);
  for(let i=-6;i<=6;i++)box(page,new Color(180,205,196),0,i*53,1230,2);
  box(page,new Color(241,142,123),-537,0,3,710);
  for(let i=-5;i<=5;i++)disk(page,ink,-578,60*i,12);
  poly(page,red,[-371,309,404,309,358,257,397,202,-385,202,-353,252]);
  words(letter,'盛夏弹珠挑战书',12,258,68,cream,4);
  words(letter,'有本事一路赢到院子里，跟我决胜负！',22,135,46,ink);
  for(let j=0;j<28;j++)box(page,blue,-385+j*30,-4,15,5);
  for(let i=0;i<4;i++){
   const pin=stop(letter,i);pin.setPosition(-385+i*270,-4);pin.angle=[-7,4,-5,6][i];this.stops.push(pin);
  }
  words(letter,'—— 孩子王',334,-247,48,ink).angle=4;
  const stamp=this.stamp=node(letter,'Accepted'),seal=stamp.addComponent(Graphics);
  box(seal,red,0,0,295,132,12);box(seal,cream,0,0,277,114,7);
  box(seal,red,0,0,265,102,4);words(stamp,'应 战 ！',8,0,69,cream);
  stamp.angle=11;
  this.hint=words(root,'点击跳过  »',0,0,30,cream,4);
  this.curtain=node(root,'Fade').addComponent(Graphics);
 }
 update(dt:number,width:number,height:number){
  const from=this.age,t=this.age+=dt;
  if(t>=openingTime)return true;
  this.sound.story(0,from,t);
  const k=Math.min(width/1672,height/941),w=width/k,h=height/k;
  this.root.setScale(k,k,1);
  const size=this.room.getComponent(UITransform).contentSize;
  const z=Math.max(w/size.width,h/size.height)*(1.03+.1*ease(t/3.8));
  this.room.setScale(z,z,1);
  this.hint.setPosition(w/2-147,64-h/2);
  const ring=ease(t/.29)*(1-ease((t-1.03)/.32))*(1+.047*Math.sin(24*t));
  this.bell.setScale(ring,ring,1);
  const lean=ease((t-1.22)/.44),out=ease((t-3.85)/.41);
  this.boy.node.setPosition(-420-(1-lean+out)*(w*.5+60),-176+10*Math.sin(t*5));
  this.boy.node.angle=-9*(1-lean)+2*Math.sin(t*4);
  this.boy.spriteFrame=this.poses[t<2.34?0:1];
  const speech=ease((t-1.5)/.24)*(1-out);
  this.bubble.setPosition(335,103);this.bubble.setScale(speech,speech,1);
  this.tag.setPosition(0,(h/2+110)*ease((t-3.62)/.36));
  const show=ease((t-3.69)/.59),hit=ease((t-5.86)/.21);
  this.letter.active=show>0;
  this.letter.setPosition(0,(show-1)*(h/2+560)-14*Math.sin(hit*Math.PI));
  this.letter.angle=2+17*(1-show);
  for(let i=0;i<4;i++){
   const a=ease((t-4.26-.265*i)/.29),s=a+.24*Math.sin(Math.PI*a);
   this.stops[i].setScale(s,s,1);
  }
  this.stamp.active=t>5.86;
  this.stamp.setPosition(-290,-237+(1-hit)*900);
  const scale=1+(1-hit)*1.65+.1*Math.sin(Math.PI*ease((t-6.07)/.24));
  this.stamp.setScale(scale,scale,1);
  const fade=1-ease(t/.28)+ease((t-openingTime+.38)/.38);
  this.curtain.clear();
  if(fade>0)box(this.curtain,new Color(24,16,29,Math.round(fade*255)),0,0,w,h);
  return false;
 }
 destroy(){
  this.sound.stopStory();this.root.destroy();
  for(const f of this.poses)f.destroy();
 }
}
