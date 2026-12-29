import {storyBeats,openingTime,journeyTime,handover} from '../assets/StoryBeats';

const expected=['school-bell paper-snap paper-snap stamp','paper-snap glide glide glide','cap-pop puddle','dribble dribble melon-thud'];
expected.forEach((list,i)=>{
 for(const dt of [.016,.041,.21,.56]){
  const keys:string[]=[];
  for(let t=0;t<(i?journeyTime:openingTime);t+=dt)storyBeats(i,t,t+dt,key=>keys.push(key));
  if(keys.join(' ')!==list)throw Error('Cue count at '+dt+' in story '+i);
 }
});
const after:string[]=[];
storyBeats(3,handover,journeyTime,key=>after.push(key));
if(after.join(' ')!=='melon-thud')throw Error('Last bounce must play after venue change');
console.log('Opening and three chapter cue timelines passed');
