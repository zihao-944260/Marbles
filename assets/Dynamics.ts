// Coordinates and velocities are on the desk plane, in scene units and seconds.
export const R=39, tick=1/240;
export type Body={red?:number,x:number,y:number,vx:number,vy:number,fall:number,rollX:number,rollY:number,spin:number};
export type Contact=(a:Body,b:Body|null,v:number,x:number,y:number,kind?:Kind)=>void;
export const speed=(b:Body)=>Math.hypot(b.vx,b.vy);
export const crosswind=360;
const bendRadius=1300;
// Ambient drift is displacement, not shot velocity. It cannot hold a turn open.
// Stop a resting ball against a book or another marble without shoving the obstacle.
export const driftRate=22;
function drift(b:Body,dx:number,layout?:Prop[],balls?:Body[]){
 const x=b.x+dx,y=b.y;
 if(layout)for(const p of layout){
  if(!p.fall&&p.kind!=='puddle'&&clearance(p,{x,y})<R&&clearance(p,{x,y})<clearance(p,b))return;
 }
 if(balls)for(const a of balls){
  if(a===b||a.fall||(a.x-b.x)*dx<=0)continue;
  if((x-a.x)**2+(y-a.y)**2<4*R*R)return;
 }
 b.x=x;
}
export function advance(b:Body,h:number,wind=0,layout?:Prop[],balls?:Body[]){
 if(b.fall){
  b.fall+=h;b.x+=b.vx*h;b.y+=b.vy*h;return;
 }
 if(wind&&!b.vx&&!b.vy)drift(b,h*driftRate*wind/crosswind,layout,balls);
 else if(wind){
  // Turn by distance travelled across the wind, so fast shots also curve.
  // Rotate without adding speed, then apply a push weaker than rolling resistance.
  const angle=wind/crosswind*b.vy*h/bendRadius;
  const c=Math.cos(angle),s=Math.sin(angle),vx=b.vx;
  b.vx=vx*c+b.vy*s+wind*h*Math.min(1,speed(b)/120);
  b.vy=b.vy*c-vx*s;
 }
 const v=speed(b);
 if(v){
  // Rolling resistance reaches rest in finite time, including the last slow turn.
  const wet=layout&&inPuddle(layout,b);
  const f=Math.max(0,1-h*(1.04+480/v)*(wet?.36:1));
  b.x+=b.vx*h*(1+f)/2;b.y+=b.vy*h*(1+f)/2;
  b.vx*=f;b.vy*=f;
 }
 // The core briefly slips after a flick or impact before gripping the wood.
 const dx=b.vx-b.rollX,dy=b.vy-b.rollY;
 const grip=Math.min(1,22000*h/(Math.hypot(dx,dy)||1));
 b.rollX+=dx*grip;b.rollY+=dy*grip;
 b.spin*=1-5*h;
 if(Math.abs(b.spin)<.015)b.spin=0;
 if(Math.abs(b.x)>600+.036*(b.y+442)||b.y< -442||b.y>480)b.fall=.001;
}
// Rounded ends of the two erasers, modelled as vertical capsules.
export function rubber(b:Body,hit:Contact){
 const x=b.x-Math.sign(b.x)*580,y=b.y-Math.max(0,Math.min(108,b.y));
 const d=Math.hypot(x,y);
 if(d>=R+38||!d)return;
 const u=x/d,w=y/d;
 b.x+=u*(R+38-d);b.y+=w*(R+38-d);
 const v=-b.vx*u-b.vy*w;
 if(v<=0)return;
 b.vx+=1.76*v*u;b.vy+=1.76*v*w;
 b.spin+=.12*(b.vy*u-b.vx*w)/R;
 hit(b,null,v,b.x-u*R,b.y-w*R);
}
export function collide(a:Body,b:Body,heavy:Body|null,hit:Contact,defense=0,redDefense:number|((b:Body)=>number)=0,steelMass=2.5,redMass=1,blueMass=1){
 let x=b.x-a.x,y=b.y-a.y;
 const d=Math.hypot(x,y);
 if(d>=2*R)return;
 x=d?x/d:1;y=d?y/d:0;
 const m=(a===heavy?steelMass:1)*(a.red?redMass:blueMass),n=(b===heavy?steelMass:1)*(b.red?redMass:blueMass);
 const push=(2*R-d)/(m+n);
 a.x-=push*x*n;a.y-=push*y*n;b.x+=push*x*m;b.y+=push*y*m;
 const va=a.vx*x+a.vy*y,vb=b.vx*x+b.vy*y,v=va-vb;
 if(v<=0)return;
 // Softer low-speed taps, lively high-speed rebounds, limited tangential friction.
 const impulse=(1.55+.39*Math.min(1,v/480))*v/(m+n);
 const lateral=(a.vy-b.vy)*x-(a.vx-b.vx)*y;
 const slip=lateral+R*(a.spin+b.spin);
 const tangent=Math.max(-.055*impulse,Math.min(.055*impulse,slip/(3.5*(m+n))));
 const ix=x*impulse-y*tangent,iy=y*impulse+x*tangent;
 const da=1-(a.red===0?defense:typeof redDefense==='number'?redDefense:redDefense(a));
 const db=1-(b.red===0?defense:typeof redDefense==='number'?redDefense:redDefense(b));
 // Arcade recoil against the desk, separate from the pair impulse. Fade out
 // for glancing blows, moving targets and heavy strikers. Leave the victim alone.
 if(v>480){
  const fromA=va>=-vb,ratio=fromA?m/n:n/m;
  const direct=Math.max(0,1-(lateral/v)**2);
  const still=Math.max(0,1-5*speed(fromA?b:a)/v);
  const weight=Math.max(0,1-Math.abs(ratio-1)*2);
  const kick=(.03*v+Math.min(320,.19*v))*Math.min(1,(v-480)/320)*direct*still*weight;
  if(fromA){a.vx-=x*kick*da;a.vy-=y*kick*da}
  else{b.vx+=x*kick*db;b.vy+=y*kick*db}
 }
 a.vx-=ix*n*da;a.vy-=iy*n*da;b.vx+=ix*m*db;b.vy+=iy*m*db;
 a.spin-=2.5*tangent*n/R*da;b.spin-=2.5*tangent*m/R*db;
 hit(va>=-vb?b:a,va>=-vb?a:b,v,(a.x+b.x)/2,(a.y+b.y)/2);
}

