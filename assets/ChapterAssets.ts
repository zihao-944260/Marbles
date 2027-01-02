import {BufferAsset,assetManager, AssetManager, resources, Texture2D} from 'cc';
import {Venue} from './Dynamics';

// The classroom and its music are part of the main package. The first
// chapter's character sheet is shared by the cover and every quick match.
const venueBundles={classroom:'resources',shop:'chapter2',court:'chapter3',yard:'chapter4'} as const;
const pending=new Map<string,Promise<AssetManager.Bundle>>();

function bundle(name:string):Promise<AssetManager.Bundle>{
 const loaded=assetManager.getBundle(name);
 if(loaded)return Promise.resolve(loaded);
 const request=pending.get(name);
 if(request)return request;
 const job=new Promise<AssetManager.Bundle>((resolve,reject)=>{
  assetManager.loadBundle(name,(err,pack)=>err?reject(err):resolve(pack));
 });
 pending.set(name,job);
 const clear=()=>pending.delete(name);
 job.then(clear,clear);
 return job;
}

export function venueBundle(venue:Venue){
 return venue==='classroom'?Promise.resolve(resources):bundle(venueBundles[venue]);
}

function textures(pack:AssetManager.Bundle,names:string[]):Promise<Texture2D[]>{
 return new Promise((resolve,reject)=>{
  pack.load(names.map(name=>name+'/texture'),Texture2D,(err,images)=>err?reject(err):resolve(images));
 });
}

export async function loadCore(id:string){
 const pack=await bundle('collection');
 return new Promise<ArrayBuffer>((resolve,reject)=>{
  pack.load(id,BufferAsset,(err,asset)=>err?reject(err):resolve(asset.buffer()));
 });
}

export async function loadInclusions(){
 const [texture]=await textures(await bundle('collection'),['inclusions']);
 return texture;
}

export async function loadCast(){
 const [[faces],[fans,teacher,incidents,gestures]]=await Promise.all([
  bundle('chapter1').then(pack=>textures(pack,['classmates'])),
  bundle('common').then(pack=>textures(pack,['fans','teacher','incidents','throws']))
 ]);
 return {faces,fans,teacher,incidents,gestures};
}

export async function loadScenery(venue:Venue){
 const pack=await venueBundle(venue);
 return textures(pack,venue==='shop'?['shop','shopmates']:
  venue==='court'?['court','courtmates']:venue==='yard'?['yard','yardmates','yard-surfaces']:[venue==='classroom'?'room':venue]);
}

// Browsing a later class should not load its arena, music or obstacle textures.
export async function loadPortraits(venue:Venue){
 const pack=await venueBundle(venue);
 const [faces]=await textures(pack,[venue+'mates']);
 return faces;
}

// One rear sheet per chapter. Selection can change in the intro after scenery is ready.
export async function loadBacks(group:number){
 const pack=await bundle('chapter'+(group+1));
 const [backs]=await textures(pack,['backs']);
 return backs;
}
