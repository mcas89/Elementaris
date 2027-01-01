// ===== Peças, casas, itens, interação =====
// Arquivo: js/04-builders.js
"use strict";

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
