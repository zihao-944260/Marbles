import {photoRows,photoTime,shutter,endingDuration} from '../assets/SummerPhoto';
import {chapter} from '../assets/Progression';
function check(ok:boolean){if(!ok)throw Error('Summer photo assertion failed')}
const last=chapter.length;
for(let player=0;player<=last;player++){
 const rows=photoRows(player,()=>true),all=rows.flat();
 check(all.length===last+1&&new Set(all).size===all.length);
 check(rows[2][3]===(player===last?0:player)&&rows[2][4]===last);
}
const partial=photoRows(0,id=>id<6||id>15).flat();
check(partial.length===11&&partial.includes(last));
check(photoTime(0).fade===1&&photoTime(shutter).flash===1&&photoTime(shutter).pull===1);
check(photoTime(6).print===1&&photoTime(6).flash===0&&photoTime(endingDuration).fade===1);
console.log('Final photo seats, resumed game and timing passed');
