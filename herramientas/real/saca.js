const fs=require('fs'),R='/home/claude/MAE/';
const stub=`const document={getElementById:()=>({querySelector:()=>({getContext:()=>null}),querySelectorAll:()=>[]}),createElement:()=>({})},matchMedia=()=>({matches:true});`;
function corre(f,extra){let s=fs.readFileSync(R+f,'utf8');s=s.slice(s.indexOf('{\nconst sec')+1,s.indexOf('const start = () => {'));return new Function(stub+s+extra)()}
let c=corre('caixaforum/caixa.js','return {EDI,MED,NUC,BOCA,INT,TV,TT,EM,EL,LE,AN,ARI,esc:Array.from({length:31},(_,i)=>{const s=.6+(LE-1.4)*i/30;return [...enE(s),hE(s)]})}');fs.writeFileSync('caixa.json',JSON.stringify(c));
let v=corre('vals/termas.js','return {K,GW,GH,MU:MU.map(r=>[X(r[0]+180),Z(r[1]+105),X(r[2]+180),Z(r[3]+105)]),SO:Array.from(SO),NI:Array.from(NI),DE:Array.from(DE),AG:Array.from(AG),GR,LU,x0:X(180),z0:Z(105),tubos:[519,560.4,601,641.6,682.4].map(i=>[X(i),Z(114.5)])}');fs.writeFileSync('vals.json',JSON.stringify(v));
let src=fs.readFileSync(R+'louvre/marly.js','utf8');
let m=corre('louvre/marly.js',`const L=[];const lug0=lug;const CC=[];const cap2=(A,B,ra,rb=ra)=>{const k=M[4];CC.push([M.slice(),lug(A),lug(B),ra*k,rb*k,TP])};
${''}return {src:1}`);
// las capsulas: se cambia "const cap =" por un registro
let s=src.slice(src.indexOf('{\nconst sec')+1,src.indexOf('const start = () => {')).replace('const cap = (A, B, ra, rb = ra) => {','const CC=[];const cap = (A, B, ra, rb = ra) => { CC.push([M.slice(0,3),lug(A),lug(B),ra*M[4],rb*M[4],TP]);return;');
let l=new Function(stub+s+';construir();return {PED,CC}')();fs.writeFileSync('marly.json',JSON.stringify(l));
console.log(c.TT.length,c.TV.length,c.esc.length,v.GW*v.GH,v.K,v.x0,v.z0,l.CC.length,new Set(l.CC.filter(c=>!c[5]).map(c=>c[0].join())).size);
