import {storyBeats} from './StoryBeats';
import {sys, AudioClip, AudioSource, Node, resources} from 'cc';
import {Venue} from './Dynamics';
import {venueBundle} from './ChapterAssets';
import {Skill} from './Match';

const impactSounds:Record<string,string>={
 books:'drop',chips:'drop',milk:'drop',cap:'tick',biscuit:'tick',candy:'tick',
 top:'wood-spin',baton:'clack',cup:'enamel',melon:'rind',fan:'palm',cone:'rubber',tennis:'rubber',
 case:'clack',soda:'clack',chocolate:'clack'
};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));

export class Sound {
 readonly levels=[70,80];
 readonly enabled=[true,true];
 private storageKey='marbles.audio.v1';
 constructor(){
  try{
   const prefs=JSON.parse(sys.localStorage.getItem(this.storageKey)||'{}');
   for(let i=0;i<2;i++){
    const n=prefs.levels?.[i], on=prefs.enabled?.[i];
    if(Number.isInteger(n)&&n>=0&&n<=100)this.levels[i]=n;
    if(typeof on==='boolean')this.enabled[i]=on;
   }
  }catch{}
 }
 save(){
  try{sys.localStorage.setItem(this.storageKey,JSON.stringify({levels:this.levels,enabled:this.enabled}))}catch{}
 }
 private storyClips=new Set<string>();
 story(group:number,from:number,to:number){
  storyBeats(group,from,to,(key,gain)=>this.scene(key,gain));
 }
 scene(key:string,gain:number){
   if(!this.effects||!this.bank[key])return;
   if(this.storyClips.has(key))this.bank[key].stop();
   this.storyClips.add(key);this.play(key,gain);
 }
 stopStory(){
  for(const key of this.storyClips)this.bank[key].stop();
  this.storyClips.clear();
 }
 private quiet=false;
 patrol(on:boolean){
  this.quiet=on;
  if(on){
   this.pauseEffects();this.cheerAt=-1;
   if(this.music)this.music.volume=0;
   this.play('heels',.74);
  }
 }
 private get effects(){return this.enabled[1]?this.levels[1]/80:0}
 countIn(beat:number){
  if(beat===2){this.play('flick',.34);this.play('cheer',.23)}
  else this.play(beat?'clack':'tick',.55);
 }
 toss(){this.play("flick",.28)}
 bounce(i:number){this.play(i?"tick":"clack",[.64,.38,.22][i])}
 sweep(){this.play('sweep',.57)}
 reward(){this.play('stamp',.48);this.play('pull3',.22)}
 turnPage(){this.play('paper-snap',.34)}
 preview(){this.play('clack',.65)}
 adjust(){
  if(this.music)this.music.volume=!this.quiet&&this.enabled[0]?.17*this.levels[0]/70:0;
  if(!this.effects)for(const k in this.bank)this.bank[k].stop();
 }
 menu(dt:number){
  if(!this.started)return;
  const target=!this.quiet&&this.enabled[0]?.17*this.levels[0]/70:0;
  this.music.volume=target+(this.music.volume-target)*Math.exp(-dt/.28);
 }
 pauseEffects(){
  for(const k in this.bank)this.bank[k].stop();
  this.held=this.rolling=false;
 }
 private bank:Record<string,AudioSource>={};
 private music:AudioSource=null;
 private requested=false;
 private started=false;
 private lastMix=0;
 private duckUntil=-1;
 private band=-1;
 private held=false;
 private rolling=false;
 private pending=0;
 private surface?:string;
 private lastHit=-10;
 private previous=0;
 private cheerAt=-1;
 private lastCheer=-10;
 private lastDrop=-10;
 private lastSplash=-10;
 splash(t:number,strength:number){
  if(t-this.lastSplash<.12)return;
  this.lastSplash=t;
  this.play('splash',.15+.48*strength);
 }

