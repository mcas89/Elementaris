// ===== Aldeia do Ar =====
// Arquivo: js/16-air-village.js
"use strict";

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
