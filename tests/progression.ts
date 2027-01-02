import {Progression,boxSlots,marbles,upgrades,rare,legend} from '../assets/Progression';
import {Match,Skill} from '../assets/Match';
function check(ok:boolean,message:string){if(!ok)throw Error(message)}
const data:Record<string,string>={};
const storage={getItem:(key:string)=>data[key],setItem:(key:string,value:string)=>{data[key]=value}};
const collection='marbles.collection.v1',adventure='marbles.adventure.v1';
const removed=['glass','green','milk','rainbow','night','lava','dragon'];
check(marbles.length===8&&marbles[6].id==='shark'&&marbles[5].id==='thunder'&&marbles[4].id==='melon'&&marbles[3].id==='storm'&&marbles[2].id==='orange'&&marbles[0].id==='cat'&&marbles[1].id==='cyclone','stable collection slots');
check(boxSlots.length===8&&boxSlots[7].id==='phantom','phantom in last slot');
const preview=new Progression(storage);
check(preview.availableCount===4&&preview.canEquip('phantom')&&preview.canEquip('shark')&&preview.canEquip('thunder')&&preview.equipped==='cat'&&!preview.equip('cyclone'),'first launch locked');
{
 const existing=JSON.stringify({best:12,equipped:'orange',owned:['cat','cyclone','orange']});
 data[collection]=existing;
 const before=new Progression(storage);
 check(before.equipped==='orange'&&before.unlocked===10&&before.canEquip('thunder')&&data[collection]===existing,'no automatic re-equip or save rewrite');
 check(before.equip('thunder'),'free thunder');
 const after=new Progression(storage);
 check(after.equipped==='thunder'&&after.availableCount===6&&after.best===12&&!after.canEquip('storm')&&after.unlocked===10,'thunder persists without granting adventure progress');
 check(after.equip('shark')&&new Progression(storage).equipped==='shark','shark persists');
 check(after.equip('phantom')&&new Progression(storage).equipped==='phantom','phantom persists');
 delete data[adventure];
}
for(const id of removed){
 data[collection]=JSON.stringify({best:17,owned:removed,equipped:id});
 const migrated=new Progression(storage);
 check(migrated.equipped==='cat'&&migrated.owned.join(',')==='cat,thunder,shark,phantom'&&!migrated.equip(id),'retired design: '+id);
 migrated.save();
 const saved=JSON.parse(data[collection]);
 check(saved.best===17&&saved.equipped==='cat'&&saved.owned.join(',')==='cat,thunder,shark,phantom','save retains record and all starters');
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
check(p.availableCount===5&&p.equip('cyclone')&&new Progression(storage).equipped==='cyclone','permanent reward');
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
check(!p.reward&&p.owned.length===5&&p.lives===3,'no double reward, capped lives');
data[collection]=JSON.stringify({best:-4,owned:['fake','cat','cat'],equipped:'fake'});data[adventure]='{invalid';
const sanitized=new Progression(storage);check(sanitized.best===0&&sanitized.owned.join(',')==='cat,thunder,shark,phantom'&&!sanitized.resumable,'save validation');
const bad=new Progression({getItem:()=>null,setItem:()=>{throw Error('full')}});bad.start();bad.finish('blue');check(bad.saveFailed&&bad.wins===1,'storage errors do not abort progression');
const match=new Match(0,{fire:2,steel:1});match.rage.fill(60);
check(match.available(0,Skill.Fire)&&match.needed(0,Skill.Steel)===20,'independent skill discounts');
check(match.needed(1,Skill.Fire)===40&&match.needed(1,Skill.Steel)===40,'enemy costs unaffected');


// Old pending rewards and live loadout changes keep unrelated cards untouched.
const card=(id:string)=>upgrades.findIndex(u=>u.id===id);
p.start();p.finish('blue');
p.offers=['fire','again','steel'].map(card);p.save();
data[collection]=JSON.stringify({...JSON.parse(data[collection]),loadout:[Skill.Ghost,Skill.Steel]});
p=new Progression(storage);
check(p.offers[0]!==card('fire')&&p.offers[1]===card('again')&&p.offers[2]===card('steel'),'repair saved fire card only');
const kept=p.offers[0];
p.equipSkills([Skill.Ghost,Skill.Thunder]);
check(p.offers[0]===kept&&p.offers[1]===card('again')&&p.offers[2]!==card('steel'),'replace steel only');
for(let a=1;a<=6;a++)for(let b=a+1;b<=6;b++)for(const takeRare of [true,false]){
 p.start();p.equipSkills([a,b]);
 for(let win=1;win<20;win++){
  p.finish('blue',()=>0);
  const cards=p.offers.slice();
  check(cards.length===3&&new Set(cards).size===3,'three different cards');
  for(const i of cards){
   const id=upgrades[i].id;
   if(id==='fire'||id==='blast')check(p.loadout.includes(Skill.Fire),'fire equipped');
   if(id==='steel'||id==='anvil')check(p.loadout.includes(Skill.Steel),'steel equipped');
  }
  if(win===19&&a>2&&takeRare)check(cards.some(i=>i>=legend),'last distinct card fallback');
  if(win===15&&a>2){
   check(cards.filter(i=>i>=legend).length===2,'all remaining legendary cards');
   check(cards.some(i=>takeRare?i<rare:i>=rare&&i<legend),'best available fallback');
  }
  p=new Progression(storage);p.resume();
  check(p.offers.join()===cards.join(),'pending cards stable after reload');
  check(p.choose(cards.find(i=>takeRare?i>=rare:i<rare)??cards[0]),'can continue');
 }
}
p.start();p.equipSkills([Skill.Ghost,Skill.Thunder]);
p.wins=17;
p.levels={power:3,aim:3,friendly:2,again:1,revenge:1,bank:1,start:1,last:1,extra:1,double:1,revive:1,fuel:1};
p.finish('blue');
check(p.offers.length===3&&new Progression(storage).offers.join()===p.offers.join(),'stage 18 fallback persists');
p.choose(p.offers.find(i=>i>=legend)!);p.finish('blue');
p=new Progression(storage);p.resume();
check(p.wins===19&&p.offers.length===2&&p.choose(p.offers[0])&&p.stage===20,'exhausted pool resumes');

for(const [slot,blocked] of [[1,'extra'],[12,'again']] as const){
 p.start();p.selectCharacter(0);p.finish('blue');
 p.offers=[card('power'),card(blocked),card('aim')];
 check(p.selectCharacter(slot)&&!p.offers.includes(card(blocked)),'replace duplicate passive '+blocked);
 check(p.offers[0]===card('power')&&p.offers[2]===card('aim'),'keep unrelated choices');
 p.offers[1]=card(blocked);p.save();
 p=new Progression(storage);
 check(!p.offers.includes(card(blocked))&&p.offers.length===3,'repair old passive reward');
 for(const roll of [0,.999]){
  p.start();
  for(let win=1;win<20;win++){
   p.finish('blue',()=>roll);
   const cards=p.offers.slice();
   check(!cards.includes(card(blocked))&&cards.length>=2,'valid passive pool '+win);
   p=new Progression(storage);p.resume();
   check(p.offers.join()===cards.join()&&p.choose(cards.find(i=>i>=rare)??cards[0]),'restore passive run '+win);
  }
 }
}
p.start();p.selectCharacter(0);
for(const [id,expected] of Object.entries({power:'115% → 130%',aim:'730 → 980',defense:'12% → 24%',magnet:'1 颗 → 2 颗',friendly:'×2 → ×3',fire:'80 → 60',steel:'80 → 60'})){
 p.levels[id]=1;
 check(p.upgradePreview(card(id))===expected&&p.levels[id]===1,'preview '+id);
}
p.selectCharacter(2);
check(p.upgradePreview(card('aim'))==='980 → 1230','include stackable aim passive');
p.selectCharacter(9);
check(p.upgradePreview(card('defense'))==='30% → 42%','include passive guard');

const badgeData:Record<string,string>={};
const badgeStore={getItem:(k:string)=>badgeData[k],setItem:(k:string,v:string)=>{badgeData[k]=v}};
let run=new Progression(badgeStore);
run.start();
for(let win=1;win<=6;win++){
 run.finish('blue',()=>.25);
 run.choose(run.offers[0]);
}
run=new Progression(badgeStore);
check(run.unreadClassmates.join()==='1,2,3,4,5,6'&&run.unreadMarbles.join()==='cyclone','unlocks persist');
run.readPage(0);
run=new Progression(badgeStore);
check(run.unreadClassmates.join()==='6'&&run.unreadMarbles.length===1,'only viewed chapter cleared');
run.readCollection();run.start();
for(let win=1;win<=5;win++){run.finish('blue');run.choose(run.offers[0])}
run=new Progression(badgeStore);
check(run.unreadClassmates.join()==='6'&&!run.unreadMarbles.length,'repeat wins do not restore badges');
run.readPage(1);
run=new Progression(badgeStore);
check(!run.unreadClassmates.length,'all pages viewed');
run.start();run.levels={fire:2,steel:1};run.leave();
check(run.skillCost(Skill.Fire)===60&&run.skillCost(Skill.Steel)===80&&run.skillCost(Skill.Ghost)===80,'suspended adventure costs');
run.resume();run.lives=1;run.finish('red');run.leave();
check(run.skillCost(Skill.Fire)===100&&run.skillCost(Skill.Steel)===100,'completed run discounts removed');
console.log('Progression passed');
