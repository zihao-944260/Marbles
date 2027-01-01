import {Color,Graphics,Label} from 'cc';
import {names,Skill} from './Match';

const ink=new Color(16,12,25),paper=new Color(255,250,226),gold=new Color(255,216,38);
const blue=new Color(18,104,239),ruby=new Color(232,31,62),ice=new Color(92,236,255);
const orange=new Color(255,103,18),steel=new Color(91,119,165),shadow=new Color(40,42,69);
const dim=new Color(18,13,32,148),gray=new Color(194,193,206),mint=new Color(64,214,150);
export const skillX=[1425,1581],skillY=854;

// Local coordinates let both sides share the same cut-paper silhouette.
function brush(g:Graphics,x:number,y:number,sx:number,sy:number){
 const cut=(c:Color,...p:number[])=>{
  g.fillColor=c;g.moveTo(x+p[0]*sx,y+p[1]*sy);
  for(let i=2;i<p.length;i+=2)g.lineTo(x+p[i]*sx,y+p[i+1]*sy);
  g.close();g.fill();
 };
 const dot=(c:Color,u:number,v:number,r:number)=>{
  g.fillColor=c;g.circle(x+sx*u,y+sy*v,sy*r);g.fill();
 };
 return {cut,dot};
}

export function marbleCount(g:Graphics,label:Label,side:number,x:number,y:number,n:number,total:number,active:boolean,space:number){
 const dir=side?-1:1,team=side?ruby:blue,shine=side?orange:ice;
 // Compress only the tail near the WeChat capsule, keeping the portrait and number legible.
 const k=Math.max(.68,Math.min(1,space/382));
 const {cut,dot}=brush(g,x,y,dir*k,1);
 cut(team,43,-66,73,51,382,30,318,11,369,4,236,-54);
 cut(ink,50,-55,68,64,359,46,302,18,362,17,304,-17,348,-18,289,-56);
 cut(paper,57,-49,73,58,338,42,278,13,343,12,284,-22,329,-23,286,-50);
 cut(ink,62,-45,78,52,316,38,255,8,323,7,265,-27,310,-28,282,-45);
 cut(team,67,-12,82,45,294,34,235,4,302,3,267,-15);
 dot(ink,103,14,23);dot(team,103,14,19);dot(shine,101,17,15);dot(paper,95,23,6);
 cut(ink,121,24,130,33,141,22,152,33,161,24,150,13,161,2,152,-7,141,4,130,-7,121,2,132,13);
 cut(paper,126,24,130,28,141,17,152,28,156,24,145,13,156,2,152,-2,141,9,130,-2,126,2,137,13);
 label.string=String(n);label.node.setPosition(x+dir*192*k,y+15);
 label.node.angle=dir*4;label.node.setScale(k,1,1);label.color=active?gold:paper;
 for(let j=0;j<2;j++){
  const a=215+j*20;
  cut(active?gold:paper,a,29,a+14,28,a+23,13,a+4,-6,a-10,-6,a+9,13);
 }
 for(let i=0;i<total;i++){
  const u=total===1?173:90+i*166/(total-1);
  dot(i<n?team:shadow,u,-30,12);
  if(i<n){dot(shine,u-1,-29,8);dot(paper,u-4,-25,3)}
 }
 if(active)cut(gold,261,33,299,59,289,40,324,43,270,15,282,33);
}

export const utilityX=[91,247];
export function utilityTile(g:Graphics,x:number,y:number,reset:boolean,k:number,pressed:boolean){
 const {cut,dot}=brush(g,x,y,k,k);
 const accent=reset?gold:ice;
 tileFrame(cut,dot,reset?orange:steel,pressed);
 if(reset){
  // Open circular arrow, with the arrowhead pointing back toward the start.
  const arc:number[]=[];
  for(const r of [37,19])for(let j=0;j<=24;j++){
   const a=(.91-(r===37?j:24-j)*1.68/24)*Math.PI;
   arc.push(1+r*Math.cos(a),13+r*Math.sin(a));
  }
  cut(ink,...arc);
  cut(ink,-51,44,-50,1,-7,16);
  cut(gold,-46,35,-45,7,-17,17);
  cut(paper,-13,38,4,47,22,39,8,39);
 }else{
  const teeth:number[]=[];
  for(let j=0;j<32;j++){
   const a=(j+.5)*Math.PI/16,r=j%4<2?37:28;
   teeth.push(r*Math.cos(a),13+r*Math.sin(a));
  }
  cut(ink,...teeth);dot(ice,0,13,22);dot(ink,0,13,13);dot(paper,-9,27,4);
 }
 tileCaption(cut,accent);
}

export function statsTile(g:Graphics,x:number,y:number,k:number,pressed:boolean){
 const {cut,dot}=brush(g,x,y,k,k);
 tileFrame(cut,dot,mint,pressed);
 // Three ascending bars read as "stats / attributes".
 for(const [x0,h] of [[-30,24],[-8,32],[14,40]] as [number,number][]){
  const y0=40-h;
  cut(ink,x0,y0,x0+12,y0,x0+12,40,x0,40);
  cut(mint,x0+3,y0+3,x0+9,y0+3,x0+9,37,x0+3,37);
 }
 tileCaption(cut,mint);
}

