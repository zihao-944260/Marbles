import {advance,resolve,tick} from '../assets/Dynamics';
import {Match,Skill,maxSpeed} from '../assets/Match';

function fullCharge(skill:Skill,x:number,y:number){
 const ball=(red:number,x:number,y:number)=>({red,x,y,vx:0,vy:0,rollX:0,rollY:0,spin:0,fall:0});
 const a=ball(0,x,y),b=ball(1,520,360),balls=[a,b];
 const angle=Math.atan2(b.y-y,b.x-x),v=maxSpeed[skill]*new Match().power(3,skill,1);
 a.vx=v*Math.cos(angle);a.vy=v*Math.sin(angle);
 let hit=false;
 for(let i=0;i<4/tick&&!b.fall;i++){
  for(const body of balls)advance(body,tick);
  resolve(balls,[],null,()=>{hit=true});
 }
 return {hit,out:b.fall>0};
}
if(fullCharge(Skill.Normal,-520,-360).hit)throw Error('Base shot crosses the long diagonal');
if(!fullCharge(Skill.Fire,-520,-360).out)throw Error('Fire should knock out the opposite corner');
if(!fullCharge(Skill.Normal,-120,0).out)throw Error('Normal shot should still knock out at medium range');
console.log('Shot range passed');
