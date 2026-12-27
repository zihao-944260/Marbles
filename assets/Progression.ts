// IDs are permanent save slots. Changing the artwork must not reset ownership.
export const marbles=[
 {id:'glass',name:'晴空玻璃珠',rarity:'普通',wins:0},
 {id:'green',name:'潮汐浪花',rarity:'普通',wins:1},
 {id:'milk',name:'牛奶糖珠',rarity:'普通',wins:3},
 {id:'cat',name:'金色猫眼',rarity:'稀有',wins:5},
 {id:'rainbow',name:'极光帷幕',rarity:'稀有',wins:10},
 {id:'night',name:'夜光星河',rarity:'史诗',wins:15},
 {id:'lava',name:'紫电惊雷',rarity:'史诗',wins:20},
 {id:'dragon',name:'金焰日蚀',rarity:'传说',wins:25},
];
export const upgrades=[
 {id:'power',name:'大力出奇迹',desc:'最大击发力度 +15%',max:3},
 {id:'aim',name:'神射手',desc:'瞄准线延长 250 单位',max:3},
 {id:'fire',name:'火力全开',desc:'烈焰弹怒气需求 -20 点',max:2},
 {id:'steel',name:'重铁专家',desc:'重铁弹怒气需求 -20 点',max:2},
 {id:'magnet',name:'磁铁体质',desc:'每局救回弹珠 +1 颗',max:3},
 {id:'friendly',name:'好人缘',desc:'同学送珠概率提升',max:2},
 {id:'defense',name:'铁壁防守',desc:'受到的撞击力 -12%',max:3},
];
export type Upgrade=typeof upgrades[number]['id'];
export type Storage={getItem(key:string):string|null,setItem(key:string,value:string):void};
// Free equipment for this build. Keep earned milestones separate in the save.
export const allSkinsOpen=true;
export class Progression {
 best=0;owned=['glass'];equipped='glass';saveFailed=false;
 active=false;wins=0;phase:'battle'|'choice'|'ended'='battle';
 levels:Record<string,number>={};offers:number[]=[];reward='';
 constructor(private storage?:Storage,readonly openCollection=allSkinsOpen){
  try{
   const data=JSON.parse(storage?.getItem('marbles.collection.v1')||'{}');
   if(Number.isSafeInteger(data.best)&&data.best>=0)this.best=data.best;
   if(Array.isArray(data.owned))this.owned=marbles.filter(m=>m.id==='glass'||data.owned.includes(m.id)).map(m=>m.id);
   if(this.canEquip(data.equipped))this.equipped=data.equipped;
  }catch{}
 }
 save(){try{this.storage?.setItem('marbles.collection.v1',JSON.stringify({best:this.best,owned:this.owned,equipped:this.equipped}));this.saveFailed=false}catch{this.saveFailed=true}}
 get availableCount(){return this.openCollection?marbles.length:this.owned.length}
 canEquip(id:string){return this.openCollection?marbles.some(m=>m.id===id):this.owned.includes(id)}
 equip(id:string){if(!this.canEquip(id))return false;this.equipped=id;this.save();return true}
 start(){this.active=true;this.wins=0;this.phase='battle';this.levels={};this.offers=[];this.reward=''}
 leave(){this.active=false;this.phase='ended'}
 get stage(){return this.wins+1}
 get special(){return this.stage%3===0}
 get opponent(){return this.special?'六年级学长':['同桌小胖','后排眼镜仔','隔壁班班长','体育委员'][this.wins%4]}
 get power(){return 1+.15*(this.levels.power||0)}
 get aim(){return 480+250*(this.levels.aim||0)}
 get saves(){return this.levels.magnet||0}
 get friendly(){return this.levels.friendly||0}
 get shield(){return Math.min(1,.12*(this.levels.defense||0))}
 finish(result:'blue'|'red'|'draw',random=Math.random){
  if(!this.active||this.phase!=='battle')return;
  this.reward='';
  if(result!=='blue'){this.phase='ended';return}
  this.wins++;this.best=Math.max(this.best,this.wins);
  const earned=marbles.filter(m=>m.wins<=this.wins&&!this.owned.includes(m.id));
  earned.forEach(m=>this.owned.push(m.id));
  if(!this.openCollection)this.reward=earned.map(m=>m.name).join('、');
  this.offers=upgrades.map((_,i)=>i).filter(i=>(this.levels[upgrades[i].id]||0)<upgrades[i].max);
  for(let i=this.offers.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[this.offers[i],this.offers[j]]=[this.offers[j],this.offers[i]]}
  this.offers=this.offers.slice(0,3);this.phase='choice';this.save();
 }
 choose(index:number){
  if(this.phase!=='choice')return false;
  if(this.offers.length){if(!this.offers.includes(index))return false;const id=upgrades[index].id;this.levels[id]=(this.levels[id]||0)+1}
  else if(index!==-1)return false;
  this.phase='battle';return true;
 }
}
