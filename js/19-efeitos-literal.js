// ===== CÓDIGO LITERAL EXTRAÍDO DE elementaris_efeitos.html =====
// Não edite manualmente — gerado por script direto de elementaris_efeitos.html
// Integração: recebe T = THREE 0.160.0, scene, fxGroup (local do personagem), glow
"use strict";

function __createEfeitosModule(opts) {
const T = opts.T;
const mainScene = opts.scene;
let S = opts.fxGroup || mainScene;
const glow = opts.glow;
const _origS = S;

const dot=document.createElement('canvas');dot.width=dot.height=64;const g=dot.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
gr.addColorStop(0,'#fff');gr.addColorStop(.35,'#fffa');gr.addColorStop(1,'#fff0');g.fillStyle=gr;g.fillRect(0,0,64,64);const tex=new T.CanvasTexture(dot);
const parts=[];let M=1,tremor=0,corte=0,espelho=false;
function P(p,c,s=.25,life=.5,v=[0,0,0],grav=0){if(parts.length>1700||corte&&p.z>corte)return;
 if(espelho){p=V(-p.x,p.y,3.5-p.z);v=[-v[0],v[1],-v[2]]}const m=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,blending:T.AdditiveBlending,depthWrite:false}));m.position.copy(p);s*=M;m.scale.setScalar(s);S.add(m);parts.push({m,v:new T.Vector3(...v),life,max:life,s,grav})}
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
function choqueOnda(p,c,tam){const a=aura(c,0,.9);const anel=new T.Mesh(anelG,a);anel.rotation.x=-Math.PI/2;anel.position.set(p.x,.04,p.z);anel.scale.setScalar(.1);solta(anel,.6,tam*1.6,.9);
 const casca=new T.Mesh(cascaG,aura(c,0,.6));casca.position.copy(p);casca.scale.setScalar(.1);solta(casca,.4,tam,.6)}
function atualizarMalhas(dt){for(let i=malhas.length-1;i>=0;i--){const o=malhas[i],u=o.m.material.uniforms;o.vida-=dt;const k=Math.max(0,o.vida/o.max);u.op.value=o.op*k;
 if(o.cresce)o.m.scale.setScalar(.1+o.cresce*(1-k*k));
 if(o.vida<=0){S.remove(o.m);u&&o.m.material.dispose();if(o.m.geometry!==anelG&&o.m.geometry!==cascaG)o.m.geometry.dispose();malhas.splice(i,1)}}}
function raio(a,b,c,w=.13){if(malhas.length>90||corte&&a.z>corte&&b.z>corte)return;
 const pts=[a.clone()];for(let i=1;i<=9;i++){const p=a.clone().lerp(b,i/9);if(i<9)p.add(V(rnd(.34),rnd(.34),rnd(.34)));if(corte&&p.z>corte)break;pts.push(p)}
 if(pts.length<2)return;if(espelho)pts.forEach(p=>p.set(-p.x,p.y,3.5-p.z));
 tubo(pts,w*.9*M,c,.55,.12);tubo(pts,w*.16*M,'#ffffff',1,.1)}
