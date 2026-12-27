import {stir} from '../assets/Current';
function check(ok:boolean,note:string){if(!ok)throw Error(note)}
function run(hz:number,vx:number,vy:number,spin=0){
 const f={x:0,y:0,z:0,w:0};
 for(let i=0;i<hz;i++)stir(f,1/hz,vx,vy,spin,0);
 return f;
}
const calm=run(60,0,0),right=run(60,1200,0),left=run(60,-1200,0),back=run(60,0,-1200);
check(calm.x>0&&calm.y===0&&right.x>calm.x*6,'idle ripples accelerate under rolling');
check(left.z===-right.z&&back.w===left.z&&back.z===0,'opposite rolls reverse circulation');
check(run(60,0,0,15).x>calm.x,'spin stirs the liquid');
check(Math.abs(run(30,1200,0).x-run(120,1200,0).x)<.08,'consistent phase at different render rates');
stir(right,1/60,-1200,0,0,0);
check(right.z>0,'liquid lags sudden reversal');
for(let i=0;i<20;i++)stir(right,1/60,-1200,0,0,0);
check(right.z<0,'current follows sustained reversal');
stir(calm,1/60,0,0,0,1);
check(calm.y>.9,'collision at rest excites the crest');
for(let i=0;i<120;i++)stir(calm,1/60,0,0,0,0);
check(calm.y>0&&calm.y<.005,'residual movement settles');
console.log('Glass flow passed');
