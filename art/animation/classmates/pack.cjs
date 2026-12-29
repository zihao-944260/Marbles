// Pack generated artwork into the 4-column UV layout used by Inked.effect.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const names=['hero','pang','specs','flower','qiang','senior'];
const cwd=__dirname, maxBuffer=24*1024*1024;
const ff=(args,input)=>execFileSync('ffmpeg',['-loglevel','error',...args],{cwd,input,maxBuffer});
const decode=path=>ff(['-i',path,'-f','rawvideo','-pix_fmt','rgb24','-']);
function verify(data,size,rows){
 const width=size*4;
 for(let y=0;y<rows*size;y++)for(let x=0;x<width;x++){
  if(x%size>=2&&x%size<size-2&&y%size>=2&&y%size<size-2)continue;
  const i=3*(y*width+x);
  if(data[i+1]-Math.max(data[i],data[i+2])<=120)throw Error('Check cell border at '+x+','+y);
 }
}
function jpeg(rgb,rows){
 return ff(['-f','rawvideo','-pix_fmt','rgb24','-s','1254x'+(627*rows/2),'-i','-',
  '-vf','scale=896:'+224*rows+':flags=lanczos,format=yuvj444p','-q:v','6','-f','mjpeg','-'],rgb);
}
function pack(name){
 const rgb=decode(name+'.png');
 if(rgb.length!==1254*1254*3)throw Error('Unexpected sheet size: '+name);
 // These outstretched arms start just left of the fourth cell. Shift the
 // sampling window into the green gutter without clipping the other arm.
 const row={hero:0,specs:3,pang:3,senior:3}[name];
 if(row!==undefined){
  const dx=name==='specs'?8:7;
  for(let y=Math.round(row*313.5);y<Math.round((row+1)*313.5);y++){
   const start=3*(1254*y+925), end=3*1254*(y+1);
   rgb.copyWithin(start+3*dx,start,end-3*dx);
  }
 }
 if(name==="qiang")rgb.copyWithin(0,2*1254*3,316*1254*3);
 const sheet=jpeg(rgb,4);
 verify(ff(['-i','-','-f','rawvideo','-pix_fmt','rgb24','-'],sheet),224,4);
 return {sheet,front:rgb.subarray(0,rgb.length/2),rear:rgb.subarray(rgb.length/2)};
}
const sheets=names.map(pack);
if(require.main===module){
 const atlas=jpeg(Buffer.concat([...sheets.map(s=>s.front),sheets[0].rear]),14);
 verify(ff(['-i','-','-f','rawvideo','-pix_fmt','rgb24','-'],atlas),224,14);
 fs.writeFileSync(cwd+'/../../../assets/chapter1/classmates.jpg',atlas);
 console.log('Verified 96 source poses and 56 runtime frames.');
}
module.exports=sheets.map(s=>s.sheet);
