import {Match,Skill} from '../assets/Match';
import {RivalTalk,lines} from '../assets/RivalLines';
import {chapter} from '../assets/Progression';
function check(v:boolean,msg:string){if(!v)throw Error(msg)}
const piece=(red:number)=>({red,x:0,y:0,vx:0,vy:0,fall:0,rollX:0,rollY:0,spin:0});
function run(n:number,bank=false,relay=false,edge=false,event=false){
 const m=new Match(),a=piece(0),reds=Array.from({length:5},()=>piece(1)),all=[a,...reds];
 m.use(Skill.Normal,a,all);
 if(bank)m.impact(a,null,600);
 for(let i=0;i<n;i++){
  m.impact(reds[i],relay&&i?reds[i-1]:a,900);
  if(!relay||i)reds[i].fall=1;
 }
 if(edge)a.y=473;
 m.settle(all,!event);
 return m.highlights;
}
check(run(2)[0]==='一箭双雕'&&run(3)[0]==='三连爆破'&&run(4)[0]==='横扫千军','multi');
check(run(1,true)[0]==='神仙角度'&&run(2,false,true)[0]==='借刀杀人','indirect');
check(run(0,false,false,true)[0]==='命悬一线','edge');
check(run(5).join()==='横扫千军,绝地翻盘,完美碾压','finishing shot');
check(!run(3,true,false,false,true).length&&!run(0,true).length,'exclude events and misses');
const m=new Match(),a=piece(0),r=piece(1),s=piece(1);
m.use(0,a);m.impact(r,a,800);m.impact(s,r,750);s.fall=1;
check(m.dramaticDrop(s),'relay slow motion');
s.fall=0;m.settle([a,r,s]);check(!m.highlights.length,'rescued');
m.use(0,r);m.impact(a,r,800);a.fall=1;m.settle([a,r,s]);check(!m.highlights.length,'not a player feat');
check(lines.length===chapter.length,'all rivals have lines');
const talk=new RivalTalk();
check(!!talk.react(1,1,false,0,3,false)&&!talk.react(1,2,false,1,2,false)&&!talk.react(1,7,false,0,3,false),'cooldown and repeats');
console.log('Shot highlights and rival reactions passed');

const multi=new Match(),hero=piece(0),x=piece(1),y=piece(1),pieces=[hero,x,y];
multi.lost(0);multi.use(0,hero,pieces);
multi.impact(x,hero,700);x.fall=1;
check(!multi.dramaticDrop(x),'a single ordinary drop uses normal speed');
multi.settle(pieces);
multi.use(0,y,pieces);multi.settle(pieces);
multi.use(0,hero,pieces);multi.impact(y,hero,730);y.fall=1;
check(multi.dramaticDrop(y,true),'last marble comeback beat');
multi.settle(pieces);
check(multi.highlights.join()==='绝地翻盘','comeback spans turns, no perfect after loss');
const direct=new Match(),striker=piece(0),victim=piece(1);
direct.use(0,striker);direct.impact(victim,striker,520);direct.impact(striker,null,680);victim.fall=1;
direct.settle([striker,victim]);
check(direct.highlights.join()==='完美碾压','late bank does not count');
