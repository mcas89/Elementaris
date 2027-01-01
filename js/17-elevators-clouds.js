// ===== Elevadores e nuvens =====
// Arquivo: js/17-elevators-clouds.js
"use strict";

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
