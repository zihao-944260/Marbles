// 放学别走 · original 16-bar loop, 120 bpm, lightly swung eighths.
// Render offline with node tools/music.cjs (requires ffmpeg).
const {execFileSync}=require('child_process');
const path=require('path');
const rate=24000,N=32*rate,out=new Float64Array(N);
const tau=2*Math.PI,s=Math.sin,e=Math.exp;
let seed=219;
const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
const hz=n=>440*2**((n-69)/12);
const beat=b=>b*.5+(b%1===.5?.029:0);
function voice(start,duration,fn){
 const pos=Math.round(start*rate),len=Math.round(duration*rate);
 for(let i=0;i<len;i++)out[(pos+i)%N]+=fn(i/rate)*Math.min(1,i/28,(len-i)/480);
}
function mallet(at,n,v,soft){
 const w=hz(n)*tau;
 voice(at,1.1,t=>v*(s(w*t)*e(-5.5*t)+.26*s(2*w*t)*e(-12*t)+.21*s(3.98*w*t)*e(-34*t)+.08*noise()*e(-230*t)));
 if(soft)voice(at+.009,.48,t=>v*.32*s(w*t*.501)*e(-5*t));
}
function string(at,n,v){
 const w=tau*hz(n);
 voice(at,.46,t=>v*(s(w*t+.13*s(2*w*t))+.43*s(2.003*w*t)*e(-6*t)+.17*s(3*w*t)*e(-16*t)+noise()*.12*e(-65*t))*e(-10*t));
}
function bass(at,n,v){
 const w=tau*hz(n);
 voice(at,.53,t=>v*(s(w*t-.18*e(-32*t))+.42*s(2*w*t)+.13*s(3*w*t))*e(-5*t)*(1-e(-150*t)));
}
function brush(at,v){
 let last=0;
 voice(at,.13,t=>{const x=noise(),y=x-last;last=x;return v*y*e(-31*t)*(1-e(-160*t))});
}
// Root, alternating bass, close-voiced offbeat strums, melody in eighth-note slots.
const bars=[
 [36,43,[55,60,64,69],[76,0,79,81,0,79,76,0]],
 [40,47,[55,59,62,67],[74,0,71,0,0,74,76,0]],
 [41,48,[57,60,64,69],[72,0,76,77,0,81,79,0]],
 [43,38,[55,59,62,69],[74,0,0,0,0,67,71,74]],
 [36,43,[55,60,64,69],[76,0,79,81,0,84,79,0]],
 [45,40,[55,60,64,69],[76,0,72,0,0,71,72,0]],
 [38,45,[57,60,65,69],[74,0,77,81,0,77,74,0]],
 [43,38,[53,59,62,67],[71,74,0,71,0,0,0,0]],
 [41,48,[57,60,64,69],[69,0,72,76,0,77,0,0]],
 [40,47,[55,59,62,67],[67,0,71,74,0,76,0,0]],
 [38,45,[57,60,65,69],[65,0,69,72,0,74,77,0]],
 [43,38,[53,59,62,69],[79,0,0,77,74,0,71,74]],
 [36,43,[55,60,64,69],[76,0,79,81,0,79,76,0]],
 [45,40,[55,60,64,69],[72,0,0,76,0,79,81,0]],
 [38,43,[57,60,65,69],[77,0,74,0,71,0,74,0]],
 [36,43,[55,60,64,69],[72,0,0,0,0,67,72,74]]
];
bars.forEach(([root,fifth,chord,notes],i)=>{
 const time=b=>2*i+beat(b);
 const bridge=i>=8&&i<12;
 bass(time(0),root,.37);bass(time(2),fifth,.29);
 if(i%4===2)bass(time(3.5),fifth-1,.15);
 for(const b of [1,3]){
  const strings=i===14&&b===3?[53,59,62,67]:chord;
  strings.forEach((n,j)=>string(time(b)+.009*j,n,.105+.008*noise()));
  voice(time(b)+.013,.105,t=>.08*(noise()+s(1190*t))*e(-48*t));
 }
 for(let j=0;j<8;j++){
  const at=time(j/2);
  if(!bridge||j%2)brush(at,.019*(j%2?1:.53));
  if(notes[j])mallet(at,notes[j],(j%2?.205:.27)*(1+.04*noise()),bridge);
 }
 if([1,7,9,15].includes(i))mallet(time(2),chord[2]+12,.10,false);
 if(!bridge)for(const b of [0,2])voice(time(b),.21,t=>.18*s(420*t-2.1*e(-40*t))*e(-19*t));
});
const pcm=new Float32Array(N);
let peak=0;
for(let i=0;i<N;i++){
 let sample=out[i];
 for(const [ms,gain] of [[42,.11],[87,.072],[152,.044],[277,.031]])sample+=out[(N+i-ms*24)%N]*gain;
 pcm[i]=Math.tanh(1.45*sample);peak=Math.max(peak,Math.abs(pcm[i]));
}
for(let i=0;i<N;i++)pcm[i]*=.82/peak;
execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','1','-i','-','-b:a','40k',path.join(__dirname,'../assets/resources/after-school.mp3')],{input:Buffer.from(pcm.buffer)});
