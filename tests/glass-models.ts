import {modelGeometry,modelSkins} from '../assets/GlassModels';
function check(pass:boolean,name:string){if(!pass)throw Error(name)}
for(const id of modelSkins){
 const {positions,normals,uvs,indices}=modelGeometry(id);
 const count=positions.length/3;
 check(count<65536&&count*2===uvs.length,id+' vertex layout');
 check(indices.length%3===0&&indices.every(i=>Number.isInteger(i)&&i>=0&&i<count),id+' triangle indices');
 check(normals.length===positions.length,id+' normals layout');
 for(let i=0;i<normals.length;i+=3)
  check(Math.abs(Math.hypot(normals[i],normals[i+1],normals[i+2])-1)<.0001,id+' unit normals');
 check(uvs.every(Number.isFinite),id+' UVs');
 for(let i=0;i<positions.length;i+=3)
  check(Math.hypot(positions[i],positions[i+1],positions[i+2])<.91,id+' inclusion inside shell');
 for(let i=0;i<indices.length;i+=3){
  const region=(j:number)=>Math.floor(uvs[indices[i+j]*2]);
  check(region(0)===region(1)&&region(0)===region(2),id+' material seam');
 }
 console.log(id,count,'vertices',indices.length/3,'triangles');
}
