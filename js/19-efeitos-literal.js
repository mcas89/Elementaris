// ===== GERADO a partir de elementaris_efeitos.html (versão com texturas e barreiras) =====
// Efeitos em coordenadas do mundo: cada disparo/defesa define sua origem e direção (setBase).
"use strict";

function __createEfeitosModule(opts){
const T=opts.T,S=opts.scene,glow=opts.glow;
const palco=new T.Group();S.add(palco);
const dot=document.createElement('canvas');dot.width=dot.height=64;const g=dot.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#fffa');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);const tex=new T.CanvasTexture(dot);
const parts=[];let M=1,tremor=0,corte=0,espelho=false;
/* atlas 4x2: 0 brilho, 1 chama, 2 gota, 3 rajada, 4 faísca, 5 fumaça, 6 folha, 7 espuma */
const at=document.createElement('canvas');at.width=512;at.height=256;const ax=at.getContext('2d');
const hs=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5;return s-Math.floor(s)};
const rd=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(hs(i,j)*(1-u)+hs(i+1,j)*u)*(1-v)+(hs(i,j+1)*(1-u)+hs(i+1,j+1)*u)*v};
const fb=(x,y)=>rd(x,y)*.55+rd(x*2.1,y*2.1)*.3+rd(x*4.3,y*4.3)*.15;
const lim=x=>Math.max(0,Math.min(1,x));
const FORMA=[
 (x,y,d)=>lim(1-d)**2,
 (x,y,d)=>lim((1-d-Math.max(0,-y)*.25)*2.6*(fb(x*3+5,y*2+9)-.22)),
 (x,y,d)=>{const q=Math.hypot(x*1.25,y);return lim((.75-q)*6)*(.35+.65*lim((q-.35)*3))+lim((.18-Math.hypot(x+.18,y+.25))*8)},
 (x,y)=>lim(1-Math.abs(x))**1.5*lim(1-Math.abs(y-x*x*.35+.1)*7),
 (x,y,d)=>lim(1-d*3)+lim(1-Math.abs(x*y)*40)*lim(1-d),
 (x,y,d)=>lim((1-d)*1.6*(fb(x*2.5+20,y*2.5)-.2)),
 (x,y)=>lim((1-Math.hypot(x*1.1,y*2.4))*5)*(Math.abs(y)<.03?.4:1),
 (x,y,d)=>lim((1-d)*3)*lim((fb(x*6,y*6)-.45)*5)];
if(ax.createImageData)FORMA.forEach((f,n)=>{const im=ax.createImageData(128,128);for(let j=0;j<128;j++)for(let i=0;i<128;i++){const x=i/63.5-1,y=j/63.5-1,k=(j*128+i)*4,d=Math.hypot(x,y);
 im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=255*lim(f(x,y,d))*lim((1-d)*6)}ax.putImageData(im,n%4*128,(n>>2)*128)});
const atlas=new T.CanvasTexture(at);atlas.flipY=false;const uE={value:400};
function sistema(max,mistura){const g=new T.BufferGeometry(),attr=n=>new T.BufferAttribute(new Float32Array(max*n),n).setUsage(T.DynamicDrawUsage);
 for(const[k,n]of[['position',3],['cor',4],['dado',3]])g.setAttribute(k,attr(n));
 const m=new T.Points(g,new T.ShaderMaterial({uniforms:{mapa:{value:atlas},e:uE},transparent:true,depthWrite:false,blending:mistura,
 vertexShader:`attribute vec4 cor;attribute vec3 dado;uniform float e;varying vec4 c;varying vec2 d;void main(){c=cor;d=dado.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=dado.x*e*projectionMatrix[1][1]/max(.1,-m.z);}`,
 fragmentShader:`uniform sampler2D mapa;varying vec4 c;varying vec2 d;void main(){vec2 p=gl_PointCoord-.5;float s=sin(d.y),k=cos(d.y);p=mat2(k,s,-s,k)*p+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)discard;
 vec2 uv=(p+vec2(mod(d.x,4.),floor(d.x/4.)))*vec2(.25,.5);gl_FragColor=vec4(c.rgb,c.a*texture2D(mapa,uv).a);
 #include <colorspace_fragment>
 }`}));m.frustumCulled=false;S.add(m);return{g,max,lista:[]}}
