import {Prop} from './Dynamics';
import {yardKinds,yardModel} from './YardModels';

// Small enamel objects built in desk coordinates. Pack unlit colours in the
// normal channel so all the solid pieces can share a single mesh and material.
const outdoorKinds={...yardKinds,puddle:0,tennis:1,cone:2,baton:3};
function isYardKind(kind:Prop['kind']):kind is keyof typeof yardKinds{return kind in yardKinds}
type Pt=[number,number,number];
type Place=(x:number,y:number,z:number)=>{x:number,y:number,z:number};
export function schoolSupplies(world:Place,layout:Prop[],shadow=false){
 const positions:number[]=[],indices:number[]=[],uvs:number[]=[],normals:number[]=[];
 const ink=0x271d2a,cream=0xfff1bd;
 for(const p of layout){

  function vertex([x,y,z]:Pt,color:number,k=1){
   const a=world(p.x+p.c*x-p.s*y,p.y+p.s*x+p.c*y,z);
   positions.push(a.x,a.y,a.z);uvs.push(0,0);
   normals.push((color>>16)*k/255,((color>>8)&255)*k/255,(color&255)*k/255);
   return positions.length/3-1;
  }
  function ring(w:number,h:number,r:number,z:number,x=0,y=0){
   const pts:Pt[]=[];
   for(let i=0;i<4;i++){
    for(let j=0;j<=7;j++){
     const a=(i+j/7)*Math.PI/2;
     pts.push([x+(i===0||i===3?w-r:r-w)+Math.cos(a)*r,y+(i<2?h-r:r-h)+Math.sin(a)*r,z]);
    }
   }
   return pts;
  }
  function face(pts:Pt[],color:number){
   const start=positions.length/3;
   pts.forEach((v,i)=>{vertex(v,color);if(i>1)indices.push(start,start+i-1,start+i)});
  }
  function band(low:Pt[],high:Pt[],color:number,shade=true){
   const a=low.map((v,i)=>{
    const ang=low.length===42?i*Math.PI/21:(Math.floor(i/8)+(i%8)/7)*Math.PI/2;
    const k=shade?.79-.19*Math.cos(ang)-.09*Math.sin(ang):1;
    return [vertex(v,color,k),vertex(high[i],color,k)];
   });
   a.forEach(([l,h],i)=>{const [m,n]=a[(i+1)%a.length];indices.push(l,m,h,h,m,n)});
  }
  // Both outdoor shaders read local normals and two material IDs.
  if(isYardKind(p.kind)||p.kind==='puddle'||p.kind==='tennis'||p.kind==='cone'||p.kind==='baton'){
   const kind=outdoorKinds[p.kind];
   function point(pos:Pt,n:Pt,part=0){
    const i=vertex(pos,0);
    normals[3*i]=n[0];normals[3*i+1]=n[1];normals[3*i+2]=n[2];
    uvs[2*i]=kind;uvs[2*i+1]=part;
    return i;
   }
   if(shadow||p.kind==='puddle'){
    if(shadow&&p.kind==='puddle')continue;
    // Extend the quad for soft shadow falloff or detached beads. Keep
    // the water above the playing surface but below the shadows.
    const z=shadow?1.2:.55;
    // The whip top and mug cast a longer shadow than the other props.
    const margin=p.kind==='top'||p.kind==='cup'?96:68;
    const w=p.w+(shadow?margin:24),h=p.h+(shadow?margin:24);
    const part=p.kind==='melon'&&p.tint===1?5:0;
    const i=point([-w,-h,z],[0,0,1],part);
    point([w,-h,z],[0,0,1],part);point([w,h,z],[0,0,1],part);point([-w,h,z],[0,0,1],part);
    indices.push(i,i+1,i+2,i,i+2,i+3);
    continue;
   }
   if(isYardKind(p.kind)){
    yardModel(p.kind,point,indices,p.kind==='melon'&&p.tint===1);
    continue;
   }
   const steps=36;
   function join(start:number){
    for(let i=0;i<steps;i++){
     const a=start+i,b=start+(i+1)%steps;
     indices.push(a,b,a+steps,b,b+steps,a+steps);
    }
   }
   if(p.kind==='tennis'){
    const start=positions.length/3;
    for(let j=0;j<=22;j++){
     const lat=Math.PI*(j/22-.5),r=Math.cos(lat),z=Math.sin(lat);
     for(let i=0;i<steps;i++){
      const a=i*2*Math.PI/steps,x=r*Math.cos(a),y=r*Math.sin(a);
      point([p.r*x,p.r*y,p.r*(1+z)],[x,y,z]);
     }
     if(j)join(start+(j-1)*steps);
    }
    continue;
   }
   // Revolve each profile segment separately for crisp bevels, rubber
   // collars and recessed openings. Each row labels the following band.
   const tube=p.kind==='baton';
   const profile=tube?
    [[0,-76,3],[16,-88,3],[16,-95,2],[18,-96,2],[21,-96,2],[23,-93,1],
     [23,-87,2],[21,-85,0],[21,85,2],[23,87,1],[23,93,2],[21,96,2],
     [18,96,2],[16,95,3],[16,88,3],[0,76,3]]:
    [[0,1,1],[51,1,1],[54,4,1],[54,10,1],[51,13,1],[45,13,0],
     [43,16,0],[36,17,0],[33,20,0],[12,88,0],[12,94,0],[10,96,0],
     [7,96,3],[6,94,3],[6,79,3],[0,79,3]];
   for(let j=1;j<profile.length;j++){
    const [r,h,part]=profile[j-1],[r2,h2]=profile[j];
    const len=Math.hypot(h2-h,r2-r),nr=(h2-h)/len,nh=(r-r2)/len;
    const start=positions.length/3;
    for(const [radius,height] of [profile[j-1],profile[j]]){
     for(let i=0;i<steps;i++){
      const a=i*2*Math.PI/steps,x=Math.cos(a),y=Math.sin(a);
      if(tube)point([height,radius*x,23+radius*y],[nh,nr*x,nr*y],part);
      else point([radius*x,radius*y,height],[nr*x,nr*y,nh],part);
     }
    }
    join(start);
   }
   continue;
  }
  if(shadow){
   const step=['books','case','eraser','tape'].includes(p.kind)?8:3;
   for(let i=0;i<3;i++)face(ring(p.w+3*i,p.h+3*i,p.r+3*i,1+i*.05,step*(1+i),step*.625*(1+i)),0x361626);
   continue;
  }
  if(p.kind==='milk'){
   // Blue carton, folded ends, a spotted cow and a striped drinking straw.
   const blue=0x1473c4,white=0xfffdf2;
   const edge=(z:number)=>ring(48,64,6,z);
   band(edge(1),edge(5),ink);band(edge(5),edge(36),blue);band(edge(36),edge(40),ink);
   face(edge(40),ink);face(ring(45,61,4,41),white);
   face(ring(44,13,3,42,0,47),blue);
   face(ring(44,9,2,42,0,-51),blue);
   for(const side of [-1,1]){
    face(ring(11,10,7,43,side*25,-20),ink);
    face(ring(6,5,4,44,side*25,-20),0xff9f84);
   }
   for(const [w,h,z,col] of [[26,28,45,ink],[23,25,46,white]])
    face(ring(w,h,19,z,0,1),col);
   face(ring(10,12,9,47,-11,-9),ink);
   face(ring(20,11,10,48,0,14),0xff9f84);
   for(const sign of [-1,1]){
    face(ring(3,4,3,49,sign*11,-6),sign<0?white:ink);
    face(ring(2,3,2,49,sign*7,14),ink);
   }
   face(ring(5,45,4,50,37,6),ink);
   face(ring(3.5,43,3,51,37,6),white);
   for(let y=-32;y<47;y+=13)face(ring(3.5,3,1,52,37,y),0xff3832);
   continue;
  }
  if(p.kind==='chocolate'){
   // Six beveled squares peeking out of a violet wrapper with a silver foil lip.
   const base=(z:number)=>ring(70,38,5,z);
   band(base(2),base(17),0x4a1a18);face(base(17),ink);
   for(const x of [-54,-25,4])for(const y of [-18,18]){
    const tile=(d:number,z:number)=>ring(14-d,17-d,3,z,x,y);
    band(tile(0,17),tile(4,26),0x9c4c30);
    face(tile(4,26),0x72301e);
    face(ring(9,1.5,1,27,x,y-11),0xec9961);
   }
   const wrap=(z:number)=>ring(26,38,3,z,44,0);
   band(wrap(1),wrap(28),0x471589);face(wrap(28),0x8533bd);
   for(const [x,w,c] of [[20,6,0xb0becf],[17,3,0xfffaf1],[64,3,0xffbd24]])
    face(ring(w,38,1,29,x,0),c);
   for(const [r,z,c] of [[16,30,ink],[14,31,0xffce36],[10,32,0xfff6db]])
    face(ring(r,r,r,z,44,0),c);
   continue;
  }
  if(p.kind==='candy'){
   // Twisted lemon-coloured wrapper with a striped pink centre.
   for(const s of [-1,1]){
    for(const [w,h,z,c] of [[58,23,17,ink],[55,19,18,0xffcb21]])
     face([[s*24,-6,z],[s*w,-h,z],[s*(w-4),0,z],[s*w,h,z],[s*24,6,z]],c);
    face([[s*28,0,19],[s*50,-7,19],[s*50,6,19]],0xf47511);
   }
   const bottom=ring(37,25,25,5),waist=ring(37,25,25,20),top=ring(32,21,21,32);
   band(ring(37,25,25,2),bottom,ink);
   band(bottom,waist,0xd21966);band(waist,top,0xff4081);face(top,0xff4081);
   for(const x of [-16,0,16])
    face([[x,-18,33],[x+9,-18,33],[x,18,33],[x-9,18,33]],cream);
   face(ring(15,2,2,34,-5,-12),0xffffff);
   continue;
  }
  if(p.kind==='biscuit'){
   const disc=(r:number,z:number)=>ring(r,r,r,z);
   for(const [lo,hi,r,c] of [[1,11,48,0x58271b],[11,19,45,cream],[19,29,48,0x58271b]])
    band(disc(r,lo),disc(r,hi),c);
   for(const [r,z,c] of [[48,29,ink],[45,30,0x9c522e],[37,31,0x421e1c],[33,32,0x75351f]])
    face(disc(r,z),c);
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    face(ring(2.6,2.6,2.6,31,41*Math.sin(a),41*Math.cos(a)),0x542011);
    if(i%2===0)face(ring(5,5,5,33,23*Math.sin(a),23*Math.cos(a)),0xd17b42);
   }
   face(disc(13,34),ink);face(disc(10,35),0xffb34a);
   continue;
  }
  if(p.kind==='soda'){
   // A horizontal bottle of orange soda. Each profile segment is a tapered cylinder.
   const glass=0x8ee8dd,orange=0xff9712,red=0xe82e18;
   const profile=[
    [-100,25,ink],[-97,32,glass],[-92,34,0x28635e],[-88,34,orange],
    [-76,33,ink],[-73,34,cream],[-68,34,red],[-64,34,cream],
    [0,34,red],[4,34,cream],[9,34,ink],[12,33,orange],
    [27,33,0xffb52d],[41,29,orange],[56,17,glass],[68,15,0xb3fff2],
    [79,15,ink],[82,19,glass],[86,19,ink],[88,20,red],[97,20,ink],[100,18,red]
   ];
   const point=(x:number,r:number,a:number):Pt=>[x,r*Math.sin(a),35+r*Math.cos(a)];
   for(let i=1;i<profile.length;i++){
    const [x,r,col]=profile[i-1],[u,s]=profile[i];
    for(let j=0;j<32;j++){
     const a=j*Math.PI/16,b=a+Math.PI/16;
     const light=j===28&&col!==ink?0xfffdeb:j%2===0&&x===88?0xffad51:col;
     const k=j===28?1:j<3||j>=25?1:j<6?.86:.59;
     const v=vertex(point(x,r,a),light,k);
     vertex(point(u,s,a),light,k);vertex(point(u,s,b),light,k);vertex(point(x,r,b),light,k);
     indices.push(v,v+1,v+2,v,v+2,v+3);
    }
   }
   for(const [x,r,c] of [[-100,25,0x305755],[100,18,red],[101,12,cream]])
    face(Array.from({length:32},(_,i)=>point(x,r,i*Math.PI/16)),c);
   // Citrus wheel and leaf printed on the curved label.
   const label=(x:number,y:number,d:number)=>point(x,35+d,y/34);
   for(const [a,b,c] of [[.8,.9,red],[.9,1.18,0xe84717],[1.18,1.26,red]])
    face([point(-65,34.5,a),point(0,34.5,a),point(0,34.5,b),point(-65,34.5,b)],c);
   for(const [x,u] of [[-89,-78],[13,26]])
    face([point(x,34.6,.35),point(u,34.6,.35),point(u,34.6,.46),point(x,34.6,.46)],0xfffbd5);
   for(const [r,c,z] of [[25,red,0],[21,0xffb510,1],[17,cream,2]])
    for(let i=0;i<32;i++){
     const wedge=(a:number)=>label(-33+r*Math.cos(a),r*Math.sin(a),z);
     face([label(-33,0,z),wedge(i*Math.PI/16),wedge((i+1)*Math.PI/16)],c);
    }
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const pulp=(t:number)=>label(-33+15*Math.cos(t),15*Math.sin(t),3);
    face([label(-33,0,3),pulp(a+.09),pulp(a+.69)],orange);
   }
   face([label(-23,-17,3),label(-20,-29,3),label(-3,-33,3),label(-10,-20,3)],0x16873d);
   continue;
  }
  if(p.kind==='chips'){
   // Heat-sealed edges and a puffed foil packet with a potato mascot.
   const red=0xed2620,yellow=0xffcd20;
   for(const sign of [-1,1]){
    face(ring(62,10,2,17,0,sign*71),ink);
    face(ring(60,8,1,18,0,sign*71),yellow);
    for(let x=-56;x<=56;x+=7)face(ring(1.5,6,1,19,x,sign*71),0xe27a19);
   }
   const layers=[[59,65,3,2,ink],[62,69,6,16,0x922039],[59,67,8,23,red],
    [53,59,12,37,0xff4331],[46,52,15,44,red]];
   for(let i=1;i<layers.length;i++){
    const edge=([w,h,r,z]:number[])=>ring(w,h,r,z);
    band(edge(layers[i-1]),edge(layers[i]),layers[i-1][4]);
   }
   face(ring(46,52,15,44),red);
   for(const x of [-35,-19,19,35])
    face([[0,8,45],[x-7,-48,45],[x+7,-48,45]],0xff6630);
   for(const [w,h,z,c] of [[36,30,46,ink],[33,27,47,yellow],[30,23,48,0xffe888]])
    face(ring(w,h,h,z,0,11),c);
   for(const x of [-12,12]){
    face(ring(4,7,4,49,x,6),ink);
    face(ring(2,2,2,50,x-1,3),cream);
    face(ring(5,3,3,49,x*1.65,15),0xff8051);
   }
   face([[-12,15,49],[12,15,49],[6,25,49],[-6,25,49]],ink);
   face(ring(5,2,2,50,0,23),red);
   for(const [w,h,z,c] of [[43,12,51,ink],[40,10,52,0x124c93]])
    face(ring(w,h,5,z,0,-28),c);
   // Block lettering stays part of the mesh as the packet spins.
   const letters=['11101010101110111','10001010101010100','10001110101110111','10001010101000001','11101010101000111'];
   letters.forEach((row,j)=>row.split('').forEach((v,i)=>{
    const x=(i-8)*4,y=-34+j*3;
    if(v==='1')face([[x-2,y-1.5,53],[x+2,y-1.5,53],[x+2,y+1.5,53],[x-2,y+1.5,53]],cream);
   }));
   continue;
  }
  if(p.kind==='cap'){
   // Crimped steel skirt, rolled rim and a printed enamel star.
   const rim=(r:number,z:number,flute=0):Pt[]=>Array.from({length:42},(_,i)=>{
    const a=i*Math.PI/21,d=r-flute*(i%2);
    return [Math.cos(a)*d,Math.sin(a)*d,z];
   });
   band(rim(46,1,4),rim(46,5,4),ink,false);
   band(rim(46,5,4),rim(40,18,2),0xffefcb);
   band(rim(40,18,2),rim(38,22),ink,false);
   for(const [r,z,color] of [[38,22,ink],[35,23,cream],[32,24,p.tint],[25,25,cream],[22,26,p.tint]])
    face(rim(r,z),color);
   const point=(i:number):Pt=>{
    const a=i*Math.PI/5-Math.PI/2,d=i%2?9:20;
    return [Math.cos(a)*d,Math.sin(a)*d,27];
   };
   for(let i=0;i<10;i++)face([[0,0,27],point(i),point(i+1)],cream);
   continue;
  }
  if(p.kind==='eraser'){
   const col=p.tint;
   for(const [lo,hi,r,c] of [[1,5,35,ink],[5,28,36,0xdebea4],[28,32,36,ink]])
    band(ring(r,54+r,r,lo),ring(r,54+r,r,hi),c);
   face(ring(36,90,36,32),ink);
   face(ring(33,87,33,33),0xffeaca);
   const wrap=(z:number)=>ring(38,41,5,z);
   band(wrap(2),wrap(34),col);face(wrap(34),ink);
   face(ring(35,38,3,35),col);
   for(const y of [-28,28])face(ring(34,2,1,36,0,y),cream);
   face(ring(21,6,2,36),cream);
   continue;
  }
  if(p.kind==='books'){
   // Bound spines, exposed page edges, staggered covers and a subject sticker.
   const covers=p.count===3?[0x3285ba,0xffab36,0xe64e42]:[0xea6141,0x397bcc];
   for(let j=0;j<p.count;j++){
    const h=2+j*24,k=j===1?-1:1,col=p.tint||covers[j];
    const edge=(z:number)=>ring(91,67,7,h+z,k*3,k*2);
    const pages=(z:number)=>ring(87,63,5,h+z,k*3,k*2);
    band(edge(0),edge(3),ink);band(edge(3),edge(6),col);
    band(pages(6),pages(17),0xffedbc);band(pages(11),pages(12),0xc38655);
    band(edge(17),edge(22),col);band(edge(22),edge(24),ink);
    face(edge(24),ink);
    face(ring(87,63,5,h+24.7,k*3,k*2),col);
    const x=-87+k*3,y=66+k*2;
    face([[x,y,h+3],[x+12,y,h+3],[x+12,y,h+21],[x,y,h+21]],col);
   }
   const z=p.count*24+3;
   face(ring(3,60,2,z,-70,0),0xffc46b);
   face(ring(44,19,4,z,9,-21),ink);
   face(ring(41,16,3,z+1,9,-21),cream);
   for(const x of [-8,26]){
    face(ring(10,2,1,z+2,x,-21),ink);
    if(x<0)face(ring(2,10,1,z+2,x,-21),ink);
   }
   for(const [r,c] of [[23,ink],[19,0xffcf34],[11,0xfff6d6]])
    face(ring(r,r,r,z+1+(23-r)*.1,44,26),c);
   for(const y of [17,29])face(ring(26,2,1,z,-23,y),cream);
   continue;
  }
  if(p.kind==='tape'){
   const loop=(r:number,z:number)=>ring(r,r,r,z);
   for(const [base,top,color] of [[1,5,ink],[5,13,0xff8b1b],[13,34,0xffbc27],[34,37,cream],[37,40,ink]])
    band(loop(57,base),loop(57,top),color);
   band(loop(29,1),loop(29,40),0xa9623f);
   for(const [a,b,c] of [[57,53,ink],[53,49,cream],[49,37,0xffc536],[37,33,0xfff4c2],[33,29,ink]])
    band(loop(a,40),loop(b,40),c,false);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    face([a,a+.088,a+.088,a].map((t,j)=>[(j<2?39:47)*Math.cos(t),(j<2?39:47)*Math.sin(t),41] as Pt),0xee6633);
   }
   continue;
  }
  const shape=(inset:number,z:number)=>ring(p.w-inset,p.h-inset,p.r-inset,z);
  for(const [lo,hi,base,top,c] of [[1,5,4,1,ink],[5,12,1,1,0x165683],[12,30,1,1,0x26afa9],[30,35,1,1,ink],[35,42,0,0,0x185889],[42,49,0,3,0x48e1db]])
   band(shape(base,lo),shape(top,hi),c);
  face(shape(3,49),ink);face(shape(7,50),0x8df5e5);face(shape(10,51),0x1ec2bb);
  // Racing stripe, inset name tag and foil star sticker.
  for(const [x,w,c] of [[52,14,cream],[75,4,0xff5a3c]])
   face([[x,-42,52],[x+w,-42,52],[x+w-28,42,52],[x-28,42,52]],c);
  face(ring(32,15,5,52,-78,-12),ink);face(ring(29,12,3,53,-78,-12),cream);
  for(let j=0;j<2;j++)face(ring(21-j*6,1.8,1,54,-79-j*5,-15+j*8),0x45536a);
  for(const [r,z,c] of [[39,54,ink],[33,55,cream],[27,56,0xffbd11]]){
   function point(i:number):Pt{
    const a=i*Math.PI/5-1.38,d=i%2?r*.51:r;
    return [d*Math.cos(a)-4,d*Math.sin(a),z];
   }
   for(let i=0;i<10;i++)face([[-4,0,z],point(i),point(i+1)],c);
  }
  for(const [w,y,lo,hi,c] of [[22,54,12,42,ink],[18,55,16,39,0xffc42f],[15,56,31,37,cream],[10,56,19,23,0xb26228]])
   face([[-w,y,lo],[w,y,lo],[w,y,hi],[-w,y,hi]],c);
 }
 return {positions,indices,uvs,normals};
}
