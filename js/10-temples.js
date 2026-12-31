// ===== Templos =====
// Arquivo: js/10-temples.js
"use strict";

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
