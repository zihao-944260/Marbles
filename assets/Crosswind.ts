import {Color,Graphics,Label} from 'cc';

const ink=new Color(8,12,27),blue=new Color(15,87,218),ice=new Color(62,226,255);
const paper=new Color(255,254,232),dots=new Color(15,31,78,175);
const wrap=(n:number)=>n-Math.floor(n);
const calloutLayers:[number,Color][]=[[1,ink],[.93,paper],[.86,blue]];

// Ink, paper and a blue offset print share the same cut edge.
function border(g:Graphics,edge:number,dir:number,k:number){
 const X=(u:number)=>dir*(u*k-edge);
 for(const [scale,color] of calloutLayers){
  const x=(u:number)=>X(scale*u);
  g.fillColor=color;
  g.moveTo(X(-4),310);g.lineTo(x(124),235);g.lineTo(x(69),216);
  g.lineTo(x(180),167);g.lineTo(x(59),142);g.lineTo(x(106),60);
  g.lineTo(x(77),67);g.lineTo(x(157),-8);g.lineTo(x(68),-32);
  g.lineTo(x(112),-79);g.lineTo(x(53),-73);g.lineTo(x(97),-173);
  g.lineTo(x(65),-158);g.lineTo(x(143),-253);g.lineTo(X(-4),-297);
  g.close();g.fill();
 }
 g.fillColor=ink;
 for(let i=0;i<5;i++)for(let j=0;j<23;j++){
  g.circle(X(5+9*i),j*20-221+(i%2)*10,(4-i*.7)*k);
 }
 g.fill();
 for(let i=0;i<15;i++){
  const y=270-i*38,len=94+i*139%153;
  g.fillColor=i%3===0?ink:paper;
  g.moveTo(X(0),y);g.lineTo(X(len),y*.81);g.lineTo(X(0),y-3-i%4*3);
  g.close();g.fill();
 }
}

// A broken brushstroke with a hooked leading tip and two dry-brush tails.
function sweep(g:Graphics,x:number,y:number,dx:number,dy:number){
 const X=(u:number)=>x+u*dx,Y=(v:number)=>y+v*dy;
 g.fillColor=ink;
 g.moveTo(X(-385),Y(11));g.quadraticCurveTo(X(-189),Y(-30),X(-82),Y(9));
 g.lineTo(X(-121),Y(-12));g.quadraticCurveTo(X(-21),Y(-12),X(0),Y(44));
 g.quadraticCurveTo(X(-10),Y(-31),X(-166),Y(-37));
 g.lineTo(X(-145),Y(-25));g.quadraticCurveTo(X(-237),Y(-35),X(-385),Y(11));g.close();g.fill();
 g.fillColor=paper;
 g.moveTo(X(-315),Y(-2));g.quadraticCurveTo(X(-211),Y(-20),X(-105),Y(-1));
 g.lineTo(X(-136),Y(-16));g.quadraticCurveTo(X(-45),Y(-18),X(-10),Y(20));
 g.quadraticCurveTo(X(-42),Y(-25),X(-150),Y(-31));
 g.lineTo(X(-129),Y(-20));g.quadraticCurveTo(X(-217),Y(-27),X(-315),Y(-2));g.close();g.fill();
 g.fillColor=ice;
 g.moveTo(X(-247),Y(-32));g.lineTo(X(-160),Y(-43));g.lineTo(X(-196),Y(-35));g.close();
 g.moveTo(X(-205),Y(0));g.lineTo(X(-95),Y(21));g.lineTo(X(-127),Y(10));g.close();g.fill();
}

export function drawCrosswind(g:Graphics,word:Label,width:number,age:number,wind:number,aiming:boolean){
 const dir=Math.sign(wind),edge=width/2;
 const pulse=Math.sin(Math.PI*Math.min(1,wrap(age/2.6)/.4));
 const k=Math.min(1,width/2000)*(aiming?.34:.8+.25*pulse);
 border(g,edge,dir,k);
 // Stagger the top and bottom panels. Pull back to the margins during aim.
 for(let i=0;i<3;i++){
  const p=wrap(age*(.53+.06*i)+i*.34);
  const scale=(aiming?.38:1)*(.85+.15*Math.sin(p*6+i));
  const side=i===1?-1:1;
  const x=dir*((width+460)*p-edge-20);
  sweep(g,x,side*(245+33*i+25*Math.sin(p*6)),dir*scale,side*scale);
 }
 // Keep the original entrance and readable type in both directions.
 const pop=Math.min(1,age*7)*Math.min(1,Math.max(0,(1.25-age)*4));
 word.node.active=pop>0&&!aiming;
 if(word.node.active){
  const size=pop*(1+.12*Math.sin(age*11));
  const x=dir*(176-edge+age*91),y=178+age*24;
  word.node.setPosition(x,y);word.node.angle=dir*9;
  word.node.setScale(size,size,1);
  for(const [k,c] of calloutLayers){
   const r=size*k;
   g.fillColor=c;
   g.moveTo(x-dir*259*r,y+64*r);g.lineTo(x-dir*47*r,y+72*r);
   g.lineTo(x-dir*73*r,y+116*r);g.lineTo(x+dir*191*r,y+49*r);
   g.lineTo(x+dir*102*r,y+7*r);g.lineTo(x+dir*173*r,y-20*r);
   g.lineTo(x-dir*260*r,y-107*r);g.close();g.fill();
  }
  g.fillColor=dots;
  for(let i=0;i<6;i++)for(let j=0;j<5;j++)g.circle(x-dir*(100+i*14)*size,y+(25-j*18)*size,(2+i*.48)*size);
  g.fill();
 }
}
