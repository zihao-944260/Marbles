import {Color,Graphics,Label} from 'cc';
import {Result} from './Match';

const ink=new Color(15,11,24),cream=new Color(255,250,222),gold=new Color(255,214,36);
const orange=new Color(247,103,23),red=new Color(241,32,56),blue=new Color(24,108,239);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function finish(g:Graphics,title:Label,summary:Label,replay:Label,result:Result,
 age:number,w:number,h:number,press:number){
 const accent=result==='blue'?blue:result==='red'?red:orange;
 const pop=clamp(age/.24),zoom=1+.14*Math.sin(pop*Math.PI);
 const offset=-w*(1-pop)**3;
 g.fillColor=new Color(10,6,22,145*clamp(age/.16));g.rect(-w/2,-h/2,w,h);g.fill();
 const poly=(c:Color,p:number[],scale=1,x=0,y=0)=>{
  const u=(i:number)=>p[i]*scale+(i%2?y:x+offset);
  g.fillColor=c;g.moveTo(u(0),u(1));
  for(let i=2;i<p.length;i+=2)g.lineTo(u(i),u(i+1));
  g.close();g.fill();
 };
 const star=(x:number,y:number,r:number,c:Color,n=5)=>{
  const p:number[]=[];
  for(let i=0;i<n*2;i++){
   const a=i*Math.PI/n+.5*Math.PI,q=i%2?r*.44:r;
   p.push(Math.cos(a)*q,Math.sin(a)*q);
  }
  poly(c,p,1,x,y);
 };
 const edge=w*.55;
 poly(accent,[-edge,-162,-edge,92,512,235,432,165,edge,229,edge,35,-487,-130,-399,-86]);
 poly(cream,[-edge,-122,edge,97,edge,21,-edge,-143]);
 poly(ink,[-edge,-108,-edge,40,edge,202,edge,59]);
 for(let i=0;i<10;i++)for(let j=0;j<5;j++){
  g.fillColor=accent;g.circle(offset+464+i*18,67+i*2+j*17,2+i*.48);g.fill();
 }
 const bolt=[-484,-25,-371,62,-494,148,-355,139,-340,252,-287,182,-155,242,-203,138,-96,93,-196,37,-147,-67,-264,-38,-345,-110,-365,-23];
 poly(ink,bolt,1.07);poly(cream,bolt);poly(accent,bolt,.95,-15,4);
 const plate=[-245,14,-200,180,491,236,418,164,481,169,383,56];
 poly(cream,plate,1.05);poly(ink,plate);poly(accent,plate,.94,8,9);
 // Gold cup with open handles, faceted shadows and an enamel star.
 const cup=(c:Color,p:number[],k=1)=>poly(c,p,k*zoom,-298,82);
 for(const sign of [-1,1]){
  const handle=[57,52,110,52,102,0,52,-30,46,-6,84,7,90,34,52,34].map((v,i)=>i%2?v:v*sign);
  cup(ink,handle,1.08);cup(gold,handle);
 }
 const body=[-81,75,81,75,65,-3,45,-30,13,-46,13,-66,53,-76,58,-94,-58,-94,-53,-76,-13,-66,-13,-46,-45,-30,-65,-3];
 cup(ink,body,1.11);cup(gold,body);
 cup(orange,[48,71,79,71,63,-2,40,-29,11,-42,11,-66,-7,-66,-7,-38,31,-11]);
 cup(cream,[-69,60,-49,60,-39,-3,-53,10]);
 cup(ink,[-83,67,83,67,80,57,-80,57]);
 cup(orange,[-54,-85,54,-85,56,-94,-56,-94]);
 star(-298,82+14*zoom,37*zoom,ink);
 for(let i=0;i<15;i++){
  const t=clamp((age-.08)/.7),a=i*2.4,r=180+((i*47)%160)*t;
  star((i%2?1:-1)*(330+r*.73),72+Math.sin(a)*r-86*t*t,
   (i%3?10:24)*(1+.17*Math.sin(age*5+i)),[gold,cream,accent][i%3],4);
 }
 title.string=result==='blue'?'蓝方获胜！':result==='red'?'红方获胜！':'平局！';
 title.color=cream;title.node.angle=5;title.node.setPosition(offset+116,124);title.node.setScale(zoom,zoom,1);
 poly(ink,[-257,-57,-219,11,347,40,287,-39]);
 summary.node.setPosition(offset+39,-10);summary.node.angle=3;summary.color=cream;
 const k=1-.09*press,y=-117-9*press;
 const button=[-201,-54,-165,51,206,58,163,-50];
 poly(ink,button,1.09*k,0,y-6);poly(cream,button,1.04*k,0,y);poly(gold,button,k,0,y);
 for(const sign of [-1,1])poly(ink,[sign*119,-18,sign*142,0,sign*119,18],k,0,y);
 replay.node.setScale(k,k,1);replay.node.setPosition(offset,y);
}
