import {venues} from '../assets/Dynamics';
import {Sidelines} from '../assets/Spectators';

for(let stage=1;stage<=20;stage++){
 const venue=venues[Math.floor((stage-1)/5)];
 const crowd=new Sidelines(venue,0,stage);
 const lines=new Set<string>(),speakers=new Set<number>();
 for(let n=0;n<22;n++){
  const t=3+n*5;
  if(n>=18)crowd.drop(t);
  else if(n>=9)crowd.hit(t);
  crowd.update(t,false);
  if(crowd.speaker<0||crowd.speaker>=4||!crowd.line||lines.has(crowd.line))throw Error('invalid spectator dialogue');
  lines.add(crowd.line);speakers.add(crowd.speaker);
  crowd.update(t+.1,true);
  if(crowd.speaker!==-1)throw Error('talking over rival');
 }
 if(speakers.size!==4)throw Error('missing voice');
}
console.log('Four spectators, venue dialogue and reactions passed');
