import {liftOff,touchdown,recallDuration} from './Recall';
import {Color,Graphics} from 'cc';
import {Body,R} from './Dynamics';
import {Skill} from './Match';

type Point={x:number,y:number};
type Spot=Point & {r:number};
type Project=(b:Point,r?:number)=>Spot;
type Trace={body:Body,small:boolean,points:Spot[]};
type Flash={p:Spot,at:number,skill:Skill,small:boolean,angle:number,strength:number,contact?:Point};
const tau=Math.PI*2,white=new Color(255,255,241),ink=new Color(33,16,58);
const violet=new Color(164,75,255),lilac=new Color(243,204,255),jade=new Color(20,216,156);
const mint=new Color(183,255,224),blue=new Color(35,102,255),ice=new Color(96,247,255);
const amber=new Color(255,104,13),gold=new Color(255,225,74);
export const rivalInk=[new Color(106,242,81),new Color(255,85,170),ice,amber,new Color(255,48,32),
 new Color(255,147,32),new Color(255,113,207),jade,violet,gold];
const accents=[ink,amber,ice,violet,jade,blue,amber],lights=[white,gold,white,lilac,mint,ice,gold];
const wash=accents.map(c=>new Color(c.r,c.g,c.b,68));
const echoes=[30,53,78,112].map(a=>new Color(171,96,255,a));
function dot(g:Graphics,x:number,y:number,r:number,c:Color){
 g.fillColor=c;g.circle(x,y,r);g.fill();
}
function arc(g:Graphics,p:Point,r:number,a:number,span:number,w:number,c:Color){
 g.lineWidth=w;g.strokeColor=c;g.arc(p.x,p.y,r,a,a-span,false);g.stroke();
}
function jewel(g:Graphics,x:number,y:number,a:number,l:number,w:number,c:Color){
 const u=Math.cos(a),v=Math.sin(a);
 g.fillColor=c;g.moveTo(x-u*l,y-v*l);g.lineTo(x-v*w,y+u*w);
 g.lineTo(x+u*l,y+v*l);g.lineTo(x+v*w,y-u*w);g.close();g.fill();
}
function star(g:Graphics,x:number,y:number,s:number,c:Color){
 jewel(g,x,y,1.35,s,s*.27,c);jewel(g,x,y,-.22,s*.78,s*.2,c);
}
export enum Light { Flame, Burst, Corona, Arc, Glint }
type Emit=(kind:Light,p:Spot,angle:number,length:number,power:number,phase:number)=>void;
function portal(g:Graphics,p:Spot,t:number,k:number){
 const r=p.r*k;
 dot(g,p.x,p.y,r*.93,wash[Skill.Substitute]);
 for(let i=0;i<4;i++){
  const a=i*tau/4+t*2;
  arc(g,p,r,a,1.24,8*k,jade);arc(g,p,r,a,1.17,3*k,white);
  arc(g,p,r*.74,-a,.91,3*k,mint);
  star(g,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,10*k,white);
 }
}
const hot=new Color(255,247,157);
const glassShade=new Color(70,29,9,56),glassEdge=new Color(255,246,209,227);
const facets=[new Color(244,143,24,130),new Color(255,216,98,191),new Color(255,252,230,224)];
const sparks=[new Color(255,97,12,132),new Color(255,172,46,202),new Color(255,250,182,250)];
// A fragment follows the desk plane plus ballistic lift. Compute its first
// bounce analytically so the same path is visible at different frame rates.
function scatter(g:Graphics,flash:Flash,seconds:number,project:Project){
 const {contact,angle,strength,skill,small}=flash,steel=skill===Skill.Steel;
 if(!contact)return;
 const h0=small?.6*R:R,gravity=3950,scale=.32+.68*strength;
 const count=steel?24:small?13:10;
 const normal=Math.atan2(-Math.sin(angle)/.6,Math.cos(angle));
 for(let i=0;i<count;i++){
  const seed=.5+.5*Math.sin(i*47.5+angle*3.7);
  const t=seconds-.012*seed;
  const life=(steel?.25:.31)+seed*(steel?.17:.2);
  if(t<=0||t>=life)continue;
  const a=normal+(i%2?1:-1)*(1.35+.54*Math.sin(i*2.94+seed));
  const lift=(30+360*seed)*scale,v=scale*(steel?940:490)*(.43+.56*Math.cos(i*14.7)**2);
  const down=Math.sqrt(lift*lift+2*gravity*h0),landing=(lift+down)/gravity;
  const after=Math.max(0,t-landing),rise=after*down*.35-.5*gravity*after*after;
  const h=after?Math.max(0,rise):h0+t*lift-.5*gravity*t*t;
  const d=v*(1-Math.exp(-3.1*(t-after*.63)))/3.1;
  const x=contact.x+d*Math.cos(a),y=contact.y+d*Math.sin(a);
  if(Math.abs(x)>600+.036*(y+442)||y< -442||y>480)continue;
  const point={x,y},p=project(point,h),foot=project(point,0);
  const k=Math.min(1,(life-t)*9)*(.55+.45*seed)*scale;
  if(steel){
   const dz=after?(rise<=0?0:.35*down-gravity*after):lift-gravity*t;
   const speed=v*Math.exp(-3.1*t)*(after?.37:1);
   const u=speed*Math.cos(a),w=-.6*speed*Math.sin(a)+.8*dz;
   const dir=Math.atan2(w,u),len=Math.max(1,Math.hypot(u,w)*.019)*k;
   jewel(g,p.x,p.y,dir,len,1.85*k,sparks[0]);
   jewel(g,p.x,p.y,dir,len*.76,1.12*k,sparks[t<.12?2:1]);
   if(Math.abs(t-landing)<.018)dot(g,foot.x,foot.y,2.1*k,hot);
  }else{
   const tilt=a+Math.min(t,landing+.14)*(11+seed*19);
   const cos=Math.cos(tilt),sin=Math.sin(tilt),r=(small?8:6)*k;
   const facet=Math.sin(tilt*2.7+i),w=r*(.16+.41*Math.abs(facet));
   jewel(g,foot.x,foot.y,a,r*.9,r*.28,glassShade);
   g.fillColor=facets[facet>.78?2:facet>0?1:0];
   g.moveTo(p.x+cos*r,p.y+sin*r);
   g.lineTo(p.x-sin*w,p.y+cos*w);
   g.lineTo(p.x-cos*r,p.y-sin*r);
   g.lineTo(p.x+sin*w*.65,p.y-cos*w*.65);
   g.close();g.fill();
   jewel(g,p.x,p.y,tilt,r,.71*k,glassEdge);
   if(facet>.965)star(g,p.x,p.y,1.22*r,white);
  }
 }
}

