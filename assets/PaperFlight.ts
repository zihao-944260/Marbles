// Uniform cubic B-spline. The tangent and acceleration stay continuous through the turn.
const track=[
 [.61,.89],[.45,.81],[.17,.67],[-.30,.52],[-.83,.21],
 [-.81,-.51],[-.35,-.42],[.19,.14],[.77,.31],[1.41,.11],[2.05,-.33]
];
const step=.30;
export const flightTime=(track.length-3)*step;
export function flight(t:number,w:number,h:number){
 const s=Math.max(0,Math.min(t,flightTime))/step;
 const j=Math.min(Math.floor(s),track.length-4),u=s-j,v=1-u;
 const a=track[j],b=track[j+1],c=track[j+2],d=track[j+3];
 const position=(i:number)=>(a[i]*v**3+b[i]*(4-6*u*u+3*u**3)+c[i]*(4-6*v*v+3*v**3)+d[i]*u**3)/6;
 const tangent=(i:number)=>(b[i]-a[i])*v*v+(c[i]-b[i])*(1+2*u*v)+(d[i]-c[i])*u*u;
 const x=w*position(0),y=h*position(1);
 return {x,y,angle:Math.atan2(h*tangent(1),w*tangent(0))};
}

// Anchor the chalk marks in space. Stretching the viewport changes their count, not spacing.
export function flightTrail(w:number,h:number){
 const marks:{x:number,y:number,time:number}[]=[];
 let last=flight(0,w,h),distance=0,next=0;
 for(let i=1;i<=180;i++){
  const p=flight(i*flightTime/180,w,h),dx=p.x-last.x,dy=p.y-last.y;
  const length=Math.hypot(dx,dy);
  while(next<distance+length){
   const f=(next-distance)/length;
   marks.push({x:last.x+dx*f,y:last.y+dy*f,time:(i-1+f)*flightTime/180});
   next+=30;
  }
  distance+=length;last=p;
 }
 return marks;
}
