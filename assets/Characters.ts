// Permanent slot numbers match the adventure opponents and their eight-pose sheets.
type Bonuses=Record<string,number>;
function role(bio:string,skill:string,detail:string,bonus:Bonuses){
 return {bio,skill,detail,bonus};
}
export const characters=[
 role('蓝发带一系，今天也要赢到最后。','渐入佳境','普通弹连续命中对手，从第 2 杆起每杆怒气 +10。',{streakRage:10}),
 role('抽屉里总藏着一袋备用弹珠。','口袋有货','开局多 1 颗，最多 7 颗。第 14、19 关除外。',{extra:1}),
 role('别人看球路，他在心里画辅助线。','精确制导','瞄准线延长 250 单位。',{aim:1}),
 role('眼疾手快，桌沿的球也能捞回来。','妙手回珠','每局额外救回 1 颗弹珠。',{magnet:1}),
 role('越是吃了亏，下一杆就越来劲。','不服再来','每丢 1 颗球，额外获得 20 怒气。',{lossRage:20}),
 role('校服一披，低年级的都围了上来。','先声夺人','开局获得 50 怒气。',{openingRage:50}),
 role('辣条一入口，整个人都燃起来了。','越辣越勇','击球和丢球结算的基础怒气提高 50%。',{hot:1}),
 role('最爱拿瓶盖练习花式反弹。','借道超车','每杆首次撞障碍反弹时，速度提高 20%。',{bankSpeed:20}),
 role('翻开卡册，今天会是哪张幸运卡？','幸运抽卡','每局随机获得开局怒气、救球或减伤。',{lucky:1}),
 role('往桌边一站，谁也挤不动他。','稳如泰山','球与球碰撞时，受到的击退减少 18%。',{guard:18}),
 role('墨镜一戴，出手就像砸下铁锤。','铁弹重压','重铁弹质量额外提高 50%。',{heavy:1}),
 role('把每颗弹珠都当成门前的足球。','大力抽射','普通击球力度提高 18%。',{kick:1}),
 role('一二、一二，连着出手才够痛快。','再跳一次','一杆击落至少 2 颗，获得一次连击。',{again:1}),
 role('发令枪还没响，就已盯住终点。','抢跑高手','每局第一次出手力度提高 35%。',{sprint:1}),
 role('篮下卡位的本事也带到了球桌。','强势卡位','己方所有弹珠质量提高 25%。',{mass:25}),
 role('哨声一响，手上的劲就上来了。','全力出击','所有击球力度提高 15%。',{power:1}),
 role('离得越近，出手就越干脆。','短打快攻','蓄力不超过 60% 时，力度提高 25%。',{short:1}),
 role('麻花辫一甩，小伙伴就来帮忙。','同伴支援','丢球后双方仍有球时，补回 1 颗。每局一次。',{support:1}),
 role('老树下的石桌，他能打出十种弯。','拐弯绝活','每杆首次撞障碍反弹时，获得 20 怒气。',{bankRage:20}),
 role('耳机里的节奏，攻守都踩得准。','攻防兼备','击球力度提高 10%，碰撞击退减少 10%。',{strength:10,guard:10}),
 role('蒲扇一摇，最后一颗才是好戏。','绝地翻盘','只剩 1 颗弹珠时，击球力度提高 50%。',{king:1}),
];

// Roll only on a fresh rack. Passive bonuses never consume upgrade slots or enter the save.
export function playerBonuses(slot:number,levels:Bonuses,random=Math.random){
 const bonus=characters[slot].bonus,boosts={...levels};
 const card=bonus.lucky?['openingRage','magnet','defense'][Math.floor(random()*3)]:'';
 for(const [key,value] of Object.entries(bonus))boosts[key]=(boosts[key]||0)+value;
 if(card)boosts[card]=(boosts[card]||0)+(card==='openingRage'?50:1);
 return {boosts,card};
}