const LUZ=sistema(6000,T.AdditiveBlending),FUMO=sistema(700,T.NormalBlending),hsl={};
function novo(sis,p,cor,s,life,v,grav,tex,giro){if(sis.lista.length<sis.max)sis.lista.push({p:p.clone(),v:new T.Vector3(...v),c:cor,s,life,max:life,grav,tex,r:Math.random()*6.283,giro})}
function P(p,c,s=.25,life=.5,v=[0,0,0],grav=0){if(corte&&p.z>corte)return;
 if(espelho){p=V(-p.x,p.y,3.5-p.z);v=[-v[0],v[1],-v[2]]}
 if(X){p=aoMundo(p);v=girarV(v)}
 s*=M;const cor=new T.Color(c);cor.getHSL(hsl);const m=hsl.h,el=hsl.s<.5||hsl.l>.93?-1:m<.13?0:m>.38&&m<.5?2:m>.53&&m<.64?1:m>.68&&m<.84?3:-1;
 novo(LUZ,p,cor,s*[1.35,1.15,1.5,1.25][el]||s,life,v,grav,[1,2,3,4][el]??0,el==0?rnd(3):el<0?0:rnd(9));
 if(el<0)return;if(Math.random()<.45)novo(LUZ,p,cor,s*.9,life*.6,v,grav,0,0);
 if(Math.random()>.35)return;const q=()=>[v[0]*.5+rnd(1.6),v[1]*.5+rnd(1.6),v[2]*.5+rnd(1.6)];
 if(el==0){novo(LUZ,p,new T.Color('#ffc14d'),.07,life+.7,q(),-1.2,0,0);if(Math.random()<.2)novo(FUMO,p,new T.Color('#231c1c'),s*1.6,1.1,[rnd(.4),.9,rnd(.4)],0,5,rnd(1))}
 if(el==1){novo(LUZ,p,new T.Color('#cfeeff'),.09,life+.3,q(),7,2,0);if(Math.random()<.3)novo(LUZ,p,cor,s,life,q(),2,7,rnd(2))}
 if(el==2)novo(LUZ,p,new T.Color(Math.random()<.5?'#8fd68a':'#eafff5'),.11,life+.5,q(),.6,6,rnd(14));
 if(el==3)novo(LUZ,p,new T.Color('#f3e6ff'),.18,.18,q(),0,4,rnd(20))}
function particulas(dt){uE.value=opts.altura()/2;
 for(const sis of[LUZ,FUMO]){const L=sis.lista,{position,cor,dado}=sis.g.attributes;let n=0;
  for(const o of L){o.life-=dt;if(o.life<=0)continue;o.v.y-=o.grav*dt;o.p.addScaledVector(o.v,dt);o.r+=o.giro*dt;const k=o.life/o.max,fumo=sis==FUMO;
   position.setXYZ(n,o.p.x,o.p.y,o.p.z);cor.setXYZW(n,o.c.r,o.c.g,o.c.b,fumo?k*.55:Math.min(1,k*1.8));dado.setXYZ(n,o.s*(fumo?2-k:.35+.65*k),o.tex,o.r);L[n++]=o}
  L.length=n;sis.g.setDrawRange(0,n);position.needsUpdate=cor.needsUpdate=dado.needsUpdate=true}}
