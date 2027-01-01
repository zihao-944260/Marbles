import {Progression} from '../assets/Progression';
import {Match,Skill,rageCost,validLoadout} from '../assets/Match';
import {resolve,prop,R,clearance,advance,tick} from '../assets/Dynamics';
import {homeHit,homeOffset} from '../assets/HomeArt';
function check(ok:boolean,msg:string){if(!ok)throw Error(msg)}
const ball=(red:number,x=0,y=0)=>({red,x,y,vx:0,vy:0,rollX:0,rollY:0,spin:0,fall:0});
const data:Record<string,string>={};
const storage={getItem:(key:string)=>data[key],setItem:(key:string,value:string)=>{data[key]=value}};
const p=new Progression(storage);
check(p.loadout.join()==='1,2','default pair');
for(const bad of [null,[1],[3,3],[0,2],[2,7],['3',2],[1,2,3]])check(!validLoadout(bad),'invalid pair');
for(const width of [1672,2150])check(homeHit(894+homeOffset(width),765,width)==='skills','home hit');
for(let i=1;i<=6;i++)for(let j=1;j<=6;j++){
 if(i===j)continue;
 check(p.equipSkills([i,j])&&new Progression(storage).loadout.join()===[i,j].join(),'save order');
 const m=new Match(0,{},.08,0,Math.random,0,p.loadout);
 m.rage.fill(100);
 for(let k=1;k<=6;k++)check(m.available(0,k)===(k===i||k===j)&&m.available(1,k)===(k<=2),'equipped only');
 m.beginPatrol();check(!m.available(0,i),'patrol');
}
const {Ghost,Substitute,Thunder,Split}=Skill;
for(const id of [Ghost,Substitute,Thunder,Split])check(rageCost(id,{steel:2})===(id<=Substitute?80:100),'cost');
const a=ball(0),ally=ball(0,60),enemy=ball(1,-77),obstacle=prop('cone',0,80);
a.vx=-1000;
resolve([a,ally,enemy],[obstacle],null,()=>{},0,0,2.5,1,1,a);
check(enemy.vx<0&&ally.x===60&&obstacle.x===0,'ghost hits enemies');
const m=new Match(0,{magnet:1},.08,0,Math.random,0,[Ghost,Substitute]);
m.layout=[obstacle];m.restore(a,[a,ally,enemy],false);
check(clearance(obstacle,a)>=R&&Math.hypot(a.x-ally.x,a.y)>=2*R,'safe materialization');
m.rage[0]=80;check(m.use(Substitute,a),'substitute ready');
const start=a.x;a.x=700;a.fall=.001;m.restore(a,[a,ally,enemy],true);
check(m.recalled&&!a.fall&&a.x===start&&m.rescue(0),'substitute saves before magnet');
const n=new Match(0,{},.08,0,Math.random,0,[Thunder,Split]);
const b=ball(0,-100),v=ball(1),left=ball(1,0,-100),right=ball(1,0,100),far=ball(1,200);
n.rage[0]=100;n.use(Thunder,b);
const rack=[b,v,left,right,far,ally];n.thunder(b,v,rack,1600);
const first=left.vy;n.thunder(b,v,rack,1600);
check(n.arcs.length===2&&first<0&&first===left.vy&&right.vy>0&&!far.vx&&!ally.vx,'nearest two once');
left.fall=1;n.settle(rack);check(n.lastDrops===1,'thunder credit');
const rolls=[0,.8,.6,.2];
const s=new Match(0,{},.08,0,()=>rolls.shift()!,0,[Thunder,Split]);
const cue=ball(0),targetBall=ball(1,200);
s.rage[0]=100;s.use(Split,cue);
check(!s.shards.length&&!s.splitOnContact(targetBall,39,0,1800,false),'wait for striker impact');
s.settle([cue,targetBall]);
check(!s.shards.length&&!s.splitOnContact(cue,39,0,1800,false),'miss never splits');
for(const obstacle of [true,false]){
 s.side=0;s.rage[0]=100;s.use(Split,cue);
 const angles=obstacle?[-100,136]:[-87,69];
 check(s.splitOnContact(cue,39,0,1800,obstacle),'first contact');
 check(!s.splitOnContact(cue,39,0,1800,obstacle),'no duplicate on second contact');
 check(s.shards.length===2&&cue.vx===0&&cue.vy===0,'stopped striker stays stopped');
 s.shards.forEach((shard,i)=>{
  check(Math.abs(Math.atan2(shard.vy,shard.vx)*180/Math.PI-angles[i])<1e-8,'independent angle per contact');
  check(Math.abs(Math.hypot(shard.vx,shard.vy)-1800)<1e-8,'inherit incoming speed');
 });
 if(obstacle){
  s.layout=[prop('cone',93,0)];s.stepSplit(cue,[cue]);
  check(s.shards.length===2,'both shards escape the obstacle');
  s.layout=[];s.settle([cue,targetBall]);
 }
}
// Place each target along its own ray, then compare against the pre-change impulse.
const [u,w]=s.shards.map(shard=>ball(1,shard.vx/6,shard.vy/6));
const trial={...s.shards[0]};
for(let i=0;i<200&&Math.hypot(trial.x-u.x,trial.y-u.y)>=1.6*R;i++)advance(trial,tick);
const oldImpulse=Math.hypot(trial.vx,trial.vy)*.58;
for(let i=0;i<200&&s.shards.length;i++)s.stepSplit(cue,[cue,u,w]);
check(u.vy<0&&w.vy>0&&!s.shards.length,'two independent impacts');
for(const target of [u,w])check(Math.abs(Math.hypot(target.vx,target.vy)-oldImpulse/3)<1e-7,'one third of previous impulse');
check(!s.splitOnContact(cue,39,0,1800,false),'spent shards cannot retrigger');
u.fall=w.fall=1;s.settle([cue,u,w]);check(s.lastDrops===2&&s.result==='blue','split credit');
console.log('Skill loadouts passed');
