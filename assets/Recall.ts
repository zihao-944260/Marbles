type Point={x:number,y:number};
export const liftOff=.09,touchdown=.56,recallDuration=.71;
// Table-space flight shared by the 3D marble, its projected shadow and the ink trail.
export function recallPose(from:Point,to:Point,age:number){
 const u=Math.max(0,Math.min(1,(age-liftOff)/(touchdown-liftOff)));
 const dx=to.x-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy);
 const progress=u*u*(3-2*u),arch=4*u*(1-u);
 const bend=Math.min(.19,75/Math.max(1,d))*arch;
 const catchUp=Math.min(1,Math.max(0,age/liftOff));
 const hop=Math.max(0,Math.min(1,(age-touchdown)/(recallDuration-touchdown)));
 return {
  x:from.x+dx*progress+dy*bend,
  y:from.y+dy*progress-dx*bend,
  height:(105+Math.min(95,d*.13))*arch+4*hop*(1-hop)*19,
  scale:1-.28*Math.sin(Math.PI*catchUp/2)*(1-u),
  spin:360*progress
 };
}
