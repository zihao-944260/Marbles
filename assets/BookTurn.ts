import {Color,Graphics,Layers,Node,UITransform} from 'cc';

const ink=new Color(35,23,35),paper=new Color(255,245,206),rule=new Color(225,210,172);
const rim=new Color(209,171,117),glint=new Color(255,255,240);
const shade=new Color(76,42,28,0),shine=new Color(255,255,235,0);
const top=470.5-145,bottom=top-680,width=705;
function layer(parent:Node,name:string){
 const n=new Node(name);n.layer=Layers.Enum.UI_2D;n.parent=parent;
 n.addComponent(UITransform);return n.addComponent(Graphics);
}

// The two sides have separate, upright print. Only paper and light change
// during the turn; no screenshot, texture readback or per-frame label rebuild.
export class BookTurn{
 readonly root:Node;
 readonly binding:Graphics;
 readonly left:Graphics;
 readonly right:Graphics;
 private shadow:Graphics;
 private page:Graphics;
 private light:Graphics;

 constructor(parent:Node){
  const n=this.root=new Node('Yearbook binding');n.layer=Layers.Enum.UI_2D;n.parent=parent;n.addComponent(UITransform);
  this.shadow=layer(n,'Page shadow');
  this.page=layer(n,'Turning paper');
  this.left=layer(n,'Turning class photos');
  this.right=layer(n,'Turning profile');
  this.light=layer(n,'Fold light');
  this.binding=layer(n,'Rings and tabs');
 }
 reset(turning:boolean){
  this.root.active=true;
  this.binding.clear();
  for(const g of [this.left,this.right,this.shadow,this.page,this.light]){
   g.clear();g.node.active=turning;
  }
 }
 update(phase:number,forward:boolean){
  // Project the sheaf about the spine. The free corner trails the top edge.
  const theta=Math.PI*phase*phase*(3-2*phase);
  const tilt=Math.sin(theta),cos=Math.cos(theta)*(forward?1:-1);
  const side=cos>0?1:-1,k=Math.abs(cos);
  // Hide edge-on print before the narrow columns of pixels start aliasing.
  this.right.node.active=cos>.09;
  this.left.node.active=cos<-.09;
  const face=side===1?this.right.node:this.left.node;
  face.setScale(Math.max(.09,k),1+.055*tilt,1);
  face.setPosition(0,tilt*7);
  face.angle=side*tilt*1.7;

  const g=this.page,s=this.shadow,l=this.light;
  s.clear();g.clear();l.clear();
  const reach=Math.max(3,width*k),curl=tilt*(39+27*k);
  const x=side*reach,tip=x+side*curl*.22;
  const high=top+tilt*39,low=bottom-tilt*20;
  // Soft contact shadow, with the darkest band directly beneath the free edge.
  const cast=tilt*Math.min(1,k*5);
  for(let i=7;i>=0;i--){
   const spread=(14+14*i)*cast;
   shade.a=Math.round((9+(7-i)*2)*cast);
   s.fillColor=shade;
   s.moveTo(0,top);s.lineTo(x+side*spread,top-tilt*12);
   s.quadraticCurveTo(x+side*(spread+curl*.6),0,x+side*spread,bottom-tilt*5);
   s.lineTo(0,bottom);s.close();s.fill();
  }
  // A bowed ruled leaf, with a thin visible stack at its outer edge.
  const outline=(dx:number,dy:number,c:Color)=>{
   g.fillColor=c;
   g.moveTo(0,top+dy);
   g.quadraticCurveTo(x*.52,high+dy+tilt*17,tip+side*dx,high+dy);
   g.quadraticCurveTo(x+side*(dx+curl),0,x+side*dx,low+dy);
   g.quadraticCurveTo(x*.54,low+dy-tilt*17,0,bottom+dy);
   g.close();g.fill();
  };
  outline(4,-6,ink);outline(2,-4,rim);outline(0,0,paper);
  g.strokeColor=rule;g.lineWidth=2;
  for(let y=213;y<809;y+=46){
   const v=470.5-y,t=(top-v)/680;
   g.moveTo(0,v);
   g.quadraticCurveTo(x*.52,v+tilt*(48-77*t),x*.987,v+tilt*(37-56*t));
   g.stroke();
  }
  // A moving highlight follows the crest, with a warmer crease on the far side.
  const band=(a:number,b:number,c:Color)=>{
   const start=x*a,end=x*b;
   l.fillColor=c;
   l.moveTo(start,top+tilt*37*a);l.lineTo(end,top+tilt*37*b);
   l.lineTo(end,bottom-tilt*19*b);l.lineTo(start,bottom-tilt*19*a);
   l.close();l.fill();
  };
  for(let i=0;i<20;i++){
   const u=i/20;
   shade.a=Math.round((1-u)**2*108*tilt);band(u*.58,(u+1/20)*.58,shade);
   shine.a=Math.round(54*Math.sin(Math.PI*u)*tilt);band(.57+u*.42,.57+(u+1/20)*.42,shine);
  }
  l.lineWidth=3;l.strokeColor=glint;
  l.moveTo(tip,high-1);l.quadraticCurveTo(x+side*curl,0,x,low+1);l.stroke();
  // Dog-ear on the leading bottom corner.
  const fold=Math.min(reach*.55,92*tilt);
  if(fold>2){
   l.fillColor=rim;l.moveTo(x,low);l.lineTo(x-side*fold,low);
   l.lineTo(x+side*curl*.14,low+fold*.8);l.close();l.fill();
   l.fillColor=glint;l.moveTo(x-side*fold,low);l.lineTo(x-side*fold*.81,low+fold*.73);
   l.lineTo(x+side*curl*.14,low+fold*.8);l.close();l.fill();
  }
 }
}
