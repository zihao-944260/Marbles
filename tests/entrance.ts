import {challenger,coverPop,letterStart,entranceDuration} from '../assets/Acting';
for(const extra of [0,185,450])for(const side of [0,1]){
 const x=(t:number)=>challenger(side,t,extra).x*(side?1:-1);
 if(x(0)<600+extra||x(.3)<=0||x(.45)>=0||Math.abs(x(.6))>.001)throw Error('slide');
}
for(let i=0;i<4;i++){
 const start=letterStart(i);
 if(coverPop(0)!==0||coverPop(.12)<=1||coverPop(.23)>=1||
  coverPop(entranceDuration-start)!==1)throw Error('pop');
 if(i<3&&coverPop(start+.12-letterStart(i+1))!==0)throw Error('order');
}
console.log('Cover choreography passed');
import {flyIn,faceOffDuration} from '../assets/Acting';
for(const x of [-520,0,520]){
 const {pitch,yaw,roll,zoom,...p}=flyIn(faceOffDuration,x);
 if(pitch||yaw||roll||zoom!==1||p.x||p.y||p.z)throw Error('camera restore');
 if([0,.3,1,1.6].some((t,i)=>flyIn(t,x).beat!==i-1))throw Error('countdown timing');
}
import {duelMotion,duelBeats,duelDuration} from '../assets/Acting';
for(const [i,t] of duelBeats.entries()){
 const pose=duelMotion(t);
 if(pose.beat!==i||pose.lift>.01||duelMotion(t-.10).lift<.8)throw Error('duel downbeat');
}
for(let t=0;t<duelDuration;t+=1/60){
 const m=duelMotion(t);
 if(![m.age,m.lift,m.kick].every(Number.isFinite)||m.reveal!==(t>=duelBeats[2]))throw Error('hand reveal');
}