// Half-extents on the desk. The same rounded profiles drive mesh and contacts.
// Half width, half depth, corner radius, restitution, mass and sliding friction.
export const venues=['classroom','shop','court','yard'] as const;
export type Venue=typeof venues[number];
const goods={
 cone:[54,54,54,.64,1.6,840],
 tennis:[42,42,42,.94,.86,510],
 baton:[96,23,23,.82,1.36,690],
 puddle:[115,68,55,0,Infinity,0],
 top:[61,61,61,.88,Infinity,0],
 melon:[72,72,72,.34,2.8,1000],
 cup:[50,50,50,.73,1.9,830],
 fan:[65,83,55,.4,.85,1160],
 soda:[100,34,31,.9,3.1,670],
 chips:[62,81,16,.18,1.1,950],
 cap:[46,46,46,.86,.56,460],
 milk:[48,64,6,.46,2.5,870],
 chocolate:[70,38,5,.58,1.45,780],
 candy:[58,25,17,.67,.43,580],
 biscuit:[48,48,48,.64,.92,720]
};
type Kind='books'|'case'|'tape'|'eraser'|keyof typeof goods;
export function prop(kind:Kind,x:number,y:number,angle=0,count=3){
 const [w,h,r,bounce,mass,drag]=kind==='books'?[94,69,8,.55,count*1.42,920]:
  kind==='case'?[131,53,19,.84,3.4,820]:kind==='tape'?[57,57,57,.68,1.75,590]:
  kind==='eraser'?[38,92,38,.76,2.3,1230]:goods[kind];
 const c=Math.cos(angle),s=Math.sin(angle);
 return {kind,x,y,w,h,r,bounce,drag,count,c,s,mass,angle,vx:0,vy:0,omega:0,fall:0,
  fastTop:false,family:0,tier:0,z:0,tint:0,support:0,settling:false,
  ex:Math.abs(c)*(w-r)+Math.abs(s)*(h-r)+r,ey:Math.abs(s)*(w-r)+Math.abs(c)*(h-r)+r};
}
export type Prop=ReturnType<typeof prop>;
type Point={x:number,y:number};
export function clearance(p:Prop,b:Point){
 const dx=b.x-p.x,dy=b.y-p.y;
 return Math.hypot(Math.max(0,Math.abs(dx*p.c+dy*p.s)-p.w+p.r),
  Math.max(0,Math.abs(dy*p.c-dx*p.s)-p.h+p.r))-p.r;
}
export function inPuddle(layout:Prop[],b:Point){
 return layout.some(p=>p.kind==='puddle'&&clearance(p,b)<0);
}
function valid(p:Prop,layout:Prop[],balls:Point[]){
 if(Math.abs(p.x)+p.ex>503||p.y-p.ey< -348||p.y+p.ey>364)return false;
 // Keep at least a marble's diameter of space between the projected bounds.
 if(layout.some(q=>Math.abs(p.x-q.x)<p.ex+q.ex+96&&Math.abs(p.y-q.y)<p.ey+q.ey+96))return false;
 return balls.every(b=>clearance(p,b)>R+24&&
  (p.kind!=='books'||clearance(p,{x:b.x,y:b.y+42})>R+14));
}
export function arrange(balls:Point[],previous:Prop[]=[],random=Math.random){
 const count=random()<.4?2:1;
 let best:Prop[]=[];
 for(let pass=0;pass<12;pass++){
  const layout=[-563,563].map((x,i)=>{
   let y=random()*370-155;
   if(previous[i]&&Math.abs(previous[i].y-y)<65)y+=y<30?116:-116;
   return prop('eraser',x,y);
  });
  for(const kind of ['case','books','tape','books'] as Kind[]){
   if(layout.length===4+count)break;
   for(let trial=0;trial<120;trial++){
    const p=prop(kind,random()*890-445,random()*572-280,kind==='tape'?0:(random()-.5)*1.08,random()<.5?2:3);
    if(pass<8&&previous.some(q=>q.kind===kind&&Math.hypot(q.x-p.x,q.y-p.y)<108))continue;
    if(valid(p,layout,balls)){layout.push(p);break}
   }
  }
  if(layout.length>best.length)best=layout;
  if(layout.length===4+count&&layout.some(p=>p.kind==='tape'))return layout;
 }
 return best;
}

