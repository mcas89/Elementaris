// ===== Terreno: heightmap 401x401, noise, at() =====
// Arquivo: js/02-terrain.js
"use strict";

// ===== TERRENO: grade de alturas 401x401 (5 m) =====
const N=401,H=new Float32Array(N*N),C=new Float32Array(N*N*3),E=new Float32Array(N*N);
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
function noise(x,z){const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);
return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
const fbm=(x,z)=>noise(x/230,z/230)*.65+noise(x/80,z/80)*.25+noise(x/28,z/28)*.1;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
function paint(k,col,t){C[k*3]=mix(C[k*3],col.r,t);C[k*3+1]=mix(C[k*3+1],col.g,t);C[k*3+2]=mix(C[k*3+2],col.b,t)}
const cols=R.map(r=>new THREE.Color(r.c)),grass=new THREE.Color(0x56753f),rock=new THREE.Color(0x77726a),snow=new THREE.Color(0xe8ecef),bed=new THREE.Color(0x5d665a),lava=new THREE.Color(0x3a2a27);
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*5-1000,z=j*5-1000,k=j*N+i;
let h=4+fbm(x,z)*30,m=0;
for(const[mx,mz,mh,mr]of MOUNTS){const d=Math.hypot(x-mx,z-mz)/mr;if(d<1){const a=sm(1-d)*mh*(.65+fbm(x*3,z*3)*.7);m=Math.max(m,a)}}
h+=m;
R.forEach(r=>{const d=Math.max(Math.abs(x-r.x),Math.abs(z-r.z))-r.s/2;h=mix(h,r.h+fbm(x,z)*2,sm(1-d/130))});
// Displacement: rugosidade fora das vilas e cristas nas montanhas
const free=Math.min(...R.map(r=>sm((Math.max(Math.abs(x-r.x),Math.abs(z-r.z))-r.s/2-60)/80)));
h+=free*((noise(x/16,z/16)-.5)*4+(noise(x/37,z/37)-.5)*5+(1-Math.abs(2*noise(x/48,z/48)-1))*18*sm(m/60));
h+=free*(1-Math.abs(2*noise(x/24,z/24)-1))*9*sm(m/90);
const vd=Math.hypot(x-720,z-720);if(vd<235){const rg=(noise(Math.atan2(z-720,x-720)*9,vd/45)-.5)*26*sm((vd-70)/30)*sm((235-vd)/60);h=vd<48?170:vd<72?mix(170,215,(vd-48)/24):mix(h,215,Math.pow(clamp((235-vd)/163,0,1),1.7))+rg}
E[k]=vd<95?0:free;H[k]=h;paint(k,grass,1);
R.forEach((r,n)=>paint(k,cols[n],sm(1-(Math.hypot(x-r.x,z-r.z)-(n?230:110))/(n?180:40))));
paint(k,rock,sm((m-25)/50));if(x<400||z<400)paint(k,snow,sm((h-120)/35));else paint(k,lava,sm(m/60))}
// Erosão hidráulica por gotas (poupa vilas e cratera)
{let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
const get=(x,z)=>{const i=x|0,j=z|0,u=x-i,v=z-j,k=j*N+i;return{k,u,v,h:mix(mix(H[k],H[k+1],u),mix(H[k+N],H[k+N+1],u),v),gx:mix(H[k+1]-H[k],H[k+N+1]-H[k+N],v),gz:mix(H[k+N]-H[k],H[k+N+1]-H[k+1],u)}};
const change=({k,u,v},a)=>{for(const[o,f]of[[0,(1-u)*(1-v)],[1,u*(1-v)],[N,(1-u)*v],[N+1,u*v]]){const d=a*f*E[k+o];H[k+o]+=d;if(d<0)paint(k+o,rock,Math.min(.25,-d*.3))}};
for(let n=0;n<45000;n++){let x=1+rnd()*(N-3),z=1+rnd()*(N-3),dx=0,dz=0,sp=1,water=1,sed=0;
for(let t=0;t<35;t++){const p=get(x,z);dx=dx*.3-p.gx*.7;dz=dz*.3-p.gz*.7;const l=Math.hypot(dx,dz);if(l<1e-4)break;x+=dx/=l;z+=dz/=l;if(x<1||z<1||x>N-2||z>N-2)break;
const dh=get(x,z).h-p.h,cap=Math.max(-dh,.05)*sp*water*3;
if(dh>0||sed>cap){const a=dh>0?Math.min(dh,sed):(sed-cap)*.3;sed-=a;change(p,a)}else{const a=Math.min((cap-sed)*.3,-dh,1.2);sed+=a;change(p,-a)}
sp=Math.sqrt(Math.max(0,sp*sp-dh*.3));water*=.96}}}
function at(x,z){const a=clamp((x+1000)/5,0,N-1.001),b=clamp((z+1000)/5,0,N-1.001),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;
// mesmos triângulos da malha desenhada, para os pés baterem com o chão visível
return u+v<=1?H[k]+(H[k+1]-H[k])*u+(H[k+N]-H[k])*v:H[k+N+1]+(H[k+N]-H[k+N+1])*(1-u)+(H[k+1]-H[k+N+1])*(1-v)}
const CUT_FLOORS=[];
function groundAt(x,z){let y=at(x,z);for(const fn of CUT_FLOORS){const cf=fn(x,z);if(cf!==null&&cf<y)y=cf}return y}
function samples(p,step){const o=[];for(let s=0;s<p.length-1;s++){const a=p[s],b=p[s+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step);
for(let i=0;i<=n;i++)o.push(a.map((v,c)=>mix(v,b[c],i/n)))}return o}
function stamp(x,z,rad,fn){for(let j=Math.max(0,Math.floor((z-rad+1000)/5));j<=Math.min(N-1,(z+rad+1000)/5);j++)
for(let i=Math.max(0,Math.floor((x-rad+1000)/5));i<=Math.min(N-1,(x+rad+1000)/5);i++){const d=Math.hypot(i*5-1000-x,j*5-1000-z);if(d<rad)fn(j*N+i,d)}}
// Estradas: perfil suavizado, depois aplaina e pinta
const roadW=new Float32Array(N*N),decks=[],RD=new Float32Array(N*N);
const profiles=ROADS.map(([w,p])=>{const s=samples(p,5);let y=s.map(q=>at(q[0],q[1]));
for(let t=0;t<60;t++)y=y.map((v,i)=>i&&i<y.length-1?(y[i-1]+v+y[i+1])/3:v);return{w,s,y}});
for(const{w,s,y}of profiles)s.forEach(([x,z],i)=>stamp(x,z,w/2+22,(k,d)=>{const t=sm(1-(d-w/2)/22);if(t>roadW[k]){roadW[k]=t;H[k]=mix(H[k],y[i],t)}
if(d<w/2+2){RD[k]=1;const n=R.reduce((b,r,n)=>Math.hypot(x-r.x,z-r.z)<Math.hypot(x-R[b].x,z-R[b].z)?n:b,0);paint(k,new THREE.Color(R[n].road),1)}}));
// Águas: escava o leito
const wet=new Uint8Array(N*N);
function carve(x,z,rad,l){stamp(x,z,rad+20,(k,d)=>{if(d<rad){H[k]=Math.min(H[k],l-4);wet[k]=1;paint(k,bed,1)}else if(!wet[k]){H[k]=mix(Math.max(H[k],l+1),H[k],sm((d-rad)/20))}})}
for(const[w,p]of RIVERS)for(const[x,z,l]of samples(p,5))carve(x,z,w/2,l);
for(const[x,z,r,l]of LAKES)carve(x,z,r,l);
// Córrego de lava: sempre desce a partir da cratera
let ly=120;const flow=samples([[720,775],[755,820],[725,875],[765,935],[740,990]],5).map(([x,z])=>[x,z,ly=Math.min(ly,at(x,z))]);flow.unshift(...samples([[720,720,120],[720,775,120]],5).slice(0,-1));
for(const[x,z,y]of flow)stamp(x,z,18,(k,d)=>{if(d<8){H[k]=Math.min(H[k],y-3);wet[k]=1;paint(k,lava,1)}else if(!wet[k])H[k]=mix(Math.max(H[k],y),H[k],sm((d-8)/10))});
stamp(0,0,150,(k,d)=>{H[k]=mix(H[k],9,sm((148-d)/26))});
for(const v of R.slice(1))stamp(v.x,v.z,52,(k,d)=>{H[k]=mix(H[k],v.h+1,sm((50-d)/16))});
const CAN=[[3.17,-588,-463],[1.5,-455,-356],[.78,-338,-336],[4.9,-430,-618]].map(([a,x,z])=>[[-460+Math.cos(a)*27,-460+Math.sin(a)*27],[x,z]]),AQ=[[-590,-566],[-494,-486]];
const segD=(x,z,[a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)},nearW=(x,z,m)=>[...CAN,AQ].some(l=>segD(x,z,l)<m);
const TEMPLES=[{x:568,z:568,r:40},{x:382,z:548,r:24},{x:628,z:652,r:30}],FLOWS=[];
for(let k=0;k<6;k++)for(const side of(k%2?[1,-1]:[0])){const p=[];for(let q=side<0?108:52;q<=(side<0?180:222);q+=3){const bulge=side*Math.sin(clamp((q-108)/72,0,1)*Math.PI)*15,a=k*1.047+.4+Math.sin(q/27+k*2)*.1+bulge/q;p.push([720+Math.cos(a)*q,720+Math.sin(a)*q,(side?4.2:5.5)+Math.max(0,q-150)*.04,q])}FLOWS.push({p,side})}
{const cut=new Map();for(const{p}of FLOWS)for(const[x,z,w,q]of p)stamp(x,z,w+6,(k,d)=>{const c=sm((w+6-d)/6);if(c>(cut.get(k)||[0])[0])cut.set(k,[c,q])});
for(const[k,[c,q]]of cut)H[k]=q<86?Math.min(H[k],mix(H[k],196,c)):H[k]-3.2*c}
for(const{p,side}of FLOWS)if(side>=0){const[x,z]=p[p.length-1],lv=H[Math.round((z+1000)/5)*N+Math.round((x+1000)/5)];stamp(x,z,19,(k,d)=>{H[k]=mix(H[k],lv-4,sm((18-d)/5))})}
for(const t of TEMPLES){t.y=H[Math.round((t.z+1000)/5)*N+Math.round((t.x+1000)/5)];stamp(t.x,t.z,t.r+14,(k,d)=>{H[k]=mix(H[k],t.y,sm((t.r+12-d)/12))})}
