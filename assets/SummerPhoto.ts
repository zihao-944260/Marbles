import {chapter} from './Progression';

// Reserve the middle two seats for the player and the last opponent.
// When playing as the boss, the original hero joins him for the photo.
export function photoRows(player:number,available:(id:number)=>boolean){
 const king=chapter.length;
 const lead=player===king?0:player;
 const friends=Array.from({length:king},(_,id)=>id).filter(id=>id!==lead&&available(id));
 const side=Math.min(3,Math.floor(friends.length/3));
 const back=friends.splice(0,Math.ceil((friends.length-2*side)/2));
 const middle=friends.splice(0,friends.length-2*side);
 friends.splice(side,0,lead,king);
 return [back,middle,friends];
}

export const shutter=4.65,endingDuration=7.8;
export function ease(t:number){
 const k=Math.max(0,Math.min(1,t));
 return k*k*(3-2*k);
}
export function photoTime(t:number){
 const pull=ease((t-2.12)/1.36),print=ease((t-shutter)/.72);
 return {pull,print,flash:ease((t-shutter+.06)/.06)*(1-ease((t-shutter)/.32)),
  fade:1-ease(t/.33)+ease((t-endingDuration+.32)/.32)};
}