/* tipos de efeito: o = ponto de saída (mãos), t = segundos */
const E={
 bola:(o,c,t)=>{const p=o.clone().add(V(0,0,t*6));spray(p,c,6,.6,.45,.3);if(t>.58){spray(p,c,60,5,.4,.6,3);return 1}},
 rajada:(o,c,t)=>{for(let i=0;i<7;i++)P(o,c,.25,.6,[rnd(1.6),rnd(1.6),6+rnd(2)]);return t>.8},
 chuva:(o,c,t)=>{for(let i=0;i<5;i++)P(V(rnd(2),3.2,3.5+rnd(1.2)),c,.28,.6,[0,-5,0]);return t>1.3},
 anel:(o,c,t)=>{for(let i=0;i<36;i++){const a=i/36*6.283;P(V(Math.cos(a)*t*3.5,.2,Math.sin(a)*t*3.5),c,.35,.25,[0,.8,0])}return t>1.05},
 escudo:(o,c,t)=>{for(let i=0;i<10;i++){const a=t*7+i*.628,y=(i/10+t)%1*1.9;P(V(Math.cos(a)*.75,y,Math.sin(a)*.75),c,.22,.35)}return t>1.8},
 torre:(o,c,t)=>{const z=Math.min(3.5,1.5+t*2.5);for(let i=0;i<34;i++){const y=Math.random()*4.5,a=t*26+y*3+(i%3)*2.1,r=.2+y*.33+rnd(.15),s=Math.sin(a),k=Math.cos(a);
  P(V(k*r,y,z+s*r),i%5?c:'#ffffff',.25+y*.07,.14,[-s*6,1.5,k*6])}
  for(let i=0;i<3;i++){const a=t*15+i*2.1;P(V(Math.cos(a)*1.1,.1+Math.random(),z+Math.sin(a)*1.1),'#a8957a',.16,.5,[-Math.sin(a)*5,2,Math.cos(a)*5],3)}tremor=.07;return t>2},
 canhao:(o,c,t)=>{const z=.4+t*6;for(let i=0;i<30;i++){const a=i/30*6.283+t*18,r=.2+t*.7;P(V(Math.cos(a)*r,1.15+Math.sin(a)*r,z),c,.25,.2)}spray(V(0,1.15,z),'#ffffff',8,.5,.5,.2);if(t>.55){spray(V(0,1.15,3.5),c,60,8,.35,.4);return 1}},
 raios:(o,c,t)=>{raio(o,V(rnd(.6),.9+rnd(.6),3.5),c);return t>.5},
 meteoros:(o,c,t)=>{for(let i=0;i<5;i++){const u=(t-i*.18)/.55,x=Math.sin(i*2.4);if(u<0)continue;
  if(u<1){const p=V(x*1.6,4.2,1.2).lerp(V(x*.6,.2,3.5),u*u);P(p,'#fff1b0',.4,.1);spray(p,c,6,.5,.55,.35)}
  else if(u<1.07){spray(V(x*.6,.2,3.5),c,22,4,.45,.5,6);tremor=.12}}return t>1.4},
 onda:(o,c,t)=>{for(let x=-1.2;x<=1.2;x+=.16){const y=.65*Math.cos(x);P(V(x,y*Math.random(),.5+t*4),c,.34,.22);P(V(x,y,.65+t*4),'#e8f7ff',.18,.25,[0,.5,1],4)}return t>.95},
 tsunami:(o,c,t)=>{const alt=Math.min(1,t*2)*2.3,z=.4+t*3.2;for(let i=0;i<85;i++){const x=rnd(4.8),u=Math.random(),hx=alt*Math.cos(x*.55)*(1+.14*Math.sin(x*3.5+t*11)),frente=z-x*x*.13+(1-Math.cos(u*2.6))*.4;
   P(V(x,Math.max(.05,hx*Math.sin(u*1.9)),frente),u>.85?'#bfe8ff':u>.4?c:'#0d5fd0',.48,.16)}
  for(let i=0;i<8;i++){const x=rnd(4);P(V(x,alt*Math.cos(x*.55)*.85,z-x*x*.13+.8),'#ffffff',.14,.6,[rnd(1),1.5+Math.random(),2+Math.random()*2],7)}tremor=.05;return t>1.35},
 esfera:(o,c,t)=>{const p=o.clone().lerp(V(0,1.1,3.5),Math.min(1,t/.85));P(p,'#ffffff',.5,.08);spray(p,c,5,.35,.6,.18);
  for(let i=0;i<2;i++)raio(p,p.clone().add(V(rnd(1.4),rnd(1.4),rnd(1.4))),c);if(t>.85){spray(p,c,50,5,.35,.5);return 1}},
 ceu:(o,c,t)=>{for(let n=0;n<2;n++)P(V(rnd(3.5),4.6+rnd(.4),3.5+rnd(2.5)),'#3b2a66',1.2,.4);
  if(t>.2&&Math.random()<.75){const p=V(rnd(2.4),0,3.5+rnd(2));if(Math.random()<.4)p.set(0,.9,3.5);const topo=V(p.x+rnd(1.5),4.6,p.z+rnd(1));
   raio(topo,p,'#ffffff',.12);raio(topo,p,c,.34);const meio=topo.clone().lerp(p,.5);raio(meio,meio.clone().add(V(rnd(2.5),-1.2,rnd(2))),c,.16);
   spray(p,c,12,5,.28,.4,8);glow.color.set(c);glow.position.set(p.x,1.5,p.z);glow.intensity=60;tremor=.22;S.background.set(0x5a4a8a)}
  return t>1.8}
};
/* pose: braço esquerdo [braço,antebraço], direito [braço,antebraço], [inclina, gira, altura]
   direções: x = para fora do corpo, y = cima, z = frente */