let X=null;const EY=new T.Vector3(0,1,0),ALC=10;
const aoMundo=p=>{const q=p.clone();if(X.k!==undefined&&X.k!==1)q.sub(X.c).multiplyScalar(X.k).add(X.c);return q.applyAxisAngle(EY,X.yaw).add(X.o)}; // k: poder carregado
const girarV=v=>new T.Vector3(...v).multiplyScalar(X.k||1).applyAxisAngle(EY,X.yaw).toArray();
/* distância percorrida (perde velocidade no fim) e força restante */
const anda=(t,d)=>ALC*(1-Math.pow(1-Math.min(1,t/d),1.7));
const some=(t,d)=>Math.max(.05,Math.min(1,(1-t/d)/.35));
const rnd=a=>(Math.random()-.5)*a,V=(x,y,z)=>new T.Vector3(x,y,z);
const spray=(p,c,n,f,s,life,g=0)=>{for(let i=0;i<n;i++)P(p,c,s,life,[rnd(f),rnd(f),rnd(f)],g)};
const fx=[],malhas=[],tempo={value:0};
const VS=`varying vec3 n,v,q;void main(){q=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}`;
/* modo 0: aura (brilha na borda, com faixas subindo); modo 1: luz volumétrica (densa no centro) */
const FS=`uniform vec3 cor;uniform float op,t,modo;varying vec3 n,v,q;void main(){float d=abs(dot(normalize(n),normalize(v)));
float f=pow(1.-d,2.2);float s=pow(.5+.5*sin(q.y*16.-t*7.+sin(q.x*9.+t*3.)*2.+sin(q.z*11.-t*2.)*2.),6.);
float a=modo<.5?f*1.3+s*.45+.04:pow(d,2.5);gl_FragColor=vec4(cor*(1.+f),a*op);}`;
const aura=(c,modo=0,op=1)=>new T.ShaderMaterial({uniforms:{cor:{value:new T.Color(c)},op:{value:op},t:tempo,modo:{value:modo}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:modo?T.FrontSide:T.DoubleSide});
function solta(m,vida,cresce,op){S.add(m);malhas.push({m,vida,max:vida,cresce,op})}
function tubo(pts,r,c,op,vida){const cam=new T.CurvePath();for(let i=1;i<pts.length;i++)cam.add(new T.LineCurve3(pts[i-1],pts[i]));
 solta(new T.Mesh(new T.TubeGeometry(cam,pts.length*3,r,6),aura(c,1,op)),vida,0,op)}
const anelG=new T.RingGeometry(.82,1,64),cascaG=new T.SphereGeometry(1,32,20);
function choqueOnda(p,c,tam){const base=X?X.o.y:p.y-1;if(X)p=aoMundo(p);const a=aura(c,0,.9);const anel=new T.Mesh(anelG,a);anel.rotation.x=-Math.PI/2;anel.position.set(p.x,base+.04,p.z);anel.scale.setScalar(.1);solta(anel,.6,tam*1.6,.9);
 const casca=new T.Mesh(cascaG,aura(c,0,.6));casca.position.copy(p);casca.scale.setScalar(.1);solta(casca,.4,tam,.6)}
function atualizarMalhas(dt){for(let i=malhas.length-1;i>=0;i--){const o=malhas[i],u=o.m.material.uniforms;o.vida-=dt;const k=Math.max(0,o.vida/o.max);u.op.value=o.op*k;
 if(o.cresce)o.m.scale.setScalar(.1+o.cresce*(1-k*k));
 if(o.vida<=0){S.remove(o.m);u&&o.m.material.dispose();if(o.m.geometry!==anelG&&o.m.geometry!==cascaG)o.m.geometry.dispose();malhas.splice(i,1)}}}
function raio(a,b,c,w=.13){if(malhas.length>90||corte&&a.z>corte&&b.z>corte)return;
 const pts=[a.clone()];for(let i=1;i<=9;i++){const p=a.clone().lerp(b,i/9);if(i<9)p.add(V(rnd(.34),rnd(.34),rnd(.34)));if(corte&&p.z>corte)break;pts.push(p)}
 if(pts.length<2)return;if(espelho)pts.forEach(p=>p.set(-p.x,p.y,3.5-p.z));
 if(X)pts.forEach((p,i)=>pts[i]=aoMundo(p));
 tubo(pts,w*.9*M,c,.55,.12);tubo(pts,w*.16*M,'#ffffff',1,.1)}
/* tipos de efeito: o = ponto de saída (mãos), t = segundos */
const E={
 bolhas:(o,c,t)=>t>2,bolasfogo:(o,c,t)=>t>2, // desenhados em 20-reacoes.js (projéteis)
 bola:(o,c,t)=>{const p=o.clone().add(V(0,0,anda(t,1.3)));spray(p,c,8,.6,.45,.3);return t>1.3},
 rajada:(o,c,t)=>{if(t<1)for(let i=0;i<9;i++)P(o,c,.25,.75,[rnd(2.2),rnd(2.2),13+rnd(4)]);return t>1.3},
 chuva:(o,c,t)=>{for(let i=0;i<5;i++)P(V(rnd(2),3.2,3.5+rnd(1.2)),c,.28,.6,[0,-5,0]);return t>1.3},
 anel:(o,c,t)=>{for(let i=0;i<36;i++){const a=i/36*6.283;P(V(Math.cos(a)*t*3.5,.2,Math.sin(a)*t*3.5),c,.35,.25,[0,.8,0])}return t>1.05},
 escudo:(o,c,t)=>{for(let i=0;i<10;i++){const a=t*7+i*.628,y=(i/10+t)%1*1.9;P(V(Math.cos(a)*.75,y,Math.sin(a)*.75),c,.22,.35)}return t>1.8},
 torre:(o,c,t)=>{const z=1.5+anda(t,3)*.85;for(let i=0;i<34;i++){const y=Math.random()*4.5,a=t*26+y*3+(i%3)*2.1,r=.2+y*.33+rnd(.15),s=Math.sin(a),k=Math.cos(a);
  P(V(k*r,y,z+s*r),i%5?c:'#ffffff',.25+y*.07,.14,[-s*6,1.5,k*6])}
  for(let i=0;i<3;i++){const a=t*15+i*2.1;P(V(Math.cos(a)*1.1,.1+Math.random(),z+Math.sin(a)*1.1),'#a8957a',.16,.5,[-Math.sin(a)*5,2,Math.cos(a)*5],3)}tremor=.07;return t>3},
 canhao:(o,c,t)=>{const z=.4+anda(t,1.3);for(let i=0;i<30;i++){const a=i/30*6.283+t*18,r=.2+t*.7;P(V(Math.cos(a)*r,1.15+Math.sin(a)*r,z),c,.25,.2)}spray(V(0,1.15,z),'#ffffff',8,.5,.5,.2);return t>1.3},
 raios:(o,c,t)=>{raio(o,V(rnd(1.2),.9+rnd(1),9+rnd(1.5)),c);return t>.7},
 meteoros:(o,c,t)=>{for(let i=0;i<5;i++){const u=(t-i*.18)/.55,x=Math.sin(i*2.4);if(u<0)continue;
  if(u<1){const p=V(x*1.6,4.2,1.2).lerp(V(x*.6,.2,3.5),u*u);P(p,'#fff1b0',.4,.1);spray(p,c,6,.5,.55,.35)}
  else if(u<1.07){spray(V(x*.6,.2,3.5),c,22,4,.45,.5,6);tremor=.12}}return t>1.4},
 onda:(o,c,t)=>{const z=.5+anda(t,1.8);for(let x=-1.2;x<=1.2;x+=.16){const y=.65*Math.cos(x);P(V(x,y*Math.random(),z),c,.34,.22);P(V(x,y,z+.15),'#e8f7ff',.18,.25,[0,.5,1],4)}return t>1.8},
 tsunami:(o,c,t)=>{const alt=Math.min(1,t*2)*2.3*some(t,2.4),z=.4+anda(t,2.4);for(let i=0;i<85;i++){const x=rnd(4.8),u=Math.random(),hx=alt*Math.cos(x*.55)*(1+.14*Math.sin(x*3.5+t*11)),frente=z-x*x*.13+(1-Math.cos(u*2.6))*.4;
   P(V(x,Math.max(.05,hx*Math.sin(u*1.9)),frente),u>.85?'#bfe8ff':u>.4?c:'#0d5fd0',.48,.16)}
  for(let i=0;i<8;i++){const x=rnd(4);P(V(x,alt*Math.cos(x*.55)*.85,z-x*x*.13+.8),'#ffffff',.14,.6,[rnd(1),1.5+Math.random(),2+Math.random()*2],7)}tremor=.05;return t>2.4},
 esfera:(o,c,t)=>{const p=o.clone().add(V(0,0,anda(t,1.7)));P(p,'#ffffff',.5,.08);spray(p,c,5,.35,.6,.18);
  for(let i=0;i<2;i++)raio(p,p.clone().add(V(rnd(1.4),rnd(1.4),rnd(1.4))),c);return t>1.7},
 ceu:(o,c,t)=>{for(let n=0;n<2;n++)P(V(rnd(3.5),4.6+rnd(.4),3.5+rnd(2.5)),'#3b2a66',1.2,.4);
  if(t>.2&&Math.random()<.75){const p=V(rnd(2.4),0,3.5+rnd(2));if(Math.random()<.4)p.set(0,.9,3.5);const topo=V(p.x+rnd(1.5),4.6,p.z+rnd(1));
   raio(topo,p,'#ffffff',.12);raio(topo,p,c,.34);const meio=topo.clone().lerp(p,.5);raio(meio,meio.clone().add(V(rnd(2.5),-1.2,rnd(2))),c,.16);
   spray(p,c,12,5,.28,.4,8);glow.color.set(c);glow.position.copy(aoMundo(V(p.x,1.5,p.z)));glow.intensity=60;tremor=.22;}
  return t>1.8}
};
/* pose: braço esquerdo [braço,antebraço], direito [braço,antebraço], [inclina, gira, altura]
   direções: x = para fora do corpo, y = cima, z = frente */
const B=(a,b,c)=>({L:a,R:b,c});const both=(u,f,c)=>B([u,f],[u,f],c);
const EL=[
{n:'Fogo',cor:'#ff6a1f',g:B([[.4,-.7,.4],[-.1,.5,.8]],[[.4,-.8,.1],[-.1,.4,.9]],[.08,-.25,-.02]),p:[
 ['Bola de fogo','bola',B([[.3,-.2,.9],[-.2,.1,1]],[[.6,-.2,-.8],[0,.4,.6]],[-.05,-.8,0]),B([[.6,-.6,-.3],[0,.3,.6]],[[-.1,0,1],[-.1,0,1]],[.25,.5,-.05])],
 ['Rajada de fogo','bolasfogo',both([.5,-.5,-.6],[0,.2,.8],[-.15,0,-.08]),both([.1,-.2,1],[-.15,0,1],[.25,0,-.08])],
 ['Meteoros','meteoros',both([.4,1,0],[-.2,1,0],[-.25,0,.04]),both([.2,-.3,1],[0,-.5,1],[.4,0,-.1])]]},
{n:'Água',cor:'#2f9bff',g:B([[.7,-.5,.3],[.2,0,1]],[[.5,-.7,.2],[-.6,.1,.7]],[0,.3,-.04]),p:[
 ['Bolhas de água','bolhas',B([[.9,0,-.4],[.3,.4,-.2]],[[-.5,-.2,.8],[-.9,.2,.3]],[0,.9,-.05]),both([0,-.1,1],[-.1,0,1],[.15,0,-.05])],
 ['Onda','onda',both([.8,-.6,-.4],[.6,-.6,0],[.3,0,-.12]),both([.3,0,1],[0,.4,1],[.1,0,-.03])],
 ['Maremoto','tsunami',both([.4,-1,.1],[0,-.8,.6],[.5,0,-.14]),both([.3,.6,.7],[0,.9,.5],[-.2,0,.02])]]},
{n:'Ar',cor:'#b8ffe4',g:B([[1,-.6,0],[.9,-.2,.4]],[[1,-.6,0],[.9,-.2,.4]],[-.05,0,.02]),p:[
 ['Lâmina de vento','bola',B([[.8,-.4,0],[.7,0,.3]],[[.9,.5,-.5],[.5,.8,-.3]],[-.1,-1,0]),B([[.8,-.5,-.3],[.6,-.4,0]],[[-.6,-.3,.8],[-.9,-.4,.4]],[.25,.8,-.04])],
 ['Canhão de ar','canhao',both([.6,-.5,-.5],[-.3,0,.8],[-.2,0,-.1]),both([.15,-.05,1],[-.15,0,1],[.3,0,-.08])],
 ['Tornado','torre',both([.9,-.5,.2],[-.5,.2,.9],[.2,-1.2,-.08]),both([.6,.7,.3],[-.2,1,.3],[-.1,1.2,.18])]]},
{n:'Raio',cor:'#d9a6ff',g:B([[.5,-.8,.2],[-.3,.1,1]],[[.8,-.4,0],[0,1,.3]],[.05,-.4,-.03]),p:[
 ['Descarga','raios',B([[.5,-.5,.3],[-.8,.1,.6]],[[.7,0,-.7],[-.1,.8,.2]],[0,-.9,0]),B([[.7,-.7,-.2],[.2,-.5,.3]],[[-.15,.05,1],[-.1,0,1]],[.12,.4,-.04])],
 ['Esfera elétrica','esfera',both([.3,-.4,.8],[-.9,.2,.4],[-.15,0,-.08]),both([.1,-.1,1],[-.2,0,1],[.3,0,-.1])],
 ['Tempestade','ceu',B([[.5,-.8,0],[.2,-.6,.5]],[[.15,1,0],[0,1,0]],[-.25,0,.08]),B([[.6,-.6,0],[.2,-.4,.5]],[[0,-.2,1],[0,-.6,.8]],[.35,0,-.12])]]}];

const Q=()=>new T.Quaternion();
function girar(b,d,w){b.parent.updateWorldMatrix(true,false);const pq=b.parent.getWorldQuaternion(Q());b.quaternion.premultiply(pq.clone().invert().multiply(Q().slerp(d,w)).multiply(pq))}
function mirar(b,filho,dir){b.updateWorldMatrix(true,true);const atual=filho.getWorldPosition(V()).sub(b.getWorldPosition(V())).normalize();girar(b,Q().setFromUnitVectors(atual,dir.normalize()),1)}
const mix=(a,b,w)=>a.map((x,i)=>x+(b[i]-x)*w);
const W=n=>n.getWorldPosition(V());
/* mola: cada parte persegue o alvo no seu ritmo, com leve passada do ponto */

function mola(mem,id,alvo,k,am,dt){const s=mem[id]||(mem[id]={x:[...alvo],v:alvo.map(()=>0)});const w=2*am*Math.sqrt(k);
 for(let n=0;n<3;n++){const d=dt/3;alvo.forEach((a,i)=>{s.v[i]+=((a-s.x[i])*k-s.v[i]*w)*d;s.x[i]+=s.v[i]*d})}return s.x}
/* plano: [dano, segundos até acertar] na ordem dos botões */
const PLANO=[[[10,.58],[20,.5],[35,.55]],[[10,.5],[20,.75],[35,.85]],[[10,.58],[20,.55],[35,.8]],[[10,.1],[20,.85],[35,.3]]];
const DANO=[[both([.5,-.2,.8],[-.8,.8,.3],[-.35,.4,-.1]),.3],[both([1,.2,-.4],[.7,.6,0],[-.5,-.2,-.14]),.7],
 [B([[.8,.6,-.2],[.5,.8,0]],[[1,0,-.5],[.7,.5,-.2]],[-.25,1.3,.25]),.5],[both([.9,-.5,0],[.3,.3,.8],[-.2,0,-.08]),.15]];
const VENCE=[2,0,3,1],NOMES=['Muralha de fogo','Muralha de água','Barreira de vento','Campo elétrico'];
const DEF=[both([.4,-.4,.8],[-.5,.9,.3],[.15,0,-.12]),both([.9,.1,.4],[-.2,.9,.4],[0,0,-.06]),B([[.5,-.2,.9],[-.7,.3,.5]],[[.9,.3,0],[.2,1,.2]],[-.05,.6,-.05]),both([.6,-.6,.5],[-1,.5,.4],[.2,0,-.14])];
let impacto=0,sobe=0;
const PV=`uniform float t,agua;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=agua*sin(p.x*5.+t*6.+p.y*4.)*.09+(1.-agua)*sin(p.y*6.-t*9.+p.x*3.)*.07*uv.y;p.z-=p.x*p.x*.16;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const PF=`uniform float t,agua,brilho;varying vec2 u;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return r(p)*.55+r(p*2.1)*.3+r(p*4.3)*.15;}
void main(){float borda=smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);vec3 c;float a;
if(agua>.5){float n=fb(vec2(u.x*9.,u.y*3.+t*2.5));float topo=.86+.12*fb(vec2(u.x*8.+t*2.,t));
 float espuma=smoothstep(topo-.12,topo,u.y)+smoothstep(.16,0.,u.y)+smoothstep(.68,.85,n);
 c=mix(mix(vec3(.01,.18,.5),vec3(.1,.55,.9),n),vec3(.85,.95,1.),clamp(espuma,0.,1.));a=(.78+espuma*.2)*step(u.y,topo);}