const splitInk=new Color(89,32,14,200),honey=new Color(255,166,22,205);
const splitGlow=new Color(255,142,12,80);
type Wake={points:Spot[],at:number};

// Taper both sides of a ribbon along sampled positions, even on a windy table.
function splitWake(g:Graphics,points:Spot[],head:Spot,fade:number){
 const end=points[Math.min(9,points.length-1)];
 const speed=Math.min(1,Math.hypot(end.x-head.x,end.y-head.y)/(head.r*5));
 if(speed<.16||fade<=0)return;
 const width=fade*speed*head.r;
 const strip=(offset:number,thickness:number,color:Color)=>{
  g.fillColor=color;
  for(let side=1;side>=-1;side-=2){
   for(let j=0;j<points.length;j++){
    const i=side>0?j:points.length-j-1;
    const a=points[i],b=points[Math.min(i+1,points.length-1)],c=i?points[i-1]:head;
    const dx=b.x-c.x,dy=b.y-c.y,d=Math.max(.01,Math.hypot(dx,dy));
    const k=1-i/(points.length-1),s=width*k*(offset+side*thickness)/d;
    const x=a.x-dy*s,y=a.y+dx*s;
    if(!j&&side===1)g.moveTo(x,y);else g.lineTo(x,y);
   }
  }
  g.close();g.fill();
 };
 strip(0,.84,splitGlow);strip(0,.46,honey);strip(0,.18,hot);
 for(let i=3;i<points.length;i+=4){
  const a=points[i],b=points[i-1],angle=Math.atan2(a.y-b.y,a.x-b.x);
  const r=width*(1-i/points.length),s=i===7?-1:1;
  const x=a.x-s*Math.sin(angle)*r,y=a.y+s*Math.cos(angle)*r;
  jewel(g,x,y,angle,r*.88,r*.25,gold);
  star(g,x,y,Math.min(9,r*.5),white);
 }
}

