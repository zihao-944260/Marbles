import {Incident,titles} from './Incidents';
import {Node,Color,Graphics,Label,UITransform,Layers,Sprite,SpriteFrame,Texture2D,view,Rect} from 'cc';

const black=new Color(10,8,13),paper=new Color(255,249,224),red=new Color(247,12,29);
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
export function layer(parent:Node,name:string){
 const n=new Node(name);n.layer=Layers.Enum.UI_2D;n.parent=parent;n.addComponent(UITransform);return n;
}
export function polygon(g:Graphics,c:Color,...p:number[]){
 g.fillColor=c;g.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
 g.close();g.fill();
}
export function paintField(bg:Graphics,base:Color,focus=420){
  bg.clear();
  polygon(bg,base,-1200,-600,1200,-600,1200,600,-1200,600);
  const dark=new Color(base.r*.72,base.g*.72,base.b*.72);
  for(let i=0;i<42;i++){
   const a=i*2*Math.PI/42,x=Math.cos(a),y=Math.sin(a),r=180+i%5*65;
   polygon(bg,i%3?dark:black,focus+x*r,y*r,focus+x*1950,y*1950,focus+x*1950-y*112,y*1950+x*112);
  }
  for(const sign of [-1,1]){
   polygon(bg,black,-1200,sign*555,1200,sign*265,1200,sign*600,-1200,sign*600);
   polygon(bg,paper,-1200,sign*520,740,sign*303,1200,sign*215,1200,sign*247);
   for(let i=0;i<32;i++)for(let j=0;j<9;j++){
    bg.circle(sign*(1170-i*20),sign*(490-j*20+i*3),8-j*.82);
   }
   bg.fillColor=dark;bg.fill();
  }
}
// Each character is drawn on a 100 x 100 grid, then projected onto the pennant.
const headline=[
 // 老
 [[8,10,68,10,60,24,8,24],[31,0,49,0,49,38,31,38],
  [1,31,99,31,99,46,1,46],[79,2,98,2,71,36,38,63,2,80,2,61,29,49,55,29],
  [24,58,42,51,42,84,79,84,79,75,97,70,97,91,88,100,34,100,24,91],
  [39,65,85,48,94,60,41,79]],
 // 师
 [[1,13,13,13,13,68,1,68],[18,1,33,1,33,71,20,99,1,99,18,66],
  [37,3,100,3,100,18,37,18],[60,15,76,15,76,100,60,100],
  [37,27,92,27,99,34,99,82,92,89,79,89,79,75,85,75,85,42,51,42,51,89,37,89]],
 // 来
 [[5,10,95,10,95,24,5,24],[41,0,59,0,59,100,41,100],
  [1,46,99,46,99,61,1,61],[8,28,25,28,35,44,17,44],[75,28,93,28,82,44,65,44],
  [34,59,54,59,24,91,1,100,1,82,15,77],[46,59,66,59,85,77,99,82,99,100,76,91]],
 // 了
 [[2,2,98,2,98,20,61,53,61,91,52,100,16,100,10,82,40,82,40,40,66,20,2,20]]
];
function drawTitle(parent:Node){
 return headline.map((strokes,i)=>{
  const left=[-580,-378,-200,-49][i],width=[187,164,139,108][i];
  const n=layer(parent,'老师来了'[i]),g=n.addComponent(Graphics);
  const center=left+width/2;
  n.setPosition(center,10+.045*center);
  for(const stroke of strokes){
   const pts:number[]=[];
   for(let j=0;j<stroke.length;j+=2){
    const x=left+width*stroke[j]/100;
    pts.push(x-center,.045*(x-center)+(1-stroke[j+1]/50)*.255*(202-x));
   }
   polygon(g,black,...pts);
  }
  return n;
 });
}
export class Teacher {
 private stage:Node;
 private field:Node;
 private burst:Node;
 private banner:Node;
 private actor:Node;
 private shine:Node;
 private letters:Node[]=[];
 private time=0;
 incident=Incident.Teacher;
 private original:Node[];
 private cards:SpriteFrame[]=[];
 private words:Label[]=[];
 private portrait:Sprite;
 private originalFrame:SpriteFrame;
 private tag:Label;
 private paintField:(c:Color)=>void;
 constructor(parent:Node,texture:Texture2D,sheet:Texture2D){
  this.stage=layer(parent,'Classroom alert');
  this.field=layer(this.stage,'Speed lines');
  const bg=this.field.addComponent(Graphics);
  this.paintField=base=>paintField(bg,base);
  this.burst=layer(this.stage,'Impact stars');
  const stars=this.burst.addComponent(Graphics);
  for(const [x,y,r] of [[0,0,580],[-1100,334,114],[-878,-345,85],[410,260,98]]){
   for(const [k,color] of [[1,black],[.96,paper],[.89,black],[.72,red],[.65,black]] as [number,Color][]){
    const pts:number[]=[];
    for(let i=0;i<10;i++){
     const a=1.27+i*Math.PI/5,d=r*k*(i%2?.48:1);
     pts.push(x+d*Math.cos(a),y+d*Math.sin(a));
    }
    polygon(stars,color,...pts);
   }
  }
  this.banner=layer(this.stage,'Shout');
  const g=this.banner.addComponent(Graphics);
  polygon(g,black,-1650,519,245,20,-1650,-657);
  polygon(g,paper,-1650,492,202,19,-1650,-620);
  polygon(g,black,-1650,464,-604,208,-604,-240,-1650,-590);
  for(const y of [-165,-70,25,120]){
   polygon(g,paper,-604,y,-732,y*1.16,-710,y*1.16-26,-1360,y*2,
    -1360,y*2+22,-749,y*1.16-5,-772,y*1.16+17,-604,y+14);
  }
  polygon(g,black,-594,222,-603,299,-275,213,-319,149);
  polygon(g,red,-583,227,-590,285,-294,208,-324,162);
  const alert=layer(this.banner,'Warning').addComponent(Label);
  alert.string='W A R N I N G';alert.fontSize=27;alert.lineHeight=35;alert.isBold=true;alert.color=black;
  alert.node.setPosition(-449,220);alert.node.angle=-14;
  polygon(g,black,108,35,114,22,129,21,117,11,120,-3,108,5,95,-3,98,11,87,21,102,22);
  this.tag=alert;
  this.original=drawTitle(this.banner);
  for(let i=0;i<5;i++){
   const l=layer(this.banner,'Headline').addComponent(Label);
   l.color=black;l.isBold=true;
   this.words.push(l);
   const tile=new SpriteFrame(),size=sheet.width/3;
   tile.texture=sheet;tile.rect=new Rect(i%3*size+1,Math.floor(i/3)*size+1,size-2,size-2);
   this.cards.push(tile);
  }
  this.actor=layer(this.stage,'Teacher');
  const sprite=this.actor.addComponent(Sprite),frame=new SpriteFrame();
  this.portrait=sprite;this.originalFrame=frame;
  frame.texture=texture;sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=frame;
  this.actor.getComponent(UITransform).setContentSize(808,877);
  this.shine=layer(this.actor,'Lens flash');this.shine.setPosition(-153,240);this.shine.angle=18;
  const star=this.shine.addComponent(Graphics);
  polygon(star,Color.WHITE,-145,0,-9,7,0,68,9,7,145,0,9,-7,0,-68,-9,-7);
  this.stage.active=false;
 }
 reset(){
  this.stage.active=false;

 }
 get active(){return this.stage.active}
 play(id:Incident){
  this.incident=id;
  const teacher=id===Incident.Teacher;
  this.paintField([red,new Color(255,129,15),new Color(14,191,225),new Color(48,207,131),new Color(255,195,18),new Color(103,112,250)][id]);
  this.tag.string=['W A R N I N G','I M P A C T','W I N D','B O N U S','C L E A N','T I M I N G'][id];
  this.portrait.spriteFrame=teacher?this.originalFrame:this.cards[id-1];
  this.actor.getComponent(UITransform).setContentSize(teacher?808:724,teacher?877:724);
  this.shine.active=teacher;
  for(const n of this.original)n.active=teacher;
  const title=titles[id];
  this.letters=teacher?this.original:[];
  let x=-585;
  this.words.forEach((l,i)=>{
   l.node.active=!teacher&&i<title.length;
   if(!l.node.active)return;
   const w=(title.length===4?[192,172,151,126]:[165,150,130,109,88])[i];
   l.string=title[i];l.fontSize=w-9;l.lineHeight=w+10;
   l.node.setPosition(x+w/2,9+.045*(x+w/2));l.node.angle=i%2?-3:4;
   x+=w;this.letters.push(l.node);
  });
  this.time=0;this.stage.active=true;this.update(0);
 }
 update(dt:number){
  const t=this.time+=dt;
  if(t>=1.55){this.stage.active=false;return}
  const enter=1-clamp(t/.21),exit=clamp((t-1.34)/.21);
  const {width,height}=view.getVisibleSize();
  const span=Math.max(width,1672);
  this.field.setScale(span/1672,height/941,1);
  this.field.setPosition(span*(exit**3-enter**3),0);
  const slide=1-clamp((t-.07)/.24);
  this.burst.setPosition(442+span*(slide**3-exit**3),0);
  this.burst.angle=12*t-10;
  this.banner.setPosition(-span*(enter**3+exit**3),-8);
  this.banner.setScale(1.25,1.25,1);
  this.actor.setPosition(510+span*(slide**3+exit**3)-26*t,-65-97*slide);
  this.actor.angle=-7*slide+2*t;
  if(this.incident!==Incident.Teacher){
   const beat=Math.sin(9*t);
   this.actor.angle+=this.incident===Incident.Bump?13*Math.sin(52*t)*slide:beat*3;
   const k=1+.035*beat;
   this.actor.setScale(k,k,1);
  }else this.actor.setScale(1,1,1);
  this.letters.forEach((n,i)=>{
   const p=clamp((t-.11-i*.035)/.14);
   const k=p+.42*Math.sin(p*Math.PI);n.setScale(k,this.incident===Incident.Teacher?k:k*(1.62-i*(this.letters.length===4?.225:.14)),1);
  });
  const glint=Math.sin(Math.PI*clamp((t-.41)/.36));
  this.shine.setScale(glint,glint,1);
 }
}
