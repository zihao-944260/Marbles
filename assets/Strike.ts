// Presentation runs on wall time, including the frames held at contact.
export const closeUpDuration=.76;
const clamp=(x:number)=>Math.min(1,Math.max(0,x));
function smooth(t:number){const u=clamp(t);return u*u*(3-2*u)}
export function closeUpBeat(age:number,travel=0){
 const release=smooth((age-.44)/.32);
 // A fast exit near the lens covers much more of the screen in a single tick.
 const rate=Math.min(.15,128/Math.max(1,travel));
 return {speed:rate+(1-rate)*release,focus:(1-(1-clamp(age/.19))**3)*(1-release)};
}

export class Strike {
 age=1;
 x=0;y=0;angle=0;
 power=0;
 word='';
 private hold=0;
 private recoil=0;
 private punched=false;

 reset(){
  this.age=1;this.hold=this.recoil=0;this.punched=false;
 }
 contact(v:number,opponent:boolean,prop:boolean,x:number,y:number,angle:number,word:string){
  const power=Math.min(prop ? .45 : 1,v/(prop?2400:1850));
  const heavy=opponent&&v>=1050&&!this.punched;
  // Let the first solid opposing hit cut through a cluster of smaller contacts.
  if(!heavy&&this.age<.12&&power<=this.power)return false;
  this.age=0;this.x=x;this.y=y;this.angle=angle;this.power=power;
  this.word=prop||v<760?'':word;
  this.recoil=0;
  if(heavy){
   this.punched=true;
   const force=clamp((v-1050)/1150);
   this.hold=.028+.032*force;
   this.recoil=(Math.cos(angle)<0?-1:1)*(4+6*force);
  }
  return true;
 }
 // Discard only wall time spent in hit-stop. Never fast-forward the solver on release.
 advance(seconds:number){
  const held=Math.min(this.hold,seconds);
  this.hold-=held;this.age+=seconds;
  return seconds-held;
 }
 get paused(){return this.hold>0}
 get kick(){
  return this.age<.19?this.recoil*Math.sin(this.age*86)*Math.exp(-this.age*17):0;
 }
}
