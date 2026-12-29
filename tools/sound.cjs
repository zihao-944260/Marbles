// Run with node tools/sound.cjs and ffmpeg. Only the compressed cuts ship.
// Recorded crowd: craigsmith, CC0 https://freesound.org/people/craigsmith/sounds/438421/
const {execFileSync}=require('child_process');
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../assets/resources/sfx');
fs.mkdirSync(root,{recursive:true});
let seed=71;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648)-1;
const rate=24000,tau=Math.PI*2;
let data;
function start(sec){data=new Float32Array(Math.round(rate*sec))}
function mix(delay,f){
 for(let i=Math.round(delay*rate),j=0;i<data.length;i++,j++)data[i]+=f(j/rate);
}
function tone(freq,vol,decay,bend=0,delay=0){
 mix(delay,t=>vol*Math.sin(tau*(t*freq+.028*bend*(1-Math.exp(-t/.028))))*Math.exp(-t/decay));
}
function air(vol,low,high,decay,rise=.001,delay=0){
 let a=0,b=0;
 mix(delay,t=>{
  let n=rnd();a+=low*(n-a);b+=high*(n-b);
  return vol*(b-a)*Math.exp(-t/decay)*(1-Math.exp(-t/rise))
 });
}
function save(name){
 let peak=.001;
 for(let i=0;i<data.length;i++){
  data[i]*=Math.min(1,i/12,(data.length-i)/340);
  peak=Math.max(peak,Math.abs(data[i]));
 }
 for(let i=0;i<data.length;i++)data[i]*=.84/peak;
 execFileSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','1','-i','-','-b:a','64k',path.join(root,name+'.mp3')],{input:Buffer.from(data.buffer)});
}
if(!process.argv.includes("--story-only")){
// Two close glass resonances, a very short tick and the hollow wood underneath.
for(let i=0;i<3;i++){
 start(.16+i*.065);
 const f=[2540,2190,1940][i];
 for(let k=0;k<2;k++){
  tone(f*(1+k*.073),.53,.023+i*.01,35,k*.002);
  tone(f*(1.62+k*.1),.26,.014+i*.004,0,k*.001);
 }
 air(1.1,.14,.98,.005);
 tone(386,.26+i*.21,.026,115);
 tone(142,.12+i*.27,.048,90);
 if(i===2)air(.68,.018,.4,.035);
 save(['tick','clack','smash'][i]);
}
start(.19);tone(171,.85,.033,250);tone(504,.25,.018,390);air(.8,.07,.54,.013);save('rubber');
start(.26);tone(180,.8,.05,86);tone(330,.34,.035,15,.076);air(.67,.02,.58,.032);save('drop');
start(.23);tone(552,.54,.016,640);tone(138,.78,.04,360);air(1.45,.062,.7,.041,.004);tone(1880,.23,.009);save('flick');
start(.68);tone(74,.85,.17,178);tone(151,.34,.07,430);air(3,.008,.23,.19,.018);air(.9,.08,.69,.085,.009);
for(let j=0;j<20;j++)air(.12+.12*rnd(),.13,.92,.008,.0002,.23+.21*rnd());save('fire');
start(.67);tone(87,.97,.134,210);tone(279,.61,.09,142);
for(const [f,g,d] of [[778,.54,.16],[1164,.35,.21],[2087,.34,.09],[3308,.31,.076]])tone(f,g,d,0,.009);
air(1.7,.12,.96,.018);save('steel');
for(let j=0;j<4;j++){
 start(.19);
 const f=[392,494,587,784][j];
 tone(f,.78,.058,-57);tone(f*2,.28,.045,-35);tone(1600,.12,.009);save('pull'+j);
}
start(.96);
mix(0,t=>(.74+.21*Math.sin(tau*t*6.25))*(Math.sin(tau*t*392)+.4*Math.sin(tau*t*588)+.14*Math.sin(tau*t*1176)));
save('hold');
start(1.44);
let a=0,b=0,c=0;
mix(0,t=>{
 const v=rnd();a+=.21*(v-a);b+=.032*(v-b);c+=.105*(a-b-c);
 return c*(.84+.16*Math.sin(tau*t*23.6)+.14*Math.sin(tau*t*12.5));
});
for(let j=0;j<39;j++){
 let dt=(j+.24*rnd()+.25)*.036;
 tone(205+54*rnd(),.04+.036*rnd(),.009,60,dt);
 tone(870+240*rnd(),.009,.006,0,dt);
}
save('roll');
start(1.68);
const pcm=execFileSync('ffmpeg',['-loglevel','error','-ss','4.045','-t','1.68','-i',path.join(__dirname,'children-438421.mp3'),'-ac','1','-ar',String(rate),'-af','highpass=f=250,lowpass=f=8300','-f','f32le','-']);
for(let i=0;i<data.length;i++)data[i]=pcm.readFloatLE(i*4)*Math.min(1,i/2400,(data.length-i)/14000);
for(let j=0;j<12;j++)air(.09,.13,.95,.015,.0005,.26+j*.092+.036*rnd());
save('cheer');
// Heel and sole strike in pairs, with a short corridor reflection.
start(1.34);
for(const [at,v] of [[0,.47],[.38,.74],[.78,1]]){
 for(const [delay,gain] of [[at,v],[at+.093,v*.19]]){
  air(gain,.04,.96,.012,.0003,delay);
  tone(1280,gain*.38,.019,320,delay);
  tone(540,gain*.36,.041,70,delay);
  tone(163,gain*.49,.066,40,delay);
  air(gain*.48,.05,.53,.023,.001,delay+.061);
  tone(225,gain*.27,.043,5,delay+.061);
 }
}
save('heels');
// A short, rising brush of straw over a wooden desktop.
seed=962;
start(1.4);
let sweepLow=0,sweepHigh=0;
mix(.08,t=>{
 const n=rnd(),p=Math.min(1,t/1.15);
 sweepLow+=.08*(n-sweepLow);sweepHigh+=(.26+.58*p)*(n-sweepHigh);
 return (sweepHigh-sweepLow)*Math.sin(Math.PI*p)**2*(.74+.18*Math.cos(54*t)+.08*Math.sin(137*t));
});
for(let i=0;i<16;i++)air(.13,.04,.87,.042,.004,.22+i*.049);
save('sweep');
// The short wash of a marble cutting through a shallow puddle.
seed=177;
start(.34);
air(.84,.082,.89,.057,.003);
air(1.4,.018,.23,.039,.005);
for(let i=0;i<22;i++){
 const d=.012+.18*((i+.4*rnd())/22)**1.5;
 tone(1260+860*rnd(),(.09+.05*rnd())*(1-3*d),.011,-315,d);
 air(.26,.16,.98,.008,.001,d);
}
save('splash');
// Courtyard contacts. Independent seed keeps these reproducible in isolation.
seed=284;
start(.39);
tone(1190,.48,.061,28);tone(2673,.31,.079,54);tone(3610,.09,.037);
tone(632,.23,.032,97);air(.43,.12,.78,.009);
for(let i=0;i<5;i++)tone(714+310*rnd(),.052,.013,-144,.045+i*.017);
save('enamel');
start(.23);
tone(164,.62,.046,57);tone(309,.22,.038,96);tone(516,.16,.017,44);
air(.98,.013,.35,.021);air(.45,.17,.83,.004);
save('rind');
start(.26);
tone(574,.33,.022,75);tone(1186,.18,.013,155);
air(.74,.10,.58,.027);air(.47,.17,.96,.042,.006,.017);
for(let i=0;i<6;i++)air(.25,.22,.94,.009,.001,.015+.014*i+.005*rnd());
save('palm');
start(.39);
tone(486,.69,.038,120);tone(1440,.28,.031,202);air(.82,.11,.93,.008);
for(let i=0;i<7;i++){
 const d=.02+.026*i+.002*i*i;
 tone(950-57*i,.115*(1-i/7),.015,112,d);
 air(.17*(1-i/7),.06,.57,.014,.001,d);
}
save('wood-spin');
}
// Cinematic cues. Run node tools/sound.cjs --story-only to leave gameplay clips untouched.
seed=1279;
start(1.84);
for(const at of [0,.26,.52,.78]){
 for(const [hz,gain] of [[812,.45],[826,.23],[1956,.22],[3165,.12],[4350,.052]])
  tone(hz,gain,.34,14,at);
 air(.47,.18,.87,.012,.001,at);
}
save('school-bell');
start(.55);
for(let i=0;i<18;i++)air(.4+.25*rnd(),.19,.98,.028,.002,.012+i*.018+.007*rnd());
air(.78,.016,.45,.135,.056);
tone(262,.22,.06,80,.29);
save('paper-snap');
start(.42);
tone(102,.95,.062,117);tone(212,.55,.055,40);tone(740,.18,.027,20);
air(1.46,.03,.78,.024);air(.48,.12,.89,.02,.003,.058);
tone(152,.26,.052,70,.073);
save('stamp');
// A quick pass with a falling pitch and the flutter of a paper wing.
start(.89);
let lo=0,hi=0;
mix(0,t=>{
 const n=rnd(),p=t/.89;
 lo+=.021*(n-lo);hi+=(.08+.44*Math.sin(Math.PI*p)**2)*(n-hi);
 return Math.exp(-((p-.46)**2)*24)*((hi-lo)*(.88+.12*Math.sin(118*t))+.08*Math.sin(tau*(628*t-246*t*t)));
});
save('glide');
start(.83);
tone(1380,.36,.09,280);tone(2424,.16,.06,176);tone(334,.74,.036,204);
air(1.1,.06,.98,.016);air(.56,.29,.98,.19,.013);
for(let i=0;i<44;i++)tone(900+560*rnd(),.095,.01,-460,.046+.012*i+.005*rnd());
save('cap-pop');
start(.97);
air(1.4,.01,.37,.137,.019);air(.64,.12,.99,.23,.01);
for(let i=0;i<65;i++){
 const at=.034+.72*((i+.32*rnd())/65)**1.55;
 tone(920+590*rnd(),.18*(1-at),.023,-238,at);air(.34,.16,.98,.013,.001,at);
}
save('puddle');
start(.51);
for(const [delay,gain] of [[0,1],[.084,.21],[.138,.1]]){
 tone(119,.97*gain,.086,68,delay);tone(183,.45*gain,.068,118,delay);
 tone(362,.31*gain,.042,72,delay);air(1.6*gain,.03,.58,.018,.002,delay);
}
save('dribble');
start(.77);
for(const [at,g] of [[0,1],[.47,.4]]){
 tone(84,.96*g,.113,87,at);tone(216,.37*g,.065,34,at);tone(411,.18*g,.047,88,at);
 air(1.06*g,.019,.37,.041,.002,at);
}
for(let i=0;i<12;i++)air(.24,.12,.85,.035,.001,.49+i*.017);
save('melon-thud');
