import {Skill} from './Match';
// Each value maps to a distinct drawing. Facing and rear views use the same pose order.
export enum Pose { Idle, Sight, Windup, Flick, Worry, Flinch, Loss, Cheer }
export enum Fan { Watch, Lean, Gasp, Jump }
const sat=(x:number)=>Math.max(0,Math.min(1,x));
const pulse=(x:number)=>Math.sin(Math.PI*sat(x));
export type Motion={pose:number,x:number,y:number,angle:number};

// Slot order follows Characters.ts. Each beat returns to the resting position.
// Positive y moves down. Rotation is around the shoulder pivot in Marbles.cel.
type Beat=[start:number,duration:number,x:number,y:number,tilt:number];
type Style=[period:number,first:Beat,second:Beat,chargeTilt:number,followThrough:number,hop:number];
const styles:Style[]=[
    [3.2,[0,.42,0,6,-2],[.42,.54,0,-8,3],4,10,20], // 蓝发带 蹲身振作
    [3.7,[0,.65,-8,8,5],[.68,.46,5,-3,-3],-4,-8,13], // 小胖 低头找口袋
    [4.1,[0,1.2,0,8,-3],[.3,.75,12,0,-2],-2,2,6], // 眼镜仔 侧头看线
    [3.3,[0,.54,-10,-4,5],[.55,.58,10,-4,-5],5,-14,18], // 小花 左右探身
    [2.8,[0,.32,9,-8,-6],[.33,.4,-5,-12,5],-6,16,24], // 阿强 歪头蹦
    [4.6,[0,1.55,-6,-6,4],[1,.48,0,4,-2],3,-4,9], // 学长 仰头轻点
    [2.4,[0,.26,0,-9,4],[.29,.34,0,-13,-4],7,8,25], // 辣条小王子 烫得直跳
    [3.1,[0,.78,13,-4,-6],[.78,.32,-9,-6,4],-5,19,14], // 汽水妹 急转回弹
    [3.9,[0,.84,3,9,4],[.85,.36,0,-10,-3],4,-7,17], // 集卡少年 低头再抬头
    [4.8,[0,1.35,0,6,0],[.52,.72,4,0,-2],-1,0,4], // 胖虎 沉肩站稳
    [4.3,[0,.95,0,-5,-4],[.96,.38,0,8,2],-5,3,8], // 老板家的儿子 重重点头
    [3,[0,.72,-13,3,6],[.72,.38,10,-10,-6],6,20,21], // 足球小子 后撤摆身
    [2.1,[0,.36,0,-14,1],[.37,.36,0,-14,-1],2,-3,27], // 跳绳女孩 双跳
    [2.9,[0,1,5,7,-4],[.6,.36,9,-2,-2],-7,17,12], // 短跑健将 压低抢跑
    [3.4,[0,.65,-11,5,3],[.65,.78,11,5,-3],-3,-16,23], // 篮球队长 横移卡位
    [3.6,[0,.38,0,-7,0],[.62,.38,0,6,0],1,1,19], // 体育委员 立正点头
    [2.7,[0,.3,8,4,-4],[.34,.28,12,3,-5],-4,13,11], // 二狗 连探两下
    [3.5,[0,.9,-7,-3,7],[.9,.46,6,-5,-6],6,-17,16], // 小芳 甩辫回身
    [4,[0,1.4,12,0,-5],[.35,.7,0,-8,3],-6,-20,10], // 放牛娃 绕弧
    [2,[0,.32,-4,5,4],[.5,.32,4,5,-4],3,12,15], // 表哥 踩拍点头
    [5,[0,1.8,7,-4,-4],[.55,.6,-3,2,3],-2,-6,5], // 孩子王 慢摆轻摇
];

export function gesture(m:Motion,slot:number,t:number,gain=1){
    const [period,a,b]=styles[slot];
    const phase=t%period;
    for(const beat of [a,b]){
        const [start,length,x,y,angle]=beat;
        if(phase<start||phase>=start+length)continue;
        const k=gain*pulse((phase-start)/length)**2;
        m.x+=x*k;m.y+=y*k;m.angle+=angle*k;
    }
    return m;
}

