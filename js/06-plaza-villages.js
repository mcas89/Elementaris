// ===== Praça do Poder e aldeias base =====
// Arquivo: js/06-plaza-villages.js
"use strict";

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
for(const s of[-1,1]){shape(g,cyl(.8,.8,1.6,10),0x6b4a2c,s*6.3,.8,-2.5);F.walls.push({x:s*6.3,z:-2.5,hw:.8,hd:.8,y0:F.y,y1:F.y+1.6,on:true});p(1.3,1.3,1.3,wood,s*6.4,.65,2.5,true);p(.9,.9,.9,col,s*6.4,1.75,2.5)}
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
