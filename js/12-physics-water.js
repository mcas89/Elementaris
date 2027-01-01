// ===== Física: água e objetos =====
// Arquivo: js/12-physics-water.js
"use strict";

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
