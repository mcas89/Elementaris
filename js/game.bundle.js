"use strict";

// ========== 01-config.js ==========
// ===== Configuração: regiões, estradas, rios, lagos =====
// Arquivo: js/01-config.js

// ===== CONFIG: regiões (x, z, altura da área urbana, cor do solo) =====
const R=[
{n:'Praça do Poder',x:0,z:0,h:8,s:250,c:0x8f8a6a,road:0xcbbd94},
{n:'Vila das Marés',x:-460,z:-460,h:7,s:300,c:0x3f8a62,road:0x8fa2ad},
{n:'Vila dos Ventos',x:460,z:-460,h:48,s:300,c:0x9db58c,road:0xd9d3bd},
{n:'Vila das Chamas',x:460,z:460,h:16,s:300,c:0x4a3834,road:0x2b2422},
{n:'Vila da Tempestade',x:-460,z:460,h:14,s:300,c:0x76708c,road:0x57536b}];
const MOUNTS=[[760,-760,190,330],[880,-300,110,260],[250,-850,90,260],[760,760,170,300],[-800,760,130,300],[-880,230,90,230],[-860,-860,110,300],[0,880,60,220]];
const ROADS=[ // [largura, pontos]
[16,[[0,-70],[-60,-230],[-290,-300],[-460,-460]]],[16,[[70,0],[220,-90],[300,-320],[460,-460]]],
[16,[[0,70],[60,250],[320,300],[460,460]]],[16,[[-70,0],[-240,80],[-300,320],[-460,460]]],
[7,[[-460,-460],[-100,-640],[180,-580],[460,-460]]],[7,[[460,-460],[640,-200],[560,150],[460,460]]],
[7,[[460,460],[130,640],[-180,570],[-460,460]]],[7,[[-460,460],[-650,180],[-580,-160],[-460,-460]]]];
const RIVERS=[ // [largura, pontos x,z,nível da água]
[26,[[-900,-820,42],[-760,-690,40]]],
[30,[[-745,-675,4],[-610,-540,4],[-560,-380,3],[-330,-330,3],[-170,-420,2],[0,-520,2],[60,-760,1],[40,-1000,1]]],
[12,[[-560,-380,4],[-600,-290,4]]],[12,[[-610,-540,5],[-430,-620,5],[-330,-330,3]]]];
const LAKES=[[-640,-260,75,4],[220,200,55,5],[-200,720,70,8]];
const V=(x,z,y)=>new THREE.Vector3(x,y,z);

// ========== 02-terrain.js ==========
// ===== Terreno: heightmap 401x401, noise, at() =====
// Arquivo: js/02-terrain.js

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

// ========== 03-scene-chunks.js ==========
// ===== Cena Three.js, céu, chunks LOD =====
// Arquivo: js/03-scene-chunks.js

// ===== REFERENCIAIS E CAVERNAS (escavação) =====
function Fr(x,z,a,y){return{x,z,a,y,c:Math.cos(a),s:Math.sin(a),walls:[],floors:[]}}
const loc=(F,x,z)=>[(x-F.x)*F.c-(z-F.z)*F.s,(x-F.x)*F.s+(z-F.z)*F.c],toW=(F,x,z)=>[F.x+x*F.c+z*F.s,F.z-x*F.s+z*F.c];
const CAVES=[[-752,-682,Math.PI/4,34],[-790,-640,Math.PI,14],[640,650,-2.36,14],[-710,650,2.36,14],[780,-560,-1.57,14]].map(([x,z,a,T],i)=>Object.assign(Fr(x,z,a,i?at(x,z):4.2),{T}));
stamp(-640,-260,96,(k,d)=>{const sand={r:.83,g:.76,b:.57};d*=.94+noise((k%N)/6,(k/N|0)/6)*.12;if(d<75){H[k]=4-1.2-9*sm((73-d)/45);wet[k]=1;paint(k,sand,sm((d-40)/25))}else if(d<92&&!wet[k]){H[k]=mix(4.5,H[k],sm((d-80)/12));paint(k,sand,sm((90-d)/8))}});
for(const F of CAVES)stamp(F.x,F.z,120,k=>{const[x,z]=loc(F,k%N*5-1000,(k/N|0)*5-1000);if(Math.abs(x)<68&&z<3&&z>-96)wet[k]=1;if(Math.abs(x)<34&&z<3&&z>-59){H[k]=F.y-.4;wet[k]=1;paint(k,rock,1)}});
// Cabeceiras das pontes da Vila das Marés: aterro em rampa que encosta no tabuleiro e refaz o caminho
{const cell=(x,z)=>Math.round((z+1000)/5)*N+Math.round((x+1000)/5),road=new THREE.Color(R[1].road),L=14;
for(const{w,s,y}of profiles){const W=s.map(([x,z])=>wet[cell(x,z)]&&Math.hypot(x+460,z+460)<330),todo=[];
s.forEach(([x,z],i)=>{if(wet[cell(x,z)])return;let p=0,q=0;for(let d=1;d<=L;d++){if(!p&&W[i-d])p=d;if(!q&&W[i+d])q=d}if(!p&&!q)return;
const h=p&&q?mix(y[i-p]+1,y[i+q]+1,p/(p+q)):mix(y[p?i-p:i+q]+1,at(x,z),sm(((p||q)-1)/L));todo.push([x,z,h-.1])});
for(const[x,z,h]of todo)stamp(x,z,w/2+14,(k,d)=>{if(wet[k]&&d>7)return;H[k]=mix(H[k],h,sm(1-(d-w/2-2)/12));if(d<w/2+2){RD[k]=1;paint(k,road,1)}})}}
// ===== CENA =====
const isMob=typeof navigator!=='undefined'&&((typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)||/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent||''));
const ren=new THREE.WebGLRenderer({antialias:!isMob,powerPreference:'high-performance'});document.body.prepend(ren.domElement);
const hemi=new THREE.HemisphereLight(0xdcecff,0x4a4232,.75*Math.PI),scene=new THREE.Scene();scene.background=new THREE.Color(0x8fb4c9);
const cam=new THREE.PerspectiveCamera(55,1,1,14000),fog=new THREE.Fog(0x8fb4c9,200,900);
scene.add(hemi);const sun=new THREE.DirectionalLight(0xffe2b5,.8*Math.PI);sun.position.set(-1,1.3,.5);scene.add(sun);
// Texturas procedurais (0 solo/rocha, 1 alvenaria, 2 madeira, 3 água)
const CUT2={value:null},CUT={value:null},lid={value:0},SUN={value:new THREE.Vector3(-1,1.3,.5).normalize()},HZ={value:new THREE.Color()},ZE={value:new THREE.Color()},CL={value:new THREE.Color()};
function tex(m,k){m.userData.k=k;m.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.uniforms.uL=lid;s.uniforms.uSun=SUN;s.uniforms.uCut=CUT;s.uniforms.uCut2=CUT2;
s.vertexShader='attribute float aRd;varying float vRd;varying vec3 vN;varying vec3 vWp;varying float vUp;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
#endif
vWp=(modelMatrix*wp).xyz;vN=normalize(mat3(modelMatrix)*wn);vUp=vN.y;vRd=aRd;`);
s.fragmentShader=`uniform sampler2D uCut,uCut2;uniform vec3 uSun;varying float vRd;uniform float uL;varying vec3 vN;uniform float uK;varying vec3 vWp;varying float vUp;
float hs(vec3 p){p=fract(p*.3183+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float nr=1.-smoothstep(60.,350.,length(vWp-cameraPosition));
float t=.76+.28*ns(vWp*.045)+.2*ns(vWp*.3);
if(nr>.01)t+=(ns(vWp*2.2)-.5)*.35*nr;
if(uK<.5){float rk=1.-smoothstep(.6,.85,abs(vUp));t*=1.-rk*.28*step(.5,fract(vWp.y*.22+ns(vWp*.08)*2.));}
else if(uK<1.5){if(nr>.01){vec2 b=vec2((vWp.x*.8+vWp.z*.6)*.9,vWp.y*1.7);b.x+=.5*mod(floor(b.y),2.);t*=1.-max(step(.92,fract(b.x)),step(.86,fract(b.y)))*.35*nr;}}
else if(uK<2.5){if(nr>.01)t*=1.-step(.9,fract((vWp.x+vWp.z)*2.))*.3*nr;t*=.9+.2*ns(vWp*vec3(.6,7.,.6));}
diffuseColor.rgb*=t;
if(uK<-.5){vec2 c2=(vWp.xz+660.)/400.;if(c2.x>0.&&c2.x<1.&&c2.y>0.&&c2.y<1.&&texture2D(uCut2,c2).r>.5)discard;vec2 cu=(vWp.xz-300.)/700.;if(cu.x>0.&&cu.x<1.&&cu.y>0.&&cu.y<1.&&texture2D(uCut,cu).r>.5)discard;vec3 c0=diffuseColor.rgb;
float rk=smoothstep(.12,.34,1.-abs(normalize(vN).y))*(1.-vRd);
float st=ns(vec3(vWp.x*.02,vWp.y*.45+ns(vWp*.06)*3.,vWp.z*.02));
c0=mix(c0,mix(vec3(.23,.21,.19),vec3(.52,.47,.4),st),rk*.85);
float g1=ns(vWp*.11),g2=ns(vWp*.027+7.);
c0*=mix(vec3(1.),mix(vec3(.82,1.05,.75),vec3(1.22,1.08,.72),g2),(1.-rk)*(1.-vRd));
c0=mix(c0,vec3(.3,.22,.13),smoothstep(.62,.8,g1)*.5*(1.-rk));
vec2 p=vWp.xz*1.1;p.x+=.5*mod(floor(p.y),2.);vec2 f=abs(fract(p)-.5);
float joint=smoothstep(.36,.48,max(f.x,f.y))*nr;
c0=mix(c0,c0*(.8+.45*hs(vec3(floor(p),1.)))*(1.-.45*joint),smoothstep(.4,.8,vRd));
diffuseColor.rgb=c0;}
// mapa de normais procedural (calculado só perto da câmera onde nr > 0)
vec3 n0=normalize(vN),n2=n0,sd=uSun;
if(nr>.01){vec3 q=vWp*(uK<.5?.9:uK<1.5?1.7:uK<2.5?3.:2.);float a0=ns(q);vec3 gr=vec3(ns(q+vec3(.15,0,0)),ns(q+vec3(0,.15,0)),ns(q+vec3(0,0,.15)))-a0;
n2=normalize(n0-(gr-n0*dot(gr,n0))*4.);
diffuseColor.rgb*=clamp(1.+(dot(n2,sd)-dot(n0,sd))*1.1*nr,.55,1.45);}`).replace('#include <fog_fragment>',`float ro=clamp((uK<.5?.93:uK<1.5?.8:uK<2.5?.55:.07)*(nr>.01?.85+.3*ns(vWp*.6):1.),.04,1.),gl=1.-ro;
vec3 V=normalize(cameraPosition-vWp),L=uSun;
gl_FragColor.rgb+=vec3(1.,.87,.65)*pow(max(dot(n2,normalize(L+V)),0.),mix(180.,6.,ro))*gl*gl*1.6+vec3(.4,.55,.75)*pow(1.-max(dot(n2,V),0.),5.)*gl*.6;
// sombreamento de relevo no terreno e nas montanhas (plano fica igual)
if(uK<-.5){float sh=max(dot(normalize(vN*vec3(1.,.4,1.)),normalize(vec3(-.6,.55,-.55))),0.);gl_FragColor.rgb*=clamp(1.+(sh-.56)*.95,.45,1.4);}
#ifdef USE_FOG
if(uK<-.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,exp(-max(vWp.y-3.,0.)/13.)*smoothstep(90.,600.,length(vWp-cameraPosition))*.4);
#endif
#include <fog_fragment>`)};return m}
const PAL=[0,[0xb9c8cf,0x9fc0c4,0xd5dde0,0x8aa6c0],[0xeee8d8,0xf3dfc0,0xdde8e0,0xe8d5d0],[0x39302d,0x4a3030,0x56413a,0x2f2b30],[0x3a3d4a,0x4a4f5e,0x333644,0x555b6b]],ROOF=[0,[0x2e5f8a,0x1f7a7a,0x41507a],[0x8aa9b8,0xb5654a,0x6f93a8],[0x8a3a22,0x55201a,0xa8541f],[0x7d86a0,0x3d4668,0x5b4690]];
const kind=c=>PAL.flat().includes(c)&&c?1:[0x7a5a3c,0x8a6a45,0x5a3820,0x6b4a2c,0x5b4330,0x8a5a2a].includes(c)?2:c==0x2f87ad?3:0;
const mats={};const mat=(c,o={})=>mats[c]||(mats[c]=tex(new THREE.MeshLambertMaterial(Object.assign({color:c},o)),kind(c)));
function add(g,c,x,y,z,o){const m=new THREE.Mesh(g,mat(c,o));m.position.set(x,y,z);scene.add(m);return m}
// ===== CHUNKS 200 m com 3 níveis de detalhe (borda rebaixada esconde frestas) =====
const tmat=tex(new THREE.MeshLambertMaterial({vertexColors:true}),-1),chunks=[];
function tile(x0,z0,s){const g=new THREE.PlaneGeometry(1,1,s+2,s+2),p=g.attributes.position,col=[],rd=[];
for(let v=0;v<p.count;v++){const i=v%(s+3),j=v/(s+3)|0,x=x0+clamp(i-1,0,s)*200/s,z=z0+clamp(j-1,0,s)*200/s,skirt=!i||!j||i==s+2||j==s+2;
p.setXYZ(v,x,at(x,z)-(skirt?12:0),z);const k=Math.round((z+1000)/5)*N+Math.round((x+1000)/5);col.push(C[k*3],C[k*3+1],C[k*3+2]);rd.push(RD[k])}
g.setAttribute('aRd',new THREE.Float32BufferAttribute(rd,1));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));// normais tiradas da grade de alturas: iguais dos dois lados da emenda e na borda rebaixada
const nor=g.attributes.normal,nv=new THREE.Vector3();for(let v=0;v<p.count;v++){const x=p.getX(v),z=p.getZ(v);nv.set(at(x-5,z)-at(x+5,z),10,at(x,z-5)-at(x,z+5)).normalize();nor.setXYZ(v,nv.x,nv.y,nv.z)}
g.computeBoundingSphere();const m=new THREE.Mesh(g,tmat);scene.add(m);return m}
// Árvores procedurais: 4 espécies, 2 níveis de detalhe, vento no shader
const d=new THREE.Object3D(),breeze={uW:{value:0},uD:{value:new THREE.Vector3(1,0,.5)}};
const treeMat=new THREE.MeshLambertMaterial({vertexColors:true});
treeMat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,breeze);sh.vertexShader='attribute float aS;uniform float uW;uniform vec3 uD;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
objectNormal.x+=aS*sin(uW*2.6+position.x*1.9+position.z)*.3*uD.z;objectNormal.z+=aS*cos(uW*2.1+position.y*1.7)*.3*uD.z;`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.07+instanceMatrix[3].z*.05;
float sw=aS*uD.z*(.45+.35*sin(uW*1.7+ph)+.12*sin(uW*4.3+ph*3.+position.y));
transformed.x+=uD.x*sw;transformed.z+=uD.y*sw;transformed.y+=aS*sin(uW*3.+ph+position.x)*.08*uD.z;
#endif`)};
function treeGeo(sp,far){const P=[],Nn=[],Co=[],S=[],UV=[],V3=(x,y,z)=>new THREE.Vector3(x,y,z),c=new THREE.Color();
const push=(g,col,sway,leaf)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);P.push(x,y,z);Nn.push(n.getX(i),n.getY(i),n.getZ(i));c.set(col).multiplyScalar(leaf?.75+hash(x*3+y,z*3)*.5:.85+hash(x+z,y)*.3);Co.push(c.r,c.g,c.b);S.push(sway*Math.min(1,y/12));if(leaf)UV.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));else UV.push(.04,.04)}};
const limb=(a,b,r0,r1)=>{const v=b.clone().sub(a),g=new THREE.CylinderGeometry(r1,r0,v.length(),far?4:7,1,true);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),v.normalize())));const m=a.clone().add(b).multiplyScalar(.5);g.translate(m.x,m.y,m.z);push(g,0x5b4330,0)};
if(sp>3){const grow=(a,dir,len,w,n)=>{const b=a.clone().addScaledVector(dir,len);limb(a,b,w,w*.6);if(n)for(let k=0;k<(n>2?3:2);k++){const t=hash(n*7+k,sp)*6.283;grow(b,V3(dir.x+Math.cos(t)*.9,dir.y*.55+hash(k,n)*.5,dir.z+Math.sin(t)*.9).normalize(),len*.72,w*.55,n-1)}};
grow(V3(0,-.4,0),V3(sp==4?.18:-.25,1,.1).normalize(),sp==4?4.5:3,sp==4?.75:.55,far?2:3);for(let i=0;i<4;i++){const t=i*1.6;limb(V3(0,.8,0),V3(Math.cos(t)*1.8,-.2,Math.sin(t)*1.8),.3,.06)}
for(let i=0;i<Co.length;i++)Co[i]*=.45;return finish()}
const [h,w,lc,blobs]=[[7,1,0x3f7a35,7],[13,.7,0x2c5c38,6],[8,.8,0x5d8a38,6],[6,1.9,0x35642f,8]][sp];
limb(V3(0,-.5,0),V3(.3,h*.55,.1),w,w*.65);limb(V3(.3,h*.55,.1),V3(-.1,h,-.2),w*.65,w*.3);
if(!far)for(let i=0;i<5;i++){const a=i*1.26;limb(V3(Math.cos(a)*w*.5,1.1,Math.sin(a)*w*.5),V3(Math.cos(a)*w*2.3,-.2,Math.sin(a)*w*2.3),w*.35,.08)}
const n=far?3:blobs;for(let i=0;i<n;i++){const a=i*2.4+sp,u=i/n,q=sp==1?2.2*(1-u)+.3:(sp==2?2+hash(i,sp)*3.5:2+hash(i,sp)*1.8)*(i?1:0),y=sp==1?h*.55+u*h*.75:h+1+(hash(sp,i)-.3)*(sp==2?5:3),end=V3(Math.cos(a)*q*(sp==3?1.5:1),y,Math.sin(a)*q*(sp==3?1.5:1));
if(!far&&i)limb(V3(0,h*(.45+u*.35),0),end,w*.3,.1);
const R0=(sp==1?2.6*(1-u*.55):sp==3?3.1:2.7)*(far?1.3:1),cards=far?7:28,cp=[],cn=[],cu=[];
for(let k=0;k<cards;k++){const h1=hash(k+i*31,sp+1),t=hash(k,i+sp*7)*6.283,yy=hash(i+2,k)*2-1,rr=Math.sqrt(1-yy*yy),o=V3(Math.cos(t)*rr,yy*.75,Math.sin(t)*rr).multiplyScalar(R0*(.45+h1*.6)),half=R0*(far?.8:.48);
const A=V3(Math.cos(t*3+k),h1-.5,Math.sin(t*3+k)).normalize().multiplyScalar(half),Bv=V3(-A.z,(hash(k,i)-.3)*half*2,A.x).normalize().multiplyScalar(half);
const corner=(a,b)=>[o.clone().addScaledVector(A,a).addScaledVector(Bv,b).add(end),.57+a*.43,.57+b*.43],Q=[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)],nv=o.clone();nv.y+=R0*.4;nv.normalize();
for(const q of[0,1,2,0,2,3,0,2,1,0,3,2]){const[pt,a,b]=Q[q];cp.push(pt.x,pt.y,pt.z);cn.push(nv.x,nv.y,nv.z);cu.push(a,b)}}
const g=new THREE.BufferGeometry();for(const[k,a,m]of[['position',cp,3],['normal',cn,3],['uv',cu,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,m));push(g,lc,1,true)}
return finish();function finish(){const g=new THREE.BufferGeometry();for(const[k,a,m]of[['position',P,3],['normal',Nn,3],['color',Co,3],['aS',S,1],['uv',UV,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,m));return g}}
const leafTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,224,32,32);
for(let i=0;i<170;i++){const a=hash(i,1)*6.283,q=Math.sqrt(hash(i,2))*92,v=170+hash(i,3)*85|0;c.save();c.translate(146+Math.cos(a)*q,110+Math.sin(a)*q);c.rotate(a+hash(i,4)*2);c.fillStyle=`rgb(${v},${v},${v})`;c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(0,-9,15,0);c.quadraticCurveTo(0,9,-15,0);c.fill();c.restore()}
const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t})();
treeMat.map=leafTex;treeMat.alphaTest=.35;
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.35});
const species=[0,1,2,3,4,5].map(i=>[treeGeo(i,false),treeGeo(i,true)]);
const TREES=[];
for(let cz=-1000;cz<1000;cz+=200)for(let cx=-1000;cx<1000;cx+=200){const list=[];
for(let n=0;n<130;n++){const x=cx+hash(cx+n,cz)*200,z=cz+hash(cz-n,cx+7)*200,k=Math.round((z+1000)/5)*N+Math.round((x+1000)/5),h=at(x,z);
if(wet[k]||roadW[k]>.04||h>100||noise(x/110,z/110)<.42||(x>300&&z>300&&n%5)||R.some(r=>Math.hypot(x-r.x,z-r.z)<r.s*.6))continue;if(TEMPLES.every(t=>Math.hypot(t.x-x,t.z-z)>t.r+4))list.push([x,h,z,.6+hash(x,z)*.9])}
const trees=[];species.forEach((geos,sp)=>{const burnt=cx>=200&&cz>=200,own=list.filter(p=>Math.hypot(p[0]-720,p[2]-720)>190&&(burnt?4+(hash(p[0],p[2])*2|0):hash(p[0],p[2])*4|0)==sp);if(!own.length)return;
const ms=[]; // malhas desta espécie, para os poderes poderem derrubar uma árvore
own.forEach(([x,y,z,sc],i)=>TREES.push([x,y,z,[.8,.55,.65,1.4,.6,.45][sp]*sc,i,own.length,ms]));
geos.forEach((src,lv)=>{const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx+100,60,cz+100),200);
const m=new THREE.InstancedMesh(g,treeMat,own.length),tint=new THREE.Color(0xffffff);own.forEach(([x,y,z,sc],i)=>{d.position.set(x,y,z);d.rotation.y=hash(z,x)*6.3;d.scale.set(sc*(.85+hash(x,x)*.3),sc,sc*(.85+hash(z,z)*.3));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,tint)});
m.customDepthMaterial=leafDepth;m.userData={n:own.length,near:!lv};m.visible=!!lv;scene.add(m);trees.push(m);ms.push(m)})});
chunks.push({x:cx+100,z:cz+100,n:list.length,trees,lod:[tile(cx,cz,40),tile(cx,cz,20),tile(cx,cz,10)]})}
// Água e cachoeira
const water={transparent:true,opacity:.8,side:THREE.DoubleSide};
// Água: reflexo planar + refração
const wu={tRef:{value:null},tRfr:{value:null},uM:{value:new THREE.Matrix4()},uRes:{value:new THREE.Vector2(1,1)},uTm:{value:0},uOn:{value:0},uLv:{value:0},uF:{value:new THREE.Vector2(1e5,2e5)},uSun:SUN,uSky:HZ};
const wmat=new THREE.ShaderMaterial({uniforms:wu,transparent:true,side:THREE.DoubleSide,vertexShader:'uniform mat4 uM;varying vec3 vW;varying vec4 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:`uniform sampler2D tRef,tRfr;uniform vec2 uRes,uF;uniform float uTm,uOn,uLv;uniform vec3 uSun,uSky;varying vec3 vW;varying vec4 vR;
void main(){vec2 w=vec2(sin(vW.x*.7+uTm*2.)+sin(vW.z*1.3-uTm*1.7),cos(vW.z*.8+uTm*1.9)+sin((vW.x+vW.z)*.9+uTm))*.5;
vec3 V=normalize(cameraPosition-vW),n=normalize(vec3(w.x*.12,1.,w.y*.12)),sky=uSky,deep=vec3(.06,.3,.38)*(.25+sky.g);
float fr=clamp(.06+.94*pow(1.-max(dot(V,n),0.),4.),0.,.9),al=.82;vec3 rf=sky,bg=vec3(.18,.52,.67);
if(uOn>.5){bg=mix(texture2D(tRfr,gl_FragCoord.xy/uRes+w*.008).rgb*vec3(.65,.9,.95),deep,.3);al=1.;if(abs(vW.y-uLv)<1.5)rf=texture2D(tRef,vR.xy/vR.w+w*.012).rgb;}
vec3 c=mix(bg,rf,fr)+vec3(1.,.85,.6)*pow(max(dot(n,normalize(V+uSun)),0.),200.);
gl_FragColor=vec4(mix(c,sky,smoothstep(uF.x,uF.y,length(cameraPosition-vW))),al);}`});
mats[0x2f87ad]=wmat;
for(const[w,p]of RIVERS){const s=samples(p,10),pos=[],ix=[];s.forEach(([x,z,l],i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1,ox=-dz/n*(w/2+2),oz=dx/n*(w/2+2);
pos.push(x+ox,l-.5,z+oz,x-ox,l-.5,z-oz);if(i){const q=i*2;ix.push(q-2,q-1,q,q-1,q+1,q)}});
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,0x2f87ad,0,0,0,water)}
for(const[x,z,r,l]of LAKES)add(new THREE.CircleGeometry(r+3,32).rotateX(-Math.PI/2),0x2f87ad,x,l-.5,z,water);
{const pos=[],ix=[];flow.forEach(([x,z,y],i)=>{const a=flow[Math.max(0,i-1)],b=flow[Math.min(flow.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1,ox=-dz/n*9,oz=dx/n*9;pos.push(x+ox,y-1,z+oz,x-ox,y-1,z-oz);if(i){const q=i*2;ix.push(q-2,q-1,q,q-1,q+1,q)}});
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,0xff5a10,0,0,0,{emissive:0xc03a00,side:THREE.DoubleSide})}
// Pontes onde estrada cruza água
for(const{w,s,y}of profiles)s.forEach(([x,z],i)=>{const k=Math.round((z+1000)/5)*N+Math.round((x+1000)/5);if(wet[k]){const n=s[i+1]||s[i-1],m=add(new THREE.BoxGeometry(w,2,7),0x9a978e,x,y[i],z);m.rotation.y=Math.atan2(n[0]-x,n[1]-z);decks.push([x,z,w/2+3,y[i]+1])}});

// ========== 04-builders.js ==========
// ===== Peças, casas, itens, interação =====
// Arquivo: js/04-builders.js

// ===== MARCOS E VOLUMES PROVISÓRIOS =====
const solid=[];
const box=(w,h,dp)=>new THREE.BoxGeometry(w,h,dp),cyl=(a,b,h,n=8)=>new THREE.CylinderGeometry(a,b,h,n),cone=(r,h,n=4)=>new THREE.ConeGeometry(r,h,n),gem=r=>new THREE.OctahedronGeometry(r);
function put(g,c,x,z,dy,o){return add(g,c,x,at(x,z)+dy,z,o)}
const style=[0,[0xb9c8cf,0x2e5f8a],[0xeee8d8,0x8aa9b8],[0x39302d,0x8a3a22],[0x6d6a78,0x473a78]];
// ===== MÓDULOS: peças, interação, casas =====
const LAMPS=[],frames=[],items=[],geos={},doors=[];let got=0,toastT;
const B=(w,h,p)=>geos[[w,h,p]]||(geos[[w,h,p]]=box(w,h,p));
// caixas e barris que os poderes podem empurrar (viram objetos soltos em 12-physics-water.js)
const SOLTAVEIS=[];
function soltavel(F,m,r){m.userData.dyn=1;SOLTAVEIS.push({F,m,r});return m}
// Instanciamento das caixas estáticas de cada grupo, por material
const unit=new THREE.BoxGeometry(1,1,1),imats=new Map();
function instance(g){const by=new Map();for(const m of g.children)if(m.isMesh&&!m.userData.dyn&&!m.material.isShaderMaterial&&m.geometry.type=='BoxGeometry'){if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m)}
for(const[mt,list]of by){if(list.length<2)continue;if(!imats.has(mt))imats.set(mt,tex(mt.clone(),mt.userData.k));
const geo=unit.clone(),im=new THREE.InstancedMesh(geo,imats.get(mt),list.length),o=new THREE.Object3D();let r=0;
list.forEach((m,i)=>{const p=m.geometry.parameters;o.position.copy(m.position);o.quaternion.copy(m.quaternion);o.scale.set(p.width,p.height,p.depth);o.updateMatrix();im.setMatrixAt(i,o.matrix);r=Math.max(r,m.position.length()+Math.hypot(p.width,p.height,p.depth)/2);g.remove(m)});
geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(),r);g.add(im)}}
function group(F){const g=new THREE.Group();g.userData.casa=1;g.position.set(F.x,F.y,F.z);g.rotation.y=F.a;scene.add(g);return g}
function part(F,g,w,h,p,c,x,y,z,hard,o){const m=new THREE.Mesh(B(w,h,p),mat(c,o));m.position.set(x,y,z);g.add(m);if(hard)F.walls.push(m.wall={x,z,hw:w/2,hd:p/2,y0:F.y+y-h/2,y1:F.y+y+h/2,on:true});return m}
function item(F,x,y,z,label,act,r=3){const[a,b]=toW(F,x,z);items.push({x:a,z:b,y:F.y+y,r,label,act})}
function say(t){const e=document.getElementById('toast');e.textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>e.textContent='',4000)}
function chest(F,g,x,y,z,loot){part(F,g,2,1,1.2,0x8a5a2a,x,y+.5,z,true);const l=part(F,g,2.1,.35,1.3,0xe0b13c,x,y+1.2,z);l.userData.dyn=1;let open=false;item(F,x,y,z,()=>open?'':'Abrir baú',()=>{open=true;l.rotation.x=-1;l.position.z-=.6;say(loot)})}
// Variedade: 5 telhados x 4 entradas x 6 anexos = 120 combinações, uma por casa
function shape(g,geo,c,x,y,z){const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m}
function roofTop(g,k,w,h,hw,hd,c,rc){const t=k%5,P=Math.PI;
if(t==0){const m=shape(g,cone(w*.75,6),rc,0,h+3,0);m.rotation.y=P/4;m.scale.z=.8}
if(t==1){const s=new THREE.Shape();s.moveTo(-hd,0);s.lineTo(hd,0);s.lineTo(0,4);const tri=new THREE.ShapeGeometry(s);for(const e of[-1,1]){shape(g,B(w+1,.35,Math.hypot(hd,4)+.6),rc,0,h+2,e*hd/2).rotation.x=e*Math.atan2(4,hd);shape(g,tri,c,e*hw,h,0).rotation.y=e*P/2}}
if(t==2){shape(g,B(w+.6,.5,hd*2+.6),rc,0,h+.4,0);for(let x=-hw;x<=hw;x+=w/4)for(const e of[-1,1])shape(g,B(1,1.2,.7),c,x,h+1.2,e*hd)}
if(t==3){for(const[r,ht,y]of[[w*.8,3,h+1.5],[w*.5,4,h+5.5]]){const m=shape(g,cone(r,ht),rc,0,y,0);m.rotation.y=P/4;m.scale.z=.8}shape(g,B(w*.45,1.6,hd),c,0,h+3,0)}
if(t==4){shape(g,new THREE.SphereGeometry(1,14,7,0,P*2,0,P/2),rc,0,h,0).scale.set(hw+.3,Math.min(hd,5),hd+.3);shape(g,gem(.7),0xe0b13c,0,h+Math.min(hd,5)+.6,0)}}
function deco(F,m,k,w,h,hw,hd,c,rc){const e=(k/5|0)%4,x=(k/20|0)%6,wood=0x5a3820,side=k%2?1:-1;
const p=(a,b,d,col,px,py,pz,hard,o)=>part(F,m,a,b,d,col,px,py,pz,hard,o);
for(const s of[-1,1]){const cx=s*(1.2+(hw-1.2)/2);p(hw-1.2,.8,.3,0x77726a,cx,.4,hd+.3);p(.3,.8,hd*2,0x77726a,s*(hw+.3),.4,0);
p(1.8,.2,.5,wood,cx,1.6,hd+.35);p(1.8,.2,.5,wood,cx,3.2,hd+.35);p(.12,1.4,.7,wood,cx,2.4,hd);for(const q of[-1,1])p(.45,1.5,.2,rc,cx+q*1.05,2.4,hd+.4);
if(h>=10){p(1.3,1.3,.6,0xffe9a8,cx,h-2.6,hd,false,{emissive:0x665522});p(1.7,.2,.8,wood,cx,h-3.4,hd)}}
p(.4,.55,.4,0xfff0b0,1.8,3,hd+.45,false,{emissive:0xccaa55});
if(e==1){p(4,.25,2.4,rc,0,3.8,hd+1.2);for(const s of[-1,1])p(.25,3.8,.25,wood,s*1.8,1.9,hd+2.2,true)}
if(e==2){p(w,.25,2.6,rc,0,3.9,hd+1.3);for(const s of[-1,-.45,.45,1])p(.3,3.9,.3,wood,s*(hw-.3),1.95,hd+2.4,true)}
if(e==3){for(const s of[-1,1])p(.6,4,.6,0x77726a,s*1.6,2,hd+.4);p(3.8,.6,.8,0x77726a,0,4.2,hd+.4);p(3.4,.15,1.4,0x77726a,0,.05,hd+1)}
if(x==0){p(1.4,5,1.4,0x77726a,side*hw*.55,h+3,-hd*.4);p(1.8,.4,1.8,wood,side*hw*.55,h+5.6,-hd*.4)}
if(x==1){shape(m,new THREE.CylinderGeometry(1.8,2,h+3,8),c,side*hw,(h+3)/2,-hd);shape(m,cone(2.6,4,8),rc,side*hw,h+5,-hd);F.walls.push({x:side*hw,z:-hd,hw:1.5,hd:1.5,y0:F.y,y1:F.y+h,on:true})}
if(x==2){const by=Math.max(4.6,h*.6);p(4.5,.25,1.6,wood,0,by,hd+.8);p(4.5,.15,.15,wood,0,by+1.1,hd+1.55);for(let q=-2;q<=2;q++)p(.12,1.1,.12,wood,q*1.1,by+.55,hd+1.55)}
if(x==3){for(const q of[-1,-.5,.5,1])p(.3,h,.2,wood,q*(hw-.15),h/2,hd+.3);p(w,.3,.2,wood,0,h-.2,hd+.3);p(w,.3,.2,wood,0,4,hd+.3)}
if(x==4){p(2.6,3,hd,c,side*(hw+1.5),1.5,-hd/4,true);p(3.2,.3,hd+.6,rc,side*(hw+1.6),3.2,-hd/4).rotation.z=-side*.25}
if(x==5)for(const s of[-1,1]){const cx=s*(1.2+(hw-1.2)/2);p(2,.4,.6,wood,cx,1.35,hd+.55);for(let q=-1;q<=1;q++)p(.35,.35,.35,[0xe0506a,0xf0c040,0x9a70e0][(k+q+3)%3],cx+q*.6,1.75,hd+.6)}
p(4,.06,3,rc,0,.04,0);if(h<10){p(.4,.15,hd,wood,-hw+.55,2.2+k%3*.3,0);for(let q=0;q<1+k%3;q++)p(.35,.6,.35,ROOF[1+k%4][q%3],-hw+.55,2.6+k%3*.3,q*.8-1)}}
function house(x,z,w,h,a,c,roof,i){const hw=w/2,hd=w*.4,F=Fr(x,z,a,0);F.y=Math.max(...[[-hw,-hd],[hw,-hd],[-hw,hd],[hw,hd],[0,0]].map(p=>at(...toW(F,...p))))+.25;
const g=group(F),s=hw-1.2,up=h>=10,glow={emissive:0x665522};F.in=(x,z)=>Math.abs(x)<hw&&Math.abs(z)<hd;
part(F,g,w,.6,hd*2,0x7a5a3c,0,-.3,0);part(F,g,w,.3,hd*2,c,0,h,0);part(F,g,w,h,.5,c,0,h/2,-hd,true);
for(const k of[-1,1]){part(F,g,.5,h,hd*2,c,k*hw,h/2,0,true);part(F,g,s,h,.5,c,k*(1.2+s/2),h/2,hd,true);part(F,g,1.4,1.4,.6,0xffe9a8,k*(1.2+s/2),2.4,hd,false,glow);part(F,g,.6,1.4,1.4,0xffe9a8,k*hw,2.4,0,false,glow)}
part(F,g,2.4,h-3.4,.5,c,0,(h+3.4)/2,hd,true);
const hinge=new THREE.Group();hinge.position.set(-1.2,0,hd);g.add(hinge);part(F,hinge,2.4,3.4,.2,0x5a3820,1.2,1.7,0);
for(const e of[-.2,.2])part(F,hinge,.18,.18,.2,0xe0b13c,2.05,1.6,e);
const door={x:0,z:hd,hw:1.2,hd:.15,y0:F.y,y1:F.y+3.4,on:true};F.walls.push(door);doors.push({hinge,door});
item(F,0,0,hd,()=>door.on?'Abrir porta':'Fechar porta',()=>door.on=!door.on);
F.hw=hw;F.hd=hd;F.h=h;const k=frames.length,[px,pz]=toW(F,1.8,hd+1);LAMPS.push([px,F.y+3,pz]);roofTop(g,k,w,h,hw,hd,c,roof);F.deco=m=>{deco(F,m,k,w,h,hw,hd,c,roof);instance(m)};
F.floors.push((x,z)=>F.in(x,z)?0:null);
if(up)F.floors.push((x,z)=>{if(!F.in(x,z))return null;if(x<-hw+2.5&&z>-hd+2)return z<hd-3?5.5*(hd-3-z)/(2*hd-5):null;return 5.5});
F.build=()=>{const m=F.int=group(F);part(F,m,2.4,.2,1.4,0x8a6a45,hw-2.5,1.1,0,true);part(F,m,.3,1,.3,0x5a3820,hw-2.5,.5,0);
part(F,m,2,.8,3.2,0xa8433a,hw-1.4,.4,-hd+2,true);part(F,m,1.8,3,.8,0x6b4a2c,0,1.5,-hd+.7,true);part(F,m,.8,.3,.8,0xfff0b0,0,up?5:h-.4,0,false,{emissive:0xccaa55});
if(up){part(F,m,w-2.5,.3,hd*2,0x8a6a45,1.25,5.35,0);part(F,m,2.5,.3,2,0x8a6a45,-hw+1.25,5.35,-hd+1);const run=(2*hd-5)/9;for(let n=1;n<=9;n++){const sz=hd-3-(n-.5)*run,top=n*5.5/9;part(F,m,2.2,top,run+.02,n%2?0x8a6a45:0x6b4a2c,-hw+1.35,top/2,sz);part(F,m,.12,1,.12,0x5a3820,-hw+2.4,top+.5,sz);part(F,m,.16,.12,run+.1,0x5a3820,-hw+2.4,top+1,sz)}part(F,m,2,.8,3.2,0x3a6a9a,hw-1.4,5.9,-hd+2,true)}
if(i%4==0)chest(F,m,-1.8,up?5.5:0,-hd+1.2,'Baú da casa: você encontrou moedas antigas.');instance(m)};
instance(g);frames.push(F)}
const idx=(x,z)=>Math.round((z+1000)/5)*N+Math.round((x+1000)/5);
const dry=(x,z,r)=>{for(let a=-r;a<=r;a+=4)for(let b=-r;b<=r;b+=4)if(wet[idx(x+a,z+b)])return false;return true};
const corr=(x,z,w)=>Math.abs(x-460)<w*.75+10&&z>-530-w&&z<-460+w;
R.forEach((r,n)=>{if(!n)return;const ok=[],moved=[];for(let i=0;i<26;i++){const a=i*2.4,q=38+i*4.3,x=r.x+Math.cos(a)*q,z=r.z+Math.sin(a)*q,w=10+hash(i,n)*9,h=7+hash(n,i)*9;
if(roadW[idx(x,z)]>.5)continue;(dry(x,z,w*.7+5)&&!corr(x,z,w)?ok:moved).push([x,z,w,h,i])}
for(const[,,w,h,i]of moved)for(let t=1;t<700;t++){const x=r.x+Math.cos(t*.7)*(30+t*.3),z=r.z+Math.sin(t*.7)*(30+t*.3);if(roadW[idx(x,z)]<=.3&&dry(x,z,w*.7+5)&&!corr(x,z,w)&&TEMPLES.every(t=>Math.hypot(t.x-x,t.z-z)>t.r+w*.6)&&!nearW(x,z,w*.6+3)&&ok.every(p=>Math.hypot(p[0]-x,p[1]-z)>(p[2]+w)*.75+2)){ok.push([x,z,w,h,i]);break}}
for(const[x,z,w,h,i]of ok)if(!nearW(x,z,w*.6+3)&&TEMPLES.every(t=>Math.hypot(t.x-x,t.z-z)>t.r+w*.6))house(x,z,w,h,Math.atan2(r.x-x,r.z-z),PAL[n][(i*7+n)%4],ROOF[n][i%3],i)});

// ========== 05-caves.js ==========
// ===== Cavernas =====
// Arquivo: js/05-caves.js

// ===== MÓDULO: cavernas (C baú, * cristal, L alavanca, D porta secreta, ~ lago) =====
const MAP=['#########','#C.*#*L.#','#...#...#','##D##.###','#*......#','#.##.##~#','#..#..~~#','####.####'];
CAVES.forEach((F,n)=>{const g=group(F),T=F.T;let secret;F.cave=true;F.in=(x,z)=>Math.abs(x)<31.5&&z<-1&&z>-56;F.floors.push((x,z)=>Math.abs(x)<31.5&&z<=0&&z>-56?0:null);
MAP.forEach((row,j)=>[...row].forEach((t,i)=>{const x=(i-4)*7,z=-(7-j)*7-3.5;if(t=='#'){part(F,g,7,T,7,(i+j)%2?0x55504a:0x49453f,x,T/2,z,true);return}
part(F,g,7,.4,7,0x2e2b28,x,-.2,z);part(F,g,7,T-10,7,0x3c3935,x,(T+10)/2,z);
if(n==0&&(i+j)%2)part(F,g,1.6,.5,1.6,0x3f8a52,x+2.5,.2,z-2.5);
if(t=='~')part(F,g,7,.1,7,0x2f87ad,x,.05,z,false,{emissive:0x0a3040});
if(t=='*'){const m=new THREE.Mesh(gem(1.1),mat(0x55b8ff,{emissive:0x1a60c0}));m.position.set(x,1.4,z);m.scale.y=1.8;g.add(m);item(F,x,0,z,()=>m.visible?'Coletar cristal':'',()=>{m.visible=false;say('Cristais coletados: '+ ++got)})}
if(t=='C')chest(F,g,x,0,z,n?'Você encontrou minérios raros.':'Artefato antigo: a Pérola das Marés!');
if(t=='D'){secret=part(F,g,7,10,1.5,0x514c45,x,5,z,true);secret.userData.dyn=1}
if(t=='L'){const l=part(F,g,.3,2,.3,0xe0b13c,x,1,z);l.rotation.z=.6;l.userData.dyn=1;item(F,x,0,z,()=>secret.visible?'Puxar alavanca':'',()=>{l.rotation.z=-.6;secret.visible=false;secret.wall.on=false;say('Uma passagem de pedra se abriu.')})}}));instance(g);frames.push(F)});
const wt={value:0},uOpen={value:0};
function fall(w,h,open){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,24,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{wt,uOpen:open?uOpen:{value:0},S:{value:new THREE.Vector2(w,h)}},
vertexShader:'uniform float wt;uniform vec2 S;varying vec2 v;void main(){v=uv;vec3 p=position;float f=1.-uv.y;p.x*=1.+f*f*.35+sin(uv.y*13.+uv.x*4.)*.05;p.z+=f*f*2.6+sin(uv.x*17.)*.5*f+sin(p.x*1.7+wt*3.)*.25+sin(p.y*.9+wt*9.+p.x)*.18;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:`uniform float wt,uOpen;uniform vec2 S;varying vec2 v;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){vec2 p=v*S;float fl=pow(1.-v.y,.5)*S.y*.5;
float a=ns(vec2(p.x*1.6,p.y*.22+wt*3.2+fl*.1)),b=ns(vec2(p.x*4.+9.,p.y*.5+wt*6.)),foam=smoothstep(.55,.9,a*.6+b*.5)+smoothstep(.25,0.,v.y)*b+smoothstep(.95,1.,v.y);
vec3 c=mix(vec3(.16,.45,.58),vec3(.95,.99,1.),clamp(foam,0.,1.));
float al=(.45+.3*a+.4*foam)*smoothstep(0.,.08+.1*ns(vec2(p.y*.4+wt*4.,1.)),min(v.x,1.-v.x));
float st=ns(vec2(p.x*.9,p.y*.06+wt*.5))*.65+ns(vec2(p.x*2.7+5.,p.y*.14+wt*1.7))*.35;al*=mix(smoothstep(.28,.52,st),1.,smoothstep(.85,1.,v.y)*.8);c*=.82+.36*st;
al*=1.-uOpen*(1.-smoothstep(.8,1.15,length(vec2((v.x-.5)*S.x/4.5,p.y/10.))));
gl_FragColor=vec4(c,clamp(al,0.,.95));}`}));return m}
// Cachoeira secreta: cortina atravessável, patamar e rampa
const W=CAVES[0],wg=group(W),curtain={transparent:true,opacity:.6,side:THREE.DoubleSide},drops=[];
for(const[z,k]of[[1.8,1],[2.5,.8]]){const m=fall(20*k,37,true);m.position.set(0,17,z);wg.add(m)}part(W,wg,24,.2,17,0x2f87ad,0,35.3,-6.5);
{const rock=new THREE.MeshPhongMaterial({color:0x3f423c,specular:0x8899aa,shininess:60,flatShading:true}),im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),rock,70),o=new THREE.Object3D();
for(let i=0;i<70;i++){const e=i%2?1:-1,low=i<30,x=e*(low?10.5+hash(i,1)*9:10+hash(i,2)*4),y=low?hash(i,3)*2-2:hash(i,4)*36,z=low?2+hash(i,5)*18:.5+hash(i,6)*2,v=1+hash(i,7)*2.2;o.position.set(x,y,z);o.rotation.set(i,i*2,i*3);o.scale.set(v,v*.75,v);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;wg.add(im);
const[px,pz]=toW(W,0,19);add(new THREE.CircleGeometry(17,32).rotateX(-Math.PI/2),0x2f87ad,px,3.45,pz)}
part(W,wg,18,1,6,0x6a665e,0,-.5,3);part(W,wg,18,1,12.8,0x6a665e,0,-2.75,12).rotation.x=.359;
W.floors.push((x,z)=>Math.abs(x)<9&&z>0&&z<18?(z<6?0:-(z-6)*.375):null);
const pass=(z,msg)=>{const[x,q]=toW(W,0,z);hero.set(x,W.y,q);yaw=W.a+(z<0?0:Math.PI);say(msg)};
item(W,0,0,8,()=>loc(W,hero.x,hero.z)[1]>0?'Entrar na passagem':'',()=>pass(-10,'Você atravessou a cachoeira.'),14);
item(W,0,0,-8,()=>loc(W,hero.x,hero.z)[1]<=0?'Sair da passagem':'',()=>pass(9,'De volta à cachoeira.'),7);
// Montanhas que envolvem as cavernas: topo irregular + paredão com a boca
const mmat=tex(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),-1);
CAVES.forEach((F,n)=>{const M=(x,z)=>{const[a,b]=toW(F,x,z),d=Math.hypot(Math.max(0,Math.abs(x)-32),Math.max(0,-57-z));let h=mix(F.y+F.T+3+fbm(a*5,b*5)*9+noise(a/11,b/11)*7,at(a,b)-1.5,sm(d/36));if(!n)h=Math.min(h,mix(F.y+F.T+.5,h,sm((Math.abs(x)-12)/10)));return h};
F.mound=(x,z)=>z>0||z<-96||Math.abs(x)>68?null:M(x,z);
const pos=[],col=[],c=new THREE.Color();
const v=(x,y,z)=>{const[a,b]=toW(F,x,z);pos.push(a,y,b);c.copy(y>F.y+F.T+7?grass:rock).multiplyScalar(.8+hash(x,y+z)*.35);col.push(c.r,c.g,c.b)};
const quad=(a,b,d,e)=>{for(const p of[a,b,d,b,e,d])v(...p)};
const xs=[];for(let x=-68;x<=-8;x+=4)xs.push(x);xs.push(-3.5,0,3.5);for(let x=8;x<=68;x+=4)xs.push(x);
for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];
for(let z=0;z>-96;z-=4){const P=(x,q)=>[x,M(x,q),q];quad(P(a,z),P(b,z),P(a,z-4),P(b,z-4))}
const open=Math.abs(a+b)<7,P=(x,t)=>{const lo=open?F.y+(x?7.5:9.5):at(...toW(F,x,1))-2,hi=Math.max(lo,M(x,0));return[x,mix(lo,hi,t),t>.99?0:.3+hash(x,t*9)*1.2]};
for(let j=0;j<5;j++)quad(P(a,j/5),P(b,j/5),P(a,(j+1)/5),P(b,(j+1)/5))}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();scene.add(new THREE.Mesh(g,mmat))});
// Céu procedural de alto alcance e nuvens por ray marching
const uT={value:0},uSt={value:14};
const NZ=`uniform float uT,uSt;uniform vec3 uSun,uHz,uZe,uCl;varying vec3 vP;
float hs(vec3 p){p=fract(p*.3183+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .57*ns(p)+.29*ns(p*2.1)+.14*ns(p*4.3);}`;
function volume(geo,body,o){const m=new THREE.Mesh(geo,new THREE.ShaderMaterial(Object.assign({uniforms:{uT,uSt,uSun:SUN,uHz:HZ,uZe:ZE,uCl:CL},vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:NZ+'void main(){vec3 d=normalize(vP-cameraPosition);'+body+'}',side:THREE.BackSide,depthWrite:false},o)));scene.add(m);return m}
const sky=volume(new THREE.SphereGeometry(9000,24,16),`
vec3 c=mix(uHz,uZe,pow(max(d.y,0.),.55));
float su=max(dot(d,uSun),0.);float nt=1.-smoothstep(.1,.45,uCl.g);c+=mix(vec3(1.,.75,.45),vec3(.5,.6,.9),nt)*(pow(su,8.)*.25+pow(su,900.)*mix(8.,3.,nt));c+=step(.9975,hs(floor(d*320.)))*nt*smoothstep(0.,.2,d.y);
if(d.y>.03&&cameraPosition.y<500.){float dt=220./d.y/uSt,a=0.,li=0.;vec3 p=cameraPosition+d*((500.-cameraPosition.y)/d.y+dt*hs(vec3(gl_FragCoord.xy,1.)));
for(int i=0;i<24;i++){if(float(i)>=uSt)break;float al=smoothstep(.52,.75,fb(p*.004+vec3(uT*.02,0,0)))*min(dt*.012,.5)*(1.-a);li+=al*mix(.65,1.1,clamp((p.y-500.)/220.,0.,1.));a+=al;p+=d*dt;}
c=mix(c,uCl*(li/max(a,.001)),a*smoothstep(.03,.2,d.y));}
gl_FragColor=vec4(c,1.);`);
sky.renderOrder=-1;sky.frustumCulled=false;
const storm=volume(new THREE.BoxGeometry(600,80,600).translate(-460,135,460),`
vec3 lo=vec3(-760,95,160),hi=vec3(-160,175,760),a1=(lo-cameraPosition)/d,a2=(hi-cameraPosition)/d,mn=min(a1,a2),mx=max(a1,a2);
float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(mx.x,min(mx.y,mx.z));if(t1<=t0)discard;
float dt=(t1-t0)/uSt,a=0.;vec3 col=vec3(0.),p=cameraPosition+d*(t0+dt*hs(vec3(gl_FragCoord.xy,2.)));
for(int i=0;i<24;i++){if(float(i)>=uSt)break;float h=clamp((p.y-95.)/80.,0.,1.);
float n=smoothstep(.45,.7,fb(p*.018+vec3(uT*.15,0,uT*.05)))*(1.-smoothstep(.65,1.,length((p.xz-vec2(-460,460))/300.)))*smoothstep(0.,.2,h)*(1.-smoothstep(.6,1.,h));
float al=(1.-exp(-n*dt*.035))*(1.-a);col+=al*mix(vec3(.16,.15,.23),vec3(.62,.6,.72),h);a+=al;p+=d*dt;}
if(a<.01)discard;gl_FragColor=vec4(col/a*(.3+.7*uCl),a*.9);`,{transparent:true});
let night=0,glows;const lamp=new THREE.PointLight(0xffd9a0,0,32);scene.add(lamp);
let ac,vol,inside=null,near=null;
function sound(){if(ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter();vol=ac.createGain();vol.gain.value=0;f.frequency.value=900;s.buffer=b;s.loop=true;s.connect(f);f.connect(vol);vol.connect(ac.destination);s.start()}
// Movimento com colisões e pisos
const _close=[];
function move(f,s,dt,spd){_close.length=0;for(let i=0;i<frames.length;i++){const F=frames[i];if(Math.hypot(F.x-hero.x,F.z-hero.z)<80)_close.push(F)}const close=_close,v=(spd!==undefined?spd:rollT>0?(inside?3.5:4.5):keys.ShiftLeft||keys.ShiftRight||correr?(inside?6:12):4)*dt,c=Math.cos(yaw),n=Math.sin(yaw),dx=(-n*f+c*s)*v*(swim?.5:1),dz=(-c*f-n*s)*v*(swim?.5:1),steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.4))||1;
let ground=null;for(let k=0;k<steps;k++){let x=clamp(hero.x+dx/steps,-998,998),z=clamp(hero.z+dz/steps,-998,998);
for(const[a,b,r]of solid){const e=Math.hypot(x-a,z-b);if(e<r&&e>0){x=a+(x-a)/e*r;z=b+(z-b)/e*r}}
for(const F of close)for(const w of F.walls){if(!w.on||hero.y+1.7<w.y0||hero.y+.6>w.y1)continue;let[a,b]=loc(F,x,z);const px=w.hw+.5-Math.abs(a-w.x),pz=w.hd+.5-Math.abs(b-w.z);if(px>0&&pz>0){if(px<pz)a+=a<w.x?-px:px;else b+=b<w.z?-pz:pz;[x,z]=toW(F,a,b)}}
const[cx,cz,topo]=colide(x,z,hero.y);x=cx;z=cz;
if(!swim&&!waterAt(x,z))[x,z]=ladeira(x,z);
let y=groundAt(x,z);if(topo!==null&&topo>y)y=topo;for(const F of close){const p=loc(F,x,z);for(const fn of F.floors){const h=fn(...p);if(h!==null&&F.y+h<=hero.y+1.6&&F.y+h>y)y=F.y+h}}
for(const[a,b,r,h]of decks)if(Math.hypot(x-a,z-b)<r&&h<=hero.y+1.6&&h>y)y=h;
let stop=false;for(const F of CAVES){const p=loc(F,x,z);if(Math.abs(p[0])<31.5&&p[1]<=0&&p[1]>-56&&hero.y<F.y+3)continue;const h=F.mound(...p);if(h===null)continue;if(h<=hero.y+1.6)y=Math.max(y,h);else{const o=F.mound(...loc(F,hero.x,hero.z));if(o===null||o<=hero.y+1.6)stop=true}}
{const p=loc(W,x,z);if(Math.abs(p[0])<9&&p[1]<5&&p[1]>-6&&Math.abs(p[0])>2.6){const q=toW(W,p[0]*.85,p[1]);x=q[0];z=q[1]}}
if(!stop||(!dx&&!dz)){hero.x=x;hero.z=z;ground=y}}
if(ground===null)ground=hero.y;
if(swim){noAr=false;vy=0;const h=waterAt(hero.x,hero.z);hero.y=h?Math.max(ground,h[2]-1.2):ground}
else if(!noAr&&ground>=hero.y-.8){hero.y=ground;vy=0}
else{noAr=true;vy-=22*dt;hero.y+=vy*dt;if(hero.y<=ground){if(vy<-7)landT=.45;hero.y=ground;vy=0;noAr=false}}}
function world(t){inside=null;sky.position.copy(cam.position);uT.value=t/1000;uSt.value=[8,14,24][q];storm.visible=false;for(const F of frames){const e=Math.hypot(F.x-hero.x,F.z-hero.z),on=walk&&e<70;if(on&&F.build&&!F.int)F.build();if(F.int)F.int.visible=on;if(F.deco){const dn=walk&&e<130;if(dn&&!F.det){F.det=group(F);F.deco(F.det)}if(F.det)F.det.visible=dn}if(walk&&e<70&&F.in(...loc(F,hero.x,hero.z))&&(!F.cave||hero.y<F.y+3))inside=F}
for(const{hinge,door}of doors)hinge.rotation.y+=((door.on?0:1.7)-hinge.rotation.y)*.15;
drops.forEach((m,i)=>m.position.y=35-((t/60+i*7.3)%36));
lamp.intensity=inside?.8:0;if(inside){lamp.color.set(inside.cave?0x66b8ff:0xffd9a0);lamp.position.set(hero.x,hero.y+3,hero.z)}
if(vol)vol.gain.value=walk?.3*clamp(1-Math.hypot(hero.x-W.x,hero.z-W.z)/70,0,1):0;
near=null;let best=9;if(walk)for(const o of items){const e=Math.hypot(o.x-hero.x,o.z-hero.z);if(e<o.r&&e<best&&Math.abs(o.y-hero.y)<3&&o.label()){near=o;best=e}}
const b=document.getElementById('act');b.hidden=!near;if(near)b.textContent=near.label()}
function use(){if(near)near.act()}

// ========== 06-plaza-villages.js ==========
// ===== Praça do Poder e aldeias base =====
// Arquivo: js/06-plaza-villages.js

// ===== PRAÇA DO PODER =====
const PY=9,ELS=[['agua',0x3fb4ff,-1,-1,0,-1],['ar',0xbff5d8,1,-1,1,0],['fogo',0xff8a2a,1,1,0,1],['raio',0xb47cff,-1,1,-1,0]];
{const cv=document.createElement('canvas');cv.width=cv.height=2048;const c=cv.getContext('2d'),k=2048/240,hex=n=>'#'+n.toString(16).padStart(6,'0');c.translate(1024,1024);c.scale(k,k);
const disc=(r,f)=>{c.beginPath();c.arc(0,0,r,0,7);c.fillStyle=f;c.fill()};disc(120,'#9d9580');
for(let q=30,n=0;q<120;q+=4.5,n++){const m=Math.round(q*1.5);for(let i=0;i<m;i++){const a=(i+n%2*.5)/m*6.283,v=150+hash(i,n)*45|0;c.beginPath();c.arc(0,0,q+4.2,a+.12/q,a+6.283/m-.12/q);c.arc(0,0,q+.25,a+6.283/m-.12/q,a+.12/q,true);c.fillStyle=`rgb(${v},${v-8},${v-28})`;c.fill()}}
for(const[,col,,,dx,dz]of ELS){c.save();c.rotate(Math.atan2(dz,dx));c.fillStyle='#d9ccaa';c.fillRect(30,-8,90,16);c.fillStyle=hex(col);for(const o of[-7,6])c.fillRect(30,o,90,1);c.restore()}
for(const[q,w,col]of[[33,2,'#c9a95c'],[52,1,'#5a5040'],[70,3,'#c9a95c'],[82,1,'#5a5040'],[117,4,'#5a5040']]){c.beginPath();c.arc(0,0,q,0,7);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
for(const[el,col,dx,dz]of ELS){c.save();c.translate(dx*43,dz*43);disc(11,'#2c2a33');c.lineWidth=1.3;c.strokeStyle=c.fillStyle=hex(col);c.beginPath();c.arc(0,0,9.5,0,7);c.stroke();c.beginPath();
if(el=='agua'){c.moveTo(0,-7);c.bezierCurveTo(9,3,4,7,0,7);c.bezierCurveTo(-4,7,-9,3,0,-7);c.fill()}
if(el=='ar'){for(const y of[-3,0,3]){c.moveTo(-6,y);c.bezierCurveTo(-2,y-4,2,y+4,6,y)}c.stroke()}
if(el=='fogo'){c.moveTo(1,-7);c.quadraticCurveTo(8,1,4,6);c.quadraticCurveTo(0,9,-4,6);c.quadraticCurveTo(-7,1,-2,-2);c.quadraticCurveTo(1,2,1,-7);c.fill()}
if(el=='raio'){c.moveTo(2,-8);c.lineTo(-4,1);c.lineTo(0,1);c.lineTo(-2,8);c.lineTo(5,-2);c.lineTo(1,-2);c.fill()}c.restore()}
const t=new THREE.CanvasTexture(cv);t.anisotropy=8;const m=new THREE.Mesh(new THREE.CircleGeometry(120,96).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:t}));m.position.y=PY+.12;scene.add(m)}
const MARB=0xeee8d8,STONE=0xb9c8cf,GOLD=0xe0b13c,DARK=0x6d6a78,batch=new Map();
function inst(g,c,x,y,z,ry=0,sx=1,sy=sx,sz=sx){const key=g.uuid+c+(x>0)+(z>0)+(Math.hypot(x,z)<200);if(!batch.has(key))batch.set(key,{g,c,l:[]});batch.get(key).l.push([x,y,z,ry,sx,sy,sz])}
const U=new THREE.BoxGeometry(1,1,1),SH=new THREE.CylinderGeometry(.8,1,1,12),BL=new THREE.IcosahedronGeometry(1,1),DR=new THREE.CylinderGeometry(1,1,1,32),RG=new THREE.TorusGeometry(1,.035,8,64).rotateX(Math.PI/2),GM=new THREE.OctahedronGeometry(1),CN=new THREE.ConeGeometry(1,1,10);
// fonte: degraus, bacia e taças
[[34,.4],[32,.9],[30,1.4]].forEach(([q,h])=>inst(DR,STONE,0,PY+h/2,0,0,q,h,q));
inst(DR,MARB,0,PY+1.6,0,0,27,3,27);add(cyl(23,23,1,48),0x2f87ad,0,PY+3,0);
for(const[q,y]of[[27,3.3],[23.3,3.5]])inst(RG,GOLD,0,PY+y,0,0,q,9,q);
for(const[q,y]of[[11,6],[7,10]]){inst(SH,MARB,0,PY+y-1.5,0,0,q*.35,3,q*.35);inst(DR,MARB,0,PY+y,0,0,q,1,q);inst(RG,GOLD,0,PY+y+.6,0,0,q,12,q)}
// obelisco de cristal
const glass=(c,o)=>new THREE.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.35,specular:0xffffff,shininess:120,transparent:true,opacity:o,flatShading:true});
const shaft=new THREE.Mesh(new THREE.CylinderGeometry(2,4.5,36,4),glass(0x7fe4ff,.8));shaft.position.y=PY+28;const tip=new THREE.Mesh(new THREE.ConeGeometry(2,6,4),shaft.material);tip.position.y=21;shaft.add(tip);scene.add(shaft);
const ob=new THREE.Mesh(gem(5),glass(0xaeefff,.7));ob.position.set(0,PY+62,0);ob.scale.y=1.8;scene.add(ob);
const halos=[[8,62],[11,62],[6.5,30]].map(([q,y])=>{const m=new THREE.Mesh(new THREE.TorusGeometry(q,.18,8,72),new THREE.MeshBasicMaterial({color:0xbdf6ff}));m.position.y=PY+y;scene.add(m);return m});
const beam=new THREE.Mesh(new THREE.CylinderGeometry(1.2,3,150,12,1,true),new THREE.MeshBasicMaterial({color:0x6fdcff,transparent:true,opacity:.1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=PY+115;scene.add(beam);
const glow=new THREE.PointLight(0x7fe4ff,1,90);glow.position.set(0,PY+20,0);scene.add(glow);
// quatro cristais elementais
const orbs=ELS.map(([,c,dx,dz])=>{const x=dx*27,z=dz*27;inst(SH,DARK,x,PY+3,z,0,3.5,6,3.5);inst(RG,GOLD,x,PY+6,z,0,3,10,3);const m=new THREE.Mesh(gem(2.2),glass(c,.92));m.position.set(x,PY+11,z);m.scale.y=1.7;scene.add(m);solid.push([x,z,4]);return m});
// sinais discretos dos quatro elementos sobre os marcos
const elFx=ELS.map(([n,c,dx,dz])=>{const G=new THREE.Group();G.position.set(dx*27,PY+11,dz*27);scene.add(G);
const mt=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.7,depthWrite:false});
if(n=='fogo')for(let i=0;i<5;i++){const fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{wt},vertexShader:'uniform float wt;varying float h;void main(){vec3 p=position;h=p.y/2.4+.5;p.x+=sin(wt*9.+p.y*3.+modelMatrix[3].x)*.35*h;p.z+=cos(wt*7.+p.y*4.+modelMatrix[3].z)*.3*h;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(mix(vec3(1.,.85,.35),vec3(.9,.15,.02),h),(1.-h)*.9);}'});
const m=new THREE.Mesh(new THREE.SphereGeometry(.6,10,10).scale(1,2,1),fm),a=i*1.256;m.position.set(Math.cos(a)*1.9,2,Math.sin(a)*1.9);G.add(m)}
else if(n=='raio')for(let i=0;i<3;i++){const a=i*2.094,pts=[0,1,2,3,4].map(k=>new THREE.Vector3(Math.cos(a)*(2+k%2),5-k*1.6,Math.sin(a)*(2+k%2)));G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:c})))}
else for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(n=='ar'?3.2:2.6+i*.9,.09,5,40),mt);m.rotation.x=1.5708+(n=='ar'?(i-1)*.6:0);m.position.y=n=='ar'?0:-2.5+i*.3;G.add(m)}
return{n,G}});
// colunata com arquitrave, aberta nos quatro caminhos
for(let i=0;i<48;i++){const a=(i+.5)/48*6.283,q=76,x=Math.cos(a)*q,z=Math.sin(a)*q,open=b=>Math.abs(Math.sin(2*b))<.3;if(open(a))continue;
inst(U,STONE,x,PY+.6,z,-a,2.8,1.2,2.8);inst(SH,MARB,x,PY+7,z,0,1.1,12,1.1);inst(U,GOLD,x,PY+13.3,z,-a,2.6,.6,2.6);solid.push([x,z,1.6]);
const n=a+6.283/48;if(!open(n)){const m=a+3.1416/48;inst(U,MARB,Math.cos(m)*q,PY+14.3,Math.sin(m)*q,-m,2,1.4,10.2)}}
// estátuas guardiãs e canais ladeando os caminhos
for(const[,c,,,dx,dz]of ELS){for(const e of[-1,1]){const x=dx*80-dz*e*13,z=dz*80+dx*e*13,y=PY;
inst(U,STONE,x,y+2,z,0,4,4,4);inst(CN,MARB,x,y+7.5,z,0,1.8,7,1.8);inst(BL,MARB,x,y+11.4,z,0,.9);
for(const w of[-1,1])inst(U,MARB,x-dz*w*1.7,y+9.5,z+dx*w*1.7,dx?0:1.5708,.3,4.5,1.6);inst(GM,c,x-dx*1.8,y+9,z-dz*1.8,0,.8);solid.push([x,z,2.8]);
const[cc,em]=c==0xbff5d8?[0xbfe8d8,0x24483c]:c==0xff8a2a?[0xd8541c,0x702000]:c==0xb47cff?[0x6a4fb0,0x25175c]:[0x2f87ad,0];
const w=add(new THREE.PlaneGeometry(dx?38:2.4,dz?38:2.4).rotateX(-Math.PI/2),cc,dx*53-dz*e*10,PY+.3,dz*53+dx*e*10,em?{emissive:em}:undefined);
for(const k of[-1.5,1.5])inst(U,STONE,dx*53-dz*(e*10+k),PY+.3,dz*53+dx*(e*10+k),0,dx?38:.5,.6,dz?38:.5)}}
// jardins com fontes pequenas
ELS.forEach(([,c,dx,dz],g)=>{const x=dx*62,z=dz*62;inst(DR,STONE,x,PY+.5,z,0,6,1,6);add(cyl(5,5,.3,24),0x2f87ad,x,PY+1.1,z);inst(SH,MARB,x,PY+2.5,z,0,1,3,1);inst(BL,c,x,PY+4.6,z,0,.8);solid.push([x,z,6.5]);
for(let i=0;i<34;i++){const a=i/34*6.283,q=8+hash(i,g)*5,px=x+Math.cos(a)*q,pz=z+Math.sin(a)*q,v=.7+hash(g,i);inst(BL,[0x2f6b38,0x3f7f3a,0x55903f][i%3],px,PY+v*.6,pz,a,v,v*.8,v);if(i%2)inst(BL,[0xe0506a,0xf0c040,0x9a70e0,0xf4f0e0][g],px,PY+v*1.35,pz,0,.25)}
for(const e of[-1,1]){const tx=x+dx*9-dz*e*9,tz=z+dz*9+dx*e*9;inst(SH,0x5b4330,tx,PY+3,tz,0,.7,6,.7);for(const[ox,oy,oz,v]of[[0,8,0,3.4],[2,6.8,1,2.3],[-1.8,7,-1.2,2.5],[.4,10.4,-.4,2.2]])inst(BL,0x3f7f3a,tx+ox,PY+oy,tz+oz,ox,v);solid.push([tx,tz,1.2])}});
// ===== AS QUATRO ALDEIAS =====
const free=(x,z,m)=>TEMPLES.every(t=>Math.hypot(t.x-x,t.z-z)>t.r+m)&&roadW[idx(x,z)]<.3&&dry(x,z,m)&&frames.every(F=>!F.hw||Math.hypot(F.x-x,F.z-z)>F.hw+m);
const pools=[],mills=[],falls=[],folk=[],smoke=[],spires=[],PYR=new THREE.CylinderGeometry(.01,1,1,4);
const crystal=(c,x,y,z,v)=>inst(GM,c,x,y+v,z,x,v*.45,v*1.3,v*.45);
function windmill(x,z,k,face){const g=new THREE.Group();g.position.set(x,at(x,z)-.4,z);g.rotation.y=face;g.scale.setScalar(k);scene.add(g);
const M=(geo,c,px,py,pz,o)=>{const m=new THREE.Mesh(geo,mat(c,o));m.position.set(px,py,pz);g.add(m);return m},V2=(a,b)=>new THREE.Vector2(a,b);
M(new THREE.LatheGeometry([V2(5.2,0),V2(5,1.4),V2(4.5,1.6),V2(3.7,9),V2(3,17),V2(2.8,19)],16),0xeee8d8,0,0,0);
M(cyl(5.7,5.7,.35,16),0x8a6a45,0,7,0);M(new THREE.TorusGeometry(5.5,.12,6,32).rotateX(Math.PI/2),0x5a3820,0,8.3,0);
for(let i=0;i<16;i++){const a=i*.393;M(B(.18,1.3,.18),0x5a3820,Math.cos(a)*5.5,7.7,Math.sin(a)*5.5)}
M(cyl(3.3,3.3,.6,16),0x5a3820,0,19,0);M(new THREE.SphereGeometry(3.2,16,8,0,6.29,0,1.571),0xb5654a,0,19.2,0).scale.y=1.25;M(cyl(.08,.08,2.5,6),0xe0b13c,0,24,0);
M(B(1.8,3,.5),0x5a3820,0,1.9,4.75);for(const[y,d]of[[5,4.15],[11,3.6],[15,3.25]])M(B(1,1.4,.5),0xffe9a8,0,y,d,{emissive:0x665522});
M(cyl(.6,.6,3,10).rotateX(Math.PI/2),0x5a3820,0,17.5,4);
for(let y=2.6;y<18.5;y+=1.6)M(new THREE.TorusGeometry(y<9?4.5-(y-1.6)*.108:3.7-(y-9)*.0875,.07,4,24).rotateX(Math.PI/2),0xb9c8cf,0,y,0);
for(let i=0;i<5;i++){const a=i*.3;M(new THREE.TorusGeometry(3.2*Math.cos(a),.12,5,24).rotateX(Math.PI/2),0x8a4a38,0,19.3+Math.sin(a)*4,0)}
for(let i=0;i<4;i++)M(B(2.6,.35,.6),0xb9c8cf,0,.55+(3-i)*.001+i*.3,6.6-i*.5);
for(const[x,z]of[[3.6,4.3],[4.7,3.1]]){M(cyl(.65,.65,1.5,10),0x8a6a45,x,1.1,z);for(const y of[.6,1.6])M(new THREE.TorusGeometry(.66,.06,4,16).rotateX(Math.PI/2),0x2b2620,x,y,z)}
for(let i=0;i<4;i++)M(new THREE.SphereGeometry(.6,8,6),0xe8d8b0,-3.4-(i%2)*.9,.7+(i>2)*.8,4.4-i*.4).scale.y=1.2;
M(B(.3,.3,9),0x5a3820,0,16.4,-6).rotation.x=-.45;M(new THREE.TorusGeometry(1,.15,6,16),0x5a3820,0,14.5,-10);
const h=new THREE.Group();h.position.set(0,17.5,5.6);g.add(h);h.add(new THREE.Mesh(new THREE.SphereGeometry(.9,12,8),mat(0x2b2620)));
const wood=[],cloth=[];for(let q=0;q<4;q++){const a=q*1.5708,put2=(list,px,py,pz,w,ht,d)=>list.push([a,px,py,pz,w,ht,d]);
put2(wood,0,6.5,0,.4,12.6,.35);for(const px of[1.3,2.7])put2(wood,px,7.4,0,.14,10,.14);for(let y=2.4;y<=12.4;y+=1.25)put2(wood,1.35,y,0,2.8,.14,.14);put2(cloth,1.4,7.4,-.12,2.6,9.8,.05)}
for(const[list,c]of[[wood,0x6b4a2c],[cloth,0xf3dfc0]]){const im=new THREE.InstancedMesh(unit.clone(),tex(mat(c).clone(),mat(c).userData.k),list.length),o=new THREE.Object3D();
list.forEach(([a,px,py,pz,w,ht,d],i)=>{o.position.set(px*Math.cos(a)-py*Math.sin(a),px*Math.sin(a)+py*Math.cos(a),pz);o.rotation.z=a;o.scale.set(w,ht,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;h.add(im)}
mills.push(h);solid.push([x,z,5.6*k])}
R.slice(1).forEach((V,n)=>{const y=V.h+1,col=[0x3fb4ff,0xbff5d8,0xff8a2a,0xb47cff][n],stone=[0xb9c8cf,0xeee8d8,0x39302d,0x55606e][n];
const at2=(a,q)=>[V.x+Math.cos(a)*q,V.z+Math.sin(a)*q];
// marco central e feira
if(n==1||n==3){inst(DR,stone,V.x,y+.6,V.z,0,5,1.2,5);inst(SH,stone,V.x,y+3,V.z,0,2,4,2);crystal(col,V.x,y+5,V.z,3);inst(RG,GOLD,V.x,y+5.2,V.z,0,2.4,8,2.4);solid.push([V.x,V.z,5.5]);}
for(let i=0;i<8;i++){const a=i*.785+.39,[x,z]=at2(a,17);if(!free(x,z,3))continue;inst(U,0x8a6a45,x,y+.7,z,-a,1.6,1.4,4);
for(const e of[-2,2])inst(U,0x5a3820,x-Math.sin(a)*e,y+1.8,z+Math.cos(a)*e,-a,.2,3.6,.2);inst(U,col,x,y+3.7,z,-a,3,.25,4.8);
for(let q=-1;q<=1;q++)inst(BL,[0xf0c040,0xe0506a,0x55903f][q+1],x-Math.sin(a)*q,y+1.65,z+Math.cos(a)*q,0,.35);solid.push([x,z,2.2])}
if(n==0)for(let i=0;i<0;i++)folk.push({V,y,q:9+hash(i,n)*4+(i%3)*2,a:i*.52,v:(i%2?1:-1)*(.04+hash(n,i)*.05),c:[col,0x8a6a45,0xc8506a,0xe8e2d0][i%4]});
// identidade em cada casa
frames.filter(F=>F.hw&&Math.hypot(F.x-V.x,F.z-V.z)<330).forEach((F,i)=>{const[x,z]=toW(F,-F.hw-1.2,F.hd+1.2),top=F.y+F.h;
if(n==0){crystal(col,x,F.y,z,.9);for(let q=0;q<4;q++)inst(BL,[0x2f6b38,0x55903f][q%2],x+q*.6-1,F.y+.5,z+(q%2),q,.9)}
if(n==1){inst(SH,0x8a6a45,F.x,top+6,F.z,0,.2,9,.2);inst(U,i%2?col:0x6f93a8,F.x+1.6,top+9.6,F.z,0,3,1.2,.12)}
if(n==2){const[cx,cz]=toW(F,F.hw*.5,-F.hd*.4);inst(U,0x2f2b30,cx,top+3,cz,F.a,1.6,7,1.6);smoke.push([cx,top+7,cz]);crystal(col,x,F.y,z,1)}
if(n==3){inst(SH,0x55606e,F.x,top+6,F.z,0,.3,8,.3);for(const h of[8,9.2])inst(RG,GOLD,F.x,top+h,F.z,0,.9,9,.9);crystal(col,x,F.y,z,1)}});
// cenário do elemento
if(n==1){for(const F of frames.filter(F=>F.hw&&Math.hypot(F.x-V.x,F.z-V.z)<330)){const g=group(F),{hw,hd,h}=F,W1=0x5a3820,ST=0x8890a0,p=(w,ht,d,c,x,y,z,o)=>part(F,g,w,ht,d,c,x,y,z,false,o),s0=hw-1.2,wx=1.2+s0/2;
for(const k of[-1,1]){p(s0,1,.4,ST,k*wx,.5,hd+.3);p(.4,1,hd*2+.6,ST,k*(hw+.3),.5,0);for(const e of[-1,1])p(.45,h,.45,W1,k*(hw+.1),h/2,e*(hd+.1));
for(let q=0;q<4;q++)p(.7,.45,.55,0xb9c8cf,k*(1.5+q*s0/4),.75+(q%2)*.3,hd+.35);
p(2,.18,.35,W1,k*wx,3.2,hd+.4);p(2,.18,.45,W1,k*wx,1.6,hd+.45);p(.1,1.4,.1,W1,k*wx,2.4,hd+.36);p(1.4,.1,.1,W1,k*wx,2.4,hd+.36);
for(const e of[-1,1])p(.5,1.6,.12,0x3a6a9a,k*wx+e*1.05,2.4,hd+.35);
p(1.8,.4,.5,W1,k*wx,1.3,hd+.6);for(let q=0;q<5;q++)p(.28,.3,.28,q%2?0xe0506a:0x55903f,k*wx-.6+q*.3,1.6,hd+.62);
p(.2,.2,hd*2,W1,k*(hw+.3),3.9,0);p(.22,2.4,.2,W1,k*(hw-.7),Math.min(5.2,h-1.3),hd+.32).rotation.z=k*.5;
if(h>=7.5){p(1.2,1.3,.2,0xffe9a8,k*wx,h-1.8,hd+.28,{emissive:0x665522});p(1.5,.16,.35,W1,k*wx,h-1.05,hd+.35);p(1.5,.16,.45,W1,k*wx,h-2.55,hd+.4);p(.1,1.3,.1,W1,k*wx,h-1.8,hd+.42)}}
p(hw*2+.5,.3,.35,W1,0,3.9,hd+.3);p(hw*2+.8,.35,.5,W1,0,h-.1,hd+.3);for(let q=0;q<8;q++)p(.25,.25,.9,W1,-hw+.3+q*(hw*2-.6)/7,h+.05,hd+.45);
for(const k of[-1,1]){p(.25,3.6,.3,W1,k*1.35,1.8,hd+.35);p(.18,.18,1.4,W1,k*1.35,3.5,hd+.9)}p(3.4,.2,1.6,0x6f93a8,0,3.85,hd+.85).rotation.x=.3;p(2.8,.25,1,ST,0,.08,hd+.8);
instance(g)}
const tw=[];for(let i=0;i<6;i++){const a=i*1.047+.5,[x,z]=at2(a,58);if(!free(x,z,5))continue;const g=at(x,z),top=g+22;
inst(SH,stone,x,g+11,z,0,3,22,3);inst(DR,0x8a6a45,x,top,z,0,7,.8,7);inst(RG,GOLD,x,top+1.4,z,0,6.6,6,6.6);inst(SH,stone,x,top+5,z,0,1.6,9,1.6);inst(PYR,0x6f93a8,x,top+13,z,.785,3.4,7,3.4);solid.push([x,z,3.5]);tw.push([x,top,z])}
for(let i=1;i<tw.length;i++){const[a,b]=[tw[i-1],tw[i]],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);const perto=(px,pz)=>{const t=clamp(((px-a[0])*dx+(pz-a[2])*dz)/(l*l),0,1);return Math.hypot(a[0]+dx*t-px,a[2]+dz*t-pz)};if(perto(460,-460)<30||perto(460,-509)<14)continue;for(let q=1;q<22;q++){const t=q/22,x=a[0]+dx*t,z=a[2]+dz*t,h=mix(a[1],b[1],t)-Math.sin(t*Math.PI)*4;inst(U,0x8a6a45,x,h,z,Math.atan2(dx,dz),3,.3,l/26);if(q%3==0)for(const e of[-1.5,1.5])inst(U,0x5a3820,x+dz/l*e,h+.8,z-dx/l*e,0,.15,1.6,.15)}}
for(let i=0;i<5;i++){const a=i*1.256,[x,z]=at2(a,115);if(!free(x,z,6))continue;windmill(x,z,1,.6)}}
if(n==2){mat(0xff6a1e,{emissive:0xd04000});for(let i=0;i<22;i++){let[x,z]=at2(i*.571,9+hash(i,7)*4),a=i*.571;for(let q=0;q<14;q++){a+=(hash(i,q)-.5)*1.4;const nx=x+Math.cos(a)*5,nz=z+Math.sin(a)*5;if(!free(nx,nz,1))break;inst(U,0xff6a1e,(x+nx)/2,at((x+nx)/2,(z+nz)/2)+.12,(z+nz)/2,-a,5.2,.12,.35);x=nx;z=nz}}
for(let i=0;i<7;i++){const[x,z]=at2(i*.9+.2,31+i%2*34);if(!free(x,z,6))continue;const g=at(x,z);pools.push([x,g+.45,z,4]);for(let q=0;q<14;q++){const a=q*.449;inst(BL,0x39302d,x+Math.cos(a)*4.4,g+.5,z+Math.sin(a)*4.4,a,1.1)}inst(U,0x55606e,x+6.5,g+1,z,0,2.4,.6,1);inst(U,0x2f2b30,x+6.5,g+.35,z,0,1,.7,.7);solid.push([x,z,5])}}
if(n==3){for(let i=0;i<7;i++){const[x,z]=at2(i*.897,56+i%2*40);if(!free(x,z,5))continue;const g=at(x,z),h=24+hash(i,3)*14;inst(PYR,0x39302d,x,g+h/2,z,.785,3.6,h,3.6);for(let q=1;q<4;q++)inst(RG,0x8890a0,x,g+h*q/4,z,0,3.6-q*.6,14,3.6-q*.6);crystal(col,x,g+h,z,2);for(const e of[-4,4])crystal(col,x+e,g,z+e*.5,1.6);solid.push([x,z,3.8]);spires.push([x,g+h+3,z])}}
});
{const V3=new THREE.Vector3(),o=new THREE.Object3D();for(const{g,c,l}of batch.values()){const im=new THREE.InstancedMesh(g,tex(mat(c).clone(),mat(c).userData.k),l.length);l.forEach(([x,y,z,ry,a,b,d],i)=>{o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(a,b,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});const box3=new THREE.Box3();l.forEach(p=>box3.expandByPoint(V3.set(p[0],p[1],p[2])));im.geometry=g.clone();im.geometry.boundingSphere=box3.getBoundingSphere(new THREE.Sphere());im.geometry.boundingSphere.radius+=80;scene.add(im)}}
solid.push([0,0,34.5]);
// energia e jatos d’água
const dot=document.createElement('canvas');dot.width=dot.height=32;{const c=dot.getContext('2d'),gr=c.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gr;c.fillRect(0,0,32,32)}
const swarm=(n,color,size)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const p=new THREE.Points(g,new THREE.PointsMaterial({map:new THREE.CanvasTexture(dot),color,size,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));p.frustumCulled=false;scene.add(p);return g.attributes.position};
const energy=swarm(320,0x8feaff,1.6),jets=swarm(600,0xcfefff,.9);
// animação das aldeias
const FB=new THREE.InstancedMesh(new THREE.ConeGeometry(.55,1.6,7).translate(0,.8,0),new THREE.MeshLambertMaterial(),48),FH=new THREE.InstancedMesh(new THREE.SphereGeometry(.34,8,6).translate(0,1.85,0),new THREE.MeshLambertMaterial({color:0xe8b890}),48),fo=new THREE.Object3D(),fc=new THREE.Color();
FB.count=FH.count=folk.length;folk.forEach((p,i)=>FB.setColorAt(i,fc.set(p.c)));FB.frustumCulled=FH.frustumCulled=false;scene.add(FB,FH);
const fumes=swarm(smoke.length*6,0x555055,4),spray2=swarm(falls.length,0xe8fbff,2.2);fumes.array.fill(0);
scene.children[scene.children.length-2].material.blending=THREE.NormalBlending;
const bolts=new THREE.LineSegments(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:0xe6d6ff,blending:THREE.AdditiveBlending,transparent:true}));bolts.frustumCulled=false;scene.add(bolts);
const flash=new THREE.PointLight(0xb894ff,0,140);scene.add(flash);let beat=-1;
function villages(t){const s=t/1000;mills.forEach((m,i)=>m.rotation.z=(i%3?-1:1)*(s*(.3+hash(i,5)*.9)+Math.sin(s*.23+i*2)*.9+Math.sin(s*.11+i)*.8)+i);
folk.forEach((p,i)=>{const a=p.a+s*p.v;fo.position.set(p.V.x+Math.cos(a)*p.q,p.y+Math.abs(Math.sin(s*5+i))*.12,p.V.z+Math.sin(a)*p.q);fo.updateMatrix();FB.setMatrixAt(i,fo.matrix);FH.setMatrixAt(i,fo.matrix)});FB.instanceMatrix.needsUpdate=FH.instanceMatrix.needsUpdate=true;
smoke.forEach(([x,y,z],i)=>{for(let q=0;q<6;q++){const u=(s*.12+q/6+hash(i,q))%1;fumes.setXYZ(i*6+q,x+u*6+Math.sin(u*9+i),y+u*16,z+u*3)}});
falls.forEach((d,i)=>{const u=(s*.8+d.o)%1;spray2.setXYZ(i,d.x+u*1.5,d.y+22*(1-u*u),d.z)});fumes.needsUpdate=spray2.needsUpdate=true;
const k=s*5|0;if(k!=beat&&spires.length){beat=k;const on=hash(k,3)>.7,p=[];if(on){const a=spires[k%spires.length],b=spires[(k+1+(k%2))%spires.length];let q=a;for(let i=1;i<=12;i++){const u=i/12,j=i<12?5:0,e=[0,1,2].map(c=>mix(a[c],b[c],u)+(hash(k+c,i)-.5)*j*2);p.push(...q,...e);q=e}flash.position.set(...a)}
bolts.geometry.setAttribute('position',new THREE.Float32BufferAttribute(p,3));bolts.visible=on;flash.intensity=on?2.5:0}}
function plaza(t){const s=t/1000,p=.5+.5*Math.sin(s*1.6);
shaft.material.emissiveIntensity=.25+night*.55+p*.15;ob.position.y=PY+62+Math.sin(s)*1.2;ob.rotation.y=s*.4;
halos.forEach((h,i)=>{h.rotation.x=1.5708+Math.sin(s*.5+i*2)*.35;h.rotation.y=Math.sin(s*.3+i)*.35});
beam.material.opacity=.04+night*.14+p*.03;glow.intensity=.3+night*1.5+p*.2;
for(const{n,G}of elFx){if(n=='raio'&&t>(G.userData.t||0)){G.userData.t=t+70+Math.random()*90;for(const l of G.children){const p=l.geometry.attributes.position,a=Math.atan2(p.getZ(0),p.getX(0));for(let k=1;k<p.count;k++)p.setXYZ(k,Math.cos(a)*2.4+(Math.random()-.5)*1.6,5-k*1.6,Math.sin(a)*2.4+(Math.random()-.5)*1.6);p.needsUpdate=true}}
if(n=='ar')G.rotation.y=s*1.2;else if(n=='fogo')G.children.forEach((m,i)=>m.scale.y=.75+.35*Math.sin(s*7+i*2));else if(n=='raio'){G.rotation.y=Math.floor(s*5)*1.7;G.visible=Math.sin(s*9)>-.2}else G.children.forEach((m,i)=>m.scale.setScalar(1+.08*Math.sin(s*2-i)))}
orbs.forEach((m,i)=>{m.position.y=PY+11+Math.sin(s*1.3+i*1.6)*.8;m.rotation.y=s*.6;m.material.emissiveIntensity=.3+night*.6});
for(let i=0;i<320;i++){const u=(hash(i,1)+s*(.03+hash(i,2)*.06))%1,a=i*2.4+s*.5,q=4+hash(i,4)*6*(1-u*.5);energy.setXYZ(i,Math.cos(a)*q,PY+10+u*55,Math.sin(a)*q)}
for(let i=0;i<600;i++){const u=(hash(i,5)+s*.7)%1,a=(i%12)/12*6.283,hi=i%2,q=hi?7+u*6:11+u*10;jets.setXYZ(i,Math.cos(a)*q+hash(i,6)-.5,PY+(hi?10.5:6.5)+u*(hi?3:4)-u*u*(hi?7:6.5),Math.sin(a)*q+hash(6,i)-.5)}
energy.needsUpdate=jets.needsUpdate=true}


// Comércios exploráveis da praça
[['Padaria',0xd9a45a,'pães, tortas e bolos de mel'],['Poções',0x55c8a0,'frascos de cura e essências'],['Ferraria',0x8890a0,'ferramentas e ligas de metal'],['Tecidos',0xc8506a,'capas e tecidos tingidos'],['Frutaria',0xe0802a,'frutas das quatro vilas'],['Joalheria',0x8a6ae0,'anéis e gemas lapidadas'],['Livraria',0x4a78b0,'mapas e tomos antigos'],['Armas',0xa8433a,'arcos, lâminas e escudos']].forEach(([name,col,desc],i)=>{
const x=(i<4?-1:1)*96,z=-60+(i%4)*40+(i%4>1?10:-10),F=Fr(x,z,(i<4?1:-1)*Math.PI/2,0),wall=PAL[2][i%4],wood=0x8a6a45;
F.y=Math.max(...[[-8,-6],[8,-6],[-8,6],[8,6],[0,0]].map(q=>at(...toW(F,...q))))+.4;const g=group(F),p=(a,b,c,d,e,f,h,hard,o)=>part(F,g,a,b,c,d,e,f,h,hard,o);
p(16,.6,12,0x7a5a3c,0,-.3,0);p(16,6,.5,wall,0,3,-6,true);p(16,.3,12,wood,0,6,0);p(16,1.2,.5,wall,0,5.4,6);
for(const s of[-1,1]){p(.5,6,12,wall,s*8,3,0,true);p(3,6,.5,wall,s*6.5,3,6,true);p(.6,1.8,2.4,0xffe9a8,s*8,2.8,0,false,{emissive:0x665522});p(17,.35,7,col,0,7.2,s*3.1).rotation.x=s*.36;p(.3,4.4,.3,0x5a3820,s*7.6,2.2,8.6,true)}
p(16,.2,3,col,0,4.6,7.4).rotation.x=.25;for(let q=-2;q<=2;q++)p(1.4,.23,3.02,0xf4efe0,q*3.2,4.6,7.4).rotation.x=.25;
p(7,1.2,1.2,wood,0,.6,-1,true);p(7.4,.15,1.6,0x5a3820,0,1.27,-1);
for(const y of[1.4,2.7,4]){p(13,.15,1,wood,0,y,-5.3);for(let q=-6;q<=6;q++){const t=.35+hash(q+i,y)*.55;p(.6,t,.6,[col,0xf0d89a,0xe8e2d0][(q+9)%3],q,y+t/2+.08,-5.3)}}
const geo=[new THREE.SphereGeometry(.38,8,6),gem(.45),cyl(.22,.34,.8),cone(.35,.8,8)][i%4];for(let q=-2;q<=2;q++)shape(g,geo,col,q*1.3,1.75,-1);
F.banca=1;for(const s of[-1,1]){soltavel(F,shape(g,cyl(.8,.8,1.6,10),0x6b4a2c,s*6.3,.8,-2.5),.8);soltavel(F,p(1.3,1.3,1.3,wood,s*6.4,.65,2.5,true),.65);soltavel(F,p(.9,.9,.9,col,s*6.4,1.75,2.5),.45)}
p(.9,.3,.9,0xfff0b0,0,5.7,0,false,{emissive:0xccaa55});p(6,.06,4,col,0,.04,2.5);
const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c2=cv.getContext('2d');c2.fillStyle='#3a2616';c2.fillRect(0,0,256,64);c2.fillStyle='#f3ead2';c2.font='bold 34px Georgia';c2.textAlign='center';c2.textBaseline='middle';c2.fillText(name,128,34);
const sg=new THREE.Mesh(new THREE.PlaneGeometry(7,1.75),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));sg.position.set(0,5.5,6.3);g.add(sg);
F.in=(a,b)=>Math.abs(a)<8&&Math.abs(b)<6;F.floors.push((a,b)=>F.in(a,b)?0:null);
{const[a,b]=toW(F,0,7);LAMPS.push([a,F.y+4,b])}item(F,0,0,.5,()=>'Ver produtos: '+name,()=>say(name+': '+desc+'.'));instance(g);frames.push(F)});
// Água: ruínas submersas e em terra, caverna
for(let i=0;i<9;i++)add(cyl(2,2,8+hash(i,3)*10),0xaaa999,-670+i%3*25,3,-285+(i/3|0)*25);
// Ar: torres, moinhos, ponte suspensa e santuário
for(const[x,z]of[[380,-560],[570,-500],[400,-370]])windmill(x,z,1.5,.6);
const pa=[560,-560],pb=[700,-700];for(let i=0;i<=24;i++){const t=i/24,y=mix(at(...pa),at(...pb),t)+10-Math.sin(t*Math.PI)*8;add(box(8,1,7),0x8a6a45,mix(pa[0],pb[0],t),y,mix(pa[1],pb[1],t)).rotation.y=-Math.PI/4}
put(cone(14,18,6),0xf4f0e0,760,-760,8);
// Fogo: lava, forjas e minas
pools.push([720,at(720,720)+3,720,63]);
for(const[x,z]of[[390,400],[540,520],[550,390]]){put(cyl(3,5,28),0x2b2422,x,z,14);put(gem(4),0xffa030,x,z,31,{emissive:0xc04800});solid.push([x,z,5])}
// Raio: torres condutoras e cristais
for(let i=0;i<6;i++){const a=i*1.047,x=-460+Math.cos(a)*175,z=460+Math.sin(a)*175;put(cyl(1,5,50,5),0x55516a,x,z,25);put(gem(5),0xc9a6ff,x,z,54,{emissive:0x6030b0});solid.push([x,z,5])}
for(let i=0;i<30;i++){const x=-760+hash(i,9)*200,z=560+hash(9,i)*220;put(gem(2+hash(i,i)*4),0xb894ff,x,z,2,{emissive:0x4a2090}).scale.y=2}
// Cavernas/minas, ruínas, coleta (verde) e baús (dourado)
for(const[x,z]of[[-790,-640],[640,650],[-710,650],[780,-560]]){const F=CAVES.find(c=>c.x==x&&c.z==z)||CAVES[2+(x>0?0:1)];add(new THREE.TorusGeometry(5,1.6,6,10,Math.PI),0x6a645a,F.x,F.y,F.z).rotation.y=F.a}
for(const[x,z]of[[30,-430],[600,0],[-20,500],[-620,0]]){for(let i=0;i<7;i++){const a=i*.9;put(cyl(2,2.4,4+hash(i,x)*12),0xbab5a2,x+Math.cos(a)*22,z+Math.sin(a)*22,4)}put(box(5,3,3),0xe0b13c,x,z,1.5)}

// ========== 07-lights-daynight.js ==========
// ===== Luzes, sombras e ciclo dia/noite =====
// Arquivo: js/07-lights-daynight.js

// ===== LUZES PRÁTICAS, SOMBRAS E PASSES DE ÁGUA =====
const posts=[];for(const{w,s,y}of profiles.slice(0,4))for(let i=8;i<s.length-4;i+=10){const n=s[i+1],dx=n[0]-s[i][0],dz=n[1]-s[i][1],l=Math.hypot(dx,dz)||1,x=s[i][0]-dz/l*(w/2+2),z=s[i][1]+dx/l*(w/2+2);if(!wet[Math.round((z+1000)/5)*N+Math.round((x+1000)/5)])posts.push([x,at(x,z),z])}
for(let i=0;i<12;i++){const x=Math.cos(i*.524)*45,z=Math.sin(i*.524)*45;posts.push([x,at(x,z)+.5,z])}
for(const F of CAVES)for(const s of[-6,6]){const[x,z]=toW(F,s,5);posts.push([x,at(x,z),z])}
{const o=new THREE.Object3D();for(const[geo,m,h]of[[new THREE.CylinderGeometry(.12,.18,4,6),mat(0x2b2620),2],[box(.6,.7,.6),mat(0xffd98a,{emissive:0xdd9a30}),4.3]]){const im=new THREE.InstancedMesh(geo,m,posts.length);posts.forEach(([x,y,z],i)=>{o.position.set(x,y+h,z);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;scene.add(im)}}
for(const[x,y,z]of posts)LAMPS.push([x,y+4.3,z]);
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(LAMPS.flat(),3));const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,32,32);
scene.add(glows=new THREE.Points(g,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),color:0xffb14a,size:3,transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false})))}
const pool=[0,1,2,3,4,5].map(()=>{const l=new THREE.PointLight(0xffb560,0,26,0);scene.add(l);return l});
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;sun.castShadow=true;scene.add(sun.target);
{const s=sun.shadow,ms=isMob?1024:2048;s.mapSize.set(ms,ms);Object.assign(s.camera,{left:-90,right:90,top:90,bottom:-90,near:1,far:600});s.camera.updateProjectionMatrix();s.bias=-.0004;s.normalBias=.6}
const clip=new THREE.Plane(new THREE.Vector3(0,1,0),1e5);ren.clippingPlanes=[clip];
const rtA=new THREE.WebGLRenderTarget(2,2),rtB=new THREE.WebGLRenderTarget(2,2),rcam=cam.clone(),size2=new THREE.Vector2();wu.tRef.value=rtA.texture;wu.tRfr.value=rtB.texture;
const pts2=[[0,0,at(0,0)+3.5],...LAKES.map(([x,z,r,l])=>[x,z,l-.5])];for(const[w,p]of RIVERS)for(const[x,z,l]of samples(p,20))pts2.push([x,z,l-.5]);
let tick=0,waters=[],lastKids=-1,lx=1e9,lz=1e9,lsx=1e9,lsz=1e9,lsun=1e9,lq=-1;const _wd=new THREE.Vector3();
ren.shadowMap.autoUpdate=false;
function present(t){const c=walk?hero:focus;tick++;
if(scene.children.length!==lastKids){lastKids=scene.children.length;waters=[];scene.traverse(m=>{if(!m.isMesh)return;if(m.material===wmat)waters.push(m);else if(m.material.isMeshLambertMaterial&&!m.userData.grass){m.receiveShadow=true;m.castShadow=!m.material.transparent}})}
if(Math.hypot(c.x-lx,c.z-lz)>10||tick%120===1){lx=c.x;lz=c.z;const near6=LAMPS.slice().sort((a,b)=>Math.hypot(a[0]-c.x,a[2]-c.z)-Math.hypot(b[0]-c.x,b[2]-c.z));pool.forEach((l,i)=>{const onL=q>0||i<2;l.visible=onL;if(onL){l.position.set(...near6[i]);l.intensity=.3+1.3*night}})}
if(sun.castShadow!=(q>0))sun.castShadow=q>0;
const sx=Math.round(focus.x),sz=Math.round(focus.z);sun.position.set(sx,focus.y,sz).addScaledVector(SUN.value,260);sun.target.position.set(sx,focus.y,sz);
let L=0,best=1e9;for(const[x,z,l]of pts2){const e=Math.hypot(x-c.x,z-c.z);if(e<best){best=e;L=l}}
const on=q>0&&best<200&&(walk||dist<500);wu.uOn.value=on?1:0;wu.uTm.value=t/1000;wu.uF.value.set(walk?fog.near:1e5,walk?fog.far:2e5);
if(on){ren.getDrawingBufferSize(size2);wu.uRes.value.copy(size2);const k=q==2?.5:.33,W2=size2.x*k|0,H2=size2.y*k|0;if(rtA.width!=W2||rtA.height!=H2){rtA.setSize(W2,H2);rtB.setSize(W2,H2)}
for(const m of waters)m.visible=false;
ren.setRenderTarget(rtB);ren.render(scene,cam);
cam.getWorldDirection(_wd);_wd.y*=-1;rcam.position.set(cam.position.x,2*L-cam.position.y,cam.position.z);rcam.up.set(0,1,0).applyQuaternion(cam.quaternion);rcam.up.y*=-1;rcam.lookAt(_wd.add(rcam.position));rcam.projectionMatrix.copy(cam.projectionMatrix);rcam.updateMatrixWorld();rcam.matrixWorldInverse.copy(rcam.matrixWorld).invert();
wu.uM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rcam.projectionMatrix).multiply(rcam.matrixWorldInverse);wu.uLv.value=L;
clip.constant=-L+.1;ren.setRenderTarget(rtA);ren.render(scene,rcam);clip.constant=1e5;
ren.setRenderTarget(null);for(const m of waters)m.visible=true}
if(q>0&&(lq!==q||Math.abs(sx-lsx)+Math.abs(sz-lsz)>=2||Math.abs(SUN.value.x-lsun)>.005||(q==2&&tick%4===0))){lsx=sx;lsz=sz;lsun=SUN.value.x;lq=q;ren.shadowMap.needsUpdate=true}
ren.render(scene,cam)}
// ===== DIA E NOITE =====
const col3=(n,d,k,day,dk,out)=>out.set(n).lerp(new THREE.Color(d),day).lerp(new THREE.Color(k),dk);
function daylight(t){const v=$('h').value,h=v=='auto'?(10+t/15000)%24:+v,a=(h-6)/12*Math.PI,e=Math.sin(a),day=sm((e+.12)/.4),dk=clamp(1-Math.abs(e)/.4,0,1),sg=e<-.05?-1:1;
night=1-day;SUN.value.set(-Math.cos(a)*sg,Math.max(.18,e*sg),.45).normalize();
col3(0x17213d,0xaecbe0,0xf0a06a,day,dk*.8,HZ.value);col3(0x050a1c,0x2e66b0,0x4a4a8a,day,dk*.6,ZE.value);col3(0x343f62,0xffffff,0xffb185,day,dk*.8,CL.value);
fog.color.copy(HZ.value);scene.background.copy(HZ.value);
col3(0x7f9be0,0xffedcc,0xff9a50,day,dk,sun.color);sun.intensity=mix(.28,.95,day)*Math.PI;
col3(0x536aa8,0xcfe4ff,0xd9a8c0,day,dk*.6,hemi.color);hemi.intensity=mix(.48,.7,day)*Math.PI;
if(glows)glows.material.opacity=.15+.75*night}

// ========== 08-wind.js ==========
// ===== Vento, redemoinhos e vórtices =====
// Arquivo: js/08-wind.js

// ===== VENTO, REDEMOINHOS E VÓRTICES =====
function cloud(n,color,size,glow){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.Points(g,new THREE.PointsMaterial({map:new THREE.CanvasTexture(dot),color,size,transparent:true,opacity:.75,depthWrite:false,blending:glow?THREE.AdditiveBlending:THREE.NormalBlending}));m.frustumCulled=false;scene.add(m);return m}
function funnel(){return new THREE.Object3D()}
// ----- redemoinhos de poeira -----
// forma pura: partícula i no instante do tornado -> [x,y,z,alfa,tamanho] relativo à base
function twPoint(o,i,I,sp){const a=hash(i,o.i+1),b=hash(o.i+2,i),c=hash(i+7,i),type=i%20;
const u=(a+o.lift*(.09+b*.17))%1,H=o.H*(.25+.75*I),sway=h=>[Math.sin(o.age*1.1+h*3.4+o.i)*h*h*1.4,Math.cos(o.age*.8+h*2.7)*h*h*1.1];
let h=u,r,al,sz;
if(type<3){const v=1-u;h=u*u*.16+c*c*.07*u;r=(.4+v*v*3.6)*(.7+c*.6);al=.34*Math.sin(u*3.14);sz=.5+c*.7}
else{r=(.3+Math.sin(Math.min(1,u*1.08)*2.5)*1.7+u*u*.9)*(.55+c*.7)*(1+Math.sin(u*17-o.lift*3+b*6)*.18*u);
al=.5*Math.min(1,u*9)*Math.min(1,(1-u)*(2.2+b*3));sz=.22+c*.45+u*.35;if(type>17){sz*=3.2;al*=.2;r*=.7}}
r*=o.W*(.45+.55*I)*(1+sp*(3+b*4));const g=b*6.283+o.ang*(1.5-h*.7)*(.7+c*.6),s=sway(h);
return[Math.cos(g)*r+s[0],.25+h*H+sp*c*7,Math.sin(g)*r+s[1],al,sz*o.W]}
const TN=520,LN=36,RN=9,RS=30,uPx={value:600};
const dustMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uPx,uCl:CL},vertexShader:'attribute float aA,aS;uniform float uPx;varying float vA;void main(){vec4 m=modelViewMatrix*vec4(position,1.);vA=aA;gl_Position=projectionMatrix*m;gl_PointSize=min(110.,aS*uPx/-m.z);}',
fragmentShader:'uniform vec3 uCl;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=vA*(1.-smoothstep(.2,1.,d));if(a<.01)discard;gl_FragColor=vec4(vec3(.74,.64,.46)*(.25+.75*uCl),a);}'});
const leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute([-.16,0,0,0,0,.08,.16,0,0,.16,0,0,0,0,-.08,-.16,0,0],3));
const leafMat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true}),lo=new THREE.Object3D(),lc=new THREE.Color();
const attr=(g,n,size,k)=>{const a=new THREE.BufferAttribute(new Float32Array(n*size),size);g.setAttribute(k,a);return a};
const twisters=[[120,-330],[-300,-60],[330,120],[-120,400],[650,-320],[-700,120],[180,-760],[-260,-700],[492,-428],[414,-452],[466,-505]].map(([x,z],i)=>{
const g=new THREE.BufferGeometry(),P=attr(g,TN,3,'position'),A=attr(g,TN,1,'aA'),S=attr(g,TN,1,'aS'),pts=new THREE.Points(g,dustMat);
const leaves=new THREE.InstancedMesh(leafGeo,leafMat.clone(),LN);for(let k=0;k<LN;k++)leaves.setColorAt(k,lc.set([0x5f8a35,0x8a6a30,0xb8a455,0x7a4a28][k%4]));
const rg=new THREE.BufferGeometry(),R3=attr(rg,RN*(RS-1)*2,3,'position'),rib=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xefe6d0,transparent:true,depthWrite:false}));
for(const m of[pts,leaves,rib]){m.frustumCulled=false;m.visible=false;scene.add(m)}
const magic=i>7;if(magic){pts.material=dustMat.clone();pts.material.uniforms={uPx,uCl:{value:new THREE.Color(.5,1.6,2.2)}};pts.material.blending=THREE.AdditiveBlending;rib.material.color.set(0x9fe8ff)}
let spot=null;if(magic){item(Fr(x,z,0,at(x,z)),0,0,0,()=>o0.state?'Tocar o vórtice':'',()=>{o0.boost=3;say('O vórtice responde ao seu toque.')},7);spot=items[items.length-1]}
const o0={magic,spot,boost:0,i,hx:x,hz:z,x,z,state:0,time:0,dur:1+i*1.3,n:0,age:0,ang:0,lift:0,H:12,W:1,dir:i,P,A,S,pts,leaves,rib,R3};return o0});
const DUR=[0,3,3,10,3,5];
function twisterStep(o,dt,c){o.time+=dt;
if(o.time>=o.dur){o.time=0;o.state=(o.state+1)%6;if(o.state==1){o.n++;o.H=9+hash(o.n,o.i)*9;o.W=.75+hash(o.i,o.n)*.65;o.x=o.hx+(hash(o.n,3)-.5)*40;o.z=o.hz+(hash(3,o.n+o.i)-.5)*40;o.dir=hash(o.n,9)*6.3}
o.dur=o.state?DUR[o.state]*(.8+hash(o.n+o.state,o.i)*.5):4+hash(o.i+o.n,5)*9}
const st=o.state,u=sm(o.time/o.dur),I=[0,u*.18,.18+u*.82,1,1-u*.75,.25*(1-u)][st],dens=[0,u*.35,.35+u*.65,1,1-u*.55,.45*(1-u)][st],sp=st==5?u:0;
const show=st>0&&Math.hypot(o.x-c.x,o.z-c.z)<(walk?260+q*140:1400);o.pts.visible=o.leaves.visible=o.rib.visible=show;if(!st)return;
const spin=1.2+I*3.8+Math.sin(o.age*.7+o.i)*.6;o.boost=Math.max(0,o.boost-dt);o.age+=dt;o.ang+=dt*spin*(1+o.boost);o.lift+=dt*(.3+I*1.1);
const walkSp=[0,1,4,7,4,2][st];o.dir+=dt*(Math.sin(o.age*.6+o.i)*.7+Math.sin(o.age*1.7)*.35);
if(Math.hypot(o.x-o.hx,o.z-o.hz)>80)o.dir=Math.atan2(o.hz-o.z,o.hx-o.x);o.x+=Math.cos(o.dir)*walkSp*dt;o.z+=Math.sin(o.dir)*walkSp*dt;
if(o.spot){o.spot.x=o.x;o.spot.z=o.z;o.spot.y=at(o.x,o.z)}if(!show)return;const y0=at(o.x,o.z),far=Math.hypot(o.x-cam.position.x,o.z-cam.position.z),lod=far<70?1:far<170?.65:.35,share=[.4,.7,1][q]*lod,n=TN*share*dens|0;
for(let i=0;i<n;i++){const[px,py,pz,al,sz]=twPoint(o,i,I,sp),x=o.x+px,z=o.z+pz;o.P.setXYZ(i,x,(i%20<3?Math.max(at(x,z),y0):y0)+py,z);o.A.setX(i,al*(.4+.6*dens));o.S.setX(i,sz*(far>170?1.7:1))}
o.P.needsUpdate=o.A.needsUpdate=o.S.needsUpdate=true;o.pts.geometry.setDrawRange(0,n);
const ln=LN*share*dens|0;for(let i=0;i<ln;i++){const[px,py,pz]=twPoint(o,i*20+5,I,sp);lo.position.set(o.x+px*1.15,y0+py,o.z+pz*1.15);lo.rotation.set(o.ang*1.7+i,o.ang+i*2,i);lo.scale.setScalar(.8+hash(i,o.i)*.8);lo.updateMatrix();o.leaves.setMatrixAt(i,lo.matrix)}
o.leaves.count=ln;o.leaves.instanceMatrix.needsUpdate=true;o.leaves.material.opacity=Math.min(1,dens*2);
let v=0;const H=o.H*(.25+.75*I);for(let k=0;k<RN;k++){const h0=(hash(k,o.i)+o.lift*.09)%1,pt=j=>{const h=Math.min(1,h0*.8+j/RS*.42),g=k*1.3+o.ang*.9+j*(.34+k*.012),r=(.5+Math.sin(h*2.5)*1.9+hash(k,j)*.25)*o.W*(.5+.5*I)*(1+sp*2);
return[o.x+Math.cos(g)*r+Math.sin(o.age*1.1+h*3.4+o.i)*h*h*1.4,y0+.3+h*H,o.z+Math.sin(g)*r+Math.cos(o.age*.8+h*2.7)*h*h*1.1]};
for(let j=0;j<RS-1;j++){o.R3.setXYZ(v++,...pt(j));o.R3.setXYZ(v++,...pt(j+1))}}
o.R3.needsUpdate=true;o.rib.material.opacity=.5*I*(1-sp)}
function goTwister(){const o=twisters[0];o.state=1;o.time=0;o.dur=3;o.x=o.hx;o.z=o.hz;walk=true;hero.set(o.x,at(o.x,o.z+24),o.z+24);yaw=0;pitch=.12;ui()}
document.getElementById('tw').onclick=goTwister;
const dust=cloud(260,0xb9b47a,.22),mist=cloud(240,0xeafaff,2.6);mist.material.opacity=.22;
const bases=[[...toW(W,0,5),W.y]];
let fxT=0,fxTick=0;
function nature(t){const s=t/1000,dt=Math.min(Math.max(s-fxT,0),.05);fxT=s;fxTick++;const c=walk?hero:focus;
const a=.7+Math.sin(s*.031)*1.8+Math.sin(s*.011)*2,gust=Math.pow(Math.max(0,Math.sin(s*.37)*Math.sin(s*.13+1)),3)*2,high=1+sm((c.y-20)/60),pw=(.55+.25*Math.sin(s*.21)+gust)*high,dx=Math.cos(a),dz=Math.sin(a);
breeze.uW.value=wt.value=s;breeze.uD.value.set(dx,dz,pw);
const h=hero,near=walk&&Math.hypot(h.x-W.x,h.z-W.z)<30;uOpen.value+=((near?1:0)-uOpen.value)*dt*3;
const share=[.4,.7,1][q],doFx=q>0||(fxTick&1)===0;
dust.visible=walk&&!inside;dust.geometry.setDrawRange(0,260*share|0);
if(dust.visible&&doFx){const p=dust.geometry.attributes.position,dn=260*share|0;for(let i=0;i<dn;i++){let x=p.getX(i)+dx*pw*(3+hash(i,1)*5)*dt,z=p.getZ(i)+dz*pw*(3+hash(i,2)*5)*dt;if(Math.abs(x-h.x)>30)x=h.x-Math.sign(x-h.x)*29*(Math.abs(x-h.x)<60)+(Math.abs(x-h.x)>=60)*(hash(i,3)*58-29);if(Math.abs(z-h.z)>30)z=h.z-Math.sign(z-h.z)*29*(Math.abs(z-h.z)<60)+(Math.abs(z-h.z)>=60)*(hash(i,4)*58-29);p.setXYZ(i,x,at(x,z)+.4+hash(i,5)*3*pw+Math.sin(s*2+i)*.4,z)}p.needsUpdate=true}
const spin=(o,x,y,z,k,speed,n)=>{const p=o.p.geometry.attributes.position;for(let i=0;i<n;i++){const u=(hash(i,o.i)+(o.t??s)*.22*speed)%1,r=(.4+u*u*3)*k*(.7+hash(i,3)*.6),g=i*2.4+(o.t??s)*speed*(5-u*2)+o.ph;p.setXYZ(i,x+Math.cos(g)*r+dx*u*u*2,y+u*10*k,z+Math.sin(g)*r+dz*u*u*2)}p.needsUpdate=true;o.p.geometry.setDrawRange(0,n*share|0);o.f.position.set(x,y,z);o.f.scale.setScalar(k);o.f.rotation.y=-(o.t??s)*4};
uPx.value=ren.domElement.height/(2*Math.tan(cam.fov*Math.PI/360));if(doFx)for(const o of twisters)twisterStep(o,q>0?dt:dt*2,c);
const b=bases[0];mist.visible=Math.hypot(c.x-b[0],c.z-b[1])<(walk?220:1400);
if(mist.visible&&doFx){const m=mist.geometry.attributes.position,mn=240*share|0;for(let i=0;i<mn;i++){const u=(hash(i,2)+s*.3)%1;m.setXYZ(i,b[0]+(hash(i,3)-.5)*14+dx*u*3,b[2]+u*u*7,b[1]+(hash(i,4)-.5)*8+u*3)}m.needsUpdate=true;mist.geometry.setDrawRange(0,mn)}}

// ========== 09-fire-village.js ==========
// ===== Vila das Chamas, fonte e ranhuras =====
// Arquivo: js/09-fire-village.js

// ===== VILA DAS CHAMAS =====
const lavaMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{wt,uHz:HZ},vertexShader:`attribute vec3 aL;uniform float wt;varying vec3 w,l;varying float d;
void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
p=modelMatrix*p;l=aL;float e=1.-aL.x*aL.x;
if(aL.z>0.)p.y+=e*min(aL.z/4.,1.)*(sin(aL.y*.55-wt*3.6+aL.x*2.)*.55+sin(aL.y*1.3-wt*6.5-aL.x*5.)*.22);else p.y+=sin(p.x*.35+wt*1.7)*sin(p.z*.3-wt*1.4)*.6;
w=p.xyz;vec4 m=viewMatrix*p;d=-m.z;gl_Position=projectionMatrix*m;}`,
fragmentShader:`uniform float wt;uniform vec3 uHz;varying vec3 w,l;varying float d;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){bool fl=l.z>0.;float x=l.x;
vec2 p=fl?vec2(x*l.z,l.y):w.xz,adv=fl?vec2(0.,wt):vec2(sin(wt*.23),cos(wt*.19))*5.+wt*.35;
vec2 warp=vec2(ns(p*.18-adv*.35),ns(p*.18+9.-adv*.5));
float hot=ns((p-adv*6.)*vec2(.55,.2)+warp*2.),plate=ns((p-adv*2.4)*vec2(.3,.22)+warp*1.6);
float crust=smoothstep(.52,.64,plate+(fl?smoothstep(.45,1.,abs(x))*.45:smoothstep(.8,1.,abs(x))*.4));
float crack=1.-smoothstep(0.,.07,abs(ns((p-adv*2.4)*.9+warp*3.)-.5));
vec3 c=mix(vec3(.75,.09,0.),vec3(1.,.45,.02),smoothstep(.25,.6,hot));c=mix(c,vec3(1.,.9,.35),smoothstep(.62,.85,hot)*(1.-abs(x)*.6));
vec3 rock=vec3(.075,.045,.04)*(.6+ns(p*2.-adv*4.8));rock+=vec3(1.,.3,.02)*crack*.9;
c=mix(c,rock,crust);gl_FragColor=vec4(mix(c,uHz,smoothstep(700.,2800.,d)*.55),1.);}`});
const lavaGeo=(P,L,I)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aL',new THREE.Float32BufferAttribute(L,3));g.setIndex(I);return g};
function lavaPool(x,y,z,rr){const P=[],L=[],I=[],NR=rr>20?20:4,NA=rr>20?72:28;for(let i=0;i<=NR;i++)for(let j=0;j<=NA;j++){const a=j/NA*6.283,q=rr*i/NR;P.push(x+Math.cos(a)*q,y,z+Math.sin(a)*q);L.push(i/NR,0,0);if(i<NR&&j<NA){const b=i*(NA+1)+j;I.push(b,b+NA+1,b+1,b+1,b+NA+1,b+NA+2)}}const m=new THREE.Mesh(lavaGeo(P,L,I),lavaMat);m.frustumCulled=false;scene.add(m)}
{let inCut=()=>false,crystalStep=()=>{};const V=R[3],G=new THREE.Group();scene.add(G);
const holes=[];for(const[x,y,z,rr]of pools)if(rr>20)lavaPool(720,196,720,64);else holes.push([x,z,rr,2.4]);
const ends=[],rocks=[],paths=[];for(const{p,side}of FLOWS){const P=[],L=[],I=[];let len=0;p.forEach(([x,z,w,q],i)=>{const b=p[Math.min(i+1,p.length-1)],a=p[Math.max(i-1,0)];let dx=b[0]-a[0],dz=b[1]-a[1];const m=Math.hypot(dx,dz)||1;dx/=m;dz/=m;if(i)len+=Math.hypot(x-p[i-1][0],z-p[i-1][1]);
for(let e=-3;e<=3;e++){const u=e/3,px=x-dz*u*w,pz=z+dx*u*w;P.push(px,at(px,pz)+.35+(1-u*u)*.9,pz);L.push(u,len,w);if(i<p.length-1&&e<3){const n=i*7+e+3;I.push(n,n+7,n+1,n+1,n+7,n+8)}}
for(const e of[-1,1]){const o=w+1+hash(i,e+7)*2.5,rx=x-dz*e*o,rz=z+dx*e*o;rocks.push([rx,at(rx,rz),rz,1+hash(e+i,q)*2.2])}});
paths.push({pts:p.filter(v=>v[3]>=64).map(([x,z,w,q])=>[x,z,w*.85,2.4*sm((q-64)/26)]),big:true});if(side>=0){const e=p[p.length-1];ends.push(e);holes.push([e[0],e[1],11,3])}}
// ===== FONTE DA PEDRA DE FOGO E FENDAS =====
{const cy=at(V.x,V.z);holes.push([V.x,V.z,10,3.8]);add(cyl(3,3.4,6,8),0x2b2625,V.x,cy-2,V.z);
for(let i=0;i<30;i++){const a=i/30*6.283,x=V.x+Math.cos(a)*10.8,z=V.z+Math.sin(a)*10.8,m=add(B(2.3,1.3,1.5),i%2?0x3b3534:0x55504c,x+Math.cos(a)*.9,cy+.65,z+Math.sin(a)*.9);m.rotation.y=-a+1.571;if(i%5==0){add(B(1.2,2.6,1.2),0x222226,x,cy+1.3,z);add(B(.6,.6,.6),0xff8a2a,x,cy+2.9,z,{emissive:0xc04a00})}}
add(cyl(3,4.2,3,8),0x3b3534,V.x,cy+1.5,V.z);
// --- PEDRA DO FOGO ---
const Y=cy+8.3,U3={wt,uCam:{value:new THREE.Vector3()},uB:{value:1},uN:{value:14}};
const rough=(g,rx,ry,seed)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=(noise(x*2.3+seed+z,y*2.3-z)-.5)*.55+(noise(x*5+y*3,z*5+seed)-.5)*.22,sp=1+Math.max(0,noise(x*3.1+seed,z*3.1+y*2)-.62)*1.3,k=(1+n)*sp;p.setXYZ(i,(x+y*.16)*rx*k,y*ry*(1+n*.5)*(y>0?1.12:.92),(z-y*.07)*rx*k*.86)}g.computeVertexNormals();return g};
const NS='float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
const vs='varying vec3 o,nw,vw;void main(){o=position;vec4 w=modelMatrix*vec4(position,1.);vw=w.xyz;nw=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}';
const geo=rough(new THREE.IcosahedronGeometry(1,3),2.7,4.6,3);
// faces de trás: dão espessura
const back=new THREE.Mesh(geo,new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:U3,vertexShader:vs,fragmentShader:'uniform float uB;varying vec3 o,nw,vw;'+NS+'void main(){vec3 n=normalize(nw);float f=abs(dot(n,normalize(cameraPosition-vw)));vec3 c=mix(vec3(.22,.0,.01),vec3(.75,.16,.02),n3(o*1.3))*(.5+uB*.5)+pow(1.-f,3.)*vec3(.9,.35,.05);gl_FragColor=vec4(c,.55);}'}));
// frente: fogo calculado dentro do volume, visto através do cristal
const front=new THREE.Mesh(geo,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U3,vertexShader:vs,fragmentShader:`uniform float wt,uB,uN;uniform vec3 uCam;varying vec3 o,nw,vw;`+NS+`
void main(){vec3 n=normalize(nw),V=normalize(cameraPosition-vw),rd=normalize(o-uCam);rd=normalize(rd+n*-.12);
vec3 p=o,fire=vec3(0.);float trans=1.,st=7./uN;
for(int i=0;i<20;i++){if(float(i)>=uN)break;p+=rd*st;float h=(p.y+3.6)/7.6;if(h<0.||h>1.)continue;
vec3 q=p;q.x+=sin(p.y*1.3-wt*3.)*.35*h;q.z+=cos(p.y*1.1-wt*2.6)*.35*h;
float t=n3(q*vec3(1.5,.8,1.5)-vec3(0.,wt*2.6,0.))*.65+n3(q*3.4-vec3(0.,wt*5.,0.))*.35;
float d=clamp((1.75*(1.-h*.8)*uB-length(q.xz)+(t-.55)*2.6)*1.1,0.,1.)*smoothstep(0.,.12,h);
vec3 c=mix(vec3(.75,.04,0.),vec3(1.,.45,.02),smoothstep(.1,.55,d));c=mix(c,vec3(1.,.97,.7),smoothstep(.55,1.,d)*(1.-h*.6));
fire+=c*d*trans*st*1.15;trans*=1.-d*st*.55;}
float crack=1.-smoothstep(0.,.035,abs(n3(o*1.15+n3(o*2.7)*1.4)-.5));float inc=smoothstep(.78,.9,n3(o*3.8));
float fr=pow(1.-abs(dot(n,V)),2.5);vec3 R=reflect(-V,n);float spec=pow(max(dot(R,normalize(vec3(.4,.8,.3))),0.),30.)+pow(max(dot(R,normalize(vec3(-.6,.2,-.5))),0.),50.);
vec3 glass=mix(vec3(.35,.01,.02),vec3(.95,.38,.03),n3(o*.8+4.))*(.3+.3*abs(n.y));
vec3 c=glass*trans*.7+fire+crack*vec3(1.,.72,.22)*.55*uB+fr*mix(vec3(1.,.3,.05),vec3(1.,.82,.4),n3(o*2.))+spec*vec3(1.,.9,.7);
c*=1.-inc*.45;gl_FragColor=vec4(c,clamp(.62+fr*.35+(1.-trans)*.3+crack*.2,0.,1.));}`}));
[back,front].forEach((m,i)=>{m.position.set(V.x,Y,V.z);m.renderOrder=2+i;scene.add(m)});
const shardMat=new THREE.MeshPhongMaterial({color:0xa81e08,emissive:0x8a2402,specular:0xffd080,shininess:110,transparent:true,opacity:.82,flatShading:true});
for(let i=0;i<7;i++){const a=i*.9,m=new THREE.Mesh(rough(new THREE.IcosahedronGeometry(1,1),.55+hash(i,1)*.35,1.4+hash(i,2),i*9),shardMat);m.position.set(V.x+Math.cos(a)*2.3,cy+3.9+hash(i,3),V.z+Math.sin(a)*2.3);m.rotation.set(Math.sin(a)*.55,0,-Math.cos(a)*.55);scene.add(m)}
// base: degraus de rocha, faixa de runas elementais, garras de basalto e veios de lava subindo
add(cyl(3.7,4,.5,8),0x55504c,V.x,cy+3.05,V.z);
{const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');x.strokeStyle='#ffb040';x.lineWidth=5;for(let i=0;i<16;i++){const u=i*64+32;x.beginPath();x.arc(u,32,20,0,7);for(let k=0;k<3;k++){x.moveTo(u+(hash(i,k)-.5)*30,14);x.lineTo(u+(hash(k,i)-.5)*30,50)}x.stroke()}
const m=new THREE.Mesh(new THREE.CylinderGeometry(3.72,3.95,1,64,1,true),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));m.position.set(V.x,cy+2.1,V.z);scene.add(m)}
for(let i=0;i<6;i++){const a=i*1.047+.3;for(let k=0;k<6;k++){const u=k/5,q=4.3+Math.sin(u*2.6)*1.3-u*1.7,m=add(B(1.2-u*.8,1.3,1-u*.65),k%2?0x2b2625:0x3b3534,V.x+Math.cos(a)*q,cy+1.6+k*.95,V.z+Math.sin(a)*q);m.rotation.set(0,-a,Math.cos(u*2.6)*-.45+.2)}
const P=[],L=[],I=[],b=a+.52;for(let k=0;k<=10;k++){const u=k/10,q=4.45-u*1.05+Math.sin(k*2+i)*.08;for(const e of[-1,0,1]){P.push(V.x+Math.cos(b)*q-Math.sin(b)*e*.28,cy-.8+u*4.2,V.z+Math.sin(b)*q+Math.cos(b)*e*.28);L.push(e*.5,u*5,.2)}if(k<10)for(const e of[0,1]){const j=k*3+e;I.push(j,j+3,j+1,j+1,j+3,j+4)}}scene.add(new THREE.Mesh(lavaGeo(P,L,I),lavaMat))}
// brilho, partículas e luz
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(dot),color:0xff6a10,transparent:true,opacity:.3,blending:THREE.AdditiveBlending,depthWrite:false}));halo.position.set(V.x,Y,V.z);scene.add(halo);
const rise=cloud(120,0xff8a20,.3,true),orbit=cloud(90,0xffd060,.24,true),shardP=cloud(40,0xffb050,.7,true);
const l=new THREE.PointLight(0xff6a18,2,70,1.4);l.position.set(V.x,Y,V.z);scene.add(l);const lo=new THREE.PointLight(0xffa030,1,18);lo.position.set(V.x,cy+3.5,V.z+4.5);scene.add(lo);
crystalStep=s=>{const d=Math.hypot(cam.position.x-V.x,cam.position.z-V.z),share=[.4,.7,1][q],B0=.92+Math.sin(s*1.5)*.13+Math.sin(s*4.3)*.04+Math.sin(s*9.1)*.025;
U3.uB.value=B0;U3.uN.value=d>120?7:[10,14,18][q];front.updateMatrixWorld();U3.uCam.value.copy(cam.position);front.worldToLocal(U3.uCam.value);
halo.scale.setScalar(15*B0);halo.material.opacity=.12+night*.22;l.intensity=(1.3+night*1.2)*B0;lo.intensity=.8*B0;shardMat.emissiveIntensity=B0;
rise.visible=orbit.visible=shardP.visible=d<300;if(!rise.visible)return;
const fill=(c,n,fn)=>{const p=c.geometry.attributes.position;for(let i=0;i<n;i++)p.setXYZ(i,...fn(i));p.needsUpdate=true;c.geometry.setDrawRange(0,n*share|0)};
fill(rise,120,i=>{const u=(hash(i,1)+s*(.05+hash(i,2)*.08))%1,a=i*2.4+u*3,q=1+hash(i,3)*4.5*(.4+u);return[V.x+Math.cos(a)*q,cy+2+u*16,V.z+Math.sin(a)*q]});
fill(orbit,90,i=>{const a=i*2.4+s*(.35+hash(i,4)*.6)*(i%2?1:-1),q=3.9+hash(i,5)*1.8;return[V.x+Math.cos(a)*q,Y+(hash(i,6)-.5)*8+Math.sin(a*2+s)*.8,V.z+Math.sin(a)*q]});
fill(shardP,40,i=>{const T=2+hash(i,7)*2,c=(s+i*.37)/T,m=Math.floor(c),u=c-m,a=hash(i,m)*6.283,q=2.6+u*3;return[V.x+Math.cos(a)*q,Y+(hash(m,i)-.5)*7+u*2.5,V.z+Math.sin(a)*q]})};
solid.push([V.x,V.z,11.6]);
// caminho mais curto do centro até cada poço, desviando das casas
const S=4,X0=300,W0=170,dist=new Float32Array(W0*W0).fill(1e9),par=new Int32Array(W0*W0).fill(-1),pos=i=>[X0+(i%W0)*S,X0+(i/W0|0)*S],heap=[];
const push=(d,i)=>{let n=heap.length;heap.push([d,i]);while(n){const p=n-1>>1;if(heap[p][0]<=d)break;heap[n]=heap[p];n=p}heap[n]=[d,i]};
const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){let n=0;for(;;){let c=n*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=last[0])break;heap[n]=heap[c];n=c}heap[n]=last}return top};
const houses=frames.filter(F=>F.hw),cost=new Float32Array(W0*W0);
for(let i=0;i<W0*W0;i++){const[x,z]=pos(i);let c=1+noise(x/9,z/9)*1.6;if(houses.some(F=>Math.hypot(F.x-x,F.z-z)<F.hw+3))c+=60;if(TEMPLES.some(t=>Math.hypot(t.x-x,t.z-z)<t.r-8))c+=60;const vd=Math.hypot(x-720,z-720);if(vd<212)c+=(212-vd)*.6;if(wet[idx(Math.min(x,995),Math.min(z,995))])c+=25;cost[i]=c;
if(Math.hypot(x-V.x,z-V.z)<12){dist[i]=0;push(0,i)}}
while(heap.length){const[d,i]=pop();if(d>dist[i])continue;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const x=i%W0+a,z=(i/W0|0)+b;if(x<0||z<0||x>=W0||z>=W0)continue;const j=z*W0+x,nd=d+cost[j]*(a&&b?1.414:1);if(nd<dist[j]){dist[j]=nd;par[j]=i;push(nd,j)}}}
const t=TEMPLES[2],tl=Math.hypot(V.x-t.x,V.z-t.z),goals=[...ends,...pools.filter(p=>p[3]<20).map(p=>[p[0],p[2]]),[t.x+(V.x-t.x)/tl*24,t.z+(V.z-t.z)/tl*24]],done=new Set(),stones=[];
for(const[gx,gz]of goals){let i=Math.round((gz-X0)/S)*W0+Math.round((gx-X0)/S);const path=[[gx,gz]];while(i>=0){path.push(pos(i));if(done.has(i))break;done.add(i);i=par[i]}
if(path.length<3)continue;const sm3=path.map((p,k)=>k&&k<path.length-1?[(path[k-1][0]+2*p[0]+path[k+1][0])/4,(path[k-1][1]+2*p[1]+path[k+1][1])/4]:p);
const [lx,lz]=sm3[sm3.length-1],ld=Math.hypot(lx-V.x,lz-V.z);if(ld<14)sm3.push([V.x+(lx-V.x)/ld*9,V.z+(lz-V.z)/ld*9]);
const pts=[];for(let k=0;k<sm3.length-1;k++){const[ax,az]=sm3[k],[bx,bz]=sm3[k+1],st=Math.ceil(Math.hypot(bx-ax,bz-az)/1.6)||1;for(let q=k?1:0;q<=st;q++){const x=ax+(bx-ax)*q/st,z=az+(bz-az)*q/st;pts.push([x,z,.95+noise(x/7,z/7)*.9,1.1+noise(x/11+5,z/11)*.9])}}
paths.push({pts})}
// ===== RANHURAS ESCAVADAS: recorte + paredes de basalto + lava no fundo =====
const cv=document.createElement('canvas');cv.width=cv.height=2048;const cx=cv.getContext('2d'),K=2048/700;cx.fillStyle='#000';cx.fillRect(0,0,2048,2048);cx.strokeStyle=cx.fillStyle='#fff';cx.lineCap='round';
const fCS=16,fGW=44,fGrid=Array.from({length:fGW*fGW},()=>[]);
const fPut=(x0,z0,x1,z1,r,it)=>{const i0=clamp(Math.floor((Math.min(x0,x1)-r-300)/fCS),0,fGW-1),i1=clamp(Math.floor((Math.max(x0,x1)+r-300)/fCS),0,fGW-1),j0=clamp(Math.floor((Math.min(z0,z1)-r-300)/fCS),0,fGW-1),j1=clamp(Math.floor((Math.max(z0,z1)+r-300)/fCS),0,fGW-1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)fGrid[j*fGW+i].push(it)};
const WP=[],WC=[],col=new THREE.Color(),H3=[0x4a4240,0x2b2524,0x3a1d14,0xb8430c];
const quad=(a,b,c,d,ca,cb)=>{for(const[v,l]of[[a,ca],[b,ca],[c,cb],[a,ca],[c,cb],[d,cb]]){WP.push(...v);col.set(H3[l]).multiplyScalar(.7+hash(v[0]*3,v[2]*3+v[1])*.6);WC.push(col.r,col.g,col.b)}};
const inHole=(x,z)=>holes.some(h=>Math.hypot(x-h[0],z-h[1])<h[2]-.3);
for(const{pts,big}of paths){const P=[],L=[],I=[];let len=0,prev=null,n=0;
pts.forEach(([x,z,w,dp],k)=>{const b=pts[Math.min(k+1,pts.length-1)],a=pts[Math.max(k-1,0)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/m,dz=(b[1]-a[1])/m;if(k)len+=Math.hypot(x-pts[k-1][0],z-pts[k-1][1]);
if(inHole(x,z)||(!big&&roadW[idx(x,z)]>.5)){prev=null;return}
const y0=at(x,z),fy=y0-dp,cur=[-1,1].map(e=>{const v=(o,y)=>{const j=o+(hash(k*e,o*7)-.5)*w*.22;return[x-dz*e*j,y,z+dx*e*j]},px=x-dz*e*(w+1),pz=z+dx*e*(w+1);return[[px,at(px,pz)+.06,pz],v(w,y0+.22+hash(k,e)*.3),v(w*.8,y0-dp*.55),v(w*.66,fy-.1)]});
for(const e of[-1,0,1]){P.push(x-dz*e*w*.72,fy+.22+(e?0:.12),z+dx*e*w*.72);L.push(e*.72,len,big?w:1.4)}
if(prev){for(let s2=0;s2<2;s2++){quad(prev[s2][0],cur[s2][0],cur[s2][1],prev[s2][1],0,0);quad(prev[s2][1],cur[s2][1],cur[s2][2],prev[s2][2],1,2);quad(prev[s2][2],cur[s2][2],cur[s2][3],prev[s2][3],2,3)}
for(const c of[0,1]){const q=(n-1)*3+c;I.push(q,q+3,q+1,q+1,q+3,q+4)}const p0=pts[k-1],fy0=at(p0[0],p0[1])-p0[3];fPut(p0[0],p0[1],x,z,Math.max(p0[2],w)+.5,[0,p0[0],p0[1],x,z,p0[2],w,fy0+.22,fy+.22]);cx.lineWidth=(p0[2]+w)*K*.98;cx.beginPath();cx.moveTo((p0[0]-300)*K,(p0[1]-300)*K);cx.lineTo((x-300)*K,(z-300)*K);cx.stroke()}
prev=cur;n++});
if(I.length){const m=new THREE.Mesh(lavaGeo(P,L,I),lavaMat);m.frustumCulled=false;scene.add(m)}}
for(const[x,z,rr,dp]of holes){const floor=Math.min(at(x,z),at(x+rr,z),at(x-rr,z),at(x,z+rr),at(x,z-rr))-dp,N2=Math.max(24,rr*5|0);let prev=null;
fPut(x,z,x,z,rr+.5,[1,x,z,rr,floor+.3]);
cx.beginPath();cx.arc((x-300)*K,(z-300)*K,rr*K,0,7);cx.fill();lavaPool(x,floor+.3,z,rr);
const mouth=(px,pz)=>paths.some(p=>p.pts.some(v=>Math.hypot(v[0]-px,v[1]-pz)<v[2]+.4));
for(let i=0;i<=N2;i++){const a=i/N2*6.283,j=1+(hash(i%N2,rr)-.5)*.12,v=(q,y)=>[x+Math.cos(a)*q,y,z+Math.sin(a)*q],ox=x+Math.cos(a)*rr,oz=z+Math.sin(a)*rr,top=at(ox,oz),o=x+Math.cos(a)*(rr+1.2),o2=z+Math.sin(a)*(rr+1.2);
const cur=[[o,at(o,o2)+.06,o2],v(rr*.98,top+.25+hash(i%N2,3)*.4),v(rr*.93*j,(top+floor)/2),v(rr*.86,floor)];
if(prev&&!mouth(ox,oz)){quad(prev[0],cur[0],cur[1],prev[1],0,0);quad(prev[1],cur[1],cur[2],prev[2],1,2);quad(prev[2],cur[2],cur[3],prev[3],2,3)}prev=cur}}
{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(WP,3));g.setAttribute('color',new THREE.Float32BufferAttribute(WC,3));const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));m.frustumCulled=false;scene.add(m)}
const ct=new THREE.CanvasTexture(cv);ct.flipY=false;ct.generateMipmaps=false;ct.minFilter=THREE.LinearFilter;CUT.value=ct;
const px=cx.getImageData(0,0,2048,2048).data;inCut=(x,z)=>{const u=(x-300)*K|0,v=(z-300)*K|0;return u>=0&&v>=0&&u<2048&&v<2048&&px[(v*2048+u)*4]>100};
CUT_FLOORS.push((x,z)=>{if(x<300||z<300||x>1000||z>1000)return null;const i=Math.floor((x-300)/fCS),j=Math.floor((z-300)/fCS);if(i<0||j<0||i>=fGW||j>=fGW)return null;const list=fGrid[j*fGW+i];if(!list.length)return null;let out=null;for(const it of list){if(it[0]){if(Math.hypot(x-it[1],z-it[2])<it[3]){const h=it[4];if(out===null||h<out)out=h}}else{const[,ax,az,bx,bz,aw,bw,af,bf]=it,dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t),w=mix(aw,bw,t);if(d<w*.98){const h=mix(af,bf,t);if(out===null||h<out)out=h}}}return out});
for(const[x,y,z]of stones)rocks.push([x,y,z,.6])}
for(let i=0;i<420;i++){const a=i*2.4,q=70+hash(i,4)*165,x=720+Math.cos(a)*q,z=720+Math.sin(a)*q;if(FLOWS.every(f=>f.p.every(p=>Math.hypot(p[0]-x,p[1]-z)>p[2]+4))&&TEMPLES.every(t=>Math.hypot(t.x-x,t.z-z)>t.r))rocks.push([x,at(x,z),z,1+hash(i,5)*4])}
const rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshPhongMaterial({color:0x26211f,shininess:25,specular:0x552211,flatShading:true}),rocks.length),o=new THREE.Object3D();
rocks.forEach(([x,y,z,v],i)=>{o.position.set(x,y,z);o.rotation.set(i,i*2,i*3);o.scale.set(v,v*.65,v);o.updateMatrix();rm.setMatrixAt(i,o.matrix)});rm.frustumCulled=false;scene.add(rm);
// casas de basalto: três variações, todas com porta funcional
const torches=[];
frames.filter(F=>F.hw&&Math.hypot(F.x-V.x,F.z-V.z)<330).forEach((F,i)=>{const g=group(F),{hw,hd,h}=F,ST=0x3b3534,ST2=0x55504c,W1=0x33231a,IR=0x222226,p=(w,ht,d,c,x,y,z,o)=>part(F,g,w,ht,d,c,x,y,z,false,o),wx=1.2+(hw-1.2)/2;
for(const k of[-1,1]){for(let q=0;q<h/.8;q++){const l=q%2?1.1:.65;p(l,.7,.6,q%3?ST2:ST,k*(hw-l/2+.15),.4+q*.8,hd+.1)}
p(hw-1.2,.9,.45,ST,k*wx,.45,hd+.3);p(2,.25,.5,ST2,k*wx,3.25,hd+.35);p(2,.2,.55,ST2,k*wx,1.6,hd+.4);for(const e of[-.35,.35])p(.08,1.4,.1,IR,k*wx+e,2.4,hd+.35);p(1.4,.08,.1,IR,k*wx,2.4,hd+.36);
p(.55,3.4,.6,ST2,k*1.5,1.7,hd+.25);p(1.1,.45,.6,ST2,k*.95,3.65,hd+.25).rotation.z=-k*.4;torches.push(toW(F,k*2.05,hd+.75).concat(F.y+2.7));p(.12,.8,.12,IR,k*2.05,2.15,hd+.62).rotation.x=.35;p(.4,.22,.4,IR,k*2.05,2.55,hd+.75)}
p(.7,.55,.7,ST2,0,3.95,hd+.25);p(3.6,.2,1.3,ST,0,.05,hd+.9);p(3,.2,.9,ST2,0,.2,hd+.7);p(hw*2+.6,.4,.5,W1,0,h-.15,hd+.3);for(let y=4.6;y<h-1;y+=2.4)p(hw*2+.3,.22,.25,W1,0,y,hd+.3);
p(1.3,4,1.3,ST,-hw*.6,h+2.5,-hd*.3);p(1.7,.35,1.7,ST2,-hw*.6,h+4.6,-hd*.3);
if(i%3==0&&h>=7.5){p(hw*1.3,.25,1.3,W1,0,4.7,hd+.9);p(hw*1.3,.14,.14,IR,0,5.8,hd+1.5);for(let q=0;q<9;q++)p(.1,1.1,.1,IR,hw*1.3*(q/8-.5),5.25,hd+1.5);p(1.2,1.6,.2,0xffb45a,0,5.7,hd+.28,{emissive:0x994a10})}
if(i%3==1){p(2.2,h+2,2.2,ST2,hw+1.1,(h+2)/2,-hd+1.2);for(let q=0;q<3;q++)p(2.6-q*.8,.7,2.6-q*.8,W1,hw+1.1,h+2.3+q*.7,-hd+1.2);p(.6,.9,.1,0xffb45a,hw+1.1,h,-hd+2.35,{emissive:0x994a10})}
if(i%3==2){for(const k of[-1,1])p(.35,3.4,.35,ST2,k*(hw-.4),1.7,hd+1.8);p(hw*2,.25,2.2,W1,0,3.55,hd+1.2).rotation.x=.18}
instance(g)});
// ruas de lajes, tochas de rua, arbustos secos
for(let i=0;i<260;i++){const q=i<100?22:46,a=i*(i<100?.0628:.0393),x=V.x+Math.cos(a)*q+(hash(i,1)-.5)*3,z=V.z+Math.sin(a)*q+(hash(i,2)-.5)*3;if(!free(x,z,.5)||inCut(x,z))continue;const m=add(B(2+hash(i,3),.14,1.6),0x514b47,x,at(x,z)+.08,z);m.rotation.y=-a;G.add(m)
if(i%20==0){const y=at(x,z),m2=add(B(.25,3,.25),0x222226,x,y+1.5,z);G.add(m2);torches.push([x,z,y+3.1])}}
for(let i=0;i<500;i++){const a=i*2.4,q=20+hash(i,6)*150,x=V.x+Math.cos(a)*q,z=V.z+Math.sin(a)*q;if(!free(x,z,1.5)||inCut(x,z))continue;const m=add(B(.07,.5+hash(i,7),.07),i%3?0x8a6a30:0x3a2a20,x,at(x,z)+.3,z);m.rotation.set(Math.sin(i)*.7,i,Math.cos(i*3)*.7);G.add(m)}
instance(G);

// ========== 10-temples.js ==========
// ===== Templos =====
// Arquivo: js/10-temples.js

// ===== TEMPLOS =====
const BAS=0x3b3534,BAS2=0x55504c,MET=0x8a6a30,DK=0x222226,glowO={emissive:0xc04a00};
const sign=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#ff9a30';x.lineWidth=6;x.beginPath();x.arc(64,64,56,0,7);x.stroke();x.beginPath();x.moveTo(68,18);x.quadraticCurveTo(108,70,86,96);x.quadraticCurveTo(64,118,42,96);x.quadraticCurveTo(26,70,52,52);x.quadraticCurveTo(66,70,68,18);x.fill();return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true})})();
TEMPLES.forEach((t,n)=>{const F=Fr(t.x,t.z,Math.atan2(V.x-t.x,V.z-t.z),t.y);F.y=t.y;const g=group(F);
const p=(w,h,d,c,x,y,z,hard,o)=>part(F,g,w,h,d,c,x,y,z,hard,o),M=(geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat(c,o));m.position.set(x,y,z);g.add(m);return m},fire=(x,y,z)=>{const[wx,wz]=toW(F,x,z);torches.push([wx,wz,F.y+y])};
const emblem=(x,y,z,k)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(k,k),sign);m.position.set(x,y,z);g.add(m)};
const column=(x,z,y,h,rr)=>{p(rr*3,.8,rr*3,BAS2,x,y+.4,z);M(cyl(rr*.82,rr,h,10),BAS,x,y+h/2,z,undefined);for(const q of[.2,.55,.9])M(cyl(rr*1.08,rr*1.08,.35,10),q==.55?0xff8a2a:MET,x,y+h*q,z,q==.55?glowO:undefined);p(rr*3,.8,rr*3,BAS2,x,y+h+.4,z);F.walls.push({x,z,hw:rr,hd:rr,y0:F.y,y1:F.y+y+h,on:true})};
const brazier=(x,y,z)=>{M(cyl(.3,.6,2.2,8),DK,x,y+1.1,z);M(cyl(1.5,.7,1,12),MET,x,y+2.6,z);for(const[a,b]of[[0,0],[.6,.3],[-.5,.4],[0,-.6]])fire(x+a,y+3,z+b)};
// pódio com escadaria de verdade: hw, hd, altura
const podium=(hw,hd,H,sw)=>{const run=H*1.8;p(hw*2,H,hd*2,BAS,0,H/2,0);p(hw*2+1,.5,hd*2+1,BAS2,0,H-.2,0);const ns=Math.ceil(H/.4);for(let i=0;i<ns;i++){const top=H*(1-(i+.5)/ns);p(sw*2,top,run/ns+.05,i%2?BAS:BAS2,0,top/2,hd+(i+.5)*run/ns)}
for(const k of[-1,1]){p(1.4,H+.8,run,BAS2,k*(sw+.7),(H+.8)/2,hd+run/2);brazier(k*(sw+.7),H+.6,hd+run-.8)}
F.floors.push((x,z)=>Math.abs(x)<=hw&&Math.abs(z)<=hd?H:Math.abs(x)<sw&&z>hd&&z<hd+run?H*(1-(z-hd)/run):null);F.in=(x,z)=>Math.abs(x)<hw*.6&&z<hd*.35&&z>-hd*.7};
const crystal=(x,y,z,k)=>{const m=M(gem(k),0xff8a2a,x,y,z,glowO);m.scale.y=2.2};
const dragon=(x,y,z,k)=>{for(let i=0;i<16;i++){const u=i/15,v=(1.25-u*.9),m=M(new THREE.DodecahedronGeometry(v,0),BAS2,x+Math.sin(u*7)*1.8*k,y+1+Math.pow(1-u,2)*6,z-u*7+2);if(i%2)M(new THREE.ConeGeometry(.22,1,4),MET,m.position.x,m.position.y+v,m.position.z)}
const hx=x,hy=y+7.6,hz=z+2.6;p(1.7,1.3,2.4,BAS2,hx,hy,hz);p(1.3,.4,2,BAS,hx,hy-1.1,hz+.4);for(const e of[-1,1]){M(new THREE.ConeGeometry(.25,2,5),MET,hx+e*.6,hy+1.3,hz-.8).rotation.x=-.8;p(.3,.3,.15,0xffb030,hx+e*.55,hy+.25,hz+1.22,false,glowO);
for(let j=0;j<4;j++){const w=p(.25,4.6-j*.8,.3,BAS,x+e*(1.2+j*1.3),y+7.6-j*.3,z-1);w.rotation.z=-e*(.5+j*.28);p(1.3,3.2-j*.6,.1,0x5a2018,x+e*(1.5+j*1.25),y+6.2-j*.2,z-1.1)}}};
if(n==0){podium(22,18,4,8);for(const k of[-1,1])for(let i=0;i<3;i++)column(k*(5+i*6.5),14,4,17,1.3);
p(1,17,22,BAS,-16,12.5,-4,true);p(1,17,22,BAS,16,12.5,-4,true);p(32,17,1,BAS,0,12.5,-15,true);for(const k of[-1,1]){p(11,17,1,BAS,k*10.5,12.5,7,true);p(1.2,11,1.4,MET,k*5.2,9.5,7.3);p(2.6,6,.3,0xffb45a,k*11,12,7.7,false,{emissive:0x994a10});for(let y=6;y<20;y+=3.5)p(11,.4,.4,BAS2,k*10.5,y,7.7);
p(7,34,7,BAS2,k*19,21,-13,true);for(const y of[14,24,34])p(8,.9,8,MET,k*19,y,-13);M(new THREE.ConeGeometry(5,12,4),BAS,k*19,44,-13).rotation.y=.785;crystal(k*19,53,-13,1.6);dragon(k*13,4,15,k);p(3,9,.15,0x9a2a18,k*7,15,14+1.9);emblem(k*7,16,16.1,2.4)}
p(11,4,1.6,BAS2,0,17,7.2);emblem(0,17,8.2,4.4);for(const[w,d,y]of[[40,34,22.2],[31,26,25.6],[21,18,29],[12,11,32.4]]){p(w,2.2,d,BAS,0,y,-1);p(w+1.5,.6,d+1.5,MET,0,y+1.3,-1);for(const k of[-1,1])for(const e of[-1,1])M(new THREE.ConeGeometry(.8,4,5),BAS2,k*w/2,y+3,-1+e*d/2)}
M(cyl(2,4,14,8),BAS2,0,41,-1);crystal(0,55,-1,3.4);p(8,1.6,3,BAS2,0,4.8,-11,true);crystal(0,8,-11,1);for(const k of[-1,1])brazier(k*8,4,-9)}
if(n==1){podium(11,11,2,4);for(let i=0;i<8;i++){const a=i*.785+.393;column(Math.cos(a)*9,Math.sin(a)*9,2,8,.8)}M(new THREE.TorusGeometry(9,1,6,8),BAS2,0,11.2,0).rotation.set(1.571,0,.393);
M(new THREE.SphereGeometry(9,8,6,0,6.29,.3,1.27),BAS,0,11.4,0,{side:THREE.DoubleSide});M(new THREE.TorusGeometry(2.7,.4,6,8),MET,0,20,0).rotation.x=1.571;
p(4,1.4,2.4,BAS2,0,2.7,-4,true);brazier(0,3.4,-4);for(const k of[-1,1]){const[x,z]=toW(F,k*6,-2);M(cyl(1.6,1.9,1.2,10),BAS2,k*6,2.6,-2);lavaPool(x,F.y+3.3,z,1.4)}emblem(0,9.6,8.4,3)}
if(n==2){podium(13,12,5,5);for(let i=0;i<34;i++){const a=2.3+i/33*4.8,q=15+hash(i,2)*5,h=8+hash(i,4)*18*(1-Math.abs(i-17)/22);M(cyl(1.5,1.7,h,6),i%3?BAS:BAS2,Math.cos(a)*q,h/2,Math.sin(a)*q)}
for(const k of[-1,1]){column(k*7,8,5,12,1.2);crystal(k*7,21,8,1.3);crystal(k*9,7,-8,1.8);M(new THREE.TorusGeometry(.5,.12,4,10),DK,k*6,16,8)}for(let i=0;i<12;i++)for(const k of[-1,1])M(new THREE.TorusGeometry(.4,.1,4,8),DK,k*(5.8-i*.45),16.2-Math.sin(i/11*1.57)*2,8).rotation.y=i%2*1.571;
p(16,2,2.5,BAS2,0,18,8);emblem(0,18,9.3,3);M(cyl(.3,1.4,1.8,10),MET,0,15.6,8);p(5,1.5,3,BAS2,0,5.7,-6,true);crystal(0,10,-6,1.5);
for(let i=0;i<20;i++){const a=i*.314;if(Math.sin(a)>.7)continue;const[x,z]=toW(F,Math.cos(a)*24,Math.sin(a)*22);lavaPool(x,at(x,z)+.5,z,4)}}
instance(g);frames.push(F)});
// chamas: um só shader, inclinado pelo vento
const fg=new THREE.PlaneGeometry(.9,1.7).translate(0,.7,0),fm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{wt,uD:breeze.uD},
vertexShader:'uniform float wt;uniform vec3 uD;varying vec2 v;varying float s;void main(){v=uv;s=instanceMatrix[3].x*.37+instanceMatrix[3].z*.71;vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float h=uv.y*uv.y;vec4 b=viewMatrix*vec4(uD.x*uD.z*.35,0.,uD.y*uD.z*.35,0.);c.xy+=position.xy*vec2(1.,.9+.2*sin(wt*7.+s));c.xyz+=b.xyz*h;c.x+=sin(wt*9.+s+uv.y*5.)*.07*uv.y;gl_Position=projectionMatrix*c;}',
fragmentShader:`uniform float wt;varying vec2 v;varying float s;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){float n=ns(vec2(v.x*5.+s,v.y*4.-wt*5.))*.65+ns(vec2(v.x*11.,v.y*9.-wt*9.+s))*.35;float x=(v.x-.5)*2.+(n-.5)*v.y*1.3;
float body=(1.-smoothstep(.2,.85,abs(x)/(1.05-v.y*.85)))*smoothstep(0.,.18,v.y)*(1.-smoothstep(.35,1.,v.y+(.55-n)*.7));
vec3 c=mix(vec3(.9,.1,.0),vec3(1.,.55,.05),smoothstep(.15,.6,body));c=mix(c,vec3(1.,.95,.6),smoothstep(.65,1.,body)*(1.-v.y));gl_FragColor=vec4(c,body);}`});
const fl=new THREE.InstancedMesh(fg,fm,torches.length);torches.forEach(([x,z,y],i)=>{o.position.set(x,y,z);o.rotation.set(0,0,0);o.scale.set(1,1,1);o.updateMatrix();fl.setMatrixAt(i,o.matrix)});fl.frustumCulled=false;scene.add(fl);
const spark=cloud(360,0xff9a30,.18,true),ash=cloud(300,0x8a827c,.3),plume=cloud(110,0x3a302e,45);plume.material.opacity=.3;
const lights=[0,1,2].map(()=>{const l=new THREE.PointLight(0xff7a24,0,22,1.6);scene.add(l);return l}),glow=new THREE.PointLight(0xff5a10,2,200);glow.position.set(720,at(720,720)+30,720);scene.add(glow);
const red=new THREE.Color(0x7a3426);let near=[],tick=9;
const bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,6,0,6.29,0,1.571),lavaMat,28),burst=cloud(280,0xffc040,1.5,true),bo=new THREE.Object3D();bub.frustumCulled=false;scene.add(bub);
globalThis.fire=(t,dt)=>{crystalStep(t/1000);{const s=t/1000,bp=burst.geometry.attributes.position;for(let i=0;i<28;i++){const T=1.6+hash(i,11)*2,cy=(s+i*.83)/T,m=Math.floor(cy),u=cy-m,a=hash(i,m)*6.283,q=Math.sqrt(hash(m,i))*52,x=720+Math.cos(a)*q,z=720+Math.sin(a)*q,v=u<.8?u/.8*(1.2+hash(m,i+3)*3):.001;bo.position.set(x,196,z);bo.scale.set(v,v*.8,v);bo.updateMatrix();bub.setMatrixAt(i,bo.matrix);
const e=Math.max(0,(u-.8)/.2);for(let k=0;k<10;k++){const b=k*.63+i,d=e*(3+hash(k,i)*7);bp.setXYZ(i*10+k,x+Math.cos(b)*d,e?196+Math.sin(e*3.14)*(4+hash(i,k)*(i%7?8:30)):-50,z+Math.sin(b)*d)}}bub.instanceMatrix.needsUpdate=bp.needsUpdate=true}const s=t/1000,c=walk?hero:focus,dist=Math.hypot(c.x-V.x,c.z-V.z),k=clamp(1.3-dist/420,0,1),share=[.4,.7,1][q];
HZ.value.lerp(red,k*.5);ZE.value.lerp(red,k*.25);fog.color.copy(HZ.value);scene.background.copy(HZ.value);
for(let i=0;i<110;i++){const u=(i/110+s*.025)%1,a=i*2.4,rr=12+u*70;plume.geometry.attributes.position.setXYZ(i,720+Math.cos(a)*rr*hash(i,1)+u*u*130,at(720,720)+34+u*260,720+Math.sin(a)*rr*hash(i,2)+u*u*60)}plume.geometry.attributes.position.needsUpdate=true;
const on=dist<330;spark.visible=ash.visible=fl.visible=on;lights.forEach(l=>l.visible=true);
if(!on){lights.forEach(l=>l.intensity=0);return}
tick+=dt;if(tick>.4){tick=0;near=torches.slice().sort((a,b)=>Math.hypot(a[0]-c.x,a[1]-c.z)-Math.hypot(b[0]-c.x,b[1]-c.z)).slice(0,60)}
lights.forEach((l,i)=>{const p=near[i];if(!p)return;l.position.set(p[0],p[2]+.5,p[1]);l.intensity=(.5+.9*night)*(1+Math.sin(s*11+i*2)*.1+Math.sin(s*23+i)*.07)});
const sp=spark.geometry.attributes.position;for(let i=0;i<360;i++){const p=near[i%60]||[V.x,V.z,0],u=(hash(i,3)+s*(.4+hash(i,4)*.5))%1;sp.setXYZ(i,p[0]+Math.sin(u*7+i)*.4*u+breeze.uD.value.x*u*u*2,p[2]+.3+u*3,p[1]+Math.cos(u*6+i)*.4*u+breeze.uD.value.y*u*u*2)}sp.needsUpdate=true;spark.geometry.setDrawRange(0,360*share|0);
const as=ash.geometry.attributes.position;for(let i=0;i<300;i++){const u=(hash(i,8)+s*.02)%1;as.setXYZ(i,c.x+((hash(i,9)*80+s*2*breeze.uD.value.x)%80+80)%80-40,c.y+20*(1-u),c.z+((hash(i,10)*80+s*2*breeze.uD.value.y)%80+80)%80-40)}as.needsUpdate=true;ash.geometry.setDrawRange(0,300*share|0)}}

// ========== 11-water-village.js ==========
// ===== Aldeia da Maré =====
// Arquivo: js/11-water-village.js

// ===== ALDEIA DA MARÉ =====
{const Vx=-460,Vz=-460,G=new THREE.Group();scene.add(G);const PEARL=0xeee8d8,STN=0xb9c8cf,BLUE=0x2f6f9a,SIL=0xd5dde0;
const bx=(w,h,d,c,x,y,z,ry=0,o)=>{const m=add(B(w,h,d),c,x,y,z,o);m.rotation.y=ry;G.add(m);return m},ms=(g,c,x,y,z,o)=>add(g,c,x,y,z,o);
// água: rasa turquesa, funda azul, ondas e espuma na margem
const aqua=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{wt,uHz:HZ},vertexShader:'attribute vec3 aL;uniform float wt;varying vec3 w,l;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*.4+wt*1.4)*sin(p.z*.5-wt*1.1)*.08;w=p.xyz;l=aL;gl_Position=projectionMatrix*viewMatrix*p;}',
fragmentShader:`uniform float wt;uniform vec3 uHz;varying vec3 w,l;
void main(){vec2 p=l.z>0.?vec2(l.x*l.z,l.y-wt*2.2):w.xz+vec2(wt*.6,wt*.3);
float a=sin(p.x*.9+sin(p.y*.6))*sin(p.y*1.1+sin(p.x*.7-wt)),b=sin((p.x+p.y)*2.3+wt*2.)*sin((p.x-p.y)*1.9-wt);
float e=abs(l.x),shal=l.z>0.?.5:smoothstep(.35,1.,e);vec3 n=normalize(vec3(a*.18,1.,b*.14)),V=normalize(cameraPosition-w);float fr=pow(1.-max(dot(n,V),0.),3.);
vec3 c=mix(vec3(.01,.16,.34),vec3(.12,.72,.7),shal);c=mix(c,uHz,fr*.75)+pow(max(dot(reflect(-V,n),normalize(vec3(-.4,.7,.5))),0.),90.)*.9;
float foam=smoothstep(.9,1.,e+.04*sin(wt*1.5+p.x*.6+p.y*.4)+b*.02);c=mix(c,vec3(.93,.98,1.),foam*.8);
gl_FragColor=vec4(c,mix(.92,.5,shal)+foam*.4+fr*.2);}`});
const disc=(x,y,z,rr)=>{const P=[],L=[],I=[];for(let i=0;i<=12;i++)for(let j=0;j<=72;j++){const a=j/72*6.283,q=rr*i/12;P.push(x+Math.cos(a)*q,y,z+Math.sin(a)*q);L.push(i/12,0,0);if(i<12&&j<72){const b=i*73+j;I.push(b,b+73,b+1,b+1,b+73,b+74)}}const m=new THREE.Mesh(lavaGeo(P,L,I),aqua);scene.add(m)};
disc(-640,3.62,-260,76);
// canais escavados: anel e quatro ramais
const cv=document.createElement('canvas');cv.width=cv.height=1024;const cx=cv.getContext('2d'),K=1024/400;cx.fillStyle='#000';cx.fillRect(0,0,1024,1024);cx.strokeStyle='#fff';cx.lineCap='round';
const cCS=16,cGW=26,cGrid=Array.from({length:cGW*cGW},()=>[]);
const cPut=(x0,z0,x1,z1,r,it)=>{const i0=clamp(Math.floor((Math.min(x0,x1)-r+660)/cCS),0,cGW-1),i1=clamp(Math.floor((Math.max(x0,x1)+r+660)/cCS),0,cGW-1),j0=clamp(Math.floor((Math.min(z0,z1)-r+660)/cCS),0,cGW-1),j1=clamp(Math.floor((Math.max(z0,z1)+r+660)/cCS),0,cGW-1);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)cGrid[j*cGW+i].push(it)};
const ring=[...Array(73)].map((_,i)=>[Vx+Math.cos(i/72*6.283)*27,Vz+Math.sin(i/72*6.283)*27]);
for(const path of[ring,...[...CAN,[AQ[1],[-460+(AQ[1][0]+460)*.62,-460+(AQ[1][1]+460)*.62]]].map(([a,b])=>[...Array(48)].map((_,i)=>[mix(a[0],b[0],i/47),mix(a[1],b[1],i/47)]))]){const P=[],L=[],I=[];let len=0,prev;
path.forEach(([x,z],i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/m,dz=(b[1]-a[1])/m,y=Math.max(at(x,z),4.3),w=1.8+noise(x/9,z/9)*.8;if(i)len+=Math.hypot(x-a[0],z-a[1]);
for(const e of[-1,0,1]){P.push(x-dz*e*w,y-.8,z+dx*e*w);L.push(e*.8,len,w)}if(i<path.length-1){const q=i*3;for(const c of[0,1])I.push(q+c,q+c+3,q+c+1,q+c+1,q+c+3,q+c+4)}
if(prev){const[px,pz,py]=prev,mx=(x+px)/2,mz=(z+pz)/2,my=(y+py)/2,l=Math.hypot(x-px,z-pz)+.25,ry=Math.atan2(x-px,z-pz);for(const e of[-1,1]){bx(.5,2.3,l,STN,mx-dz*e*2.35,my-1.05,mz+dx*e*2.35,ry);bx(.9,.3,l,PEARL,mx-dz*e*2.6,my+.14,mz+dx*e*2.6,ry)}bx(4.6,.3,l,BLUE,mx,my-1.9,mz,ry);
cPut(px,pz,x,z,2.5,[px,pz,x,z,2.35,my-1.75]);
cx.lineWidth=4.8*K;cx.beginPath();cx.moveTo((px+660)*K,(pz+660)*K);cx.lineTo((x+660)*K,(z+660)*K);cx.stroke()}prev=[x,z,y]});
scene.add(new THREE.Mesh(lavaGeo(P,L,I),aqua))}
const ct=new THREE.CanvasTexture(cv);ct.flipY=false;ct.generateMipmaps=false;ct.minFilter=THREE.LinearFilter;CUT2.value=ct;
CUT_FLOORS.push((x,z)=>{if(x<-660||z<-660||x>-260||z>-260)return null;const i=Math.floor((x+660)/cCS),j=Math.floor((z+660)/cCS);if(i<0||j<0||i>=cGW||j>=cGW)return null;const list=cGrid[j*cGW+i];if(!list.length)return null;let out=null;for(const[ax,az,bx,bz,hw,fy]of list){const dx=bx-ax,dz=bz-az,l2=dx*dx+dz*dz||1,t=clamp(((x-ax)*dx+(z-az)*dz)/l2,0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t);if(d<hw&&(out===null||fy<out))out=fy}return out});
const stream=(parent,pts,w)=>{const P=[],L=[],I=[];let len=0;pts.forEach(([x,y,z],i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[2]-a[2])||1,dx=(b[0]-a[0])/m,dz=(b[2]-a[2])/m;if(i)len+=Math.hypot(x-a[0],y-a[1],z-a[2]);
for(const e of[-1,0,1]){P.push(x-dz*e*w/2,y+(e?0:.15),z+dx*e*w/2);L.push(e*.85,len,w/2)}if(i<pts.length-1){const q=i*3;for(const c of[0,1])I.push(q+c,q+c+3,q+c+1,q+c+1,q+c+3,q+c+4)}});const m=new THREE.Mesh(lavaGeo(P,L,I),aqua);parent.add(m)};
// pontes em arco
const arch=(x,y,z,ry,rr,c,thick)=>{const m=ms(new THREE.TorusGeometry(rr,thick,6,20,Math.PI),c,x,y,z);m.rotation.y=ry;return m};
const bridge=(x,z,dirx,dirz,v)=>{const y=at(x,z),ry=Math.atan2(dirx,dirz),bw=4+v;bx(bw,.3,7,PEARL,x,y+.12,z,ry);const F=Fr(x,z,ry,y+.27);F.in=()=>false;F.floors.push((lx,lz)=>Math.abs(lx)<=bw/2+.3&&Math.abs(lz)<=3.8?0:null);frames.push(F);for(const e of[-1,1]){const ox=dirz*e*(2+v/2),oz=-dirx*e*(2+v/2);arch(x+ox,y-2,z+oz,ry+1.5708,2.6,STN,.35);for(let q=-3;q<=3;q++){bx(.22,1,.22,SIL,x+ox+dirx*q,y+.7,z+oz+dirz*q,ry)}bx(.35,.22,7,PEARL,x+ox,y+1.25,z+oz,ry);ms(new THREE.SphereGeometry(.3,8,6),0x55b8ff,x+ox+dirx*3.4,y+1.6,z+oz+dirz*3.4,{emissive:0x1a60c0})}};
// pontes pequenas só onde uma estrada cruza o fosso ou um canal, alinhadas com ela
{const feitas=[],poe=(x,z,dx,dz,w)=>{if(feitas.some(([a,b])=>Math.hypot(a-x,b-z)<9))return;feitas.push([x,z]);const m=Math.hypot(dx,dz)||1;bridge(x,z,dx/m,dz/m,Math.min(w,10)-4)};
for(const{w,s:pts}of profiles)for(let i=1;i<pts.length;i++){const[ax,az]=pts[i-1],[bx2,bz]=pts[i],rx=bx2-ax,rz=bz-az;
if((Math.hypot(ax-Vx,az-Vz)-27)*(Math.hypot(bx2-Vx,bz-Vz)-27)<=0)poe((ax+bx2)/2,(az+bz)/2,rx,rz,w);
for(const[[cx,cz],[ex,ez]]of CAN){const qx=ex-cx,qz=ez-cz,d=rx*qz-rz*qx;if(!d)continue;const t=((cx-ax)*qz-(cz-az)*qx)/d,u=((cx-ax)*rz-(cz-az)*rx)/d;if(t>=0&&t<=1&&u>=0&&u<=1)poe(ax+rx*t,az+rz*t,rx,rz,w)}}}
// aqueduto
{const[a,b]=AQ,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),ux=dx/l,uz=dz/l,ry=Math.atan2(ux,uz),top=Math.max(at(...a),at(...b))+17,N2=Math.round(l/13),st=l/N2;
for(let i=0;i<=N2;i++){const x=a[0]+ux*st*i,z=a[1]+uz*st*i,g=at(x,z)-1;bx(3.6,top-g,2.6,STN,x,(top+g)/2,z,ry);bx(4.4,.8,3.4,PEARL,x,top-st/2,z,ry);if(i<N2){const mx=x+ux*st/2,mz=z+uz*st/2;arch(mx,top-st/2,mz,ry+1.5708,st/2-1.1,PEARL,1.1);bx(4,1.2,st+.1,STN,mx,top+.4,mz,ry);for(const e of[-1.7,1.7])bx(.6,1,st+.1,PEARL,mx+uz*e,top+1.4,mz-ux*e,ry);bx(2.6,.2,st+.1,0x2f87ad,mx,top+1.2,mz,ry)}}
{const rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),mat(0x6d746c),80),o=new THREE.Object3D(),cx0=a[0]-ux*13,cz0=a[1]-uz*13,g0=at(cx0,cz0),Ht=top+9-g0;
for(let i=0;i<80;i++){const u=hash(i,1),an=i*2.4,q=(1-u)*13+2+hash(i,2)*3,v=2.5+hash(i,3)*3.5;let x=cx0+Math.cos(an)*q,z=cz0+Math.sin(an)*q;if((x-cx0)*ux+(z-cz0)*uz>4&&u>.5){x-=ux*9;z-=uz*9}o.position.set(x,g0+u*Ht,z);o.rotation.set(i,i*2,i);o.scale.set(v,v*1.15,v);o.updateMatrix();rm.setMatrixAt(i,o.matrix)}rm.frustumCulled=false;scene.add(rm);
stream(scene,[[cx0,top+10,cz0],[a[0]-ux*7,top+6,a[1]-uz*7],[a[0]-ux*3,top+2,a[1]-uz*3],[a[0]+ux*2,top+1.35,a[1]+uz*2]],2.6)}
const m=fall(2.8,top-at(...b)+1);m.position.set(b[0]+ux*2,(top+at(...b))/2+1,b[1]+uz*2);m.rotation.y=ry;scene.add(m)}
// grande cachoeira: paredão alto e quedas acima da passagem secreta
{const g=group(W),rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshPhongMaterial({color:0x5b625c,shininess:35,specular:0x445566,flatShading:true}),150),o=new THREE.Object3D();
for(let i=0;i<150;i++){const e=i%2?1:-1,back=i<70,x=back?(hash(i,1)-.5)*56:e*(14+hash(i,2)*14),y=(back?36:6)+hash(i,3)*(back?30:52)-Math.abs(x)*.25,z=back?-18-hash(i,4)*8:-hash(i,5)*16,v=3+hash(i,6)*5;o.position.set(x,y,z);o.rotation.set(i,i*2,i*3);o.scale.set(v,v*1.2,v);o.updateMatrix();rm.setMatrixAt(i,o.matrix)}rm.frustumCulled=false;g.add(rm);
for(const[w,h,x,y,z]of[[13,31,0,51,-8],[4,26,-11,47,-7],[3,21,12,44,-6]]){const m=fall(w,h);m.position.set(x,y,z);g.add(m)}
// cursos d'água visíveis que alimentam cada queda, nascendo de fendas nas rochas
for(const[pts,w]of[[[[0,73,-22],[1,68,-15],[0,66.6,-8]],5],[[[0,36.4,-7],[-1,36.2,-3],[0,35.6,1.8]],8],[[[-17,66,-18],[-13,61,-10],[-11,60,-7]],1.6],[[[18,61,-17],[14,56,-10],[12,54.6,-6]],1.3]]){stream(g,pts,w);for(let i=0;i<14;i++){const q=pts[i%3],m=new THREE.Mesh(new THREE.DodecahedronGeometry(1.2+hash(i,w)*2,0),mat(i%3?0x5b625c:0x3f6b45));m.position.set(q[0]+(i%2?1:-1)*(w/2+1.5+hash(i,2)),q[1]-.8,q[2]+hash(i,3)*3-1.5);m.rotation.set(i,i,i);g.add(m)}}}
// casas de pedra clara, três variações
frames.filter(F=>F.hw&&Math.hypot(F.x-Vx,F.z-Vz)<330).forEach((F,i)=>{const g=group(F),{hw,hd,h}=F,p=(w,ht,d,c,x,y,z,o)=>part(F,g,w,ht,d,c,x,y,z,false,o),wx=1.2+(hw-1.2)/2;
p(hw*2+.9,.45,hd*2+.9,PEARL,0,h-.1,0);p(hw*2+.5,.6,hd*2+.5,STN,0,.1,-.01);p(hw*2+.4,.25,.3,BLUE,0,3.9,hd+.3);
for(const k of[-1,1]){p(.5,h,.5,PEARL,k*hw,h/2,hd+.15);p(1.9,.2,.45,BLUE,k*wx,3.25,hd+.4);p(1.7,.45,.55,STN,k*wx,1.4,hd+.55);for(let q=0;q<4;q++)p(.3,.35,.3,q%2?0x4a8ae0:0xf4f0e0,k*wx-.55+q*.36,1.75,hd+.58);
p(.45,3.4,.45,PEARL,k*1.7,1.7,hd+(i%3==0?2:.45));p(.3,.45,.3,0xffd98a,k*2.3,2.7,hd+.55,{emissive:0xaa7722})}
p(4.2,.4,i%3==0?2.6:.9,PEARL,0,3.6,hd+(i%3==0?1.1:.35));
if(i%3==1){p(hw*1.5,.25,1.5,PEARL,0,4.8,hd+.9);for(let q=0;q<11;q++)p(.12,1,.12,SIL,hw*1.5*(q/10-.5),5.4,hd+1.55);p(hw*1.5,.18,.2,SIL,0,5.95,hd+1.55);p(1.3,1.8,.2,0x55b8ff,0,5.8,hd+.3,{emissive:0x1a4a70})}
if(i%3==2){p(hw*.9,3.5,hd*1.4,PEARL,hw+hw*.45,1.75,-hd*.2);p(hw*.95,.3,hd*1.5,BLUE,hw+hw*.45,3.65,-hd*.2);for(let q=0;q<3;q++)p(.5,.7,.5,0x3f8a52,hw+.4+q*hw*.35,4.15,hd*.5-.3)}
const v=i%6,TL=0x2f6f9a;for(const k of[-1,1]){const x=k*wx;p(1.9,.22,.55,STN,x,1.62,hd+.45);p(2,.3,.5,PEARL,x,3.12,hd+.4);for(const e of[-.85,.85])p(.22,1.5,.45,PEARL,x+e,2.4,hd+.4);p(.1,1.4,.12,SIL,x,2.4,hd+.36);
for(let q=0;q<h/1.1;q++)p(q%2?.9:.6,.5,.7,STN,k*(hw-.1),.4+q*1.1,hd+.05);if(h>=8){p(1.3,1.6,.2,0x55b8ff,x,h-2,hd+.28,{emissive:0x14384f});for(const e of[-.8,.8])p(.2,1.9,.45,PEARL,x+e,h-2,hd+.4);p(2.1,.3,.6,PEARL,x,h-1,hd+.45);p(2,.2,.7,STN,x,h-3,hd+.5)}}
for(const[rr,y,c]of[[1.35,3.45,PEARL],[1.65,3.45,STN]]){const m=new THREE.Mesh(new THREE.TorusGeometry(rr,.16,6,16,Math.PI),mat(c));m.position.set(0,y,hd+.35);g.add(m)}
for(let q=0;q<10;q++)p(.28,.4,.6,PEARL,-hw+.4+q*(hw*2-.8)/9,h-.55,hd+.3);
const M=(geo,c,x,y,z)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);g.add(m);return m};
if(v==0&&h>=8){p(hw*1.6,.3,1.7,PEARL,0,h-3.4,hd+1);for(let q=0;q<13;q++)p(.14,1,.14,SIL,hw*1.6*(q/12-.5),h-2.7,hd+1.75);p(hw*1.6,.16,.22,PEARL,0,h-2.15,hd+1.75);for(const k of[-1,1])p(.25,.25,1.8,STN,k*hw*.7,h-3.8,hd+.8).rotation.x=-.6}
if(v==1){M(cyl(2,2.2,h+4,12),PEARL,-hw,(h+4)/2,-hd);M(new THREE.SphereGeometry(2.3,14,8,0,6.29,0,1.571),TL,-hw,h+4,-hd);M(cyl(.08,.2,2.4,6),SIL,-hw,h+7,-hd)}
if(v==2){for(let q=0;q<5;q++)M(cyl(.28,.34,3.2,8),PEARL,-hw+.5+q*(hw*2-1)/4,1.6,hd+2.4);p(hw*2,.35,2.6,STN,0,3.35,hd+1.4)}
if(v==3){p(hw*2-.6,.18,2.2,i%4?TL:0xd8a060,0,3.3,hd+1.3).rotation.x=.3;for(let q=0;q<4;q++)soltavel(F,p(.8,.8,.8,0x8a6a45,-hw+.8+q*.9,.4,hd+1.8),.4)}
if(v==4){p(1,3.6,1,STN,hw*.55,h+2.6,-hd*.4);p(1.4,.3,1.4,PEARL,hw*.55,h+4.5,-hd*.4);for(let q=0;q<8;q++)p(2.4,.22,.45,STN,-hw-1,.2+q*.4,hd-q*.45)}
instance(g)});
// pontes monumentais onde as estradas cruzam a água
let grand=0;for(const{w,s:pts,y}of profiles){let run=[];const build=()=>{if(run.length>2){grand++;const hw2=w/2+.4;let acc=0;run.forEach((i,n)=>{const[x,z]=pts[i],[nx,nz]=pts[i+1]||pts[i],l=Math.hypot(nx-x,nz-z);if(!l)return;const ry=Math.atan2(nx-x,nz-z),ux=(nx-x)/l,uz=(nz-z)/l,top=y[i]+1,mx=x+ux*l/2,mz=z+uz*l/2;
for(const e of[-1,1]){const px=mx+uz*e*hw2,pz=mz-ux*e*hw2;bx(.8,.45,l+.2,PEARL,px,top+1.3,pz,ry);bx(.9,.7,l+.2,STN,px,top-.2,pz,ry);for(let q=0;q<l;q+=1.4)bx(.3,1.1,.3,PEARL,x+ux*q+uz*e*hw2,top+.6,z+uz*q-ux*e*hw2,ry)}
acc+=l;if(acc>=11||!n){acc=0;const bed=at(x,z)-1;bx(w+2.6,Math.max(1,top-bed-.6),2.6,STN,x,(top+bed)/2-.3,z,ry);for(const e of[-1,1]){const px=x+uz*e*(hw2+.6),pz=z-ux*e*(hw2+.6);bx(1.4,3.4,1.4,PEARL,px,top+1.2,pz,ry);ms(new THREE.SphereGeometry(.55,10,8),0xffd98a,px,top+3.4,pz,{emissive:0xaa7722});
const rr=Math.min(5,Math.max(1.6,top-bed-1.4));for(const t of[0,.7])ms(new THREE.TorusGeometry(rr+t,.4,6,18,Math.PI),t?STN:PEARL,x+ux*5.5+uz*e*hw2,top-rr-1.1,z+uz*5.5-ux*e*hw2).rotation.y=ry+1.5708}}});
for(const i of[run[0],run[run.length-1]]){const[x,z]=pts[i],[nx,nz]=pts[i+1]||pts[i-1],m=Math.hypot(nx-x,nz-z)||1;for(const e of[-1,1]){const px=x+(nz-z)/m*e*(hw2+1.6),pz=z-(nx-x)/m*e*(hw2+1.6),g0=at(px,pz);bx(2.4,y[i]+2-g0+1,2.4,STN,px,(y[i]+2+g0)/2,pz);ms(cyl(.6,.9,6,10),PEARL,px,y[i]+5,pz);ms(new THREE.ConeGeometry(.9,2.6,8),SIL,px,y[i]+9.3,pz);ms(new THREE.TorusGeometry(1,.3,6,14,4.6),0x2f6f9a,px,y[i]+7.6,pz)}}}run=[]};
pts.forEach(([x,z],i)=>{if(Math.hypot(x-Vx,z-Vz)<330&&wet[idx(x,z)])run.push(i);else build()});build()}
globalThis.grandBridges=grand;
// templo sobre o lago, com duas pontes transitáveis
{const F=Fr(-640,-260,Math.atan2(Vx+640,Vz+260),5.6);F.y=5.6;const g=group(F),p=(w,h,d,c,x,y,z,hard,o)=>part(F,g,w,h,d,c,x,y,z,hard,o),M=(geo,c,x,y,z,o)=>{const m=new THREE.Mesh(geo,mat(c,o));m.position.set(x,y,z);g.add(m);return m};
M(cyl(25,25,1.4,48),PEARL,0,-.7,0);M(cyl(27,27,.5,48),STN,0,-1.5,0);for(let i=0;i<16;i++){const a=i*.393;M(cyl(1.4,1.8,13,8),STN,Math.cos(a)*23,-8,Math.sin(a)*23)}
const br=[[0,1],[1,0]].map(([ux,uz])=>{const[wx,wz]=toW(F,ux*78,uz*78);return{ux,uz,end:at(wx,wz)-F.y}});
const hb=(b,u)=>b.end*sm((u-24)/54)+Math.sin(clamp((u-24)/54,0,1)*Math.PI)*3;
for(const b of br)for(let u=25;u<78;u+=3){const y=hb(b,u),p2=(w,h,d,c,off,yy)=>p(b.uz?w:d,h,b.uz?d:w,c,b.ux*u+b.uz*off,yy,b.uz*u+b.ux*off);p2(6,.5,3.15,PEARL,0,y-.25);for(const e of[-3,3]){p2(.35,.25,3.15,SIL,e,y+1.2);p2(.3,1.2,.3,PEARL,e,y+.6)}
if((u-25)%12==0){p2(6.4,12,1.4,STN,0,y-6.5);const a=M(new THREE.TorusGeometry(5,.7,6,16,Math.PI),STN,b.ux*(u+6),y-6,b.uz*(u+6));a.rotation.y=b.uz?1.5708:0}}
F.floors.push((x,z)=>{if(Math.hypot(x,z)<25)return 0;for(const b of br){const u=x*b.ux+z*b.uz,o=x*b.uz-z*b.ux;if(u>=24&&u<=79&&Math.abs(o)<3)return hb(b,u)}return null});F.in=(x,z)=>Math.abs(x)<10&&Math.abs(z)<9;
for(let i=0;i<20;i++){const a=i/20*6.283+.157,x=Math.cos(a)*18,z=Math.sin(a)*18;M(cyl(.7,.85,11,10),PEARL,x,5.5,z);M(cyl(1.1,1.1,.5,10),SIL,x,11.2,z);F.walls.push({x,z,hw:.8,hd:.8,y0:F.y,y1:F.y+11,on:true})}
M(new THREE.TorusGeometry(18,1,6,64).rotateX(Math.PI/2),PEARL,0,12,0);
for(const k of[-1,1]){p(.8,13,18,PEARL,k*10,6.5,0,true);p(7,13,.8,PEARL,k*6.5,6.5,9,true);for(const y of[4,9])M(gem(.9),0x55b8ff,k*5,y,9.7,{emissive:0x1a60c0})}p(20,13,.8,PEARL,0,6.5,-9,true);p(6,4,.8,PEARL,0,11,9);p(22,.8,20,STN,0,13.4,0);
M(cyl(8,8,4,24),PEARL,0,15.8,0);M(new THREE.SphereGeometry(8.4,32,16,0,6.29,0,1.571),BLUE,0,17.8,0,{emissive:0x0a2a40});M(cyl(.2,.5,6,8),SIL,0,29,0);M(gem(1.4),0x55b8ff,0,33,0,{emissive:0x1a60c0}).scale.y=2;
p(7,1.2,3,STN,0,.6,-6.5,true);M(gem(1.2),0x55b8ff,0,2.8,-6.5,{emissive:0x1a60c0});for(const k of[-1,1])for(let q=0;q<4;q++)p(1,3,2.6,[0x6b4a2c,BLUE][q%2],k*9,1.5,-6+q*3.4);
for(const k of[-1,1]){M(new THREE.ConeGeometry(1.2,5,8),STN,k*7,2.5,14);M(new THREE.SphereGeometry(.9,10,8),STN,k*7,5.6,14);M(new THREE.TorusGeometry(1.4,.25,6,16,4),SIL,k*7,4,14);}
chest(F,g,-6,0,-6,'Câmara das Marés: você encontrou um tesouro antigo.');instance(g);frames.push(F)}
// ruínas no fundo do lago
for(let i=0;i<44;i++){const a=i*2.4,q=32+hash(i,1)*30,x=-640+Math.cos(a)*q,z=-260+Math.sin(a)*q,g=at(x,z),h=1+hash(i,2)*Math.max(0,3-g);const m=ms(cyl(.6,.7,h,8),STN,x,g+h/2,z);m.rotation.z=(hash(i,3)-.5)*.6;if(i%7==0){arch(x,g,z,a,2.4,STN,.5);ms(gem(.6),0x55b8ff,x+2,g+.8,z,{emissive:0x1a60c0})}else if(i%3==0)bx(2,.8,1.2,0x6f8a80,x+1.5,g+.4,z,a)}
// salgueiros na margem
{const n=26,strand=new THREE.PlaneGeometry(1.1,5.5).translate(0,-2.75,0),sm2=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.3,side:THREE.DoubleSide,color:0x8fb45a}),lv=new THREE.InstancedMesh(strand,sm2,n*70),tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(.35,.8,6,7).translate(0,3,0),mat(0x5b4330),n),o=new THREE.Object3D();
for(let t=0;t<n;t++){const a=t/n*6.283,q=83+hash(t,1)*8,x=-640+Math.cos(a)*q,z=-260+Math.sin(a)*q,y=at(x,z)-.3;o.position.set(x,y,z);o.rotation.set((hash(t,2)-.5)*.3,a,0);o.scale.setScalar(1);o.updateMatrix();tr.setMatrixAt(t,o.matrix);
for(let k=0;k<70;k++){const b=k*2.4,rr=Math.sqrt(hash(t,k))*4.6;o.position.set(x+Math.cos(b)*rr,y+8.4-rr*rr*.12,z+Math.sin(b)*rr);o.rotation.set(Math.sin(b)*.2,b+1.57,Math.cos(b)*.2);o.scale.set(1,.7+hash(k,t)*.5,1);o.updateMatrix();lv.setMatrixAt(t*70+k,o.matrix)}}lv.frustumCulled=tr.frustumCulled=false;scene.add(tr,lv)}
// Pedra da Água na praça
{const y=at(Vx,Vz);ms(cyl(9,9.6,1.1,32),PEARL,Vx,y+.55,Vz);disc(Vx,y+1.2,Vz,8);ms(cyl(2,3,3.4,8),STN,Vx,y+1.7,Vz);solid.push([Vx,Vz,9.8]);
const geo=new THREE.IcosahedronGeometry(1,2),P=geo.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),yy=P.getY(i),z=P.getZ(i),k=.8+noise(x*3+z*2,yy*3-z)*.55;P.setXYZ(i,x*k*2,yy*k*3.6,z*k*1.7)}geo.computeVertexNormals();
const stone=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:0x2fd0e0,emissive:0x0a5a90,specular:0xffffff,shininess:130,transparent:true,opacity:.6,flatShading:true,depthWrite:false}));stone.position.set(Vx,y+7,Vz);scene.add(stone);
const inner=cloud(160,0x9ff4ff,.35,true),out=cloud(110,0x55c8ff,.3,true),light=new THREE.PointLight(0x3fc8ff,1.4,45);light.position.set(Vx,y+8,Vz);scene.add(light);
globalThis.tide=s=>{stone.material.emissiveIntensity=.8+Math.sin(s*1.7)*.25+night*.3;light.intensity=1+night+Math.sin(s*1.7)*.2;
const a=inner.geometry.attributes.position,b=out.geometry.attributes.position;for(let i=0;i<160;i++){const u=(hash(i,1)+s*(.08+hash(i,2)*.1))%1,g=i*2.4+s*1.6+u*5,q=(.3+hash(i,3))*Math.sin(u*3.14)*1.1;a.setXYZ(i,Vx+Math.cos(g)*q,y+4+u*6,Vz+Math.sin(g)*q)}
for(let i=0;i<110;i++){const g=i*2.4+s*(.2+hash(i,4)*.3),q=3+hash(i,5)*5;b.setXYZ(i,Vx+Math.cos(g)*q,y+2+((hash(i,6)+s*.04)%1)*11,Vz+Math.sin(g)*q)}a.needsUpdate=b.needsUpdate=true}}
instance(G)}

// ========== 12-physics-water.js ==========
// ===== Física: água e objetos =====
// Arquivo: js/12-physics-water.js

// ===== FÍSICA: água e objetos =====
let swim=false,plast=0,stepT=0;
const bodies=[[0,0,at(0,0)+3.5,23,0,0],...LAKES.map(([x,z,r,l])=>[x,z,l-.5,r,0,0])];
for(const[w,p]of RIVERS){const s=samples(p,6);s.forEach(([x,z,l],i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],n=Math.hypot(b[0]-a[0],b[1]-a[1])||1;bodies.push([x,z,l-.5,w/2,(b[0]-a[0])/n,(b[1]-a[1])/n])})}
function waterAt(x,z){let o=null,m=1;for(const b of bodies){const e=Math.hypot(x-b[0],z-b[1])/b[3];if(e<m){m=e;o=b}}return o}
// anéis e respingos
const rings=[...Array(14)].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.8,1,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xe8fbff,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return m});
const DN=160,dp=new Float32Array(DN*3).fill(-999),dv=[...Array(DN)].map(()=>[0,0,0,0]),dg=new THREE.BufferGeometry();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));
const spray=new THREE.Points(dg,new THREE.PointsMaterial({color:0xd8f4ff,size:.3}));spray.frustumCulled=false;scene.add(spray);let ri=0,di=0;
function splash(x,y,z,force){const r=rings[ri++%14];r.position.set(x,y+.08,z);r.userData={t:0,f:force};r.visible=true;
for(let n=0;n<force*14;n++){const i=di++%DN,a=Math.random()*6.28,s=Math.random()*2*force;dp.set([x,y,z],i*3);dv[i]=[Math.cos(a)*s,2+Math.random()*4*force,Math.sin(a)*s,1.2]}}
// objetos soltos: caixas, barris e bolas
const props=[],kinds=[[box(1.2,1.2,1.2),0x8a6a45],[cyl(.6,.6,1.4,10),0x6b4a2c],[new THREE.SphereGeometry(.6,12,9),0xc8503a]];
function prop(x,z,i){const[g,c]=kinds[i%3],w=waterAt(x,z),m=add(g,c,x,(w?w[2]:at(x,z)+.5)+1,z);props.push({m,v:new THREE.Vector3(),r:.65,sleep:false,wet:false})}
for(let i=0;i<14;i++)prop(Math.cos(i*.45)*(40+i%3*6),Math.sin(i*.45)*(40+i%3*6),i);
for(const r of R.slice(1))for(let i=0;i<6;i++)prop(r.x+(i-3)*3,r.z+14+i%2*3,i);
for(const[x,z]of[[-640,-260],[220,200],[-200,720],[-500,-355],[-250,-375]])for(let i=0;i<3;i++)prop(x+i*4-4,z+i*3,i);
// caixas e barris das lojas e casas: saem do grupo da construção e perdem a parede fixa
for(const{F,m,r}of SOLTAVEIS){scene.attach(m);if(m.wall)m.wall.on=false;props.push({m,v:new THREE.Vector3(),r,sleep:true,wet:false})}
// caixas empilhadas: cada uma lembra em qual está apoiada, para cair quando a base sair
for(const p of props){const P=p.m.position;p.base=p.sleep&&props.find(o=>{const B=o.m.position,h=P.y-B.y;return h>.4&&h<1.7&&Math.hypot(P.x-B.x,P.z-B.z)<.7})||null}
function physics(t){const dt=Math.min((t-plast)/1000,.05)||0;plast=t;const c=walk?hero:focus;
const hw=walk&&waterAt(hero.x,hero.z);swim=!!hw&&hero.y<hw[2]-.3;
if(swim){hero.y=Math.max(hero.y,hw[2]-1.2);hero.x+=hw[4]*1.5*dt;hero.z+=hw[5]*1.5*dt;if((stepT-=dt)<0){splash(hero.x,hw[2],hero.z,.6);stepT=.45}}
for(const p of props){const P=p.m.position,v=p.v,e=Math.hypot(P.x-c.x,P.z-c.z);p.m.visible=e<250;if(e>150)continue;
if(walk&&Math.hypot(P.x-hero.x,P.z-hero.z)<p.r+.7&&Math.abs(P.y-hero.y-.8)<2){const a=Math.atan2(P.z-hero.z,P.x-hero.x);v.x=Math.cos(a)*6;v.z=Math.sin(a)*6;p.sleep=false;P.x=hero.x+Math.cos(a)*(p.r+.7);P.z=hero.z+Math.sin(a)*(p.r+.7)}
if(p.base){const B=p.base.m.position;if(Math.hypot(P.x-B.x,P.z-B.z)>.8||P.y-B.y>1.8){p.base=null;p.sleep=false}}
if(p.sleep)continue;v.y-=20*dt;const w=waterAt(P.x,P.z);let wet=false;
if(w&&P.y-p.r<w[2]){wet=true;const sub=clamp((w[2]-P.y+p.r)/(p.r*2),0,1);v.y+=36*sub*dt;v.multiplyScalar(1-2.2*dt);v.x+=w[4]*4*dt;v.z+=w[5]*4*dt;if(!p.wet)splash(P.x,w[2],P.z,clamp(-v.y/6,.3,1.5))}p.wet=wet;
P.addScaledVector(v,dt);
let g=groundAt(P.x,P.z);for(const F of frames){if(Math.abs(F.x-P.x)>40||Math.abs(F.z-P.z)>40)continue;const q2=loc(F,P.x,P.z);for(const fn of F.floors){const h=fn(...q2);if(h!==null&&F.y+h<P.y&&F.y+h>g)g=F.y+h}
for(const k of F.walls){if(!k.on||P.y<k.y0-.5||P.y>k.y1)continue;let[a,b]=loc(F,P.x,P.z);const px=k.hw+p.r-Math.abs(a-k.x),pz=k.hd+p.r-Math.abs(b-k.z);if(px>0&&pz>0){if(px<pz)a+=a<k.x?-px:px;else b+=b<k.z?-pz:pz;[P.x,P.z]=toW(F,a,b);v.x*=-.5;v.z*=-.5}}}
if(P.y-p.r<g){P.y=g+p.r;v.y=v.y<-3?-v.y*.35:0;const fr=1-3*dt;v.x*=fr;v.z*=fr;if(!wet&&v.length()<.4){v.set(0,0,0);p.sleep=true}}
p.m.rotation.x+=v.z*dt/p.r*.7;p.m.rotation.z-=v.x*dt/p.r*.7}
for(const r of rings)if(r.visible){const u=r.userData;u.t+=dt;r.scale.setScalar(.5+u.t*4*u.f);r.material.opacity=Math.max(0,.7-u.t*.6);r.visible=u.t<1.2}
for(let i=0;i<DN;i++){const d=dv[i];if(d[3]<=0)continue;d[3]-=dt;d[1]-=14*dt;for(let j=0;j<3;j++)dp[i*3+j]+=d[j]*dt;if(d[3]<=0)dp[i*3+1]=-999}dg.attributes.position.needsUpdate=true}
// toque ou clique: arremessa objetos e agita a água
const ray=new THREE.Raycaster();let tap=null;
ren.domElement.addEventListener('pointerdown',e=>tap=[e.clientX,e.clientY,e.timeStamp]);
ren.domElement.addEventListener('pointerup',e=>{if(!tap||e.timeStamp-tap[2]>350||Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>10)return;
ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
const hit=ray.intersectObjects(props.map(p=>p.m).filter(m=>m.visible))[0];
if(hit){const p=props.find(p=>p.m===hit.object);p.v.addScaledVector(ray.ray.direction,10);p.v.y=Math.max(p.v.y,0)+8;p.m.position.y+=.2;p.sleep=false;return}
const wh=ray.intersectObjects(waters)[0];if(wh){const q3=wh.point;splash(q3.x,q3.y,q3.z,1.4);for(const p of props){const d=p.m.position.distanceTo(q3);if(d<6){p.v.x+=(p.m.position.x-q3.x)/(d||1)*4;p.v.z+=(p.m.position.z-q3.z)/(d||1)*4;p.v.y+=4;p.sleep=false}}}});

// ========== 12b-collision.js ==========
// ===== Colisão do personagem com os itens do mapa =====
// Arquivo: js/12b-collision.js

const HERO_R=.4,STEP=.45,CEL=8,colGrid=new Map();let colPronto=false;
function colAdd(c){const r=c.r!==undefined?c.r:Math.hypot(c.hx,c.hz);
for(let i=Math.floor((c.x-r-1)/CEL);i<=Math.floor((c.x+r+1)/CEL);i++)for(let j=Math.floor((c.z-r-1)/CEL);j<=Math.floor((c.z+r+1)/CEL);j++){const k=i+','+j;if(!colGrid.has(k))colGrid.set(k,[]);colGrid.get(k).push(c)}}
// Lê os objetos da cena uma vez e cria um colisor para cada item pequeno ou médio
function colBuild(){colPronto=true;scene.updateMatrixWorld(true);
const soltos=new Set(props.map(p=>p.m)),M=new THREE.Matrix4(),I=new THREE.Matrix4(),P=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),bb=new THREE.Box3();
const visit=o=>{if(o===avatar||o.userData.casa||o.userData.dyn||soltos.has(o))return;
const m=o.material;
if(o.isMesh&&m&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial)&&!o.userData.grass&&o.userData.n===undefined&&!(m.transparent&&m.opacity<.6)){
const g=o.geometry,t=g.type;if(!/Torus|Plane|Circle|Ring/.test(t)){if(!g.boundingBox)g.computeBoundingBox();
const n=o.isInstancedMesh?o.count:1;
for(let i=0;i<n;i++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,I);M.multiply(I)}
M.decompose(P,Q,S);E.setFromQuaternion(Q,'YXZ');
const reto=Math.abs(E.x)<.1&&Math.abs(E.z)<.1,redondo=/Cylinder|Cone|Sphere|Octahedron|Icosahedron|Dodecahedron/.test(t);
bb.copy(g.boundingBox).applyMatrix4(M);const y0=bb.min.y,y1=bb.max.y;if(y1-y0<.5)continue;
g.boundingBox.getCenter(C).applyMatrix4(M);
let hx,hz,a=0;
if(reto){const b=g.boundingBox;hx=(b.max.x-b.min.x)/2*Math.abs(S.x);hz=(b.max.z-b.min.z)/2*Math.abs(S.z);a=E.y}else{hx=(bb.max.x-bb.min.x)/2;hz=(bb.max.z-bb.min.z)/2}
if(Math.max(hx,hz)>6)continue;                       // construções grandes já têm colisão própria
const h=at(C.x,C.z);if(y1<h+STEP||y0>h+14)continue;
if(h-groundAt(C.x,C.z)>.5&&y1<h+2)continue;          // dentro de fosso ou canal: não prende quem cai   // rasteiro ou muito alto
const pedra=/Sphere|Octahedron|Icosahedron|Dodecahedron/.test(t); // pedra inclinada também é redonda, para dar para contornar
colAdd(redondo&&(reto||pedra)?{x:C.x,z:C.z,r:(hx+hz)/2*(reto?.85:.7),y0,y1}:{x:C.x,z:C.z,hx,hz,c:Math.cos(a),s:Math.sin(a),y0,y1})}}}
for(const k of o.children)visit(k)};
visit(scene);
for(const t of TREES){const[x,y,z,r,i,n]=t;colAdd({x,z,r,y0:y-1,y1:y+12,i,n,t})}}
// Empurra o herói para fora dos itens; devolve a nova posição e a altura do que está sob os pés
function colide(x,z,y){if(!colPronto)colBuild();let piso=null;
const l=colGrid.get(Math.floor(x/CEL)+','+Math.floor(z/CEL));if(l)for(const o of l){
if(o.n!==undefined&&o.i>=(o.n*[.3,.55,.8][q]|0))continue; // árvore não desenhada nesta qualidade
if(o.t&&o.t.caida)continue; // árvore derrubada por um poder
if(o.y0>y+1.7||y>o.y1+.05&&y-o.y1>3)continue;
const emCima=o.y1<=y+STEP;
if(o.r!==undefined){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),min=o.r+HERO_R;
if(emCima){if(d<o.r&&(piso===null||o.y1>piso))piso=o.y1}
else if(d<min&&d>1e-4){x=o.x+dx/d*min;z=o.z+dz/d*min}}
else{const dx=x-o.x,dz=z-o.z;let a=dx*o.c-dz*o.s,b=dx*o.s+dz*o.c;
if(emCima){if(Math.abs(a)<o.hx&&Math.abs(b)<o.hz&&(piso===null||o.y1>piso))piso=o.y1}
else{const px=o.hx+HERO_R-Math.abs(a),pz=o.hz+HERO_R-Math.abs(b);
if(px>0&&pz>0){if(px<pz)a+=a<0?-px:px;else b+=b<0?-pz:pz;x=o.x+a*o.c+b*o.s;z=o.z-a*o.s+b*o.c}}}}
return[x,z,piso]}

// ========== 13-hero-controls.js ==========
// ===== Personagem, animações, física e controles =====
// Arquivo: js/13-hero-controls.js

// ===== CÂMERA E CONTROLES =====
const $=id=>document.getElementById(id);let walk=false,yaw=0,pitch=1.05,dist=2600,q=1;const focus=V(0,0,0),hero=V(0,95,0),keys={},pts=new Map();let vy=0,noAr=false;
// ===== PERSONAGEM =====
const avatar=new THREE.Group();avatar.visible=false;scene.add(avatar);
const anim=(()=>{
const C=JSON.parse(document.getElementById('heroData').textContent);
const raw=atob(C.bin),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
const get=(n,T)=>new T(u8.buffer,C.sec[n][0],C.sec[n][1]);

// Usa o modelo EXATO hero.fbx (extraído de elementaris_efeitos.html, escala altura = 1.8)
const rig=new THREE.Group();
const obj=window.__heroFbxObj;
rig.add(obj);
avatar.add(rig);

const boneMap={},bones=[];
obj.traverse(n=>{if(n.isBone){boneMap[n.name]=n;bones.push(n)}});

// Animações: locomoção (idle, walk, run, jump, land, swim, dive) do heroData.json no mesmo esqueleto de 78 ossos
const mixer=new THREE.AnimationMixer(obj),acts={};
for(const n in C.clips){
  const len=C.clips[n],isIdle=n=='idle';
  const times=isIdle?Float32Array.from([0,1]):Float32Array.from({length:len},(_,i)=>i/24);
  const q=get(n+'q',Int16Array),p=get(n+'p',Float32Array),tr=[];
  C.bones.forEach(([bName],k)=>{
    const bone=boneMap[bName];if(!bone)return;
    const o=k*len*4,d=isIdle?[q[o],q[o+1],q[o+2],q[o+3],q[o],q[o+1],q[o+2],q[o+3]]:q.subarray(o,o+len*4);
    tr.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,Float32Array.from(d,v=>v/32767)));
  });
  C.mov.forEach((k,m)=>{
    const bone=boneMap[C.bones[k][0]];if(!bone)return;
    const o=m*len*3,d=isIdle?[p[o],p[o+1],p[o+2],p[o],p[o+1],p[o+2]]:p.slice(o,o+len*3);
    tr.push(new THREE.VectorKeyframeTrack(bone.name+'.position',times,Float32Array.from(d)));
  });
  const a=acts[n]=mixer.clipAction(new THREE.AnimationClip(n,-1,tr));
  if(n=='jump'||n=='land'||n=='cast'||n=='dive'){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}
}
// Clipes de queda do próprio FBX (defeat_03 e fall)
const fbxQuedas=['defeat_03','fall'].map(nm=>obj.animations.find(a=>a.name.startsWith(nm))).filter(Boolean);
fbxQuedas.forEach((clip,idx)=>{
  const key=idx?'fall_fbx':'defeat_03';
  const a=acts[key]=mixer.clipAction(clip);
  a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;
});

let cur=null;function play(n){if(cur===n||!acts[n])return;const a=acts[n].reset().play();if(cur&&acts[cur])a.crossFadeFrom(acts[cur],.18,false);cur=n}
play('idle');mixer.update(0);
return{play,acts,mixer,rig,obj,bones,boneMap,fbxQuedas,get cur(){return cur}}})();
// ===== LADEIRAS: acima de SUBIDA_MAX (subida / distância; 1 = 45°) o herói desliza de lado =====
const SUBIDA_MAX=1,ESCALADA_MAX=3; // 3 = cerca de 72°
function ladeira(x,z){const dx=x-hero.x,dz=z-hero.z,d=Math.hypot(dx,dz);if(d<1e-4)return[x,z];
const h=at(x,z),sobe=(h-at(hero.x,hero.z))/d;
if(h<=hero.y+.02||sobe<=0)return[x,z]; // ponte, piso, pulo por cima ou descida
if(sobe<=SUBIDA_MAX){const f=1-.4*sobe/SUBIDA_MAX;return[hero.x+dx*f,hero.z+dz*f]} // subindo cansa: até 40% mais lento
if(noAr||sobe<=ESCALADA_MAX)return[hero.x+dx*.35,hero.z+dz*.35]; // íngreme: escala devagar, sem travar
let gx=at(hero.x+.5,hero.z)-at(hero.x-.5,hero.z),gz=at(hero.x,hero.z+.5)-at(hero.x,hero.z-.5);const g=Math.hypot(gx,gz);if(g<1e-4)return[hero.x,hero.z];
gx/=g;gz/=g;const p=Math.max(0,dx*gx+dz*gz),nx=x-gx*p,nz=z-gz*p;
return at(nx,nz)-at(hero.x,hero.z)>Math.hypot(nx-hero.x,nz-hero.z)*SUBIDA_MAX?[hero.x,hero.z]:[nx,nz]}
// ===== FÍSICA E ESTADOS DO PERSONAGEM =====
let landT=0,castT=0,rollT=0,correr=false,face=Math.PI,lastX=0,lastZ=0,wasJump=false,wasCast=false,wasRoll=false;
// Estado do analógico: direção normalizada (inX, inY) e suavização de velocidade
let joyId=null,joySX=0,joySY=0,joyX=0,joyY=0,joyMag=0;
let curF=0,curS=0,curSp=0,rollF=0,rollS=0,lastAnimN='idle';
const JOY_R=52,JOY_DEAD=0.15,JOY_RUN=0.70;
function getJoyInput(){
  if(joyMag<=JOY_DEAD)return{f:0,s:0,mag:0,run:false};
  const len=Math.hypot(joyX,joyY)||1,ux=joyX/len,uy=joyY/len;
  const run=joyMag>JOY_RUN;
  // Normaliza magnitude suave dentro da faixa de andar (15%..70%) ou correr (>70%)
  const t=run?clamp((joyMag-JOY_RUN)/(1-JOY_RUN),0,1):clamp((joyMag-JOY_DEAD)/(JOY_RUN-JOY_DEAD),0,1);
  return{f:-uy,s:ux,mag:run?1+t:t,t,run,raw:joyMag};
}
function jump(){if(!walk||noAr||swim||rollT>0)return;noAr=true;const depth=at(hero.x,hero.z)-hero.y;vy=depth>.5?clamp(Math.sqrt(2*22*(depth+.8)),8,16):8;castT=0}
function cast(){if(!walk||noAr||swim||rollT>0)return;if(typeof triggerPowerCast==='function'){if(triggerPowerCast())landT=0;return}castT=2.2;anim.acts.cast.timeScale=2}
function roll(){
  if(!walk||noAr||swim||rollT>0)return;
  // Rola na direção do analógico/teclado se houver direção; senão na direção em que o personagem olha
  const j=getJoyInput();
  let rf=(keys.KeyW||0)-(keys.KeyS||0),rs=(keys.KeyD||0)-(keys.KeyA||0);
  if(j.mag>0){rf=j.f;rs=j.s}
  const ml=Math.hypot(rf,rs);
  if(ml>.05){
    rf/=ml;rs/=ml;
    const c=Math.cos(yaw),sn=Math.sin(yaw);
    face=Math.atan2(-sn*rf+c*rs,-c*rf-sn*rs);
    rollF=rf;rollS=rs;
  }else{
    rollF=-Math.cos(face-yaw);rollS=Math.sin(face-yaw);
  }
  rollT=1.25;castT=0;landT=0;
  if(anim.acts.dive)anim.acts.dive.timeScale=2;
}
function heroStep(dt){if(!(dt>0))return;
const j=!!keys.Space,m=!!keys.KeyF,r=!!keys.KeyC;if(j&&!wasJump)jump();if(m&&!wasCast)cast();if(r&&!wasRoll)roll();wasJump=j;wasCast=m;wasRoll=r;
const dx=hero.x-lastX,dz=hero.z-lastZ,d=Math.hypot(dx,dz),sp=d<3?d/dt:0;lastX=hero.x;lastZ=hero.z;
if(sp>.3&&rollT<=0){const a=Math.atan2(dx,dz);face+=Math.atan2(Math.sin(a-face),Math.cos(a-face))*Math.min(1,dt*12);castT=0;landT=0}
landT-=dt;castT-=dt;rollT-=dt;
const pCast=typeof isPowerCasting==='function'&&isPowerCasting();
let n='idle';
if(swim)n='swim';
else if(noAr)n='jump';
else if(rollT>0&&anim.acts.dive)n='dive';
else if(sp>5.8||(lastAnimN==='run'&&sp>4.6))n='run';
else if(sp>.35||(lastAnimN==='walk'&&sp>.18))n='walk';
else if(castT>0&&!pCast)n='cast';
else if(landT>0)n='land';
lastAnimN=n;
anim.play(n);anim.acts.walk.timeScale=clamp(sp/1.6,.75,2.2);anim.acts.run.timeScale=clamp(sp/6.2,.8,1.65);anim.acts.swim.timeScale=sp>.3?1:.45;
anim.rig.position.y=swim?.8:(n=='idle'&&!pCast)?Math.sin(performance.now()/650)*.008:0;
if(typeof undoPowerPose==='function')undoPowerPose(); // devolve os ossos ao estado da animação
anim.mixer.update(dt);avatar.position.copy(hero);avatar.rotation.y=face;
if(typeof applyPowerPose==='function')applyPowerPose(dt,sp)}

function full(){walk=false;focus.set(0,0,0);yaw=0;pitch=1.15;dist=1100/(Math.tan(.48)*Math.min(1,innerWidth/innerHeight));ui()}
function ui(){$('mode').textContent=walk?'Voltar à vista aérea':'Explorar a pé';$('info').textContent=walk?'Toque: arraste à esquerda para andar e à direita para olhar. Teclado: WASD, Shift, Espaço (pular), C (rolar), F (magia), E (interagir).':'ELEMENTARIS, 2 × 2 km. Arraste para mover, use dois dedos (ou a roda) para zoom e giro.';scene.fog=fog}
addEventListener('keydown',e=>{if(e.code=='KeyE'&&!e.repeat)use()});
$('mode').onclick=()=>{sound();walk=!walk;if(walk){hero.set(clamp(focus.x,-990,990),0,clamp(focus.z,-990,990)+(Math.hypot(focus.x,focus.z)<40?60:0));hero.y=groundAt(hero.x,hero.z);pitch=.25}else{focus.copy(hero);dist=600;pitch=.9}ui()};
$('top').onclick=full;$('iniciar').onclick=()=>{$('inicio').hidden=true;$('ctrl').hidden=false;$('iniciar').blur();$('mode').onclick()};$('q').onchange=e=>{q=+e.target.value;size()};
let escala=1;function size(){ren.setPixelRatio(Math.min(devicePixelRatio,[1.25,1.5,2][q])*escala);ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);
const el=ren.domElement;
const updatePadKnob=(ox,oy)=>{const pad=$('pad');if(!pad)return;const k=pad.querySelector('.pad-knob');if(k)k.style.transform=`translate(${ox}px,${oy}px)`};
const padEl=$('pad');
if(padEl){
  padEl.addEventListener('pointerdown',e=>{
    if(!walk||joyId!==null)return;
    e.preventDefault();e.stopPropagation();
    joyId=e.pointerId;padEl.setPointerCapture(e.pointerId);
    const r=padEl.getBoundingClientRect();joySX=r.left+r.width/2;joySY=r.top+r.height/2;
    const dx=e.clientX-joySX,dy=e.clientY-joySY,l=Math.hypot(dx,dy),cl=Math.min(l,JOY_R);
    joyX=l?dx/l*cl:0;joyY=l?dy/l*cl:0;joyMag=cl/JOY_R;
    updatePadKnob(joyX,joyY);
  });
  padEl.addEventListener('pointermove',e=>{
    if(e.pointerId!==joyId)return;
    const dx=e.clientX-joySX,dy=e.clientY-joySY,l=Math.hypot(dx,dy),cl=Math.min(l,JOY_R);
    joyX=l?dx/l*cl:0;joyY=l?dy/l*cl:0;joyMag=cl/JOY_R;
    updatePadKnob(joyX,joyY);
  });
  const endJoy=e=>{if(e.pointerId!==joyId)return;joyId=null;joyX=0;joyY=0;joyMag=0;updatePadKnob(0,0)};
  padEl.addEventListener('pointerup',endJoy);
  padEl.addEventListener('pointercancel',endJoy);
}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,move:walk&&joyId===null&&e.clientX<innerWidth/2&&e.pointerType=='touch',btn:e.button})};
el.onpointerup=el.onpointercancel=e=>{const p=pts.get(e.pointerId);if(p?.move){joyX=0;joyY=0;joyMag=0;$('stick').hidden=true;updatePadKnob(0,0)}pts.delete(e.pointerId)};
el.addEventListener('pointerdown',e=>{const p=pts.get(e.pointerId);if(walk&&p&&p.move){const k=$('stick');k.hidden=false;k.style.left=p.x+'px';k.style.top=p.y+'px';k.firstChild.style.transform=''}});
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;if(p.move){const a=e.clientX-p.sx,b=e.clientY-p.sy,l=Math.hypot(a,b),cl=Math.min(l,JOY_R);joyX=l?a/l*cl:0;joyY=l?b/l*cl:0;joyMag=cl/JOY_R;$('stick').firstChild.style.transform=`translate(${joyX}px,${joyY}px)`;updatePadKnob(joyX,joyY)}const dx=e.clientX-p.x,dy=e.clientY-p.y,o=[...pts.values()].find(a=>a!==p);
if(walk){if(!p.move){yaw-=dx*.006;pitch=clamp(pitch+dy*.004,-.15,1)}}
else if(o){const a=Math.hypot(p.x-o.x,p.y-o.y),b=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(b>5)dist=clamp(dist*a/b,80,6000);
let t=Math.atan2(e.clientY-o.y,e.clientX-o.x)-Math.atan2(p.y-o.y,p.x-o.x);t=Math.atan2(Math.sin(t),Math.cos(t));yaw+=t;pitch=clamp(pitch+dy*.002,.35,1.5)}
else if(p.btn==2){yaw-=dx*.005;pitch=clamp(pitch+dy*.004,.35,1.5)}
else{const k=dist/innerHeight,c=Math.cos(yaw),s=Math.sin(yaw);focus.x=clamp(focus.x-(dx*c+dy*s)*k,-1000,1000);focus.z=clamp(focus.z-(dy*c-dx*s)*k,-1000,1000)}
p.x=e.clientX;p.y=e.clientY};
el.onwheel=e=>{if(!walk)dist=clamp(dist*(e.deltaY>0?1.12:.89),80,6000)};el.oncontextmenu=e=>e.preventDefault();
const alias={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
onkeydown=e=>{keys[alias[e.code]||e.code]=1;if(e.code=='Space'||alias[e.code])e.preventDefault()};onkeyup=e=>keys[alias[e.code]||e.code]=0;onblur=()=>{for(const k in keys)keys[k]=0};
const press=(id,fn)=>{const b=$(id);if(b)b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();fn()}};
press('bRolar',roll);press('bPular',jump);press('bMagia',cast);press('act',use);if($('bCorrer'))press('bCorrer',()=>{correr=!correr;$('bCorrer').setAttribute('aria-pressed',correr)});
const labels=R.map((r,n)=>{const e=document.createElement('div');e.className='l';e.textContent=r.n;e.style.borderColor=['#e5c56d','#48b6f0','#d8f0e8','#ff7a35','#b98cff'][n];document.body.appendChild(e);return e});
let last=0;
let parou=false;function frame(t){requestAnimationFrame(frame);try{const dt=Math.min((t-last)/1000,.05);last=t;
if(walk){
  let tf=(keys.KeyW||0)-(keys.KeyS||0),ts=(keys.KeyD||0)-(keys.KeyA||0),tSpd=0;
  const ji=getJoyInput();
  if(ji.mag>0){
    tf=ji.f;ts=ji.s;
    const walkMax=inside?3.6:4.2,runMax=inside?6:11.5;
    tSpd=ji.run?mix(walkMax+1.4,runMax,ji.t):mix(1.2,walkMax,ji.t);
  }else{
    const kl=Math.hypot(tf,ts);
    if(kl>0){
      tf/=kl;ts/=kl;
      const isRun=!!(keys.ShiftLeft||keys.ShiftRight||correr);
      tSpd=isRun?(inside?6:11.5):(inside?3.6:4.2);
    }
  }
  const kRate=tSpd>curSp?9:11,smK=1-Math.exp(-kRate*dt);
  if(rollT>0){
    curF=rollF;curS=rollS;curSp=inside?3.5:4.8;
    move(rollF,rollS,dt,curSp);
  }else{
    curF+=(tf-curF)*smK;curS+=(ts-curS)*smK;curSp+=(tSpd-curSp)*smK;
    const dirLen=Math.hypot(curF,curS);
    if(curSp>.08&&dirLen>.01)move(curF/dirLen,curS/dirLen,dt,curSp);
    else move(0,0,dt,0); // parado: gravidade e chão continuam valendo
  }
  heroStep(dt);focus.set(hero.x,hero.y+1.6,hero.z);
}else focus.y=at(focus.x,focus.z);
avatar.visible=walk;const D=walk?7:dist;
cam.position.set(focus.x+Math.sin(yaw)*Math.cos(pitch)*D,focus.y+Math.sin(pitch)*D,focus.z+Math.cos(yaw)*Math.cos(pitch)*D);
if(walk){cam.position.y=Math.max(cam.position.y,at(cam.position.x,cam.position.z)+2);for(const F of CAVES){const h=F.mound(...loc(F,cam.position.x,cam.position.z));if(h!==null)cam.position.y=Math.max(cam.position.y,h+2)}}cam.lookAt(focus);world(t);const nr=walk?.2:2;if(cam.near!=nr){cam.near=nr;cam.updateProjectionMatrix()}
if(inside){avatar.visible=false;cam.position.set(hero.x,hero.y+2.4,hero.z);cam.lookAt(hero.x-Math.sin(yaw),hero.y+2.4-(pitch-.25),hero.z-Math.cos(yaw))}
const view=[900,1500,2400][q],mata=[200,480,820][q],cutDist=view*1.6+220,nearTree=q?110+q*60:60;
for(const c of chunks){const dd=Math.hypot(c.x-focus.x,c.z-focus.z),on=!walk||dd<cutDist,l=walk?(dd<250+q*120?0:dd<700?1:2):(q?0:1);
c.lod.forEach((m,i)=>m.visible=on&&i==l);const trees=!lid.value&&(walk?dd<mata:dist<1800||q>0);for(const m of c.trees){m.visible=on&&trees&&m.userData.near==(walk&&dd<nearTree);m.count=m.userData.n*[.3,.55,.8][q]|0}}
R.forEach((r,n)=>{const p=V(r.x,r.z,r.h+60).project(cam),e=labels[n];e.style.display=!walk&&p.z<1?'':'none';e.style.left=(p.x+1)*innerWidth/2+'px';e.style.top=(1-p.y)*innerHeight/2+'px'});
daylight(t);plaza(t);villages(t);nature(t);fire(t,.016);tide(t/1000);fog.near=walk?view*.35:dist*.8;fog.far=walk?view*1.6:dist+2800;physics(t);reacoes(t);magia(t);otim(t);raios(t);veios(t);tec(t);ar(t);elev(t);nuvens(t);if(typeof _pw==='function')_pw(t);padrao(t);present(t)}catch(e){if(!parou){parou=true;falha("mapa",e)}}}
// Proteção: identifica a parte com defeito sem derrubar o mapa
function falha(nome,e){console.error('Falha em '+nome+': '+(e&&e.message)+'\n'+String(e&&e.stack).split('\n').slice(0,4).join('\n'))}
function mod(nome,cria){try{let f=cria();return t=>{if(f)try{f(t)}catch(e){f=null;falha(nome,e)}}}catch(e){falha(nome,e);return()=>{}}}

// ========== 14-fantasy.js ==========
// ===== Aurora, lua e energia fantasia =====
// Arquivo: js/14-fantasy.js

// ===== FANTASIA E REALISMO: horizonte, energia ocasional, aurora e lua =====
const magia=mod('magia',()=>{
const ELEM=[0xffe29a,0x45c8ff,0xc8fff0,0xff7a2a,0xb98cff],uni={uTm:{value:0},uN:{value:0},uHz:HZ,uCl:CL,uSun:SUN};
const sm2=(vs,fs,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:uni,vertexShader:'uniform float uTm,uN;'+vs,fragmentShader:'uniform float uTm,uN;uniform vec3 uHz,uCl,uSun;'+fs},o));
const mesh=(g,m,par)=>{const o=new THREE.Mesh(g,m);(par||scene).add(o);return o};
// serras além das bordas do mapa: o mundo não acaba mais no vazio
{const M=180,S=[1000,1110,1420,1900,2450,3100,3700],P=[],I=[];
S.forEach((s,l)=>{for(let i=0;i<M;i++){const u=i/M*4,e=u|0,f=u%1*2-1,[a,b]=[[f,-1],[1,f],[-f,1],[-1,-f]][e],x=a*s,z=b*s,n=fbm(x*.9+531,z*.9-217),r=1-Math.abs(2*noise(x/190,z/190)-1);
const y=l==0?at(x,z)-.4:l==1?at(a*1000,b*1000)*.6+n*30:l==2?10+n*90:l==3?30+n*170+r*70:l==4?70+n*330+r*190:l==5?30+n*130:-30;P.push(x,y,z)}});
for(let l=0;l<S.length-1;l++)for(let i=0;i<M;i++){const a=l*M+i,b=l*M+(i+1)%M;I.push(a,a+M,b,b,a+M,b+M)}
let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();
mesh(g,sm2('varying vec3 vW,vNn;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vNn=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
`varying vec3 vW,vNn;void main(){vec3 n=normalize(vNn);if(n.y<0.)n=-n;
vec3 c=mix(vec3(.2,.31,.15),vec3(.4,.37,.33),max(smoothstep(60.,170.,vW.y),smoothstep(.1,.3,1.-n.y)));
c=mix(c,vec3(.93,.95,.98),smoothstep(220.,290.,vW.y+sin(vW.x*.03)*22.+sin(vW.z*.047)*18.)*smoothstep(.45,.75,n.y));
c*=(.45+.65*max(dot(n,normalize(uSun)),0.))*uCl;
gl_FragColor=vec4(mix(c,uHz,clamp((length(vW.xz-cameraPosition.xz)-500.)/4200.,0.,.82)),1.);}`,{side:THREE.DoubleSide}))}
// partículas luminosas reutilizáveis
function motes(n,color,size,fn){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));
const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'#ffffffaa');gr.addColorStop(1,'#fff0');c.fillStyle=gr;c.fillRect(0,0,64,64);
const o=new THREE.Points(g,new THREE.PointsMaterial({color,size,map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;scene.add(o);
return{o,step(t){for(let i=0;i<n;i++){const v=fn(i,t);p[i*3]=v[0];p[i*3+1]=v[1];p[i*3+2]=v[2]}g.attributes.position.needsUpdate=true}}}
// linhas de poder: energia de cada elemento corre das aldeias até a praça
const fx=[];
R.slice(1).forEach((v,n)=>fx.push(motes(90,ELEM[n+1],7,(i,t)=>{const u=(i/260+t*.000045)%1,w=Math.sin(u*Math.PI),a=u*40+t*.002+i;return[v.x*(1-u)+Math.cos(a)*5*w,v.h+45+w*150+Math.sin(a)*5*w,v.z*(1-u)+Math.sin(a*.7)*5*w]})));
// vaga-lumes e pólen mágico ao redor do jogador
const fire2=motes(80,0xd8ff8a,.9,(i,t)=>{const w=70,x=((hash(i,1)*w-focus.x)%w+w*1.5)%w-w/2+focus.x+Math.sin(t*.0006+i)*2,z=((hash(i,2)*w-focus.z)%w+w*1.5)%w-w/2+focus.z+Math.cos(t*.0005+i*2)*2;return[x,at(x,z)+.6+hash(i,3)*5+Math.sin(t*.001+i)*.6,z]});
// aurora noturna
const aur=mesh(new THREE.CylinderGeometry(5200,5200,1700,96,1,true).translate(0,1500,0),sm2('varying vec2 vU;void main(){vU=uv;vec3 p=position;p.xz*=1.+.06*sin(uv.x*44.+uTm*.2);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
`varying vec2 vU;void main(){float a=vU.x*6.2832,b=pow(.5+.5*sin(a*9.+sin(a*4.+uTm*.15)*3.),3.),r=.65+.35*sin(a*130.+uTm);float al=b*r*smoothstep(0.,.12,vU.y)*pow(1.-vU.y,1.6);
gl_FragColor=vec4(mix(vec3(.15,1.,.6),vec3(.6,.3,1.),vU.y*1.5),al*uN*.75);}`,{side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));aur.frustumCulled=false;
// lua gigante com anel
const moon=new THREE.Group();scene.add(moon);const mm=new THREE.MeshBasicMaterial({color:0xe6e2ff,transparent:true,fog:false,depthWrite:false}),rm=mm.clone();rm.side=THREE.DoubleSide;
mesh(new THREE.SphereGeometry(330,32,20),mm,moon);mesh(new THREE.RingGeometry(440,620,64),rm,moon).rotation.set(-1.2,.3,0);
return t=>{uni.uTm.value=t/1000;uni.uN.value=night;aur.visible=night>.05;
// energia entre as pedras: 6 s a cada 45 s, uma elemento por vez
{const c=t%45000,k=Math.floor(t/45000)%4;fx.forEach((f,i)=>{f.o.visible=i==k&&c<6000;if(f.o.visible){f.o.material.opacity=Math.sin(c/6000*Math.PI);f.step(t)}})}

fire2.o.visible=walk;if(walk){fire2.o.material.opacity=.3+.7*night;fire2.step(t)}
moon.position.set(cam.position.x+2600,cam.position.y+1900,cam.position.z-6200);mm.opacity=rm.opacity=.22+.7*night;
}});

// ========== 15-storm-village.js ==========
// ===== Aldeia da Tempestade (raios, veios, tech) =====
// Arquivo: js/15-storm-village.js

// ===== ALDEIA DA TEMPESTADE: cristais condutores, Pedra do Raio e raios mágicos =====
const raios=mod('raios',()=>{
const X=-460,Z=460,Y=at(X,Z),V3=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=Math.random,ADD=THREE.AdditiveBlending;
const tx=(fn)=>{const c=document.createElement('canvas');c.width=c.height=128;fn(c.getContext('2d'));return new THREE.CanvasTexture(c)};
const halo=tx(c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.2,'#c9b8ff');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)});
const cracks=tx(c=>{c.fillStyle='#345';c.fillRect(0,0,128,128);c.strokeStyle='#dff';for(let i=0;i<14;i++){let x=rnd()*128,y=rnd()*128;c.lineWidth=rnd()*2+.5;c.beginPath();c.moveTo(x,y);for(let k=0;k<4;k++){x+=rnd()*40-20;y+=rnd()*40-20;c.lineTo(x,y)}c.stroke()}});
const glass=c=>new THREE.MeshPhongMaterial({color:c,emissive:c,emissiveMap:cracks,emissiveIntensity:.8,specular:0xffffff,shininess:120,transparent:true,opacity:.8,flatShading:true});
const gemG=new THREE.OctahedronGeometry(1,1);{const p=gemG.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.8+hash(x*7+y*3,z*5)*.4;p.setXYZ(i,x*k,y*k,z*k)}gemG.computeVertexNormals()}
const mats=[glass(0x4a7dff),glass(0x9a5cff)],targets=[];globalThis.elTargets=targets;
function mesh(g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
function target(p,size,kind,house,visible){if(visible){const c=mesh(gemG,mats[targets.length%2],p.x,p.y,p.z);c.scale.set(size*.55,size,size*.55);c.rotation.y=targets.length}
const s=new THREE.Sprite(new THREE.SpriteMaterial({map:halo,color:0x8f7bff,transparent:true,depthWrite:false,blending:ADD}));s.position.copy(p);scene.add(s);targets.push({p,size,kind,house,s,hit:0})}
// cristais nas pontas dos telhados (sobre os mastros) e nas torres condutoras
for(const F of frames)if(F.hw&&Math.hypot(F.x-X,F.z-Z)<330)target(V3(F.x,F.y+F.h+11.2,F.z),1.5,0,F,true);
for(let i=0;i<6;i++){const a=i*1.047,x=X+Math.cos(a)*175,z=Z+Math.sin(a)*175;target(V3(x,at(x,z)+55,z),6,1,null,false)}
// monumento da Pedra do Raio
const dark=new THREE.MeshPhongMaterial({color:0x27252f,shininess:20,flatShading:true}),silver=new THREE.MeshPhongMaterial({color:0xb8bccb,specular:0xffffff,shininess:90});
mesh(new THREE.CylinderGeometry(7,8.5,1.6,8),dark,X,Y+.8,Z);mesh(new THREE.CylinderGeometry(3.6,5.4,7,8),dark,X,Y+5,Z);mesh(new THREE.TorusGeometry(4,.35,8,32),silver,X,Y+8.6,Z).rotation.x=1.5708;
for(let i=0;i<6;i++){const a=i*1.047,c=Math.cos(a),s=Math.sin(a);const h=mesh(new THREE.ConeGeometry(.6,10,5),silver,X+c*5,Y+12,Z+s*5);h.rotation.set(s*.22,0,-c*.22);
const m=mesh(gemG,mats[i%2],X+c*6.6,Y+3.4,Z+s*6.6);m.scale.set(.8,2,.8)}
const stone=mesh(gemG,glass(0x6f6bff),X,Y+15,Z);stone.scale.set(3.6,6,3.6);stone.material.opacity=.55;
const core=mesh(new THREE.IcosahedronGeometry(1,3),new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,blending:ADD,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:'uniform float t;varying vec3 p;void main(){float a=sin(p.x*5.+t*2.+sin(p.y*7.-t*3.))*sin(p.z*6.-t+sin(p.x*4.+t));float v=pow(1.-abs(a),6.);gl_FragColor=vec4(mix(vec3(.2,.4,1.),vec3(.75,.3,1.),.5+.5*sin(p.y*3.+t)),v+.12);}'}),X,Y+15,Z);core.scale.set(2.3,4,2.3);
target(V3(X,Y+21,Z),3,2,null,false);solid.push([X,Z,8.6]);
// raios: fitas irregulares voltadas para a câmera (halo violeta + núcleo branco)
function bolt(){const m=[[0x7a55ff,.45],[0xf2f0ff,1]].map(([color,opacity])=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(3600),3));const o=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,opacity,transparent:true,depthWrite:false,blending:ADD,side:THREE.DoubleSide,fog:false}));o.frustumCulled=false;o.visible=false;scene.add(o);return o});return{m,end:0,next:0}}
function jag(a,b,off,depth){if(!depth)return[a,b];const m=a.clone().add(b).multiplyScalar(.5);m.x+=(rnd()-.5)*off;m.y+=(rnd()-.5)*off*.4;m.z+=(rnd()-.5)*off;return[...jag(a,m,off*.55,depth-1),...jag(m,b,off*.55,depth-1).slice(1)]}
function draw(B,paths){const far=Math.max(1,cam.position.distanceTo(paths[0][0][paths[0][0].length-1])/250);
B.m.forEach((o,l)=>{const P=o.geometry.attributes.position.array;let n=0;for(const[pts,w]of paths){const hw=w*far*(l?.22:1);for(let i=0;i<pts.length-1&&n<3582;i++){const a=pts[i],b=pts[i+1],side=b.clone().sub(a).cross(cam.position.clone().sub(a)).normalize().multiplyScalar(hw);
for(const v of[a.clone().add(side),a.clone().sub(side),b.clone().add(side),b.clone().add(side),a.clone().sub(side),b.clone().sub(side)]){P[n++]=v.x;P[n++]=v.y;P[n++]=v.z}}}
o.geometry.setDrawRange(0,n/3);o.geometry.attributes.position.needsUpdate=true;o.visible=true})}
const sky=bolt(),run=bolt(),arc=bolt(),inner=bolt(),light=new THREE.PointLight(0x9a8cff,0,110);scene.add(light);
// faíscas e partículas em órbita
function points(n,size){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const o=new THREE.Points(g,new THREE.PointsMaterial({color:0xbfd0ff,size,map:halo,transparent:true,depthWrite:false,blending:ADD}));o.frustumCulled=false;scene.add(o);return o}
const sparks=points(90,1.3),orbit=points(60,.9),vel=[...Array(90)].map(()=>V3(0,-999,0));
let hitT=null,flash=0,nextHit=0,nextArc=0,count=0,last=0;
function strike(t){const big=++count%9==0,pool=targets.filter(a=>big?a.kind==2:count%4==0?a.kind==1:a.kind==0),T=(pool.length?pool:targets)[rnd()*(pool.length||targets.length)|0];
hitT=T;T.hit=1;flash=1;sky.end=t+420;sky.next=0;sky.top=T.p.clone().add(V3((rnd()-.5)*90,0,(rnd()-.5)*90));sky.top.y=Math.max(T.p.y+30,at(-460,460)+100+rnd()*12);
const P=sparks.geometry.attributes.position.array;vel.forEach((v,i)=>{P.set([T.p.x,T.p.y,T.p.z],i*3);v.set(rnd()-.5,rnd()-.3,rnd()-.5).multiplyScalar(14+T.size*3)})}
return t=>{const dt=Math.min(.05,(t-last)/1000);last=t;
const active=cam.position.distanceTo(V3(X,Y,Z))<globalThis.alcance;
if(active&&t>nextHit){strike(t);nextHit=t+600+rnd()*1700}
if(sky.end>t){if(t>sky.next){sky.next=t+55;const T=hitT,w=[.55,1.3,2.4][T.kind],main=jag(sky.top,T.p,45,6),paths=[[main,w]];for(let i=0;i<5;i++){const s=main[8+i*10];paths.push([jag(s,s.clone().add(V3((rnd()-.5)*55,-15-rnd()*35,(rnd()-.5)*55)),14,4),w*.4])}draw(sky,paths)}}else sky.m.forEach(o=>o.visible=false);
// energia descendo pela construção
if(hitT&&flash>.08){const T=hitT,F=T.house,y0=F?F.y:at(T.p.x,T.p.z);let pts;
if(F){const roof=V3(F.x,F.y+F.h+1,F.z),paths=[[jag(T.p,roof,1.5,3),.18]];for(const k of[-1,1]){const[x,z]=toW(F,k*F.hw,F.hd),c=V3(x,F.y+F.h,z);paths.push([jag(roof,c,2,3),.16],[jag(c,V3(x,y0,z),1.6,4),.16])}draw(run,paths)}
else draw(run,[[jag(T.p,V3(T.p.x,y0,T.p.z),7,5),.35]])}else run.m.forEach(o=>o.visible=false);
// arcos entre cristais próximos
if(active&&t>nextArc){const a=targets[rnd()*targets.length|0],b=targets.find(o=>o!=a&&o.p.distanceTo(a.p)<75);nextArc=t+1500+rnd()*2500;if(b){arc.end=t+260;draw(arc,[[jag(a.p,b.p,9,5),.25]]);a.hit=b.hit=.5}}
if(t>arc.end)arc.m.forEach(o=>o.visible=false);
// Pedra do Raio
core.material.uniforms.t.value=t/1000;stone.rotation.y=t*.00025;const pulse=1+Math.sin(t*.003)*.04;stone.scale.set(3.6*pulse,6*pulse,3.6*pulse);
if(t>inner.next){inner.next=t+120;draw(inner,[0,1,2].map(()=>[jag(V3(X,Y+15,Z),V3(X+(rnd()-.5)*7,Y+10+rnd()*10,Z+(rnd()-.5)*7),2.5,4),.09]))}
const O=orbit.geometry.attributes.position.array;for(let i=0;i<60;i++){const a=t*.0009*(1+i%3*.4)+i*2.4,r=5.5+i%5*.6;O.set([X+Math.cos(a)*r,Y+10+(i%11)+Math.sin(a*2),Z+Math.sin(a)*r],i*3)}orbit.geometry.attributes.position.needsUpdate=true;
const P=sparks.geometry.attributes.position.array;vel.forEach((v,i)=>{v.y-=30*dt;P[i*3]+=v.x*dt;P[i*3+1]+=v.y*dt;P[i*3+2]+=v.z*dt});sparks.geometry.attributes.position.needsUpdate=true;sparks.material.opacity=Math.min(1,flash*2);
// brilho no impacto e brilho suave depois
flash*=Math.exp(-dt*4);if(hitT){light.position.copy(hitT.p).y-=2;light.intensity=flash*(3+rnd()*2)}
for(const a of targets){a.hit*=Math.exp(-dt*.8);const k=a.size*(3+a.hit*9);a.s.scale.set(k,k,1);a.s.material.opacity=.22+a.hit*.75}
mats.forEach(m=>m.emissiveIntensity=.7+flash*.5)}});
// ===== ALDEIA DA TEMPESTADE: veios, cristais, fonte ancestral, torres, quedas de energia e caverna =====
const veios=mod('veios',()=>{
const X=-460,Z=460,G=new THREE.Group(),ADD=THREE.AdditiveBlending,V=(x,y,z)=>new THREE.Vector3(x,y,z),o=new THREE.Object3D();scene.add(G);
const U={t:{value:0},h:{value:[0,0,0,0,0,0]}},cell=(x,z)=>Math.round((z+1000)/5)*N+Math.round((x+1000)/5);
const P=[],A=[],I=[],rocks=[],crys=[],spots=[],arcs=[],motes=[];
const cr=(x,y,z,s,tx,tz)=>{crys.push([x,y,z,s,tx||0,tz||0])};
// fissura: fita com fundo escuro e energia, ladeada por pedras em relevo
function fissure(pts,w,id,lift){const line=[];for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],l=Math.hypot(bx-ax,bz-az),n=Math.ceil(l/3);
for(let k=0;k<n;k++){const u=k/n,j=Math.sin(u*Math.PI)*(hash(ax+k,az)-.5)*5;line.push([mix(ax,bx,u)-(bz-az)/l*j,mix(az,bz,u)+(bx-ax)/l*j])}}
let s=0;line.forEach(([x,z],i)=>{const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=-(b[1]-a[1])/m,dz=(b[0]-a[0])/m,q=w*(.7+hash(x,z)*.6);s+=3;
for(const e of[-1,1]){const px=x+dx*e*q,pz=z+dz*e*q;A.push(e,s,id);P.push(px,at(px,pz)+lift,pz)}
if(i){const n=P.length/3-4;I.push(n,n+2,n+1,n+1,n+2,n+3)}
if(!wet[cell(x,z)]&&roadW[cell(x,z)]<.3)for(const e of[-1,1]){const d=q*(.8+hash(z,i)*.35),px=x+dx*e*d,pz=z+dz*e*d;rocks.push([px,at(px,pz)+lift*.5,pz,.35+hash(px,pz)*w*.4])}
if(i%9==4){const px=x+dx*q*1.5,pz=z+dz*q*1.5;cr(px,at(px,pz)+.5,pz,.7+hash(i,x),dx*.4,dz*.4);spots.push(V(x,at(x,z)+lift+.3,z))}})}
for(let i=0;i<6;i++){const a=i*1.047,c=Math.cos(a),s=Math.sin(a),end=[X+c*175,Z+s*175],mid=[X+Math.cos(a+.25)*80,Z+Math.sin(a+.25)*80];
fissure([[X+c*10,Z+s*10],mid,end],1.7,i,.35);fissure([mid,[X+Math.cos(a+.7)*125,Z+Math.sin(a+.7)*125]],.9,i,.3)}
fissure([[X-175,Z],[-680,560],[-710,650]],1.6,3,.35);
// quedas de energia: descem a encosta pelo caminho mais íngreme
for(const[sx,sz]of[[-765,730],[-790,715],[-740,775],[-845,235]]){let x=sx,z=sz;const p=[[x,z]];for(let i=0;i<24;i++){const gx=at(x+5,z)-at(x-5,z),gz=at(x,z+5)-at(x,z-5),g=Math.hypot(gx,gz);if(g<1.5)break;x-=gx/g*6;z-=gz/g*6;p.push([x,z]);motes.push([x,at(x,z)+2,z,1])}
if(p.length>2)fissure(p,2.6,(Math.abs(sx))%6,1.4)}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('a',new THREE.Float32BufferAttribute(A,3));geo.setIndex(I);
const flow=(vs,fs,extra)=>new THREE.ShaderMaterial(Object.assign({uniforms:U,vertexShader:vs,fragmentShader:'uniform float t;'+fs},extra));
const veinMat=flow('uniform float h[6];attribute vec3 a;varying vec2 v;varying float k;void main(){v=a.xy;k=h[int(a.z)];gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
`varying vec2 v;varying float k;void main(){float e=abs(v.x+.22*sin(v.y*.9)+.14*sin(v.y*2.3));float core=1.-smoothstep(.04,.2,e),glow=pow(max(0.,1.-e),2.);
float p=pow(.5+.5*sin(v.y*.22-t*4.),12.);vec3 col=mix(vec3(.25,.3,1.),vec3(.65,.2,1.),.5+.5*sin(v.y*.05+t));
vec3 c=vec3(.045,.035,.07)+col*glow*(.55+p+k*1.5)+vec3(.85,.9,1.)*core*(.45+p+k);gl_FragColor=vec4(c,1.-smoothstep(.75,1.,abs(v.x)));}`,{transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
const veins=new THREE.Mesh(geo,veinMat);G.add(veins);
// cristais nos caminhos, pontes, casas e montanhas
const free=(x,z)=>frames.every(F=>!F.hw||Math.hypot(F.x-x,F.z-z)>F.hw+3);
for(const{w,s,y}of profiles)s.forEach(([x,z],i)=>{if(i%5||Math.hypot(x-X,z-Z)>260||!s[i+1])return;const[nx,nz]=s[i+1],m=Math.hypot(nx-x,nz-z)||1,br=wet[cell(x,z)];let prev;
for(const e of[-1,1]){const px=x+(nz-z)/m*e*(w/2+1),pz=z-(nx-x)/m*e*(w/2+1),py=br?y[i]+2.6:at(px,pz)+.8;if(!free(px,pz)||Math.hypot(px-X,pz-Z)<20)continue;cr(px,py,pz,br?1:.8);const q=V(px,py+1,pz);if(prev&&i%15==0)arcs.push([prev,q]);prev=q}});
for(let i=0,n=0;i<900&&n<46;i++){const x=X-440+hash(i,31)*640,z=Z-260+hash(31,i)*640,h=at(x,z);if(h<45||Math.hypot(x-X,z-Z)<180)continue;n++;
const big=2+hash(i,i)*6;cr(x,h+big*.5,z,big,.3,-.2);cr(x+big,at(x+big,z)+big*.3,z,big*.5,-.5,.2);if(n%5==0)arcs.push([V(x,h+big*1.5,z),V(x+big,h+big,z)])}
for(const F of frames)if(F.hw&&Math.hypot(F.x-X,F.z-Z)<330){const[x,z]=toW(F,F.hw+1,F.hd+1);cr(x,at(x,z)+.6,z,.9,.2,.2)}
// fonte ancestral: pedestais, inscrições e arcos ao redor da Pedra do Raio
const dark=new THREE.MeshLambertMaterial({color:0x2a2833,emissive:0x0c0820}),ped=new THREE.InstancedMesh(new THREE.CylinderGeometry(.9,1.3,4,6),dark,10),tips=[];
for(let i=0;i<10;i++){const a=i*.628+.3,x=X+Math.cos(a)*18,z=Z+Math.sin(a)*18,y=at(x,z);o.position.set(x,y+2,z);o.updateMatrix();ped.setMatrixAt(i,o.matrix);cr(x,y+5.4,z,1.4);tips.push(V(x,y+6.8,z));solid.push([x,z,1.3])}
G.add(ped);tips.forEach((p,i)=>arcs.push([p,tips[(i+1)%10]],[p,V(X,p.y+10,Z)]));
const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d');c.strokeStyle='#8c7bff';c.lineWidth=5;c.translate(512,512);
for(const r of[350,430,500]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
for(let i=0;i<40;i++){c.save();c.rotate(i*.157);c.translate(0,-390);c.beginPath();for(let k=0;k<5;k++)c[k?'lineTo':'moveTo'](hash(i,k)*36-18,hash(k,i)*48-24);c.stroke();c.restore()}
const rg=new THREE.RingGeometry(9,20,64),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),z=rp.getY(i);rp.setXYZ(i,X+x,at(X+x,Z+z)+.45,Z+z)}
const runes=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:ADD,side:THREE.DoubleSide}));G.add(runes);
// torres condutoras: anéis metálicos e energia em espiral
const metal=new THREE.MeshPhongMaterial({color:0x9aa0b5,specular:0xffffff,shininess:80}),helix=new THREE.TubeGeometry(Object.assign(new THREE.Curve(),{getPoint(u,v=V(0,0,0)){const r=5.8-u*4.4,a=u*38;return v.set(Math.cos(a)*r,u*50,Math.sin(a)*r)}}),220,.22,5);
const hm=i=>flow('varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`uniform float h[6];varying vec2 v;void main(){float p=pow(.5+.5*sin(v.x*50.-t*7.),8.)+pow(.5+.5*sin(v.x*30.+t*5.),10.);gl_FragColor=vec4(vec3(.45,.4,1.)*(.3+p+h[${i}]*2.),.9);}`,{transparent:true,depthWrite:false,blending:ADD});
for(let i=0;i<6;i++){const a=i*1.047,x=X+Math.cos(a)*175,z=Z+Math.sin(a)*175,y=at(x,z),s=new THREE.Mesh(helix,hm(i));s.position.set(x,y,z);G.add(s);
for(let k=1;k<5;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(5.6-k*.9,.3,6,20),metal);r.position.set(x,y+k*10,z);r.rotation.x=1.5708;G.add(r)}}
// caverna energizada (a mesma que já existe)
const cave=CAVES[3],glow=new THREE.PointLight(0x7a5cff,0,55);{const[x,z]=toW(cave,0,-28);glow.position.set(x,cave.y+7,z);scene.add(glow)}
let last;for(const[col,row]of[[1,1],[5,1],[7,1],[2,2],[6,2],[1,4],[5,4],[7,4],[3,6]]){const[x,z]=toW(cave,-28+col*7,-52.5+row*7),s=1+hash(col,row)*2;cr(x,cave.y+s*.7,z,s,.3,.2);cr(x+1.5,cave.y+.6,z+1,s*.45,-.5,0);const q=V(x,cave.y+s*1.8,z);if(last&&last.distanceTo(q)<24)arcs.push([last,q]);last=q;motes.push([x,cave.y+3,z,0])}
// instâncias de pedras e cristais
const rm=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),dark,rocks.length);rocks.forEach(([x,y,z,s],i)=>{o.position.set(x,y,z);o.rotation.set(i,i*2,i*3);o.scale.set(s,s*.7,s);o.updateMatrix();rm.setMatrixAt(i,o.matrix)});rm.frustumCulled=false;G.add(rm);
const cm=flow('varying vec3 p,n,w;void main(){p=position;vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);w=q.xyz;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}',
`varying vec3 p,n,w;void main(){vec3 f=normalize(cross(dFdx(w),dFdy(w)));float r=pow(1.-abs(dot(f,normalize(cameraPosition-w))),2.),e=pow(1.-abs(sin(p.x*6.+p.y*4.-t*3.+sin(p.z*7.+t*2.))),7.);
vec3 c=mix(vec3(.12,.16,.55),vec3(.42,.18,.75),.5+.5*sin(w.x*.1+w.z*.13));gl_FragColor=vec4(c*(.7+.6*abs(f.y+f.x*.5))+vec3(.6,.7,1.)*(e*.8+r*.6),.86);}`,{transparent:true,extensions:{derivatives:true}});
const gm=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),cm,crys.length);crys.forEach(([x,y,z,s,tx,tz],i)=>{o.position.set(x,y,z);o.rotation.set(tz,i*2.4,tx);o.scale.set(s*(.35+hash(i,2)*.25),s*(1+hash(2,i)*.6),s*.45);o.updateMatrix();gm.setMatrixAt(i,o.matrix)});gm.frustumCulled=false;G.add(gm);
// faíscas, partículas e pequenos arcos
const mk=n=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));return g};
const sp=new THREE.Points(mk(160),new THREE.PointsMaterial({color:0xaebcff,size:.55,transparent:true,depthWrite:false,blending:ADD}));sp.frustumCulled=false;G.add(sp);
const zap=new THREE.LineSegments(mk(400),new THREE.LineBasicMaterial({color:0xdcd4ff,transparent:true,blending:ADD}));zap.frustumCulled=false;G.add(zap);
let next=0;
return t=>{const s=t/1000;G.visible=Math.hypot(cam.position.x-X,cam.position.z-Z)<2500;glow.intensity=Math.hypot(focus.x-glow.position.x,focus.z-glow.position.z)<70?1.3+Math.sin(s*5)*.3:0;if(!G.visible||Math.hypot(cam.position.x-X,cam.position.z-Z)>globalThis.alcance)return;
U.t.value=s;const T=(globalThis.elTargets||[]).filter(a=>a.kind==1);U.h.value.forEach((v,i)=>U.h.value[i]=T[i]?T[i].hit:0);runes.material.opacity=.45+.3*Math.sin(s*1.5);
const Q=sp.geometry.attributes.position.array;for(let i=0;i<160;i++){const m=i<90?spots[(i*7)%spots.length]:null,f=motes[i%motes.length],u=(s*(m?.9:.35)+hash(i,5))%1,a=i*2.4;
if(m)Q.set([m.x+Math.cos(a)*u*1.6,m.y+u*(1-u)*6,m.z+Math.sin(a)*u*1.6],i*3);else if(f)Q.set([f[0]+Math.cos(a+s)*2,f[1]+(f[3]?3-u*7:u*5-2),f[2]+Math.sin(a+s)*2],i*3)}sp.geometry.attributes.position.needsUpdate=true;
if(t>next){next=t+90;const L=zap.geometry.attributes.position.array;let n=0;const beat=t/600|0;arcs.forEach(([a,b],k)=>{if(hash(k,beat)<.86||a.distanceTo(cam.position)>400||n>1150)return;let p=a;for(let i=1;i<=8;i++){const q=a.clone().lerp(b,i/8),j=i<8?a.distanceTo(b)*.07:0;q.x+=(Math.random()-.5)*j;q.y+=(Math.random()-.5)*j;q.z+=(Math.random()-.5)*j;L.set([p.x,p.y,p.z,q.x,q.y,q.z],n);n+=6;p=q}});zap.geometry.setDrawRange(0,n/3);zap.geometry.attributes.position.needsUpdate=true}}});
// ===== ALDEIA DA TEMPESTADE: civilização tecnológica ancestral =====
const tec=mod('tec',()=>{
const X=-460,Z=460,Y=at(X,Z),G=new THREE.Group(),V=(x,y,z)=>new THREE.Vector3(x,y,z),o=new THREE.Object3D(),up=V(0,1,0);scene.add(G);
const std=(c,e)=>new THREE.MeshPhongMaterial({color:c,emissive:e||0,specular:0xcdd6ff,shininess:70});
const METAL=std(0x8d96ab),DARK=std(0x2b2d3a),GLOW=std(0x6f8cff,0x4a5cff),VIO=std(0xb48cff,0x6a30c0);
const lots=new Map(),put=(g,m,x,y,z,ry,sx,sy,sz)=>{const k=g.uuid+m.uuid;if(!lots.has(k))lots.set(k,{g,m,l:[]});o.position.set(x,y,z);o.rotation.set(0,ry||0,0);o.scale.set(sx||1,sy||sx||1,sz||sx||1);o.updateMatrix();lots.get(k).l.push(o.matrix.clone())};
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(1,1,1,10),TOR=new THREE.TorusGeometry(1,.09,6,28),GEM=new THREE.OctahedronGeometry(1,0);
const spin=[],one=(g,m,x,y,z,s,ax,v,par)=>{const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.scale.setScalar(s||1);(par||G).add(a);if(v)spin.push([a,ax,v]);return a};
const gear=(()=>{const s=new THREE.Shape();for(let i=0;i<=40;i++){const a=i/40*6.283,r=(i>>1)%2?1:.8;s[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const h=new THREE.Path();h.absarc(0,0,.3,0,6.283,true);s.holes.push(h);return new THREE.ExtrudeGeometry(s,{depth:.18,bevelEnabled:false})})();
// condutos: núcleo luminoso, trilhos e braçadeiras metálicas
const segs=[],pipe=(a,b,id,d)=>{const v=b.clone().sub(a),l=v.length();if(l<.05)return d;o.position.copy(a).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(up,v.normalize());o.scale.set(.24,l+.15,.24);o.updateMatrix();segs.push({m:o.matrix.clone(),d,l,id});
const side=V(v.z,0,-v.x);if(side.length()<.1)side.set(1,0,0);side.normalize().multiplyScalar(.42);for(const e of[-1,1]){o.position.copy(a).addScaledVector(v,l/2).addScaledVector(side,e);o.scale.set(.1,l,.1);o.updateMatrix();const k=CYL.uuid+METAL.uuid;if(!lots.has(k))lots.set(k,{g:CYL,m:METAL,l:[]});lots.get(k).l.push(o.matrix.clone())}
o.position.copy(a);o.quaternion.setFromUnitVectors(V(0,0,1),v);o.scale.setScalar(.52);o.updateMatrix();const k=TOR.uuid+DARK.uuid;if(!lots.has(k))lots.set(k,{g:TOR,m:DARK,l:[]});lots.get(k).l.push(o.matrix.clone());return d+l};
const ground=(x,z)=>V(x,at(x,z)+.55,z),route=(pts,id)=>{let d=0,p=ground(...pts[0]);for(let i=1;i<pts.length;i++){const[ax,az]=pts[i-1],[bx,bz]=pts[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/6);for(let k=1;k<=n;k++){const q=ground(mix(ax,bx,k/n),mix(az,bz,k/n));d=pipe(p,q,id,d);p=q}}return[p,d]};
// casas: pilares metálicos, painéis, engrenagem, anéis no mastro e conduto até o cristal
const tg=globalThis.elTargets||[];
const houses=frames.filter(F=>F.hw&&Math.hypot(F.x-X,F.z-Z)<330);
houses.forEach((F,i)=>{const{hw,hd,h}=F,w=(x,z,y)=>{const[a,b]=toW(F,x,z);return V(a,F.y+y,b)},box=(x,y,z,m,sx,sy,sz)=>{const p=w(x,z,y);put(BOX,m,p.x,p.y,p.z,F.a,sx,sy,sz)};
const id=tg.findIndex(t=>t.house==F);
for(const e of[-1,1]){for(const f of[-1,1])box(e*(hw+.15),h/2,f*(hd+.15),METAL,.55,h+.4,.55);box(e*hw*.62,h*.72,hd+.36,i%2?VIO:GLOW,.28,h*.34,.12)}
for(const y of[h*.52,h+.25]){box(0,y,hd+.3,DARK,hw*2+.5,.35,.2);box(0,y,-hd-.3,DARK,hw*2+.5,.35,.2)}
const gp=w(hw+.35,0,h*.55),gr=one(gear,METAL,gp.x,gp.y,gp.z,1.3+i%3*.35);gr.rotation.y=F.a+1.5708;
const top=F.y+h;if(i%3==1)for(const e of[-1,1]){const p=w(e*hw*.7,0,h);put(CYL,DARK,p.x,p.y+2,p.z,0,.5,4,.5);put(GEM,VIO,p.x,p.y+4.8,p.z,0,.6,1.1,.6)}
const c0=w(-hw*.7,hd+.55,.5),[end,d]=route([[X,Z],[mix(X,c0.x,.55),mix(Z,c0.z,.2)],[c0.x,c0.z]],id);
const c1=w(-hw*.7,hd+.55,h+.4),c2=V(F.x,top+.9,F.z);let dd=pipe(end,c0,id,d);dd=pipe(c0,c1,id,dd);dd=pipe(c1,c2,id,dd);pipe(c2,V(F.x,top+10,F.z),id,dd)});
// geradores com anéis giratórios e turbinas
const fit=(x,z)=>!wet[Math.round((z+1000)/5)*N+Math.round((x+1000)/5)]&&houses.every(F=>Math.hypot(F.x-x,F.z-z)>F.hw+11);
const floats=[];let n=0;for(let i=0;i<60&&n<7;i++){const a=i*2.4+.5,r=60+(i*17)%85,x=X+Math.cos(a)*r,z=Z+Math.sin(a)*r;if(!fit(x,z))continue;const y=at(x,z);route([[X,Z],[x,z]],-1);solid.push([x,z,6.5]);
put(CYL,DARK,x,y+.7,z,0,6.5,1.4,6.5);put(CYL,METAL,x,y+1.6,z,0,4.5,.5,4.5);for(let k=0;k<4;k++){const b=k*1.5708,px=x+Math.cos(b)*5,pz=z+Math.sin(b)*5;put(BOX,DARK,px,y+5,pz,-b,1,8,1.6);put(BOX,GLOW,px,y+9.3,pz,-b,.7,.6,.7)}
if(n%2){put(CYL,METAL,x,y+7,z,0,.8,11,.8);const hub=new THREE.Group();hub.position.set(x,y+13,z);hub.rotation.y=a;G.add(hub);const rot=new THREE.Group();hub.add(rot);for(let k=0;k<6;k++){const bl=new THREE.Mesh(BOX,METAL);bl.scale.set(.7,3.6,.15);bl.rotation.z=k*1.047;bl.position.set(-Math.sin(k*1.047)*2.2,Math.cos(k*1.047)*2.2,1.2);rot.add(bl)}one(GEM,VIO,0,0,1.9,.8,0,0,hub);spin.push([rot,'z',2.2])}
else{floats.push([one(GEM,n%4?VIO:GLOW,x,y+8,z,2,'y',.7),y+8]);}n++}
// Praça do Trovão: plataformas, anéis de contenção, braços mecânicos e painéis
for(const[r,m]of[[9.5,GLOW],[13,METAL],[22,DARK],[23,GLOW]]){const t=one(TOR,m,X,Y+1,Z,r);t.rotation.x=1.5708}
for(let k=0;k<3;k++){const piv=new THREE.Group();piv.position.set(X,Y+15,Z);piv.rotation.y=k*2.1;G.add(piv);const t=new THREE.Mesh(new THREE.TorusGeometry(10.5+k*1.5,.25,8,96),k==1?VIO:METAL);t.rotation.x=1.5708+.14+k*.05;piv.add(t);spin.push([piv,'y',(k%2?-1:1)*(.35+k*.12)])}
for(let k=0;k<4;k++){const b=k*1.5708+.785,c=Math.cos(b),s=Math.sin(b),P=(r,y)=>V(X+c*r,Y+y,Z+s*r),arm=(p,q,w)=>{const v=q.clone().sub(p),a=one(CYL,DARK,0,0,0);a.position.copy(p).addScaledVector(v,.5);a.scale.set(w,v.length(),w);a.quaternion.setFromUnitVectors(up,v.normalize())};
const p0=P(18,0),p1=P(20,15),p2=P(16,23);arm(p0,p1,.9);arm(p1,p2,.55);for(const p of[p1,p2])one(GEM,GLOW,p.x,p.y,p.z,1.1);solid.push([p0.x,p0.z,1.4]);
const q=P(20,0);put(BOX,DARK,q.x,Y+1.4,q.z,-b,1,2.8,3);put(BOX,k%2?VIO:GLOW,X+c*20.6,Y+2.2,Z+s*20.6,-b,.15,.9,2.4)}
// instâncias
for(const{g,m,l}of lots.values()){const im=new THREE.InstancedMesh(g,m,l.length);l.forEach((mt,i)=>im.setMatrixAt(i,mt));im.frustumCulled=false;G.add(im)}
const cg=CYL.clone(),data=new Float32Array(segs.length*3),hit=new Float32Array(segs.length);segs.forEach((s,i)=>data.set([s.d,s.l,s.id%2],i*3));
cg.setAttribute('aD',new THREE.InstancedBufferAttribute(data,3));const ha=new THREE.InstancedBufferAttribute(hit,1);cg.setAttribute('aH',ha);
const U={t:{value:0}},core=new THREE.InstancedMesh(cg,new THREE.ShaderMaterial({uniforms:U,vertexShader:'attribute vec3 aD;attribute float aH;varying float d,h,k;void main(){d=aD.x+(position.y+.5)*aD.y;h=aH;k=abs(aD.z);gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
fragmentShader:'uniform float t;varying float d,h,k;void main(){float p=pow(.5+.5*sin(d*.35-t*5.),10.),b=pow(.5+.5*sin(d*.5+t*14.),4.)*h;vec3 c=mix(vec3(.2,.4,1.),vec3(.6,.25,1.),k);gl_FragColor=vec4(c*(.65+h*.6)+vec3(.7,.8,1.)*(p+b),1.);}'}),segs.length);
segs.forEach((s,i)=>core.setMatrixAt(i,s.m));core.frustumCulled=false;G.add(core);
let last=0;
return t=>{const dt=Math.min(.05,(t-last)/1000),s=t/1000;last=t;G.visible=Math.hypot(cam.position.x-X,cam.position.z-Z)<2200;if(!G.visible||Math.hypot(cam.position.x-X,cam.position.z-Z)>globalThis.alcance)return;U.t.value=s;
for(const[a,ax,v]of spin)a.rotation[ax]+=v*dt;for(const[a,y]of floats)a.position.y=y+Math.sin(s*1.5+y)*.8;
segs.forEach((g,i)=>hit[i]=g.id>=0&&tg[g.id]?tg[g.id].hit:0);ha.needsUpdate=true}});

// ========== 16-air-village.js ==========
// ===== Aldeia do Ar =====
// Arquivo: js/16-air-village.js

// ===== ALDEIA DO AR: ilha flutuante com Templo do Ar, Pedra do Ar, mini tornados e correntes ascendentes =====
const ar=mod('ar',()=>{
const X=460,Z=-460,IX=460,IZ=-575,H0=150,o=new THREE.Object3D(),V=(x,y,z)=>new THREE.Vector3(x,y,z),rnd=Math.random;
const F=Fr(IX,IZ,0,H0),g=group(F);frames.push(F);
const MARB=0xeee8d8,ROOF=0x6f93a8,WOOD=0x8a6a45,p=(w,h,d,c,x,y,z,hard)=>part(F,g,w,h,d,c,x,y,z,hard);
const M=(geo,m,x,y,z,par)=>{const a=new THREE.Mesh(geo,m);a.position.set(x,y,z);(par||g).add(a);return a};
// rocha irregular, grama, pedras pendentes, raízes e árvores
const rock=new THREE.MeshLambertMaterial({color:0x8a8175}),grass=new THREE.MeshLambertMaterial({color:0x5f8f4a});
function isle(par,r,h,y){const q=new THREE.CylinderGeometry(r,r*.08,h,44,14),a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),yy=a.getY(i),z=a.getZ(i),u=.5-yy/h,an=Math.atan2(z,x);
const k=u<.02?1:Math.min(1,1+(noise(an*5+r,u*7)-.5)*.7+(noise(an*17,u*19)-.5)*.3);a.setXYZ(i,x*k,yy+(u>.02&&u<.98?(noise(an*9,u*11)-.5)*h*.12:0),z*k)}
const n=q.toNonIndexed();n.computeVertexNormals();M(n,rock,0,y-h/2-.4,0,par);M(new THREE.CylinderGeometry(r,r*.99,.8,44),grass,0,y-.45,0,par);
for(let i=0;i<14;i++){const an=i*2.4,d=r*(.55+hash(i,r)*.3),s=r*.04+hash(r,i)*r*.08;M(new THREE.DodecahedronGeometry(s,0),rock,Math.cos(an)*d,y-h*(.35+hash(i,3)*.6),Math.sin(an)*d,par);
M(new THREE.CylinderGeometry(.12,.5,h*.35,5),mat(0x5b4330),Math.cos(an+1)*d,y-h*.25,Math.sin(an+1)*d,par).rotation.z=Math.cos(an)*.3}}
isle(g,60,75,0);
const trees=new THREE.InstancedMesh(species[0][0],treeMat,22);for(let i=0;i<22;i++){const a=.55+i/22*5.2+(i%2)*.08,d=44+i%3*5;o.position.set(Math.sin(a+3.14159)*d,0,Math.cos(a+3.14159)*d);o.rotation.set(0,i*2,0);o.scale.setScalar(.55+hash(i,8)*.35);o.updateMatrix();trees.setMatrixAt(i,o.matrix);trees.setColorAt(i,new THREE.Color(0xffffff))}trees.frustumCulled=false;g.add(trees);
// parapeito na borda (aberto ao sul, para o elevador)
for(let i=0;i<64;i++){const a=i/64*6.2832,x=Math.sin(a)*56,z=Math.cos(a)*56;if(z>50&&Math.abs(x)<7)continue;p(1,1.6,1,MARB,x,.8,z,true);const n=(i+.5)/64*6.2832;p(5.7,.4,.5,MARB,Math.sin(n)*56,1.5,Math.cos(n)*56).rotation.y=n;
F.walls.push({x:Math.sin(n)*56,z:Math.cos(n)*56,hw:Math.abs(Math.cos(n))*2.4+.5,hd:Math.abs(Math.sin(n))*2.4+.5,y0:H0,y1:H0+1.6,on:!(z>50&&Math.abs(x)<12)})}
// castelo: salão de 36 x 30 m, porta monumental, biblioteca, câmara do Ar, escada e terraço
for(const s of[-1,1]){p(1,12,30,MARB,s*18,6,0,true);p(13,12,1,MARB,s*11.5,6,15,true);p(1.6,13,1.6,MARB,s*5.6,6.5,16,true);
for(const z of[-8,0,8]){p(.3,4,2.4,0x9fd8ff,s*18.5,6.5,z);p(1.6,13,1.6,MARB,s*19,6.5,z+4)}for(const z of[-7,2,9])p(1.2,12,1.2,MARB,s*7,6,z,true)}
p(36,12,1,MARB,0,6,-15,true);p(10,4,1,MARB,0,10,15);p(12,.6,2,ROOF,0,12.8,16.4);
p(1,8,9,MARB,-9,4,-10.5,true);for(let k=0;k<4;k++){p(.8,5,3,WOOD,-17,2.5,-13+k*3.6,true);for(let q=0;q<3;q++)p(.5,.7,2.6,[0x9a3a3a,0x3a5a8a,0x3a7a4a][(k+q)%3],-16.6,1+q*1.5,-13+k*3.6)}
for(let k=0;k<12;k++)p(4,k+1,1.8,MARB,15,(k+1)/2,10-k*1.8);
p(31,.6,30,MARB,-2.5,11.7,0);p(5,.6,4,MARB,15.5,11.7,-13);p(5,.6,3,MARB,15.5,11.7,13.5);
for(const s of[-1,1]){p(.6,1.4,30,MARB,s*18,12.7,0,true);p(36,1.4,.6,MARB,0,12.7,s*15,true)}
for(const[x,z]of[[-21,-18],[21,-18],[-21,18],[21,18]]){M(new THREE.CylinderGeometry(4,4.6,28,20),mat(MARB),x,14,z);M(new THREE.SphereGeometry(4.6,20,10,0,6.29,0,1.571),mat(ROOF),x,28,z);M(new THREE.ConeGeometry(.6,6,8),mat(0xd9c27a),x,35,z);M(new THREE.TorusGeometry(4.3,.45,6,24),mat(MARB),x,20,z).rotation.x=1.5708;
for(let k=0;k<4;k++){const a=k*1.5708;M(new THREE.BoxGeometry(1.2,3,.4),mat(0x9fd8ff),x+Math.sin(a)*4.1,23,z+Math.cos(a)*4.1).rotation.y=a}F.walls.push({x,z,hw:3.8,hd:3.8,y0:H0,y1:H0+28,on:true})}
M(new THREE.CylinderGeometry(1.6,2.4,2,8),mat(MARB),0,1,-9);const heart=M(new THREE.OctahedronGeometry(1.4,1),mat(0xbff4ff,{emissive:0x3a8aa0}),0,4,-9);F.walls.push({x:0,z:-9,hw:1.8,hd:1.8,y0:H0,y1:H0+2,on:true});
const LZ=66;p(9,.8,8,MARB,0,-.4,59);
F.floors.push((x,z)=>Math.hypot(x,z)<56||(Math.abs(x)<4.5&&z>0&&z<=63)?0:null,
(x,z)=>x>13&&x<17&&z<10.9&&z>-10.7?Math.min(12,(10.9-z)/21.6*12):null,(x,z)=>Math.abs(x)<18&&Math.abs(z)<15&&!(x>13&&z<12&&z>-11)?12:null);
F.in=(x,z)=>Math.abs(x)<17&&Math.abs(z)<14&&hero.y>H0-1&&hero.y<H0+9;
// ilhas menores
const small=[[350,120,-600,16],[585,105,-545,12],[550,175,-640,20]].map(([x,y,z,r])=>{const s=new THREE.Group();s.position.set(x,y,z);scene.add(s);isle(s,r,r*1.6,0);return{s,y}});
// Pedra do Ar
const Y=at(X,Z);M(new THREE.CylinderGeometry(4,6.5,8,10),mat(MARB),X,Y+4,Z,scene);
const gem=new THREE.OctahedronGeometry(1,1),air=M(gem,new THREE.MeshPhongMaterial({color:0xdffaff,emissive:0x3fb8d0,specular:0xffffff,shininess:120,transparent:true,opacity:.65,flatShading:true}),X,Y+15,Z,scene);air.scale.set(3.4,5.6,3.4);
const bits=[0,1,2,3,4,5,6,7].map(i=>M(gem,air.material,0,0,0,scene));
// partículas
const cloud=(n,c,s,op)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const a=new THREE.Points(q,new THREE.PointsMaterial({color:c,size:s,transparent:true,opacity:op,depthWrite:false}));a.frustumCulled=false;scene.add(a);return a};
const winds=cloud(420,0xeafcff,.55,.7);
// mini tornados: partículas com forças tangencial, radial, ascendente, gravidade, arrasto e turbulência
const NP=420,NL=90,leafGeo2=new THREE.PlaneGeometry(.55,.3),leafM=new THREE.MeshLambertMaterial({color:0x9a9a45,side:THREE.DoubleSide});
const twisters=[0,1].map(k=>{const dust=cloud(NP,0xd8ccb0,1.1,0),leaves=new THREE.InstancedMesh(leafGeo2,leafM,NL);leaves.frustumCulled=false;scene.add(leaves);
return{dust,leaves,wait:2+k*14,age:0,life:0,P:[...Array(NP+NL)].map(()=>({x:0,y:0,z:0,u:0,v:0,w:0,m:rnd()}))}});
function spawn(T){const a=rnd()*6.283,r=40+rnd()*100;T.x=X+Math.cos(a)*r;T.z=Z+Math.sin(a)*r;if(wet[Math.round((T.z+1000)/5)*N+Math.round((T.x+1000)/5)])return;
T.life=18+rnd()*14;T.age=0;T.H=14+rnd()*16;T.spin=(rnd()<.5?-1:1)*(10+rnd()*8);T.str=.7+rnd()*.5;T.dx=(rnd()-.5)*3;T.dz=(rnd()-.5)*3;
for(const q of T.P){const b=rnd()*6.283,d=1+rnd()*7;q.x=T.x+Math.cos(b)*d;q.z=T.z+Math.sin(b)*d;q.y=at(q.x,q.z)+.15;q.u=q.v=q.w=0;q.top=rnd()}}
function sim(T,dt,t){if(!T.life){T.dust.visible=T.leaves.visible=false;if((T.wait-=dt)<0)spawn(T);return}
T.age+=dt;const u=T.age/T.life;if(u>=1){T.life=0;T.wait=8+rnd()*20;return}
const I=sm(u/.3)*sm((1-u)/.35)*T.str;T.x+=(T.dx+Math.sin(t*.7)*1.5)*dt;T.z+=(T.dz+Math.cos(t*.9)*1.5)*dt;const gy=at(T.x,T.z),D=T.dust.geometry.attributes.position.array;
T.P.forEach((q,i)=>{const leaf=i>=NP,h=q.y-gy,top=T.H*(.3+.7*q.top)*Math.max(.15,I),sway=Math.sin(h*.22+t*2)*h*.07,cx=T.x+sway,cz=T.z+Math.cos(h*.18+t*1.6)*h*.06;
const rx=q.x-cx,rz=q.z-cz,r=Math.hypot(rx,rz)||.01,R=(.7+h*.24)*(.6+q.m*.8),pull=I*(leaf?.6:1)*(r<30?1:0),vt=T.spin*I*Math.min(r/R,R/r);
const tx=-rz/r,tz=rx/r,drag=leaf?1.6:2.4;
q.u+=((tx*vt-q.u)*drag*pull-rx/r*(r-R)*2.2*pull+(rnd()-.5)*14*I)*dt;
q.w+=((tz*vt-q.w)*drag*pull-rz/r*(r-R)*2.2*pull+(rnd()-.5)*14*I)*dt;
q.v+=((h<top?(leaf?15:19)*I*(1.3-q.m*.5):0)-9.8-q.v*1.3)*dt;
q.x+=q.u*dt;q.y+=q.v*dt;q.z+=q.w*dt;const f=at(q.x,q.z)+.15;if(q.y<f){q.y=f;q.v=0;q.u*=.9;q.w*=.9}
if(leaf){o.position.set(q.x,q.y,q.z);o.rotation.set(q.y>f?t*5+i:1.57,i,q.y>f?t*3:0);o.scale.setScalar(.7+q.m);o.updateMatrix();T.leaves.setMatrixAt(i-NP,o.matrix)}else D.set([q.x,q.y,q.z],i*3)});
T.dust.material.opacity=.55*sm(u/.12)*sm((1-u)/.2);T.dust.visible=T.leaves.visible=true;T.dust.geometry.attributes.position.needsUpdate=T.leaves.instanceMatrix.needsUpdate=true}
let last=0;
return t=>{const dt=Math.min(.05,(t-last)/1000),s=t/1000;last=t;
if(Math.hypot(cam.position.x-X,cam.position.z-Z)>globalThis.alcance)return;
for(const T of twisters)sim(T,dt,s);
heart.rotation.y=s*.6;heart.position.y=4+Math.sin(s)*.3;
air.rotation.y=s*.25;air.position.y=Y+15+Math.sin(s*.8)*.6;bits.forEach((b,i)=>{const a=s*.6+i*.785;b.position.set(X+Math.cos(a)*7,Y+13+Math.sin(a*2+i)*2.5,Z+Math.sin(a)*7);b.rotation.set(a,a,0);b.scale.set(.35,.7,.35)});
// correntes: espirais na Pedra do Ar, colunas ascendentes sob a ilha e junto ao elevador
const W=winds.geometry.attributes.position.array;for(let i=0;i<420;i++){const u=(s*(.08+hash(i,4)*.06)+hash(i,2))%1;
if(i<180){const a=s*1.8+i*.35,r=5+(i%3)*1.4;W.set([X+Math.cos(a)*r,Y+8+u*15,Z+Math.sin(a)*r],i*3)}else{const n=i%3,cx=[IX,IX-48,IX+52][n],cz=[IZ+LZ,IZ+45,IZ+30][n],a=u*18+i,r=3+u*4,b=at(cx,cz);W.set([cx+Math.cos(a)*r,b+u*(H0-b),cz+Math.sin(a)*r],i*3)}}winds.geometry.attributes.position.needsUpdate=true}});

// ========== 17-elevators-clouds.js ==========
// ===== Elevadores e nuvens =====
// Arquivo: js/17-elevators-clouds.js

// ===== ELEVADORES DAS ILHAS: esperam 10 s, sobem em 14 s, esperam 10 s e descem =====
const elev=mod('elevadores',()=>{const decor=[];
const MARB=mat(0xeee8d8),LUZ=mat(0x8fe8ff,{emissive:0x2a8aa0}),lifts=[],aviso=document.createElement('div');
aviso.style.cssText='position:fixed;left:8px;right:8px;top:18%;text-align:center;text-shadow:0 1px 4px #000;pointer-events:none';document.body.appendChild(aviso);
const piso=(x,z,y,fn)=>{const F=Fr(x,z,0,y);F.in=()=>false;F.floors.push(fn);frames.push(F);return F};
// ponto livre: sem casas, obstáculos ou água, e com chão quase plano
function livre(x,z){const h=[];for(let a=0;a<8;a++)h.push(at(x+Math.cos(a*.785)*5,z+Math.sin(a*.785)*5));h.push(at(x,z));
const ok=Math.max(...h)-Math.min(...h)<1.3&&!wet[Math.round((z+1000)/5)*N+Math.round((x+1000)/5)]&&frames.every(F=>!F.hw||Math.hypot(F.x-x,F.z-z)>F.hw+7)&&solid.every(([a,b,r])=>Math.hypot(a-x,b-z)>r+5);return{ok,y:Math.max(...h)+.3}}
function lift(x,z,top,fase){const g=new THREE.Group(),m=(geo,mt,y)=>{const a=new THREE.Mesh(geo,mt);a.position.y=y;g.add(a);return a};
m(new THREE.CylinderGeometry(5.2,4.6,.8,24),MARB,-.4);m(new THREE.TorusGeometry(5,.18,6,32),LUZ,.05).rotation.x=1.5708;g.userData.dyn=1;scene.add(g);
const base=livre(x,z).y,F=piso(x,z,base,(a,b)=>Math.hypot(a,b)<5.4?0:null);g.position.set(x,base,z);
const anel=new THREE.Mesh(new THREE.TorusGeometry(5.8,.3,6,32),LUZ);anel.rotation.x=1.5708;anel.position.set(x,base,z);scene.add(anel);lifts.push({g,F,x,z,base,top,fase})}
// ilha grande: acesso pelo sul, onde o parapeito é aberto
lift(460,-509,150,0);
// ilhas menores: piso firme, parapeito invisível e um elevador em cada
[[350,120,-600,16],[585,105,-545,12],[550,175,-640,20]].forEach(([x,y,z,r],n)=>{let ang=0;for(let i=0;i<64;i++){const a=i*.098+.05,px=x+Math.sin(a)*(r+3.5),pz=z+Math.cos(a)*(r+3.5);if(livre(px,pz).ok){ang=a;break}}
const I=piso(x,z,y,(a,b)=>Math.hypot(a,b)<r?0:null),post=new THREE.CylinderGeometry(.3,.4,1.4,8);
const G=group(I),o=new THREE.Object3D();decor.push(G);
for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])part(I,G,.7,4.4,.7,0xeee8d8,a,2.2,b,true);
shape(G,new THREE.ConeGeometry(5.6,2.4,4),0x6f93a8,0,5.6,0).rotation.y=.785;
const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.9),mat(0xbff4ff,{emissive:0x3a8aa0}));cr.position.y=2;cr.scale.y=1.6;G.add(cr);
const at2=(d,k)=>[Math.sin(ang+d)*r*k,Math.cos(ang+d)*r*k];
const[bx,bz]=at2(3.14,.65);chest(I,G,bx,0,bz,['Pena dos Ventos!','Cristal do céu!','Mapa das nuvens!'][n]);
for(const d of[1.7,-1.7,2.5]){const[a,b]=at2(d,.72),m=new THREE.Mesh(species[0][0],treeMat);m.position.set(a,0,b);m.scale.setScalar(.6);G.add(m);I.walls.push({x:a,z:b,hw:.4,hd:.4,y0:y,y1:y+3,on:true})}
for(let i=0;i<36;i++){const a=i/36*6.2832,d=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));if(Math.abs(d)<.45)continue;const px=Math.sin(a)*(r-.6),pz=Math.cos(a)*(r-.6),s=new THREE.Mesh(post,MARB);s.position.set(x+px,y+.7,z+pz);scene.add(s);
I.walls.push({x:px,z:pz,hw:r*.09,hd:r*.09,y0:y,y1:y+1.4,on:true})}
lift(x+Math.sin(ang)*(r+3.5),z+Math.cos(ang)*(r+3.5),y,(n+1)*9)});
globalThis.elLifts=lifts;
return t=>{let txt='';for(const G of decor)G.visible=Math.hypot(cam.position.x-G.position.x,cam.position.z-G.position.z)<Math.max(900,globalThis.alcance);
for(const L of lifts){const c=(t/1000+L.fase)%48,k=c<10?0:c<24?sm((c-10)/14):c<34?1:1-sm((c-34)/14),y=mix(L.base,L.top,k);
const dentro=walk&&Math.hypot(hero.x-L.x,hero.z-L.z)<5.4&&Math.abs(hero.y-L.F.y)<1.7;
L.F.y=y;L.g.position.y=y;if(dentro&&!noAr)hero.y=y;
if(walk&&Math.hypot(hero.x-L.x,hero.z-L.z)<14)txt=c<10?'Elevador sobe em '+Math.ceil(10-c)+' s':c<24?'Subindo':c<34?'Elevador desce em '+Math.ceil(34-c)+' s':'Descendo'}
if(aviso.textContent!==txt)aviso.textContent=txt}});
// ===== NUVENS, FUMAÇA E VAPOR (poucos sprites) =====
const nuvens=mod('nuvens',()=>{
const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');
for(let i=0;i<16;i++){const x=64+Math.cos(i*2.4)*i*2,y=64+Math.sin(i*2.4)*i*1.2,q=g.createRadialGradient(x,y,0,x,y,30);q.addColorStop(0,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}
const map=new THREE.CanvasTexture(cv),L=[];
const puff=(c,op,x,y,z,w,h,sobe,i)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map,color:c,transparent:true,opacity:op,depthWrite:false}));m.scale.set(w,h,1);scene.add(m);L.push({m,op,x,y,z,w,h,sobe,f:hash(i,op*100),i})};
const ys=at(-460,460)+112;
for(let i=0;i<24;i++){const a=i*2.4,d=18+i*6;puff(i%3?0x3c3a52:0x55526e,.85,-460+Math.cos(a)*d,ys+hash(i,1)*14,460+Math.sin(a)*d,95,42,0,i)}
for(let i=0;i<18;i++){const a=i/18*6.283,d=62+hash(i,2)*30;puff(0xffffff,.7,460+Math.cos(a)*d,104+hash(i,3)*28,-575+Math.sin(a)*d,62,26,0,i)}
[[350,120,-600],[585,105,-545],[550,175,-640]].forEach(([x,y,z],n)=>{for(let i=0;i<3;i++)puff(0xffffff,.65,x+(i-1)*18,y-16-i*3,z+(i%2)*16-8,40,18,0,n*3+i)});
for(let i=0;i<14;i++)puff(i%2?0x4a4444:0x665c58,.6,720,222,720,34,28,110,i);
for(let k=0,n=0;k<600&&n<20;k++){const x=-460+(hash(k,5)-.5)*440,z=-460+(hash(5,k)-.5)*440;if(wet[Math.round((z+1000)/5)*N+Math.round((x+1000)/5)]){puff(0xe6f4f6,.28,x,at(x,z)+4,z,14,9,16,n);n++}}
return t=>{const s=t/1000;L.forEach(p=>{const m=p.m;m.visible=q>0||p.i%2==0;let x=p.x,y=p.y,z=p.z,o=p.op,k=1;
if(p.sobe){const u=(s*(p.sobe>50?.04:.12)+p.f)%1;y+=u*p.sobe;x+=u*u*p.sobe*.5;o*=Math.sin(u*3.1416);k=.5+u*1.3}else x+=Math.sin(s*.05+p.i)*8;
m.position.set(x,y,z);m.scale.set(p.w*k,p.h*k,1);m.material.opacity=o*clamp((cam.position.distanceTo(m.position)-20)/60,.12,1)})}});

// ========== 19-efeitos-literal.js ==========
// ===== GERADO a partir de elementaris_efeitos.html (versão com texturas e barreiras) =====
// Efeitos em coordenadas do mundo: cada disparo/defesa define sua origem e direção (setBase).

function __createEfeitosModule(opts){
const T=opts.T,S=opts.scene,glow=opts.glow;
const palco=new T.Group();S.add(palco);
const dot=document.createElement('canvas');dot.width=dot.height=64;const g=dot.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#fffa');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);const tex=new T.CanvasTexture(dot);
const parts=[];let M=1,tremor=0,corte=0,espelho=false;
/* atlas 4x2: 0 brilho, 1 chama, 2 gota, 3 rajada, 4 faísca, 5 fumaça, 6 folha, 7 espuma */
const at=document.createElement('canvas');at.width=512;at.height=256;const ax=at.getContext('2d');
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5;return s-Math.floor(s)};
const rd=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fb=(x,y)=>rd(x,y)*.55+rd(x*2.1,y*2.1)*.3+rd(x*4.3,y*4.3)*.15;
const lim=x=>Math.max(0,Math.min(1,x));
const FORMA=[
 (x,y,d)=>lim(1-d)**2,
 (x,y,d)=>lim((1-d-Math.max(0,-y)*.25)*2.6*(fb(x*3+5,y*2+9)-.22)),
 (x,y,d)=>{const q=Math.hypot(x*1.25,y);return lim((.75-q)*6)*(.35+.65*lim((q-.35)*3))+lim((.18-Math.hypot(x+.18,y+.25))*8)},
 (x,y)=>lim(1-Math.abs(x))**1.5*lim(1-Math.abs(y-x*x*.35+.1)*7),
 (x,y,d)=>lim(1-d*3)+lim(1-Math.abs(x*y)*40)*lim(1-d),
 (x,y,d)=>lim((1-d)*1.6*(fb(x*2.5+20,y*2.5)-.2)),
 (x,y)=>lim((1-Math.hypot(x*1.1,y*2.4))*5)*(Math.abs(y)<.03?.4:1),
 (x,y,d)=>lim((1-d)*3)*lim((fb(x*6,y*6)-.45)*5)];
if(ax.createImageData)FORMA.forEach((f,n)=>{const im=ax.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=i/63.5-1,y=j/63.5-1,k=(j*128+i)*4,d=Math.hypot(x,y);
 im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=255*lim(f(x,y,d))*lim((1-d)*6)}ax.putImageData(im,n%4*128,(n>>2)*128)});
const atlas=new T.CanvasTexture(at);atlas.flipY=false;const uE={value:400};
function sistema(max,mistura){const g=new T.BufferGeometry(),attr=n=>new T.BufferAttribute(new Float32Array(max*n),n).setUsage(T.DynamicDrawUsage);
 for(const[k,n]of[['position',3],['cor',4],['dado',3]])g.setAttribute(k,attr(n));
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:{mapa:{value:atlas},e:uE},transparent:true,depthWrite:false,blending:mistura,
 vertexShader:`attribute vec4 cor;attribute vec3 dado;uniform float e;varying vec4 c;varying vec2 d;void main(){c=cor;d=dado.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=dado.x*e*projectionMatrix[1][1]/max(.1,-m.z);}`,
 fragmentShader:`uniform sampler2D mapa;varying vec4 c;varying vec2 d;void main(){vec2 p=gl_PointCoord-.5;float s=sin(d.y),k=cos(d.y);p=mat2(k,s,-s,k)*p+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;
 vec2 uv=(p+vec2(mod(d.x,4.),floor(d.x/4.)))*vec2(.25,.5);gl_FragColor=vec4(c.rgb,c.a*texture2D(mapa,uv).a);
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;S.add(m);return{g,max,lista:[]}}
const LUZ=sistema(6000,T.AdditiveBlending),FUMO=sistema(700,T.NormalBlending),hsl={};
function novo(sis,p,cor,s,life,v,grav,tex,giro){if(sis.lista.length<sis.max)sis.lista.push({p:p.clone(),v:new T.Vector3(...v),c:cor,s,life,max:life,grav,tex,r:Math.random()*6.283,giro})}
function P(p,c,s=.25,life=.5,v=[0,0,0],grav=0){if(corte&&p.z>corte)return;
 if(espelho){p=V(-p.x,p.y,3.5-p.z);v=[-v[0],v[1],-v[2]]}
 if(X){p=aoMundo(p);v=girarV(v)}
 s*=M;const cor=new T.Color(c);cor.getHSL(hsl);const m=hsl.h,el=hsl.s<.5||hsl.l>.93?-1:m<.13?0:m>.38&&m<.5?2:m>.53&&m<.64?1:m>.68&&m<.84?3:-1;
 novo(LUZ,p,cor,s*[1.35,1.15,1.5,1.25][el]||s,life,v,grav,[1,2,3,4][el]??0,el==0?rnd(3):el<0?0:rnd(9));
 if(el<0)return;if(Math.random()<.45)novo(LUZ,p,cor,s*.9,life*.6,v,grav,0,0);
 if(Math.random()>.35)return;const q=()=>[v[0]*.5+rnd(1.6),v[1]*.5+rnd(1.6),v[2]*.5+rnd(1.6)];
 if(el==0){novo(LUZ,p,new T.Color('#ffc14d'),.07,life+.7,q(),-1.2,0,0);if(Math.random()<.2)novo(FUMO,p,new T.Color('#231c1c'),s*1.6,1.1,[rnd(.4),.9,rnd(.4)],0,5,rnd(1))}
 if(el==1){novo(LUZ,p,new T.Color('#cfeeff'),.09,life+.3,q(),7,2,0);if(Math.random()<.3)novo(LUZ,p,cor,s,life,q(),2,7,rnd(2))}
 if(el==2)novo(LUZ,p,new T.Color(Math.random()<.5?'#8fd68a':'#eafff5'),.11,life+.5,q(),.6,6,rnd(14));
 if(el==3)novo(LUZ,p,new T.Color('#f3e6ff'),.18,.18,q(),0,4,rnd(20))}
function particulas(dt){uE.value=opts.altura()/2;
 for(const sis of[LUZ,FUMO]){const L=sis.lista,{position,cor,dado}=sis.g.attributes;let n=0;
  for(const o of L){o.life-=dt;if(o.life<=0)continue;o.v.y-=o.grav*dt;o.p.addScaledVector(o.v,dt);o.r+=o.giro*dt;const k=o.life/o.max,fumo=sis==FUMO;
   position.setXYZ(n,o.p.x,o.p.y,o.p.z);cor.setXYZW(n,o.c.r,o.c.g,o.c.b,fumo?k*.55:Math.min(1,k*1.8));dado.setXYZ(n,o.s*(fumo?2-k:.35+.65*k),o.tex,o.r);L[n++]=o}
  L.length=n;sis.g.setDrawRange(0,n);position.needsUpdate=cor.needsUpdate=dado.needsUpdate=true}}
let X=null;const EY=new T.Vector3(0,1,0),ALC=10;
const aoMundo=p=>{const q=p.clone();if(X.k!==undefined&&X.k!==1)q.sub(X.c).multiplyScalar(X.k).add(X.c);return q.applyAxisAngle(EY,X.yaw).add(X.o)}; // k: poder carregado
const girarV=v=>new T.Vector3(...v).multiplyScalar(X.k||1).applyAxisAngle(EY,X.yaw).toArray();
/* distância percorrida (perde velocidade no fim) e força restante */
const anda=(t,d)=>ALC*(1-Math.pow(1-Math.min(1,t/d),1.7));
const some=(t,d)=>Math.max(.05,Math.min(1,(1-t/d)/.35));
const rnd=a=>(Math.random()-.5)*a,V=(x,y,z)=>new T.Vector3(x,y,z);
const spray=(p,c,n,f,s,life,g=0)=>{for(let i=0;i<n;i++)P(p,c,s,life,[rnd(f),rnd(f),rnd(f)],g)};
const fx=[],malhas=[],tempo={value:0};
const VS=`varying vec3 n,v,q;void main(){q=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}`;
/* modo 0: aura (brilha na borda, com faixas subindo); modo 1: luz volumétrica (densa no centro) */
const FS=`uniform vec3 cor;uniform float op,t,modo;varying vec3 n,v,q;void main(){float d=abs(dot(normalize(n),normalize(v)));
float f=pow(1.-d,2.2);float s=pow(.5+.5*sin(q.y*16.-t*7.+sin(q.x*9.+t*3.)*2.+sin(q.z*11.-t*2.)*2.),6.);
float a=modo<.5?f*1.3+s*.45+.04:pow(d,2.5);gl_FragColor=vec4(cor*(1.+f),a*op);}`;
const aura=(c,modo=0,op=1)=>new T.ShaderMaterial({uniforms:{cor:{value:new T.Color(c)},op:{value:op},t:tempo,modo:{value:modo}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:modo?T.FrontSide:T.DoubleSide});
function solta(m,vida,cresce,op){S.add(m);malhas.push({m,vida,max:vida,cresce,op})}
function tubo(pts,r,c,op,vida){const cam=new T.CurvePath();for(let i=1;i<pts.length;i++)cam.add(new T.LineCurve3(pts[i-1],pts[i]));
 solta(new T.Mesh(new T.TubeGeometry(cam,pts.length*3,r,6),aura(c,1,op)),vida,0,op)}
const anelG=new T.RingGeometry(.82,1,64),cascaG=new T.SphereGeometry(1,32,20);
function choqueOnda(p,c,tam){const base=X?X.o.y:p.y-1;if(X)p=aoMundo(p);const a=aura(c,0,.9);const anel=new T.Mesh(anelG,a);anel.rotation.x=-Math.PI/2;anel.position.set(p.x,base+.04,p.z);anel.scale.setScalar(.1);solta(anel,.6,tam*1.6,.9);
 const casca=new T.Mesh(cascaG,aura(c,0,.6));casca.position.copy(p);casca.scale.setScalar(.1);solta(casca,.4,tam,.6)}
function atualizarMalhas(dt){for(let i=malhas.length-1;i>=0;i--){const o=malhas[i],u=o.m.material.uniforms;o.vida-=dt;const k=Math.max(0,o.vida/o.max);u.op.value=o.op*k;
 if(o.cresce)o.m.scale.setScalar(.1+o.cresce*(1-k*k));
 if(o.vida<=0){S.remove(o.m);u&&o.m.material.dispose();if(o.m.geometry!==anelG&&o.m.geometry!==cascaG)o.m.geometry.dispose();malhas.splice(i,1)}}}
function raio(a,b,c,w=.13){if(malhas.length>90||corte&&a.z>corte&&b.z>corte)return;
 const pts=[a.clone()];for(let i=1;i<=9;i++){const p=a.clone().lerp(b,i/9);if(i<9)p.add(V(rnd(.34),rnd(.34),rnd(.34)));if(corte&&p.z>corte)break;pts.push(p)}
 if(pts.length<2)return;if(espelho)pts.forEach(p=>p.set(-p.x,p.y,3.5-p.z));
 if(X)pts.forEach((p,i)=>pts[i]=aoMundo(p));
 tubo(pts,w*.9*M,c,.55,.12);tubo(pts,w*.16*M,'#ffffff',1,.1)}
/* tipos de efeito: o = ponto de saída (mãos), t = segundos */
const E={
 bolhas:(o,c,t)=>t>2,bolasfogo:(o,c,t)=>t>2, // desenhados em 20-reacoes.js (projéteis)
 bola:(o,c,t)=>{const p=o.clone().add(V(0,0,anda(t,1.3)));spray(p,c,8,.6,.45,.3);return t>1.3},
 rajada:(o,c,t)=>{if(t<1)for(let i=0;i<9;i++)P(o,c,.25,.75,[rnd(2.2),rnd(2.2),13+rnd(4)]);return t>1.3},
 chuva:(o,c,t)=>{for(let i=0;i<5;i++)P(V(rnd(2),3.2,3.5+rnd(1.2)),c,.28,.6,[0,-5,0]);return t>1.3},
 anel:(o,c,t)=>{for(let i=0;i<36;i++){const a=i/36*6.283;P(V(Math.cos(a)*t*3.5,.2,Math.sin(a)*t*3.5),c,.35,.25,[0,.8,0])}return t>1.05},
 escudo:(o,c,t)=>{for(let i=0;i<10;i++){const a=t*7+i*.628,y=(i/10+t)%1*1.9;P(V(Math.cos(a)*.75,y,Math.sin(a)*.75),c,.22,.35)}return t>1.8},
 torre:(o,c,t)=>{const z=1.5+anda(t,3)*.85;for(let i=0;i<34;i++){const y=Math.random()*4.5,a=t*26+y*3+(i%3)*2.1,r=.2+y*.33+rnd(.15),s=Math.sin(a),k=Math.cos(a);
  P(V(k*r,y,z+s*r),i%5?c:'#ffffff',.25+y*.07,.14,[-s*6,1.5,k*6])}
  for(let i=0;i<3;i++){const a=t*15+i*2.1;P(V(Math.cos(a)*1.1,.1+Math.random(),z+Math.sin(a)*1.1),'#a8957a',.16,.5,[-Math.sin(a)*5,2,Math.cos(a)*5],3)}tremor=.07;return t>3},
 canhao:(o,c,t)=>{const z=.4+anda(t,1.3);for(let i=0;i<30;i++){const a=i/30*6.283+t*18,r=.2+t*.7;P(V(Math.cos(a)*r,1.15+Math.sin(a)*r,z),c,.25,.2)}spray(V(0,1.15,z),'#ffffff',8,.5,.5,.2);return t>1.3},
 raios:(o,c,t)=>{raio(o,V(rnd(1.2),.9+rnd(1),9+rnd(1.5)),c);return t>.7},
 meteoros:(o,c,t)=>{for(let i=0;i<5;i++){const u=(t-i*.18)/.55,x=Math.sin(i*2.4);if(u<0)continue;
  if(u<1){const p=V(x*1.6,4.2,1.2).lerp(V(x*.6,.2,3.5),u*u);P(p,'#fff1b0',.4,.1);spray(p,c,6,.5,.55,.35)}
  else if(u<1.07){spray(V(x*.6,.2,3.5),c,22,4,.45,.5,6);tremor=.12}}return t>1.4},
 onda:(o,c,t)=>{const z=.5+anda(t,1.8);for(let x=-1.2;x<=1.2;x+=.16){const y=.65*Math.cos(x);P(V(x,y*Math.random(),z),c,.34,.22);P(V(x,y,z+.15),'#e8f7ff',.18,.25,[0,.5,1],4)}return t>1.8},
 tsunami:(o,c,t)=>{const alt=Math.min(1,t*2)*2.3*some(t,2.4),z=.4+anda(t,2.4);for(let i=0;i<85;i++){const x=rnd(4.8),u=Math.random(),hx=alt*Math.cos(x*.55)*(1+.14*Math.sin(x*3.5+t*11)),frente=z-x*x*.13+(1-Math.cos(u*2.6))*.4;
   P(V(x,Math.max(.05,hx*Math.sin(u*1.9)),frente),u>.85?'#bfe8ff':u>.4?c:'#0d5fd0',.48,.16)}
  for(let i=0;i<8;i++){const x=rnd(4);P(V(x,alt*Math.cos(x*.55)*.85,z-x*x*.13+.8),'#ffffff',.14,.6,[rnd(1),1.5+Math.random(),2+Math.random()*2],7)}tremor=.05;return t>2.4},
 esfera:(o,c,t)=>{const p=o.clone().add(V(0,0,anda(t,1.7)));P(p,'#ffffff',.5,.08);spray(p,c,5,.35,.6,.18);
  for(let i=0;i<2;i++)raio(p,p.clone().add(V(rnd(1.4),rnd(1.4),rnd(1.4))),c);return t>1.7},
 ceu:(o,c,t)=>{for(let n=0;n<2;n++)P(V(rnd(3.5),4.6+rnd(.4),3.5+rnd(2.5)),'#3b2a66',1.2,.4);
  if(t>.2&&Math.random()<.75){const p=V(rnd(2.4),0,3.5+rnd(2));if(Math.random()<.4)p.set(0,.9,3.5);const topo=V(p.x+rnd(1.5),4.6,p.z+rnd(1));
   raio(topo,p,'#ffffff',.12);raio(topo,p,c,.34);const meio=topo.clone().lerp(p,.5);raio(meio,meio.clone().add(V(rnd(2.5),-1.2,rnd(2))),c,.16);
   spray(p,c,12,5,.28,.4,8);glow.color.set(c);glow.position.copy(aoMundo(V(p.x,1.5,p.z)));glow.intensity=60;tremor=.22;}
  return t>1.8}
};
/* pose: braço esquerdo [braço,antebraço], direito [braço,antebraço], [inclina, gira, altura]
   direções: x = para fora do corpo, y = cima, z = frente */
const B=(a,b,c)=>({L:a,R:b,c});const both=(u,f,c)=>B([u,f],[u,f],c);
const EL=[
{n:'Fogo',cor:'#ff6a1f',g:B([[.4,-.7,.4],[-.1,.5,.8]],[[.4,-.8,.1],[-.1,.4,.9]],[.08,-.25,-.02]),p:[
 ['Bola de fogo','bola',B([[.3,-.2,.9],[-.2,.1,1]],[[.6,-.2,-.8],[0,.4,.6]],[-.05,-.8,0]),B([[.6,-.6,-.3],[0,.3,.6]],[[-.1,0,1],[-.1,0,1]],[.25,.5,-.05])],
 ['Rajada de fogo','bolasfogo',both([.5,-.5,-.6],[0,.2,.8],[-.15,0,-.08]),both([.1,-.2,1],[-.15,0,1],[.25,0,-.08])],
 ['Meteoros','meteoros',both([.4,1,0],[-.2,1,0],[-.25,0,.04]),both([.2,-.3,1],[0,-.5,1],[.4,0,-.1])]]},
{n:'Água',cor:'#2f9bff',g:B([[.7,-.5,.3],[.2,0,1]],[[.5,-.7,.2],[-.6,.1,.7]],[0,.3,-.04]),p:[
 ['Bolhas de água','bolhas',B([[.9,0,-.4],[.3,.4,-.2]],[[-.5,-.2,.8],[-.9,.2,.3]],[0,.9,-.05]),both([0,-.1,1],[-.1,0,1],[.15,0,-.05])],
 ['Onda','onda',both([.8,-.6,-.4],[.6,-.6,0],[.3,0,-.12]),both([.3,0,1],[0,.4,1],[.1,0,-.03])],
 ['Maremoto','tsunami',both([.4,-1,.1],[0,-.8,.6],[.5,0,-.14]),both([.3,.6,.7],[0,.9,.5],[-.2,0,.02])]]},
{n:'Ar',cor:'#b8ffe4',g:B([[1,-.6,0],[.9,-.2,.4]],[[1,-.6,0],[.9,-.2,.4]],[-.05,0,.02]),p:[
 ['Lâmina de vento','bola',B([[.8,-.4,0],[.7,0,.3]],[[.9,.5,-.5],[.5,.8,-.3]],[-.1,-1,0]),B([[.8,-.5,-.3],[.6,-.4,0]],[[-.6,-.3,.8],[-.9,-.4,.4]],[.25,.8,-.04])],
 ['Canhão de ar','canhao',both([.6,-.5,-.5],[-.3,0,.8],[-.2,0,-.1]),both([.15,-.05,1],[-.15,0,1],[.3,0,-.08])],
 ['Tornado','torre',both([.9,-.5,.2],[-.5,.2,.9],[.2,-1.2,-.08]),both([.6,.7,.3],[-.2,1,.3],[-.1,1.2,.18])]]},
{n:'Raio',cor:'#d9a6ff',g:B([[.5,-.8,.2],[-.3,.1,1]],[[.8,-.4,0],[0,1,.3]],[.05,-.4,-.03]),p:[
 ['Descarga','raios',B([[.5,-.5,.3],[-.8,.1,.6]],[[.7,0,-.7],[-.1,.8,.2]],[0,-.9,0]),B([[.7,-.7,-.2],[.2,-.5,.3]],[[-.15,.05,1],[-.1,0,1]],[.12,.4,-.04])],
 ['Esfera elétrica','esfera',both([.3,-.4,.8],[-.9,.2,.4],[-.15,0,-.08]),both([.1,-.1,1],[-.2,0,1],[.3,0,-.1])],
 ['Tempestade','ceu',B([[.5,-.8,0],[.2,-.6,.5]],[[.15,1,0],[0,1,0]],[-.25,0,.08]),B([[.6,-.6,0],[.2,-.4,.5]],[[0,-.2,1],[0,-.6,.8]],[.35,0,-.12])]]}];

const Q=()=>new T.Quaternion();
function girar(b,d,w){b.parent.updateWorldMatrix(true,false);const pq=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(pq.clone().invert().multiply(Q().slerp(d,w)).multiply(pq))}
function mirar(b,filho,dir){b.updateWorldMatrix(true,true);const atual=filho.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize();girar(b,Q().setFromUnitVectors(atual,dir.normalize()),1)}
const mix=(a,b,w)=>a.map((x,i)=>x+(b[i]-x)*w);
const W=n=>n.getWorldPosition(V());
/* mola: cada parte persegue o alvo no seu ritmo, com leve passada do ponto */

function mola(mem,id,alvo,k,am,dt){const s=mem[id]||(mem[id]={x:[...alvo],v:alvo.map(()=>0)});const w=2*am*Math.sqrt(k);
 for(let n=0;n<3;n++){const d=dt/3;alvo.forEach((a,i)=>{s.v[i]+=((a-s.x[i])*k-s.v[i]*w)*d;s.x[i]+=s.v[i]*d})}return s.x}
/* plano: [dano, segundos até acertar] na ordem dos botões */
const PLANO=[[[10,.58],[20,.5],[35,.55]],[[10,.5],[20,.75],[35,.85]],[[10,.58],[20,.55],[35,.8]],[[10,.1],[20,.85],[35,.3]]];
const DANO=[[both([.5,-.2,.8],[-.8,.8,.3],[-.35,.4,-.1]),.3],[both([1,.2,-.4],[.7,.6,0],[-.5,-.2,-.14]),.7],
 [B([[.8,.6,-.2],[.5,.8,0]],[[1,0,-.5],[.7,.5,-.2]],[-.25,1.3,.25]),.5],[both([.9,-.5,0],[.3,.3,.8],[-.2,0,-.08]),.15]];
const VENCE=[2,0,3,1],NOMES=['Muralha de fogo','Muralha de água','Barreira de vento','Campo elétrico'];
const DEF=[both([.4,-.4,.8],[-.5,.9,.3],[.15,0,-.12]),both([.9,.1,.4],[-.2,.9,.4],[0,0,-.06]),B([[.5,-.2,.9],[-.7,.3,.5]],[[.9,.3,0],[.2,1,.2]],[-.05,.6,-.05]),both([.6,-.6,.5],[-1,.5,.4],[.2,0,-.14])];
let impacto=0,sobe=0;
const PV=`uniform float t,agua;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=agua*sin(p.x*5.+t*6.+p.y*4.)*.09+(1.-agua)*sin(p.y*6.-t*9.+p.x*3.)*.07*uv.y;p.z-=p.x*p.x*.16;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const PF=`uniform float t,agua,brilho;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return r(p)*.55+r(p*2.1)*.3+r(p*4.3)*.15;}
void main(){float borda=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);vec3 c;float a;
if(agua>.5){float n=fb(vec2(u.x*9.,u.y*3.+t*2.5));float topo=.86+.12*fb(vec2(u.x*8.+t*2.,t));
 float espuma=smoothstep(topo-.12,topo,u.y)+smoothstep(.16,0.,u.y)+smoothstep(.68,.85,n);
 c=mix(mix(vec3(.01,.18,.5),vec3(.1,.55,.9),n),vec3(.85,.95,1.),clamp(espuma,0.,1.));a=(.78+espuma*.2)*step(u.y,topo);}
else{float n=fb(vec2(u.x*7.,u.y*3.-t*3.5));float f=n*1.5-u.y+.25;a=smoothstep(.05,.4,f);
 c=mix(vec3(.8,.06,0.),vec3(1.,.5,.03),smoothstep(.2,.6,f));c=mix(c,vec3(1.,.95,.6),smoothstep(.7,1.,f));}
gl_FragColor=vec4(c+brilho,a*borda);}`;
const brilho={value:0},muros=[0,1,2,3].map(()=>{const g=new T.Group();g.position.set(0,0,2.75);g.visible=false;palco.add(g);return g});
function parede(d,agua,dz,larg){const g=new T.PlaneGeometry(larg,2.2,48,32);g.translate(0,1.1,0);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:tempo,agua:{value:agua},brilho},vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,side:T.DoubleSide,blending:agua?T.NormalBlending:T.AdditiveBlending}));m.position.z=dz;muros[d].add(m)}
parede(0,0,0,2.6);parede(0,0,.14,2.2);parede(0,0,-.14,1.8);parede(1,1,0,2.6);parede(1,1,.16,2.3);
const vento=new T.Group();vento.position.y=1.1;muros[2].add(vento);
for(let i=0;i<14;i++){const m=new T.Mesh(new T.TorusGeometry(.18+i*.08,.018+(i%3)*.012,6,48,2.2+(i%4)*.7),aura(i%3?'#b8ffe4':'#ffffff',0,.8));m.position.z=(i%5)*.05;m.rotation.z=i*1.7;vento.add(m)}
for(const x of[-1.3,1.3]){const m=new T.Mesh(new T.CylinderGeometry(.09,.14,2.2,10),new T.MeshStandardMaterial({color:0x3b3350,emissive:0x8a4fd0,metalness:.6,roughness:.35}));m.position.set(x,1.1,0);muros[3].add(m);
 const e=new T.Mesh(new T.SphereGeometry(.17,16,12),new T.MeshBasicMaterial({color:0xeed8ff}));e.position.set(x,2.3,0);muros[3].add(e)}
function escudo(d,t){const c=new T.Color(EL[d].cor),c0=corte;corte=0;const alt=2.2*sobe;
 if(d==0)for(let i=0;i<3;i++)P(V(rnd(2.4),.1,2.75),i?c:'#ffd34d',.12,.7,[rnd(.4),2.5+Math.random(),rnd(.4)]);
 if(d==1)for(let i=0;i<6;i++)P(V(rnd(2.5),alt,2.75),'#dff4ff',.1,.4,[rnd(.6),1+Math.random(),rnd(.6)],6);
 if(d==2){vento.children.forEach((m,i)=>m.rotation.z+=.16+(i%4)*.07);for(let i=0;i<4;i++){const g=t*13+i*1.6,q=.5+i*.24;P(V(Math.cos(g)*q,1.1+Math.sin(g)*q,2.75),c,.12,.25)}}
 if(d==3){for(let i=0;i<3;i++){const y=(.25+Math.random()*.8)*alt;raio(V(-1.3,y,2.75),V(1.3,Math.random()*alt,2.75),c,.08)}raio(V(-1.3,2.3*sobe,2.75),V(1.3,2.3*sobe,2.75),c,.14)}
 corte=c0}
/* runas no chão, destroços que levitam e momentos de impacto */
const cv=document.createElement('canvas');cv.width=cv.height=512;const x2=cv.getContext('2d');
if(x2.arc){x2.strokeStyle=x2.fillStyle='#fff';x2.shadowColor='#fff';x2.shadowBlur=14;x2.translate(256,256);
 for(const[q,w]of[[240,6],[212,2],[140,4],[62,2]]){x2.lineWidth=w;x2.beginPath();x2.arc(0,0,q,0,6.283);x2.stroke()}
 x2.lineWidth=3;x2.beginPath();for(let i=0;i<=6;i++){const a=i*2.094+(i>2?1.047:0);x2[i==0||i==3?'moveTo':'lineTo'](Math.cos(a)*140,Math.sin(a)*140)}x2.stroke();
 x2.font='30px serif';x2.textAlign='center';for(let i=0;i<24;i++){x2.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹ'[i%8],0,-217);x2.rotate(6.283/24)}}
const runa=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
runa.rotation.x=-Math.PI/2;runa.position.set(0,.02,3.2);runa.visible=false;palco.add(runa);
const pedraG=new T.OctahedronGeometry(.09),pedraM=new T.MeshStandardMaterial({roughness:.4,metalness:.3,flatShading:true});
const pedras=[...Array(22)].map(()=>{const m=new T.Mesh(pedraG,pedraM);m.visible=false;palco.add(m);return m});
const TOM=[[0x2a1510,0xff4a00],[0x8fd8ff,0x0b4f9a],[0x8c9a80,0x1d5a45],[0xc9a8ff,0x6a2fc0]];
let lento=0,antes=false,ultima=0;
function estouro(d,forte){const c=EL[d].cor,c0=corte;corte=0;for(let i=0;i<(forte?110:70);i++)P(V(rnd(2.4),.2+Math.random()*2,2.7),i%4?c:'#ffffff',.22+Math.random()*.25,.8,[rnd(4),Math.random()*4-1,-1-Math.random()*4],4);
 choqueOnda(V(0,.1,2.75),c,2.4);choqueOnda(V(0,1.2,2.7),'#ffffff',1.1);tremor=forte?.28:.16;corte=c0}
function cenario(d,t,ativo){if(ativo&&!antes){ultima=d;estouro(d,false);pedraM.color.set(TOM[d][0]);pedraM.emissive.set(TOM[d][1]);
   if(d==3){const c0=corte;corte=0;for(const x of[-1.3,1.3])raio(V(x,5,2.75),V(x,2.3,2.75),new T.Color(EL[3].cor),.3);corte=c0}}
 if(!ativo&&antes)estouro(ultima,false);antes=ativo;
 runa.visible=ativo;pedras.forEach(m=>m.visible=ativo);if(!ativo)return;
 runa.material.color.set(EL[d].cor);runa.rotation.z=t*.8;runa.scale.setScalar(sobe*(1+impacto*.5+Math.sin(t*6)*.03));
 pedras.forEach((m,i)=>{const a=i*.9+t*(d==2?5:1.6)*(i%2?1:-1),q=1+(i%4)*.22;m.position.set(Math.cos(a)*q,sobe*(.25+(i*.37)%1.7)+Math.sin(t*3+i)*.1,3.2+Math.sin(a)*q*.7);
  m.rotation.set(t*2+i,t*3,i);m.scale.setScalar((.5+(i%3)*.4)*sobe)});
 const c=EL[d].cor,c0=corte;corte=0;
 for(let i=0;i<2;i++)for(const s of[0,3.14]){const y=((t*(d==3?1.6:.9)+i*.5)%1),a=t*7+s+y*6;P(V(Math.cos(a)*.75,y*2.4*sobe,3.5+Math.sin(a)*.75),c,.28*(1-y*.5),.28)}
 if(d==0){for(const x of[-1.5,1.5])for(let i=0;i<3;i++){const y=Math.random();P(V(x+Math.cos(t*9+i*2)*.2*(1-y),y*3*sobe,2.75),y<.4?'#ffd34d':c,.5*(1-y)+.1,.25,[0,2,0])}if(Math.random()<.4)P(V(rnd(2.4),2.2,2.75),'#3a2a28',.6,.9,[0,1,0])}
 if(d==1)for(const x of[-1.4,1.4])for(let i=0;i<4;i++){const y=Math.random();P(V(x+rnd(.25),y*2.7*sobe,2.75),y>.8?'#ffffff':c,.35,.22,[0,1.5,0])}
 if(d==2)for(let i=0;i<4;i++){const a=Math.random()*6.283;P(V(Math.cos(a)*1.4,.05,2.9+Math.sin(a)*.6),'#b9a585',.22,.5,[-Math.sin(a)*3,1,Math.cos(a)*2])}
 if(d==3&&Math.random()<.5){const m=pedras[Math.random()*pedras.length|0];raio(m.position.clone(),V(Math.random()<.5?-1.3:1.3,2.3*sobe,2.75),new T.Color(c),.07)}
 glow.color.set(c);glow.position.copy(aoMundo(V(0,1.3,2.4)));glow.intensity=Math.max(glow.intensity,9+impacto*60+rnd(5));corte=c0}

/* erguer/baixar a barreira do elemento d, ancorada em origem + direção do personagem */
function defesa(d,ativo,pos,yaw,time,dt){impacto=Math.max(0,impacto-dt);sobe=ativo?Math.min(1,sobe+dt*4):0;brilho.value=impacto*1.5;
 const frente=V(0,0,1).applyAxisAngle(EY,yaw),o=pos.clone().addScaledVector(frente,3.5),base={o,yaw:yaw+Math.PI};
 palco.position.copy(o);palco.rotation.y=base.yaw;
 muros.forEach((g,i)=>{g.visible=ativo&&i==d;g.scale.set(1+impacto*.2,Math.max(.01,sobe),1)});
 if(ativo||antes){X=base;cenario(d,time,ativo);if(ativo)escudo(d,time);X=null}}
function bloquear(d,pos,yaw){const o=pos.clone().add(V(0,0,3.5).applyAxisAngle(EY,yaw));X={o,yaw:yaw+Math.PI};impacto=.5;estouro(d,true);X=null}
return {EL,DEF,DANO,E,Q,V,W,girar,mirar,mola,P,rnd,spray,tubo,choqueOnda,atualizarMalhas,particulas,tempo,fx,malhas,some,defesa,bloquear,
 set M(v){M=v},set base(v){X=v},set corte(v){corte=v},get tremor(){return tremor},set tremor(v){tremor=v}};
}

// ========== 20-reacoes.js ==========
// ===== Reações do mapa aos poderes =====
// Arquivo: js/20-reacoes.js

// Colisão real: a cada quadro a frente do poder percorre o mesmo caminho do efeito na tela.
// Só há marca, dano ou empurrão se ela encostar em alguma coisa.
// elemento: 0 fogo, 1 água, 2 ar, 3 raio (mesma ordem de EL em 19-efeitos-literal.js)
const EMPURRAO=[.7,1,1.8,.6];
const anda=(t,d)=>10*(1-Math.pow(1-Math.min(1,t/d),1.7)); // igual a 'anda' de 19-efeitos-literal.js

// z(t,o) = avanço à frente (local); y = altura (local); meia = meia largura; fim = duração do voo
// fura = onda larga, que passa pelos objetos e só para em parede ou morro
const VOO={
  bola:   {z:(t,o)=>o.z+anda(t,1.3),  y:o=>o.y, meia:.45,fim:1.3},
  esfera: {z:(t,o)=>o.z+anda(t,1.7),  y:o=>o.y, meia:.55,fim:1.7},
  canhao: {z:t=>.4+anda(t,1.3),       y:()=>1.15,meia:.8,fim:1.3},
  rajada: {z:(t,o)=>o.z+13*Math.min(t,.75),y:o=>o.y,meia:.6,fim:.75},
  raios:  {z:(t,o)=>o.z+Math.min(1,t/.08)*9,y:()=>1.1,meia:.4,fim:.1},
  onda:   {z:t=>.5+anda(t,1.8),       y:()=>.6, meia:1.2,fim:1.8,fura:true},
  tsunami:{z:t=>.4+anda(t,2.4),       y:()=>.9, meia:2.4,fim:2.4,fura:true,alturas:[0,1]},
  torre:  {z:t=>1.5+anda(t,3)*.85,    y:()=>1.2,meia:1.2,fim:3,  fura:true,alturas:[0,1.4,2.6]}
};
// quedas do céu: [instante, x, z (locais), raio do estouro]
const QUEDAS={
  meteoros:[0,1,2,3,4].map(i=>[i*.18+.55,Math.sin(i*2.4)*.6,3.5,1.3]),
  ceu:[[.3,0,3.5,2],[.7,-1,4.5,1.5],[1.1,1,4.2,1.5],[1.5,0,5,1.5]]
};

// converte uma posição local do efeito para o mundo (igual a 'aoMundo')
function noMundo(f,x,y,z){
  const q=vet(x,y,z),c=f.tipo==='onda'?vet(0,0,0):f.o;
  if(f.k!==1)q.sub(c).multiplyScalar(f.k).add(c);
  return q.applyAxisAngle(vet(0,1,0),f.base.yaw).add(f.base.o);
}

// chamada por 19-powers.js logo depois do disparo, com o próprio efeito 'f'
function lancar(f,forca,elemento,maximo){
  if(f.tipo==='bolhas'||f.tipo==='bolasfogo')return salva(f,forca,elemento);
  const voo=VOO[f.tipo],quedas=QUEDAS[f.tipo];if(!voo&&!quedas)return;
  const golpe={forca,elemento,maximo,derruba:f.tipo==='meteoros',ja:new Set()}; // só meteoros derrubam árvores
  let antes=.3,proxima=0;
  animados.push(()=>{
    const dir=vet(Math.sin(f.base.yaw),0,Math.cos(f.base.yaw));
    if(quedas){
      while(proxima<quedas.length&&f.t>=quedas[proxima][0]){
        const[,x,z,r]=quedas[proxima++],c=noMundo(f,x,0,z);c.y=at(c.x,c.z)+.2;
        explodir(c,r*f.k,dir,golpe);
      }
      return proxima>=quedas.length;
    }
    const z=voo.z(f.t,f.o),lado=vet(dir.z,0,-dir.x),meia=voo.meia*f.k;
    while(antes<z){
      antes=Math.min(z,antes+.15);
      const centro=noMundo(f,0,voo.y(f.o),antes);
      // parede: testa o centro e as bordas do poder
      let parede=null;
      for(const h of voo.alturas||[0]){for(const w of[0,-.8,.8]){parede=paredeEm(centro.x+lado.x*meia*w,centro.y+h*f.k,centro.z+lado.z*meia*w,dir);if(parede)break}if(parede)break}
      if(parede){f.corte=antes;baterNaParede(parede,elemento,maximo,dir);impacto(elemento,vet(parede.x,parede.y,parede.z),meia);return true}
      if(at(centro.x,centro.z)>centro.y+(voo.fura?.6:0)){f.corte=antes;bateuNoChao(centro,elemento,meia,golpe);return true}
      const acertou=tocar(centro,meia,dir,golpe);
      if(acertou&&!voo.fura&&f.tipo!=='rajada'){f.corte=antes;impacto(elemento,centro,meia);return true}
    }
    return f.t>=voo.fim;
  });
}

// o que a frente do poder está encostando neste ponto (cada alvo é atingido uma vez por disparo)
function tocar(c,meia,dir,golpe){
  let bateu=false;
  for(const p of props){
    if(golpe.ja.has(p)||!p.m.visible)continue;
    const P=p.m.position;
    if(Math.hypot(P.x-c.x,P.z-c.z)>meia+p.r||Math.abs(P.y-c.y)>p.r+Math.max(meia,.8))continue;
    golpe.ja.add(p);atingirObjeto(p,dir,golpe);bateu=true;
  }
  for(const tr of TREES){
    const[x,y,z,r,i,n]=tr;
    if(Math.abs(x-c.x)>6||Math.abs(z-c.z)>6||golpe.ja.has(tr)||tr.caida||i>=(n*[.3,.55,.8][q]|0))continue;
    if(Math.hypot(x-c.x,z-c.z)>meia+r||c.y<y-1||c.y>y+7)continue;
    golpe.ja.add(tr);atingirArvore(tr,dir,golpe);bateu=true;
  }
  return bateu;
}

function atingirObjeto(p,dir,{forca,elemento}){
  const P=p.m.position;let f=forca*EMPURRAO[elemento];
  reacaoIlha(elemento,P);
  if(elemento===0)queimarObjeto(p);
  if(elemento===1)molharObjeto(p);
  if(elemento===3){if(p.molhado)f*=2;faiscas(P.x,P.y,P.z);emissor('raio'+p.m.uuid,()=>[P.x,P.y,P.z],3,o=>arcos(o,1,CUBO))}
  p.v.x+=dir.x*f;p.v.z+=dir.z*f;p.v.y=Math.max(p.v.y,0)+f*(elemento>=2?.9:.5);
  P.y+=.15;p.sleep=false;
}
function atingirArvore(tr,dir,{elemento,derruba}){
  reacaoIlha(elemento,vet(tr[0],tr[1]+1,tr[2]),tr);
  if(elemento===0){queimarArvore(tr);if(derruba)derrubar(tr,dir)}
  else if(elemento===1)molharArvore(tr);
  else if(elemento===2)despenar(tr,dir);
  else eletrocutar(tr,dir);
}

// meteoro ou relâmpago caindo: atinge o chão e o que estiver dentro do raio
function explodir(c,raio,dir,golpe){
  const fora=new THREE.Vector3();
  for(const w of[[1,0],[-1,0],[0,1],[0,-1]]){
    const d=vet(w[0],0,w[1]);
    for(let r=.3;r<=raio;r+=.2){
      const hit=paredeEm(c.x+d.x*r,c.y+1,c.z+d.z*r,d);
      if(hit){if(!golpe.ja.has(hit.k)){golpe.ja.add(hit.k);baterNaParede(hit,golpe.elemento,golpe.maximo,d)}break}
    }
  }
  for(const p of props){
    const P=p.m.position;fora.set(P.x-c.x,0,P.z-c.z);
    if(golpe.ja.has(p)||!p.m.visible||fora.length()>raio+p.r||Math.abs(P.y-c.y)>3)continue;
    golpe.ja.add(p);atingirObjeto(p,fora.lengthSq()>.01?fora.normalize().clone():dir,golpe);
  }
  for(const tr of TREES){
    const[x,y,z,r,i,n]=tr;
    if(golpe.ja.has(tr)||tr.caida||i>=(n*[.3,.55,.8][q]|0)||Math.hypot(x-c.x,z-c.z)>raio+r||Math.abs(y-c.y)>4)continue;
    golpe.ja.add(tr);atingirArvore(tr,dir,golpe);
  }
  bateuNoChao(c,golpe.elemento,raio*.7,golpe);
}

// ----- labaredas (chama desenhada por shader, sempre virada para a câmera) -----
const tempoFx={value:0};
const matChama=new THREE.ShaderMaterial({uniforms:{t:tempoFx},transparent:true,depthWrite:false,side:THREE.DoubleSide,
vertexShader:`varying vec2 u;varying float s;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);s=fract(modelMatrix[3].x*.37+modelMatrix[3].z*.61)*10.;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float t;varying vec2 u;varying float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float r=n(vec2(u.x*4.+s,u.y*3.-t*4.))*.65+n(vec2(u.x*9.-s,u.y*7.-t*7.))*.35;
float x=(u.x-.5)*2.+(r-.5)*u.y*1.3;float forma=1.-abs(x)/max(.05,(1.-u.y)*.95+.05);
float a=clamp((forma+(r-.5)*1.5-u.y*.35)*2.2,0.,1.)*smoothstep(0.,.08,u.y);if(a<.02)discard;
float q=clamp(a*(1.-u.y)*1.6,0.,1.);vec3 c=mix(vec3(.75,.07,0.),vec3(1.,.48,.02),smoothstep(0.,.45,q));c=mix(c,vec3(1.,.93,.55),smoothstep(.5,1.,q));
gl_FragColor=vec4(c,a*.93);}`});
const geoChama=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
function labareda(tam){
  const g=new THREE.Group();g.userData.dyn=1;
  [[0,0,1.5,2.4],[-.55,.3,1,1.6],[.6,-.2,1.1,1.8],[.15,.55,.9,1.3],[-.2,-.5,1,1.5]].forEach(([x,z,w,h])=>{
    const m=new THREE.Mesh(geoChama,matChama);m.position.set(x*tam*.6,-.15,z*tam*.6);m.scale.set(w*tam,h*tam,1);m.userData.dyn=1;
    m.onBeforeRender=(r,s,c)=>{m.rotation.y=Math.atan2(c.position.x-g.position.x,c.position.z-g.position.z);m.updateMatrixWorld()};g.add(m)});
  scene.add(g);return g;
}

// ----- bolhas de água e bolas de fogo -----
const matBolha=new THREE.ShaderMaterial({uniforms:{t:tempoFx},transparent:true,depthWrite:false,
vertexShader:`uniform float t;varying vec3 n,v;void main(){float o=sin(position.y*7.+t*11.)*.06+sin(position.x*9.-t*8.)*.05;vec4 m=modelViewMatrix*vec4(position*(1.+o),1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec3 n,v;void main(){vec3 N=normalize(n),V=normalize(v);float b=pow(1.-abs(dot(N,V)),1.8);
float brilho=pow(max(dot(N,normalize(vec3(-.5,.7,.6))),0.),40.)+.5*pow(max(dot(N,normalize(vec3(.6,-.5,.5))),0.),25.);
vec3 c=mix(vec3(.12,.45,.85),vec3(.75,.93,1.),b)+brilho;gl_FragColor=vec4(c,clamp(.22+b*.65+brilho,0.,1.));}`});
const matBrasa=new THREE.ShaderMaterial({uniforms:{t:tempoFx},
vertexShader:`uniform float t;varying float r;varying vec3 n,v;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float rd(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
void main(){r=rd(position*2.6+vec3(0,-t*5.,t*3.));vec4 m=modelViewMatrix*vec4(position*(.75+r*.6),1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying float r;varying vec3 n,v;void main(){float d=abs(dot(normalize(n),normalize(v)));float q=clamp(r*.9+d*.5-.25,0.,1.);
vec3 c=mix(vec3(.55,.03,0.),vec3(1.,.45,0.),smoothstep(.1,.55,q));c=mix(c,vec3(1.,.95,.6),smoothstep(.6,.95,q));gl_FragColor=vec4(c,1.);}`});
const geoOrbe=new THREE.SphereGeometry(1,20,14);
// várias bolhas em sequência; cada uma voa, colide e estoura sozinha
function salva(f,forca,elemento){
  const agua=elemento===1,n=Math.round(6*f.k),dur=1.1;
  for(let i=0;i<n;i++){
    const golpe={forca:forca*.4,elemento,maximo:false,derruba:false,ja:new Set()},raio=(agua?.2:.24)*(.8+(i*37%10)/20)*f.k;
    const abre=Math.sin(i*2.4),sobe=Math.cos(i*1.7);let m=null,antes=null;
    animados.push(()=>{
      const u=f.t-i*.11;if(u<0)return false;
      const dir=vet(Math.sin(f.base.yaw),0,Math.cos(f.base.yaw)),k=Math.min(1,u/dur);
      const p=noMundo(f,f.o.x+abre*(.12+k*.8),f.o.y+sobe*k*.5+(agua?Math.sin(u*9+i)*.07:0),f.o.z+anda(u,dur));
      if(!m){m=new THREE.Mesh(geoOrbe,agua?matBolha:matBrasa);m.userData.dyn=1;scene.add(m);antes=p.clone()}
      m.position.copy(p);m.scale.setScalar(raio*Math.min(1,u*8));
      if(globalThis.efeitos&&Math.random()<.7)efeitos.P(p.clone(),agua?'#cfeeff':'#ff8a2a',raio*(agua?.35:1.3),agua?.5:.28,[sorte(.6),agua?.3:.8,sorte(.6)]);
      let bateu=false;const passos=Math.max(1,Math.ceil(antes.distanceTo(p)/.3));
      for(let s=1;s<=passos&&!bateu;s++){
        const c=antes.clone().lerp(p,s/passos),parede=paredeEm(c.x,c.y,c.z,dir);
        if(parede){baterNaParede(parede,elemento,false,dir);bateu=true}
        else if(at(c.x,c.z)>c.y){bateuNoChao(c,elemento,.7,golpe);bateu=true}
        else bateu=tocar(c,raio,dir,golpe);
        if(bateu)p.copy(c);
      }
      antes.copy(p);
      if(!bateu&&u<dur)return false;
      scene.remove(m);estourar(p,agua,raio);return true;
    });
  }
}
function estourar(p,agua,r){
  if(agua){jorro(p.x,p.y,p.z,'#d8f2ff',16,5,9,r*.5,.6);if(globalThis.efeitos)efeitos.choqueOnda(p.clone(),'#9fd8ff',r*2.5)}
  else{jorro(p.x,p.y,p.z,'#ff7a1f',18,6,-1,r*1.6,.4);jorro(p.x,p.y,p.z,'#ffd27a',8,7,6,.09,.7)}
}

// ----- poças: refletem a luz, ondulam e secam aos poucos -----
const pocas=[];let texPoca;
function poca(x,z,lado){
  if(waterAt(x,z))return;
  const igual=pocas.find(m=>Math.hypot(m.position.x-x,m.position.z-z)<lado*.5);if(igual){igual.userData.idade=0;return}
  if(!texPoca){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
    for(let i=0;i<22;i++){const a=i*2.4,q=i?14+(i*29%30):0,r=12+(i*17%18),px=64+Math.cos(a)*q,py=64+Math.sin(a)*q,g=c.createRadialGradient(px,py,r*.5,px,py,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}
    texPoca=new THREE.CanvasTexture(cv)}
  const m=new THREE.Mesh(geoMarca,new THREE.MeshPhongMaterial({color:0x2a5f8f,emissive:0x0a2238,specular:0xffffff,shininess:140,map:texPoca,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
  const normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,groundAt(x,z)+.09,z);m.userData={dyn:1,idade:0};scene.add(m);pocas.push(m);
  const tirar=()=>{scene.remove(m);m.material.dispose();const i=pocas.indexOf(m);if(i>=0)pocas.splice(i,1)};
  if(pocas.length>30){const v=pocas[0];v.userData.idade=99}
  let onda=0;
  animados.push(dt=>{const u=m.userData;u.idade+=dt;const s=lado*Math.min(1,.4+u.idade);m.scale.set(s,s,1);
    m.material.opacity=.75*Math.min(1,Math.max(0,(20-u.idade)/8));
    if(u.idade<5&&(onda-=dt)<0&&globalThis.efeitos){onda=1+Math.random();efeitos.P(vet(x+sorte(s*.5),m.position.y+.05,z+sorte(s*.5)),'#e8f7ff',.18,.3,[0,0,0])}
    if(u.idade<20)return false;tirar();return true});
}
function secar(m,seg){let t=0;animados.push(dt=>{if(!m.parent)return true;t+=dt;m.material.opacity=Math.min(1,(seg-t)/6);if(t<seg)return false;scene.remove(m);return true})}

const VOLTA=20; // segundos até o mapa se restaurar
const animados=[];

// ----- fogo e eletricidade, desenhados com as mesmas partículas dos poderes -----
const ativos=new Map();
const vet=(x,y,z)=>new THREE.Vector3(x,y,z),sorte=a=>(Math.random()-.5)*a;
const corEl=i=>['#ff6a1f','#2f9bff','#b8ffe4','#d9a6ff'][i];
// emite partículas em onde() a cada quadro; tempo = 0 dura até apagar ou se afastar
function emissor(chave,onde,tempo,desenha,aoApagar,fogo){
  if(ativos.has(chave)||ativos.size>=24)return;
  const e={onde,vivo:true,t:0,relogio:0};ativos.set(chave,e);
  const chama=fogo&&labareda(fogo);if(chama)chama.position.set(...onde());
  e.fim=()=>{if(!e.vivo)return;e.vivo=false;ativos.delete(chave);if(chama)scene.remove(chama);if(aoApagar)aoApagar()};
  animados.push(dt=>{
    if(!e.vivo)return true;
    e.t+=dt;e.relogio+=dt;
    if(chama){chama.position.set(...onde());chama.scale.setScalar(Math.min(1,e.t*2.5,tempo?(tempo-e.t)*1.5+.15:1))}
    if(e.relogio>.033){e.relogio=0;if(globalThis.efeitos)desenha(vet(...onde()),e.t)}
    if(!tempo||e.t<tempo)return false;e.fim();return true;
  });
}
// brasas e fumaça em volta das labaredas
function chamas(o,tam,larg){
  const ef=efeitos;
  if(Math.random()<.45)ef.P(vet(o.x+sorte(larg.x),o.y+tam*.5,o.z+sorte(larg.z)),'#ffc14d',.08,1.1,[sorte(1),1.5+Math.random()*2.5,sorte(1)],-.5);
  if(Math.random()<.12)ef.P(vet(o.x+sorte(larg.x*.5),o.y+tam*1.8,o.z+sorte(larg.z*.5)),'#3a3432',tam*.7,1.4,[sorte(.4),1.3,sorte(.4)]);
}
function arcos(o,tam,larg){
  const ef=efeitos;
  if(Math.random()<.3)ef.tubo(zigzag(o,tam,larg),.018,corEl(3),.9,.09);
  ef.P(vet(o.x+sorte(larg.x),o.y+sorte(tam),o.z+sorte(larg.z)),Math.random()<.3?'#ffffff':corEl(3),.09,.2,[sorte(2),sorte(2),sorte(2)]);
}
function zigzag(o,tam,larg){
  const a=vet(o.x+sorte(larg.x),o.y+sorte(tam),o.z+sorte(larg.z)),b=vet(o.x+sorte(larg.x),o.y+sorte(tam),o.z+sorte(larg.z));
  return[0,1,2,3,4,5].map(i=>a.clone().lerp(b,i/5).add(vet(sorte(.2),sorte(.2),sorte(.2))));
}
const CUBO={x:.8,z:.8},TRONCO={x:1,z:1};
function acender(chave,onde,tam,aoQueimar,aoApagar,tempo=7){
  emissor(chave,onde,tempo,(o,t)=>{chamas(o,tam,tam>1?TRONCO:CUBO);if(aoQueimar)aoQueimar(Math.min(1,t/4))},aoApagar,tam);
}
function apagar(chave){const e=ativos.get(chave);if(e){const o=e.onde();e.fim();fumaca(...o)}}
function apagarPerto(x,z,raio){for(const[chave,e]of[...ativos]){if(chave.startsWith('pingo')||chave.startsWith('agua'))continue;const[a,,b]=e.onde();if(Math.hypot(a-x,b-z)<=raio)apagar(chave)}}
function jorro(x,y,z,cor,n,vel,grav,tam,vida){
  if(!globalThis.efeitos)return;
  for(let i=0;i<n;i++)efeitos.P(vet(x+sorte(.3),y+sorte(.3),z+sorte(.3)),cor,tam*(.6+Math.random()*.6),vida*(.6+Math.random()*.6),[sorte(vel),sorte(vel)+vel*.2,sorte(vel)],grav);
}
function faiscas(x,y,z){jorro(x,y,z,corEl(3),24,7,8,.14,.45)}
function fumaca(x,y,z){jorro(x,y+.5,z,'#b8c4cc',18,1.5,-1.5,.45,1.1)}

// ----- caixas, barris e bolas -----
// troca por um material próprio para mudar a cor só deste objeto
function tingir(p){if(!p.matOriginal){p.matOriginal=p.m.material;p.corBase=p.matOriginal.color.clone();p.m.material=p.matOriginal.clone()}return p.m.material}
function limpar(p){if(p.matOriginal){p.m.material=p.matOriginal;p.matOriginal=null}}
function queimarObjeto(p){
  if(p.molhado||p.queimado)return;
  const P=p.m.position,mt=tingir(p),carvao=new THREE.Color(0x1c1714);
  acender(p.m.uuid,()=>[P.x,P.y,P.z],.8,k=>mt.color.copy(p.corBase).lerp(carvao,k),()=>{p.queimado=true;depois(VOLTA,()=>{p.queimado=false;if(!p.molhado)limpar(p)})});
}
function molharObjeto(p){
  apagar(p.m.uuid);
  const mt=tingir(p);mt.color.copy(p.corBase).lerp(new THREE.Color(0x2f6fb0),.45);
  const vez=p.molhado=(p.molhado||0)+1;
  poca(p.m.position.x,p.m.position.z,1.8);
  depois(10,()=>{if(p.molhado===vez){p.molhado=0;limpar(p)}});
}

// ----- árvores -----
const NADA=new THREE.Matrix4().makeScale(0,0,0);
// troca a instância por uma cópia individual, que pode perder as folhas, balançar ou queimar
function soltarArvore(tr){
  const[,,,,i,,ms]=tr;if(tr.copia)return tr.copia;if(!ms.length)return null;
  const originais=ms.map(m=>{const M=new THREE.Matrix4();m.getMatrixAt(i,M);m.setMatrixAt(i,NADA);m.instanceMatrix.needsUpdate=true;return M});
  const copia=new THREE.Mesh(ms[0].geometry,new THREE.MeshLambertMaterial({vertexColors:true,map:leafTex,alphaTest:.35}));
  copia.userData.dyn=1;copia.frustumCulled=false;originais[0].decompose(copia.position,copia.quaternion,copia.scale);scene.add(copia);
  tr.copia=copia;tr.base=copia.quaternion.clone();tr.marcas=[];
  depoisLonge(VOLTA,tr[0],tr[2],()=>{apagar('arvore'+tr[0]+','+tr[2]);apagar('choqueArvore'+tr[0]+','+tr[2]);scene.remove(copia);copia.material.dispose();
    for(const m of tr.marcas){scene.remove(m);m.material.dispose()}
    ms.forEach((m,k)=>{m.setMatrixAt(i,originais[k]);m.instanceMatrix.needsUpdate=true});tr.copia=null;tr.caida=false;tr.semFolhas=false});
  return copia;
}
function inclinar(tr,dir,angulo){
  const eixo=new THREE.Vector3(dir.z,0,-dir.x).normalize();
  tr.copia.quaternion.setFromAxisAngle(eixo,angulo).multiply(tr.base);
}
function derrubar(tr,dir){
  if(tr.caida||!soltarArvore(tr))return;tr.caida=true;
  for(const m of tr.marcas)m.visible=false;
  let t=0;animados.push(dt=>{t=Math.min(1,t+dt/1.2);if(tr.copia)inclinar(tr,dir,t*t*1.5);return t>=1});
}
function balancar(tr,dir,forca){
  if(tr.caida||tr.balancando||!soltarArvore(tr))return;tr.balancando=true;
  let t=0;animados.push(dt=>{t+=dt;const fim=tr.caida||!tr.copia||t>=2;if(fim)tr.balancando=false;
    if(!tr.caida&&tr.copia)inclinar(tr,dir,fim?0:forca*Math.sin(t*7)*(1-t/2));return fim});
}
// galhada sem folhas: as folhas são os triângulos com textura; o tronco usa o canto branco (.04,.04)
const peladas=new Map();
function semFolhas(geo){
  if(peladas.has(geo))return peladas.get(geo);
  const g=new THREE.BufferGeometry(),uv=geo.attributes.uv,quais=[];
  for(let i=0;i<uv.count;i+=3)if(uv.getX(i)<.05&&uv.getY(i)<.05)quais.push(i,i+1,i+2);
  for(const k in geo.attributes){const a=geo.attributes[k],n=a.itemSize,d=new Float32Array(quais.length*n);
    quais.forEach((v,j)=>{for(let c=0;c<n;c++)d[j*n+c]=a.array[v*n+c]});g.setAttribute(k,new THREE.BufferAttribute(d,n))}
  peladas.set(geo,g);return g;
}
function tirarFolhas(tr,dir,cor,n){
  if(tr.semFolhas||!tr.copia)return;tr.semFolhas=true;tr.copia.geometry=semFolhas(tr[6][0].geometry);
  folhasNoAr(vet(tr[0],tr[1]+6,tr[2]),dir,cor,n);
}
// folhas soltas, que giram e caem
const geoFolha=new THREE.PlaneGeometry(.32,.17),matsFolha=new Map(),folhas=[];
function folhasNoAr(p,dir,cor,n){
  if(!matsFolha.has(cor))matsFolha.set(cor,new THREE.MeshLambertMaterial({color:cor,side:THREE.DoubleSide}));
  for(let i=0;i<n&&folhas.length<220;i++){
    const m=new THREE.Mesh(geoFolha,matsFolha.get(cor));m.userData.dyn=1;m.position.set(p.x+sorte(4),p.y+sorte(3),p.z+sorte(4));scene.add(m);folhas.push(m);
    const v=vet(dir.x*(4+Math.random()*6)+sorte(3),Math.random()*3,dir.z*(4+Math.random()*6)+sorte(3));let vida=3+Math.random()*2,fase=Math.random()*6;
    animados.push(dt=>{vida-=dt;fase+=dt*7;v.multiplyScalar(1-1.2*dt);v.y-=4*dt;const g=at(m.position.x,m.position.z)+.05;
      if(m.position.y>g){m.position.addScaledVector(v,dt);m.position.x+=Math.sin(fase)*dt*.8;m.rotation.set(fase,fase*.6,fase*.3)}else{m.position.y=g;m.rotation.set(-1.57,0,fase)}
      if(vida>0)return false;scene.remove(m);folhas.splice(folhas.indexOf(m),1);return true});
  }
}
function queimarArvore(tr){
  const[x,y,z]=tr,agora=performance.now();if(tr.molhada>agora)return;
  const copia=soltarArvore(tr);if(!copia)return;
  const cor=copia.material.color,carvao=new THREE.Color(0x2a1d16);
  acender('arvore'+x+','+z,()=>[x,y+(tr.caida?.5:tr.semFolhas?3:5),z],1.8,k=>{cor.setRGB(1,1,1).lerp(carvao,k);if(k>.55)tirarFolhas(tr,vet(0,0,0),'#3a2a1e',14)});
}
function molharArvore(tr){
  const[x,y,z]=tr;apagar('arvore'+x+','+z);tr.molhada=performance.now()+10000;
  const copia=soltarArvore(tr);if(!copia)return;
  copia.material.color.setRGB(.55,.68,.85);
  jorro(x,y+4,z,'#4aa8ff',30,4,10,.25,.8);poca(x,z,3.5);
  emissor('pingo'+x+','+z,()=>[x,y+4,z],7,o=>{if(globalThis.efeitos&&Math.random()<.6)efeitos.P(vet(o.x+sorte(3),o.y+sorte(2),o.z+sorte(3)),'#9fd4ff',.09,.8,[0,-1,0],9)},()=>{if(tr.copia)tr.copia.material.color.setRGB(.85,.9,.95)});
}
function despenar(tr,dir){
  const[x,y,z]=tr;if(!soltarArvore(tr))return;
  apagar('pingo'+x+','+z);
  tirarFolhas(tr,dir,'#5f9a45',60);balancar(tr,dir,.09);
  jorro(x,y+5,z,'#eafff5',20,8,1,.2,.6);
}
function eletrocutar(tr,dir){
  const[x,y,z,r]=tr,copia=soltarArvore(tr);if(!copia)return;
  faiscas(x,y+4,z);copia.material.color.setRGB(.5,.42,.56);
  if(!tr.marcas.length)for(const h of[1.6,3.4]){ // manchas ramificadas no tronco, do lado atingido e do oposto
    for(const s of[1,-1]){const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(3),transparent:true,depthWrite:false}));
      const raio=r*1.15;m.position.set(x-dir.x*raio*s,y+h,z-dir.z*raio*s);m.rotation.y=Math.atan2(-dir.x*s,-dir.z*s);m.scale.set(r*2,2.2,1);m.userData.dyn=1;scene.add(m);tr.marcas.push(m)}}
  balancar(tr,dir,.025);
  emissor('choqueArvore'+x+','+z,()=>[x,y+3,z],6,o=>{arcos(o,4.5,{x:r*3,z:r*3});arcos(o,4,{x:r*3,z:r*3});if(Math.random()<.25)arcos(vet(o.x,o.y+3,o.z),2,{x:3,z:3});if(Math.random()<.08)jorro(o.x,o.y+sorte(3),o.z,'#ffffff',4,4,8,.1,.3)});
}

// ----- casas e paredes: as paredes nunca caem, só ficam marcadas -----
const LONGE=50;          // os vestígios somem quando o herói passa desta distância
const vestigios=[];
function guardarVestigio(x,z,limpar){vestigios.push({x,z,limpar});if(vestigios.length>40)vestigios.shift().limpar()}
function distParede(F,k,x,z){const[a,b]=loc(F,x,z);return Math.hypot(Math.max(0,Math.abs(a-k.x)-k.hw),Math.max(0,Math.abs(b-k.z)-k.hd))}
// parede que ocupa este ponto, com a direção da face atingida
function paredeEm(x,y,z,dir){
  for(const F of frames){
    if(Math.abs(F.x-x)>45||Math.abs(F.z-z)>45)continue;
    for(const k of F.walls){
      if(!k.on||y<k.y0||y>k.y1||distParede(F,k,x,z)>.02)continue;
      const[a,b]=loc(F,x-dir.x*.2,z-dir.z*.2),naX=Math.abs(a-k.x)-k.hw>Math.abs(b-k.z)-k.hd;
      const c=toW(F,k.x,k.z),n=toW(F,k.x+(naX?Math.sign(a-k.x):0),k.z+(naX?0:Math.sign(b-k.z)));
      return{x,y,z,k,F,nx:n[0]-c[0],nz:n[1]-c[1],y0:k.y0,y1:k.y1};
    }
  }
  return null;
}

// marcas pintadas em textura, uma por elemento, e a rachadura do poder máximo
const texturas={};
function textura(tipo){
  if(texturas[tipo])return texturas[tipo];
  const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');
  const mancha=(x,y,r,cor)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cor);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  const traco=(x,y,ang,len,larg,cor,galhos)=>{
    c.strokeStyle=cor;c.lineCap='round';
    for(let i=0;i<7;i++){const nx=x+Math.cos(ang)*len/7,ny=y+Math.sin(ang)*len/7;c.lineWidth=larg*(1-i/8);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny;ang+=sorte(.9);
      if(galhos&&Math.random()<.3)traco(x,y,ang+sorte(2),len*.4,larg*.5,cor,false)}
  };
  if(tipo===0){                                   // fuligem subindo pela parede
    for(let i=0;i<70;i++)mancha(128+sorte(90),150+sorte(70),18+Math.random()*34,'rgba(8,5,3,.35)');
    for(let i=0;i<30;i++)mancha(128+sorte(60),90+sorte(110),10+Math.random()*22,'rgba(15,10,6,.22)');
    for(let i=0;i<40;i++)mancha(128+sorte(90),165+sorte(60),2+Math.random()*4,'rgba(255,110,25,.8)');
  }else if(tipo===1){                             // mancha molhada com escorridos
    for(let i=0;i<45;i++)mancha(128+sorte(110),100+sorte(80),14+Math.random()*30,'rgba(15,45,80,.3)');
    for(let i=0;i<11;i++){const x=70+Math.random()*116;traco(x,110+sorte(40),1.57,50+Math.random()*80,6,'rgba(20,55,95,.55)',false);mancha(x+sorte(8),200+sorte(40),7,'rgba(20,55,95,.5)')}
  }else if(tipo===2){                             // cortes do vento
    for(let i=0;i<9;i++){const y=55+i*18+sorte(14),x=25+sorte(30)+128*Math.random()*.4;
      c.strokeStyle=i%2?'rgba(235,245,240,.75)':'rgba(40,40,35,.6)';c.lineWidth=1.5+Math.random()*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+80,y-30+sorte(20),x+150+sorte(40),y+sorte(24));c.stroke()}
  }else if(tipo===3){                             // queimadura ramificada do raio
    mancha(128,128,60,'rgba(10,5,15,.75)');
    for(let i=0;i<9;i++){const a=i*.7+sorte(.5);traco(128,128,a,70+Math.random()*50,9,'rgba(25,10,35,.85)',true);traco(128,128,a,40,3,'rgba(210,165,255,.9)',false)}
  }else{                                          // rachadura
    mancha(128,128,45,'rgba(0,0,0,.6)');
    for(let i=0;i<8;i++){const a=i*.8+sorte(.5);traco(128,128,a,70+Math.random()*55,8,'rgba(20,14,10,.92)',true)}
  }
  return texturas[tipo]=new THREE.CanvasTexture(cv);
}
const geoMarca=new THREE.PlaneGeometry(1,1);
function marca(hit,y,tipo,tam){
  const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(tipo),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  const fora=.06+(tipo===4?0:.01);
  m.position.set(hit.x+hit.nx*fora,y,hit.z+hit.nz*fora);m.rotation.y=Math.atan2(hit.nx,hit.nz);m.scale.set(tam,tam,1);m.userData.dyn=1;scene.add(m);
  guardarVestigio(hit.x,hit.z,()=>{scene.remove(m);m.material.dispose()});
  if(tipo===1)secar(m,16);
}

const batidas=new Map();
function inflamavel(hit){const F=hit.F;return!!F&&(F.porta===hit.k||F.banca&&hit.k.y1-F.y<2)}
function baterNaParede(hit,elemento,maximo,dir){
  // várias bolhas no mesmo ponto fazem uma marca só
  const ja=elemento+':'+Math.round(hit.x)+','+Math.round(hit.z),agora=performance.now();if(batidas.get(ja)>agora)return;batidas.set(ja,agora+900);
  reacaoIlha(elemento,vet(hit.x,hit.y,hit.z));
  const y=clamp(hit.y,hit.y0+.3,hit.y1-.2),x=hit.x+hit.nx*.2,z=hit.z+hit.nz*.2,tam=maximo?3:1.8;
  const chave=Math.round(hit.x)+','+Math.round(hit.z),larg={x:.25+Math.abs(hit.nz)*tam*.6,z:.25+Math.abs(hit.nx)*tam*.6};
  marca(hit,y,elemento,tam);
  if(elemento===0){                               // só madeira e telhado pegam fogo
    if(inflamavel(hit))acender('parede'+chave,()=>[x,hit.y0+.3,z],maximo?1.5:1);
    else fumaca(x,y,z);
    const F=hit.F;
    if(F&&F.hw&&F.telhado)acender('telhado'+Math.round(F.x)+','+Math.round(F.z),()=>[F.x,F.y+F.h+.5,F.z],2.2);
  }else if(elemento===3){                         // fica eletrizada do mesmo jeito
    faiscas(x,y,z);
    emissor('choque'+chave,()=>[x,y,z],12,o=>arcos(o,tam*.8,larg));
  }else if(elemento===1){                         // água: respingo e gotejamento curtos
    apagarPerto(hit.x,hit.z,maximo?7:4);
    jorro(x,y,z,corEl(1),maximo?90:45,6,11,.25,.8);jorro(x,y,z,'#e8f7ff',20,5,11,.14,.6);
    poca(hit.x+hit.nx*.9,hit.z+hit.nz*.9,maximo?3.5:2);
    emissor('agua'+chave,()=>[x,y-.2,z],3,o=>efeitos.P(vet(o.x+sorte(larg.x),o.y+sorte(.5),o.z+sorte(larg.z)),'#8fd0ff',.1,.6,[0,-.5,0],7));
  }else{                                          // vento: redemoinho curto e poeira
    jorro(x,y,z,'#cbbfa6',maximo?60:30,5,2,.35,.8);
    emissor('vento'+chave,()=>[x,y,z],1.5,(o,t)=>{for(let i=0;i<4;i++){const a=t*14+i*1.57,r=(.3+t*.6);efeitos.P(vet(o.x+Math.cos(a)*r*Math.abs(hit.nz),o.y+Math.sin(a)*r,o.z+Math.cos(a)*r*Math.abs(hit.nx)),i%2?corEl(2):'#ffffff',.14,.25)}});
  }
  if(maximo){marca({...hit,x:hit.x+hit.nx*.01,z:hit.z+hit.nz*.01},y,4,2.6);lascar(hit,y,dir)}
}

// onda de choque e estilhaços do elemento no ponto de contato, como nos poderes
function impacto(elemento,p,tam){
  const ef=globalThis.efeitos;if(!ef)return;
  ef.choqueOnda(p.clone(),corEl(elemento),.6+tam);
  jorro(p.x,p.y,p.z,corEl(elemento),30,8,elemento===1?11:3,.3,.55);
  jorro(p.x,p.y,p.z,'#ffffff',8,6,2,.16,.3);
  if(elemento===3)for(let i=0;i<5;i++)ef.tubo(zigzag(p,1.5,TRONCO),.025,corEl(3),.9,.18);
}
// marca deitada no terreno, acompanhando a inclinação
function bateuNoChao(c,elemento,tam,golpe){
  const x=c.x,z=c.z,y=at(x,z),lado=Math.max(1.4,tam*2);
  reacaoIlha(elemento,vet(x,y+.3,z));
  if(elemento===1){impacto(elemento,vet(x,y+.4,z),tam);apagarPerto(x,z,lado+2);poca(x,z,lado*1.4);return}
  const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(golpe.maximo&&elemento>1?4:elemento),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  const normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,y+.08,z);m.scale.set(lado,lado,1);m.userData.dyn=1;scene.add(m);
  guardarVestigio(x,z,()=>{scene.remove(m);m.material.dispose()});
  impacto(elemento,vet(x,y+.4,z),tam);
  const larg={x:lado*.6,z:lado*.6},chave='chao'+Math.round(x)+','+Math.round(z);
  if(elemento===0){if(Math.hypot(x,z)>130)acender(chave,()=>[x,y,z],.9,null,null,4)} // na praça de pedra só fica a fuligem
  else if(elemento===3)emissor(chave,()=>[x,y+.2,z],3,o=>arcos(o,.4,larg));
}

// só no poder máximo: arranca peças pequenas perto do impacto; a parede continua de pé
const quebradas=new Set(),NADA2=new THREE.Matrix4().makeScale(0,0,0);
function lascar(hit,y,dir){
  const ponto=vet(hit.x,y,hit.z),caixa=new THREE.Box3(),mi=new THREE.Matrix4(),tam=new THREE.Vector3(),pecas=[];
  let corParede=0x9a8a74,maior=0;
  scene.updateMatrixWorld();
  for(const g of scene.children){
    if(!g.userData.casa)continue;
    for(const m of g.children){
      if(!m.isMesh||m.userData.dyn||!m.material.color)continue;
      if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
      const n=m.isInstancedMesh?m.count:1;
      for(let i=0;i<n;i++){
        const local=new THREE.Matrix4();mi.copy(m.matrixWorld);
        if(m.isInstancedMesh){m.getMatrixAt(i,local);mi.multiply(local)}
        caixa.copy(m.geometry.boundingBox).applyMatrix4(mi);
        if(caixa.isEmpty()||caixa.distanceToPoint(ponto)>2)continue;
        caixa.getSize(tam);const lado=Math.max(tam.x,tam.y,tam.z),cor=m.material.color.getHex();
        if(lado>maior){maior=lado;corParede=cor}
        const chave=m.uuid+':'+i;
        if(lado<=3.2&&caixa.min.y>y-1&&!quebradas.has(chave)&&pecas.length<8)pecas.push({m,i,local,chave,cor,c:caixa.getCenter(new THREE.Vector3())});
      }
    }
  }
  for(const p of pecas){quebradas.add(p.chave);if(p.m.isInstancedMesh){p.m.setMatrixAt(p.i,NADA2);p.m.instanceMatrix.needsUpdate=true}else p.m.visible=false}
  const lascas=pecas.map(p=>({c:p.c,cor:p.cor}));
  for(let i=0;i<12;i++)lascas.push({c:vet(hit.x+hit.nx*.3+sorte(1),y+sorte(1),hit.z+hit.nz*.3+sorte(1)),cor:corParede});
  destrocos(lascas,vet(hit.nx,0,hit.nz));          // caem para o lado de fora
  if(pecas.length)guardarVestigio(hit.x,hit.z,()=>{for(const p of pecas){quebradas.delete(p.chave);if(p.m.isInstancedMesh){p.m.setMatrixAt(p.i,p.local);p.m.instanceMatrix.needsUpdate=true}else p.m.visible=true}});
}

function destrocos(pecas,dir){
  for(const{c,cor}of pecas){
    const t=.15+Math.random()*.3,m=add(B(.45,.45,.45),cor,c.x,c.y,c.z);m.scale.setScalar(t/.45);m.userData.dyn=1;
    const v=vet(dir.x*3+sorte(3),1+Math.random()*3,dir.z*3+sorte(3));
    let vida=2.5;
    animados.push(dt=>{v.y-=20*dt;m.position.addScaledVector(v,dt);m.rotation.x+=dt*6;m.rotation.z+=dt*4;
      const g=at(m.position.x,m.position.z)+t/2;if(m.position.y<g){m.position.y=g;v.y=v.y<-2?-v.y*.35:0;v.x*=.7;v.z*=.7}   // quica e perde força
      if((vida-=dt)>0)return false;scene.remove(m);return true});
  }
}

// apaga tudo o que ficou longe
function limparLonge(){
  for(const[chave,e]of[...ativos]){const[x,,z]=e.onde();if(Math.hypot(x-hero.x,z-hero.z)>LONGE)e.fim()}
  for(let i=vestigios.length-1;i>=0;i--){const v=vestigios[i];if(Math.hypot(v.x-hero.x,v.z-hero.z)>LONGE){vestigios.splice(i,1);v.limpar()}}
}

// tarefas com atraso (restaurar árvore, telhado etc. nas próximas etapas)
const pendentes=[];
function depois(segundos,fn){pendentes.push({t:segundos,fn})}
// só restaura quando o herói está longe ou olhando para outro lado
const olhar=new THREE.Vector3();
function foraDeVista(x,z){if(Math.hypot(x-hero.x,z-hero.z)>45)return true;cam.getWorldDirection(olhar);return(x-cam.position.x)*olhar.x+(z-cam.position.z)*olhar.z<0}
function depoisLonge(segundos,x,z,fn){pendentes.push({t:segundos,fn,quando:()=>foraDeVista(x,z)})}
let antesReacao=0;
const reacoes=mod('reações',()=>t=>{
  const dt=Math.min((t-antesReacao)/1000,.05)||0;antesReacao=t;
  limparLonge();
  tempoFx.value=t/1000;
  avisarIlha();
  for(let i=animados.length-1;i>=0;i--)if(animados[i](dt))animados.splice(i,1);
  for(let i=pendentes.length-1;i>=0;i--)if((pendentes[i].t-=dt)<=0&&(!pendentes[i].quando||pendentes[i].quando()))pendentes.splice(i,1)[0].fn();
});

// ========== 21-ilhas.js ==========
// ===== Poderes por ilha: força, recarga, aviso e reações =====
// Arquivo: js/21-ilhas.js

// índice em R -> ilha. Elementos: 0 fogo, 1 água, 2 ar, 3 raio
const ILHAS={
  1:{nome:'Ilha das Marés',forte:1,fraco:0},
  2:{nome:'Ilha dos Ventos',forte:2,fraco:3},
  3:{nome:'Ilha das Chamas',forte:0,fraco:1},
  4:{nome:'Ilha da Tempestade',forte:3,fraco:2}
};
function ilhaEm(x,z){for(const n in ILHAS)if(Math.hypot(x-R[n].x,z-R[n].z)<260)return+n;return 0}
function forcaIlha(el){
  const I=ILHAS[ilhaEm(hero.x,hero.z)];
  if(I&&I.forte===el)return{f:1.3,recarga:7000};
  if(I&&I.fraco===el)return{f:.7,recarga:10000};
  return{f:1,recarga:10000};
}

// ----- aviso ao entrar na ilha -----
let ilhaAtual=0,avisoT;
const aviso=document.createElement('div');
aviso.style.cssText='position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:5;padding:8px 16px;border-radius:12px;background:rgba(10,18,28,.8);color:#fff;font:600 14px Georgia,serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s;max-width:80vw';
document.body.appendChild(aviso);
function avisarIlha(){
  const n=walk?ilhaEm(hero.x,hero.z):0;if(n===ilhaAtual)return;ilhaAtual=n;
  const I=ILHAS[n],el=['Fogo','Água','Ar','Raio'];if(!I){aviso.style.opacity=0;return}
  aviso.textContent=I.nome+': '+el[I.forte]+' mais forte · '+el[I.fraco]+' perde força';
  aviso.style.opacity=1;clearTimeout(avisoT);avisoT=setTimeout(()=>aviso.style.opacity=0,4500);
}

// ----- peças usadas pelas reações -----
// repete 'passo' por alguns segundos
function porTempo(seg,passo,fim){let t=0;animados.push(dt=>{t+=dt;if(t<seg){if(passo)passo(t,dt);return false}if(fim)fim();return true})}
const particula=(p,cor,s,vida,v,grav=0)=>{if(globalThis.efeitos)efeitos.P(p,cor,s,vida,v,grav)};
const vapor=p=>porTempo(2,()=>particula(vet(p.x+sorte(2),p.y+.2,p.z+sorte(2)),'#eef6f8',.7,1.2,[sorte(.6),1.6,sorte(.6)]));
// marca no chão que some sozinha
function selo(p,tex,lado,seg,mat){
  const m=new THREE.Mesh(geoMarca,mat||new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}));
  const x=p.x,z=p.z,y=groundAt(x,z),normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,y+.11,z);m.scale.set(lado,lado,1);m.userData.dyn=1;scene.add(m);
  porTempo(seg,t=>m.material.opacity=Math.min(1,(seg-t)/4),()=>{scene.remove(m);m.material.dispose()});
}
let texBrasa;
function brasaTex(){
  if(texBrasa)return texBrasa;const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');
  for(let i=0;i<9;i++){let x=128,y=128,a=i*.7+sorte(.5);
    for(let k=0;k<6;k++){const nx=x+Math.cos(a)*19,ny=y+Math.sin(a)*19;for(const[larg,cor]of[[12,'rgba(30,8,2,.9)'],[6,'#ff5a10'],[2,'#ffe08a']]){c.strokeStyle=cor;c.lineCap='round';c.lineWidth=larg*(1-k/8);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke()}x=nx;y=ny;a+=sorte(1.1)}}
  return texBrasa=new THREE.CanvasTexture(cv);
}
const arvoresPerto=(x,z,raio,n,fora)=>TREES.filter(t=>t!==fora&&!t.caida&&t[4]<(t[5]*[.3,.55,.8][q]|0)&&Math.hypot(t[0]-x,t[2]-z)<raio)
  .sort((a,b)=>Math.hypot(a[0]-x,a[2]-z)-Math.hypot(b[0]-x,b[2]-z)).slice(0,n);
const salto=(a,b)=>{if(globalThis.efeitos)efeitos.tubo([a,a.clone().lerp(b,.33).add(vet(sorte(3),sorte(3),sorte(3))),a.clone().lerp(b,.66).add(vet(sorte(3),sorte(3),sorte(3))),b],.07,corEl(3),.95,.14)};

// ----- reações: REACOES[ilha][elemento](ponto, árvore atingida ou null) -----
const REACOES={
  3:[ // Chamas
    p=>{selo(p,brasaTex(),8,14);porTempo(6,()=>{if(Math.random()<.5)particula(vet(p.x+sorte(4),groundAt(p.x,p.z)+.2,p.z+sorte(4)),'#ff8a2a',.12,1,[sorte(.5),2,sorte(.5)],-.5)})},
    p=>{vapor(p);for(const[x,y,z,r]of pools)if(Math.hypot(p.x-x,p.z-z)<r+2)selo(vet(p.x,y,p.z),textura(0),3.5,20)},
    p=>porTempo(2.5,()=>{for(let i=0;i<3;i++)particula(vet(p.x+sorte(5),groundAt(p.x,p.z)+.3,p.z+sorte(5)),i?'#6b6460':'#ff8a2a',i?.25:.14,1.4,[sorte(3),1.5+Math.random()*3,sorte(3)])}),
    p=>selo(p,null,4,16,new THREE.MeshPhongMaterial({color:0x2a3038,emissive:0x552a80,specular:0xffffff,shininess:200,map:textura(3),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}))
  ],
  1:[ // Marés
    p=>{vapor(p);apagarPerto(p.x,p.z,4)}, // o fogo dura pouco
    p=>{poca(p.x,p.z,7);porTempo(3,t=>{for(let i=0;i<4;i++){const a=t*7+i*1.57,r=2.6*(1-t/3.4);particula(vet(p.x+Math.cos(a)*r,groundAt(p.x,p.z)+.25+t*.15,p.z+Math.sin(a)*r),i%2?'#4aa8ff':'#e8f7ff',.22,.35,[0,0,0])}})},
    p=>{let prox=0;porTempo(1.8,t=>{if(t<prox)return;prox+=.4;if(globalThis.efeitos)efeitos.choqueOnda(vet(p.x,groundAt(p.x,p.z)+1,p.z),'#9fd8ff',2+t*2);jorro(p.x,groundAt(p.x,p.z)+.4,p.z,'#cfeeff',14,6,9,.18,.6)})},
    p=>{ // corre pela água até o que estiver molhado
      const de=vet(p.x,groundAt(p.x,p.z)+.25,p.z);
      const alvos=[...pocas.filter(m=>m.position.distanceTo(de)<18).map(m=>()=>m.position),...props.filter(o=>o.molhado&&o.m.position.distanceTo(de)<18).map(o=>()=>o.m.position)].slice(0,5);
      porTempo(2.5,()=>{if(Math.random()<.35)for(const a of alvos)salto(de,a().clone());if(Math.random()<.5)arcos(de,.5,{x:4,z:4})})}
  ],
  2:[ // Ventos
    (p,tr)=>{ // o vento leva o fogo para até duas árvores vizinhas, sem continuar
      const vizinhas=arvoresPerto(p.x,p.z,18,2,tr);
      porTempo(1.6,t=>{for(const v of vizinhas){const k=t/1.6;particula(vet(mix(p.x,v[0],k),p.y+3+Math.sin(k*3.14)*2,mix(p.z,v[2],k)),'#ff8a2a',.3,.5,[sorte(1),sorte(1),sorte(1)])}},()=>vizinhas.forEach(queimarArvore))},
    p=>{const bolhas=[...Array(9)].map((_,i)=>{const m=new THREE.Mesh(geoOrbe,matBolha);m.userData.dyn=1;m.position.set(p.x+sorte(3),p.y+sorte(1),p.z+sorte(3));m.scale.setScalar(.14+i%3*.08);scene.add(m);return m});
      porTempo(4,(t,dt)=>bolhas.forEach((m,i)=>{m.position.y+=dt*(1+i%3*.5);m.position.x+=Math.sin(t*3+i)*dt*.8}),()=>bolhas.forEach(m=>{scene.remove(m);jorro(m.position.x,m.position.y,m.position.z,'#d8f2ff',6,3,8,.1,.4)}))},
    p=>porTempo(3,(t,dt)=>{ // miniciclone que ergue caixas
      const g=groundAt(p.x,p.z);for(let i=0;i<12;i++){const h=Math.random()*6,a=t*12+h+i,r=.4+h*.35;particula(vet(p.x+Math.cos(a)*r,g+h,p.z+Math.sin(a)*r),i%2?corEl(2):'#ffffff',.38,.3,[0,1,0])}
      for(const o of props){const P=o.m.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);if(d>6||!o.m.visible)continue;o.sleep=false;o.base=null;o.v.x+=(-dz/(d||1)*14-dx*3)*dt;o.v.z+=(dx/(d||1)*14-dz*3)*dt;if(P.y<g+4)o.v.y+=34*dt}}),
    p=>{const lado=Math.random()<.5?-1:1;porTempo(.8,t=>{const a=vet(p.x,p.y,p.z),b=vet(p.x+lado*(2+t*7),p.y+t*5,p.z+sorte(3));if(Math.random()<.5)salto(a,b)})} // o raio se desvia
  ],
  4:[ // Tempestade
    p=>{porTempo(3,()=>particula(vet(p.x+sorte(3),p.y+3+sorte(1),p.z+sorte(3)),'#3b3548',1.6,1.2,[sorte(.5),.7,sorte(.5)]));porTempo(4,t=>{if(t>1&&Math.random()<.25)arcos(vet(p.x,p.y+4.5,p.z),2,{x:5,z:5})})},
    p=>{poca(p.x,p.z,5);porTempo(8,()=>{if(Math.random()<.4)arcos(vet(p.x,groundAt(p.x,p.z)+.25,p.z),.25,{x:4.5,z:4.5})})},
    p=>jorro(p.x,p.y,p.z,'#dfe8e4',8,1,0,.4,.5), // o vento se desfaz
    (p,tr)=>{ // salta para árvores e torres próximas
      const de=vet(p.x,p.y+3,p.z),perto=arvoresPerto(p.x,p.z,25,3,tr),alvos=perto.map(t=>vet(t[0],t[1]+5,t[2]));
      for(const s of spires){const t=vet(...s);if(Math.hypot(t.x-p.x,t.z-p.z)<70)alvos.push(t)}
      perto.forEach(t=>eletrocutar(t,vet(t[0]-p.x,0,t[2]-p.z).normalize()));
      porTempo(1.5,()=>{if(Math.random()<.3)for(const a of alvos.slice(0,5))salto(de,a)})}
  ]
};
const recentes=new Map();
function reacaoIlha(elemento,p,tr){
  const n=ilhaEm(p.x,p.z);if(!n)return;
  // um golpe que acerta várias coisas juntas reage uma vez só
  const chave=n+':'+elemento+':'+Math.round(p.x/6)+','+Math.round(p.z/6),agora=performance.now();
  if(recentes.get(chave)>agora)return;recentes.set(chave,agora+2000);
  REACOES[n][elemento](vet(p.x,p.y,p.z),tr||null);
}

// ========== 19-powers.js ==========
// ===== Integração do código literal de elementaris_efeitos.html =====
// Arquivo: js/19-powers.js
// Usa __createEfeitosModule (gerado literalmente de elementaris_efeitos.html em js/19-efeitos-literal.js)

const _pw = mod('poderes', () => {
  const glow = new THREE.PointLight(0xffffff, 0, 8);
  scene.add(glow);

  const ef = __createEfeitosModule({ T: THREE, scene, glow, altura: () => ren.domElement.height });
  globalThis.efeitos = ef; // usado pelos vestígios em 20-reacoes.js
  setTimeout(() => { globalThis.combate = { ef, DUR }; }); // usado pelo duelo (26-duelo.js)
  const { EL, DEF, DANO, E, Q, V, W, girar, mirar, mola, choqueOnda, tubo, spray, atualizarMalhas, tempo, fx } = ef;
  const vel = new THREE.Vector3(), antesPos = new THREE.Vector3();
  const SEGUE = ['rajada', 'raios'], AREA = ['meteoros', 'ceu'];
  const DUR = { bolhas: 2, bolasfogo: 2, bola: 1.3, rajada: 1.3, canhao: 1.3, raios: .7, esfera: 1.7, onda: 1.8, tsunami: 2.4, torre: 3, meteoros: 1.4, ceu: 1.8 };
  const paraMundo = (p, b) => p.clone().applyAxisAngle(V(0, 1, 0), b.yaw).add(b.o);
  const maos = b => {
    const local = n => N(n).getWorldPosition(V()).sub(b.o).applyAxisAngle(V(0, 1, 0), -b.yaw);
    return [local('L_Hand'), local('R_Hand')];
  };

  let elIdx = 0, powIdx = 0;
  try {
    const saved = localStorage.getItem('elementaris_el');
    if (saved !== null && +saved >= 0 && +saved < EL.length) elIdx = +saved;
  } catch (e) {}

  // ===== RIG E POSES DO MODELO FBX (lógica literal de criar() em elementaris_efeitos.html) =====
  const obj = anim.obj;
  const N = n => obj.getObjectByName(n);
  const rest = new Map();
  let hip = null, hip0 = null, pes = null, mem = {};
  let ready = false;

  function ensureRest() {
    if (ready) return;
    ready = true;
    const oldP = avatar.position.clone(), oldR = avatar.rotation.y;
    avatar.position.set(0, 0, 0);
    avatar.rotation.y = 0;
    avatar.updateMatrixWorld(true);
    obj.traverse(n => { if (n.isBone) rest.set(n, n.quaternion.clone()); });
    hip = N('Hip');
    hip0 = hip ? hip.position.clone() : new THREE.Vector3();
    // Pés em coordenadas LOCAIS do personagem (avatar na origem e rot=0)
    pes = ['L', 'R'].map(l => {
      const t = N(l + '_Thigh'), c = N(l + '_Calf'), f = N(l + '_Foot');
      if (!t || !c || !f) return null;
      return {
        t, c, f,
        p: avatar.worldToLocal(W(f)),
        q: f.getWorldQuaternion(Q()),
        a: W(t).distanceTo(W(c)),
        b: W(c).distanceTo(W(f))
      };
    }).filter(Boolean);
    avatar.position.copy(oldP);
    avatar.rotation.y = oldR;
    avatar.updateMatrixWorld(true);
  }

  // Função pose() copiada literalmente de elementaris_efeitos.html, com suporte a upperOnly (andando) e pés locais
  function pose(p, time, dt, forca, upperOnly) {
    ensureRest();
    guardar();
    const yaw0 = avatar.rotation.y, Y = V(0, 1, 0), rot = v => v.applyAxisAngle(Y, yaw0);
    if (!upperOnly) {
      rest.forEach((q, b) => b.quaternion.copy(q));
      if (hip && hip0) hip.position.copy(hip0);
    }
    const [lean, twist, h] = mola(mem, 'c', p.c, 60 * forca, 0.75, dt);
    const resp = Math.sin(time * 1.9), balanco = Math.sin(time * 0.8);
    avatar.updateMatrixWorld(true);
    if (!upperOnly && hip) {
      const alvoHip = W(hip).add(rot(V(balanco * 0.012 + twist * 0.04, Math.min(h, 0) * 1.3 + Math.max(h, 0) - 0.035 + resp * 0.005, lean * 0.22)));
      hip.position.copy(hip.parent.worldToLocal(alvoHip));
    }
    const gira = (nome, x, y, z) => {
      const b = N(nome);
      if (b) girar(b, Q().setFromEuler(new THREE.Euler(x * Math.cos(yaw0), y, z * Math.cos(yaw0))), 1);
    };
    gira('Waist', lean * 0.35, twist * 0.35, balanco * 0.012);
    gira('Spine01', lean * 0.4 + resp * 0.012, twist * 0.35, 0);
    gira('Spine02', lean * 0.25 + resp * 0.018, twist * 0.25, -balanco * 0.015);
    gira('Head', -lean * 0.55, -twist * 0.7 + Math.sin(time * 0.43) * 0.04, 0);
    for (const [l, s] of [['L', 1], ['R', -1]]) {
      const a = N(l + '_Upperarm'), b = N(l + '_Forearm'), m = N(l + '_Hand');
      if (!a || !b || !m) continue;
      const solto = [0, resp * 0.025, Math.sin(time * 1.3 + s) * 0.025], soma = d => d.map((x, i) => x + solto[i]);
      const u = mola(mem, l + 'u', soma(p[l][0]), 130 * forca, 0.7, dt);
      const f = mola(mem, l + 'f', soma(p[l][1]), 85 * forca, 0.55, dt);
      const dir = d => V(d[0] * s, d[1], d[2]).normalize().applyAxisAngle(Y, twist * 0.6 + yaw0);
      mirar(a, b, dir(u));
      mirar(b, m, dir(f));
    }
    if (upperOnly) return;
    // Pés em coordenadas LOCAIS do personagem (funciona em qualquer posição e direção!)
    const avQ = avatar.getWorldQuaternion(Q());
    for (const L of pes) {
      const alvoPe = L.p.clone();
      alvoPe.y += Math.max(h, 0);
      avatar.localToWorld(alvoPe);
      L.t.updateWorldMatrix(true, true);
      const o = W(L.t), d = alvoPe.clone().sub(o), len = Math.min(d.length(), (L.a + L.b) * 0.999);
      d.normalize();
      const x = (L.a * L.a - L.b * L.b + len * len) / (2 * len);
      const y = Math.sqrt(Math.max(0, L.a * L.a - x * x));
      const polo = rot(V(0, 0, 1)).addScaledVector(d, -d.dot(rot(V(0, 0, 1)))).normalize();
      const joelho = o.clone().addScaledVector(d, x).addScaledVector(polo, y);
      mirar(L.t, L.c, joelho.sub(o));
      mirar(L.c, L.f, alvoPe.sub(W(L.c)));
      L.f.parent.updateWorldMatrix(true, false);
      const qTarget = avQ.clone().multiply(L.q);
      L.f.quaternion.copy(L.f.parent.getWorldQuaternion(Q()).invert().multiply(qTarget));
    }
  }

  ensureRest(); // guarda a pose neutra logo no início (personagem parado)
  // Cópia dos ossos antes da pose do poder, para desfazer no quadro seguinte
  const copia = [...rest.keys()].map(b => [b, b.quaternion.clone()]), hipCopia = new THREE.Vector3();
  let temCopia = false;
  function guardar() {
    for (const [b, q] of copia) q.copy(b.quaternion);
    if (hip) hipCopia.copy(hip.position);
    temCopia = true;
  }
  globalThis.undoPowerPose = () => {
    if (!temCopia) return;
    for (const [b, q] of copia) b.quaternion.copy(q);
    if (hip) hip.position.copy(hipCopia);
    temCopia = false;
  };

  let activeCast = null, defEl = 0, defT = 0, hitT = 0, hitEl = 0, time = 0, lastT = 0;

  // Poder 3 (mais forte): recarga. Poder 2 (médio): segurar o botão carrega.
  const RECARGA = 10000, CARGA_MAX = 2;
  let recargaTotal = RECARGA;
  let prontoEm = 0;
  const falta = () => Math.max(0, prontoEm - performance.now());
  const soltar = () => { if (activeCast) activeCast.segurando = false; };

  function startCast(idxOverride) {
    if (!walk || noAr || swim || rollT > 0 || activeCast) return false;
    const pedido = typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3 ? idxOverride : powIdx;
    if (pedido === 2 && falta() > 0) return false;
    if (typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3) powIdx = idxOverride;
    const e = EL[elIdx];
    const p = e.p[powIdx];
    mem = {};
    activeCast = { p, carga: 0, segurando: false, t: 0, saiu: false, cor: new THREE.Color(e.cor), elIdx, powIdx };
    renderUI();
    return true;
  }

  // Chamada EXATAMENTE DEPOIS de anim.mixer.update(dt) em js/13-hero-controls.js
  function applyPoseStep(dt, speed) {
    if (!walk || noAr || swim || rollT > 0) {
      activeCast = null;
      return;
    }
    time += dt;
    const upperOnly = speed > 0.35;
    if (hitT > 0) {
      hitT -= dt;
      pose(DANO[hitEl][0], time, dt, 2.4, upperOnly);
      return;
    }
    if (defT > 0) {
      pose(DEF[defEl], time, dt, 1.8, upperOnly);
      return;
    }
    if (!activeCast) return;

    const e = EL[activeCast.elIdx];
    activeCast.t += dt;
    if (activeCast.segurando) { // fica na pose de preparo enquanto o botão está apertado
      activeCast.t = Math.min(activeCast.t, 0.54);
      activeCast.carga = Math.min(1, activeCast.carga + dt / CARGA_MAX);
    }
    const t = activeCast.t;
    const [, tipo, prep, solta] = activeCast.p;

    // Tempos LITERAIS do elementaris_efeitos.html:
    // t < .55: prep (forca = .8)
    // t < 1.25: solta (forca = 2.2)
    // t >= 1.25 .. 1.8: postura e.g (forca = .6)
    const atual = t < 0.55 ? prep : t < 1.25 ? solta : e.g;
    pose(atual, time, dt, t < 0.55 ? 0.8 : t < 1.25 ? 2.2 : 0.6, upperOnly);
    avatar.updateMatrixWorld(true);

    // Origem calculada AGORA, com a posição e direção atuais (nunca fica para trás)
    const base = { o: avatar.position.clone(), yaw: face };
    const [m, d] = maos(base);
    if (t < 0.68) {
      const c = activeCast.carga;
      for (const h of [m, d]) spray(paraMundo(h, base), activeCast.cor, 2 + Math.round(c * 6), 0.5 + c * 0.6, 0.16 + c * 0.3, 0.25);
    } else if (!activeCast.saiu) {
      activeCast.saiu = true;
      if (globalThis.somPoder) globalThis.somPoder(activeCast.elIdx, activeCast.powIdx);
      const n = activeCast.powIdx, carga = activeCast.carga;
      const aqui = forcaIlha(activeCast.elIdx); // bônus ou perda de força da ilha
      if (n === 2) { recargaTotal = aqui.recarga; prontoEm = performance.now() + recargaTotal; }
      const o = tipo == 'bola' || tipo == 'raios' ? d : m.clone().lerp(d, 0.5);
      const frente = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), face);
      fx.push({ m: [0.8, 1.1, 1.4][n] * (1 + carga * 0.5) * aqui.f, k: (1 + carga * 0.8) * aqui.f, tipo, f: E[tipo], o, c: activeCast.cor, t: 0, base,
        vel: AREA.includes(tipo) || SEGUE.includes(tipo) ? 0 : Math.max(0, vel.dot(frente)), frente });
      // colisão real: só marca e causa dano o que o poder encostar
      lancar(fx[fx.length - 1], [6, 9, 13][n] * (1 + carga * 0.5) * aqui.f, activeCast.elIdx, n === 2);
      const w = paraMundo(o, base);
      glow.color.copy(activeCast.cor);
      glow.position.copy(w);
      glow.intensity = 15 + n * 15;
      choqueOnda(w, activeCast.cor, (0.5 + n * 0.3) * (1 + carga));
      for (let i = 0; i < 5 + n * 3; i++) {
        const dir = V(ef.rnd(2), ef.rnd(2), ef.rnd(2)).normalize().multiplyScalar(0.5 + n * 0.3);
        tubo([w.clone(), w.clone().add(dir)], 0.05 + n * 0.02, activeCast.cor, 0.7, 0.3);
      }
    }
    if (t > 1.8) activeCast = null;
  }

  function renderUI() {
    const el = EL[elIdx];
    const ctrl = document.getElementById('ctrl');
    if (ctrl) ctrl.style.setProperty('--elc', el.cor);
    document.querySelectorAll('[data-pow]').forEach(b => {
      const j = +b.getAttribute('data-pow');
      const p = el.p[j];
      if (!p) return;
      const lbl = b.querySelector('.pn');
      if (lbl) lbl.textContent = p[0];
      b.setAttribute('aria-pressed', j === powIdx ? 'true' : 'false');
    });
    document.querySelectorAll('[data-el]').forEach(b => {
      b.setAttribute('aria-pressed', +b.getAttribute('data-el') === elIdx ? 'true' : 'false');
    });
    const sel = document.getElementById('selEl');
    if (sel) sel.value = String(elIdx);
  }

  function setElement(i) {
    elIdx = ((i % EL.length) + EL.length) % EL.length;
    powIdx = 0;
    activeCast = null;
    try { localStorage.setItem('elementaris_el', String(elIdx)); } catch (e) {}
    renderUI();
  }

  function setPower(j, autoCast) {
    if (j < 0 || j >= 3) return;
    if (j === 2 && falta() > 0) return;
    if (noAr || swim || rollT > 0) return;
    powIdx = j;
    renderUI();
    if (autoCast && walk && startCast(j) && j === 1) activeCast.segurando = true;
  }

  globalThis.selectElement = setElement;
  globalThis.selectPower = setPower;
  globalThis.triggerPowerCast = startCast;
  globalThis.triggerPowerFX = startCast;
  globalThis.isPowerCasting = () => !!(activeCast || defT > 0 || hitT > 0);
  globalThis.applyPowerPose = applyPoseStep;
  globalThis.triggerDefensePose = (dur = 3) => { if (!walk || noAr || swim || rollT > 0 || defT > 0) return; activeCast = null; mem = {}; defEl = elIdx; defT = dur; if (globalThis.somDefesa) globalThis.somDefesa(elIdx); };
  // Chame quando um ataque inimigo atingir a barreira (ainda não há inimigo no jogo)
  globalThis.triggerBlock = () => { if (defT > 0) ef.bloquear(defEl, avatar.position, face); };
  document.querySelectorAll('[data-def]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); globalThis.triggerDefensePose(); }));
  globalThis.triggerHitPose = (el = elIdx, dur = 0.9) => { if (!walk || noAr || swim) return; activeCast = null; mem = {}; hitEl = el; hitT = dur; };
  globalThis.getElementState = () => ({ elIdx, powIdx, el: EL[elIdx] });
  globalThis.verifyAllPoses = () => {
    const rows = [], seen = new Set(); let dup = 0;
    EL.forEach(e => e.p.forEach(([nm, tipo, prep, solta]) => {
      const sig = JSON.stringify([prep, solta]);
      if (seen.has(sig)) dup++;
      seen.add(sig);
      rows.push({ elemento: e.n, poder: nm, efeito: tipo, prep, solta });
    }));
    return { total: rows.length, unique: seen.size, duplicates: dup, rows };
  };

  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'Digit1') setPower(0, true);
    else if (e.code === 'Digit2') setPower(1, true);
    else if (e.code === 'Digit3') setPower(2, true);
    else if (e.code === 'Digit4') globalThis.triggerDefensePose();
  });
  addEventListener('keyup', e => { if (e.code === 'Digit2') soltar(); });
  addEventListener('blur', soltar);
  const botaoMedio = document.querySelector('[data-pow="1"]');
  if (botaoMedio) {
    let dedo = null;
    botaoMedio.addEventListener('pointerdown', e => { dedo = e.pointerId; botaoMedio.setPointerCapture(dedo); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      botaoMedio.addEventListener(ev, e => { if (e.pointerId === dedo) { dedo = null; soltar(); } });
    botaoMedio.addEventListener('contextmenu', e => e.preventDefault());
  }

  // Botão do poder forte: mostra a contagem enquanto recarrega
  const botaoForte = document.querySelector('[data-pow="2"]');
  let mostrado = -1;
  function recargaUI() {
    const ms = falta(), s = Math.ceil(ms / 1000);
    botaoForte.style.setProperty('--rec', (ms / recargaTotal * 360) + 'deg');
    const nome = s ? s + 's' : EL[elIdx].p[2][0], lbl = botaoForte.querySelector('.pn');
    if (lbl.textContent !== nome) lbl.textContent = nome;
    if (s !== mostrado) {
      mostrado = s;
      botaoForte.classList.toggle('recarregando', s > 0);
      botaoForte.setAttribute('aria-disabled', s > 0);
    }
  }

  renderUI();

  // Loop de atualização dos efeitos literais de elementaris_efeitos.html
  return t => {
    const dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0;
    lastT = t;
    recargaUI();
    if (!dt) return;
    vel.copy(avatar.position).sub(antesPos).divideScalar(dt); vel.y = 0;
    if (vel.length() > 40) vel.set(0, 0, 0); // teleporte
    antesPos.copy(avatar.position);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      if (SEGUE.includes(f.tipo)) {
        f.base = { o: avatar.position.clone(), yaw: face };
        const [m, d] = maos(f.base);
        f.o = f.tipo == 'raios' ? d : m.lerp(d, 0.5);
      } else if (f.vel) f.base.o.addScaledVector(f.frente, f.vel * dt);
      f.base.k = f.k;
      f.base.c = f.tipo === 'onda' ? V() : f.o; // a onda cresce a partir do chão; os outros, das mãos
      ef.base = f.base;
      ef.M = f.m * (0.25 + 0.75 * ef.some(f.t, DUR[f.tipo]));
      ef.corte = f.corte || 0;
      const fim = f.f(f.o, f.c, f.t);
      ef.corte = 0;
      ef.M = 1;
      ef.base = null;
      if (fim) fx.splice(i, 1);
    }
    const ativo = defT > 0 && walk;
    if (ativo) defT -= dt;
    ef.defesa(defEl, ativo, avatar.position, face, t / 1000, dt);
    ef.particulas(dt);
    glow.intensity *= 0.93;
    tempo.value += dt;
    atualizarMalhas(dt);
    ef.tremor *= 0.9;
  };
});

// ========== 18-main.js ==========
// ===== Padrões elementais, otimização e bootstrap =====
// Arquivo: js/18-main.js

// ===== PADRÃO ELEMENTAL: água, cristal e chama compartilhados =====
const padrao=mod('padrão elemental',()=>{
const VS='varying vec3 vW;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 w=modelMatrix*p;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const agua=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{wt,uHz:HZ},vertexShader:VS,fragmentShader:`uniform float wt;uniform vec3 uHz;varying vec3 vW;
void main(){vec2 p=vW.xz;float a=sin(p.x*.9+wt*1.7+sin(p.y*.6+wt)),b=sin(p.y*1.3-wt*2.1+sin(p.x*.8)),c=sin((p.x+p.y)*2.7+wt*3.);
vec3 n=normalize(vec3(a*.12+c*.05,1.,b*.12+c*.05)),v=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(n,v)),3.);
vec3 col=mix(vec3(.02,.2,.28),vec3(.1,.48,.55),.5+.25*a*b);col=mix(col,uHz,clamp(.12+f,0.,.85));
col+=pow(max(dot(reflect(-v,n),normalize(vec3(.4,.8,.3))),0.),60.)*.7+smoothstep(.85,1.,a*c)*.18;gl_FragColor=vec4(col,.72+f*.25);}`});
const cristal=sh=>{sh.vertexShader='varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
sh.fragmentShader='varying vec3 vP;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);vec3 q=vP*4./max(1.,length(vP));
float veio=sin(q.x*3.+sin(q.y*2.))*sin(q.y*4.+q.z*3.);
gl_FragColor.rgb=gl_FragColor.rgb*(.82+.18*veio)+(diffuse*.6+.25)*fr+pow(max(veio,0.),14.)*.35;gl_FragColor.a=mix(gl_FragColor.a,1.,fr);`)};
const novos=new Map();let lastP=-1;
return ()=>{if(scene.children.length===lastP)return;lastP=scene.children.length;scene.traverse(o=>{const m=o.material;if(!o.isMesh||!m||m.isShaderMaterial||!m.color)return;
if(m.isMeshLambertMaterial&&m.color.getHex()==0x2f87ad){o.material=agua;return}
const gema=o.geometry.type=='OctahedronGeometry',vidro=m.isMeshPhongMaterial&&m.flatShading&&m.transparent;
if(!(gema||vidro)||m.userData.cr)return;
let n=vidro?m:novos.get(m);
if(!n){n=new THREE.MeshPhongMaterial({color:m.color,emissive:m.emissive&&m.emissive.getHex()?m.emissive:m.color.clone().multiplyScalar(.25),specular:0xffffff,shininess:140,flatShading:true});novos.set(m,n)}
if(!n.userData.cr){n.userData.cr=1;n.onBeforeCompile=cristal;n.needsUpdate=true}o.material=n})}});
// ===== OTIMIZAÇÃO: alcance dos efeitos, resolução dinâmica e qualidade inicial =====
if(typeof navigator!=='undefined'&&(isMob||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=2)){q=0;$('q').value='0'}
const otim=mod('otimização',()=>{let n=0,t0=0;const minEsc=isMob?.85:.9;return t=>{globalThis.alcance=walk?[360,850,1500][q]:2500;n++;
if(t-t0>2000){const fps=n*1000/(t-t0);if(t0){if(fps<26&&escala>minEsc){escala=Math.max(minEsc,escala-.1);size()}else if(fps>52&&escala<1){escala=Math.min(1,escala+.1);size()}}t0=t;n=0}}});
size();full();requestAnimationFrame(frame);
