import {characters} from './Characters';
import {Color,Graphics,Label,Node,Texture2D,Sprite,SpriteFrame,Rect,UITransform} from 'cc';
import {coverPop,duelMotion,duelBeats,sweepTime,duelDuration} from './Acting';
import {layer,paintField,polygon} from './Teacher';
import {Hand,toss} from './Match';

const ink=new Color(15,10,17),ivory=new Color(255,248,218),sun=new Color(255,224,117);
const cloth=[new Color(30,104,228),new Color(230,32,50)];
const fold=[new Color(20,46,99),new Color(127,30,30)];
const sat=(x:number)=>Math.min(1,Math.max(0,x));
const ease=(x:number)=>sat(x)**2*(3-2*sat(x));

// Coordinates in the half-size atlas, measured from the top edge.
// Each cel shares the same pivot at the cuff, even though the fingers vary in length.
const gestures=[
 {top:0,height:254,wrist:162,reach:179},
 {top:254,height:230,wrist:404,reach:277},
 {top:484,height:284,wrist:667,reach:297}
];
function sleeve(g:Graphics,side:number){
 const jacket=cloth[side],dark=fold[side];
 // The fabric bunches up behind the fitted, ribbed cuff.
 polygon(g,ink,-1100,138,-224,73,-185,79,-128,64,-97,59,-89,34,-94,-39,
  -110,-58,-140,-70,-176,-67,-222,-77,-1100,-124);
 polygon(g,jacket,-1100,130,-224,66,-185,72,-132,58,-101,52,-96,30,-100,-36,
  -114,-52,-141,-63,-177,-60,-221,-70,-1100,-116);
 polygon(g,dark,-1100,-21,-244,-39,-276,-19,-162,-42,-133,-28,-117,-36,
  -128,-7,-100,-34,-115,-52,-141,-63,-177,-60,-221,-70,-1100,-116);
 polygon(g,ivory,-1100,101,-229,46,-182,49,-111,28,-178,37,-236,34,-1100,77);
 polygon(g,ivory,-1100,62,-212,25,-179,29,-117,15,-180,22,-218,19,-1100,49);
 polygon(g,dark,-236,67,-180,51,-201,65,-148,41,-183,69,-213,64);
 polygon(g,ink,-160,64,-128,34,-136,52,-114,29,-126,60);
 polygon(g,ink,-187,-61,-130,-40,-153,-54,-143,-59,-110,-48,-138,-65);
 polygon(g,dark,-190,-18,-140,-26,-125,-11,-136,-18);
 polygon(g,ink,-110,51,-77,49,-65,43,-69,17,-69,-20,-64,-43,-75,-49,-109,-52,
  -119,-37,-122,-4,-119,35);
 polygon(g,dark,-106,45,-78,43,-72,40,-75,16,-75,-19,-71,-39,-79,-43,-105,-46,
  -113,-33,-116,-4,-113,32);
 polygon(g,jacket,-106,44,-77,42,-73,39,-76,20,-77,-16,-112,-19,-114,5,-111,33);
 for(let j=0;j<4;j++){
  const x=-107+9*j;
  polygon(g,dark,x,38,x-3,9,x,-15,x+1,10);
 }
 polygon(g,ivory,-107,34,-82,33,-85,28,-109,29);
}

function star(g:Graphics,x:number,y:number,r:number){
 for(const [k,c] of [[1,ink],[.86,ivory],[.73,ink],[.48,sun]] as const){
  const points:number[]=[];
  for(let i=0;i<10;i++){
   const a=1.32+i*Math.PI/5,d=k*r*(i%2?.49:1);
   points.push(x+d*Math.cos(a),y+d*Math.sin(a));
  }
  polygon(g,c,...points);
 }
}

