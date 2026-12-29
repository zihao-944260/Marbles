// The game indexes each rival as two rows of four frames in Inked.effect.
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
module.exports=function pack(cwd,names,dest,padding=0){
const run=(args,input)=>execFileSync('ffmpeg',['-loglevel','error',...args],{input,cwd,maxBuffer:16*1024*1024});
// Resample before inserting gutters so odd source dimensions never shift a cell.
const size=224-2*padding,width=4*size;
const stack=names.map((_,i)=>'['+i+':v]scale='+width+':'+2*size+':flags=lanczos,format=rgb24[s'+i+']').join(';')+';'+
 names.map((_,i)=>'[s'+i+']').join('')+'vstack=inputs='+names.length;
const scaled=run([...names.flatMap(name=>['-i',name+'.png']),'-filter_complex',stack,'-frames:v','1','-pix_fmt','rgb24','-f','rawvideo','-']);
const height=448*names.length;
if(scaled.length!==width*size*2*names.length*3)throw Error('Incomplete source sheets');
const pixels=Buffer.alloc(896*height*3,Buffer.from([0,255,0]));
for(let y=0;y<2*size*names.length;y++)for(let x=0;x<width;x+=size){
 const row=y+padding*(1+2*Math.floor(y/size)),column=x+padding*(1+2*x/size);
 const start=3*(width*y+x);
 scaled.copy(pixels,3*(896*row+column),start,start+size*3);
}
const header=Buffer.from('P6\n896 '+height+'\n255\n');
const atlas=run(['-f','ppm_pipe','-i','-','-frames:v','1','-pix_fmt','yuvj444p','-q:v','6','-f','mjpeg','-'],Buffer.concat([header,pixels]));
const rgb=run(['-i','-','-pix_fmt','rgb24','-f','rawvideo','-'],atlas);
if(rgb.length!==896*height*3)throw Error('Incomplete atlas');
for(let row=0;row<height/224;row++){
 let bad=0;
 for(let y=row*224;y<(row+1)*224;y++)for(let x=0;x<896;x++){
  if(x%224>=2&&x%224<222&&y%224>=2&&y%224<222)continue;
  const i=3*(y*896+x);
  if(rgb[i+1]-Math.max(rgb[i],rgb[i+2])<=120)bad++;
 }
 if(bad)throw Error('Check green border, row '+row+', pixels '+bad);
}
fs.writeFileSync(require('node:path').join(cwd,'../../../assets',dest),atlas);
console.log('Verified',names.length*8,'poses',atlas.length,'bytes');
}
