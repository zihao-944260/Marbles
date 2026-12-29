import {Progression,boxSlots,marbles,upgrades,rare,legend} from '../assets/Progression';
import {Match,Skill} from '../assets/Match';
function check(ok:boolean,message:string){if(!ok)throw Error(message)}
const data:Record<string,string>={};
const storage={getItem:(key:string)=>data[key],setItem:(key:string,value:string)=>{data[key]=value}};
const collection='marbles.collection.v1',adventure='marbles.adventure.v1';
const removed=['glass','green','milk','rainbow','night','lava','dragon'];
check(marbles.length===5&&marbles[4].id==='melon'&&marbles[3].id==='storm'&&marbles[2].id==='orange'&&marbles[0].id==='cat'&&marbles[1].id==='cyclone','stable collection slots');
check(boxSlots.length===8&&boxSlots.slice(5).every(m=>m===null),'three empty slots retained');
const preview=new Progression(storage);
check(preview.availableCount===1&&preview.equipped==='cat'&&!preview.equip('cyclone'),'first launch locked');
for(const id of removed){
 data[collection]=JSON.stringify({best:17,owned:removed,equipped:id});
 const migrated=new Progression(storage);
 check(migrated.equipped==='cat'&&migrated.owned.join(',')==='cat'&&!migrated.equip(id),'retired design: '+id);
 migrated.save();
 const saved=JSON.parse(data[collection]);
 check(saved.best===17&&saved.equipped==='cat'&&saved.owned.join(',')==='cat','save retains record and only cat eye');
}
let p=new Progression(storage);
p.start();
for(let i=1;i<=5;i++){
 check(p.stage===i&&p.active&&p.phase==='battle','start stage '+i);
 if(i===2){
  p.finish('draw');check(p.lives===3&&p.phase==='retry','free draw');
  p.resume();p.finish('red');p.finish('red');
  check(p.phase==='retry'&&p.lives===2&&p.streak===0,'charge once');
  p.leave();p.finish('blue');check(p.wins===1,'quick match does not affect progress');
  p=new Progression(storage);p.resume();check(p.lives===2&&p.stage===2&&Object.keys(p.levels).length===1,'resume retry');
 }
 p.recordShot(i);p.finish('blue',()=>.5);p.finish('blue');
 const offers=JSON.stringify(p.offers);
 check(p.wins===i&&p.offers.length===3&&new Set(p.offers).size===3,'award once');
 check(i===5?p.offers.every(n=>n>=legend):p.offers.every(n=>n<legend)&&p.offers.filter(n=>n>=rare).length===1,'rarity');
 check(p.offers.every(n=>(p.levels[upgrades[n].id]||0)<upgrades[n].max),'no capped cards');
 check(!p.choose(99),'invalid choice');
 p.leave();p=new Progression(storage);check(!p.active&&p.resumable,'saved at home');
 p.resume();check(p.phase==='choice'&&offers===JSON.stringify(p.offers),'no reroll');
 const selected=p.offers[0];
 check(p.choose(selected)&&!p.choose(selected),'one choice');
 p=new Progression(storage);
 if(i!==5)p.resume();
}
check(p.resumable&&p.phase==='battle'&&p.stage===6&&p.lives===3&&p.drops===15&&p.record===5&&p.farthest===6&&p.best===17,'chapter result');
check(p.availableCount===2&&p.equip('cyclone')&&new Progression(storage).equipped==='cyclone','permanent reward');
const checkpoint=JSON.parse(data[adventure]).checkpoint;
check(checkpoint.lives===3&&upgrades.slice(legend).some(u=>checkpoint.levels[u.id]===1),'legend checkpoint');
p.start();
for(let i=2;i>=0;i--){
 p.finish('red');check(p.lives===i&&p.resumable===(i>0),'retry budget');
 if(i)p.resume();
}
check(p.phase==='ended'&&p.best===17&&p.farthest===6,'failure preserves records');
p.resume();check(p.power===1&&p.aim===480&&p.saves===0&&p.canEquip('cyclone')&&p.lives===3,'fresh run');
for(let i=0;i<5;i++){p.finish('blue');check(p.choose(p.offers[0]),'reclear')}
check(!p.reward&&p.owned.length===2&&p.lives===3,'no double reward, capped lives');
data[collection]=JSON.stringify({best:-4,owned:['fake','cat','cat'],equipped:'fake'});data[adventure]='{invalid';
const sanitized=new Progression(storage);check(sanitized.best===0&&sanitized.owned.join(',')==='cat'&&!sanitized.resumable,'save validation');
const bad=new Progression({getItem:()=>null,setItem:()=>{throw Error('full')}});bad.start();bad.finish('blue');check(bad.saveFailed&&bad.wins===1,'storage errors do not abort progression');
const match=new Match(0,{fire:2,steel:1});match.rage.fill(60);
check(match.available(0,Skill.Fire)&&match.needed(0,Skill.Steel)===20,'independent skill discounts');
check(match.needed(1,Skill.Fire)===40&&match.needed(1,Skill.Steel)===40,'enemy costs unaffected');
console.log('Progression passed');
