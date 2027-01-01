import {Color,Graphics,Label} from 'cc';
import {polygon} from './Teacher';
import {Strike} from './Strike';

const ink=new Color(17,12,28),paper=new Color(255,255,232),gold=new Color(255,212,23);
const cyan=new Color(74,236,255),hot=new Color(255,65,22);
function shard(g:Graphics,x:number,y:number,a:number,r:number,len:number,w:number,color:Color){
 const u=Math.cos(a),v=Math.sin(a),px=x+r*u,py=y+r*v;
 polygon(g,color,px-v*w,py+u*w,px+len*u,py+len*v,px+v*w,py-u*w);
}
function arcs(g:Graphics,x:number,y:number,r:number,a:number,w:number){
 g.strokeColor=paper;g.lineWidth=w;
 for(let i=0;i<2;i++){
  const start=a+i*Math.PI+.73;
  g.arc(x,y,r,start,start-1.46,false);g.stroke();
 }
}

export function drawStrike(g:Graphics,label:Label,hit:Strike,showBurst=true){
 const {age,x,y,power,angle,word}=hit;
 label.node.active=!!word&&age<.32;
 if(age>=.32)return;
 const t=Math.min(1,age/.22),spread=1-(1-t)**3;
 const color=word==='铛!'?cyan:word==='轰!'?hot:gold;
 if(showBurst&&t<1){
  arcs(g,x,y,(9+spread*74)*(.42+power),angle,1+4*power*(1-t));
  const size=(.28+.85*power)*Math.min(1,.56+age*19,Math.max(0,(.145-age)*14));
  if(size>0){
   const star=(r:number,c:Color)=>{
    g.fillColor=c;
    for(let i=0;i<18;i++){
     const a=angle+i*Math.PI/9,d=r*size*(i%2?.43:i%6===0?1.27:.85);
     const u=x+d*Math.cos(a),v=y+d*Math.sin(a);
     if(i)g.lineTo(u,v);else g.moveTo(u,v);
    }
    g.close();g.fill();
   };
   star(48,ink);star(40,color);star(26,paper);
  }
  // Two fans flare sideways from the contact normal, leaving the flight path clear.
  if(power>.28)for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j++){
   const a=angle+i*(1.45+j*.47)+.08*j*i*t;
   const r=(29+spread*(j?63:89))*power,len=(j?52:91)*power*(1-t);
   shard(g,x,y,a,r,len,7*power*(1-t),ink);
   shard(g,x,y,a,r+2,len*.79,4*power*(1-t),j?paper:color);
  }
 }
 if(label.node.active){
  const s=(.55+.53*power)*Math.min(1,.45+age*19,(.32-age)*10)*(1+.18*Math.sin(Math.min(1,age/.13)*Math.PI));
  label.node.setPosition(x+(x>470?-73:73),Math.min(284,y+83+age*155));
  label.node.setScale(s,s,1);label.string=word;label.color=color;
 }
}

// A slanted panel closes around the play. Speed lines converge on the moving marble.
export function drawCloseUp(g:Graphics,width:number,height:number,x:number,y:number,age:number,focus:number,red:boolean){
 g.clear();
 if(focus<=0)return;
 const w=width/2,h=height/2,accent=red?hot:cyan;
 if(age<.45){
  const a=age*6,r=54+age*126;
  arcs(g,x,y,r,a,6*(1-age/.45));
  // A pair of inked glints peel away from the glass at the rim.
  for(let i=0;i<2;i++){
   const rad=a+Math.PI*(i+.5),u=x+r*Math.cos(rad),v=y+r*Math.sin(rad);
   const k=Math.sin(Math.PI*age/.45)*(i?14:21);
   for(const c of [ink,gold]){
    const s=c===ink?k:k*.7;
    polygon(g,c,u,v+s*1.35,u+s*.23,v+s*.24,u+s,v,u+s*.23,v-s*.24,
     u,v-s*1.35,u-s*.23,v-s*.24,u-s,v,u-s*.23,v+s*.24);
   }
  }
 }
 for(let i=0;i<56;i++){
  const edge=i%4,p=(Math.floor(i/4)+.5+.23*Math.sin(i*17))/7-1;
  const u=edge<2?(edge?w:-w):p*w,v=edge<2?p*h:edge===2?h:-h;
  const dx=x-u,dy=y-v,d=Math.hypot(dx,dy);
  if(d<105)continue;
  const fraction=(.11+.19*((i*37%23)/23)+.055*Math.sin(age*34+i))*focus;
  const len=Math.min(d-96,d*fraction),a=Math.atan2(dy,dx);
  shard(g,u,v,a,-12,len+12,(i%3?4:10)*focus,ink);
  if(i%3===0)shard(g,u,v,a,-6,len*.85+6,4*focus,i%9?paper:accent);
 }
 for(let sign=-1;sign<=1;sign+=2){
  const inset=focus*Math.max(.34,Math.min(1,(h-sign*y-54)/73));
  const edge=sign*h,l=edge-sign*40*inset,r=edge-sign*73*inset;
  polygon(g,ink,-w,edge,w,edge,w,r,-w,l);
  polygon(g,paper,-w,l,w,r,w,r-sign*4*focus,-w,l-sign*2*focus);
  polygon(g,accent,-sign*w,edge,sign*w*.46,edge-sign*32*inset,-sign*w,edge-sign*23*inset);
 }
}
