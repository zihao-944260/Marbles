import {advance,Body,collide,rubber,speed,tick} from '../assets/Dynamics';
function check(ok:boolean,description:string){if(!ok)throw Error(description)}
function ball(x:number,vx:number):Body{return {x,y:0,vx,vy:0,rollX:0,rollY:0,spin:0,fall:0}}
const noop=()=>{};
for(const v of [50,240,720,2300,3150]){
 const a=ball(-140,v),b=ball(-63,0);
 collide(a,b,null,noop);
 check(Math.abs(a.vx+b.vx-v)<1e-6,'momentum');
 check(a.vx>0&&a.vx<b.vx&&b.vx<v,'transfer');
 check(b.x-a.x>=78,'separation');
 const after=b.vx;collide(a,b,null,noop);
 check(after===b.vx,'no repeat impulse');
}
const a=ball(-200,180),b=ball(-98,0);
let hits=0;
for(let i=0;i<480;i++){
 advance(a,tick);advance(b,tick);
 collide(a,b,null,()=>hits++);
}
check(hits===1&&b.x> -98&&b.x< -88,'gentle nudge');
check(speed(a)+speed(b)===0&&a.rollX===0&&b.rollX===0,'rest');
const c=ball(506,1000);rubber(c,noop);
check(c.vx<0&&c.x===503,'eraser');
const d=ball(0,0);d.y=479;d.vy=800;advance(d,tick);
check(d.fall>0,'edge');
const e=ball(-77,1200),f=ball(0,0);e.vy=350;
collide(e,f,e,noop);
check(e.vx>400&&f.vx>1200&&f.spin!==0,'heavy glancing shot');
// 铁壁防守: an own (blue, red===0) marble absorbs only (1-defense) of the incoming impact.
function body2(x:number,vx:number,red:number):Body{return {x,y:0,vx,vy:0,rollX:0,rollY:0,spin:0,fall:0,red} as unknown as Body}
const impact=(defense:number)=>{const a=body2(70,0,0),b=body2(0,700,1);collide(a,b,null,noop,defense);return a.vx};
check(impact(0)>0,'blue takes impact');
check(Math.abs(impact(.3)-.7*impact(0))<1e-6,'defense scales own impact');
console.log('Dynamics passed');
