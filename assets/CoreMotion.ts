// Visual state only. A cancelled pull never produces a punch.
export class CoreMotion {
 clock=0;
 power=0;
 reach=0;
 age=2;
 private force=0;
 reset(slot:number){
  this.clock=slot*1.63;
  this.power=this.reach=this.force=0;
  this.age=2;
 }
 fire(charge:number){
  this.age=0;
  this.force=.63+.37*charge;
 }
 punch(strength:number){
  if(this.age<.65||strength<.45)return;
  this.age=.29;
  this.force=strength;
 }
 advance(dt:number,charge:number,flash=0){
  this.clock+=dt;
  this.age=charge>0?2:this.age+dt;
  this.power=charge||Math.max(0,this.power-dt*6);
  const u=Math.min(1,this.age/.17,(.73-this.age)/.38);
  this.reach=Math.max(flash,u>0?this.force*u*u*(3-2*u):0);
 }
}
