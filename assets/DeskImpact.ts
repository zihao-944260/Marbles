import {Color,Graphics,Label} from 'cc';

const ink=new Color(22,12,21),cream=new Color(255,251,218);
const orange=new Color(255,104,15),gold=new Color(255,222,42);
const layers:[number,Color][]=[[1,ink],[.94,cream],[.86,ink],[.8,orange],[.63,gold]];

// The far edge of the play area is narrower, so place the word just outside
// the left or right rail rather than across the central shooting lane.
export function drawDeskImpact(g:Graphics,word:Label,side:number,age:number){
 word.node.active=age>=0&&age<.68;
 if(!word.node.active)return;
 const enter=Math.min(1,age/.095),exit=Math.max(0,(age-.49)/.19);
 const pop=enter*(1+.32*Math.sin(29*age)*Math.exp(-5*age))*(1-exit*exit);
 const x=side*(618+34*age),y=40+age*76;
 const angle=side*(-13+9*Math.cos(age*33)*Math.exp(-6*age));
 word.node.setPosition(x,y);
 word.node.setScale(pop,pop,1);
 word.node.angle=angle;
 for(const [scale,color] of layers){
  g.fillColor=color;
  for(let i=0;i<26;i++){
   const a=i*Math.PI/13+.1;
   const r=scale*pop*(i%2?.54:.8+.28*Math.sin(i*7.1)**2);
   const u=x+side*r*208*Math.cos(a),v=y+r*153*Math.sin(a);
   if(i)g.lineTo(u,v);else g.moveTo(u,v);
  }
  g.close();g.fill();
 }
 // Small ink shards travel farther than the main burst.
 for(let i=0;i<9;i++){
  const a=i*2*Math.PI/9+.34,c=Math.cos(a),s=Math.sin(a);
  const r=(150+92*Math.min(1,age*4))*pop;
  const u=x+1.15*c*r,v=y+s*r*.86;
  g.fillColor=i%2?orange:gold;g.strokeColor=ink;g.lineWidth=3;
  g.moveTo(u,v);g.lineTo(u+(27*c-7*s)*pop,v+(27*s+7*c)*pop);
  g.lineTo(u+(22*c+7*s)*pop,v+(22*s-7*c)*pop);g.close();g.fill();g.stroke();
 }
}
