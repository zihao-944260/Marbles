import {flight,flightTime,flightTrail} from '../assets/PaperFlight';

for(const [w,h] of [[836,470.5],[1110,470.5],[836,625]]){
 const marks=flightTrail(w,h);
 for(let i=1;i<marks.length;i++){
  const a=marks[i-1],b=marks[i],d=Math.hypot(a.x-b.x,a.y-b.y);
  if(!(b.time>a.time&&d>29&&d<=30.01))throw Error('Uneven chalk marks');
 }
 for(const fps of [30,60,120]){
  let prev=flight(0,w,h);
  for(let i=1;i<=Math.round(flightTime*fps);i++){
   const p=flight(i/fps,w,h),delta=p.angle-prev.angle;
   const turn=Math.atan2(Math.sin(delta),Math.cos(delta));
   const speed=Math.hypot(p.x-prev.x,p.y-prev.y)*fps;
   if(!(speed>500&&Math.abs(turn)*fps<8))throw Error('Stall or sudden turn');
   prev=p;
  }
  if(prev.x<w+160)throw Error('Plane stops in frame');
 }
}
console.log('Paper flight passed');