export class FaceOff {
 private stage:Node;
 private field:Node;
 private eyes:Node[]=[];
 private portraits:Sprite[]=[];
 private eyeFrames:SpriteFrame[]=[];
 private hands:Sprite[]=[];
 private frames:SpriteFrame[]=[];
 private passive:Label;
 private word:Label;
 private banner:Node;
 private letters:Label[]=[];
 private impact:Node;
 constructor(parent:Node,faces:Texture2D,sheet:Texture2D){
  const stage=this.stage=layer(parent,'猜拳 · 先手');
  this.field=layer(stage,'Event rays');
  const bg=this.field.addComponent(Graphics);
  paintField(bg,new Color(255,181,27),0);
  for(let i=0;i<2;i++){
   const dir=i?1:-1;
   for(let j=0;j<12;j++){
    const y=(j-5.5)*63;
    polygon(bg,j%3?ivory:ink,dir*1240,y,dir*(422+165*Math.sin(j*32)),y*.47,dir*1240,y+12+j%4*5);
   }
  }
  const size=faces.width/4;
  // Each front set begins with the straight-on idle portrait. Last set is rear views.
  for(let row=0;row<faces.height/size-2;row+=2){
   const tile=new SpriteFrame();
   tile.texture=faces;
   tile.rect=new Rect(.255*size,(row+.422)*size,.51*size,.208*size);
   this.eyeFrames.push(tile);
  }
  for(let i=0;i<2;i++){
   const panel=layer(stage,'Captain eyes');
   this.eyes.push(panel);
   const frame=panel.addComponent(Graphics);
   for(const [k,c] of [[1.12,ink],[1.06,ivory],[1,ink]] as const)
    polygon(frame,c,-270*k,-106*k,270*k,-106*k,270*k,106*k,-270*k,106*k);
   const sprite=layer(panel,'Expression').addComponent(Sprite);
   this.portraits.push(sprite);
   sprite.sizeMode=Sprite.SizeMode.CUSTOM;sprite.spriteFrame=this.eyeFrames[i];
   sprite.node.getComponent(UITransform).setContentSize(524,200);
   const edge=layer(panel,'Team trim').addComponent(Graphics);
   polygon(edge,cloth[i],-264,-121,264,-117,254,-104,-265,-104);
   polygon(edge,ink,-264,103,-247,103,-264,59);
   polygon(edge,ink,264,-102,238,-102,264,-42);
  }
  const ribbon=layer(this.eyes[0],'Player passive');
  ribbon.setPosition(22,-112);
  const badge=ribbon.addComponent(Graphics);
  polygon(badge,ink,-183,31,183,31,158,-32,-198,-32);
  polygon(badge,cloth[0],-178,25,174,25,153,-25,-188,-25);
  polygon(badge,sun,-178,25,-65,25,-82,-25,-188,-25);
  const title=layer(ribbon,'Passive').addComponent(Label);
  title.string='被动';title.fontSize=30;title.lineHeight=42;title.isBold=true;title.color=ink;
  title.node.setPosition(-126,0);
  this.passive=layer(ribbon,'Ability').addComponent(Label);
  this.passive.fontSize=34;this.passive.lineHeight=46;this.passive.isBold=true;this.passive.color=ivory;
  this.passive.node.setPosition(44,0);
  this.impact=layer(stage,'Contact');
  const lines=this.impact.addComponent(Graphics);
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10+.09,x=Math.cos(a),y=Math.sin(a),r=212+54*Math.cos(17*j);
   polygon(lines,j%3?ivory:ink,x*62,y*62,x*r-y*12,y*r+x*12,x*r+y*4,y*r-x*4);
  }
  this.frames=gestures.map(({top,height})=>{
   const frame=new SpriteFrame();
   frame.texture=sheet;frame.rect=new Rect(48,top,416,height);
   return frame;
  });
  for(let i=0;i<2;i++){
   const arm=layer(stage,'Throw');
   const hand=layer(arm,'Gesture').addComponent(Sprite);
   hand.sizeMode=Sprite.SizeMode.CUSTOM;
   this.hands.push(hand);
   sleeve(layer(arm,'Tracksuit').addComponent(Graphics),i);
  }
  this.word=layer(stage,'Count').addComponent(Label);
  const l=this.word;l.fontSize=126;l.lineHeight=148;l.isBold=true;l.isItalic=true;
  l.enableOutline=true;l.outlineWidth=12;l.outlineColor=ink;l.color=ivory;
  this.banner=layer(stage,'First move');
  const tag=this.banner.addComponent(Graphics);
  for(const [k,c] of [[1.12,ink],[1.055,ivory],[1,ink]] as const)
   polygon(tag,c,-480*k,83*k,492*k,62*k,416*k,0,447*k,-65*k,-431*k,-86*k,-396*k,-17*k);
  polygon(tag,ivory,-338,88,341,61,305,-64,-365,-84);
  star(tag,-405,33,44);star(tag,385,14,40);
  for(let j=0;j<5;j++){
   const letter=layer(this.banner,'Winner').addComponent(Label);
   letter.fontSize=130;letter.lineHeight=145;letter.isBold=true;letter.isItalic=true;
   letter.node.setPosition(-249+j*129,3);
   letter.node.angle=j%2?3:-3;
   this.letters.push(letter);
  }
  this.hide();
 }
 addEyes(faces:Texture2D,firstSlot:number,centers:readonly number[]=[]){
  const size=faces.width/4;
  for(let row=0;row<faces.height/size;row+=2){
   const tile=new SpriteFrame();
   tile.texture=faces;
   const center=centers[row/2]??.464;
   tile.rect=new Rect(.255*size,(row+center-.104)*size,.51*size,.208*size);
   this.eyeFrames[firstSlot+row/2]=tile;
  }
 }
 setRival(slot:number,player=0){
  this.passive.string=characters[player].skill;
  this.portraits[0].spriteFrame=this.eyeFrames[player];
  this.portraits[1].spriteFrame=this.eyeFrames[slot];
 }
 hide(){this.stage.active=false}
 draw(duel:ReturnType<typeof toss>,t:number,width:number,height:number){
  const {beat,age,lift,reveal,kick}=duelMotion(t);
  const enter=1-sat((t-sweepTime)/.16),leave=sat((t-duelDuration+.17)/.17);
  const result=age-.26;
  this.stage.active=true;
  this.stage.setPosition(width*(enter**3-leave**3),0);
  this.field.setScale(width/1672,height/941,1);
  const intro=(1-sat((t-sweepTime-.035)/.20))**3;
  const flash=Math.sin(Math.PI*sat((age+.015)/.25));
  this.impact.active=flash>0;
  this.impact.setScale(flash,flash,1);
  for(let i=0;i<2;i++){
   const dir=i?1:-1,win=duel.first===i;
   const accent=coverPop(result)*(win?1:0);
   const eye=this.eyes[i];
   eye.setPosition(dir*(width*.25+142+width*intro-21*accent),height/2-103+16*lift);
   eye.angle=dir*(6+2*accent);
   const eyeScale=width/1672*(1+.07*accent);
   eye.setScale(eyeScale,1+.08*accent,1);
   const hand=this.hands[i],arm=hand.node.parent;
   const pose=reveal?duel.hands[i]:Hand.Rock;
   if(hand.spriteFrame!==this.frames[pose]){
    const {top,height,wrist}=gestures[pose];
    hand.spriteFrame=this.frames[pose];
    hand.node.getComponent(UITransform).setContentSize(416,height);
    hand.node.setScale(.54,.54,1);
    hand.node.setPosition(-78+(256-70)*.54,(wrist-top-height/2)*.54);
   }
   // Tuck the fist back, then snap forward into the exposed cel on the third beat.
   const reach=gestures[duel.hands[i]].reach;
   const distance=186+(reach-186)*ease((age+.115)/.125)+155*lift+width*intro-28*kick+
    (win?-9:72)*ease(result/.19);
   arm.setPosition(dir*distance,-14+58*lift+14*accent-21*kick);
   arm.angle=-dir*(1+11*lift-5*kick+2*accent);
   const k=1.78+.12*kick+.08*accent;
   arm.setScale(-dir*k,k,1);
  }
  this.word.node.active=beat>=0&&result<0;
  if(this.word.node.active){
   const scale=coverPop(t-duelBeats[beat])*(1-ease((result+.07)/.07));
   this.word.string=['石头','剪子','布！'][beat];
   this.word.node.setScale(scale,scale,1);this.word.node.angle=beat===1?-6:5;
   this.word.node.setPosition(beat===2?22:0,-height/2+139);
  }
  this.banner.active=result>=0;
  if(result<0)return;
  this.banner.angle=5;
  this.banner.setPosition(-width*(1-sat(result/.16))**3,-height/2+139);
  this.letters.forEach((l,j)=>{
   l.string=(duel.first?'红方先手！':'蓝方先手！')[j];
   l.color=j<2?fold[duel.first]:ink;
   const k=coverPop(result-.027*j);
   l.node.setScale(k,k*(1.05-.046*j),1);
  });
 }
}
