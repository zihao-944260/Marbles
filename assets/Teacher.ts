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
// Solid strokes share the original lettering's 100-unit design grid.
const box=(x:number,y:number,w:number,h:number)=>[x,y,x+w,y,x+w,y+h,x,y+h];
const day=[box(6,2,17,97),box(77,2,17,97),box(18,2,64,15),box(18,42,64,14),box(18,84,64,15)];
const fit=(strokes:number[][],x:number,y:number,w:number,h:number)=>
 strokes.map(s=>s.map((p,i)=>i%2?y+p*h/100:x+p*w/100));
const hand=[box(1,17,32,13),box(11,0,14,89),[0,53,34,42,34,56,0,68],[11,84,25,84,25,93,18,100,3,100,0,84]];
const water=[[2,1,27,9,27,24,2,16],[0,31,26,39,26,54,0,46],[0,82,27,60,27,80,4,100]];
const person=[[19,0,35,0,24,25,24,100,9,100,9,46,0,55,0,31,10,21]];
const glyphs:Record<string,number[][]>={
 老:headline[0],师:headline[1],来:headline[2],了:headline[3],
 谁:[[4,0,25,7,25,22,4,15],box(0,29,23,14),[10,40,23,40,23,76,32,69,32,86,14,100,10,95],
 [44,0,59,0,51,16,51,100,36,100,36,39,29,46,29,25], [65,1,81,1,87,17,71,17],
 box(67,19,13,73),...[15,38,61,84].map(y=>box(46,y,53,12))],
 撞:[...hand,box(60,0,16,12),box(36,8,62,10),[41,17,56,17,61,29,46,29],[78,17,93,17,87,29,72,29],
 box(34,27,66,10),...fit(day,36,40,62,34),box(60,41,14,55),box(38,76,58,9),box(33,89,67,11)],
 桌:[box(42,0,16,24),box(53,5,42,11),...fit(day,6,19,88,38),box(42,54,16,46),box(0,61,100,12),
 [28,70,47,70,23,93,1,100,1,85],[53,70,72,70,99,85,99,100,77,93]],
 子:[...headline[3],box(0,47,100,16)],
 窗:[box(41,0,18,12),box(2,8,96,11),box(2,10,13,18),box(85,10,13,18),
 [28,19,46,19,26,34,8,34],[54,19,72,19,92,34,74,34],[43,27,60,27,54,41,36,41],
 box(6,37,88,11),box(6,45,14,54),box(80,45,14,54),box(6,88,88,11),
 [36,49,51,49,46,54,75,54,75,63,54,79,25,87,25,77,45,72,56,64,37,64,23,73,23,61],
 [30,69,43,65,76,78,76,88,58,83]],
 户:[[31,0,52,0,64,17,42,17],box(12,19,84,15),box(79,27,17,36),box(23,48,73,15),
 [12,20,29,20,29,68,20,99,0,99,12,66]],
 没:[...water,[40,3,85,3,85,25,99,25,99,38,78,38,70,31,70,16,54,16,54,27,46,39,29,39,40,24],
 [32,43,95,43,95,56,76,81,52,95,29,100,29,84,48,79,65,69,75,56,32,56],
 [36,60,53,60,77,78,99,85,99,100,71,92,52,80]],
 关:[[12,1,31,1,43,20,23,20],[68,1,88,1,76,20,56,20],box(6,19,88,14),box(1,46,98,15),
 [42,29,59,29,59,55,43,81,21,96,1,100,1,84,21,76,42,53],[49,59,68,59,83,77,99,84,99,100,79,95,64,83]],
 借:[...person,box(32,11,66,12),box(42,0,13,40),box(75,0,13,40),box(28,33,72,12),...fit(day,30,50,68,50)],
 你:[...person,[45,0,61,0,56,14,99,14,95,42,80,42,82,28,50,28,43,43,27,43],
 [58,34,74,34,74,92,66,100,45,100,41,85,58,85],[38,48,53,48,41,82,26,82],[77,48,92,48,100,83,85,83]],
 一:[box(0,40,100,20)],
 颗:[...fit(day,0,3,46,46),box(18,7,12,93),box(0,53,46,12),[12,62,23,62,8,94,0,94,0,79],[28,63,37,63,46,78,46,94,40,94,27,73],
 box(48,3,52,12),[68,11,83,11,78,28,63,28],box(50,23,48,12),box(50,30,11,44),box(87,30,11,44),
 [68,40,80,40,80,73,68,92,48,100,48,86,61,80,68,69],[79,73,100,86,100,100,72,84]],
 值:[...person,box(32,9,67,11),box(56,0,15,31),box(36,26,14,67),box(80,26,14,67),
 ...[26,42,58,74].map(y=>box(43,y,44,9)),box(28,88,72,12)],
 日:day,
 生:[[16,5,34,5,26,33,17,47,0,47,10,27],box(20,18,75,14),box(43,0,17,94),box(10,51,80,14),box(0,84,100,15)],
 手:[[6,8,90,0,94,14,6,22],box(7,31,86,13),box(0,55,100,14),[42,14,60,14,60,90,51,100,21,100,15,84,42,84]],
 心:[[8,35,23,35,15,85,0,85],[28,22,45,22,45,83,68,83,71,68,86,72,82,92,75,99,38,99,28,90],
 [36,0,55,0,72,33,53,33],[75,29,91,29,100,65,84,65]],
 出:[box(42,0,16,94),box(6,10,16,38),box(78,10,16,38),box(6,34,88,14),box(2,57,16,42),box(82,57,16,42),box(2,84,96,15)],
 汗:[...water,box(33,6,63,15),box(29,42,71,15),box(56,14,17,86)]
};
function drawTitle(parent:Node,title:string){
 const widths=title.length===4?[187,164,139,108]:[158,139,120,99,79];
 const gaps=title.length===4?[15,14,12,0]:[13,12,11,8,0];
 let left=-580;
 return Array.from(title,(letter,i)=>{
  const width=widths[i],center=left+width/2;
  const n=layer(parent,letter),g=n.addComponent(Graphics);
  n.setPosition(center,10+.045*center);
  for(const stroke of glyphs[letter]){
   const pts:number[]=[];
   for(let j=0;j<stroke.length;j+=2){
    const x=left+width*stroke[j]/100;
    pts.push(x-center,.045*(x-center)+(1-stroke[j+1]/50)*.255*(202-x));
   }
   polygon(g,black,...pts);
  }
  left+=width+gaps[i];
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
 private headlines:Node[][]=[];
 private cards:SpriteFrame[]=[];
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

  for(let i=0;i<5;i++){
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
  for(const n of this.letters)n.active=false;
  this.letters=this.headlines[id]??(this.headlines[id]=drawTitle(this.banner,titles[id]));
  for(const n of this.letters)n.active=true;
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
   const k=p+.42*Math.sin(p*Math.PI);n.setScale(k,k,1);
  });
  const glint=Math.sin(Math.PI*clamp((t-.41)/.36));
  this.shine.setScale(glint,glint,1);
 }
}