const B=(a,b,c)=>({L:a,R:b,c});const both=(u,f,c)=>B([u,f],[u,f],c);
const EL=[
{n:'Fogo',cor:'#ff6a1f',g:B([[.4,-.7,.4],[-.1,.5,.8]],[[.4,-.8,.1],[-.1,.4,.9]],[.08,-.25,-.02]),p:[
 ['Bola de fogo','bola',B([[.3,-.2,.9],[-.2,.1,1]],[[.6,-.2,-.8],[0,.4,.6]],[-.05,-.8,0]),B([[.6,-.6,-.3],[0,.3,.6]],[[-.1,0,1],[-.1,0,1]],[.25,.5,-.05])],
 ['Lança-chamas','rajada',both([.5,-.5,-.6],[0,.2,.8],[-.15,0,-.08]),both([.1,-.2,1],[-.15,0,1],[.25,0,-.08])],
 ['Meteoros','meteoros',both([.4,1,0],[-.2,1,0],[-.25,0,.04]),both([.2,-.3,1],[0,-.5,1],[.4,0,-.1])]]},
{n:'Água',cor:'#2f9bff',g:B([[.7,-.5,.3],[.2,0,1]],[[.5,-.7,.2],[-.6,.1,.7]],[0,.3,-.04]),p:[
 ['Jato','rajada',B([[.9,0,-.4],[.3,.4,-.2]],[[-.5,-.2,.8],[-.9,.2,.3]],[0,.9,-.05]),both([0,-.1,1],[-.1,0,1],[.15,0,-.05])],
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

const PLANO=[[[10,.58],[20,.5],[35,.55]],[[10,.5],[20,.75],[35,.85]],[[10,.58],[20,.55],[35,.8]],[[10,.1],[20,.85],[35,.3]]];
const DANO=[[both([.5,-.2,.8],[-.8,.8,.3],[-.35,.4,-.1]),.3],[both([1,.2,-.4],[.7,.6,0],[-.5,-.2,-.14]),.7],
 [B([[.8,.6,-.2],[.5,.8,0]],[[1,0,-.5],[.7,.5,-.2]],[-.25,1.3,.25]),.5],[both([.9,-.5,0],[.3,.3,.8],[-.2,0,-.08]),.15]];

const VENCE=[2,0,3,1],NOMES=['Muralha de fogo','Muralha de água','Barreira de vento','Campo elétrico'];
const DEF=[both([.4,-.4,.8],[-.5,.9,.3],[.15,0,-.12]),both([.9,.1,.4],[-.2,.9,.4],[0,0,-.06]),B([[.5,-.2,.9],[-.7,.3,.5]],[[.9,.3,0],[.2,1,.2]],[-.05,.6,-.05]),both([.6,-.6,.5],[-1,.5,.4],[.2,0,-.14])];

return {
  EL, DEF, DANO, PLANO, VENCE, NOMES, E,
  parts, fx, malhas, tempo,
  get M() { return M; }, set M(v) { M = v; },
  get tremor() { return tremor; }, set tremor(v) { tremor = v; },
  get corte() { return corte; }, set corte(v) { corte = v; },
  get espelho() { return espelho; }, set espelho(v) { espelho = v; },
  setTarget(g) { S = g || _origS; },
  getTarget() { return S; },
  P, rnd, V, spray, aura, solta, tubo, anelG, cascaG, choqueOnda, atualizarMalhas, raio,
  Q, girar, mirar, mix, W, mola,
  cleanup() {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.m.parent) p.m.parent.remove(p.m);
      if (p.m.material) p.m.material.dispose();
    }
    parts.length = 0;
    for (let i = malhas.length - 1; i >= 0; i--) {
      const o = malhas[i];
      if (o.m.parent) o.m.parent.remove(o.m);
      if (o.m.material && o.m.material.dispose) o.m.material.dispose();
      if (o.m.geometry !== anelG && o.m.geometry !== cascaG && o.m.geometry.dispose) o.m.geometry.dispose();
    }
    malhas.length = 0;
    fx.length = 0;
  }
};
}
