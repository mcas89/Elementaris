// ===== Aurora, lua e energia fantasia =====
// Arquivo: js/14-fantasy.js
"use strict";

// ===== FANTASIA E REALISMO: horizonte, energia ocasional, aurora e lua =====
const magia=mod('magia',()=>{
const ELEM=[0xffe29a,0x45c8ff,0xc8fff0,0xff7a2a,0xb98cff],uni={uTm:{value:0},uN:{value:0},uHz:HZ,uCl:CL,uSun:SUN};
const sm2=(vs,fs,o)=>new THREE.ShaderMaterial(Object.assign({uniforms:uni,vertexShader:'uniform float uTm,uN;'+vs,fragmentShader:'uniform float uTm,uN;uniform vec3 uHz,uCl,uSun;'+fs},o));
const mesh=(g,m,par)=>{const o=new THREE.Mesh(g,m);(par||scene).add(o);return o};
// serras além das bordas do mapa: o mundo não acaba mais no vazio
{const M=180,S=[1000,1110,1420,1900,2450,3100,3700],P=[],I=[];
S.forEach((s,l)=>{for(let i=0;i<M;i++){const u=i/M*4,e=u|0,f=u%1*2-1,[a,b]=[[f,-1],[1,f],[-f,1],[-1,-f]][e],x=a*s,z=b*s,n=fbm(x*.9+531,z*.9-217),r=1-Math.abs(2*noise(x/190,z/190)-1);
const y=l==0?at(x,z)-.4:l==1?at(a*1000,b*1000)*.6+n*30:l==2?10+n*90:l==3?30+n*170+r*70:l==4?70+n*330+r*190:l==5?30+n*130:-30;P.push(x,y,z)}});
for(let l=0;l<S.length-1;l++)for(let i=0;i<M;i++){const a=l*M+i,b=l*M+(i+1)%M;I.push(a,a+M,b,b,a+M,b+M)}
let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g=g.toNonIndexed();g.computeVertexNormals();
mesh(g,sm2('varying vec3 vW,vNn;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vNn=normal;gl_Position=projectionMatrix*viewMatrix*w;}',
`varying vec3 vW,vNn;void main(){vec3 n=normalize(vNn);if(n.y<0.)n=-n;
vec3 c=mix(vec3(.2,.31,.15),vec3(.4,.37,.33),max(smoothstep(60.,170.,vW.y),smoothstep(.1,.3,1.-n.y)));
c=mix(c,vec3(.93,.95,.98),smoothstep(220.,290.,vW.y+sin(vW.x*.03)*22.+sin(vW.z*.047)*18.)*smoothstep(.45,.75,n.y));
c*=(.45+.65*max(dot(n,normalize(uSun)),0.))*uCl;
gl_FragColor=vec4(mix(c,uHz,clamp((length(vW.xz-cameraPosition.xz)-500.)/4200.,0.,.82)),1.);}`,{side:THREE.DoubleSide}))}
// partículas luminosas reutilizáveis
function motes(n,color,size,fn){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);g.setAttribute('position',new THREE.BufferAttribute(p,3));
const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),gr=c.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.25,'#ffffffaa');gr.addColorStop(1,'#fff0');c.fillStyle=gr;c.fillRect(0,0,64,64);
const o=new THREE.Points(g,new THREE.PointsMaterial({color,size,map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.frustumCulled=false;scene.add(o);
return{o,step(t){for(let i=0;i<n;i++){const v=fn(i,t);p[i*3]=v[0];p[i*3+1]=v[1];p[i*3+2]=v[2]}g.attributes.position.needsUpdate=true}}}
// linhas de poder: energia de cada elemento corre das aldeias até a praça
const fx=[];
R.slice(1).forEach((v,n)=>fx.push(motes(90,ELEM[n+1],7,(i,t)=>{const u=(i/260+t*.000045)%1,w=Math.sin(u*Math.PI),a=u*40+t*.002+i;return[v.x*(1-u)+Math.cos(a)*5*w,v.h+45+w*150+Math.sin(a)*5*w,v.z*(1-u)+Math.sin(a*.7)*5*w]})));
// vaga-lumes e pólen mágico ao redor do jogador
const fire2=motes(80,0xd8ff8a,.9,(i,t)=>{const w=70,x=((hash(i,1)*w-focus.x)%w+w*1.5)%w-w/2+focus.x+Math.sin(t*.0006+i)*2,z=((hash(i,2)*w-focus.z)%w+w*1.5)%w-w/2+focus.z+Math.cos(t*.0005+i*2)*2;return[x,at(x,z)+.6+hash(i,3)*5+Math.sin(t*.001+i)*.6,z]});
// aurora noturna
const aur=mesh(new THREE.CylinderGeometry(5200,5200,1700,96,1,true).translate(0,1500,0),sm2('varying vec2 vU;void main(){vU=uv;vec3 p=position;p.xz*=1.+.06*sin(uv.x*44.+uTm*.2);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
`varying vec2 vU;void main(){float a=vU.x*6.2832,b=pow(.5+.5*sin(a*9.+sin(a*4.+uTm*.15)*3.),3.),r=.65+.35*sin(a*130.+uTm);float al=b*r*smoothstep(0.,.12,vU.y)*pow(1.-vU.y,1.6);
gl_FragColor=vec4(mix(vec3(.15,1.,.6),vec3(.6,.3,1.),vU.y*1.5),al*uN*.75);}`,{side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));aur.frustumCulled=false;
// lua gigante com anel
const moon=new THREE.Group();scene.add(moon);const mm=new THREE.MeshBasicMaterial({color:0xe6e2ff,transparent:true,fog:false,depthWrite:false}),rm=mm.clone();rm.side=THREE.DoubleSide;
mesh(new THREE.SphereGeometry(330,32,20),mm,moon);mesh(new THREE.RingGeometry(440,620,64),rm,moon).rotation.set(-1.2,.3,0);
return t=>{uni.uTm.value=t/1000;uni.uN.value=night;aur.visible=night>.05;
// energia entre as pedras: 6 s a cada 45 s, uma elemento por vez
{const c=t%45000,k=Math.floor(t/45000)%4;fx.forEach((f,i)=>{f.o.visible=i==k&&c<6000;if(f.o.visible){f.o.material.opacity=Math.sin(c/6000*Math.PI);f.step(t)}})}

fire2.o.visible=walk;if(walk){fire2.o.material.opacity=.3+.7*night;fire2.step(t)}
moon.position.set(cam.position.x+2600,cam.position.y+1900,cam.position.z-6200);mm.opacity=rm.opacity=.22+.7*night;
}});