export function movingProps(layout:Prop[]){
 return layout.some(p=>p.fall?p.fall<.34:p.vx!==0||p.vy!==0||p.omega!==0||p.settling);
}
export function bookColor(count:number,i:number){
 return count===3?[0x3285ba,0xffab36,0xe64e42][i]:[0xea6141,0x397bcc][i];
}
// Divide the stack's momentum between the individual covers. Opposite lateral
// kicks fan the upper and lower books out without teleporting any of them.
function scatter(p:Prop,layout:Prop[],nx:number,ny:number,impulse:number){
 const n=p.count,group=layout.indexOf(p)+1;
 const base={...p},spread=Math.min(540,impulse*.185);
 for(let i=0;i<n;i++){
  const k=2*i/(n-1)-1;
  const book=i===0?p:{...base};
  book.count=1;book.mass=base.mass/n;book.family=group;book.tier=i;
  book.tint=bookColor(n,i);book.z=i*27;
  book.vx=base.vx*(1+.36*k)-ny*k*spread;
  book.vy=base.vy*(1+.36*k)+nx*k*spread;
  book.omega=base.omega+k*spread*.007;
  if(i)layout.push(book);
 }
}

export function obstacles(b:Body,hit:Contact,layout:Prop[],heavy:Body|null=null,steelMass=2.5,redMass=1,blueMass=1){
 let touched=false;
 const length=layout.length;
 for(let i=0;i<length;i++){
  const p=layout[i];
  if(p.fall||p.kind==='puddle')continue;
  const dx=b.x-p.x,dy=b.y-p.y;
  if(dx*dx+dy*dy>(p.w+p.h+R)**2)continue;
  const x=dx*p.c+dy*p.s,y=dy*p.c-dx*p.s;
  const w=p.w-p.r,h=p.h-p.r,reach=R+p.r;
  let u=x-Math.max(-w,Math.min(w,x)),v=y-Math.max(-h,Math.min(h,y));
  let d=Math.hypot(u,v);
  if(d>=reach-.0001)continue;
  if(d>0){u/=d;v/=d}
  else if(w-Math.abs(x)<h-Math.abs(y)){u=x<0?-1:1;d=Math.abs(x)-w}
  else {v=y<0?-1:1;d=Math.abs(y)-h}
  const nx=u*p.c-v*p.s,ny=u*p.s+v*p.c;
  const m=(b===heavy?steelMass:1)*(b.red?redMass:blueMass),inv=1/m+1/p.mass;
  const push=(reach-d+.0002)/inv;
  b.x+=nx*push/m;b.y+=ny*push/m;
  p.x-=nx*push/p.mass;p.y-=ny*push/p.mass;
  touched=true;
  const arm=dx*ny-dy*nx,invI=3/(p.mass*(p.w*p.w+p.h*p.h));
  const speed=(p.vx-b.vx)*nx+(p.vy-b.vy)*ny+p.omega*arm;
  if(speed<=0)continue;
  const impulse=(1+p.bounce*Math.min(1,speed/140))*speed/(inv+arm*arm*invI);
  b.vx+=impulse*nx/m;b.vy+=impulse*ny/m;
  p.vx-=impulse*nx/p.mass;p.vy-=impulse*ny/p.mass;
  p.omega-=arm*impulse*invI;
  const tangent=(b.vy-p.vy)*nx-(b.vx-p.vx)*ny;
  const spin=Math.max(-impulse,Math.min(impulse,tangent));
  b.spin+=.10*spin/R;
  if(p.kind==='top'){
   // Transfer a bounded tangential impulse from the spinning rim.
   const kick=p.fastTop?Math.min(540,impulse*.56):Math.min(330,impulse*.36);
   b.vx-=ny*kick;b.vy+=nx*kick;
  }else if(p.w===p.r&&p.h===p.r)p.omega+=.24*spin/p.r;
  if(p.kind==='books'&&p.count>1&&impulse>940+120*(p.count-2))
   scatter(p,layout,nx,ny,impulse);
  hit(b,null,speed,b.x-R*nx,b.y-R*ny,p.kind);
 }
 return touched;
}

