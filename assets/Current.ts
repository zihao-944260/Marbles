// Flow is independent of the rigid-body solver. x is a continuous phase, y is
// agitation, and zw is the delayed, signed momentum in the plane of the desk.
type Flow={x:number,y:number,z:number,w:number};
export function stir(f:Flow,dt:number,rollX:number,rollY:number,spin:number,impact:number){
 const speed=Math.hypot(rollX,rollY);
 const energy=Math.min(1,Math.sqrt((speed+Math.abs(spin)*24)/1450));
 const follow=1-Math.exp(-dt*(speed>20?9:3.3));
 const gain=energy/Math.max(1,speed);
 f.z+=(rollX*gain-f.z)*follow;
 f.w+=(rollY*gain-f.w)*follow;
 f.y=Math.max(f.y,impact);
 f.y+=(energy-f.y)*(1-Math.exp(-dt*(energy>f.y?14:2.8)));
 f.x+=dt*(.62+5.3*f.y+1.65*energy);
}
