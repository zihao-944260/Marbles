const hz=24,step=1000/hz,ident=new T.Matrix4()
for(const isFish of [true,false]){
 const id=isFish?'shark':'phantom'
 const pupils=eyes.filter(e=>e.fish===isFish).map(e=>e.pupilGroup)
 const bones=isFish?[torso,...fists,fin,water,...pupils,...bursts,shark]:
  [head,...hands,tail,tongue,...pupils,...flames.map(pair=>pair[0]),shards]
 const vertices=[],indices=[],poses=[]
 // Assemble a single indexed draw per character, in local joint coordinates.
 axis.updateMatrixWorld(true)
 function add(m){
  if(!m.geometry||m.material.side===T.BackSide||!m.material.uniforms.tint)return
  let bone=m
  while(bone&&!bones.includes(bone))bone=bone.parent
  if(!bone)throw Error('Unbound part')
  const joint=bones.indexOf(bone)
  const local=bone.matrixWorld.clone().invert().multiply(m.matrixWorld)
  const normal=new T.Matrix3().getNormalMatrix(local),g=m.geometry,attr=g.attributes
  const shader=m.material.vertexShader
  const arm=armMeshes.indexOf(m),lid=m.userData.closed
  const fx=arm>=0?5+arm:lid?(m.userData.side<0?7:8):m===body?3:m===crest?4:
   shader.includes('flamePos')?1:shader.includes('P.z+=w')?2:0
  const rgb=m.material.uniforms.tint.value.toArray().map(c=>Math.round(c*255))
  const base=[],pos=[],remap=[],seen=new Map(),p=V(),n=V()
  for(let j=0;j<attr.position.count;j++){
   p.fromBufferAttribute(attr.position,j).applyMatrix4(local)
   const key=p.toArray().map(c=>Math.round(c*50000)).join('/')
   if(!seen.has(key)){
    n.fromBufferAttribute(attr.normal,j).applyMatrix3(normal).normalize()
    seen.set(key,base.length);pos.push(p.x,p.y,p.z)
    const v=Math.floor(j/20)/54
    const extra=lid?p.clone().fromArray(lid,3*j).sub(V().fromBufferAttribute(attr.position,j)).toArray():
     arm>=0?[ease((v-.17)/.83)*.124,sin(PI*v)*.124,0]:[(attr.lip?.getX(j)||0)*.124,0,0]
    base.push([...p.toArray(),...n.toArray(),...rgb,joint,fx,...extra])
   }
   remap.push(seen.get(key))
  }
  let ix=Uint32Array.from(g.index?g.index.array:remap.keys(),j=>remap[j])
  const hero=m===body||m===crest
  const budget=hero?3300:base.length>3500?750:lid?64:m.geometry===sphere?48:arm>=0?180:fx===2?145:72
  if(ix.length>budget*3){
   ix=simplify(ix,new Float32Array(pos),3,budget*3,hero?.012:.043)[0]
  }
  const added=new Map()
  for(const j of ix){
   if(!added.has(j)){added.set(j,vertices.length);vertices.push(base[j])}
   indices.push(added.get(j))
  }
 }
 if(isFish)shark.traverse(add)
 else {ghost.traverse(add);shards.traverse(add)}
 if(vertices.length>=65535)throw Error('index overflow')
 function sample(){
  frame(last+step)
  const inv=axis.matrixWorld.clone().invert(),data=[]
  for(const bone of bones){
   const m=inv.clone().multiply(bone.matrixWorld),e=m.elements
   if(!bone.visible)m.multiply(new T.Matrix4().makeScale(0,0,0))
   for(let i=0;i<3;i++)data.push(e[i],e[i+4],e[i+8],e[i+12])
  }
  for(const arm of armMeshes){
   let w=arm.userData.wrist||V();data.push(w.x,w.y,w.z,-.068*Math.max(0,-w.z*3))
  }
  data.push(1-pupils[0].scale.y,1-pupils[1].scale.y,heat.value,0)
  poses.push(data)
 }
 select(isFish)
 const idleFrames=Math.round(hz*(isFish?6.42:7.48)),pullFrames=30,shotFrames=42
 for(let i=0;i<idleFrames;i++)sample()
 // Close the breathing cycle over the quiet end of the clip.
 for(let k=1;k<=12;k++){
  const pose=poses[idleFrames-k],w=ease(k/13)
  pose.forEach((v,j)=>pose[j]=v*w+poses[0][j]*(1-w))
 }
 charge()
 for(let i=0;i<pullFrames;i++)sample()
 fire()
 for(let i=0;i<shotFrames;i++)sample()
 const bin=Buffer.alloc(24+vertices.length*18+indices.length*2+poses.length*264)
 ;[0x434f5245,vertices.length,indices.length,idleFrames,pullFrames,shotFrames].forEach((v,i)=>bin.writeUInt32LE(v,4*i))
 let at=24
 for(let v of vertices){
  for(let i=0;i<3;i++){bin.writeInt16LE(Math.round(v[i]*30000),at);at+=2}
  for(let i=3;i<6;i++)bin.writeInt8(Math.round(v[i]*127),at++)
  for(let i=6;i<11;i++)bin[at++]=v[i]
  for(let i=11;i<14;i++)bin.writeInt8(Math.max(-127,Math.min(127,Math.round(v[i]*1000))),at++)
  at++
 }
 for(let i of indices){bin.writeUInt16LE(i,at);at+=2}
 for(let pose of poses)for(const f of pose){
  if(!Number.isFinite(f))throw Error('Bad pose')
  bin.writeInt16LE(Math.round(f*16384),at);at+=2
 }
 if(at!==bin.length)throw Error('size mismatch')
 console.log(id,vertices.length,'vertices',indices.length/3,'triangles',bin.length,'bytes')
 save(id,bin)
}