export function slide(layout:Prop[]){
 for(const p of layout){
  if(p.fall){if(p.fall<.34)p.fall+=tick;else continue}
  p.x+=p.vx*tick;p.y+=p.vy*tick;
  if(!p.fall&&(p.y< -442||p.y>480||Math.abs(p.x)>600+.036*(p.y+442)))p.fall=tick;
  const v=Math.hypot(p.vx,p.vy);
  if(v){
   const f=Math.max(0,1-tick*(1.36+p.drag/v));
   p.vx*=f;p.vy*=f;
  }
  if(p.omega){
   p.omega=Math.max(-8,Math.min(8,p.omega));
   p.angle+=p.omega*tick;p.c=Math.cos(p.angle);p.s=Math.sin(p.angle);
   p.omega=Math.sign(p.omega)*Math.max(0,Math.abs(p.omega)*(1-3*tick)-2.8*tick);
  }
 }
}

function extent(p:Prop,x:number,y:number){
 return Math.abs(x*p.c+y*p.s)*(p.w-p.r)+Math.abs(y*p.c-x*p.s)*(p.h-p.r)+p.r;
}
// Separating axes of the two rectangular cores, plus the shortest corner axis.
function pair(a:Prop,b:Prop){
 if(a.kind==='puddle'||b.kind==='puddle')return false;
 const dx=b.x-a.x,dy=b.y-a.y;
 if(dx*dx+dy*dy>(a.w+a.h+b.w+b.h)**2)return false;
 let depth=Infinity,nx=0,ny=0;
 function axis(x:number,y:number){
  const d=dx*x+dy*y,overlap=extent(a,x,y)+extent(b,x,y)-Math.abs(d);
  if(overlap<=.001)return false;
  if(overlap<depth){depth=overlap;nx=d<0?-x:x;ny=d<0?-y:y}
  return true;
 }
 if(!axis(a.c,a.s)||!axis(-a.s,a.c)||!axis(b.c,b.s)||!axis(-b.s,b.c))return false;
 // Project the nearest pair of core corners for rounded ends and circular tape.
 let best=Infinity,cx=0,cy=0;
 for(let i=0;i<(a.w===a.r&&a.h===a.r?1:4);i++){
  const u=(i&1?1:-1)*(a.w-a.r),v=(i&2?1:-1)*(a.h-a.r);
  const x=dx-u*a.c+v*a.s,y=dy-u*a.s-v*a.c;
  for(let j=0;j<(b.w===b.r&&b.h===b.r?1:4);j++){
   const h=(j&1?1:-1)*(b.w-b.r),k=(j&2?1:-1)*(b.h-b.r);
   const rx=x+h*b.c-k*b.s,ry=y+h*b.s+k*b.c,d=rx*rx+ry*ry;
   if(d<best){best=d;cx=rx;cy=ry}
  }
 }
 if(best>1e-8&&!axis(cx/Math.sqrt(best),cy/Math.sqrt(best)))return false;
 if(a.family&&a.family===b.family){
  // Books sliding across their siblings can overlap at different heights.
  const top=a.tier>b.tier?a:b;
  top.support=Math.max(top.support,(top===a?b:a).z+27);
  return false;
 }
 const inv=1/a.mass+1/b.mass;
 a.x-=nx*depth/inv/a.mass;a.y-=ny*depth/inv/a.mass;
 b.x+=nx*depth/inv/b.mass;b.y+=ny*depth/inv/b.mass;
 const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
 if(v>0){
  const impulse=1.28*v/inv;
  a.vx-=nx*impulse/a.mass;a.vy-=ny*impulse/a.mass;
  b.vx+=nx*impulse/b.mass;b.vy+=ny*impulse/b.mass;
 }
 return true;
}

