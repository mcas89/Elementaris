// ===== Aldeia da Tempestade (raios, veios, tech) =====
// Arquivo: js/15-storm-village.js
"use strict";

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
