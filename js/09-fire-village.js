// ===== Vila das Chamas, fonte e ranhuras =====
// Arquivo: js/09-fire-village.js
"use strict";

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