export function celebrate(m:Motion,slot:number,age:number){
    const [period,,,tilt,drift,hop]=styles[slot];
    const cycle=.35+period*.16;
    const phase=age%cycle/cycle;
    const jump=pulse(phase/.58)+(slot===12?.9:.32)*pulse((phase-.58)/.42);
    m.y-=hop*jump;
    m.x+=drift*.55*jump;
    m.angle+=tilt*jump;
    return m;
}

export class Acting {
    constructor(private blue=0,private red=5){}
    private skill=Skill.Normal;
    private aim=-1;
    private side=-1;
    private fired=-10;
    private struck=-10;
    private victim=-1;
    private out=-10;
    private lost=0;
    private lean=0;
    private power=0;
    private since=0;
    private bearing=0;
    private targetBearing=0;
    private targetPower=0;
    private winding=false;
    private flinching=false;
    private impulse=0;
    private direction=1;

    private arrival=-Infinity;
    private departure=-Infinity;
    patrol(t:number){
        this.arrival=t;this.departure=Infinity;
        this.out=this.fired=this.struck=-10;
    }
    leave(t:number){
        this.departure=t;
        this.out=this.struck=this.fired=-10;
    }
    reacting(t:number){return t-this.arrival<1.35}
    target(side:number,dx:number,dy:number,offset:number,t:number,skill=Skill.Normal) {
        this.skill=skill;
        this.targetBearing=Math.max(-1,Math.min(1,offset/550+dx/345));
        this.targetPower=sat(Math.hypot(dx,dy)/245);
        if(this.aim!==side){
            this.since=t;this.out=this.struck=this.fired=-10;
            this.aim=side;this.bearing=this.targetBearing;this.power=this.targetPower;
            this.winding=this.flinching=false;
        }
        // A small return threshold prevents a one-pixel wobble flipping the cel.
        this.winding=this.targetPower>(this.winding?.46:.49);
        this.flinching=this.targetPower>(this.flinching?.65:.68);
    }
    // Ease the characters only. The guide and launch always use the raw drag.
    followAim(dt:number){
        if(this.aim<0)return;
        const k=1-Math.exp(-dt/.035);
        this.bearing+=(this.targetBearing-this.bearing)*k;
        this.power+=(this.targetPower-this.power)*k;
    }
    stop(){this.aim=-1}
    shoot(side:number,t:number,dx:number,force:number,skill=Skill.Normal) {
        this.skill=skill;
        this.stop();this.side=side;this.fired=t;this.lean=Math.max(-1,Math.min(1,dx/1400));
        this.power=sat(force/1900);this.out=this.struck=-10;
    }
    impact(side:number,t:number,speed:number,x:number) {
        if(t-this.struck<.16 && speed<650)return;
        this.victim=side;this.struck=t;this.impulse=sat(speed/950);this.direction=x>=836?1:-1;
    }
    drop(side:number,t:number,x:number) {
        if(t-this.out>.24)this.lost=0;
        this.lost|=1<<side;this.out=t;this.direction=x>=0?1:-1;
    }
    player(side:number,t:number):Motion {
        const dt=t-this.fired,hit=t-this.struck,loss=t-this.out;
        let pose=Pose.Idle,x=0,y=2*Math.sin(t*3+side),angle=Math.sin(t*2+side);
        const me=this.aim===side;
        const slot=side?this.red:this.blue;
        const [period,,,tilt,drift,hop]=styles[slot];
        if(t<this.departure+.55){
            const age=t-this.arrival-side*.09,exit=t-this.departure;
            const jump=pulse(age/.31),duck=sat((age-.24)/.29)*(1-sat(exit/.34));
            const peek=pulse((age-.68)/.62)+.46*pulse((age%3.2-1.8)/.94);
            const reach=me?sat((t-this.since)*6):this.side===side?1-sat(dt/.26):0;
            pose=exit>.18?Pose.Idle:age<0?Pose.Idle:age<.26?Pose.Flinch:reach>.4?Pose.Sight:Pose.Worry;
            x+=jump*Math.sin(age*45)*9+duck*((side?1:-1)*peek*16+this.bearing*reach*24);
            y+=duck*((side?59:94)-peek*23-reach*38)-jump*34-14*pulse(exit/.41);
            angle+=jump*(side?11:-11)+duck*(side?-5:5)*(peek+reach);
            return {pose,x,y,angle};
        }
        if(this.aim>=0){
            const p=this.power,r=sat((t-this.since)*8);
            const shake=Math.sin(t*52)*sat((p-.7)/.3)*2;
            pose=me?(this.winding?Pose.Windup:Pose.Sight):(this.flinching?Pose.Flinch:Pose.Worry);
            x=(this.bearing*(me?46:23)+(me?-p*17:p*5))*r+shake;
            y+=(me?7+11*p:-8*p)*r;
            angle+=r*(me?6*p:-4*p)+shake*.5;
            if(me){angle+=tilt*p*r;y+=(15-hop)*p*r*.5}
            if(me&&this.skill===Skill.Fire){
                angle+=p*r*(8+2*Math.sin(t*24));x-=p*r*12;
            }else if(me&&this.skill===Skill.Steel){
                y+=p*r*13;angle-=p*r*9;x+=p*r*Math.sin(t*43)*3;
            }
        }else if(loss<1.45){
            const lost=!!(this.lost & (1<<side));
            pose=loss<.16?Pose.Flinch:lost?Pose.Loss:Pose.Cheer;
            if(!lost)return celebrate({pose,x,y,angle},slot,Math.max(0,loss-.16));
            const kick=pulse(loss/.31);
            y+=-25*kick+11*pulse((loss-.22)/1.2);
            angle+=8*kick*this.direction+tilt*Math.sin(loss*19)*(1-loss/1.45);
            x+=Math.sin(loss*36)*6*(1-loss/1.45);
        }else if(this.skill&&dt<.32){
            const fire=this.skill===Skill.Fire,attack=this.side===side;
            const snap=pulse(dt/(fire?.22:.31)),kick=pulse((dt-.12)/.20);
            if(attack){
                pose=Pose.Flick;
                x+=snap*(fire?48:20)*(this.lean<0?-1:1);
                y+=fire?-41*snap+7*kick:-23*snap+18*kick;
                angle+=fire?-15*snap:7*snap-12*kick;
            }else{
                pose=Pose.Flinch;y-=16*snap;angle+=snap*(fire?8:-7);
            }
        }else if(dt<.22 || (hit>.5&&dt<.39)){
            const k=pulse(dt/.43);
            pose=this.side===side?Pose.Flick:Pose.Worry;
            x+=k*this.lean*36;
            y-=k*(this.side===side?22+9*this.power:8);
            angle+=k*(this.side===side?-8:4);
        }else if(hit<.5){
            const recoil=pulse(hit/.35)*this.impulse;
            pose=this.victim===side?(this.impulse<.42?Pose.Worry:Pose.Flinch):Pose.Sight;
            x+=recoil*this.direction*(this.victim===side?19:6);
            y-=recoil*(this.victim===side?18:6);
            angle+=recoil*this.direction*9;
        }
        if(pose===Pose.Flick){
            const snap=pulse(dt/.22);
            x+=drift*snap;angle-=tilt*snap;y+=(15-hop)*snap;
        }
        const m={pose,x,y,angle};
        if(pose!==Pose.Idle)return m;
        const clock=t+side*period*.43;
        // Briefly study the table between turns, without showing a fake windup.
        if((slot===2||slot===13||slot===16)&&clock%period>.16&&clock%period<styles[slot][1][1]+.18)
            m.pose=Pose.Sight;
        return gesture(m,slot,clock);
    }
    fan(i:number,t:number):Motion {
        const delay=[.08,.14,.0,.21][i],hit=t-this.struck-delay,out=t-this.out-delay;
        const fire=t-this.fired-delay;
        let pose=Fan.Watch,x=0,y=1.8*Math.sin(3*t+i*2),angle=1.4*Math.sin(2.8*t+i);
        if(t<this.departure+.7){
            const age=t-this.arrival-delay,exit=t-this.departure-delay;
            const jump=pulse(age/.28),duck=sat((age-.16)/.25)*(1-sat(exit/.32));
            const peek=age<1.35?pulse((age-.55)/.66):pulse(((age-1.35+i*.55)%3.4-2)/1.1);
            pose=exit>.12?Fan.Watch:age<0?Fan.Watch:age<.21?Fan.Gasp:Fan.Lean;
            y+=duck*([87,92,112,97][i]-peek*58)-jump*22-16*pulse(exit/.42);
            angle+=(i%2?1:-1)*(jump*13+duck*(3+peek*7));
            x+=(i%2?1:-1)*duck*peek*9;
            return {pose,x,y,angle};
        }
        if(this.aim>=0){
            const k=sat((t-this.since-delay)*6);
            if(k>.35)pose=Fan.Lean;
            x=k*(6+this.bearing*4);y+=k*(3+this.power*3);angle-=k*5;
        }else if(out>=0&&out<1.55){
            const jump=pulse((out-.18)/.40)+.72*pulse((out-.72)/.36)+.45*pulse((out-1.13)/.3);
            pose=out<.23?Fan.Gasp:Fan.Jump;
            y-=jump*(17+2*i);angle+=jump*(i%2?7:-6);x+=jump*(i%2?4:-4);
        }else if(hit>=0&&hit<.52){
            pose=this.impulse<.42?Fan.Lean:Fan.Gasp;y-=pulse(hit/.4)*11*this.impulse;angle+=pulse(hit/.4)*6*this.impulse;
        }else if(this.skill&&fire>=0&&fire<.42){
            pose=this.skill===Skill.Fire?Fan.Jump:Fan.Gasp;
            y-=pulse(fire/.42)*(this.skill===Skill.Fire?16:9);
            angle+=pulse(fire/.42)*(i%2?6:-6);
        }else if(fire>=-delay&&fire<.65){pose=Fan.Lean;x+=6*pulse(fire/.6)}
        return {pose,x,y,angle};
    }
}

