// Coordinates and velocities are on the desk plane, in scene units and seconds.
export const R=39, tick=1/240;
export type Body={x:number,y:number,vx:number,vy:number,fall:number,rollX:number,rollY:number,spin:number};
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
  if(!p.fall&&clearance(p,{x,y})<R&&clearance(p,{x,y})<clearance(p,b))return;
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
  const f=Math.max(0,1-h*(1.04+480/v));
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
export function collide(a:Body,b:Body,heavy:Body|null,hit:Contact,defense=0){
 let x=b.x-a.x,y=b.y-a.y;
 const d=Math.hypot(x,y);
 if(d>=2*R)return;
 x=d?x/d:1;y=d?y/d:0;
 const m=a===heavy?2.5:1,n=b===heavy?2.5:1;
 const push=(2*R-d)/(m+n);
 a.x-=push*x*n;a.y-=push*y*n;b.x+=push*x*m;b.y+=push*y*m;
 const va=a.vx*x+a.vy*y,vb=b.vx*x+b.vy*y,v=va-vb;
 if(v<=0)return;
 // Softer low-speed taps, lively high-speed rebounds, limited tangential friction.
 const impulse=(1.55+.39*Math.min(1,v/480))*v/(m+n);
 const slip=(a.vy-b.vy)*x-(a.vx-b.vx)*y+R*(a.spin+b.spin);
 const tangent=Math.max(-.055*impulse,Math.min(.055*impulse,slip/(3.5*(m+n))));
 const ix=x*impulse-y*tangent,iy=y*impulse+x*tangent;
 // 铁壁防守: own (blue, red===0) marbles absorb a reduced share of the impact.
 const da=defense&&((a as Body & {red?:number}).red??1)===0?1-defense:1;
 const db=defense&&((b as Body & {red?:number}).red??1)===0?1-defense:1;
 a.vx-=ix*n*da;a.vy-=iy*n*da;b.vx+=ix*m*db;b.vy+=iy*m*db;
 a.spin-=2.5*tangent*n/R*da;b.spin-=2.5*tangent*m/R*db;
 hit(va>=-vb?b:a,va>=-vb?a:b,v,(a.x+b.x)/2,(a.y+b.y)/2);
}

// Half-extents on the desk. The same rounded profiles drive mesh and contacts.
type Kind='books'|'case'|'tape'|'eraser';
export function prop(kind:Kind,x:number,y:number,angle=0,count=3){
 const [w,h,r,bounce]=kind==='books'?[94,69,8,.55]:kind==='case'?[131,53,19,.84]:
  kind==='tape'?[57,57,57,.68]:[38,92,38,.76];
 const c=Math.cos(angle),s=Math.sin(angle);
 const mass=kind==='books'?count*1.42:kind==='case'?3.4:kind==='eraser'?2.3:1.75;
 return {kind,x,y,w,h,r,bounce,count,c,s,mass,angle,vx:0,vy:0,omega:0,fall:0,
  family:0,tier:0,z:0,tint:0,support:0,settling:false,
  ex:Math.abs(c)*(w-r)+Math.abs(s)*(h-r)+r,ey:Math.abs(s)*(w-r)+Math.abs(c)*(h-r)+r};
}
export type Prop=ReturnType<typeof prop>;
type Point={x:number,y:number};
export function clearance(p:Prop,b:Point){
 const dx=b.x-p.x,dy=b.y-p.y;
 return Math.hypot(Math.max(0,Math.abs(dx*p.c+dy*p.s)-p.w+p.r),
  Math.max(0,Math.abs(dy*p.c-dx*p.s)-p.h+p.r))-p.r;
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

export function obstacles(b:Body,hit:Contact,layout:Prop[],heavy:Body|null=null){
 let touched=false;
 const length=layout.length;
 for(let i=0;i<length;i++){
  const p=layout[i];
  if(p.fall)continue;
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
  const m=b===heavy?2.5:1,inv=1/m+1/p.mass;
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
  if(p.kind==='tape')p.omega+=.24*spin/p.r;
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
   const drag=p.kind==='tape'?590:p.kind==='eraser'?1230:p.kind==='books'?920:820;
   const f=Math.max(0,1-tick*(1.36+drag/v));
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
 for(let i=0;i<(a.kind==='tape'?1:4);i++){
  const u=(i&1?1:-1)*(a.w-a.r),v=(i&2?1:-1)*(a.h-a.r);
  const x=dx-u*a.c+v*a.s,y=dy-u*a.s-v*a.c;
  for(let j=0;j<(b.kind==='tape'?1:4);j++){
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

export function resolve(balls:Body[],layout:Prop[],heavy:Body|null,hit:Contact,defense=0){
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
    const b=balls[j];if(b.fall)continue;
    const dx=a.x-b.x,dy=a.y-b.y;
    if(dx*dx+dy*dy>=(2*R-.001)**2)continue;
    collide(a,b,heavy,hit,defense);moved=true;
   }
   if(obstacles(a,hit,layout,heavy))moved=true;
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
export function crowded(a:Point,b:Point){
 const da=deskDepth-.8*a.y-.6*R,db=deskDepth-.8*b.y-.6*R;
 const dx=a.x*db-b.x*da,dy=(.6*a.y-.8*R)*db-(.6*b.y-.8*R)*da;
 return Math.hypot(dx,dy)<(R+5)*(da+db);
}
export function opening(previous:Prop[]=[],random=Math.random){
 const count=minTeam+Math.floor(random()*(maxTeam-minTeam+1));
 // Leave extra depth between rows because the camera foreshortens the desk.
 for(let pass=0;pass<8;pass++){
  const layout=arrange([],previous,random);
  if(!['books','case','tape'].every(kind=>layout.some(p=>p.kind===kind)))continue;
  const teams=[1,-1].map(sign=>{
   const spots:Point[]=[];
   for(let trial=0;trial<400&&spots.length<count;trial++){
    const x=random()*1040-520,y=sign*(78+random()*288);
    if(y>306&&Math.abs(x)<130)continue;
    if(spots.some(p=>Math.hypot(x-p.x,y-p.y)<96||crowded(p,{x,y})))continue;
    if(layout.some(p=>clearance(p,{x,y})<R+24||
     (p.kind==='books'&&clearance(p,{x,y:y+42})<R+14)))continue;
    spots.push({x,y});
   }
   return spots;
  });
  if(teams.every(team=>team.length===count))return {layout,teams};
 }
 // Bounded fallback for repeatedly crowded layouts, with two clear rows per team.
 const layout=[prop('eraser',-563,0),prop('eraser',563,0),prop('books',-310,0),
  prop('case',42,0),prop('tape',370,0)];
 const teams=[1,-1].map(sign=>Array.from({length:count},(_,i)=>({
  x:(i%3-1)*340+(random()-.5)*56,y:sign*((i<3?172:360)+random()*4)
 })));
 return {layout,teams};
}
