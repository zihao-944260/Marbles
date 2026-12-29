// Index 0 is the prologue. Other indices match the destination chapter.
export const openingTime=7.65;
export const journeyTime=3.45;
export const handover=1.6;
export const storyCues=[
 [[.06,'school-bell',.34],[1.31,'paper-snap',.42],[3.73,'paper-snap',.63],[6.07,'stamp',.74]],
 [[.08,'paper-snap',.39],[.39,'glide',.36],[.96,'glide',.74],[1.79,'glide',.44]],
 [[.12,'cap-pop',.56],[1.08,'puddle',.69]],
 [[.15,'dribble',.34],[.15+2.2*.39,'dribble',.64],[.15+2.2*.78,'melon-thud',.67]]
] as const;
export type StoryClip=typeof storyCues[number][number][1];
export function storyBeats(group:number,from:number,to:number,play:(name:StoryClip,gain:number)=>void){
 for(const [at,name,gain] of storyCues[group])if(from<at&&to>=at)play(name,gain);
}