 private parent:Node;
 private venue:Venue;
 select(venue:Venue){
  if(this.venue===venue)return;
  this.venue=venue;
  this.music.stop();this.music.clip=null;this.started=false;
  const track={classroom:'after-school',shop:'corner-shop',court:'rain-court',yard:'summer-yard'}[venue];
  venueBundle(venue).then(pack=>pack.load(track,AudioClip,(err,clip)=>{
   if(!this.parent.isValid||venue!==this.venue)return;
   if(err){console.warn('Music load failed',err);this.venue=null;return}
   this.music.volume=0;this.music.clip=clip;
   if(this.requested)this.startMusic();
  })).catch(error=>{
   if(venue===this.venue)this.venue=null;
   console.warn('Music bundle load failed',error);
  });
 }
 load(parent:Node){
  this.parent=parent;
  const n=new Node('Venue music');n.parent=parent;
  this.music=n.addComponent(AudioSource);
  this.music.playOnAwake=false;this.music.loop=true;this.music.volume=0;
  this.select('classroom');
  resources.loadDir('sfx',AudioClip,(err,clips)=>{
   if(err){console.warn('Sound load failed',err);return}
   if(!parent.isValid)return;
   for(const clip of clips){
    const n=new Node(clip.name);n.parent=parent;
    const src=n.addComponent(AudioSource);
    src.playOnAwake=false;src.loop=clip.name==='roll'||clip.name==='hold';
    src.clip=clip;this.bank[clip.name]=src;
   }
  });
 }
 // First gesture unlocks playback. Replays leave the current phrase intact.
 startMusic(){
  this.requested=true;
  if(this.started||!this.music?.clip)return;
  this.started=true;this.music.play();
 }
 private mix(t:number,velocity:number){
  const dt=Math.min(.05,t-this.lastMix);this.lastMix=t;
  if(!this.started)return;
  const target=!this.quiet&&this.enabled[0]?(t<this.duckUntil?.065:this.held||velocity>35?.09:.17)*this.levels[0]/70:0;
  const current=this.music.volume;
  const tau=current>target?.045:.38;
  if(Math.abs(current-target)>.0005)
   this.music.volume=target+(current-target)*Math.exp(-dt/tau);
 }
 private play(name:string,gain:number){
  const src=this.bank[name];if(!src||!this.effects)return;
  src.volume=clamp(gain*this.effects*(this.quiet&&name!=='heels'?.34:1));src.play();
 }
 reset(){
  this.quiet=false;
  // A chapter handover resets the table while the transition is still playing.
  for(const key in this.bank)if(!this.storyClips.has(key))this.bank[key].stop();
  this.band=-1;this.held=this.rolling=false;this.pending=0;
  this.duckUntil=this.cheerAt=-1;this.lastCheer=this.lastDrop=this.lastHit=this.lastSplash=-10;
 }
 charge(q:number){
  const band=q<.03?-1:q<.32?0:q<.62?1:q<.92?2:3;
  if(band>this.band)this.play('pull'+band,.16+.11*q);
  this.band=band;
  const hold=this.bank.hold;
  if(!hold||!this.effects)return;
  if(q>.04){
   hold.volume=(.018+.07*q*q)*this.effects;
   if(!this.held){hold.play();this.held=true}
  }else if(this.held){hold.stop();this.held=false}
 }
 launch(skill:Skill,q:number){
  this.charge(0);
  this.duckUntil=this.lastMix+(skill?.68:.32);
  this.play('flick',(.18+.52*q)*(skill?.64:1));
  if(skill)this.play(skill===Skill.Fire?'fire':'steel',.42+.27*q);
 }
 contact(v:number,rubber:boolean,kind?:string){
  // Coalesce substeps and simultaneous impacts, keeping the strongest transient.
  if(v>this.pending){this.pending=v;this.surface=rubber?(kind||'eraser'):undefined}
 }
 drop(t:number){
  if(t-this.lastDrop>.11){this.play('drop',.34);this.lastDrop=t}
  if(!this.quiet&&this.cheerAt<0&&t-this.lastCheer>1.72)this.cheerAt=t+.15;
 }
 update(t:number,velocity:number){
  const v=this.pending;this.pending=0;
  if(v>=35&&(t-this.lastHit>.052||v>this.previous*1.55)){
   const key=this.surface?(impactSounds[this.surface]||'rubber'):v<340?'tick':v<1050?'clack':'smash';
   this.play(key,(.12+.74*Math.sqrt(clamp(v/2200)))*(this.surface?.76:1));
   this.duckUntil=Math.max(this.duckUntil,t+.26);
   this.previous=v;this.lastHit=t;
  }
  if(this.cheerAt>=0&&t>=this.cheerAt){
   this.duckUntil=t+1.47;
   this.play('cheer',.47);this.cheerAt=-1;this.lastCheer=t;
  }
  this.mix(t,velocity);
  const roll=this.bank.roll;
  if(!roll||!this.effects)return;
  if(velocity>35){
   roll.volume=(this.quiet?.06:.23)*this.effects*Math.sqrt(clamp((velocity-35)/1750));
   if(!this.rolling){roll.play();this.rolling=true}
  }else if(this.rolling){roll.stop();this.rolling=false}
 }
}