export function resolve(balls:Body[],layout:Prop[],heavy:Body|null,hit:Contact,defense=0,redDefense:number|((b:Body)=>number)=0,steelMass=2.5,redMass=1,blueMass=1,ghost:Body|null=null){
 for(let pass=0;pass<24;pass++){
  let moved=false;
  for(let i=0;i<layout.length;i++){
   const a=layout[i];if(a.fall)continue;
   a.support=0;
   for(let j=0;j<i;j++){
    const b=layout[j];if(!b.fall&&pair(a,b))moved=true;
   }
  }
  for(let i=0;i<balls.length;i++){
   const a=balls[i];if(a.fall)continue;
   for(let j=0;j<i;j++){
    const b=balls[j];if(b.fall||((a===ghost||b===ghost)&&a.red===b.red))continue;
    const dx=a.x-b.x,dy=a.y-b.y;
    if(dx*dx+dy*dy>=(2*R-.001)**2)continue;
    collide(a,b,heavy,hit,defense,redDefense,steelMass,redMass,blueMass);moved=true;
   }
   if(a!==ghost&&obstacles(a,hit,layout,heavy,steelMass,redMass,blueMass))moved=true;
  }
  if(!moved)break;
 }
 for(const p of layout)if(p.family&&!p.fall){
  p.z=Math.max(p.support,p.z-330*tick);p.settling=p.z>p.support;
 }
}