// The initial fracture is larger than a shard hit. Keep the centre clear after the flash.
function fracture(g:Graphics,p:Spot,age:number,small:boolean){
 const f=age/(small?.2:.32);
 if(f<0||f>=1)return;
 const k=1-f,r=p.r*(.55+(1-k*k)*1.85);
 if(f<.48){
  const s=p.r*(1-f/.48);
  dot(g,p.x,p.y,s*1.65,splitGlow);
  star(g,p.x,p.y,s*1.64,gold);star(g,p.x,p.y,s*1.19,white);
 }
 const count=small?5:8;
 for(let i=0;i<count;i++){
  const a=i*tau/count+.28,c=Math.cos(a),s=Math.sin(a);
  const d=r*(1+.16*(i%3)),x=p.x+d*c,y=p.y+d*s;
  const l=p.r*k*(i%2?.43:.84);
  jewel(g,x,y,a,l,l*.24,splitInk);
  jewel(g,x,y,a,l*.89,l*.17,i%2?gold:hot);
  if(i%2===0){
   arc(g,p,r*.83,a+.29,.46,7*k,amber);
   arc(g,p,r*.83,a+.29,.46,3*k,white);
  }
 }
}

// Sample on simulation ticks so a fast shot still leaves a curved trail at 30 fps.
// All coordinates are projected into the same centred HUD plane as the aim guide.
export class SkillArt{
 constructor(private project:Project,private emit:Emit){}
 private traces:Trace[]=[];
 private flashes:Flash[]=[];
 private recall:{from:Spot,to:Point,at:number,path:(age:number)=>Spot}=null;
 private fork:{p:Spot,at:number}=null;
 private wakes:Wake[]=[];
 private ticks=0;
 reset(){this.fork=null;this.wakes=[];this.traces=[];this.flashes=[];this.recall=null;this.ticks=0}
 begin(b:Body){
  this.reset();
  this.traces.push({body:b,small:false,points:[this.project(b)]});
 }
 addShards(shards:Body[],t:number){
  this.fork={p:this.project(shards[0]),at:t};
  for(const body of shards)this.traces.push({body,small:true,points:[this.project(body,.6*R)]});
 }
 sample(shards:Body[],t:number){
  const record=++this.ticks%4===0;
  for(let i=this.traces.length-1;i>=0;i--){
   const {body,small,points}=this.traces[i];
   if(body.fall||small&&!shards.includes(body)){
    if(small){
     const p=this.project(body,.6*R),old=points[0];
     points.unshift(p);
     this.wakes.push({points,at:t});
     if(!body.fall&&(body.vx||body.vy)){
      this.hit(p,t,Skill.Split,true,Math.atan2(p.y-old.y,p.x-old.x),Math.min(1,Math.hypot(body.vx,body.vy)/1350),{x:body.x,y:body.y});
     }
    }
    this.traces.splice(i,1);continue;
   }
   if(!record)continue;
   points.unshift(this.project(body,small?.6*R:R));
   if(points.length>12)points.pop();
  }
 }
 hit(p:Spot,t:number,skill:Skill,small=false,angle=0,strength=1,contact?:Point){
  if(this.flashes.length>=6)this.flashes.shift();
  this.flashes.push({p,at:t,skill,small,angle,strength,contact});
 }
 returnTo(from:Spot,to:Point,t:number,path:(age:number)=>Spot){
  this.traces=[];this.recall={from,to,at:t,path};
 }
 private tail(g:Graphics,trace:Trace,id:Skill,t:number){
  const {points,small}=trace;
  for(let i=points.length-1;i>=1;i--){
   const a=points[i],b=points[i-1],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
   if(d<1)continue;
   const f=1-i/12,r=b.r*f;
   // Leave the glass core clear even when the ball brakes abruptly.
   if(Math.hypot(a.x-points[0].x,a.y-points[0].y)<b.r*.86)continue;
   if(id===Skill.Ghost&&i%3===1){
    dot(g,a.x,a.y,a.r*(.56+.4*f),echoes[3-Math.floor(i/3)]);
    arc(g,a,a.r*.86,t*6+i,3,3*f+1,lilac);
   }
   const x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,angle=Math.atan2(dy,dx);
   jewel(g,x,y,angle,d*.67+r*.6,r*.82,wash[id]);
   for(const side of [-1,1]){
    const offset=side*r*(id===Skill.Ghost?.74:.39)+r*.17*Math.sin(i*.84+t*19);
    const u=x-offset*dy/d,v=y+offset*dx/d;
    jewel(g,u,v,angle,d*.8+r*.29,r*.23,accents[id]);
    jewel(g,u,v,angle,d*.7+r*.21,r*.103,lights[id]);
    if(i%4===2)star(g,u-offset*dy/d,v+offset*dx/d,(small?7:11)*f,white);
   }
  }
 }
 awaken(g:Graphics,king:boolean,age:number,final:boolean){
  if(age<0||age>=.78)return;
  const f=age/.78,k=Math.sin(f*Math.PI),color=king?gold:amber;
  // A burst converges on the opponent's pose without covering the playfield.
  for(let i=0;i<20;i++){
   const a=i*tau/20,dx=Math.cos(a),dy=Math.sin(a);
   const d=142+(i%4)*23+f*70;
   jewel(g,d*dx,267+.53*d*dy,a,86*k,6*k,i%3?color:white);
  }
  if(king&&final){
   const x=95+290*f,y=226+460*f-405*f*f;
   for(let i=0;i<11;i++){
    const a=1.5+i*.23-f*6,u=Math.cos(a),v=Math.sin(a);
    jewel(g,x+u*43,y+v*43,a,43,11,i%2?gold:hot);
    jewel(g,x+u*42,y+v*42,a,42,1.6,ink);
   }
   dot(g,x,y,6,ink);
  }else if(!king){
   const x=127+f*43,y=295+Math.sin(f*Math.PI)*47;
   g.fillColor=ink;g.rect(x,y-7,47,22);g.fill();
   dot(g,x,y,22,ink);dot(g,x,y,17,ice);dot(g,x,y,8,blue);
   for(let i=0;i<3;i++)arc(g,{x:x+40,y},15+i*14+f*30,.7,1.4,5*k,white);
  }
 }
 // Opponent crests follow the projected marble, including the approach to contact.
 rival(g:Graphics,stage:number,p:Spot,t:number,ally:Spot|null,goal:Spot|null,impactAge:number){
  const {x,y,r}=p,c=rivalInk[stage-11],a=t*5;
  const line=(color:Color,w:number,...coords:number[])=>{
   g.strokeColor=color;g.lineWidth=w;g.moveTo(coords[0],coords[1]);
   for(let i=2;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
   g.stroke();
  };
  const ring=(q:Spot,scale:number,color:Color,w=4)=>{
   g.strokeColor=color;g.lineWidth=w;g.circle(q.x,q.y,q.r*scale);g.stroke();
  };
  const path=this.traces[0]?.points;
  if(path&&stage!==19&&stage!==15){
   for(let i=1;i<path.length;i++){
    const u=path[i-1],v=path[i];
    line(c,2+14*(1-i/12),u.x,u.y,v.x,v.y);
   }
  }
  ring(p,1.19,ink,8);ring(p,1.19,c);
  if(stage===11){
   dot(g,x,y,r,white);
   for(let i=0;i<5;i++){
    const b=a+i*tau/5,u=Math.cos(b)*r,v=Math.sin(b)*r;
    jewel(g,x+u*.83,y+v*.83,b,r*.19,r*.32,ink);
    line(ink,2,x,y,x+u*.8,y+v*.8);
    jewel(g,x+u*1.56,y+v*1.56,b+.7,12,4,c);
   }
   g.fillColor=ink;
   for(let i=0;i<5;i++){
    const b=a+i*tau/5,u=x+Math.cos(b)*r*.4,v=y+Math.sin(b)*r*.4;
    if(i)g.lineTo(u,v);else g.moveTo(u,v);
   }
   g.close();g.fill();
  }else if(stage===12){
   for(const s of [-1,1]){
    g.lineWidth=5;g.strokeColor=s>0?white:c;
    g.ellipse(x,y+s*r*.38,1.6*r,r*(.42+.38*Math.sin(a*3+s)));g.stroke();
    star(g,x+s*r*1.55,y+s*r*.38,11,c);
   }
  }else if(stage===13){
   for(const s of [-1,1]){
    const u=x+s*r;
    line(ice,7,u,y-r,u+s*18,y+r*.35,u,y+r*.26,u+s*29,y+2.3*r);
    line(white,2,u,y-r,u+s*18,y+r*.35,u,y+r*.26,u+s*29,y+2.3*r);
   }
  }else if(stage===14){
   dot(g,x,y,r*1.35,ink);dot(g,x,y,r*1.23,c);
   line(ink,4,x-r*1.22,y,x+r*1.22,y);
   g.strokeColor=ink;g.lineWidth=4;g.ellipse(x,y,r*.58,r*1.22);g.stroke();
   line(ink,4,x,y-r*1.22,x,y+r*1.22);
  }else if(stage===15){
   for(let i=0;i<10;i++){
    const b=a+i*tau/10;
    jewel(g,x+r*1.45*Math.cos(b),y+r*1.45*Math.sin(b),b+.38,r*(.62+.25*Math.sin(a*5+i)),7,i%2?c:gold);
   }
  }else if(stage===16){
   for(let i=0;i<4;i++){
    const u=x+(i-1.5)*r*.41,v=y+(i===1?.18:.08)*r;
    dot(g,u,v,r*.32,ink);dot(g,u,v,r*.25,c);
   }
   line(ink,r*.62,x-r*.55,y-r*.48,x+r*.55,y-r*.48);
   line(c,r*.41,x-r*.55,y-r*.48,x+r*.55,y-r*.48);
   for(let i=0;i<2;i++){
    const f=(t*3+i*.5)%1;
    arc(g,p,r*(1.3+f),-.23,2.7,9*(1-f)+1,i?white:c);
   }
  }else if(stage===17){
   if(ally){ring(ally,1.28,ink,8);ring(ally,1.28,c)}
   for(const q of ally?[p,ally]:[p])for(let i=0;i<4;i++){
    const b=a+i*tau/4;
    star(g,q.x+Math.cos(b)*q.r*1.5,q.y+Math.sin(b)*q.r*1.5,14,i%2?white:c);
   }
  }else if(stage===18){
   for(let i=0;i<3;i++)arc(g,p,r*(1.38+i*.18),a*2+i*2,2.1,4,i===1?mint:c);
   if(goal){
    ring(goal,1.36,c,3);
    for(let j=1;j<10;j++)dot(g,x+(goal.x-x)*j/10,y+(goal.y-y)*j/10,3,mint);
   }
  }else if(stage===19){
   for(const s of [-1,1]){
    const u=x+s*r*(1.45+.28*Math.cos(a));
    arc(g,{x:u,y},r,a,4.6,5,lilac);
    jewel(g,u,y,-1.2,r*.85,6,c);
   }
  }else{
   dot(g,x,y,r*1.34,amber);dot(g,x,y,r*1.2,c);dot(g,x-r*.36,y+r*.41,r*.35,white);
   for(let i=0;i<6;i++){
    const b=a+i*tau/6,u=r*Math.cos(b),v=r*Math.sin(b);
    line(white,4,x+u,y+v,x+1.46*u-v*.23,y+1.46*v+u*.23,x+2*u,y+2*v);
   }
  }
  if(impactAge>=0&&impactAge<.32){
   const f=impactAge/.32;
   ring(p,1.4+f*4,c,9-8*f);
   if(stage===14||stage===20)for(let i=0;i<7;i++){
    const b=i*tau/7,u=Math.cos(b)*r,v=Math.sin(b)*r*.6;
    line(ink,5*(1-f),x+u,y+v,x+u*2-v*.5,y+v*2+u*.3,x+u*3.4,y+v*3.4);
   }
  }
 }
 draw(g:Graphics,id:Skill,p:Spot,t:number,q:number,flying:boolean,origin:Point,recalled:boolean){
  if(id===Skill.Fire||id===Skill.Thunder){
   if(!p)return;
   const path=flying?this.traces[0]?.points:null;
   if(id===Skill.Fire){
    const back=path?.[Math.min(2,path.length-1)];
    const angle=back&&Math.hypot(back.x-p.x,back.y-p.y)>3?Math.atan2(back.y-p.y,back.x-p.x):Math.PI/2;
    const start=this.project(origin);
    const travel=Math.hypot(start.x-p.x,start.y-p.y);
    const len=flying?Math.min(p.r*(1.55+q*6.6),Math.max(1.55*p.r,travel)):p.r*(1.55+q*1.15);
    this.emit(Light.Flame,p,angle,len,.86+.14*q,0);
    for(let i=0;i<13;i++){
     const age=(t*(1.75+i%4*.38)+i*.618)%1;
     const a=age*len,b=p.r*Math.sin(i*79.3+age*3.4)*(1.1+age*.6);
     if(Math.hypot(a,b)<p.r)continue;
     const x=p.x+a*Math.cos(angle)-b*Math.sin(angle),y=p.y+a*Math.sin(angle)+b*Math.cos(angle)+age*age*23;
     jewel(g,x,y,angle+.25*Math.sin(i),(.7+q*5)*(1-age),1.7*(1-age),i%3?gold:amber);
    }
   }else{
    this.emit(Light.Corona,p,0,0,.8+.2*q,0);
    if(path&&path.length>2){
     const back=path[Math.min(5,path.length-1)];
     if(Math.hypot(back.x-p.x,back.y-p.y)>p.r*1.6)this.link(p,back,.54,7);
    }
   }
   return;
  }
  if(id===Skill.Steel||id===Skill.Split){
   const steel=id===Skill.Steel;
   if(!steel&&p&&!flying){
    // Three facets follow the amber core without obscuring the aim pointer.
    for(let i=0;i<3;i++){
     const a=i*tau/3+t*2.8,r=p.r*.84;
     star(g,p.x+r*Math.cos(a),p.y+r*Math.sin(a),6+q*4,hot);
    }
   }
   if(flying){
    for(const {body,small,points} of this.traces){
     const head=small?this.project(body,.6*R):p;
     if(!head||points.length<3)continue;
     if(small){
      const space=p?Math.hypot(p.x-head.x,p.y-head.y):Infinity;
      const open=Math.min(1,Math.max(0,(space-(p?.r||0))/head.r));
      if(open>0){
       splitWake(g,points,head,open);
       const angle=Math.atan2(head.y-points[1].y,head.x-points[1].x);
       arc(g,head,head.r+2,angle+1.36,2.72,5*open,amber);
       arc(g,head,head.r+2,angle+1.22,2.44,2.6*open,hot);
       star(g,head.x-head.r*.48,head.y+head.r*.52,8*open,white);
      }
     }
     // Short exposure streak, aligned with motion and fading as speed drops.
     const back=points[Math.min(steel?3:4,points.length-1)];
     const dx=back.x-head.x,dy=back.y-head.y,len=Math.hypot(dx,dy);
     if(len<=head.r)continue;
     const space=small&&p?Math.hypot(p.x-head.x,p.y-head.y):Infinity;
     const separation=Math.min(1,Math.max(0,(space-head.r-(p?.r||0))/head.r));
     this.emit(Light.Glint,head,Math.atan2(dy,dx),len,separation*Math.min(1,len/(head.r*3)),steel?1:0);
    }
   }
   return;
  }
  if(flying){
   for(const trace of this.traces){
    this.tail(g,trace,id,t);
   }
   if(id===Skill.Substitute&&!recalled)portal(g,this.project(origin),t,1+.08*Math.sin(t*9));
  }
  if(!p)return;
  const r=p.r+5+q*4;
  for(let i=0;i<3;i++){
   const a=t*(id===Skill.Ghost?-3:4)+i*tau/3;
   const span=1.63;
   arc(g,p,r,a,span,12,wash[id]);arc(g,p,r,a,span,5,accents[id]);arc(g,p,r,a,span*.74,2,white);
   const x=p.x+r*Math.cos(a),y=p.y+r*Math.sin(a);
   if(id===Skill.Ghost){
    for(let j=0;j<3;j++){
     const z=a-.21*j;
     dot(g,p.x+(r+8)*Math.cos(z),p.y+(r+8)*Math.sin(z),6-j*2,j? violet:lilac);
    }
   }else star(g,x,y,8+q*5,lights[id]);
  }
 }
 private link(a:Spot,b:Spot,k:number,seed:number){
  const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy);
  if(L<12)return;
  this.emit(Light.Arc,{x:(a.x+b.x)/2,y:(a.y+b.y)/2,r:a.r},Math.atan2(dy,dx),L,k,seed);
 }
 lightning(links:{from:Body,to:Body}[],age:number){
  if(age<0||age>=.34)return;
  for(let i=0;i<links.length;i++){
   const {from,to}=links[i];
   if(from.fall>.06||to.fall>.06)continue;
   const f=age-i*.018;
   if(f<0)continue;
   const k=Math.min(1,Math.exp(-f*13)*1.48+.82*Math.exp(-Math.abs(f-.142)*36)+.42*Math.exp(-Math.abs(f-.23)*48));
   const a=this.project(from),b=this.project(to);
   this.link(a,b,k,17*i);
   this.emit(Light.Corona,b,0,0,k,0);
  }
 }
 // Keep the return and contact effects alive after the shot settles.
 finish(g:Graphics,t:number){
  if(this.fork){
   const age=t-this.fork.at;
   if(age>=.32)this.fork=null;
   else fracture(g,this.fork.p,age,false);
  }
  for(let i=this.wakes.length-1;i>=0;i--){
   const {points,at}=this.wakes[i],fade=1-(t-at)/.14;
   if(fade<=0)this.wakes.splice(i,1);
   else if(points.length>2)splitWake(g,points,points[0],fade);
  }
  if(this.recall){
   const {from,at,path}=this.recall,age=t-at,to=this.project(this.recall.to);
   if(age>=recallDuration)this.recall=null;
   else{
    if(age<.23)portal(g,from,t,1.35*(1-age/.23));
    const landed=Math.max(0,(age-touchdown)/(recallDuration-touchdown));
    portal(g,to,t,(1-landed)*(1.1+1.8*landed));
    // Draw only the wake, never a line through the still-visible marble.
    const head=path(age);
    let last:Spot=null;
    for(let i=1;i<=13;i++){
     const behind=age-i*.014;
     if(behind<liftOff)break;
     const p=path(behind),k=(1-i/14)*(1-landed);
     if(Math.hypot(p.x-head.x,p.y-head.y)<head.r*.95)continue;
     if(last){
      for(const width of [24,9,3]){
       g.lineWidth=width*k;g.strokeColor=width===24?wash[Skill.Substitute]:width===9?jade:white;
       g.moveTo(last.x,last.y);g.lineTo(p.x,p.y);g.stroke();
      }
     }
     if(i%3===0)star(g,p.x,p.y+(i%2?1:-1)*17*k,13*k,mint);
     last=p;
    }
    if(landed>0)for(let i=0;i<9;i++){
     const a=i*tau/9,r=to.r*(1+landed*1.45);
     jewel(g,to.x+r*Math.cos(a),to.y+r*Math.sin(a),a,21*(1-landed),5*(1-landed),i%2?mint:white);
    }
   }
  }
  for(let j=this.flashes.length-1;j>=0;j--){
   const {p,at,skill:id}=this.flashes[j],f=(t-at)/(id===Skill.Split?.52:id===Skill.Steel?.44:.38);
   if(f>=1){this.flashes.splice(j,1);continue}
   if(id===Skill.Steel||id===Skill.Split){
    const hit=this.flashes[j];
    if(f<.24)this.emit(Light.Glint,p,hit.angle,0,.63*(1-f/.24)**2*hit.strength,id===Skill.Steel?1:0);
    if(id===Skill.Split&&hit.small)fracture(g,p,t-at,true);
    scatter(g,hit,t-at,this.project);continue;
   }
   if(id===Skill.Fire||id===Skill.Thunder){
    const fire=id===Skill.Fire,k=1-f;
    this.emit(fire?Light.Burst:Light.Corona,p,0,0,k,f);
    if(!fire)continue;
    for(let i=0;i<24;i++){
     const a=i*2.39996,dist=p.r*(.36+(1-k*k)*(2.9+1.75*Math.sin(i*83.17)));
     const x=p.x+Math.cos(a)*dist,y=p.y+Math.sin(a)*dist-58*f*f;
     jewel(g,x,y,a,k*(3+i%6*2),1.9*k,i%2?hot:amber);
    }
    continue;
   }
   const k=1-f,r=p.r*(.54+2.25*(1-k*k));
   for(let i=0;i<8;i++){
    const a=i*tau/8+.21,dx=Math.cos(a),dy=Math.sin(a);
    const x=p.x+r*dx,y=p.y+r*dy,s=k*p.r;
    if(i%2===0)arc(g,p,r*.78,a+.36,.66,6*k,lights[id]);
    if(id===Skill.Ghost){
     dot(g,x,y,s*.32,wash[id]);star(g,x,y,s*.39,lilac);
    }else{
     jewel(g,x,y,a,s*.96,s*.22,ink);jewel(g,x,y,a,s*.83,s*.15,lights[id]);
    }
    star(g,x+dx*s,y+dy*s,s*.25,white);
   }
  }
 }
}
