import {Graphics,Label,Color} from 'cc';
import {Pose,Motion} from './Acting';
import {wipeBeat} from './Incidents';

const ink=new Color(22,13,25),paper=new Color(255,249,223),gold=new Color(255,215,45);
const aqua=new Color(92,231,255),blue=new Color(35,87,192),navy=new Color(24,44,103);
const skin=new Color(255,193,127),shadow=new Color(205,105,69),fold=new Color(149,200,220);

export function wipingPlayer(t:number,side:number):Motion{
 const {rise,stroke}=wipeBeat(t);
 return {pose:t<.23?Pose.Flinch:Pose.Worry,x:side?3*stroke:12*stroke,
  y:side?-7*rise:-rise*(76+7*stroke),angle:(side?3:-5)*stroke};
}

// Close-up beside the player's shoulder. Local coordinates use the desk HUD's y-up axis.
export function drawWipe(g:Graphics,l:Label,t:number,bottom:number){
 const {rise,stroke,beat,phase}=wipeBeat(t);
 const x=368+90*(1-rise),y=bottom+293+8*stroke;
 const poly=(c:Color,p:number[],edge=0,dx=0,dy=0)=>{
  g.moveTo(x+p[0]+dx,y+p[1]+dy);
  for(let i=2;i<p.length;i+=2)g.lineTo(x+p[i]+dx,y+p[i+1]+dy);
  g.close();g.fillColor=c;g.fill();
  if(edge){g.lineWidth=edge;g.strokeColor=ink;g.stroke()}
 };
 const drop=(u:number,v:number,r:number,dir:number)=>{
  g.moveTo(u,v);g.quadraticCurveTo(u+dir*r*2,v+r*.4,u+dir*r*2,v+2*r);
  g.bezierCurveTo(u+dir*r*2,v+4*r,u-dir*r,v+3*r,u,v);
  g.close();g.fillColor=aqua;g.fill();g.strokeColor=ink;g.lineWidth=3;g.stroke();
  g.fillColor=paper;g.circle(u+dir*r,v+2.2*r,r*.32);g.fill();
 };
 // Beads break away from the headband as the player recoils.
 drop(-84-35*rise,bottom+140+114*rise,15*rise,-1);
 drop(-78-80*rise,bottom+134+75*rise,9*rise,-1);
 const pop=Math.min(1,Math.max(0,(t-.13)/.1),rise);
 l.node.active=pop>0;
 if(!l.node.active)return;
 const frame=[-210,-86,-258,-138,-220,-44,-243,84,230,138,194,61,240,73,193,-103,-218,-131];
 for(const [k,c] of [[1.09,ink],[1.04,paper],[1,blue]] as const)
  poly(c,frame.map(a=>a*k*pop));
 if(pop<.92){l.node.active=false;return}
 for(let i=-2;i<=2;i++){
  const v=i*31;
  poly(navy,[-215,v-13,183,v+24,173,v+44]);
 }
 // The left hand grips the folded towel. Its edge flexes with each pass.
 const drag=stroke*8;
 poly(skin,[-178,-85,-142,-38,-133,9,-103,25,-66,4,-58,-59,-116,-98],6);
 poly(navy,[-206,-91,-178,-58,-126,-91,-139,-112,-202,-108],5);
 poly(paper,[-180,-66,-168,-56,-119,-89,-128,-98]);
 poly(paper,[-133,-52,-107+drag,66,92+drag,89,118,-64,95,-81,61,-75,22,-92,-25,-83,-60,-96,-130,-79],7);
 poly(fold,[-132,-50,-109,52,-99,-37,-54,-64,93,-48,116,-65,96,-77,60,-71,22,-88,-24,-78,-60,-92,-126,-76]);
 poly(blue,[-128,-60,-60,-76,21,-68,95,-65,113,-57,115,-65,93,-73,24,-77,-60,-85,-129,-70]);
 poly(skin,[-151,-34,-144,3,-121,25,-100,28,-93,17,-100,5,-117,-7,-126,-37],5);
 // Back of the wiping hand, fingers splayed across the fabric.
 const dx=stroke*47,dy=stroke*21;
 const hand=(c:Color,p:number[],w=0)=>poly(c,p,w,dx,dy);
 hand(shadow,[-87,-30,-55,-57,41,-48,77,-8,23,19],0);
 hand(skin,[76,32,28,53,-12,52,-55,64,-66,59,-67,50,-44,36,-94,24,-101,17,-98,8,-90,4,-56,8,-106,-5,-110,-14,-103,-23,-54,-13,-92,-26,-94,-35,-87,-42,-43,-29,-66,-41,-65,-50,-56,-53,7,-34,43,-30,80,-8],6);
 hand(shadow,[-61,-47,12,-26,41,-20,64,2,74,-7,41,-26,6,-30,-55,-50]);
 hand(paper,[-37,27,-12,40,21,38,-6,34]);
 hand(ink,[-42,35,-16,29,-28,34]);
 hand(ink,[-28,-4,-19,0,-25,-6]);
 poly(blue,[53+dx,41+dy,167,80,204,29,84+dx,-26+dy,63+dx,-10+dy],6);
 hand(navy,[54,39,69,45,98,-15,84,-25,63,-10],4);
 poly(paper,[75+dx,33+dy,172,69,179,60,82+dx,21+dy]);
 for(const i of [-1,1]){
  const u=dx+i*100,v=dy+i*57;
  poly(gold,[u,v,u+57*i,v+34*i,u+30*i,v+8*i],3);
  drop(x+i*(139+phase*55),y+36+52*Math.sin(phase*Math.PI),10*(1-phase*.6),i);
 }
 l.string=beat?'擦！擦！':'擦！';l.color=beat?gold:paper;
 l.node.angle=beat?9:-8;
 const s=.85+.3*Math.sin(phase*Math.PI);
 l.node.setPosition(x-69,y+117);l.node.setScale(s,s,1);
}
