import {Progression,seniorSlot} from '../assets/Progression';
import {Pose,Acting} from '../assets/Acting';
const p=new Progression();
p.start();
const sequence=['同桌小胖','后排眼镜仔','扎辫子的小花','调皮阿强','六年级学长'];
for(let i=0;i<5;i++){
 if(p.opponent!==sequence[i] || p.special!==(p.opponentSlot===seniorSlot))throw Error('Opponent '+p.stage);
 p.finish('blue',()=>0);
 p.choose(p.offers[0]??-1);
}
const a=new Acting();
const seen=new Set([a.player(0,0).pose]);
a.target(0,0,55,0,1);seen.add(a.player(0,1).pose);seen.add(a.player(1,1).pose);
a.target(0,0,220,0,2);seen.add(a.player(0,2).pose);seen.add(a.player(1,2).pose);
a.shoot(0,3,0,1600);seen.add(a.player(0,3).pose);
a.drop(0,4,1);seen.add(a.player(0,4.4).pose);seen.add(a.player(1,4.4).pose);
if(seen.size!==8||Pose.Cheer!==7||Pose.Idle!==0)throw Error('Sprite order changed');
console.log('Classmates: 5 stages, 8 poses passed');
