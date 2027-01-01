// ===== Luzes, sombras e ciclo dia/noite =====
// Arquivo: js/07-lights-daynight.js
"use strict";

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
