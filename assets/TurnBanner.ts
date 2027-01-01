import {Color,Graphics,Label} from 'cc';
import {Match} from './Match';

const ink=new Color(16,12,25),paper=new Color(255,250,226),gold=new Color(255,215,38);
const ruby=new Color(232,31,62),blue=new Color(18,104,239),ice=new Color(100,233,255);
const mint=new Color(87,241,171),gray=new Color(88,84,107);
export type Notice=[string,string];

export function turnBanner(g:Graphics,labels:Label[],match:Match,top:number,
 turnAge:number,eventAge:number,notice:Notice,strength:number|null){
 const [round,team,tag,detail]=labels;
 const {side,result,wind,patrolling,sweating}=match;
 const color=result?gray:side?ruby:blue;
 // Slide the two paper strips independently. Coordinates are relative to the strip center.
 let x=(side?1:-1)*76*Math.max(0,1-turnAge/.19)**3,y=top-37;
 const cut=(c:Color,...p:number[])=>{
  g.fillColor=c;g.moveTo(x+p[0],y+p[1]);
  for(let i=2;i<p.length;i+=2)g.lineTo(x+p[i],y+p[i+1]);
  g.close();g.fill();
 };
 const text=(l:Label,s:string,u:number,v:number,c:Color,angle:number)=>{
  l.string=s;l.color=c;l.node.setPosition(x+u,y+v);l.node.angle=angle;
 };
 cut(color,-302,-20,-156,25,293,16,169,-29,-215,-35,-186,-18);
 cut(ink,-256,31,235,34,209,10,252,15,193,-31,-236,-31,-211,-7,-266,-11);
 cut(paper,-239,26,223,29,197,4,232,8,188,-26,-222,-26,-201,-2,-249,-5);
 cut(ink,-230,22,4,24,-27,-22,-214,-22,-193,3,-239,0);
 cut(color,17,24,211,25,185,-2,216,1,184,-21,-14,-22);
 cut(ink,-6,32,30,34,4,5,22,7,-30,-34,-15,-3,-32,-6);
 cut(gold,-3,29,19,30,-6,0,10,2,-21,-23,-9,1,-24,-1);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  g.fillColor=ink;g.circle(x+153+i*9-j*4,y+14-j*12,1.3+i*.65);g.fill();
 }
 text(round,'第 '+match.round+' 回合',-111,1,paper,1);
 round.node.setScale(match.round>=100?.8:1,1,1);
 text(team,result?'已结束':side?'红方 AI':'蓝方 · 你',79,1,paper,1);

 let message:Notice=eventAge<1.7?notice:null;
 if(patrolling)message=['老师巡视','禁用技能 · 力度上限 60%'];
 else if(wind&&!sweating&&!message)message=[wind>0?'横风向右':'横风向左',match.stage===13?'持续整场':'剩余 '+match.windyRounds+' 回合'];
 else if(sweating)message=['手心出汗',strength===null?'看准力度松手':'看准松手 · 力度 '+strength+'%'];
 if(!message&&match.stage===17)message=['疯狂陀螺','当心高速反弹'];
 if(!message&&match.stage===19)message=['以牙还牙','复制你上次的技能'];
 if(!message&&match.stage===20)message=['越战越勇','对手力度 +'+Math.round((match.redPower-1)*100)+'%'];
 if(!message&&match.jumpSpent)message=['双摇跳已用','双杀仍可再出一杆'];
 if(!message&&match.rival)message=[match.rival.name,'对手技能 · '+match.redCost+' 怒气'];
 if(!message&&match.stage===8)message=['小心撞桌','每两回合一次'];
 if(!message&&match.stage===3)message=['老师来了','本关双方禁用技能'];
 tag.node.active=detail.node.active=!!message&&!result;
 if(!tag.node.active)return;
 const accent=wind?ice:sweating?gold:patrolling?gold:mint;
 x=(wind<0?1:-1)*92*Math.max(0,1-eventAge/.22)**3;
 y-=57;
 const w=wind?226:patrolling||sweating?290:258;
 cut(ink,-w-19,28,w+21,30,w-4,4,w+19,9,w-12,-25,-w-24,-29,-w+2,-6,-w-25,-9);
 cut(paper,-w-10,24,w+11,26,w-15,-2,w+8,3,w-16,-21,-w-14,-24,-w+14,-1,-w-17,-4);
 cut(ink,-w+15,20,w+1,22,w-26,-8,w-4,-3,w-19,-17,-w+4,-20);
 cut(accent,-w-4,20,-w+178,22,-w+159,-19,-w-5,-20,-w+26,3,-w+1,0);
 text(tag,message[0],-w+87,1,ink,1);
 text(detail,message[1],wind?85:75,1,paper,.6);
 if(wind){
  const sign=Math.sign(wind);
  x+=sign*(w+8+4*Math.sin(eventAge*7));
  cut(ink,-sign*19,27,sign*22,0,-sign*19,-28);
  cut(ice,-sign*14,18,sign*13,0,-sign*14,-18,-sign*6,0);
 }else if(patrolling){
  x-=w+20;
  g.fillColor=ink;g.circle(x,y,25);g.fill();
  g.fillColor=paper;g.moveTo(x-21,y);g.quadraticCurveTo(x,y+26,x+21,y);
  g.quadraticCurveTo(x,y-26,x-21,y);g.fill();
  x+=5*Math.sin(eventAge*3);
  g.fillColor=ruby;g.circle(x,y,10);g.fill();
  g.fillColor=ink;g.circle(x,y,5);g.fill();
 }
}