export const maxTeam=6,deskDepth=1500;
const minTeam=3;
// Project both centers onto the same image plane. The common focal length cancels.
export function crowded(a:Point,b:Point,radius=R){
 const da=deskDepth-.8*a.y-.6*radius,db=deskDepth-.8*b.y-.6*R;
 const dx=a.x*db-b.x*da,dy=(.6*a.y-.8*radius)*db-(.6*b.y-.8*R)*da;
 return Math.hypot(dx,dy)<(R+5)*da+(radius+5)*db;
}
// One item per neighbourhood. The compact layout leaves three clear ball columns.
const inventory={
 shop:['soda','chips','milk','chocolate','biscuit','candy','cap','cap','cap'],
 court:['puddle','puddle','baton','cone','cone','tennis','tennis'],
 yard:['top','melon','cup','fan','melon','cup']
} as const;
function themedLayout(venue:Exclude<Venue,'classroom'>,random:()=>number,compact=false,stage=0){
 const place=(kind:Kind,x:number,y:number,angle:number)=>{
  const p=prop(kind,x,y,angle,1);
  if(stage===12&&kind==='puddle'){
   const scale=1.28;
   p.w*=scale;p.h*=scale;p.r*=scale;p.ex*=scale;p.ey*=scale;
  }
  return p;
 };
 const pockets=venue==='shop'?[[-245,0],[222,0],[-170,-248],[-170,248],[170,-248],[170,248],[-490,0],[0,0],[490,0]]:
  venue==='court'?[[-350,0],[350,0],[0,0],[-170,-248],[170,248],[-170,248],[170,-248]]:
  [[0,0],[-340,0],[340,0],[0,-258],[340,258],[-340,-258],[-340,258],[340,-258]];
 const layout:Prop[]=[];
 const cells=Array.from({length:9},(_,i)=>[(i%3-1)*338,(Math.floor(i/3)-1)*236]);
 const kinds:Kind[]=[...inventory[venue]];
 if(venue==='yard'&&stage===18)kinds.push('melon','melon');
 let caps=0;
 for(let i=0;i<kinds.length;i++){
  const kind=kinds[i];
  let item:Prop|undefined;
  if(compact){
   const [x,y]=pockets[i];
   item=place(kind,x,y,0);
  }else{
   const [cx,cy]=cells.splice(kind==='top'?4:Math.floor(random()*cells.length),1)[0];
   if(kind==='top')item=prop(kind,0,0,0,1);
   else for(let trial=0;trial<48;trial++){
    const q=place(kind,cx+(random()-.5)*206,cy+(random()-.5)*138,(random()-.5)*1.35);
    if(valid(q,layout,[])){item=q;break}
   }
   if(!item)return null;
  }
  if(kind==='top')item.fastTop=stage===17;
  if(kind==='cap')item.tint=[0x1479ce,0xff9718,0xdb2856][caps++];
  layout.push(item);
 }
 return layout;
}
// Four columns leave three lanes for the largest team, plus a spare spot on the outer edge.
function snackLayout(stage:number,random:()=>number,compact=false){
 const kinds:Kind[]=[...inventory.shop];
 if(stage===7)kinds.push('cap','cap','cap');
 if(stage===9)kinds.push('chips','milk','biscuit');
 const cells=Array.from({length:12},(_,i)=>[(i%4-1.5)*300,(Math.floor(i/4)-1)*254]);
 const layout:Prop[]=[];
 let caps=0;
 for(const kind of kinds){
  const [x,y]=cells.splice(compact?0:Math.floor(random()*cells.length),1)[0];
  const offset=(d:number)=>compact?0:(random()-.5)*d;
  const p=prop(kind,x+offset(38),y+offset(24),offset(.54),1);
  if(layout.some(q=>Math.abs(p.x-q.x)<p.ex+q.ex+96&&Math.abs(p.y-q.y)<p.ey+q.ey+96))return null;
  if(kind==='cap')p.tint=[0x1479ce,0xff9718,0xdb2856][caps++%3];
  layout.push(p);
 }
 return layout;
}
export function opening(previous:Prop[]=[],random=Math.random,venue:Venue='classroom',fixed=0,extra=false,stage=0){
 const dense=venue==='shop'&&(stage===7||stage===9);
 // The final boss must begin above the three-marble awakening threshold.
 const minimum=stage===20?4:minTeam;
 const count=fixed||minimum+Math.floor(random()*(maxTeam-minimum+1));
 const sizes=stage===14?[2,5]:stage===19?[1,4]:[count+Number(extra),count];
 // Leave extra depth between rows because the camera foreshortens the desk.
 const attempts=stage===18?40:stage===12?20:8;
 for(let pass=0;pass<attempts;pass++){
  const layout=dense?snackLayout(stage,random):venue!=='classroom'?themedLayout(venue,random,false,stage):arrange([],previous,random);
  if(!layout)continue;
  if(venue==='classroom'&&!['books','case','tape'].every(kind=>layout.some(p=>p.kind===kind)))continue;
  const teams=[1,-1].map((sign,side)=>{
   const spots:Point[]=[],goal=sizes[side];
   for(let trial=0;trial<400&&spots.length<goal;trial++){
    const x=random()*1040-520,y=sign*(78+random()*288);
    if(y>306&&Math.abs(x)<130)continue;
    if(spots.some(p=>Math.hypot(x-p.x,y-p.y)<96||crowded(p,{x,y})))continue;
    if(layout.some(p=>clearance(p,{x,y})<R+24||
     (stage===18&&p.kind==='melon'&&y<p.y&&crowded(p,{x,y},p.r))||
     (p.kind==='books'&&clearance(p,{x,y:y+42})<R+14)))continue;
    spots.push({x,y});
   }
   return spots;
  });
  if(teams.every((team,i)=>team.length===sizes[i]))return {layout,teams};
 }
 // Bounded fallback for repeatedly crowded layouts, with two clear rows per team.
 if(venue==='yard'){
  const layout=themedLayout(venue,random,true,stage);
  // Four clear lanes around the three columns of large objects, including the bonus ball.
  const lanes=[-170,170,-505,505];
  const teams=sizes.map((size,side)=>Array.from({length:size},(_,i)=>({
   x:lanes[i%4],y:(side?-1:1)*(i<4?145:350)
  })));
  return {layout,teams};
 }
 if(venue==='court'){
  const layout=themedLayout(venue,random,true,stage);
  const rows=[[-350,165],[350,165],[0,165],[-480,355],[480,355],[-300,355],[300,355]];
  const teams=sizes.map((size,side)=>rows.slice(0,size).map(([x,y])=>({x,y:side?-y:y})));
  return {layout,teams};
 }
 if(dense||(venue==='shop'&&extra)){
  const layout=snackLayout(stage,random,true);
  const teams=[1,-1].map((sign,side)=>Array.from({length:sizes[side]},(_,i)=>
   i===6?{x:562,y:sign*126}:{x:(i%3-1)*300,y:sign*(i<3?143:327)}));
  return {layout,teams};
 }
 const layout=venue!=='classroom'?themedLayout(venue,random,true,stage):[prop('eraser',-563,0),prop('eraser',563,0),prop('books',-310,0),
  prop('case',42,0),prop('tape',370,0)];
 const teams=[1,-1].map((sign,side)=>Array.from({length:sizes[side]},(_,i)=>({
  x:extra?(i%4-1.5)*284:(i%3-1)*340+(random()-.5)*56,y:sign*((i<(extra?4:3)?172:360)+random()*4)
 })));
 return {layout,teams};
}
