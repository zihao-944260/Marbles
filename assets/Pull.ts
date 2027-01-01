// Distances in design units. The starting point is relative to the viewport centre.
export const cancelRadius=22,fullPull=184;
export class Pull {
 private fullDistance=0;
 private buzzed=false;
 value=0;
 extended=false;
 reset(){
  this.value=this.fullDistance=0;
  this.buzzed=this.extended=false;
 }
 returnToOrigin(){this.value=this.fullDistance=0}
 move(x:number,y:number,dx:number,dy:number,width:number,height:number){
  const d=Math.hypot(dx,dy);
  if(d<=cancelRadius){
   this.returnToOrigin();
   return false;
  }
  this.extended=true;
  // Intersect the finger ray (opposite the shot) with the safe screen rectangle.
  const space=(p:number,v:number,size:number)=>v?(size/2+Math.sign(v)*p-22)*d/Math.abs(v):Infinity;
  const limit=Math.max(48,Math.min(fullPull,space(x,dx,width),space(y,dy,height)));
  // Turning at full extension keeps full power until the finger moves back in.
  if(!this.fullDistance||d<this.fullDistance-5)this.fullDistance=d>=limit?limit:0;
  else this.fullDistance=Math.min(this.fullDistance,limit);
  this.value=this.fullDistance?1:(d-cancelRadius)/(limit-cancelRadius);
  if(!this.fullDistance||this.buzzed)return false;
  this.buzzed=true;
  return true;
 }
}
