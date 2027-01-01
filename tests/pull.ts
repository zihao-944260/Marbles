import {Pull,cancelRadius,fullPull} from '../assets/Pull';
const p=new Pull();
function check(ok:boolean){if(!ok)throw Error('pull value '+p.value)}
function move(dx:number,dy:number,x=0,y=0){return p.move(x,y,dx,dy,1672,941)}
check(!move(0,cancelRadius)&&p.value===0&&!p.extended);
check(!move(0,(fullPull+cancelRadius)/2)&&p.value===.5);
check(move(fullPull,0)&&p.value===1);
check(!move(0,210)&&p.value===1);
check(!move(0,0)&&p.extended&&p.value===0);
check(!move(0,-200)&&p.value===1);
for(const s of [-1,1]){
 p.reset();check(move(0,-80*s,0,370*s)&&p.value===1);
 check(!move(80,0,0,370*s)&&p.value===1);
 check(!move(50,0,0,370*s)&&p.value<1);
 p.reset();check(move(-85*s,0,730*s)&&p.value===1);
 p.reset();check(!move(85*s,0,730*s)&&p.value<.5);
 p.reset();check(move(80*s,80*s,-740*s,-380*s)&&p.value===1);
}
console.log('Pull edges, corners, full-power rotation, one-shot feedback and cancellation passed');
