import {Match,Skill} from '../assets/Match';
import {collide} from '../assets/Dynamics';
function check(value:boolean,msg:string){if(!value)throw Error(msg)}
const ball=(red:number,x=0)=>({red,x,y:0,fall:0,vx:0,vy:0,rollX:0,rollY:0,spin:0});
function shot(v:number,bank=false,combo=false,drop=false,skill=Skill.Normal,initial=0){
 const m=new Match(),a=ball(0),b=ball(1,76),c=ball(1);
 m.rage[0]=initial;
 check(m.use(skill,a),'legal launch');
 if(bank)m.impact(a,null,500);
 a.vx=v;
 collide(a,b,null,(victim,source,speed)=>m.impact(victim as typeof a,source as typeof a,speed));
 m.impact(a,null,500);
 m.impact(b,a,v);
 if(combo)m.impact(c,b,300);
 if(drop)b.fall=1;
 m.settle([a,b,c]);
 return m;
}
for(const [v,expected] of [[149,0],[150,10],[649,10],[650,20],[1300,30]]){
 check(shot(v).rage[0]===expected,'impact tiers, repeated contact, late bounce '+v);
}
check(shot(900,true).rage[0]===35,'bank before hit');
check(shot(900,false,true).rage[0]===35,'chain');
const strike=shot(1400,true,true,true);
check(strike.rage[0]===80&&strike.rage[1]===20,'combined shot and comeback');
const capped=shot(1400,false,false,false,Skill.Normal,95);
check(capped.rage[0]===100&&capped.lastGain[0]===5,'display actual gain');
const special=shot(1400,true,true,true,Skill.Fire,100);
check(!special.rage[0]&&special.rage[1]===20,'no refund on skill');
const m=new Match(1),a=ball(1),b=ball(0),c=ball(0);
m.impact(b,a,1800);
m.settle([a,b,c],false);
check(!m.rage[1]&&m.side===1,'disturbance');
m.use(Skill.Normal,a);
m.impact(c,b,1500);
m.impact(b,a,800);
b.fall=1;b.fall=0;
m.settle([a,b,c]);
check(m.rage[1]===20&&!m.rage[0],'rescued ball and unrelated collision');
console.log('Shot rage passed');
