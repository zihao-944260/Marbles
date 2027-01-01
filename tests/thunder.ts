import {Voltage,discharge} from '../assets/Thunder';
function check(ok:boolean,message:string){if(!ok)throw Error(message)}
function sample(state:Voltage,detail=false){
 let segments=0;
 discharge(state,detail,p=>[...p,1],(a,b,w0,w1,g0,g1,color)=>{
  check([...a,...b,w0,w1,g0,g1,color].every(Number.isFinite),'finite lightning geometry');
  check(w0>0&&w1>0&&g0>=0&&g1>=0,'valid stroke');
  segments++;
 });
 return segments;
}
const v=new Voltage();
const idle=sample(v);
check(idle>0&&sample(v,true)>idle,'both detail levels animate');
v.advance(.05,1);
check(v.power===1&&v.age<0&&sample(v)>idle,'aim energises the core');
v.advance(.05,0);
check(!v.power&&!v.burst&&v.age<0,'cancel without firing');
v.fire(.25);
const weak=v.burst;
v.fire(1);
check(v.burst>weak&&v.burst===1,'shot strength follows pull');
let peak=0;
for(let i=0;i<100;i++){
 v.advance(1/60,0);
 peak=Math.max(peak,sample(v));
 check(sample(v,true)<5200,'case fits the arc mesh');
}
check(peak>idle&&peak+6*idle<5200,'one shot and six other marbles fit the arc mesh');
check(v.age===-1&&!v.power&&!v.burst,'discharge ends');
v.fire(1);v.reset(3);
check(v.age===-1&&v.phase>0&&!v.power&&!v.burst,'reset clears the previous shot and offsets idle motion');
