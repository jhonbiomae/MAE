// El pulso de cada cancion, ya medido (pulso/*.bin). La cancion suena directa, sin pasar por ningun filtro: asi no se corta ni pierde golpe,
// y las luces siguen este archivo segun el segundo en que va. Se hace con herramientas/pulso.py
const PULSO=(()=>{const F=25,E=[];for(let i=1;i<=16;i++)E.push(i);for(let i=1;i<=32;i++)E.push(Math.round(16*Math.pow(32,i/32)));const B=E.length-1,D={};let u=0,r=0,s='';
return{cual(n){if(!(n in D)){D[n]=0;fetch((/\/(mae|estadio)\//.test(location.pathname)?'../':'')+'pulso/'+n+'.bin').then(a=>{if(!a.ok)throw 0;return a.arrayBuffer();}).then(a=>{D[n]=new Uint8Array(a);}).catch(()=>{delete D[n];});}},
// llena fd como lo haria un analizador; devuelve los Hz de cada casilla, o 0 si aun no esta
llena(n,t,fd){this.cual(n);const d=D[n];if(!d||!d.length)return 0;const a=performance.now();if(n===s){const e=u+(a-r)/1e3;t=Math.abs(e-t)<.2?e+(t-e)*.08:t;}s=n;u=t;r=a;
const f=Math.max(0,Math.min(d.length/B-2,t*F)),i=Math.floor(f),g=f-i,N=fd.length,k=1024/N,o=i*B;let b=0;for(let j=0;j<N;j++){const h=j*k;while(b<B-1&&h>=E[b+1])b++;fd[j]=h>=512?0:d[o+b]*(1-g)+d[o+B+b]*g;}return 23.4375*k;}};})();
