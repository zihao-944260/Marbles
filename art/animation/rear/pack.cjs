// Isolate each connected silhouette, rather than cutting through raised hands at grid edges.
// All eight poses share a scale, with the waist registered to the same baseline.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const groups=[
 ['pang','specs','flower','qiang','senior'],
 ['chili','soda','cards','tank','boss'],
 ['soccer','rope','sprint','hoops','captain'],
 ['ergou','fang','herder','cousin','king']
];
const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'rear-atlas-'));
process.on('exit',()=>fs.rmSync(temp,{recursive:true,force:true}));
function ff(args,input){
 if(input){
  const file=path.join(temp,'frame');
  fs.writeFileSync(file,input);
  args[args.indexOf('-i')+1]=file;
 }
 return execFileSync('ffmpeg',['-loglevel','error',...args],{maxBuffer:32*1024*1024});
}
const cell=192,width=4*cell,height=10*cell;
const matte=Buffer.from([0,255,0]);
function sprites(name,first){
 const file=path.join(__dirname,first?'../classmates':'',name+'.png');
 const [w,h]=execFileSync('ffprobe',['-loglevel','error','-show_entries','stream=width,height','-of','csv=p=0',file]).toString().trim().split(',').map(Number);
 const pixels=ff(['-i',file,'-pix_fmt','rgb24','-f','rawvideo','-']);
 const top=first?Math.floor(h/2):0;
 const mask=new Uint8Array(w*h),queue=new Int32Array(w*h);
 for(let a=w*top;a<w*h;a++){
  const i=3*a;
  if(pixels[i+1]-Math.max(pixels[i],pixels[i+2])<110)mask[a]=1;
 }
 const parts=[];
 function add(a){
  if(mask[a]===1){mask[a]=0;queue[end++]=a}
 }
 let end;
 for(let a=w*top;a<w*h;a++)if(mask[a]){
  end=0;add(a);
  let l=w,t=h,r=0,b=0;
  for(let j=0;j<end;j++){
   const k=queue[j],x=k%w,y=Math.floor(k/w);
   if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
   if(x)add(k-1);if(x<w-1)add(k+1);add(k-w);add(k+w);
  }
  if(end>w*(h-top)*.012)parts.push({l,r,t,b,ids:queue.slice(0,end)});
 }
 if(parts.length!==8)throw Error(name+' expected 8 separate silhouettes, got '+parts.length+' '+JSON.stringify(parts.map(p=>[p.l,p.t,p.r,p.b])));
 parts.sort((a,b)=>a.t+a.b-b.t-b.b);
 const ordered=[0,4].flatMap(i=>parts.slice(i,i+4).sort((a,b)=>a.l+a.r-b.l-b.r));
 const span=Math.ceil(Math.max(...parts.flatMap(p=>[p.r-p.l+1,p.b-p.t+1]))*1.065);
 const sheet=Buffer.alloc(3*span*span*8,matte);
 ordered.forEach(({l,r,t,b,ids},i)=>{
  const dx=i%4*span+Math.floor((span-r-l)/2),dy=(1+Math.floor(i/4))*span-Math.ceil(.035*span)-b;
  if(Math.abs((l+r)/2/w-(i%4+.5)/4)>.10||b-t<span*.57)throw Error(name+' suspicious frame '+i);
  for(const a of ids){
   const x=a%w+dx,y=Math.floor(a/w)+dy,j=3*(y*span*4+x);
   sheet[j]=pixels[3*a];sheet[j+1]=pixels[3*a+1];sheet[j+2]=pixels[3*a+2];
  }
 });
 console.log(name,ordered.map(p=>Math.round((p.b-p.t)*cell/span)).join(' '));
 return ff(['-f','rawvideo','-pix_fmt','rgb24','-s',4*span+'x'+2*span,'-i','-','-vf','scale='+width+':'+2*cell+':flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-'],sheet);
}
const active=process.argv.slice(2);
groups.forEach((names,group)=>{
 if(active.length&&!active.includes(String(group+1))){
  for(const name of names)if(active.includes(name))sprites(name,!group);
  return;
 }
 const raw=Buffer.concat(names.map(name=>sprites(name,!group)));
 const out=path.join(__dirname,'../../../assets/chapter'+(group+1)+'/backs.jpg');
 const jpg=ff(['-f','rawvideo','-pix_fmt','rgb24','-s',width+'x'+height,'-i','-','-frames:v','1','-pix_fmt','yuvj444p','-q:v','6','-f','mjpeg','-'],raw);
 const rgb=ff(['-i','-','-pix_fmt','rgb24','-f','rawvideo','-'],jpg);
 if(rgb.length!==width*height*3)throw Error('bad dimensions');
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  if(x%cell>=3&&x%cell<cell-3&&y%cell>=3&&y%cell<cell-3)continue;
  const i=3*(y*width+x);
  if(rgb[i+1]-Math.max(rgb[i],rgb[i+2])<=120)throw Error('Matte bleed at '+x+','+y);
 }
 fs.writeFileSync(out,jpg);console.log(out,jpg.length);
});
