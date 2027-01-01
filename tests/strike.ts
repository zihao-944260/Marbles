import {Strike,closeUpBeat,closeUpDuration} from '../assets/Strike';
import {Match,Skill} from '../assets/Match';

function check(value:boolean,message:string){if(!value)throw Error(message)}
const hit=new Strike();
hit.contact(320,true,false,0,0,0,'砰!');
check(!hit.paused&&!hit.word,'soft tap');
hit.contact(2000,false,true,0,0,0,'砰!');
check(!hit.paused&&!hit.word,'prop');
hit.contact(2200,true,false,0,0,0,'嘭!');
check(hit.paused&&hit.advance(.02)===0&&hit.kick>0,'strong hit holds and kicks');
check(Math.abs(hit.advance(.05)-.01)<1e-8&&!hit.paused,'partial frame out of hit-stop');
hit.advance(.25);
hit.contact(2400,true,false,0,0,0,'嘭!');
check(!hit.paused&&!hit.kick,'one freeze per shot');
hit.reset();
hit.contact(1050,true,false,0,0,Math.PI,'砰!');
check(Math.abs(hit.advance(.03)-.002)<1e-8&&hit.kick<0,'shorter hold and opposite kick');
hit.reset();
check(!hit.paused&&!hit.kick,'reset clears impulse');
for(const fps of [20,30,60,120]){
 let sim=0;
 for(let frame=1;frame<=Math.ceil(closeUpDuration*fps);frame++){
  const {focus,speed}=closeUpBeat(frame/fps);
  check(focus>=0&&focus<=1&&speed>=.15&&speed<=1,'bounded camera');
  sim+=speed/fps;
 }
 check(sim<.37,'camera clears before the fall finishes');
}
check(closeUpBeat(0).focus===0&&closeUpBeat(closeUpDuration).focus===0&&closeUpBeat(closeUpDuration).speed===1,'normal framing restored');
const piece=(red:number)=>({red,x:0,y:0,vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0});
for(const side of [0,1]){
 const m=new Match(side),a=piece(side),b=piece(1-side),c=piece(1-side),pieces=[a,b,c];
 m.lost(0);m.use(Skill.Normal,a,pieces);
 b.fall=1;m.impact(b,a,900);
 check(!m.finalStrike(b,pieces),'other targets remain');
 c.fall=1;
 check(!m.finalStrike(c,pieces),'unrelated exit');
 m.impact(c,a,800);
 check(m.finalStrike(c,pieces),'both sides can finish');
 c.fall=0;
 check(!m.finalStrike(c,pieces),'save cancels close-up');
 c.fall=a.fall=1;
 check(!m.finalStrike(c,pieces),'no victor');
 m.settle(pieces);
 check(m.result==='draw'&&!m.highlights.includes('决胜一击'),'no false victory');
}
const normal=new Match(),a=piece(0),b=piece(1);
normal.lost(0);normal.use(0,a);normal.impact(b,a,800);b.fall=1;
normal.settle([a,b]);
check(normal.highlights.join()==='决胜一击','ordinary win gets one cut-in');
console.log('Impact timing, camera and final strike passed');
check(closeUpBeat(.2,2500).speed<closeUpBeat(.2,800).speed,'fast near-edge exits stay in frame');
check(closeUpBeat(closeUpDuration,2500).speed===1,'full speed after tracking');
