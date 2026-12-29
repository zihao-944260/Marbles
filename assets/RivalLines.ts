// Spoken after the player misses, after losing a marble, or upon filling the meter.
export const lines=[
 ['还没吃饱吧？','我的辣条啊！','这下轮到我啦！'],
 ['角度算错了吧？','得重新算一遍！','这次误差为零！'],
 ['瞄准了再弹呀！','哎呀，没捞着！','我要认真啦！'],
 ['桌子可没动啊！','谁又撞桌子了？','看我这一招！'],
 ['学弟，再练练！','有两下子嘛！','学长可不让你了！'],
 ['怕辣就别躲呀！','辣得我手一抖！','火候正好！'],
 ['瓶盖都比你准！','这球还会拐弯？','汽水要喷了！'],
 ['手气不太好呀！','这张牌不算！','王牌到手！'],
 ['挠痒痒呢？','我没站稳！','这回你可接住了！'],
 ['零钱找得开吗？','这笔账我记下了！','重铁弹，开张！'],
 ['踢偏啦！','好一脚远射！','看我的世界波！'],
 ['跟不上节奏啦？','绳子绊脚啦！','一二，起跳！'],
 ['慢了半拍！','抢跑了吧？','准备，冲刺！'],
 ['这球投短了！','篮板没抢到！','看我扣篮！'],
 ['再来一组！','犯规了吧！','全体注意！'],
 ['离得太远啦！','你咋这么准？','近点才有劲！'],
 ['别光顾着看陀螺！','我可没认输！','伙伴们，看好了！'],
 ['没绕过来吧？','这弯拐得漂亮！','看我绕个大弯！'],
 ['没踩着拍子！','节奏被打乱了！','副歌来啦！'],
 ['扇子都不用摇！','好球，再来！','最后一颗也能赢！']
] as const;

export class RivalTalk {
 private next=0;
 private used=new Set<string>();
 react(slot:number,t:number,redShot:boolean,drops:number,redLeft:number,full:boolean){
  const row=lines[slot-1];
  if(!row||t<this.next)return '';
  const line=redLeft===1&&slot===1&&!this.used.has('这可是我最后的家当了！')?'这可是我最后的家当了！':
   full&&!this.used.has(row[2])?row[2]:
   redShot&&!drops&&slot===2?'不可能，公式没错啊！':
   redShot?'':row[drops?1:0];
  if(!line||this.used.has(line))return '';
  this.used.add(line);this.next=t+4;
  return line;
 }
}
