// saca de live/points.json solo los puntos de la cabeza que usa Mae al caminar (misma seleccion que salon.js)
const fs=require('fs'),R=__dirname+'/../';const J=JSON.parse(fs.readFileSync(R+'live/points.json'));
const G=Object.fromEntries(J.map(x=>[x.k,Uint8Array.from(Buffer.from(x.d,'base64'))])),po=new Int16Array(G.pos.buffer),no=new Int8Array(G.nor.buffer),L=[];
for(let i=0;i<G.grp.length;i++){const g=G.grp[i];if(g<12&&po[i*3+1]/32767>-.4&&(i%7===0||g<6&&g>1&&i%3===0))L.push(i)}
const b=Buffer.alloc(L.length*10);L.forEach((i,k)=>{for(let j=0;j<3;j++){b.writeInt16LE(po[i*3+j],k*10+j*2);b.writeInt8(no[i*3+j],k*10+6+j)}b[k*10+9]=G.grp[i]});
fs.writeFileSync(R+'live/salon/cabeza.bin',b);console.log(L.length,b.length);
