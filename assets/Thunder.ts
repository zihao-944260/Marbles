// V5 discharge paths in object space. The case uses the full graph; a 78-unit
// playing piece samples the same paths less often, with a minimum stroke width.
const {sin,cos,sqrt,exp,abs,PI}=Math;
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const lerp=(x:number,y:number,t:number)=>x+(y-x)*t;
const rand=(x:number)=>{const r=sin(x*117.17+5.3)*4731.133;return r-Math.floor(r)};
function noise(x:number,key:number){
 const k=Math.floor(x),f=x-k;
 return lerp(rand(k+key*23.3),rand(k+1+key*23.3),f)-.5;
}
export class Voltage {
 clock=0; phase=0; age=-1; peak=0; power=0; burst=0;
 reset(slot=0){
  this.age=-1;
  this.clock=this.phase=slot*.31;
  this.power=this.burst=this.peak=0;
 }
 fire(amount:number){
  this.age=0;
  this.peak=this.burst=.32+.68*clamp(amount);
  this.power=clamp(amount);
 }
 advance(dt:number,aim:number){
  this.clock+=dt;
  if(aim>0){this.age=-1;this.burst=0}
  if(this.age>=0){
   this.age+=dt;
   if(this.age>1.55){this.age=-1;this.power=this.burst=0}
   else{
    this.burst=this.peak*exp(-this.age/.32);
    this.power=this.peak*exp(-this.age/.38);
   }
  }else this.power=clamp(aim);
  this.phase+=dt*(.46+this.power*3.4+this.burst*2.6);
 }
}
type Segment=(a:number[],b:number[],w0:number,w1:number,g0:number,g1:number,color:number,star?:number)=>void;
export function discharge(state:Voltage, detail:boolean, project:(p:number[])=>number[],line:Segment){
 const {clock,phase,age,power,burst,peak}=state;
 const jewel=(v:number[],w:number,g:number,c:number)=>line(v,v,w,w,g,g,c,1);
 const kick=age<0?0:peak*exp(-(((age-.408)/.069)**2));
 const drive=power+.36*burst;
 const pulse=burst+.91*kick;
 const drift=phase*.64+clock*.09;
 const tick=clock*.34+phase*.27;
 const carrier=.93*sin(tick*PI);
 const location=age<0?carrier*(1-power):age<.185?clamp(age/.185):age<.451?1-2*clamp((age-.185)/.266):lerp(-1,carrier,clamp((age-.451)/.57));
 function trunk(h:number){
  const v=1-h*h;
  const tip=.095*(clamp(.5+6.15*h)*2-1)-.151*h;
  const rough=noise(h*7.2,27)*.054+noise(h*19,2.1)*.048;
  const hair=noise(h*54+drift,8)*.017+noise(h*93-drift,4)*.009;
  const slide=.024*sin(11*h+drift*2.5)+.017*noise(30*h+phase*2,7);
  return [(tip+rough+hair+slide)*v,.778*h,v*(.061*sin(h*5.2)+.021*noise(h*13+drift,5))];
 }
 function stroke(N:number,path:(t:number)=>number[],look:(t:number,p:number[])=>number[]){
  if(!detail)N=Math.max(3,Math.ceil(N*(power>.05||burst>.05?.34:.19)));
  let prev,prevStyle;
  for(let j=0;j<=N;j++){
   const u=j/N,p=project(path(u)),s=look(u,p);
   s[1]*=p[3]*clamp(1.17+p[2]*1.1);
   if(prev)line(prev,p,prevStyle[0],s[0],prevStyle[1],s[1],s[2]);
   prev=p;prevStyle=s;
  }
 }
 const root=(u:number)=>trunk(2*u-1);
 const collision=age>=0?peak*exp(-(((age-.086)/.047)**2)):0;
 const reverse=age>=0?peak*exp(-(((age-.419)/.063)**2)):0;
 stroke(160,root,(u,p)=>{
  const h=2*u-1;
  const crest=exp(-(((h-location)*9)**2));
  const pressure=(.86+.29*noise(h*15+drift,4)+.33*crest+.29*drive+.24*kick);

   const front=age<0?1-power:clamp((age-.075)/.191);
   const back=age<0?0:clamp((age-.306)/.213);
   const run=exp(-(((abs(h)-front)*9)**2))*(power+burst)+reverse*exp(-(((abs(h)-1+back)*9)**2));
   return [.0088*pressure*(1-.48*h*h),1.03+.37*run+.18*crest+.42*collision+.27*reverse,clamp(.5+.48*sin(h*6+.51))];

 });
 // Two fine return channels leave the trunk at different heights and meet it again.
 for(const side of [-1,1]){
  const start=side>0?-.78:-.14,span=.91;
  stroke(63,u=>{
   const h=start+span*u,[x,y,z]=trunk(h);
   const k=sin(PI*u);
   return [x+side*k*(.065+.04*noise(11*u+drift,side)+.017*sin(6*u+phase)),y,z+.04*k];
  },u=>[.0025+.0015*power,(.46+.29*power+.33*pulse)*sin(PI*u)**.6,side>0?.98:.06]);
 }

 // A pair of leaders runs from the cut tips to the centre. Each has a
 // thin, trailing double and propagates along a helix inside the glass.
 const progress=age<0?power:1;
 const glow=age<0?power:peak*clamp(1-age/.27);
 if(glow>.015){
  for(const side of [-1,1]){
   const chroma=side>0?.99:.01;
   const finish=clamp(.12+.88*progress);
   const startAngle=(side===1?0:PI)+clock*.57+.39*phase;
   const join=age<0?0:clamp(age/.09);
   const ring=(t:number)=>{
    const h=side*(.95-t*(.873+.077*join));
    const twist=startAngle-5.83*t;
    const tuck=clamp((t-.62)/.38);
    const depth=(1.-h*h)*(.294+.066*sin(PI*t))*(1.-(.89+.11*join)*tuck*tuck*(3-2*tuck));
    const radius=depth*(1.+.092*noise(t*29+drift,side*126)+.11*noise(t*11,side*90));
    return [cos(twist)*radius,.775*h+depth*.046*noise(t*41+phase,side),sin(twist)*radius];
   }
   stroke(76,u=>ring(u*finish),(u,p)=>{
    const bead=exp(-(((1-u)*16)**2));
    const front=clamp(.57+2.2*p[2]);
    return [.0018+.0032*u+.0029*bead,glow*(.22+.76*front)*(.47+.56*u+.71*bead),chroma];
   });
   const point=project(ring(finish));
   jewel(point,.0069+.003*power,point[3]*glow*1.19,chroma);
   stroke(42,u=>{
    const t=(.14+.86*u)*finish;
    const p=ring(t);
    const w=.032*sin(PI*u);
    return [p[0]+w*side,p[1]+w*sin(t*19)*.66,p[2]-.25*w];
   },u=>[.002,.57*glow*sin(PI*u),chroma]);
  }
 }
 // Surface discharge starts at a specific branch tip and splits in two.
 // Both arms wind along the inner wall then retract on the return stroke.
 if(age>.061&&age<.85){
  for(let j=0;j<6;j++){
   const offset=.074+.026*(j%3);
   const t=age-offset;
   if(t<=0)continue;
   const side=j%2===0?1:-1;
   const hue=side===1?.98:.035;
   const alpha=[-.78,2.22,.05,3.09,.87,3.91][j];
   const rad=.519+.048*rand(j+3);
   const hot=peak*(.94*exp(-(((t-.154)/.115)**2))+.75*exp(-(((t-.332)/.09)**2)));
   const spread=clamp((t-.075)/.152);
   const back=clamp((t-.292)/.21);
   const path=(a:number,seed:number,u:number)=>{
    const r=rad+.043*noise(13*u+seed,seed)+.014*noise(47*u+phase*.7,seed);
    return [r*cos(a),r*sin(a),.109*sin(2*a+.26*phase)];
   }
   const root=path(alpha,j,0);
   const from=trunk(sin(alpha)*.47);
   const lead=clamp(t/.115);
   const rail=(u:number)=>{
    const jitter=(.087*noise(u*6,j+51)+.036*noise(u*17+phase*.3,j+32)+.013*noise(u*37-drift,j+73))*sin(PI*u);
    return [lerp(from[0],root[0],u)-jitter*sin(alpha),lerp(from[1],root[1],u)+jitter*cos(alpha),lerp(from[2],root[2],u)];
   }
   stroke(39,u=>rail(lead*u),(u,p)=>[.0053-.0025*u,hot*(1.36-.4*u),hue]);
   for(const dir of [1,-1]){
    const arc=(u:number)=>path(alpha+dir*(dir===1?.58:.31)*u,j,u);
    const len=spread*(1-.83*back);
    if(len<.006)continue;
    stroke(28,u=>arc(u*len),u=>[.0037-.002*u,hot*(1.01-.38*u),hue]);
    const tip=project(arc(len));
    jewel(tip,.0047,tip[3]*hot*.85,hue);
    if(len>.31){
     const corner=arc(.31);
     stroke(15,u=>{
      const dist=(len-.31)*u;
      return [corner[0]-.157*dist*cos(alpha)+.015*sin(31*dist),corner[1]-.23*dir*dist*sin(alpha)+.012*sin(67*dist),corner[2]];
     },u=>[.0028-.002*u,.71*hot*(1-u*u),hue]);
    }
   }
  }
 }
 // Catch lights on the moving glass edge.
 for(let j=0;j<2;j++){
   const side=j===0?-1:1;
   for(let k=0;k<7;k+=detail?1:3){
     const t=(clock*.113+phase*.069+k/7+.07*j)%1;
     const h=(t-.5)*1.55*side;
     const q=(1-h*h)*(.293+.061*sin(7*h+side));
     const spot=project([side*q,.78*h,.177*sin(4*h+.69*j)]);
     const bright=(.26+.74*(.5+.5*sin(t*16+clock*1.5))**5)*sin(PI*t);
     jewel(spot,.0027+.0037*bright,bright*.95*spot[3],j);
   }
 }

 // Branches have fixed junctions on the moving parent; the tips grow in
 // stages. Only the last break-up of the channel gets randomised.
 const branches=[[-.71,1,.24,.23,.08],[-.48,-1,.35,.19,-.04],[-.245,1,.37,.04,.09],[-.086,-1,.32,-.17,.18],[.084,1,.33,.195,-.1],[.31,-1,.37,-.11,.03],[.52,1,.29,-.19,.08],[.7,-1,.22,-.22,-.08]];
 branches.forEach(([h,side,length,dy,dz],j)=>{
   const origin=trunk(h);
   const key=5+j*7;
   const density=.5+.5*sin(j*17.61+clock*2.32+phase*2.15);
   const catchUp=clamp(1-abs(location-h)*4.6);
   const lit=age<0?0:(.5*collision+.64*reverse+.16*burst);
   const reach=clamp(.34+.29*density+.08*power+.14*catchUp+.28*lit);
   const extension=.042*power+.177*lit;
   function trace(t:number){
    const bend=sin(PI*t);
    const jitter=(noise(t*6,key)*.109+noise(t*17+phase*.48,key+2)*.039+noise(t*28-drift,key+7)*.021)*clamp(14*t);
    return [origin[0]+side*((length+extension)*t+.024*bend+.38*jitter),
     origin[1]+dy*t+.037*sin(5*t+j)*bend+jitter,
     origin[2]+dz*t+.026*bend*sin(t*12+j)];
   }
   const hue=side>0?.98:.04;
   const amp=.45+.29*density+.15*power+.26*lit+.13*catchUp;
   stroke(34,u=>trace(u*reach),u=>[.00437*(1-.79*u)*(1+.27*power+.29*lit),amp*(1-u**4),hue]);
   for(let split=0;split<(detail?2:1);split++){
    const at=.23+.285*split+.04*sin(j);
    if(reach<at+.025)continue;
    const end=trace(at);
    stroke(16,u=>{
     const t=u*(reach-at);
     let offset=(noise(t*13+phase*.38,key+27)*.044+noise(t*24,key+29)*.023)*clamp(18*t);
     const r=split?1:-1;
     return [end[0]+side*(.17*t+offset),end[1]+(r*.29+dy*.29)*t+offset,end[2]+.19*r*t];
    },u=>[.0029*(1-u*.83),amp*.76*(1-u*u),hue]);
   }
   if(density>.45||lit>.14){
    const flare=project(trace(reach));
    jewel(flare,.004+.003*lit,flare[3]*(.65*clamp((density-.45)/.45)+.8*clamp((lit-.14)*2)),hue);
   }
 });
 // Ionised sparks drift apart after the initial discharge, followed by
 // a narrower return stroke. They stay inside the refractive shell.
 if(age>=0&&age<.88){
  for(let i=0;i<42;i+=detail?1:2){
   const elapsed=age-.076-.115*rand(i+7)-.314*(i%3===0?1:0);
   if(elapsed<=0)continue;
   const dir=i%2?1:-1,angle=i*2.39996;
   const c=trunk(.98*(rand(i+4)-.5));
   const pointAt=(t:number)=>{
    const r=(.27+.31*rand(i+6))*(1-exp(-4.2*t));
    return project([c[0]+r*dir*(.65+.34*cos(angle)),c[1]+r*sin(angle)*.56-.21*t*t,c[2]+r*cos(angle)*.44]);
   }
   const a=pointAt(Math.max(0,elapsed-.055)),b=pointAt(elapsed);
   const f=clamp(1-elapsed/.53)*peak*b[3];
   line(a,b,.0004,.0028,0,f*1.26,dir>0?1:0);
   if(i%4===0)jewel(b,.0033,f*1.12,dir>0?1:0);
  }
 }
}
