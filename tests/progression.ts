import {Progression,marbles,upgrades} from '../assets/Progression';
import {Match,Skill} from '../assets/Match';
function check(ok:boolean,message:string){if(!ok)throw Error(message)}
let data='';const storage={getItem:()=>data,setItem:(_key:string,value:string)=>{data=value}};
const preview=new Progression(storage);
check(preview.availableCount===marbles.length&&marbles.every(m=>preview.equip(m.id))&&!preview.equip('fake'),'all current designs available');
const saved=new Progression(storage);
check(saved.equipped==='dragon'&&saved.best===0&&saved.owned.length===1,'free equipment preserves actual wins and rewards');
check(new Progression(storage,false).equipped==='glass','restoring milestone mode validates the saved skin');
saved.start();saved.finish('blue');
check(saved.owned.includes('green')&&!saved.reward,'open collection tracks milestones without duplicate notices');
data='';
const p=new Progression(storage,false);check(p.owned.length===1&&!p.equip('dragon'),'locked skins cannot equip');
p.start();p.finish('blue',()=>.5);check(p.wins===1&&p.owned.includes('green')&&p.offers.length===3,'first win and three choices');
p.finish('blue');check(p.wins===1,'duplicate settlement ignored');
check(!p.choose(99),'forged upgrade rejected');
for(let win=1;win<25;win++){
 check(p.choose(p.offers[0]??-1),'choose valid upgrade or continue when maxed');
 p.finish('blue',()=>.2);
}
check(p.wins===25&&p.best===25&&p.owned.length===marbles.length,'all milestone rewards');
check(upgrades.every(u=>p.levels[u.id]===u.max),'upgrades capped');
check(p.choose(-1),'max-level continuation');p.finish('red');
check(p.phase==='ended'&&p.owned.length===8,'loss retains collection');
check(p.equip('dragon'),'equip unlocked');
const reload=new Progression(storage);check(reload.best===25&&reload.equipped==='dragon'&&!reload.active,'saved collection and record, session resets');
p.start();check(p.power===1&&p.aim===480&&p.wins===0,'restart resets upgrades');p.finish('draw');check(p.phase==='ended'&&p.best===25,'draw ends run without record loss');
data='{invalid';check(new Progression(storage).owned[0]==='glass','corrupt save recovery');
data=JSON.stringify({best:-4,owned:['fake','green','green'],equipped:'fake'});const sanitized=new Progression(storage);check(sanitized.best===0&&sanitized.owned.length===2&&sanitized.equipped==='glass','save validation');
const bad=new Progression({getItem:()=>null,setItem:()=>{throw Error('full')}});bad.start();bad.finish('blue');check(bad.saveFailed&&bad.owned.includes('green'),'storage errors do not abort rewards');
const match=new Match(0,{fire:2,steel:1});
match.rage.fill(60);
check(match.available(0,Skill.Fire)&&match.needed(0,Skill.Steel)===20,'independent skill discounts');
check(match.needed(1,Skill.Fire)===40&&match.needed(1,Skill.Steel)===40,'enemy costs unaffected');
console.log('Progression passed');
