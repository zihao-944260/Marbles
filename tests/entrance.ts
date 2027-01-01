import {challenger,coverPop} from '../assets/Acting';
for(const extra of [0,185,450])for(const side of [0,1]){
 const x=(t:number)=>challenger(side,t,extra).x*(side?1:-1);
 if(x(0)<600+extra||x(.3)<=0||x(.45)>=0||Math.abs(x(.6))>.001)throw Error('slide');
}
if(coverPop(0)!==0||coverPop(.12)<=1||coverPop(.23)>=1||coverPop(.32)!==1)throw Error('pop');
import {homePose,homePieces,homeHit,homeBall,homeEntrance,homeOffset} from '../assets/HomeArt';
for(const w of [1672,2050,2310]){
 const dx=homeOffset(w);
 const skill=homePose('skills',homeEntrance,0,w);
 const idle=homePose('skills',homeEntrance+.6,0,w);
 const down=homePose('skills',homeEntrance,1,w);
 if(skill.scale!==1||idle.angle===skill.angle||idle.y===skill.y)throw Error('skill idle motion');
 if(down.scale>=1||down.y<=skill.y||homeHit(down.x,down.y+78,w)!=='skills')throw Error('skill press');
 if(homePose('skills',.29,0,w).scale<=homePose('book',.29,0,w).scale)throw Error('skill entrance order');
 let right=skill.x+76;
 for(const key of ['book','collection','settings'] as const){
  const piece=homePieces.find(p=>p.key===key)!;
  const shift=homePose(key,homeEntrance,0,w).x-piece.x;
  const xs=Array.from<number>(piece.path).filter((_,i)=>i%2===0);
  const left=Math.min(...xs)+shift;
  if(Math.abs(left-right-31)>3)throw Error('sticker spacing '+key);
  right=Math.max(...xs)+shift;
  if(homeHit(left,765,w)!==key||homeHit(right,765,w)!==key)throw Error('sticker edges '+key);
 }
 for(const {key} of homePieces){
  const rest=homePose(key,homeEntrance,0,w);
  const pressed=homePose(key,homeEntrance,1,w);
  if(rest.scale!==1||pressed.scale>=1)throw Error('entrance and rebound '+key);
  if(key==='logo')continue;
  if(homeHit(rest.x,rest.y,w)!==key||homeHit(pressed.x,pressed.y,w)!==key)throw Error('touch '+key);
 }
 if(homeHit(1560+dx,390,w)!=='start'||homeHit(1560+dx,441,w)!=='quick'||
    homeHit(1560+dx,420,w)||homeHit(836,545,w))throw Error('slanted edges');
 for(const red of [false,true]){
  const a=homeBall(red,1,w,941),b=homeBall(red,1.16,w,941,1),c=homeBall(red,2,w,941,1);
  if(a.y+a.r!==a.floor||b.y>=a.y||b.floor!==a.floor||a.y!==c.y||a.angle!==c.angle)
   throw Error('marble landing');
 }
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
