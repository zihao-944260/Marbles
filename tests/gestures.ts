import {Acting,Pose,celebrate,gesture} from '../assets/Acting';
import {characters} from '../assets/Characters';

const idle=new Set<string>(),shots=new Set<string>(),wins=new Set<string>();
characters.forEach((_,slot)=>{
 const actor=new Acting(slot,slot);
 const track=[];
 for(let frame=0;frame<300;frame++){
  const t=frame/60;
  const m=gesture({pose:Pose.Idle,x:0,y:0,angle:0},slot,t);
  if(!(Math.abs(m.x)<=16&&Math.abs(m.y)<=16&&Math.abs(m.angle)<=8))throw Error('idle bounds '+slot);
  track.push([m.x,m.y,m.angle]);
 }
 idle.add(JSON.stringify(track));
 wins.add(JSON.stringify(celebrate({pose:Pose.Cheer,x:0,y:0,angle:0},slot,.15)));
 for(const side of [0,1]){
  actor.target(side,100,200,0,6);
  if(actor.player(side,6.2).pose!==Pose.Windup)throw Error('aim '+slot);
  actor.shoot(side,7,0,1500);
  const m=actor.player(side,7.11);
  if(m.pose!==Pose.Flick)throw Error('release '+slot);
  if(side===0)shots.add(JSON.stringify(m));
  actor.drop(1-side,8,1);
  if(actor.player(side,8.4).pose!==Pose.Cheer||actor.player(1-side,8.4).pose!==Pose.Loss)throw Error('drop '+slot);
 }
});
for(const samples of [idle,shots,wins])if(samples.size!==characters.length)throw Error('duplicate movement');
console.log('Distinct idle, release and victory motion for all roles');
