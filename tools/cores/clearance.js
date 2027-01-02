import {MarchingCubes} from 'three/examples/jsm/objects/MarchingCubes.js'
import * as T from 'three'
const $=s=>document.querySelector(s),canvas=$('canvas'),PI=Math.PI,{sin,cos,sqrt}=Math,V=(...p)=>new T.Vector3(...p)
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true}),scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,.1,8)
eye.position.z=4
const target=new T.WebGLRenderTarget(1080,1080,{samples:2,depthTexture:new T.DepthTexture(1080,1080)}),screen=new T.Scene()
renderer.setSize(1080,1080,false)
function group(parent,...p){let g=new T.Group();parent.add(g);if(p.length)g.position.set(...p);return g}
const tumble=group(scene),axis=group(tumble),ghost=group(axis),shark=group(axis)
let dark=0x180c2b,lime=0xd4ff0a,pink=0xff2788,white=0xfff6ce,purple=0x654293,red=0xff252b
const rgb=n=>new T.Color(n).convertLinearToSRGB()
const mats=new Map()
function mat(color){
 if(!mats.has(color))mats.set(color,new T.ShaderMaterial({uniforms:{tint:{value:rgb(color)}},
 vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 n;uniform vec3 tint;
 void main(){vec3 N=normalize(n);if(!gl_FrontFacing)N=-N;float l=dot(N,normalize(vec3(-.5,.8,.55)));
 vec2 z=mod(gl_FragCoord.xy,5.)-2.5;
 float ink=step(length(z),1.35)*(1.-smoothstep(-.4,.32,l));
 vec3 c=tint*(.55+.21*smoothstep(-.45,.05,l)+.24*smoothstep(.08,.16,l));
 c+=vec3(.17,.13,.06)*smoothstep(.74,.8,l)*length(tint);
 c+=vec3(.26,.14,.27)*pow(1.-max(N.z,0.),4.);
 c=mix(c,vec3(.07,.028,.13),.42*ink);
 float gloss=pow(max(dot(N,normalize(vec3(-.38,.57,1.))),0.),48.);
 c+=gloss*vec3(.37,.32,.39)*min(1.,length(tint));
 if(tint.g>.97&&tint.b<.12)c=mix(c,vec3(.05,.68,.22),.61*(1.-smoothstep(-.55,.16,l)));
 if(tint.r>.98&&tint.g<.22&&tint.b<.22){
  c=mix(vec3(.43,.016,.125),c,smoothstep(-.45,.33,l));
  c+=vec3(.29,.17,.13)*smoothstep(.4,.8,gloss);
 }
 if(tint.r<.15&&tint.g<.08)c=tint*.65;
 gl_FragColor=vec4(c,1.);}`}))
 return mats.get(color)
}
const outline=new T.ShaderMaterial({side:T.BackSide,vertexShader:'void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*.008;gl_Position=projectionMatrix*p;}',fragmentShader:'void main(){gl_FragColor=vec4(.064,.024,.11,1.);}'})
function mesh(parent,geo,color,line=true){
 const m=new T.Mesh(geo,mat(color));parent.add(m);if(line)m.add(new T.Mesh(geo,outline));return m
}
const sphere=new T.SphereGeometry(1,40,26)
function blob(g,c,x,y,z,a,b=a,d=a,line=true){let m=mesh(g,sphere,c,line);m.position.set(x,y,z);m.scale.set(a,b,d);return m}
// Variable-radius swept solid with a parallel transported cross section.
function sweep(g,c,pts,rad,line=true){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(...p))),n=54,k=20,F=curve.computeFrenetFrames(n,false),v=[],idx=[]
 for(let i=0;i<=n;i++){let t=i/n,o=curve.getPointAt(t),u=t*(rad.length-1),j=Math.min(rad.length-2,Math.floor(u)),r=T.MathUtils.lerp(rad[j],rad[j+1],u-j)
 for(let a=0;a<k;a++){let b=a*2*PI/k,p=o.clone().addScaledVector(F.normals[i],r*cos(b)).addScaledVector(F.binormals[i],r*sin(b));v.push(...p.toArray())
 if(i){let h=i*k+a,l=i*k+(a+1)%k;idx.push(h-k,l-k,h,h,l-k,l)}}}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(g,geo,c,line)
}
function ribbon(g,c,fn,n=36){
 let v=[],idx=[]
 for(let i=0;i<=n;i++)for(let j=0;j<=12;j++){
  v.push(...fn(i/n,j/12));let a=i*13+j
  if(i&&j)idx.push(a-14,a-13,a-1,a-1,a-13,a)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();let m=mesh(g,geo,c,false);m.material.side=T.DoubleSide;return m
}
// Smooth unions of ellipsoids and tapered strokes give the hands, fire
// crest and glove continuous surfaces. Only keep the final triangles.
function sculpt(g,color,size,res,draw,center=[0,0,0]){
 const mc=new MarchingCubes(res,mat(color),false,false,145000)
 mc.isolation=0;mc.field.fill(-1)
 let step=2*size/res
 function dab(x,y,z,a,b=a,c=a,k=.018){
  let ax=(x-center[0]+size)/step,ay=(y-center[1]+size)/step,az=(z-center[2]+size)/step
  const span=d=>Math.ceil(d*(1+k/Math.min(a,b,c))/step)+2
  let rx=span(a),ry=span(b),rz=span(c)
  for(let iz=Math.max(0,Math.floor(az-rz));iz<=Math.min(res-1,az+rz);iz++)
  for(let iy=Math.max(0,Math.floor(ay-ry));iy<=Math.min(res-1,ay+ry);iy++)
  for(let ix=Math.max(0,Math.floor(ax-rx));ix<=Math.min(res-1,ax+rx);ix++){
   let j=(iz*res+iy)*res+ix,v=mc.field[j],d=(1-step*sqrt(((ix-ax)/a)**2+((iy-ay)/b)**2+((iz-az)/c)**2))*Math.min(a,b,c)
   let h=Math.max(0,k-Math.abs(v-d))
   mc.field[j]=Math.max(v,d)+.25*h*h/k
  }
 }
 function stroke(pts,sx=1,sz=1,k=.012){
  let path=new T.CatmullRomCurve3(pts.map(p=>V(...p.slice(0,3))))
  let n=Math.ceil(path.getLength()/(step*.75))
  for(let i=0;i<=n;i++){let t=i/n,u=t*(pts.length-1),j=Math.min(pts.length-2,Math.floor(u)),p=path.getPoint(t)
   let r=T.MathUtils.lerp(pts[j][3],pts[j+1][3],u-j)
   dab(p.x,p.y,p.z,r*sx,r,r*sz,k)}
 }
 draw(dab,stroke);mc.update()
 let geo=new T.BufferGeometry()
 for(let a of ['position','normal'])geo.setAttribute(a,new T.BufferAttribute(mc.geometry.attributes[a].array.slice(0,mc.count*3),3))
 geo.scale(size,size,size);geo.translate(...center);mc.geometry.dispose()
 const solid=mesh(g,geo,color)
 const depth=new Float32Array(res*res),rear=depth.slice()
 for(let j=0;j<depth.length;j++){
  for(let i=1;i<res-1;i++){
   let k=i*depth.length+j
   if(mc.field[k]>0){rear[j]=center[2]-size+step*(i-mc.field[k]/(mc.field[k]-mc.field[k-depth.length]));break}
  }
  for(let i=res-2;i>0;i--){
   let k=i*depth.length+j
   if(mc.field[k]>0){
    depth[j]=center[2]-size+step*(i+mc.field[k]/(mc.field[k]-mc.field[k+depth.length]));break
   }
  }
 }
 solid.userData.surface=(x,y,back=false)=>{
  let u=(x-center[0]+size)/step,v=(y-center[1]+size)/step,i=Math.floor(u),j=Math.floor(v),k=j*res+i
  const mix=T.MathUtils.lerp
  const z=back?rear:depth;return mix(mix(z[k],z[k+1],u-i),mix(z[k+res],z[k+res+1],u-i),v-j)
 }
 return solid
}
function line(g,c,pts,r=.008){return sweep(g,c,pts,[.0004,r,r,.0004],false)}
const head=group(ghost,0,.018,.025),hands=[],flames=[],fists=[]
let crest=sculpt(head,lime,.61,122,(dab,stroke)=>{
 dab(0,-.012,0,.398,.349,.339)
 stroke([[-.175,.12,-.01,.191],[-.174,.302,-.048,.13],[-.059,.451,-.026,.065],[-.029,.548,.003,.008]],.98,1.05,.025)
 stroke([[.018,.167,-.032,.204],[.069,.345,-.04,.153],[.246,.495,-.079,.103],[.233,.616,-.046,.052],[.152,.637,.011,.006]],1,1.13,.025)
 stroke([[.208,.077,-.052,.145],[.328,.207,-.071,.09],[.391,.356,-.031,.05],[.365,.442,.004,.007]],1,.89,.015)
 stroke([[-.093,.048,-.19,.138],[-.13,.236,-.257,.091],[-.04,.349,-.301,.047],[-.064,.411,-.278,.005]])
},[0,.137,0])
// Delicate animated bend, anchored above the eyes and shared by the ink silhouette.
let clock={value:0},heat={value:0}
// Trace tapered inlays along the sculpt. Both surfaces use the same flame displacement.
const fireLayers=[crest,crest.children[0]]
function inlay(parent,skin,c,points,depth=.004,reverse=false){
 let path=new T.CatmullRomCurve3(points.map(([x,y,w])=>V(x,y,w)))
 return ribbon(parent,c,(u,h)=>{
  let v=path.getPoint(u)
  let x=v.x+v.z*(2*h-1),y=v.y
  let z=skin.userData.surface(x,y,reverse)
  return [x,y,z+(reverse?-1:1)*(depth+.002*sin(PI*h))]
 },52)
}
const yellow=0xfff47b,ice=0xfcffdb
for(let [c,pts] of [
 [yellow,[[-.035,.045,0],[-.086,.17,.061],[-.014,.299,.056],[.121,.393,.045],[.214,.499,.029],[.217,.59,0]]],
 [0xfffee0,[[-.059,.085,0],[-.063,.165,.017],[-.018,.235,.012],[.048,.302,0]]],
 [yellow,[[-.236,.17,0],[-.221,.266,.028],[-.136,.392,.024],[-.077,.457,0]]],
 [0x94df04,[[.157,.157,0],[.217,.193,.046],[.321,.272,.035],[.374,.359,0]]],
 [yellow,[[.242,.18,0],[.304,.25,.015],[.344,.322,0]]],
 [0x8cd511,[[.084,.087,0],[.065,.197,.029],[.116,.288,.031],[.208,.349,0]]]
])fireLayers.push(inlay(head,crest,c,pts,c===yellow?.007:c===0xfffee0?.012:.004))
// Vary the section continuously from round at the root to a folded blade at the tip.
function curl(parent,c,pts,radii,depth,ink=true){
 const path=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
 const radial=new T.CatmullRomCurve3(radii.map((r,i)=>V(i,r,0)))
 function sample(u,a){
  const p=path.getPoint(u),t=path.getTangent(u),r=radial.getPoint(u).y
  const side=V(-t.y,t.x,0).normalize(),normal=t.clone().cross(side)
  return p.addScaledVector(side,r*cos(a)).addScaledVector(normal,r*depth*sin(a)).toArray()
 }
 const m=ribbon(parent,c,(u,h)=>sample(u,h*2*PI),64)
 if(ink)m.add(new T.Mesh(m.geometry,outline))
 return m
}
const trailing=[
 curl(head,0xb2f600,[[-.259,.088,-.03],[-.358,.187,-.056],[-.383,.298,-.029],[-.333,.406,-.005],[-.352,.473,.028]],[.104,.073,.049,.026,.0004],.9),
 curl(head,0xbaee07,[[.053,.287,-.094],[.131,.417,-.145],[.247,.591,-.091],[.127,.684,-.018],[.012,.661,.044]],[.144,.105,.064,.031,.0006],.98),
 curl(head,0xf8ff81,[[-.287,.16,.017],[-.342,.212,.013],[-.355,.291,.013],[-.334,.351,.01]],[.001,.016,.01,.0002],.5,false),
 curl(head,0xfffb88,[[.254,.552,-.01],[.206,.635,.012],[.15,.668,.018],[.059,.67,.041]],[.001,.019,.012,.0003],.52,false)
]
for(const o of trailing)fireLayers.push(o,...o.children)

function bendFire(part){
 let m=part.material=part.material.clone()
 m.uniforms.tick=clock;m.uniforms.heat=heat
 m.vertexShader='uniform float tick,heat;'+m.vertexShader.replace('void main(){','void main(){vec3 flamePos=position;float bend=smoothstep(.205,.64,position.y);flamePos.x+=bend*(.067+.026*heat)*sin(5.*tick-position.y*11.+position.x*5.);flamePos.y+=bend*(.043*sin(6.5*tick-position.y*8.+position.x*11.)+.035*heat);flamePos.z+=bend*.034*cos(tick*3.+position.x*14.);').replace('vec4(position,1.)','vec4(flamePos,1.)')
}
fireLayers.forEach(bendFire)
const tail=group(ghost,0,-.19,-.04)
curl(tail,lime,[[.12,.025,-.04],[.146,-.122,-.09],[.02,-.214,-.08],[-.195,-.244,-.014],[-.232,-.359,.06],[-.095,-.45,.099],[.155,-.43,.077],[.225,-.313,.052],[.126,-.27,.078],[.039,-.307,.099],[.085,-.338,.098]],[.217,.161,.111,.081,.07,.054,.044,.034,.029,.017,.001],.95)
line(tail,0xfffeb2,[[.164,-.126,.043],[.04,-.204,.039],[-.16,-.235,.071],[-.23,-.336,.129],[-.152,-.411,.14]],.012)
// Two independent tapering tongues split away from the main spiral.
sweep(tail,0x98ea08,[[.018,-.155,-.14],[-.165,-.176,-.117],[-.311,-.247,-.082],[-.345,-.359,.02],[-.299,-.409,.051]],[.058,.05,.035,.02,.001],false)
sweep(tail,0xffef61,[[-.174,-.382,.069],[-.106,-.451,.06],[.066,-.514,.029],[.202,-.473,.011],[.278,-.37,.01]],[.03,.037,.023,.012,.001],false)
line(tail,0xffffdb,[[-.135,-.443,.15],[.005,-.455,.155],[.146,-.441,.123],[.208,-.392,.107],[.21,-.325,.083]],.006)
// A travelling curl runs down every layer of the tail, including the outline.
tail.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material=o.material.clone();m.uniforms.tick=clock;m.uniforms.heat=heat
 m.vertexShader='uniform float tick,heat;'+m.vertexShader.replace('void main(){','void main(){vec3 P=position;float w=smoothstep(.11,.46,-P.y);float a=tick*4.8+P.y*8.-P.x*4.;P.z+=w*.096*sin(a);P.x+=w*.067*cos(a*.83);P.y+=w*(.042*sin(a+.6)+.06*heat);').replace('vec4(position,1.)','vec4(P,1.)')
})
const hand=sculpt(ghost,lime,.217,64,(dab,stroke)=>{
 dab(0,0,0,.103,.087,.067)
 stroke([[-.052,0,.005,.043],[-.103,.031,.042,.036],[-.11,.065,.066,.037]])
 stroke([[-.042,.051,0,.039],[-.067,.12,.016,.034],[-.049,.167,.045,.039]])
 stroke([[.015,.054,0,.039],[.036,.132,.025,.036],[.057,.153,.058,.04]])
 stroke([[.058,.015,0,.038],[.117,.063,.018,.031],[.135,.082,.057,.035]])
},[0,.036,0]);ghost.remove(hand)
for(let s of [-1,1]){
 let h=group(ghost,0,0,0);hands.push(h)
 let palm=group(h);palm.scale.x=s;palm.add(hand.clone())
 line(palm,0x658500,[[-.066,.028,.054],[-.039,.023,.066],[-.026,-.005,.067],[-.033,-.041,.06]],.004)
 for(const [x,y] of [[-.048,.172],[.056,.158],[.133,.088],[-.11,.07]]){
  const z=hand.userData.surface(x,y)
  blob(palm,0xfffbaa,x,y,z,.018,.011,.004,false).rotation.z=.45
 }
 line(palm,0x7aaa00,[[.009,.036,.063],[.046,.007,.062],[.063,-.021,.047]],.003)
 for(let j=0;j<3;j++){
  const start=-.025+j*.041
  inlay(palm,hand,0xf6ff85,[[start,-.047,0],[start+.014,-.009,.007],[start+.005,.032,0]],.002,true)
 }
 let w=group(ghost,s*.568,s*-.298,-.065)
 sweep(w,lime,[[0,-.052,0],[-.014,.008,0],[.024,.069,0],[.02,.119,0],[.065,.156,0]],[.001,.064,.03,.014,.001])
 sweep(w,0xfff780,[[-.026,-.021,.029],[-.016,.006,.05],[.013,.039,.039],[.029,.087,.015]],[.001,.029,.013,.001],false)
 sweep(w,0xbeff00,[[-.01,.006,-.01],[-.054,.05,0],[-.03,.106,0]],[.038,.017,.001],false)
 flames.push([w,-.24])
}
const armMeshes=[],arms=[],eyes=[]
const torso=group(shark,0,.047,0)
const body=sculpt(torso,purple,.60,124,(dab,stroke)=>{
 dab(0,0,0,.37,.31,.439)
 dab(0,.018,.236,.303,.186,.317,.061)
 dab(0,-.116,.103,.343,.231,.376,.068)
 stroke([[0,.015,-.137,.22],[0,-.039,-.308,.168],[.056,-.074,-.449,.104]],.94,1,.018)
})
// Give the mouth a rounded return into the cheeks. The same profile drives
// the recess, the lip outlines and the individual enamel roots.
function grin(fish,x){
 const w=x/(fish?.296:.25)
 const top=(fish?-.052:-.096)+(fish?.069:.077)*w*w
 const gap=(fish?.205:.153)*Math.max(0,cos(w*PI/2))**.84
 return [top,gap]
}
function carve(skin,fish){
 const geo=skin.geometry,pts=geo.attributes.position,n=geo.attributes.normal
 const lip=new Float32Array(pts.count)
 function recess(x,y){
  const [top,gap]=grin(fish,x),v=(top-y)/gap
  if(!(v>0&&v<1))return 0
  return (fish?.81:.62)*gap*(1-Math.exp(-7*v))*(1-Math.exp(-7*(1-v)))
 }
 for(let i=0;i<pts.count;i++){
  let x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i)
  if(z<.09)continue
  const d=recess(x,y)
  if(d===0)continue
  lip[i]=Math.min(1,d*80)
  const dx=(recess(x+.001,y)-recess(x-.001,y))*500
  const dy=(recess(x,y+.001)-recess(x,y-.001))*500
  const normal=V(n.getX(i)+n.getZ(i)*dx,n.getY(i)+n.getZ(i)*dy,n.getZ(i)).normalize()
  n.setXYZ(i,...normal.toArray())
  pts.setZ(i,z-d)
 }
 geo.setAttribute('lip',new T.BufferAttribute(lip,1))
 let m=skin.material=skin.material.clone()
 m.vertexShader='attribute float lip; varying float pocket;varying vec3 local;'+m.vertexShader.replace('void main(){','void main(){pocket=lip;local=position;')
 m.fragmentShader='varying float pocket;varying vec3 local;'+m.fragmentShader.replace('gl_FragColor=vec4(c,1.);',`
  ${fish?`
  float side=abs(local.x);
  float border=local.y+.035-.041*local.z-.32*side*side+.037*sin(10.*local.z+1.6)*smoothstep(.1,.33,side)+.115*smoothstep(.18,.45,-local.z);
  float belly=1.-smoothstep(-.006,.002,border);
  c=mix(c,vec3(1.,.957,.85)*(.63+.35*smoothstep(-.6,.05,l))+.08*gloss-.1*ink,belly);
  c=mix(c,vec3(.22,.09,.31),.55*(1.-smoothstep(.0,.005,abs(border))));
  c+=vec3(.065,.06,.14)*smoothstep(.06,.21,local.y);
  `:`
  c+=vec3(.13,.035,.015)*smoothstep(.09,.34,local.y);
  c=mix(c,vec3(.38,.9,.08),.46*smoothstep(.16,.32,-local.y));
  `}
  c=mix(c,vec3(.067,.021,.105)+vec3(.31,.016,.093)*smoothstep(.115,.27,-local.y),smoothstep(.03,.52,pocket));
  gl_FragColor=vec4(c,1.);`)
}
carve(body,true);carve(crest,false)
// Tapered lateral fins with a lighter ventral ridge.
for(let sign of [-1,1]){
 let flipper=group(torso);flipper.scale.x=sign
 ribbon(flipper,0x482d72,(u,h)=>{
   let w=(1-u)**1.3
   return [.195+.213*u,-.092-.096*u+.033*sin(PI*u)*sin(PI*h),-.264-.239*u+.134*w*(h-.5)]
 })
 line(flipper,0xa38adf,[[.195,-.092,-.197],[.266,-.124,-.304],[.347,-.161,-.42],[.408,-.188,-.503]],.009)
}
let fin=group(torso,.047,-.032,-.397)
// Loft cross sections of decreasing chord and camber into a flexible fin.
function foil(parent,rows){
 let leading=new T.CatmullRomCurve3(rows.map(([y,z])=>V(0,y,z)))
 let trailing=new T.CatmullRomCurve3(rows.map(([y,z,end])=>V(0,y,end)))
 const sample=(t,a)=>{
  let p=leading.getPoint(t),q=trailing.getPoint(t)
  let w=(1-cos(a))*.5
  let x=.21*Math.abs(p.z-q.z)*sin(a)*(1.25-.67*w)
  return [x,p.y,p.z+(q.z-p.z)*w]
 }
 let finSkin=ribbon(parent,0x462775,(u,h)=>sample(u,h*PI*2),46)
 for(let s of [-1,1]){
  ribbon(parent,0xa887ed,(u,h)=>{
   let a=s*(.42+.28*sin(PI*u)*h)
   let p=sample(u,a);p[0]+=.003*s;return p
  })
  for(let j=0;j<2;j++){
   ribbon(parent,0x301b55,(u,h)=>{
    let p=sample(.11+.7*u,s*(1.44+.53*j+.115*h*sin(PI*u)));p[0]+=.002*s;return p
   })
  }
 }
 for(let a of [0,PI])line(parent,dark,Array.from({length:25},(_,i)=>sample(i/24,a)),.005)
 return finSkin
}
foil(torso,[[.18,.146,-.32],[.313,.037,-.254],[.433,-.086,-.228],[.503,-.234,-.263],[.52,-.372,-.373]])
sweep(fin,purple,[[0,-.023,.085],[0,-.047,-.041],[.016,-.047,-.147],[.009,-.028,-.233]],[.144,.111,.067,.034])
foil(fin,[[-.256,-.321,-.322],[-.18,-.202,-.268],[-.053,-.109,-.225],[.055,-.155,-.273],[.157,-.247,-.307],[.221,-.349,-.35]])
for(let s of [-1,1]){
 for(let i=0;i<3;i++){
 let z=.065-i*.056
 ribbon(torso,0x211336,(u,h)=>{
   let y=.124-u*(.16-.016*i),d=z+.032*(1-u)-.021*sin(PI*u)+.022*(h-.5)*sin(PI*u)
   return [s*(.004+.37*sqrt(1-(y/.31)**2-(d/.439)**2)),y,d]
 })
 }
 const arm=sweep(torso,purple,[[.24*s,-.108,-.089],[.409*s,-.16,-.086],[.456*s,-.121,.064],[.444*s,-.018,.209]],[.115,.096,.076,.071])
 armMeshes.push(arm)
 // Bind the shoulder and bend the distal rings to follow the wrist.
 const p=arm.geometry.attributes.position,rest=p.array.slice()
 const wrist=V(),anchor=V(.444*s,-.018,.209)
 arms.push(f=>{
  wrist.set(0,-.015,-.087).applyQuaternion(f.quaternion).multiplyScalar(f.scale.x).add(f.position).sub(anchor)
  for(let j=0;j<p.count;j++){
   const v=Math.floor(j/20)/54,w=ease((v-.17)/.83)
   p.setXYZ(j,rest[3*j]+w*wrist.x,rest[3*j+1]+w*wrist.y-.068*sin(PI*v)*Math.max(0,-wrist.z*3),rest[3*j+2]+w*wrist.z)
  }
  p.needsUpdate=true;arm.geometry.computeVertexNormals()
 })
}
// Conform the curved mouth and eye meshes to the sampled sculpt.
function expression(g,skin,fish){
 const point=(x,y,off=.005)=>{
  let z=skin.userData.surface(x,y)

  return [x,y,z+off]
 }
 for(let s of [-1,1]){
  function lid(u,h,offset){
   let x=s*((fish?.104:.06)+u*(fish?.162:.213)),y=(fish?.046:.022)+u*(fish?.069:.132)-(.11-.01*+fish)*sin(PI*u)**.71*h
   if(fish)y+=.066
   return point(x,y,offset)
  }
  // The closed lid follows the curvature of the face. Precompute the two poses.
  const first=g.children.length
  ribbon(g,dark,(u,h)=>lid(u,h,.009))
  if(fish)ribbon(g,white,(u,h)=>lid(.054+.874*u,.115+h*.75,.014))
  const lids=g.children.slice(first).map(m=>{
   let attr=m.geometry.attributes.position,open=attr.array.slice(),shut=open.slice()
   for(let j=0;j<attr.count;j++){
    let u=Math.floor(j/13)/36,h=(j%13)/12
    const pos=lid(u,.44+.08*h,.009)
    pos[1]+=.019*sin(u*PI);pos[2]=point(pos[0],pos[1],.009)[2]
    shut.set(pos,j*3)
   }
   return b=>{
    if(m.userData.b===b)return
    m.userData.b=b
    for(let k=0;k<open.length;k++)attr.array[k]=open[k]+b*(shut[k]-open[k])
    attr.needsUpdate=true
   }
  })
  const pupilGroup=group(g)
  const [x,y,z]=lid(fish?.39:.48,.53,.024)
  if(fish){
   let pupil=group(pupilGroup,x,y+.008,z);pupil.rotation.y=s*.55
   blob(pupil,0xffaf17,0,0,0,.036,.035,.013,false)
   blob(pupil,dark,-s*.003,.002,.009,.029,.029,.012,false)
   line(g,0x291444,[point(s*.078,.102,.007),point(s*.144,.147,.008),point(s*.211,.182,.008),point(s*.245,.18,.005)],.008)
   line(g,0xb095e6,[point(s*.09,.145,.007),point(s*.146,.18,.008),point(s*.226,.193,.005)],.006)
   blob(pupil,white,-.009,.012,.021,.009,.01,.005,false)
   let nostril=group(g,...point(.075*s,.052,.002));nostril.rotation.set(-.25,.28*s,-.62*s)
   blob(nostril,0x9971bb,0,.004,0,.015,.024,.005,false)
   blob(nostril,0x180b2b,0,0,.003,.011,.022,.005,false)
  }else{
   for(let v of [-1,1])ribbon(pupilGroup,white,(u,h)=>point(x+(u-.5)*.065,y+v*(.003+.044*(1-Math.abs(2*u-1))**4)*h,.017))
   line(g,dark,[point(s*.134,.166,.009),point(s*.21,.198,.009),point(s*.265,.187,.009)],.009)
  }
  eyes.push({fish,s,move:(b,look,up)=>{
   lids.forEach(fn=>fn(b))
   const dx=look*(fish?.015:.027),dy=up*.012
   pupilGroup.visible=b<.48
   pupilGroup.position.set(dx,y*b+dy,point(x+dx,y+dy)[2]-point(x,y)[2]+.002)
   pupilGroup.scale.y=1-b
  }})
 }
 const mouth=(u,h,d=0)=>{
  let x=(u-.5)*(fish?.592:.50)
  let [top,gap]=grin(fish,x)
  return point(x,top-h*gap,d)
 }
 for(const row of [0,1]){
  let edge=Array.from({length:45},(_,i)=>mouth(i/44,row,.001))
  sweep(g,0x180922,edge,[.001,.006,.007,.006,.001],false)
 }
 if(fish){
  blob(g,0xc71b54,0,-.185,.319,.138,.055,.042,false)
  for(let s of [-1,1]){
   line(g,0x271039,[point(s*.252,.007,.002),point(s*.289,.018,.005),point(s*.308,.007,.002)],.006)
   line(g,0xffe7ac,[point(s*.067,-.278,.003),point(s*.145,-.229,.004),point(s*.212,-.153,.002)],.005)
  }
 }
 for(let row=0;row<(fish?2:1);row++){
  let count=fish?(row?8:9):2
  for(let i=0;i<count;i++){
   let u=fish?.5+(i-(count-1)/2)*.095:.21+.58*i
   const fang=fish?(i===1||i===count-2?1.16:.96):1.1
   const baseZ=mouth(u,row)[2]
   ribbon(g,0xfff6de,(f,h)=>{
    const a=f*2*PI,w=(fish?.043:.066)*(1-h**1.3)
    const v=u+w*cos(a)+.019*(.5-u)*h
    let p=mouth(v,row?.98-.37*h*fang:.018+(fish?.49:.56)*h*fang)
    const root=mouth(v,row)[2]
    p[2]=root*(1-h)+baseZ*h+(fish?.016:.012)*sin(a)*(1-h)-.014-.025*h+.011*sin(h*PI)
    return p
   },22)
  }
 }
 if(!fish){
 for(let sign of [-1,1]){
  for(let j=0;j<3;j++){
   let px=sign*(.235+j*.027),py=-.102+j*.012
   let glint=blob(g,0xff9e55,...point(px,py,.007),.007,.022,.006,false)
   glint.rotation.z=-sign*.56
  }
 }
 let tongue=group(g,-.015,-.16,.242)
 // Broad tongue with a curved tip, central groove and rounded lower edge.
 const tonguePoint=(u,a)=>{
  const width=.066+.025*sin(PI*u)-.064*u**10
  let x=sin(a)*width,y=-.205*u+.022*sin(PI*u),z=.154*sin(2.01*u)+.018
  let bulge=.044*(1-u**8)*cos(a)-.011*Math.exp(-1050*x*x)*(1-u)
  return [x,y+.61*bulge,z+bulge]
 }
 ribbon(tongue,pink,(u,h)=>tonguePoint(u,h*2*PI),48)
 for(let s of [-1,1])line(tongue,dark,Array.from({length:19},(_,i)=>tonguePoint(i/18,s*1.57)),.005)
 line(tongue,0xb81262,Array.from({length:9},(_,i)=>tonguePoint(.21+.044*i,0)),.004)
 line(tongue,0xffcae0,Array.from({length:9},(_,i)=>tonguePoint(.486+.035*i,-.65)),.007)
 return tongue
 }
}
let tongue=expression(head,crest,false)
expression(torso,body,true)
// Flame filigree and shark stripes wrap around the reverse side of the cores.
for(let s of [-1,1]){
 for(let j=0;j<3;j++){
  ribbon(torso,j===0?0x382861:0x443175,(u,h)=>{
   let x=s*(.128+.136*u+j*.018+.025*sin(PI*u))
   let y=.239-.147*u-.052*j+.034*sin(PI*u)*(h-.5)
   return [x,y,body.userData.surface(x,y,true)-.004]
  })
 }
}
for(let j=0;j<3;j++){
 bendFire(ribbon(head,j===1?0xfff888:0x96da08,(u,h)=>{
  let x=(j-1)*.144+.052*sin(6*u+j*.7)+.064*sin(PI*u)*(h-.5)
  let y=-.18+.48*u-.052*Math.abs(j-1)*u
  return [x,y,crest.userData.surface(x,y,true)-.004]
 }))
}

let glove=sculpt(shark,red,.245,80,(dab,stroke)=>{
 dab(.014,.054,.106,.18,.187,.158)
 dab(.02,.112,.118,.166,.138,.148,.032)
 dab(.013,.152,.124,.137,.104,.123,.032)
 dab(.022,-.038,.091,.144,.084,.13,.017)
 stroke([[-.092,-.065,.052,.067],[-.145,-.034,.129,.065],[-.132,.026,.174,.052],[-.108,.045,.184,.036]],1,1,.012)
},[0,.034,.086]);shark.remove(glove)
for(let s of [-1,1]){
 let f=group(torso,0,0,0);fists.push(f)
 // Cuff extends over the forearm even at the peak of a punch.
 blob(f,purple,0,-.034,-.161,.073,.076,.131,false).rotation.x=-.39
 let mitt=group(f);mitt.scale.x=s;mitt.add(glove.clone())
 mitt.rotation.x=-.22;mitt.rotation.y=.15*s
 function cuff(color,z,r,h){
  let m=mesh(mitt,new T.CylinderGeometry(r,r*.95,h,48),color,false)
  m.rotation.x=PI/2;m.position.z=z
 }
 cuff(red,-.101,.132,.11);cuff(white,-.047,.136,.058)
 for(let z of [-.152,-.08,-.018]){
 let ring=mesh(mitt,new T.TorusGeometry(.132,.009,10,48),dark,false);ring.position.z=z
 }
 for(let j=-2;j<=2;j++){
  let stitch=blob(mitt,white,j*.031,.135*sqrt(1-(j*.031/.135)**2),-.113,.012,.006,.004,false)
  stitch.rotation.z=-j*.235
 }
 // Embossed boxing glove panels, raised knuckle seam and contrasting welt.
 const sample=(x,y,d=.004)=>[x,y,glove.userData.surface(x,y)+d]
 const seam=Array.from({length:19},(_,i)=>{
  let a=-1.23+i*2.54/18
  return sample(.016+.143*sin(a),.064+.155*cos(a))
 })
 sweep(mitt,0xb11031,seam,[.001,.006,.005,.001],false)
 for(let i=2;i<=16;i+=2){
  let [x,y,z]=seam[i]
  let stitch=blob(mitt,0xff9764,x,y,z+.004,.006,.002,.002,false)
  stitch.rotation.z=-i*.141+1.23
 }
 inlay(mitt,glove,0xffe9d4,[[-.082,.123,0],[-.073,.152,.016],[-.037,.18,.029],[.02,.199,0]],.007)
 inlay(mitt,glove,0xc0172e,[[.038,-.065,0],[.099,-.012,.026],[.134,.048,.018],[.148,.105,0]])
 const trim=[[-.121,.068],[-.096,.024],[-.058,-.026],[.018,-.048],[.09,-.031],[.139,.01],[.172,.069]]
 line(mitt,0x760525,trim.map(([x,y])=>sample(x,y,.004)),.006)
 line(mitt,0xff6844,trim.slice(2).map(([x,y])=>sample(x,y-.011,.004)),.004)
 line(mitt,0x780f28,[[-.166,.01],[-.124,.042],[-.091,.029],[-.078,-.029],[-.112,-.086]].map(([x,y])=>sample(x,y,.003)),.005)
 // Gold piping and moulded leather creases on the sides of the cuff.
 for(let zz of [-.142,-.089]){
  let ring=mesh(mitt,new T.TorusGeometry(.132,.004,8,56),0xffbe63,false);ring.position.z=zz
 }
 for(let j=0;j<3;j++){
  let y=.052+j*.024
  line(mitt,0x9e1433,[sample(.088,y-.012),sample(.133,y),sample(.163,y+.02)],.003)
 }

 for(let j=0;j<3;j++)line(mitt,0x9c1135,[sample(-.084,.012+.014*j),sample(-.069,.021+.017*j),sample(-.061,.025+.021*j)],.003)
 for(let j=0;j<12;j++){
  let a=j*PI/6,b=a+.12
  line(mitt,0x752039,[[.137*sin(a),.137*cos(a),-.062],[.138*sin(b),.138*cos(b),-.048],[.137*sin(a),.137*cos(a),-.032]],.003)
 }
}
// Sweep complete, tapered cross sections around each wave. Separate
// the lower return and crest so the sheet stays closed from beneath.
let water=group(shark),spray=[]
for(let i=0;i<3;i++){
 const p=group(water);p.rotation.y=i*2*PI/3
 const points=[
 [-.392,-.477,-.121],[-.397,-.524,.083],[-.239,-.553,.276],
 [.016,-.507,.417],[.25,-.388,.39],[.346,-.263,.282],
 [.435,-.251,.166],[.46,-.319,.124],[.432,-.367,.162],[.416,-.335,.196]]
 const path=new T.CatmullRomCurve3(points.map(v=>V(...v)))
 const radius=new T.CatmullRomCurve3([.001,.024,.047,.073,.086,.076,.054,.038,.023,.001].map((r,i)=>V(i,r,0)))
 function sample(u,a,d=0){
  const v=path.getPoint(u),t=path.getTangent(u)
  let side=V(v.x,0,v.z).normalize(),up=side.clone().cross(t).normalize()
  side=t.clone().cross(up)
  let r=Math.max(.0004,radius.getPoint(u).y)+d
  return v.addScaledVector(up,r*sin(a)).addScaledVector(side,.65*r*cos(a)).toArray()
 }
 let wave=ribbon(p,0x027d95,(u,h)=>sample(u,2*PI*h),80)
 wave.add(new T.Mesh(wave.geometry,outline))
 for(const [c,a,b,depth] of [[0x15cbb5,-.68,3.78,.002],[0x4ff2cb,.03,3.03,.0035],[0xe6fff0,1.05,2.15,.005]]){
  ribbon(p,c,(u,h)=>sample(u,a+(b-a)*h+.21*sin(11*u+2*h),depth*sin(PI*u)),80)
 }
 for(const a of [-.45,.42,2.85]){
  line(p,0xb0ffef,Array.from({length:20},(_,j)=>sample(.084+j*.027,a+.08*sin(j*.43),.005)),.004)
 }
 for(let j=0;j<7;j++){
  let u=.50+.033*j,h=sample(u,1.52,.001),r=.017+.017*sin(j*1.56)**2
  blob(p,0xdffff2,...h,r,.71*r,r,false)
 }
 const foam=sample(.6,1.38)
 sweep(p,0x85fcdc,[sample(.44,1.38),sample(.53,1.47),[.28,-.216,.305],[.262,-.171,.293],[.223,-.181,.282]],[.003,.021,.032,.018,.001],false)
 for(let j=0;j<5;j++){
  let r=.011+.008*sin(2*j)**2
  let b=blob(p,j%2?0x98fff8:0xe9fff8,foam[0]-.023+j*.043,foam[1]+.02+.018*sin(4*j),foam[2]+.165-j*.043,r,.022,r,false)
  b.rotation.z=.66;spray.push([b,b.position.y,j+i*2])
 }
}
// Little tapered impact marks move with each glove.
const bursts=fists.map((f,i)=>{
 const g=group(torso)
 for(let j=0;j<8;j++){
  let a=j*PI/4+.14,h=group(g);h.rotation.z=a
  let l=mesh(h,new T.ConeGeometry(j%2?.009:.017,j%2?.058:.085,4),j%2?white:0xffcf22,false)
  l.position.y=.26
 }
 return g
})
// Spawn the three smaller ghosts in a resting pose, before the first tick.
hands.forEach((h,i)=>{h.position.set((2*i-1)*.426,-.06,.294)})
const minis=[ghost.clone(),ghost.clone(),ghost.clone()];minis.forEach(m=>axis.add(m))
const shards=group(axis)
for(let i=0;i<15;i++){
 let a=i*2*PI/15,z=.072*sin(3*a+.7)-.29,r=.688+.032*cos(i*7)
 let m=mesh(shards,new T.OctahedronGeometry(1),i%3?pink:white,false)
 m.scale.set(.025,.056+.026*sin(i*2.1),.021);m.rotation.z=a-PI/2
 m.position.set(r*cos(a),r*sin(a),z)
}
const bubbleGlass=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 n;void main(){vec3 N=normalize(n);float edge=pow(1.-N.z,1.5);float glint=smoothstep(.9,.98,dot(N,normalize(vec3(-.54,.52,.7))));gl_FragColor=vec4(mix(vec3(.59,.86,1.),vec3(1.),glint+edge*.55),.09+.9*edge+glint);}`
})
let pearls=[]
for(let i=0;i<17;i++){
 let a=i*2.4,y=1-2*(i+.5)/17,r=.87*sqrt(1-y*y),w=.007+.015*(i*37%11)/11
 let b=group(axis,r*cos(a),y*.87,r*sin(a));pearls.push(b)
 const bubble=new T.Mesh(sphere,bubbleGlass);bubble.scale.setScalar(w*1.62);b.add(bubble);b.userData.y=b.position.y
}
let un={depthMap:{value:target.depthTexture},rot:{value:new T.Matrix3()},art:{value:target.texture},fish:{value:0},time:{value:0},charge:{value:0},bang:{value:0}}
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,uniforms:un,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}',fragmentShader:`
uniform sampler2D depthMap;uniform mat3 rot;uniform sampler2D art;uniform float fish,time,charge,bang;varying vec2 p;
float line(float d,float w){return 1.-smoothstep(w,w+.004,abs(d));}
void main(){
 float r=length(p);if(r>1.)discard;
 float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(p,z);
 vec3 hue=mix(vec3(.61,.14,1.),vec3(.03,.94,.93),fish);
 vec3 flare=mix(vec3(1.,.04,.57),vec3(1.,.83,.11),fish);
 vec3 back=rot*vec3(p,-z);float a=atan(back.y,back.x);
 vec3 c=mix(vec3(.114,.024,.26),vec3(.014,.29,.32),fish);
 float rays=abs(fract(a*3.024+sin(a*5.)*.2+sin(time)*.08)-.5);
 float star=1.-smoothstep(.0,.011,length(back.xy)-.48-rays*.70-.06*sin(7.*a)-charge*.09-bang*.12);
 c+=hue*(.10*exp(-14.*abs(r-.72)));
 c+=hue*(.21*z+.16*sin(4.*a+time)*r);c=mix(c,flare,star*.86);
 c*=1.-.26*step(length(mod(gl_FragCoord.xy,7.)-3.5),1.94);
 vec2 uv=.5+.5*p*(.805+.195*pow(r,4.));
 vec4 obj=texture2D(art,uv);
 // Contact shadows at the roots of teeth, knuckles and overlapping fins.
 float dist=texture2D(depthMap,uv).r,occlusion=0.;
 if(dist<.9){
  vec2 dir=vec2(.004,.001);
  for(int i=0;i<12;i++){
   float dz=(dist-texture2D(depthMap,uv+dir).r)*7.9;
   occlusion+=smoothstep(.007,.049,dz)*(1.-smoothstep(.052,.29,dz));
   dir=mat2(-.81,.736,-.736,-.81)*dir;
  }
 }
 c=c*(1.-obj.a)+obj.rgb*(1.-.046*occlusion);
 // A thick meniscus splits the environment into narrow coloured reflections.
 float edge=smoothstep(.78,.995,r);
 float angle=atan(p.y,p.x),sweep=.19*time;
 float ripple=.006*sin(6.*angle+sweep)+.004*cos(11.*angle-2.*sweep);
 float fres=pow(1.-z,2.1);
 vec3 refl=reflect(vec3(0.,0.,-1.),n);
 vec3 edgeLight=mix(hue,flare,.23+.22*cos(3.*angle-1.));
 float wall=smoothstep(.865,.935,r)*(.6+.4*cos(28.*r-3.*angle));
 c=mix(c,c*.25+edgeLight*.36,wall);
 c+=edgeLight*(.12*edge+.32*line(r-.898-ripple,.003)+.31*line(r-.981,.005)+.45*fres);
 c+=vec3(.92,.98,1.)*(.53*line(r-.966+.4*ripple,.004)*(.5+.5*sin(6.*angle-.2))+.17*line(r-.94-ripple,.008));
 c+=flare*exp(-39.*abs(r-.888-.7*ripple))*max(0.,-p.y)*1.05;
 c+=edgeLight*vec3(.86,.85,1.)*exp(-19.*abs(r-.84))*max(0.,-p.y)*.43;
 // Bent panes reflected by the upper left rather than fixed straight edges.
 vec2 w=p+vec2(.49,-.593)+vec2(.026*sin(time*.8),.011*cos(time));
 w.x-=.6*w.y;w.y-=.29*w.x;
 w.y+=.58*w.x*w.x;w.x+=.36*w.y*w.y;
 float windowPane=line(w.x,.199)*line(w.y,.109)*(1.-line(w.x,.009))*(1.-line(w.y,.008))*smoothstep(.0,.047,.931-r);
 c=mix(c,vec3(.975,.99,1.),windowPane*.91);
 c+=vec3(.83,.93,1.)*(.29*exp(-28.*dot(w,w))+.54*line(r-.955,.008)*smoothstep(.5,.92,abs(p.y))+.69*line(r-.91,.012)*smoothstep(.86,1.,p.x));
 float streak=exp(-6200.*pow(abs(r-.847-ripple),2.))*smoothstep(.81,.948,-p.y+.14*p.x);
 c+=vec3(.92,1.,1.)*streak*.81;
 for(int i=0;i<4;i++){
  float a=-.65+float(i)*1.61+.045*sin(time+float(i));
  vec2 radial=vec2(cos(a),sin(a));
  vec2 d=vec2(dot(p,radial)-.903,dot(p,vec2(-radial.y,radial.x)));
  c+=vec3(.91,.95,1.)*(.73*exp(-dot(d*d,vec2(1100.,84.)))+.37*exp(-dot(d*d,vec2(3100.,22.))));
 }
 c+=vec3(.95,1.,1.)*exp(-310.*dot(p-vec2(.66,-.55),p-vec2(.66,-.55)));
 c+=charge*edge*.38+bang*.16;
 gl_FragColor=vec4(c,1.-smoothstep(.994,1.,r));}`})))
// Sample the leading surface of each palm once in wrist coordinates.
// The hand follows its pose until its fingertips approach the face.
function localSamples(h){
 let points=[],seen=new Set()
 h.updateMatrixWorld(true)
 h.traverse(m=>{
  if(!m.geometry||m.material.side===T.BackSide)return
  let a=m.geometry.attributes.position,p=V()
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld)
   let key=Math.round(p.x*80)+64*Math.round(p.y*80)+4096*Math.round(p.z*80)
   if(!seen.has(key)){points.push(p.clone());seen.add(key)}
  }
 })
 return points
}
hands.forEach(h=>h.position.set(0,0,0))
const palmHull=hands.map(localSamples),mittHull=fists.map(localSamples)
const faceInverse=new T.Matrix4(),localHand=new T.Matrix4(),tip=V()
function clearPalm(h,i){
 h.updateMatrix()
 localHand.multiplyMatrices(faceInverse,h.matrix)
 let gap=0
 for(const p of palmHull[i]){
  tip.copy(p).applyMatrix4(localHand)
  if(Math.abs(tip.x)>.42||Math.abs(tip.y)>.36)continue
  const depth=crest.userData.surface(tip.x,tip.y)
  if(depth>0)gap=Math.max(gap,depth+.038-tip.z)
 }
 h.position.z+=gap*1.13
}
// Use the cheek, lower jaw and nose volumes in torso coordinates. Resolve
// sideways before skinning the forearm so its cuff follows the corrected wrist.
const cheekVolumes=[[.391,.333,.461,0,0],[.328,.214,.344,.018,.236],[.37,.257,.403,-.116,.103]]
function clearGlove(f,i){
 const side=i*2-1
 f.updateMatrix()
 let push=0
 for(const p of mittHull[i]){
  tip.copy(p).applyMatrix4(f.matrix)
  let lateral=tip.x*side
  if(lateral>.407)continue
  for(const [rx,ry,rz,y,z] of cheekVolumes){
   let d=1-((tip.y-y)/ry)**2-((tip.z-z)/rz)**2
   if(d>0)push=Math.max(push,.015+rx*Math.sqrt(d)-lateral)
  }
 }
 f.position.x+=side*push
}
// Compress the crest about the trough during a low guard. Use the actual
// skinned arm and wrist poses, independent of the viewing angle.
function clearSurf(){
 torso.updateMatrix()
 const e=torso.matrix.elements
 let low=0
 for(const arm of armMeshes){
  const a=arm.geometry.attributes.position
  for(let j=0;j<a.count;j++){
   low=Math.min(low,e[1]*a.getX(j)+e[5]*a.getY(j)+e[9]*a.getZ(j)+e[13])
  }
 }
 fists.forEach((f,i)=>{
  f.updateMatrix();localHand.multiplyMatrices(torso.matrix,f.matrix)
  for(const p of mittHull[i])low=Math.min(low,tip.copy(p).applyMatrix4(localHand).y)
 })
 const floor=water.position.y-.59*water.scale.y
 const high=water.position.y-.108*water.scale.y+.024
 const drop=Math.max(0,high-low+.032)
 const k=Math.max(.36,1-drop/(high-floor))
 water.scale.y*=k
 water.position.y=floor+.59*water.scale.y
}
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=clamp(x),x*x*(3-2*x))
let detail=false;let fish=false,auto=false,paused=false,t=0,last=0,down=false,drag=false,x,y,begin=-1,shot=-20,power=0,force=1,hold=0,initial
let origin=0,gesture=-20,focusX=0,focusY=0,targetX=0,targetY=0,expire=-1
function select(v){
 origin=t;gesture=-20;focusX=focusY=targetX=targetY=0;expire=-1;fish=v;un.fish.value=+v;ghost.visible=!v;shark.visible=v
 document.body.classList.toggle('ocean',v);$('h1').textContent=v?'爆裂鲨拳':'霓虹鬼火';$('p').textContent=v?'SHARK PUNCH':'NEON PHANTOM'
 $('#g').classList.toggle('on',!v);$('#s').classList.toggle('on',v)
 initial=new T.Quaternion().setFromEuler(new T.Euler(.08,v?-.27:.14,-.08))
 $('#perform').textContent=v?'左右连击':'扮个鬼脸'
 reset()
}
let invalidate=true;function reset(){invalidate=true;gesture=-20;$('#hit').classList.remove('down');axis.quaternion.copy(initial);hold=t+1.2;begin=-1;shot=-20;power=0}
$('#detail').onclick=()=>{detail=!detail;invalidate=true;$('#detail').classList.toggle('on',detail);$('#detail').textContent=detail?'还原视图':'放大内芯'}
$('#g').onclick=()=>select(false);$('#s').onclick=()=>select(true);$('#front').onclick=reset
function resume(){paused=false;$('#pause').textContent='暂停动画'}
$('#pause').onclick=()=>{if(paused)resume();else{paused=true;invalidate=true;$('#pause').textContent='继续动画'}}
$('#auto').onclick=()=>{auto=!auto;$('#auto').textContent='自动旋转 · '+(auto?'开':'关');$('#auto').classList.toggle('on',auto);resume()}
function ageSafe(){return t-shot>1.1}
function perform(){if(t-gesture<.3)return;resume();gesture=t;shot=-20;begin=-1;hold=t+2.3;$('#hit').classList.remove('down')}
$('#perform').onclick=perform
function charge(){resume();gesture=-20;shot=-20;begin=t;$('#hit').classList.add('down')}
function fire(){if(begin<0)return;force=clamp((t-begin)/1.2);shot=t;begin=-1;$('#hit').classList.remove('down')}
for(let el of [canvas,$('#hit')]){
 el.onpointerdown=e=>{if(down||e.button)return;e.preventDefault();down=true;drag=false;x=e.clientX;y=e.clientY;el.setPointerCapture(e.pointerId);if(el!==canvas)charge()}
 el.onpointermove=e=>{
 if(el!==canvas)return
 const box=canvas.getBoundingClientRect()
 targetX=clamp((e.clientX-box.left)/box.width)*2-1;targetY=1-2*clamp((e.clientY-box.top)/box.height);expire=t+1.3
 if(!el.hasPointerCapture(e.pointerId))return
 let dx=e.clientX-x,dy=e.clientY-y
 if(!drag&&Math.hypot(dx,dy)<3)return
 invalidate=true;drag=true;x=e.clientX;y=e.clientY
 let k=5/canvas.clientWidth
 axis.quaternion.premultiply(new T.Quaternion().setFromEuler(new T.Euler(dy*k,dx*k,0))).normalize()
 }
 el.onlostpointercapture=()=>{down=false;hold=t+1;if(el!==canvas)fire();else if(!drag&&!paused&&ageSafe())perform()}
 el.oncontextmenu=e=>e.preventDefault()
}
window.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)charge()}}
window.onkeyup=e=>{if(e.code==='Space')fire()}
window.onblur=fire
select(true)
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.085,(now-last)/1000);last=now;if(paused&&!invalidate)return;invalidate=false;if(paused)dt=0;t+=dt
 let age=t-shot,q=begin>=0?clamp((t-begin)/1.2):force*(1-ease(age/.24)),rush=ease(age/.32)*(1-ease((age-.42)/.55)),hit=ease((age-.32)/.11)*(1-ease((age-.53)/.32)),split=fish?0:ease((age-.32)/.28)*(1-ease((age-1.13)/.47))
 if(!down&&auto&&t>hold&&begin<0)axis.rotateY(dt*.32)
 // A complete tumble leaves the user's viewing angle intact.
 tumble.quaternion.setFromAxisAngle(V(.27,1,.16).normalize(),age<1.06?2*PI*ease((age-.06)/.94):0)
 axis.scale.setScalar((detail?1.1:1)*(1-q*.08+.018*hit))
 shards.visible=!fish&&!detail;shards.rotation.z=t*.16+q*.61;un.charge.value=q;un.bang.value=hit;un.time.value=t
 // Use separate beats for attention, preparation, contact and follow-through.
 const u=t-origin,manual=t-gesture<2.36,idle=begin<0&&age>1.5
 const phase=manual?t-gesture:(u+(fish?1.02:1.34))%(fish?6.42:7.48)-1.76
 const beat=(x,inAt,peak,outAt,end)=>ease((x-inAt)/(peak-inAt))*(1-ease((x-outAt)/(end-outAt)))
 const a=idle?phase:-4
 // Secondary expressions during the rest between major actions.
 const curious=beat(a,2.73,3.01,3.2,3.7)
 const doubleTake=beat(a,3.43,3.62,3.69,3.98)
 const tap=(x,c,r)=>beat(x,c-r,c,c+.017,c+1.55*r)
 const blink=Math.max(tap(u%3.73,3.17,.071),tap(u%7.46,3.45,.06),tap(age,.33,.064))
 const track=expire>t&&!down
 const glance=beat(a,0,.095,.44,.69)-beat(a,.72,.84,1.2,1.58)
 const look=glance*.92-.88*curious+.58*doubleTake+(track?targetX:0)*.83+.15*sin(u*2)
 const up=(track?targetY:0)+.41*cos(u*1.87)
 focusX+=(look-focusX)*(1-Math.exp(-dt*8));focusY+=(up-focusY)*(1-Math.exp(-dt*7))
 const peek=beat(a,.065,.41,.54,.88),hide=beat(a,.49,.81,.96,1.14),boo=beat(a,.955,1.15,1.36,1.88)
 const settle=beat(a,1.56,1.83,1.95,2.29),wink=beat(a,1.18,1.28,1.55,1.69)
 const bob=sin(u*2.85)+.24*sin(u*5.7+.9)
 let cue=''
 for(const e of eyes)if(e.fish===fish)e.move(Math.max(blink,fish?tap(a,.36,.072):e.s===1?wink:hide*.94),Math.max(-1,Math.min(1,look)),up)
 clock.value=t;heat.value=q+boo+hit
 ghost.visible=!fish&&split<.58
 ghost.scale.setScalar(1-ease(split/.58))
 ghost.position.set(.039*sin(1.67*u)+.049*peek,.04*bob+.024*peek-.063*hide+.048*boo-.027*q,.048*boo-.049*hide)
 ghost.rotation.set(-.05*cos(2.85*u)-.13*focusY,.13*sin(u*1.6)+.24*focusX,.074*sin(2.4*u)+.15*peek-.17*boo+.27*curious-.12*doubleTake)
 head.rotation.set(.23*hide-.15*boo+.13*q,.17*focusX,.11*peek-.09*settle)
 const squash=.125*hide-.087*boo+.037*settle+.063*q+.021*cos(2.85*u)
 head.scale.set(1+squash*.58,1-squash,1+squash*.47)
 head.position.z=.025+.069*boo-.067*q
 tongue.rotation.set(-.045+.13*sin(5.7*u)-.14*boo,.18*sin(u*3.8),-.31+.18*sin(u*5.6)-.29*peek+.28*boo)
 tongue.scale.y=.88+.083*sin(u*3.3)+.29*boo-.31*hide-.15*curious
 tail.rotation.set(.15*cos(u*2.9),.43*sin(u*2.56-.44)+.32*peek,.23*cos(u*2.51-.42)-.22*boo)
 flames.forEach(([m,r],i)=>{
  const s=2*i-1,orbit=t*1.4+i*PI+q*2.5
  m.position.set(s*(.603+.026*sin(orbit))-.025*boo,-s*.27+.088*cos(orbit*1.37)+.14*boo,-.119+.076*sin(orbit))
  m.rotation.z=r+.26*sin(t*4+i);m.scale.setScalar(.9+.12*sin(5*t+i)+.16*q)
 })
 head.updateMatrix();faceInverse.copy(head.matrix).invert()
 hands.forEach((h,i)=>{
  let s=i*2-1,v=u*3.4+i*1.8,wave=i?peek:beat(a,1.41,1.62,1.94,2.23)
  let cover=beat(a-i*.085,.45,.75,.94,1.16)
  h.position.set(s*(.425+.02*sin(v)-.252*cover+.018*boo-.064*q),-.062+.056*cos(v)+.25*wave+.082*cover-.038*cover*s+.097*boo+.16*q,.286+.028*sin(v)+.183*cover+.081*boo+.115*q)
  h.rotation.set(-.27+.26*cos(v)-.15*cover+.29*boo,-s*(.1+.23*sin(v)+.23*cover),s*(-.71+.21*sin(v)+.73*cover+.34*boo+.48*wave*cos(u*21)+.48*q))
  h.scale.setScalar(.96+.105*boo+.045*q-.145*cover)
  if(!fish)clearPalm(h,i)
 })
 if(!fish)cue=hide>.48?'捂眼睛':boo>.25?'吓你一跳！':peek>.25?'探头张望':settle>.25?'招招手':''
 minis.forEach((m,i)=>{
  m.visible=split>.01
  let angle=i*2*PI/3+age*3.65,drift=split*(.426+.035*sin(6*age+i))
  m.position.set(drift*cos(angle),drift*sin(angle),.22*sin(angle*2)*split)
  m.rotation.set(.32*sin(angle),.76*cos(angle),.3*cos(angle+i))
  m.scale.setScalar((.404+.038*sin(angle))*ease((split-.285)/.715))
 })
 // Shift the guard before the jab. Turn the shoulders into the cross and
 // let the tail lag behind. The third punch comes up from below.
 const slip=beat(a,.01,.28,.37,.61),duck=beat(a,1.06,1.35,1.39,1.66)
 const jab=beat(a,.38,.505,.57,.82),cross=beat(a,.695,.868,.965,1.28)
 const hook=beat(a,1.39,1.585,1.71,2.16)
 const left=Math.max(jab,hook*.94),right=Math.max(cross,hit)
 const pivot=left-right,guard=slip+duck+q
 const breath=sin(u*4.75)+.32*sin(u*9.5)
 if(fish)cue=hook>.22?'上勾拳！':duck>.4?'下潜':cross>.15?'右直拳！':jab>.15?'左刺拳！':slip>.23?'侧闪':''
 torso.rotation.set(.069*breath+.135*duck-.116*hook-.1*right,.13*sin(u*2.12)+.17*focusX-.18*curious+.31*slip-.38*pivot+.36*q,.083*sin(u*4.75)-.22*slip+.19*pivot+.153*duck-.123*q)
 torso.position.set(.045*sin(u*2.37)+.079*slip-.056*duck+.04*pivot,.065+.024*breath-.037*curious-.058*duck+.076*hook-.05*q,-.019*guard+.019*(left+right))
 fin.rotation.set(.12*sin(u*4.75-.84),.48*sin(4*u)-.34*slip+.32*pivot,.12*cos(u*4))
 water.rotation.y=t*.74-.34*guard+.39*right-.22*hook;water.rotation.z=.023*sin(3*u)+.015*pivot
 water.position.y=-.198+.008*sin(u*4.75-.75)+.014*hook-.056*duck-.02*q
 water.scale.set(1,.89,1)
 spray.forEach(([b,y,k])=>{let v=(t*.98+.17*k)%1;b.position.y=y+(.043+.039*(right+hook))*(4*v*(1-v)-.65);b.scale.y=(.018+.006*sin(k))*sin(PI*v)})
 fists.forEach((f,i)=>{
  const s=i*2-1,strike=i?right:left,other=i?left:right
  let stance=sin(u*4.75+s*1.47)
  f.position.set(s*(.507-.045*strike+.009*guard+.015*stance),-.067+.048*stance+.02*other+.094*strike+.054*guard+.075*(i?curious:doubleTake)+(i?-.013*q:.089*hook-.054*duck),.194+.026*stance+.196*strike-.038*other-(i?.088:.014)*q)
  f.rotation.set(-.09+.13*stance-.17*strike-(i?0:.32*hook),-s*(.08+.18*strike),s*(-.23+.21*sin(u*4.75)+.41*strike+.27*guard))
  f.scale.setScalar((i?.824:.79)+.126*strike-.032*other)
  if(fish)clearGlove(f,i)
  arms[i](f)
  const b=bursts[i],pulse=i?Math.max(tap(a,.895,.128),tap(age,.438,.134)):Math.max(tap(a,.532,.115),tap(a,1.62,.142))
  b.visible=pulse>.035
  if(b.visible){
   // Keep the inside of the impact ring clear of the cheek and leather.
   const mitt=f.children[1]
   b.quaternion.copy(f.quaternion).multiply(mitt.quaternion)
   b.position.set(0,.054,.112).applyQuaternion(b.quaternion).multiplyScalar(f.scale.x).add(f.position)
   b.scale.setScalar(f.scale.x)
   b.children.forEach((c,j)=>{
    const spike=c.children[0],angle=c.rotation.z
    const direction=tip.set(-sin(angle),cos(angle),0).applyQuaternion(b.quaternion)
    c.visible=direction.x*s>-.31
    spike.scale.y=pulse
    spike.position.y=.252+.045*pulse
   })
  }
 })
 if(fish)clearSurf()
 pearls.forEach((p,i)=>p.position.y=p.userData.y+.034*sin(2*t+i))
 let k=1-.19*rush
 canvas.style.transform='translate('+(-6*q+11*rush)+'%,'+(2*q-6*rush)+'%) scale('+k+')'
 $('#pct').textContent=Math.floor(q*100)+'%';$('#power div').style.clipPath='inset(0 '+(100-q*100)+'% 0 0)'
 $('#status').textContent=paused?'已暂停':begin>=0?(q===1?'满蓄力':'蓄力中'):age<.35?'发射':split>.1?'分身聚合':hit>.01?'重拳撞击':down?'手动旋转':cue|| (auto?'自动旋转':'自由查看')
 tumble.updateMatrixWorld();un.rot.value.setFromMatrix4(axis.matrixWorld).invert();renderer.setRenderTarget(target);renderer.render(scene,eye);renderer.setRenderTarget(null);renderer.render(screen,eye)
}
requestAnimationFrame(frame)
