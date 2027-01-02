import {CoreMotion} from '../assets/CoreMotion';
function check(ok:boolean){if(!ok)throw Error('CoreMotion animation state')}
const s=new CoreMotion();
s.advance(.1,1);check(s.power===1&&!s.reach);
s.advance(.2,0);check(!s.power&&!s.reach);
s.fire(.25);s.advance(.17,0);const weak=s.reach;
s.fire(1);s.advance(.17,0);check(s.reach===1&&weak>0&&weak<s.reach);
s.advance(.6,0);check(!s.reach);
s.advance(.01,0,.86);check(s.reach===.86);
s.reset(2);check(s.clock>0&&!s.reach&&!s.power);
s.punch(.1);check(s.age>=2);
s.punch(.8);check(s.age===.29);
s.advance(.06,0);s.punch(1);check(s.age>.29);
s.fire(1);s.advance(.12,0);s.punch(1);check(s.age===.12);
s.advance(.02,.5);check(s.age>=2&&s.power===.5);
