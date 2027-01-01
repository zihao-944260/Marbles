// Cut the original cover into independently animated, ink-edged pieces.
// Coordinates here, in the hit test and in the projected 3D scene are 1672 × 941.
export const homePieces=[
 {key:'logo',x:475,y:133,path:[
  0,122,135,83,10,78,214,40,180,74,239,58,257,58,253,69,293,64,287,76,321,66,324,59,353,53,365,54,370,61,393,58,398,64,421,60,430,51,480,40,489,41,538,35,524,65,529,68,548,65,538,60,573,11,659,4,617,40,643,39,601,70,642,62,646,75,659,72,665,53,704,43,718,45,721,59,755,38,835,24,842,40,862,45,871,19,920,12,928,13,947,40,904,139,910,151,889,184,851,190,836,187,821,171,813,195,751,209,746,205,542,249,577,211,471,230,497,199,420,219,406,201,391,212,329,236,319,219,273,240,258,224,231,248,211,236,182,259,172,247,127,260,123,245,67,257,84,219,30,218,59,196,105,185,103,165,0,184,0,178,92,143,92,133,11,141,42,128,0,134]},
 {key:'start',x:1316,y:320,path:[966,431,1040,261,1350,226,1481,198,1470,217,1629,178,1665,253,1601,402,1290,428,1006,464]},
 {key:'quick',x:1307,y:532,path:[981,605,1043,472,1608,429,1632,489,1581,618,1250,624,1019,635]},
 {key:'book',x:1073,y:764,path:[988,803,1025,680,1035,674,1132,653,1141,654,1158,674,1159,689,1145,810,1137,818,1144,838,1138,863,1125,871,1006,872,999,866,1007,821,992,813]},
 {key:'collection',x:1303,y:765,path:[1205,747,1248,722,1249,708,1265,673,1277,663,1296,659,1387,676,1400,683,1407,699,1404,718,1390,751,1384,757,1384,785,1378,795,1348,815,1361,813,1387,830,1381,850,1384,865,1377,872,1201,872,1198,865,1203,822,1208,816,1263,814,1211,795,1203,785]},
 {key:'settings',x:1541,y:764,path:[1441,760,1449,738,1470,726,1483,724,1537,675,1551,667,1566,671,1585,701,1584,689,1590,684,1607,687,1595,676,1595,666,1602,662,1614,665,1631,680,1641,704,1644,734,1635,765,1625,778,1616,775,1614,766,1601,769,1591,766,1585,795,1571,809,1559,808,1504,792,1501,805,1488,814,1532,817,1619,815,1627,821,1621,866,1614,872,1443,873,1437,865,1447,821,1456,815,1470,815,1463,804,1462,788,1449,782]}
] as const;
export type HomeKey=typeof homePieces[number]['key']|'skills';
const skillSticker={x:894,y:764};
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export const homeEntrance=.86;

// On wide phones spread the controls out, keeping their original proportions.
// Reserve some of the extra width for the screen corners.
export function homeOffset(width:number){
 return Math.min(380,Math.max(0,width-1672)*.33);
}
export function homeHit(x:number,y:number,width:number){
 x-=homeOffset(width);
 if(x>=812&&x<984&&y>=650&&y<=890)return 'skills';
 if(y>=646&&y<=894&&x>=984&&x<=1666)
  return x<1188?'book':x<1422?'collection':'settings';
 // The two long slanted edges aren't horizontal. In the space between them
 // an axis-aligned rectangle would select the wrong action.
 if(x>=966&&x<=1668&&y>=258-(x-1040)*.14&&y<=467-(x-1005)*.10&&x>=1047-(y-235)*.44&&x<=1668-Math.max(0,y-254)*.4)return 'start';
 if(x>=976&&x<=1640&&y>=469-(x-1044)*.073&&y<641-(x-1019)*.027&&x>=1043-(y-460)*.49&&x<=1640-Math.max(0,y-490)*.39)return 'quick';
 return null;
}
export function homePose(key:HomeKey,t:number,press:number,width:number){
 // The vector sticker leads the three atlas stickers by one beat.
 const index=key==='skills'?2:homePieces.findIndex(p=>p.key===key);
 const piece=key==='skills'?skillSticker:homePieces[index],icon=key==='skills'||index>=3;
 const f=clamp((t-(icon?.30+(index-3)*.07:index*.09))/(icon?.33:.4));
 const u=f-1,back=u*u*(2.55*u+1.55);
 const dx=homeOffset(width);
 const bob=icon?Math.sin(2.7*t-index)*2.2:0;
 // Offset the cutouts without shifting their source UVs. Leave ~31px between sticker edges.
 const inset=key==='book'?10:key==='collection'?2:0;
 const x=piece.x+inset+(index===0?-dx*.98:dx)-(index===0?-275:icon?0:172)*back;
 const y=piece.y+(icon?-83:index===0?44:9)*back+bob+10*press;
 const scale=(1+(icon?.85:.16)*back)*(1-.072*press);
 return {x,y,scale,angle:icon?-.85*Math.sin(t*2.7-index)+8*back:0};
}

// A short, decelerating roll from the player's fingertips. The shadow stays
// on the wood while the cat's-eye skips. Travel in radii determines spin.
export function homeBall(red:boolean,t:number,width:number,height:number,flick=-1){
 const age=clamp((t-(red?.18:.04))/(red?.48:.58));
 const remaining=(1-age)**3;
 const bounce=Math.abs(Math.sin(2*Math.PI*age))*(1-age)**2;
 const spread=homeOffset(width);
 const r=(red?52:139)*(1-remaining*(red?.32:.62));
 const x=(red?752:558)-spread*(red?.35:.57)+(red?181:-117)*remaining;
 const floor=(red?823:910)+Math.min(80,(height-941)*.26)-(red?163:238)*remaining;
 const u=clamp((t-flick)/.66);
 const hop=u===1?0:Math.abs(Math.sin(2*Math.PI*u))*(1-u)**2;
 return {x,y:floor-r-(red?30:55)*(bounce+hop*1.4),r,floor,
  angle:(red?202:-126)*remaining+(red?-1:1)*360*(1-u)**3};
}

export function homeZoom(t:number,width:number,height:number){
 return Math.max(width/1672,height/941)*(1+.047*Math.max(0,1-t/.68)**3+.003*(1-Math.cos(1.28*t)));
}
