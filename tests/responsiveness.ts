import {Acting,Pose} from '../assets/Acting';
import {Match,Planner} from '../assets/Match';
import {opening,Venue} from '../assets/Dynamics';

function check(ok:boolean,message:string){if(!ok)throw Error(message)}

// A tiny change around a pose boundary should not flicker between drawings.
const actor=new Acting();
const aim=(q:number)=>actor.target(0,245*q,0,0,1);
aim(.5);aim(.485);
check(actor.player(0,1.2).pose===Pose.Windup,'unstable windup');
aim(.45);
check(actor.player(0,1.2).pose===Pose.Sight,'windup did not release');
aim(.7);aim(.67);
check(actor.player(1,1.2).pose===Pose.Flinch,'unstable response');
actor.stop();aim(.48);
check(actor.player(0,1.2).pose===Pose.Sight,'old pose leaked across touches');

function follow(hz:number){
 const a=new Acting();
 a.target(0,-122,0,0,0);
 const from=a.player(0,1).x;
 a.target(0,122,0,0,1);
 a.followAim(1/hz);
 check(a.player(0,1).x>from&&a.player(0,1).x<0,'drag snapped across the table');
 for(let i=1;i<hz/10;i++)a.followAim(1/hz);
 return a.player(0,1.1).x;
}
const x=follow(30);
check(x>0&&Math.abs(x-follow(60))<1e-8&&Math.abs(x-follow(120))<1e-8,'frame-rate dependent drag');

// Use identical draws for the sliced and uninterrupted search. Cover banks,
// water, wind, skill blasts and the wobbling strength event.
function plan(stage:number,venue:Venue,sliced:boolean){
 let seed=537+stage;
 const rand=Math.random;
 Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 try{
  const match=new Match(1,{},.078,stage);
  if(!stage)match.beginSweat();
  match.rage[1]=100;
  const {layout,teams}=opening([],Math.random,venue,4,false,stage);
  match.layout=layout;
  const balls=teams.flatMap((team,red)=>team.map(p=>({...p,red,fall:0,vx:0,vy:0,rollX:0,rollY:0,spin:0})));
  const snapshot=JSON.stringify({layout,balls});
  const planner=new Planner(balls,match);
  let pauses=0,frames=0;
  const pause=()=>{pauses++;return true};
  while(!planner.evaluate(sliced?pause:undefined))check(++frames<5000,'planner stalled');
  check(!sliced||pauses>0,'no mid-shot yield');
  check(!!planner.best&&JSON.stringify({layout,balls})===snapshot,'planner changed live board');
  return JSON.stringify(planner.best);
 }finally{Math.random=rand}
}
for(const [stage,venue] of [[0,'classroom'],[7,'shop'],[13,'court'],[15,'court'],[18,'yard']] as const)
 check(plan(stage,venue,true)===plan(stage,venue,false),'yield changed shot in stage '+stage);
console.log('Aim response and sliced AI passed');
