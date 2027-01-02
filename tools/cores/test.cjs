// Replay the actual quantized mesh and poses, including frames halfway
// between samples. The solver's uncompressed hulls live in clearance.js.
const fs=require('node:fs')
const assert=require('node:assert/strict')
process.chdir(require('node:path').join(__dirname,'../..'))
for(const id of ['shark','phantom']){
 const d=fs.readFileSync('assets/collection/'+id+'.bin')
 const [magic,v,n,idle,pull,shot]=new Uint32Array(d.buffer,d.byteOffset,6)
 assert.equal(magic,0x434f5245)
 assert.equal(d.length,24+18*v+2*n+264*(idle+pull+shot))
 assert(v>0&&n>0&&n%3===0&&idle>0&&pull>1&&shot>1)
 for(const index of new Uint16Array(d.buffer,d.byteOffset+24+18*v,n))assert(index<v)
 for(let i=24;i<24+18*v;i+=18)assert(d[i+12]<10&&d[i+13]<=8)
}

const data=fs.readFileSync('assets/collection/shark.bin')
const [,count,n,idle,pull,shot]=new Uint32Array(data.buffer,data.byteOffset,6)
const frames=new Int16Array(data.buffer,data.byteOffset+24+count*18+n*2)
let gap=2,cheek=2,rad=0
let minf,cf
// Measure the wave crest against both wrists and the skinned forearms.
for(let i=0;i<idle+pull+shot;i+=.5){
 const m=Array.from({length:132},(_,j)=>(frames[Math.floor(i)*132+j]+frames[Math.min(idle+pull+shot-1,Math.ceil(i))*132+j])/32768)
 let top=-2,bottom=2
 for(let v=24;v<count*18+24;v+=18){
  const joint=data[v+12],fx=data[v+13],arm=fx===5||fx===6
  if(!arm&&joint!==1&&joint!==2&&joint!==4)continue
  let x=data.readInt16LE(v)/30000,y=data.readInt16LE(v+2)/30000,z=data.readInt16LE(v+4)/30000
  if(arm){
   const j=120+(fx-5)*4,w=data.readInt8(v+14)/124
   x+=m[j]*w;y+=m[j+1]*w+m[j+3]*data.readInt8(v+15)/124;z+=m[j+2]*w
  }
  const j=12*joint
  const X=x*m[j]+y*m[j+1]+z*m[j+2]+m[j+3],Y=x*m[j+4]+y*m[j+5]+z*m[j+6]+m[j+7],Z=x*m[j+8]+y*m[j+9]+z*m[j+10]+m[j+11]
  if(joint===4)top=Math.max(top,Y)
  else bottom=Math.min(bottom,Y)
  if(arm||joint===4)continue
  rad=Math.max(rad,X*X+Y*Y+Z*Z)
  // Transform glove vertices back into the local cheek and jaw volumes.
  const a=X-m[3],b=Y-m[7],c=Z-m[11]
  const u=Math.abs(a*m[0]+b*m[4]+c*m[8]),h=a*m[1]+b*m[5]+c*m[9],d=a*m[2]+b*m[6]+c*m[10]
  for(const [rx,ry,rz,y0,z0] of [[.391,.333,.461,0,0],[.328,.214,.344,.018,.236],[.37,.257,.403,-.116,.103]]){
   const q=1-((h-y0)/ry)**2-((d-z0)/rz)**2
   if(q>0&&u-rx*Math.sqrt(q)<cheek){cheek=u-rx*Math.sqrt(q);cf=i}
  }
 }
 if(bottom-top<gap){gap=bottom-top;minf=i}
}
assert(gap>0&&gap<2,'Glove or arm intersects wave at frame '+minf)
assert(cheek>0&&cheek<2,'Glove intersects face at frame '+cf)
assert(rad>0&&rad<1,'Glove outside sphere')
console.log('Minimum wave and cheek clearance',gap,cheek)
