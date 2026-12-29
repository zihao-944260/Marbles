// Embed the same JPEG sheets for an offline, double-clickable review copy.
const fs=require('node:fs'),path=require('node:path');
const files=[1,2,3,4].map(i=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(__dirname,'../../../assets/chapter'+i+'/backs.jpg')).toString('base64'));
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace(/^const files=.*;$/m,'const files='+JSON.stringify(files)+';');
fs.writeFileSync(path.join(__dirname,'../../RearPoses.html'),html);