type Brush=ReturnType<typeof brush>;
function tileFrame(cut:Brush['cut'],dot:Brush['dot'],color:Color,selected:boolean){
 cut(ink,-76,-64,-56,55,-70,49,-40,73,75,64,54,-22,74,-19,44,-72);
 cut(selected?gold:paper,-69,-59,-48,63,-54,60,-39,67,68,59,46,-28,63,-26,41,-66);
 cut(color,-62,-53,-37,61,61,53,35,-59);
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)dot(ink,35+i*7-j*2,44-j*8,1+i*.6);
}
function tileCaption(cut:Brush['cut'],accent:Color){
 cut(ink,-78,-61,-65,-24,68,-19,47,-67);
 cut(accent,-66,-56,-65,-50,49,-57,44,-62);
}

// Draw on the animated layer, leaving the scoreboard and skill artwork cached.
export function readySkill(g:Graphics,x:number,y:number,press:number,t:number){
 const k=1-.12*press,pulse=.5+.5*Math.sin(t*4);
 const {cut}=brush(g,x,y-6*press,k,k);
 const line=new Color(92,236,255,100+Math.round(155*pulse));
 cut(line,-76,-62,-82,-65,-58,59,-41,78,76,69,74,62,-39,70,-54,54);
 cut(line,69,64,77,69,57,-20,51,-22);
 const r=7+7*pulse;
 cut(paper,53,60+r*1.45,56,63,53+r,60,56,57,53,60-r*1.45,50,57,53-r,60,50,63);
}

export function skillTile(g:Graphics,label:Label,x:number,y:number,skill:Skill,selected:boolean,
 disabled:boolean,patrol:boolean,missing:number,press:number,t:number){
 const fire=skill===Skill.Fire,accent=skillColors[skill];
 const k=1-.12*press;
 y+=(selected?9+2*Math.sin(t*7):0)-6*press;
 const {cut,dot}=brush(g,x,y,k,k);
 const frame=[-76,-64,-56,55,-70,49,-40,73,75,64,54,-22,74,-19,44,-72];
 if(selected){
  cut(ink,-81,-45,-64,3,-89,42,-43,36,-50,97,-14,70,23,101,34,67,86,79,61,24,85,-6,53,-12,66,-65,0,-53);
  cut(gold,-75,-31,-57,2,-80,37,-35,32,-44,88,-14,62,21,92,31,61,78,72,54,18,74,-2,44,-7,60,-59,0,-48);
 }
 tileFrame(cut,dot,fire?ruby:blue,selected);
 skillIcon(g,x,y,k,skill);
 if(disabled)cut(dim,...frame);
 if(selected){
  dot(ink,48,57,26);dot(gold,48,57,21);
  cut(ink,33,56,39,62,45,55,57,69,64,63,45,43);
 }
 tileCaption(cut,selected?gold:accent);
 label.string=patrol?'禁用':names[skill];
 label.color=patrol?new Color(255,114,100):missing||selected?gold:disabled?gray:paper;
 label.node.setPosition(x-5,y-40*k);label.node.setScale(k,k,1);label.node.angle=3;
}

export const skillColors=[paper,orange,ice,new Color(201,145,255),mint,gold,new Color(255,154,73)];
export function skillIcon(g:Graphics,x:number,y:number,k:number,skill:Skill){
 const {cut,dot}=brush(g,x,y,k,k);
 if(skill===Skill.Fire){
  cut(ink,-45,-15,-53,22,-35,11,-27,56,-15,37,16,66,10,31,41,45,29,21,44,13,27,-21);
  cut(orange,-40,-13,-48,14,-31,5,-25,44,-16,29,10,56,4,23,31,37,23,19,37,10,22,-19);
  cut(gold,-33,-13,-33,17,-22,9,-14,35,-5,22,16,34,9,9,28,16,17,-16);
  dot(ink,-5,1,24);dot(orange,-5,1,20);dot(gold,-8,6,14);dot(paper,-13,12,6);
  cut(ruby,-22,-3,-8,-10,12,5,7,-10,-5,-17);
 }else if(skill===Skill.Ghost){
  dot(ink,0,20,35);dot(paper,0,20,29);
  cut(ink,-35,20,35,20,42,-23,17,-12,0,-24,-17,-12,-40,-21);
  cut(paper,-29,20,29,20,34,-12,16,-5,0,-16,-16,-5,-33,-12);
  for(const x of [-12,12])dot(ink,x,19,6);
 }else if(skill===Skill.Substitute||skill===Skill.Split){
  const split=skill===Skill.Split;
  for(const x of split?[-31,31,0]:[-17,17]){
   const y=split?(x?0:34):14+x*.55,r=split?20:29;
   dot(ink,x,y,r+4);dot(x<0?paper:skillColors[skill],x,y,r);dot(ink,x-5,y+5,6);
  }
 }else if(skill===Skill.Thunder){
  cut(ink,-12,58,39,58,15,26,42,26,-31,-28,-14,9,-39,9);
  cut(gold,-8,52,28,52,3,20,24,20,-15,-10,-4,15,-28,15);
 }else{
  cut(ink,-54,-3,-36,4,-49,9,-32,13,-42,18,0,19,-12,-9);
  cut(ice,-51,9,-8,14,-8,6);
  dot(ink,1,12,38);dot(shadow,1,12,33);dot(steel,-3,16,28);
  cut(ice,-29,19,-21,34,-5,43,11,41,-10,29,-22,12);
  cut(paper,-24,27,-14,38,0,41,-13,33);
  cut(ink,-32,4,-29,-6,25,32,18,39);
  cut(ice,-31,2,-29,-2,23,33,19,36);
  dot(paper,17,1,4);dot(ink,10,-6,3);
 }
}