else{float n=fb(vec2(u.x*7.,u.y*3.-t*3.5));float f=n*1.5-u.y+.25;a=smoothstep(.05,.4,f);
 c=mix(vec3(.8,.06,0.),vec3(1.,.5,.03),smoothstep(.2,.6,f));c=mix(c,vec3(1.,.95,.6),smoothstep(.7,1.,f));}
gl_FragColor=vec4(c+brilho,a*borda);}`;
const brilho={value:0},muros=[0,1,2,3].map(()=>{const g=new T.Group();g.position.set(0,0,2.75);g.visible=false;palco.add(g);return g});
function parede(d,agua,dz,larg){const g=new T.PlaneGeometry(larg,2.2,48,32);g.translate(0,1.1,0);
 const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:tempo,agua:{value:agua},brilho},vertexShader:PV,fragmentShader:PF,transparent:true,depthWrite:false,side:T.DoubleSide,blending:agua?T.NormalBlending:T.AdditiveBlending}));m.position.z=dz;muros[d].add(m)}
parede(0,0,0,2.6);parede(0,0,.14,2.2);parede(0,0,-.14,1.8);parede(1,1,0,2.6);parede(1,1,.16,2.3);
const vento=new T.Group();vento.position.y=1.1;muros[2].add(vento);
for(let i=0;i<14;i++){const m=new T.Mesh(new T.TorusGeometry(.18+i*.08,.018+(i%3)*.012,6,48,2.2+(i%4)*.7),aura(i%3?'#b8ffe4':'#ffffff',0,.8));m.position.z=(i%5)*.05;m.rotation.z=i*1.7;vento.add(m)}
for(const x of[-1.3,1.3]){const m=new T.Mesh(new T.CylinderGeometry(.09,.14,2.2,10),new T.MeshStandardMaterial({color:0x3b3350,emissive:0x8a4fd0,metalness:.6,roughness:.35}));m.position.set(x,1.1,0);muros[3].add(m);
 const e=new T.Mesh(new T.SphereGeometry(.17,16,12),new T.MeshBasicMaterial({color:0xeed8ff}));e.position.set(x,2.3,0);muros[3].add(e)}
function escudo(d,t){const c=new T.Color(EL[d].cor),c0=corte;corte=0;const alt=2.2*sobe;
 if(d==0)for(let i=0;i<3;i++)P(V(rnd(2.4),.1,2.75),i?c:'#ffd34d',.12,.7,[rnd(.4),2.5+Math.random(),rnd(.4)]);
 if(d==1)for(let i=0;i<6;i++)P(V(rnd(2.5),alt,2.75),'#dff4ff',.1,.4,[rnd(.6),1+Math.random(),rnd(.6)],6);
 if(d==2){vento.children.forEach((m,i)=>m.rotation.z+=.16+(i%4)*.07);for(let i=0;i<4;i++){const g=t*13+i*1.6,q=.5+i*.24;P(V(Math.cos(g)*q,1.1+Math.sin(g)*q,2.75),c,.12,.25)}}
 if(d==3){for(let i=0;i<3;i++){const y=(.25+Math.random()*.8)*alt;raio(V(-1.3,y,2.75),V(1.3,Math.random()*alt,2.75),c,.08)}raio(V(-1.3,2.3*sobe,2.75),V(1.3,2.3*sobe,2.75),c,.14)}
 corte=c0}
/* runas no chão, destroços que levitam e momentos de impacto */
const cv=document.createElement('canvas');cv.width=cv.height=512;const x2=cv.getContext('2d');
if(x2.arc){x2.strokeStyle=x2.fillStyle='#fff';x2.shadowColor='#fff';x2.shadowBlur=14;x2.translate(256,256);
 for(const[q,w]of[[240,6],[212,2],[140,4],[62,2]]){x2.lineWidth=w;x2.beginPath();x2.arc(0,0,q,0,6.283);x2.stroke()}
 x2.lineWidth=3;x2.beginPath();for(let i=0;i<=6;i++){const a=i*2.094+(i>2?1.047:0);x2[i==0||i==3?'moveTo':'lineTo'](Math.cos(a)*140,Math.sin(a)*140)}x2.stroke();
 x2.font='30px serif';x2.textAlign='center';for(let i=0;i<24;i++){x2.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹ'[i%8],0,-217);x2.rotate(6.283/24)}}
const runa=new T.Mesh(new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
runa.rotation.x=-Math.PI/2;runa.position.set(0,.02,3.2);runa.visible=false;palco.add(runa);
const pedraG=new T.OctahedronGeometry(.09),pedraM=new T.MeshStandardMaterial({roughness:.4,metalness:.3,flatShading:true});
const pedras=[...Array(22)].map(()=>{const m=new T.Mesh(pedraG,pedraM);m.visible=false;palco.add(m);return m});
const TOM=[[0x2a1510,0xff4a00],[0x8fd8ff,0x0b4f9a],[0x8c9a80,0x1d5a45],[0xc9a8ff,0x6a2fc0]];
let lento=0,antes=false,ultima=0;
function estouro(d,forte){const c=EL[d].cor,c0=corte;corte=0;for(let i=0;i<(forte?110:70);i++)P(V(rnd(2.4),.2+Math.random()*2,2.7),i%4?c:'#ffffff',.22+Math.random()*.25,.8,[rnd(4),Math.random()*4-1,-1-Math.random()*4],4);
 choqueOnda(V(0,.1,2.75),c,2.4);choqueOnda(V(0,1.2,2.7),'#ffffff',1.1);tremor=forte?.28:.16;corte=c0}
function cenario(d,t,ativo){if(ativo&&!antes){ultima=d;estouro(d,false);pedraM.color.set(TOM[d][0]);pedraM.emissive.set(TOM[d][1]);
   if(d==3){const c0=corte;corte=0;for(const x of[-1.3,1.3])raio(V(x,5,2.75),V(x,2.3,2.75),new T.Color(EL[3].cor),.3);corte=c0}}
 if(!ativo&&antes)estouro(ultima,false);antes=ativo;
 runa.visible=ativo;pedras.forEach(m=>m.visible=ativo);if(!ativo)return;
 runa.material.color.set(EL[d].cor);runa.rotation.z=t*.8;runa.scale.setScalar(sobe*(1+impacto*.5+Math.sin(t*6)*.03));
 pedras.forEach((m,i)=>{const a=i*.9+t*(d==2?5:1.6)*(i%2?1:-1),q=1+(i%4)*.22;m.position.set(Math.cos(a)*q,sobe*(.25+(i*.37)%1.7)+Math.sin(t*3+i)*.1,3.2+Math.sin(a)*q*.7);
  m.rotation.set(t*2+i,t*3,i);m.scale.setScalar((.5+(i%3)*.4)*sobe)});
 const c=EL[d].cor,c0=corte;corte=0;
 for(let i=0;i<2;i++)for(const s of[0,3.14]){const y=((t*(d==3?1.6:.9)+i*.5)%1),a=t*7+s+y*6;P(V(Math.cos(a)*.75,y*2.4*sobe,3.5+Math.sin(a)*.75),c,.28*(1-y*.5),.28)}
 if(d==0){for(const x of[-1.5,1.5])for(let i=0;i<3;i++){const y=Math.random();P(V(x+Math.cos(t*9+i*2)*.2*(1-y),y*3*sobe,2.75),y<.4?'#ffd34d':c,.5*(1-y)+.1,.25,[0,2,0])}if(Math.random()<.4)P(V(rnd(2.4),2.2,2.75),'#3a2a28',.6,.9,[0,1,0])}
 if(d==1)for(const x of[-1.4,1.4])for(let i=0;i<4;i++){const y=Math.random();P(V(x+rnd(.25),y*2.7*sobe,2.75),y>.8?'#ffffff':c,.35,.22,[0,1.5,0])}
 if(d==2)for(let i=0;i<4;i++){const a=Math.random()*6.283;P(V(Math.cos(a)*1.4,.05,2.9+Math.sin(a)*.6),'#b9a585',.22,.5,[-Math.sin(a)*3,1,Math.cos(a)*2])}
 if(d==3&&Math.random()<.5){const m=pedras[Math.random()*pedras.length|0];raio(m.position.clone(),V(Math.random()<.5?-1.3:1.3,2.3*sobe,2.75),new T.Color(c),.07)}
 glow.color.set(c);glow.position.copy(aoMundo(V(0,1.3,2.4)));glow.intensity=Math.max(glow.intensity,9+impacto*60+rnd(5));corte=c0}

/* erguer/baixar a barreira do elemento d, ancorada em origem + direção do personagem */
function defesa(d,ativo,pos,yaw,time,dt){impacto=Math.max(0,impacto-dt);sobe=ativo?Math.min(1,sobe+dt*4):0;brilho.value=impacto*1.5;
 const frente=V(0,0,1).applyAxisAngle(EY,yaw),o=pos.clone().addScaledVector(frente,3.5),base={o,yaw:yaw+Math.PI};
 palco.position.copy(o);palco.rotation.y=base.yaw;
 muros.forEach((g,i)=>{g.visible=ativo&&i==d;g.scale.set(1+impacto*.2,Math.max(.01,sobe),1)});
 if(ativo||antes){X=base;cenario(d,time,ativo);if(ativo)escudo(d,time);X=null}}
function bloquear(d,pos,yaw){const o=pos.clone().add(V(0,0,3.5).applyAxisAngle(EY,yaw));X={o,yaw:yaw+Math.PI};impacto=.5;estouro(d,true);X=null}
return {EL,DEF,DANO,E,Q,V,W,girar,mirar,mola,P,rnd,spray,tubo,choqueOnda,atualizarMalhas,particulas,tempo,fx,malhas,some,defesa,bloquear,
 set M(v){M=v},set base(v){X=v},set corte(v){corte=v},get tremor(){return tremor},set tremor(v){tremor=v}};
}
