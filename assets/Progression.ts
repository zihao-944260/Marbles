import {characters} from './Characters';
import {Skill,Loadout,validLoadout,basePower,baseDefense,aimLength,rageCost} from './Match';
// IDs are permanent save slots. Changing the artwork must not reset ownership.
// Two rows of four. Empty slots keep their frames but never count as equipment.
type Marble={id:string,name:string,rarity:string,wins:number};
export const boxSlots:(Marble|null)[]=[
 {id:'cat',name:'金色猫眼',rarity:'稀有',wins:0},{id:'cyclone',name:'蓝色旋风',rarity:'史诗',wins:5},
 {id:'orange',name:'橘子汽水',rarity:'史诗',wins:10},{id:'storm',name:'暴雨之眼',rarity:'史诗',wins:15},
 {id:'melon',name:'盛夏西瓜',rarity:'传说',wins:20},{id:'thunder',name:'裂空雷暴',rarity:'传说',wins:0},
 {id:'shark',name:'爆裂鲨拳',rarity:'传说',wins:0},{id:'phantom',name:'霓虹鬼火',rarity:'传说',wins:0},
];
export const marbles=boxSlots.filter((m):m is Marble=>m!==null);
const defaultMarble=marbles[0].id;
const starterMarbles=marbles.filter(m=>m.wins===0).map(m=>m.id);
export const upgrades=[
 {id:'power',name:'大力出奇迹',desc:'最大击发力度 +15%',max:3},
 {id:'aim',name:'神射手',desc:'瞄准线延长 250 单位',max:3},
 {id:'fire',skill:Skill.Fire,name:'火力全开',desc:'烈焰弹怒气需求 -20 点',max:2},
 {id:'steel',skill:Skill.Steel,name:'重铁专家',desc:'重铁弹怒气需求 -20 点',max:2},
 {id:'magnet',name:'磁铁体质',desc:'每局救回弹珠 +1 颗',max:3},
 {id:'friendly',name:'好人缘',desc:'同学送珠概率提升',max:2},
 {id:'defense',name:'铁壁防守',desc:'受到的撞击力 -12%',max:3},
 {id:'again',name:'再来一杆',desc:'单杆击落两颗可再出手',max:1},
 {id:'revenge',name:'不甘示弱',desc:'每丢一颗额外回怒 30',max:1},
 {id:'bank',name:'借力打力',desc:'首次反弹速度 +30%',max:1},
 {id:'start',name:'开门红',desc:'每局开场怒气 +50',max:1},
 {id:'last',name:'绝地反击',desc:'仅剩一颗时力度翻倍',max:1},
 {id:'extra',name:'人多势众',desc:'随机球数关开局多一颗',max:1},
 {id:'blast',skill:Skill.Fire,name:'烈焰爆破',desc:'烈焰弹命中产生冲击波',max:1},
 {id:'anvil',skill:Skill.Steel,name:'重铁无双',desc:'重铁弹质量再翻倍',max:1},
 {id:'double',name:'双重施法',desc:'施放技能有 35% 概率保留怒气',max:1},
 {id:'revive',name:'起死回生',desc:'每场首次全灭复活一颗',max:1},
 {id:'fuel',name:'无限火力',desc:'每击落一颗额外回怒 30',max:1},
 {id:'final',name:'最后一战',desc:'最后一颗可无限用技能',max:1},
];
export type Upgrade=typeof upgrades[number]['id'];
export type Storage={getItem(key:string):string|null,setItem(key:string,value:string):void};
export const allSkinsOpen=false;
// Artwork order in classmates.jpg, after the player and before the rear poses.
export const seniorSlot=5;
export const chapters=[
 {title:'第一章',venue:'classroom',boss:'学长'},
 {title:'第二章',venue:'shop',boss:'霸主'},
 {title:'第三章',venue:'court',boss:'体育委员'},
 {title:'第四章',venue:'yard',boss:'孩子王'},
] as const;
export const chapterIndex=(stage:number)=>Math.floor((stage-1)/seniorSlot);
export const chapter=[
 {name:'放学啦',rival:'同桌小胖',count:3,accuracy:.12,rule:'双方各 3 颗，先清空对手获胜',line:'输了请我吃辣条！'},
 {name:'同桌不服',rival:'后排眼镜仔',count:4,accuracy:.012,rule:'双方各 4 颗，对手瞄得特别准',line:'我算好了，这一杆必中！'},
 {name:'老师来了',rival:'扎辫子的小花',count:0,accuracy:.09,rule:'全场禁技能，小花能救回一颗',line:'嘘，老师在门口！'},
 {name:'大扫除',rival:'调皮阿强',count:0,accuracy:.07,rule:'值日生分批清扫，小心撞桌',line:'谁把桌子撞歪了？'},
 {name:'六年级学长',rival:'六年级学长',count:0,accuracy:.018,rule:'学长开局满怒气，可直接放技能',line:'听说你最近挺厉害？'},
 {name:'买瓶汽水',rival:'辣条小王子',count:0,accuracy:.055,rule:'对手积攒怒气的速度提高 50%',line:'越辣越来劲！'},
 {name:'瓶盖危机',rival:'汽水妹',count:0,accuracy:.025,rule:'桌上有六枚瓶盖，小心借力反弹',line:'猜猜这颗会拐几道弯？'},
 {name:'谁撞桌子了',rival:'集卡少年',count:0,accuracy:.042,rule:'每两回合撞桌一次，对手随机抽卡',line:'这张稀有卡，借我点运气！'},
 {name:'零食大战',rival:'隔壁班胖虎',count:0,accuracy:.038,rule:'零食加量，对手受到的击退减少 30%',line:'想推我出界？试试看！'},
 {name:'小卖部霸主',rival:'老板家的儿子',count:0,accuracy:.018,rule:'首领开局满怒，重铁弹质量翻倍',line:'这张桌子，我说了算！'},
 {name:'雨后初晴',rival:'足球小子',count:0,accuracy:.045,rule:'远射越远越猛，世界波能震飞邻球',line:'看我的大力抽射！'},
 {name:'小心打滑',rival:'跳绳女孩',count:0,accuracy:.09,rule:'扩大水洼，双摇跳每局可用一次',line:'一、二，再来一次！'},
 {name:'狂风大作',rival:'短跑健将',count:0,accuracy:.07,rule:'冲刺无视侧风，你有 1 次额外救球',line:'追得上我的速度吗？'},
 {name:'孤军奋战',rival:'篮球队长',count:2,accuracy:.08,rule:'2 对 5，满怒开局，额外救球 2 次',line:'两颗就想赢我们全队？'},
 {name:'体育委员',rival:'体育委员',count:0,accuracy:.045,rule:'超级烈焰带冲击波，剩两颗时满怒连击',line:'哨声一响，全力出手！'},
 {name:'暑假的快乐',rival:'村口二狗',count:0,accuracy:.036,rule:'二狗近身更猛，二连崩追加冲击',line:'凑近点，敢不敢？'},
 {name:'疯狂陀螺',rival:'隔壁小芳',count:0,accuracy:.032,rule:'高速陀螺，姐妹夹击，每丢两颗补一颗',line:'转起来，看你往哪儿躲！'},
 {name:'西瓜大战',rival:'放牛娃',count:0,accuracy:.024,rule:'借障碍提速，神龙摆尾会中途转向',line:'猜猜我的球往哪拐？'},
 {name:'绝境求生',rival:'城里来的表哥',count:1,accuracy:.026,rule:'满怒 1 对 4，救球 +1，表哥会复制技能',line:'一颗球也想翻盘？'},
 {name:'全村最强',rival:'孩子王',count:0,accuracy:.012,rule:'三阶段首领，最后一颗有护盾和霸王弹',line:'赢了我，你就是孩子王！'},
];
export const bossStage=(stage:number)=>stage>0&&stage%seniorSlot===0;
const runKey='marbles.adventure.v1',collectionKey='marbles.collection.v1';
export const rare=upgrades.findIndex(u=>u.id==='again'),legend=upgrades.findIndex(u=>u.id==='blast');
type Phase='battle'|'choice'|'retry'|'ended'|'clear';
const natural=(n:number)=>Number.isSafeInteger(n)&&n>=0?n:0;
type DuelRecord={wins:number,losses:number,draws:number};
export class Progression {
 character=0;
 unlocked=0;
 readonly records=chapter.map(()=>({wins:0,losses:0,draws:0}));
 newClassmate=0;
 unreadClassmates:number[]=[];
 unreadMarbles:string[]=[];
 readPage(page:number){
  const left=this.unreadClassmates.filter(id=>chapterIndex(id)!==page);
  if(left.length!==this.unreadClassmates.length){this.unreadClassmates=left;this.save()}
 }
 readCollection(){
  if(this.unreadMarbles.length){this.unreadMarbles=[];this.save()}
 }
 skillCost(id:Skill){return rageCost(id,this.resumable?this.levels:{})}

