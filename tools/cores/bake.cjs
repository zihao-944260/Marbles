// Run the approved preview's own pose solver off-line. Three.js and the
// modelling code never enter the mobile build. Run with Node 22.23+.
const fs=require('node:fs'),path=require('node:path')
process.chdir(__dirname)
const source=fs.readFileSync('clearance.js','utf8')
const program=source.slice(source.indexOf('const $='),source.indexOf('renderer.setRenderTarget(target)'))
 .replace('new T.WebGLRenderer({canvas,antialias:true,alpha:true})','{setSize(){}}')
 .replace('eyes.push({fish,s,','eyes.push({fish,s,pupilGroup,')
 .replace('return b=>{','m.userData.closed=shut;m.userData.side=s;return b=>{')
 .replace('wrist.set(0','arm.userData.wrist=wrist;wrist.set(0')
const el={style:{},classList:{toggle(){},remove(){},add(){}}}
const {MeshoptSimplifier}=require('meshoptimizer')
const run=new Function('T','MarchingCubes','document','window','requestAnimationFrame','simplify','save',program+'}\n'+fs.readFileSync('export.js','utf8'))
MeshoptSimplifier.ready.then(()=>run(require('three'),require('three/examples/jsm/objects/MarchingCubes.js').MarchingCubes,
 {body:el,querySelector:()=>el},{},()=>{},MeshoptSimplifier.simplify,
 (id,bin)=>fs.writeFileSync(path.resolve('../../assets/collection',id+'.bin'),bin)))
