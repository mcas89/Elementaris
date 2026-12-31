// ===== Vento, redemoinhos e vórtices =====
// Arquivo: js/08-wind.js
"use strict";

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