 get playerName(){return this.character?chapter[this.character-1].rival:'蓝发带'}
 selectCharacter(slot:number){
  if(!Number.isInteger(slot)||slot<0||slot>this.unlocked)return false;
  this.character=slot;this.refreshOffers();this.save();return true;
 }
 private restoreBook(data?:{unlocked:number,character:number,records:DuelRecord[]}){
  if(!data)return;
  const count=natural(data.unlocked);
  if(count<=chapter.length)this.unlocked=Math.max(this.unlocked,count);
  this.records.forEach((record,i)=>{
   const row=data.records?.[i];
   if(!row)return;
   record.wins=natural(row.wins);record.losses=natural(row.losses);record.draws=natural(row.draws);
   if(record.wins)this.unlocked=Math.max(this.unlocked,i+1);
  });
  const slot=natural(data.character);
  if(slot<=this.unlocked)this.character=slot;
 }
 loadout:Loadout=[Skill.Fire,Skill.Steel];
 equipSkills(pair:Loadout){
  if(!validLoadout(pair))return false;
  this.loadout=[...pair];this.refreshOffers();this.save();return true;
 }
 best=0;owned=[...starterMarbles];equipped=defaultMarble;saveFailed=false;
 active=false;wins=0;phase:Phase='ended';
 levels:Record<string,number>={};offers:number[]=[];reward='';
 lives=3;farthest=0;drops=0;record=0;streak=0;
 private checkpoint:{levels:Record<string,number>,lives:number,drops:number,record:number,character:string|number}|null=null;
 constructor(private storage?:Storage,readonly openCollection=allSkinsOpen){
  try{
   const data=JSON.parse(storage?.getItem(collectionKey)||'{}');
   if(validLoadout(data.loadout))this.loadout=data.loadout;
   this.best=natural(data.best);
   if(Array.isArray(data.owned))this.owned=marbles.filter(m=>m.wins===0||data.owned.includes(m.id)).map(m=>m.id);
   this.unlocked=Math.max(...marbles.filter(m=>this.owned.includes(m.id)).map(m=>m.wins));
   this.restoreBook(data.book);
   this.unreadClassmates=chapter.map((_,i)=>i+1).filter(id=>id<=this.unlocked&&Array.isArray(data.unreadClassmates)&&data.unreadClassmates.includes(id));
   this.unreadMarbles=this.owned.filter(id=>id!==defaultMarble&&Array.isArray(data.unreadMarbles)&&data.unreadMarbles.includes(id));
   if(this.canEquip(data.equipped))this.equipped=data.equipped;
  }catch{}
  try{
   const data=JSON.parse(storage?.getItem(runKey)||'{}');
   this.farthest=natural(data.farthest)<=chapter.length?natural(data.farthest):0;
   if(data.checkpoint?.levels)this.checkpoint=data.checkpoint;
   for(const id of ['cyclone','orange','storm','melon'])if(data[id]===true&&!this.owned.includes(id))this.owned.push(id);
   if(!['battle','choice','retry','clear','ended'].includes(data.phase)||
      natural(data.wins)!==data.wins||data.wins>chapter.length||
      natural(data.lives)!==data.lives||data.lives>3||(!data.lives&&data.phase!=='ended'))return;
   if(data.phase==='clear'&&!bossStage(data.wins))return;
   if(data.wins===chapter.length&&data.phase!=='clear')return;
   const levels:Record<string,number>={};
   for(const u of upgrades)if(natural(data.levels?.[u.id]))levels[u.id]=Math.min(u.max,data.levels[u.id]);
   const picked=Object.values(levels).reduce((sum,n)=>sum+n,0);
   if(picked!==data.wins-Number(data.phase==='choice'||data.wins===chapter.length))return;
   if(data.phase==='choice'){
    if(!data.wins||!Array.isArray(data.offers)||
     (data.offers.length!==3&&!(data.wins>=18&&data.offers.length===2))||new Set(data.offers).size!==data.offers.length||
     !data.offers.every((i:number)=>Number.isInteger(i)&&upgrades[i]
      &&(levels[upgrades[i].id]||0)<upgrades[i].max))return;
    const legends=data.offers.filter((i:number)=>i>=legend).length;
    if(bossStage(data.wins)?legends<(data.wins===15?2:3):legends>(data.wins>=17?1:0))return;
    this.offers=data.offers;
   }
   // A prior save proves wins in order, but gives no reliable per-rival match counts.
   this.unlocked=Math.max(this.unlocked,data.wins,this.farthest-1,...marbles.filter(m=>this.owned.includes(m.id)).map(m=>m.wins));
   this.restoreBook(data.book);
   this.wins=data.wins;this.lives=data.lives;this.drops=natural(data.drops);this.record=natural(data.record);
   this.streak=Math.min(natural(data.streak),this.wins);
   this.levels=levels;
   // Older versions ended at an earlier boss. Continue the same run without granting another reward.
   this.phase=data.phase==='clear'&&!this.completed?'battle':data.phase;
   if(this.refreshOffers())this.save();
   if(this.resumable)this.farthest=Math.max(this.farthest,this.stage);
  }catch{}
 }
 save(){
  const book={character:this.character,unlocked:this.unlocked,records:this.records};
  const {best,owned,equipped,wins,lives,phase,offers,levels,farthest,drops,record,streak,checkpoint}=this;
  try{
   this.storage?.setItem(runKey,JSON.stringify({wins,lives,phase,offers,levels,farthest,drops,record,streak,character:this.character||'hero',book,checkpoint,cyclone:owned.includes('cyclone'),orange:owned.includes('orange'),storm:owned.includes('storm'),melon:owned.includes('melon')}));
   this.storage?.setItem(collectionKey,JSON.stringify({best,owned,equipped,book,loadout:this.loadout,unreadClassmates:this.unreadClassmates,unreadMarbles:this.unreadMarbles}));
   this.saveFailed=false;
  }catch{this.saveFailed=true}
 }
 get availableCount(){return this.openCollection?marbles.length:this.owned.length}
 canEquip(id:string){return this.openCollection?marbles.some(m=>m.id===id):this.owned.includes(id)}
 equip(id:string){if(!this.canEquip(id))return false;this.equipped=id;this.save();return true}
 get resumable(){return this.phase==='battle'||this.phase==='retry'||this.phase==='choice'}
 start(){
  this.active=true;this.wins=this.streak=this.drops=this.record=0;this.lives=3;
  this.checkpoint=null;this.newClassmate=0;this.phase='battle';this.levels={};this.offers=[];this.reward='';this.farthest=Math.max(this.farthest,1);this.save();
 }
 resume(){
  if(!this.resumable){this.start();return}
  this.active=true;
  if(this.phase==='retry'){this.phase='battle';this.save()}
 }
 leave(){this.active=false}
 get stage(){return Math.min(this.wins+1,chapter.length)}
 get group(){return chapterIndex(this.stage)}
 get current(){return chapters[this.group]}
 get venue(){return this.current.venue}
 get clearedTitle(){return chapters[chapterIndex(this.wins)]?.title}
 get stagePrize(){return marbles.find(m=>m.wins===this.stage)?.name}
 get special(){return bossStage(this.stage)}
 get bossWon(){return bossStage(this.wins)}
 get prize(){return marbles.find(m=>m.wins===this.wins)?.name}
 get completed(){return this.wins===chapter.length}
 get opponentSlot(){return this.stage}
 get level(){return chapter[this.stage-1]}
 get opponent(){return this.level.rival}
 get power(){return basePower(this.levels)}
 get aim(){return aimLength(this.levels)}
 get saves(){return this.levels.magnet||0}
 get friendly(){return this.levels.friendly||0}
 get shield(){return baseDefense(this.levels)}
 // Permanent bonuses only: no random character rolls, stage perks or conditional shots.
 upgradePreview(index:number){
  const {id,skill}=upgrades[index],bonus=characters[this.character].bonus;
  const current=this.levels[id]||0;
  const value=(level:number)=>{
   const b={...bonus,[id]:level+(bonus[id]||0)};
   if(skill)return String(rageCost(skill,b));
   switch(id){
    case 'power':return Math.round(basePower(b)*100)+'%';
    case 'defense':return Math.round(baseDefense(b)*100)+'%';
    case 'aim':return String(aimLength(b));
    case 'magnet':return b[id]+' 颗';
    case 'friendly':return '×'+(1+level);
   }
  };
  return value(current)+' → '+value(current+1);
 }
 recordShot(count:number){
  if(!this.active||this.phase!=='battle'||!count)return;
  this.drops+=count;this.record=Math.max(this.record,count);this.save();
 }
 finish(result:'blue'|'red'|'draw',random=Math.random){
  if(!this.active||this.phase!=='battle')return;
  this.reward='';this.newClassmate=0;
  const record=this.records[this.stage-1];
  if(result==='blue'){
   record.wins++;
   if(this.stage>this.unlocked){
    this.newClassmate=this.unlocked=this.stage;
    this.unreadClassmates.push(this.stage);
   }
  }else if(result==='red')record.losses++;
  else record.draws++;
  if(result!=='blue'){
   if(result==='red'){this.lives--;this.streak=0}
   this.phase=this.lives?'retry':'ended';this.save();return;
  }
  this.wins++;this.streak++;this.best=Math.max(this.best,this.streak);
  this.farthest=Math.max(this.farthest,this.stage);
  if(this.bossWon){
   if(!this.completed)this.lives=Math.min(3,this.lives+1);
   const marble=marbles.find(m=>m.wins===this.wins);
   if(marble&&!this.owned.includes(marble.id)){this.owned.push(marble.id);this.unreadMarbles.push(marble.id);this.reward=marble.name}
  }
  // The last win completes the run immediately. No twentieth card or extra life.
  if(this.completed){this.phase='clear';this.offers=[];this.save();return}
  this.phase='choice';
  this.refreshOffers(random);this.save();
 }
 // Keep valid pending cards in place when switching skills or loading an older save.
 private refreshOffers(random=Math.random){
  if(this.phase!=='choice')return false;
  const passive=characters[this.character].bonus;
  const pool=upgrades.map((_,i)=>i).filter(i=>{
   const u=upgrades[i];
   // These two effects are flags in battle. Other character bonuses stack.
   if((u.id==='again'||u.id==='extra')&&passive[u.id])return false;
   return (!u.skill||this.loadout.includes(u.skill))&&(this.levels[u.id]||0)<u.max;
  });
  const normal=pool.filter(i=>i<rare),special=pool.filter(i=>i>=rare&&i<legend);
  const legendary=pool.filter(i=>i>=legend);
  const slots=this.bossWon?[legendary,legendary,legendary]:[normal,normal,normal];
  if(!this.bossWon){
   const pos=this.offers.findIndex(i=>i>=rare&&i<legend);
   slots[pos<0?Math.floor(random()*3):pos]=special;
  }
  // At stage 15 only two generic legendaries may remain. Fill the gap by rarity.
  // Conversely, late ordinary rewards can run out of distinct non-legendary cards.
  const fallback=this.bossWon?[special,normal]:[special,normal,legendary];
  const next=this.offers.map(i=>pool.includes(i)?i:-1);
  for(let k=0;k<3;k++){
   if(next[k]>=0&&(next[k]>=legend)===this.bossWon)continue;
   for(const group of [slots[k],...fallback]){
    const choices=group.filter(i=>!next.includes(i)||next[k]===i);
    if(!choices.length)continue;
    if(!choices.includes(next[k]))next[k]=choices[Math.floor(random()*choices.length)];
    break;
   }
  }
  // Late choices can exhaust every eligible card except two multi-level upgrades.
  const available=next.filter(i=>i>=0);
  if(available.length===this.offers.length&&available.every((i,k)=>i===this.offers[k]))return false;
  this.offers=available;return true;
 }
 choose(index:number){
  if(!this.active||this.phase!=='choice'||!this.offers.includes(index))return false;
  const id=upgrades[index].id;
  this.levels[id]=(this.levels[id]||0)+1;
  this.offers=[];
  this.phase='battle';
  if(this.bossWon)this.checkpoint={levels:{...this.levels},lives:this.lives,drops:this.drops,record:this.record,character:this.character||'hero'};
  this.save();return true;
 }
}
