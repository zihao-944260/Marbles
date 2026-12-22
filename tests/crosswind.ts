import {advance,driftRate,prop,crosswind,R,speed,tick} from '../assets/Dynamics';
import {maxSpeed} from '../assets/Match';

function marble(vx:number,vy:number){
 return {x:0,y:0,vx,vy,rollX:0,rollY:0,spin:0,fall:0};
}
for(const wind of [-crosswind,crosswind]){
 const still=marble(0,0);
 for(let i=0;i<240;i++)advance(still,tick,wind);
 if(Math.abs(still.x-Math.sign(wind)*driftRate)>1e-6||still.y||speed(still))throw Error('idle drift');
 const at=still.x;advance(still,tick);
 if(still.x!==at)throw Error('drift after expiry');
 const wall=prop('eraser',Math.sign(wind)*112,0);
 for(let i=0;i<480;i++)advance(still,tick,wind,[wall]);
 if(Math.abs(still.x)>35.001||Math.abs(still.x)<34||Math.abs(wall.x)!==112)throw Error('blocked drift');
 const behind=marble(0,0);behind.x=still.x-Math.sign(wind)*2*R;
 advance(behind,tick,wind,[],[behind,still]);
 if(Math.abs(behind.x-still.x)<2*R)throw Error('drift overlaps');
 const edge=marble(0,0);edge.x=Math.sign(wind)*615;
 for(let i=0;i<24;i++)advance(edge,tick,wind);
 if(!edge.fall)throw Error('drift off desk');
 for(const dir of [-1,1])for(const v of maxSpeed){
  const b=marble(0,v*dir);
  b.y=-dir*300;
  for(let i=0;i<240&&dir*b.y<100;i++)advance(b,tick,wind);
  const drift=b.x*Math.sign(wind);
  if(dir*b.y<100||drift<1.5*R||drift>3*R||b.fall)throw Error('wind deflection at 400');
  const vx=b.vx,vy=b.vy;
  advance(b,tick);
  if(Math.abs(b.vx*vy-b.vy*vx)>1e-6)throw Error('continued bending without wind');
 }
 for(const vx of [-360,0,360]){
  const b=marble(vx,250);
  for(let i=0;i<1200;i++)advance(b,tick,wind);
  if(speed(b)||b.fall)throw Error('wind prevented stopping');
 }
}
console.log('Crosswind passed');