// Shared cover choreography. Keep the landing distance fixed on extra-wide screens.
export function challenger(side:number,t:number,extra:number):Motion{
 const dir=side?1:-1;
 const slide=sat(t/.37),land=sat((t-.37)/.21);
 const recoil=Math.sin(land*Math.PI)*(1-land);
 const off=(730+extra)*(1-slide*slide*(3-2*slide));
 return {pose:side?Pose.Sight:Pose.Flick,x:dir*(off-53*recoil),
  y:Math.sin(t*2.3+side)*6+30*(1-slide)-16*recoil,
  angle:dir*(3+Math.sin(t*1.9+side)+10*(1-slide)-9*recoil)};
}
export function coverPop(age:number){
 if(age<=0)return 0;
 if(age<.12)return 1.18*(1-(1-age/.12)**2);
 if(age<.23)return 1.18-.24*sat((age-.12)/.11);
 if(age<.32)return 1-.06*(1-(age-.23)/.09)**2;
 return 1;
}

// The lens first tracks across the far player, then eases toward a blue marble.
// Angles in degrees. The final pose must match the fixed projection used by aiming.
export const faceOffBeats=[.12,.82,1.52],faceOffDuration=2.12;
export function flyIn(t:number,focusX:number){
 const smooth=(u:number)=>{const a=sat(u);return a*a*(3-2*a)};
 const pan=smooth(t/1.05),pull=smooth((t-.36)/1.16);
 const approach=1-pull,dir=focusX<0?-1:1;
 const sweep=dir*(1-pan)-focusX/520*pan;
 return {x:-sweep*49*approach,y:19*approach,z:-74*approach,
  pitch:(7.9-4.9*pan)*approach,yaw:sweep*6.6*approach,roll:dir*(3.5-6*pan)*approach,
  zoom:1+1.37*approach,beat:faceOffBeats.filter(at=>t>=at).length-1};
}

// Three downbeats. Raise the fist slowly and snap it down just before each beat.
export const sweepTime=.32,duelDuration=2.24;
export const duelBeats=[.49,.77,1.05];
export const duelBeat=(t:number)=>duelBeats.filter(v=>t>=v).length-1;
export function duelMotion(t:number){
 const beat=duelBeat(t),age=t-duelBeats[2];
 const start=duelBeats[beat]??sweepTime;
 const phase=beat===2?0:sat((t-start)/(duelBeats[beat+1]-start));
 const lift=beat===2?0:Math.sin(Math.PI*(phase<.66?phase/.66*.5:.5+(phase-.66)/.34*.5));
 const reveal=age>=0;
 const kick=age<0?0:Math.sin(age*25)*Math.exp(-age*10);
 return {beat,age,lift,reveal,kick};
}
