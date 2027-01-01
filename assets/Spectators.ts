import {Venue,venues} from './Dynamics';

const drops=['出界啦！','掉下去了！','哎呀呀！','快捡球！'];
const cheers=['角度真刁！','漂亮！','我都看呆了！','再来一杆！',
 '辣条归你！','算得真准！','接得住吗？','好险好险！','这手够稳！',
 '够辣！','汽水都晃了！','值得收藏！','有劲儿！','这球值了！',
 '世界波！','再跳一个！','快得看不清！','好球！','满分！',
 '真带劲！','大家鼓掌！','这手真巧！','踩准拍了！','有点本事！'];
const asides=['分我颗球呗！','看看这条线！','手别抖呀！','我没碰桌子！','别急，慢慢来！',
 '来根辣条？','汽水谁的？','换张卡吗？','给我留个位！','冰棍还剩俩！',
 '传我传我！','一二，预备！','等我喊开始！','注意卡位！','都看仔细了！',
 '挤挤，借个光！','来这边看！','树荫挪啦！','跟上节拍！','扇子借你！'];
const chatter:Record<Venue,string[]>={
 classroom:['铃还没响吧？','让我也瞧瞧！','嘘，小点声！','下局带我！'],
 shop:['冰棍要化啦！','汽水先放着！','我请吃辣条！','别碰倒汽水！'],
 court:['小心水坑！','加油加油！','鞋带系紧啦！','我来当裁判！'],
 yard:['树下真凉快！','别吵醒猫呀！','瓜给我留块！','打完吃西瓜！']
};

export class Sidelines {
 private next=0;
 private cursor=0;
 private used=new Set<string>();
 private until=0;
 private lastHit=-10;
 private lastDrop=-10;
 speaker=-1;
 line='';
 private idle:string[];
 private hits:string[];
 constructor(venue:Venue,start:number,stage:number){
  this.next=start+2.8;
  this.cursor=stage%4;
  const first=venues.indexOf(venue)*5;
  this.idle=[...chatter[venue],...asides.slice(first,first+5)];
  this.hits=[...cheers.slice(0,4),...cheers.slice(4+first,9+first)];
 }
 hit(t:number){this.lastHit=t}
 drop(t:number){this.lastDrop=t}
 update(t:number,quiet:boolean){
  if(quiet){this.until=0;this.speaker=-1;return}
  if(t<this.until)return;
  this.speaker=-1;
  if(t<this.next)return;
  const drop=t-this.lastDrop<.85,hit=t-this.lastHit<.55;
  const lines=drop?drops:hit?this.hits:this.idle;
  for(let k=0;k<lines.length;k++){
   const line=lines[(this.cursor+k)%lines.length];
   if(this.used.has(line))continue;
   this.speaker=this.cursor;this.line=line;this.used.add(line);
   this.cursor=(this.cursor+1)%4;this.until=t+1.45;this.next=t+4.8;
   return;
  }
  this.next=t+.35;
 }
}
