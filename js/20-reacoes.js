// ===== Reações do mapa aos poderes =====
// Arquivo: js/20-reacoes.js
"use strict";

// Colisão real: a cada quadro a frente do poder percorre o mesmo caminho do efeito na tela.
// Só há marca, dano ou empurrão se ela encostar em alguma coisa.
// elemento: 0 fogo, 1 água, 2 ar, 3 raio (mesma ordem de EL em 19-efeitos-literal.js)
const EMPURRAO=[.7,1,1.8,.6];
const anda=(t,d)=>10*(1-Math.pow(1-Math.min(1,t/d),1.7)); // igual a 'anda' de 19-efeitos-literal.js

// z(t,o) = avanço à frente (local); y = altura (local); meia = meia largura; fim = duração do voo
// fura = onda larga, que passa pelos objetos e só para em parede ou morro
const VOO={
  bola:   {z:(t,o)=>o.z+anda(t,1.3),  y:o=>o.y, meia:.45,fim:1.3},
  esfera: {z:(t,o)=>o.z+anda(t,1.7),  y:o=>o.y, meia:.55,fim:1.7},
  canhao: {z:t=>.4+anda(t,1.3),       y:()=>1.15,meia:.8,fim:1.3},
  rajada: {z:(t,o)=>o.z+13*Math.min(t,.75),y:o=>o.y,meia:.6,fim:.75},
  raios:  {z:(t,o)=>o.z+Math.min(1,t/.08)*9,y:()=>1.1,meia:.4,fim:.1},
  onda:   {z:t=>.5+anda(t,1.8),       y:()=>.6, meia:1.2,fim:1.8,fura:true},
  tsunami:{z:t=>.4+anda(t,2.4),       y:()=>.9, meia:2.4,fim:2.4,fura:true,alturas:[0,1]},
  torre:  {z:t=>1.5+anda(t,3)*.85,    y:()=>1.2,meia:1.2,fim:3,  fura:true,alturas:[0,1.4,2.6]}
};
// quedas do céu: [instante, x, z (locais), raio do estouro]
const QUEDAS={
  meteoros:[0,1,2,3,4].map(i=>[i*.18+.55,Math.sin(i*2.4)*.6,3.5,1.3]),
  ceu:[[.3,0,3.5,2],[.7,-1,4.5,1.5],[1.1,1,4.2,1.5],[1.5,0,5,1.5]]
};

// converte uma posição local do efeito para o mundo (igual a 'aoMundo')
function noMundo(f,x,y,z){
  const q=vet(x,y,z),c=f.tipo==='onda'?vet(0,0,0):f.o;
  if(f.k!==1)q.sub(c).multiplyScalar(f.k).add(c);
  return q.applyAxisAngle(vet(0,1,0),f.base.yaw).add(f.base.o);
}

// chamada por 19-powers.js logo depois do disparo, com o próprio efeito 'f'
function lancar(f,forca,elemento,maximo){
  if(f.tipo==='bolhas'||f.tipo==='bolasfogo')return salva(f,forca,elemento);
  const voo=VOO[f.tipo],quedas=QUEDAS[f.tipo];if(!voo&&!quedas)return;
  const golpe={forca,elemento,maximo,derruba:f.tipo==='meteoros',ja:new Set()}; // só meteoros derrubam árvores
  let antes=.3,proxima=0;
  animados.push(()=>{
    const dir=vet(Math.sin(f.base.yaw),0,Math.cos(f.base.yaw));
    if(quedas){
      while(proxima<quedas.length&&f.t>=quedas[proxima][0]){
        const[,x,z,r]=quedas[proxima++],c=noMundo(f,x,0,z);c.y=at(c.x,c.z)+.2;
        explodir(c,r*f.k,dir,golpe);
      }
      return proxima>=quedas.length;
    }
    const z=voo.z(f.t,f.o),lado=vet(dir.z,0,-dir.x),meia=voo.meia*f.k;
    while(antes<z){
      antes=Math.min(z,antes+.15);
      const centro=noMundo(f,0,voo.y(f.o),antes);
      // parede: testa o centro e as bordas do poder
      let parede=null;
      for(const h of voo.alturas||[0]){for(const w of[0,-.8,.8]){parede=paredeEm(centro.x+lado.x*meia*w,centro.y+h*f.k,centro.z+lado.z*meia*w,dir);if(parede)break}if(parede)break}
      if(parede){f.corte=antes;baterNaParede(parede,elemento,maximo,dir);impacto(elemento,vet(parede.x,parede.y,parede.z),meia);return true}
      if(at(centro.x,centro.z)>centro.y+(voo.fura?.6:0)){f.corte=antes;bateuNoChao(centro,elemento,meia,golpe);return true}
      const acertou=tocar(centro,meia,dir,golpe);
      if(acertou&&!voo.fura&&f.tipo!=='rajada'){f.corte=antes;impacto(elemento,centro,meia);return true}
    }
    return f.t>=voo.fim;
  });
}

// o que a frente do poder está encostando neste ponto (cada alvo é atingido uma vez por disparo)
function tocar(c,meia,dir,golpe){
  let bateu=false;
  for(const p of props){
    if(golpe.ja.has(p)||!p.m.visible)continue;
    const P=p.m.position;
    if(Math.hypot(P.x-c.x,P.z-c.z)>meia+p.r||Math.abs(P.y-c.y)>p.r+Math.max(meia,.8))continue;
    golpe.ja.add(p);atingirObjeto(p,dir,golpe);bateu=true;
  }
  for(const tr of TREES){
    const[x,y,z,r,i,n]=tr;
    if(Math.abs(x-c.x)>6||Math.abs(z-c.z)>6||golpe.ja.has(tr)||tr.caida||i>=(n*[.3,.55,.8][q]|0))continue;
    if(Math.hypot(x-c.x,z-c.z)>meia+r||c.y<y-1||c.y>y+7)continue;
    golpe.ja.add(tr);atingirArvore(tr,dir,golpe);bateu=true;
  }
  return bateu;
}

function atingirObjeto(p,dir,{forca,elemento}){
  const P=p.m.position;let f=forca*EMPURRAO[elemento];
  reacaoIlha(elemento,P);
  if(elemento===0)queimarObjeto(p);
  if(elemento===1)molharObjeto(p);
  if(elemento===3){if(p.molhado)f*=2;faiscas(P.x,P.y,P.z);emissor('raio'+p.m.uuid,()=>[P.x,P.y,P.z],3,o=>arcos(o,1,CUBO))}
  p.v.x+=dir.x*f;p.v.z+=dir.z*f;p.v.y=Math.max(p.v.y,0)+f*(elemento>=2?.9:.5);
  P.y+=.15;p.sleep=false;
}
function atingirArvore(tr,dir,{elemento,derruba}){
  reacaoIlha(elemento,vet(tr[0],tr[1]+1,tr[2]),tr);
  if(elemento===0){queimarArvore(tr);if(derruba)derrubar(tr,dir)}
  else if(elemento===1)molharArvore(tr);
  else if(elemento===2)despenar(tr,dir);
  else eletrocutar(tr,dir);
}

// meteoro ou relâmpago caindo: atinge o chão e o que estiver dentro do raio
function explodir(c,raio,dir,golpe){
  const fora=new THREE.Vector3();
  for(const w of[[1,0],[-1,0],[0,1],[0,-1]]){
    const d=vet(w[0],0,w[1]);
    for(let r=.3;r<=raio;r+=.2){
      const hit=paredeEm(c.x+d.x*r,c.y+1,c.z+d.z*r,d);
      if(hit){if(!golpe.ja.has(hit.k)){golpe.ja.add(hit.k);baterNaParede(hit,golpe.elemento,golpe.maximo,d)}break}
    }
  }
  for(const p of props){
    const P=p.m.position;fora.set(P.x-c.x,0,P.z-c.z);
    if(golpe.ja.has(p)||!p.m.visible||fora.length()>raio+p.r||Math.abs(P.y-c.y)>3)continue;
    golpe.ja.add(p);atingirObjeto(p,fora.lengthSq()>.01?fora.normalize().clone():dir,golpe);
  }
  for(const tr of TREES){
    const[x,y,z,r,i,n]=tr;
    if(golpe.ja.has(tr)||tr.caida||i>=(n*[.3,.55,.8][q]|0)||Math.hypot(x-c.x,z-c.z)>raio+r||Math.abs(y-c.y)>4)continue;
    golpe.ja.add(tr);atingirArvore(tr,dir,golpe);
  }
  bateuNoChao(c,golpe.elemento,raio*.7,golpe);
}

// ----- labaredas (chama desenhada por shader, sempre virada para a câmera) -----
const tempoFx={value:0};
const matChama=new THREE.ShaderMaterial({uniforms:{t:tempoFx},transparent:true,depthWrite:false,side:THREE.DoubleSide,
vertexShader:`varying vec2 u;varying float s;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);s=fract(modelMatrix[3].x*.37+modelMatrix[3].z*.61)*10.;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform float t;varying vec2 u;varying float s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float r=n(vec2(u.x*4.+s,u.y*3.-t*4.))*.65+n(vec2(u.x*9.-s,u.y*7.-t*7.))*.35;
float x=(u.x-.5)*2.+(r-.5)*u.y*1.3;float forma=1.-abs(x)/max(.05,(1.-u.y)*.95+.05);
float a=clamp((forma+(r-.5)*1.5-u.y*.35)*2.2,0.,1.)*smoothstep(0.,.08,u.y);if(a<.02)discard;
float q=clamp(a*(1.-u.y)*1.6,0.,1.);vec3 c=mix(vec3(.75,.07,0.),vec3(1.,.48,.02),smoothstep(0.,.45,q));c=mix(c,vec3(1.,.93,.55),smoothstep(.5,1.,q));
gl_FragColor=vec4(c,a*.93);}`});
const geoChama=new THREE.PlaneGeometry(1,1).translate(0,.5,0);
function labareda(tam){
  const g=new THREE.Group();g.userData.dyn=1;
  [[0,0,1.5,2.4],[-.55,.3,1,1.6],[.6,-.2,1.1,1.8],[.15,.55,.9,1.3],[-.2,-.5,1,1.5]].forEach(([x,z,w,h])=>{
    const m=new THREE.Mesh(geoChama,matChama);m.position.set(x*tam*.6,-.15,z*tam*.6);m.scale.set(w*tam,h*tam,1);m.userData.dyn=1;
    m.onBeforeRender=(r,s,c)=>{m.rotation.y=Math.atan2(c.position.x-g.position.x,c.position.z-g.position.z);m.updateMatrixWorld()};g.add(m)});
  scene.add(g);return g;
}

// ----- bolhas de água e bolas de fogo -----
const matBolha=new THREE.ShaderMaterial({uniforms:{t:tempoFx},transparent:true,depthWrite:false,
vertexShader:`uniform float t;varying vec3 n,v;void main(){float o=sin(position.y*7.+t*11.)*.06+sin(position.x*9.-t*8.)*.05;vec4 m=modelViewMatrix*vec4(position*(1.+o),1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying vec3 n,v;void main(){vec3 N=normalize(n),V=normalize(v);float b=pow(1.-abs(dot(N,V)),1.8);
float brilho=pow(max(dot(N,normalize(vec3(-.5,.7,.6))),0.),40.)+.5*pow(max(dot(N,normalize(vec3(.6,-.5,.5))),0.),25.);
vec3 c=mix(vec3(.12,.45,.85),vec3(.75,.93,1.),b)+brilho;gl_FragColor=vec4(c,clamp(.22+b*.65+brilho,0.,1.));}`});
const matBrasa=new THREE.ShaderMaterial({uniforms:{t:tempoFx},
vertexShader:`uniform float t;varying float r;varying vec3 n,v;
float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float rd(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z);}
void main(){r=rd(position*2.6+vec3(0,-t*5.,t*3.));vec4 m=modelViewMatrix*vec4(position*(.75+r*.6),1.);n=normalize(normalMatrix*normal);v=-m.xyz;gl_Position=projectionMatrix*m;}`,
fragmentShader:`varying float r;varying vec3 n,v;void main(){float d=abs(dot(normalize(n),normalize(v)));float q=clamp(r*.9+d*.5-.25,0.,1.);
vec3 c=mix(vec3(.55,.03,0.),vec3(1.,.45,0.),smoothstep(.1,.55,q));c=mix(c,vec3(1.,.95,.6),smoothstep(.6,.95,q));gl_FragColor=vec4(c,1.);}`});
const geoOrbe=new THREE.SphereGeometry(1,20,14);
// várias bolhas em sequência; cada uma voa, colide e estoura sozinha
function salva(f,forca,elemento){
  const agua=elemento===1,n=Math.round(6*f.k),dur=1.1;
  for(let i=0;i<n;i++){
    const golpe={forca:forca*.4,elemento,maximo:false,derruba:false,ja:new Set()},raio=(agua?.2:.24)*(.8+(i*37%10)/20)*f.k;
    const abre=Math.sin(i*2.4),sobe=Math.cos(i*1.7);let m=null,antes=null;
    animados.push(()=>{
      const u=f.t-i*.11;if(u<0)return false;
      const dir=vet(Math.sin(f.base.yaw),0,Math.cos(f.base.yaw)),k=Math.min(1,u/dur);
      const p=noMundo(f,f.o.x+abre*(.12+k*.8),f.o.y+sobe*k*.5+(agua?Math.sin(u*9+i)*.07:0),f.o.z+anda(u,dur));
      if(!m){m=new THREE.Mesh(geoOrbe,agua?matBolha:matBrasa);m.userData.dyn=1;scene.add(m);antes=p.clone()}
      m.position.copy(p);m.scale.setScalar(raio*Math.min(1,u*8));
      if(globalThis.efeitos&&Math.random()<.7)efeitos.P(p.clone(),agua?'#cfeeff':'#ff8a2a',raio*(agua?.35:1.3),agua?.5:.28,[sorte(.6),agua?.3:.8,sorte(.6)]);
      let bateu=false;const passos=Math.max(1,Math.ceil(antes.distanceTo(p)/.3));
      for(let s=1;s<=passos&&!bateu;s++){
        const c=antes.clone().lerp(p,s/passos),parede=paredeEm(c.x,c.y,c.z,dir);
        if(parede){baterNaParede(parede,elemento,false,dir);bateu=true}
        else if(at(c.x,c.z)>c.y){bateuNoChao(c,elemento,.7,golpe);bateu=true}
        else bateu=tocar(c,raio,dir,golpe);
        if(bateu)p.copy(c);
      }
      antes.copy(p);
      if(!bateu&&u<dur)return false;
      scene.remove(m);estourar(p,agua,raio);return true;
    });
  }
}
function estourar(p,agua,r){
  if(agua){jorro(p.x,p.y,p.z,'#d8f2ff',16,5,9,r*.5,.6);if(globalThis.efeitos)efeitos.choqueOnda(p.clone(),'#9fd8ff',r*2.5)}
  else{jorro(p.x,p.y,p.z,'#ff7a1f',18,6,-1,r*1.6,.4);jorro(p.x,p.y,p.z,'#ffd27a',8,7,6,.09,.7)}
}

// ----- poças: refletem a luz, ondulam e secam aos poucos -----
const pocas=[];let texPoca;
function poca(x,z,lado){
  if(waterAt(x,z))return;
  const igual=pocas.find(m=>Math.hypot(m.position.x-x,m.position.z-z)<lado*.5);if(igual){igual.userData.idade=0;return}
  if(!texPoca){const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d');
    for(let i=0;i<22;i++){const a=i*2.4,q=i?14+(i*29%30):0,r=12+(i*17%18),px=64+Math.cos(a)*q,py=64+Math.sin(a)*q,g=c.createRadialGradient(px,py,r*.5,px,py,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128)}
    texPoca=new THREE.CanvasTexture(cv)}
  const m=new THREE.Mesh(geoMarca,new THREE.MeshPhongMaterial({color:0x2a5f8f,emissive:0x0a2238,specular:0xffffff,shininess:140,map:texPoca,transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));
  const normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,groundAt(x,z)+.09,z);m.userData={dyn:1,idade:0};scene.add(m);pocas.push(m);
  const tirar=()=>{scene.remove(m);m.material.dispose();const i=pocas.indexOf(m);if(i>=0)pocas.splice(i,1)};
  if(pocas.length>30){const v=pocas[0];v.userData.idade=99}
  let onda=0;
  animados.push(dt=>{const u=m.userData;u.idade+=dt;const s=lado*Math.min(1,.4+u.idade);m.scale.set(s,s,1);
    m.material.opacity=.75*Math.min(1,Math.max(0,(20-u.idade)/8));
    if(u.idade<5&&(onda-=dt)<0&&globalThis.efeitos){onda=1+Math.random();efeitos.P(vet(x+sorte(s*.5),m.position.y+.05,z+sorte(s*.5)),'#e8f7ff',.18,.3,[0,0,0])}
    if(u.idade<20)return false;tirar();return true});
}
function secar(m,seg){let t=0;animados.push(dt=>{if(!m.parent)return true;t+=dt;m.material.opacity=Math.min(1,(seg-t)/6);if(t<seg)return false;scene.remove(m);return true})}

const VOLTA=20; // segundos até o mapa se restaurar
const animados=[];

// ----- fogo e eletricidade, desenhados com as mesmas partículas dos poderes -----
const ativos=new Map();
const vet=(x,y,z)=>new THREE.Vector3(x,y,z),sorte=a=>(Math.random()-.5)*a;
const corEl=i=>['#ff6a1f','#2f9bff','#b8ffe4','#d9a6ff'][i];
// emite partículas em onde() a cada quadro; tempo = 0 dura até apagar ou se afastar
function emissor(chave,onde,tempo,desenha,aoApagar,fogo){
  if(ativos.has(chave)||ativos.size>=24)return;
  const e={onde,vivo:true,t:0,relogio:0};ativos.set(chave,e);
  const chama=fogo&&labareda(fogo);if(chama)chama.position.set(...onde());
  e.fim=()=>{if(!e.vivo)return;e.vivo=false;ativos.delete(chave);if(chama)scene.remove(chama);if(aoApagar)aoApagar()};
  animados.push(dt=>{
    if(!e.vivo)return true;
    e.t+=dt;e.relogio+=dt;
    if(chama){chama.position.set(...onde());chama.scale.setScalar(Math.min(1,e.t*2.5,tempo?(tempo-e.t)*1.5+.15:1))}
    if(e.relogio>.033){e.relogio=0;if(globalThis.efeitos)desenha(vet(...onde()),e.t)}
    if(!tempo||e.t<tempo)return false;e.fim();return true;
  });
}
// brasas e fumaça em volta das labaredas
function chamas(o,tam,larg){
  const ef=efeitos;
  if(Math.random()<.45)ef.P(vet(o.x+sorte(larg.x),o.y+tam*.5,o.z+sorte(larg.z)),'#ffc14d',.08,1.1,[sorte(1),1.5+Math.random()*2.5,sorte(1)],-.5);
  if(Math.random()<.12)ef.P(vet(o.x+sorte(larg.x*.5),o.y+tam*1.8,o.z+sorte(larg.z*.5)),'#3a3432',tam*.7,1.4,[sorte(.4),1.3,sorte(.4)]);
}
function arcos(o,tam,larg){
  const ef=efeitos;
  if(Math.random()<.3)ef.tubo(zigzag(o,tam,larg),.018,corEl(3),.9,.09);
  ef.P(vet(o.x+sorte(larg.x),o.y+sorte(tam),o.z+sorte(larg.z)),Math.random()<.3?'#ffffff':corEl(3),.09,.2,[sorte(2),sorte(2),sorte(2)]);
}
function zigzag(o,tam,larg){
  const a=vet(o.x+sorte(larg.x),o.y+sorte(tam),o.z+sorte(larg.z)),b=vet(o.x+sorte(larg.x),o.y+sorte(tam),o.z+sorte(larg.z));
  return[0,1,2,3,4,5].map(i=>a.clone().lerp(b,i/5).add(vet(sorte(.2),sorte(.2),sorte(.2))));
}
const CUBO={x:.8,z:.8},TRONCO={x:1,z:1};
function acender(chave,onde,tam,aoQueimar,aoApagar,tempo=7){
  emissor(chave,onde,tempo,(o,t)=>{chamas(o,tam,tam>1?TRONCO:CUBO);if(aoQueimar)aoQueimar(Math.min(1,t/4))},aoApagar,tam);
}
function apagar(chave){const e=ativos.get(chave);if(e){const o=e.onde();e.fim();fumaca(...o)}}
function apagarPerto(x,z,raio){for(const[chave,e]of[...ativos]){if(chave.startsWith('pingo')||chave.startsWith('agua'))continue;const[a,,b]=e.onde();if(Math.hypot(a-x,b-z)<=raio)apagar(chave)}}
function jorro(x,y,z,cor,n,vel,grav,tam,vida){
  if(!globalThis.efeitos)return;
  for(let i=0;i<n;i++)efeitos.P(vet(x+sorte(.3),y+sorte(.3),z+sorte(.3)),cor,tam*(.6+Math.random()*.6),vida*(.6+Math.random()*.6),[sorte(vel),sorte(vel)+vel*.2,sorte(vel)],grav);
}
function faiscas(x,y,z){jorro(x,y,z,corEl(3),24,7,8,.14,.45)}
function fumaca(x,y,z){jorro(x,y+.5,z,'#b8c4cc',18,1.5,-1.5,.45,1.1)}

// ----- caixas, barris e bolas -----
// troca por um material próprio para mudar a cor só deste objeto
function tingir(p){if(!p.matOriginal){p.matOriginal=p.m.material;p.corBase=p.matOriginal.color.clone();p.m.material=p.matOriginal.clone()}return p.m.material}
function limpar(p){if(p.matOriginal){p.m.material=p.matOriginal;p.matOriginal=null}}
function queimarObjeto(p){
  if(p.molhado||p.queimado)return;
  const P=p.m.position,mt=tingir(p),carvao=new THREE.Color(0x1c1714);
  acender(p.m.uuid,()=>[P.x,P.y,P.z],.8,k=>mt.color.copy(p.corBase).lerp(carvao,k),()=>{p.queimado=true;depois(VOLTA,()=>{p.queimado=false;if(!p.molhado)limpar(p)})});
}
function molharObjeto(p){
  apagar(p.m.uuid);
  const mt=tingir(p);mt.color.copy(p.corBase).lerp(new THREE.Color(0x2f6fb0),.45);
  const vez=p.molhado=(p.molhado||0)+1;
  poca(p.m.position.x,p.m.position.z,1.8);
  depois(10,()=>{if(p.molhado===vez){p.molhado=0;limpar(p)}});
}

// ----- árvores -----
const NADA=new THREE.Matrix4().makeScale(0,0,0);
// troca a instância por uma cópia individual, que pode perder as folhas, balançar ou queimar
function soltarArvore(tr){
  const[,,,,i,,ms]=tr;if(tr.copia)return tr.copia;if(!ms.length)return null;
  const originais=ms.map(m=>{const M=new THREE.Matrix4();m.getMatrixAt(i,M);m.setMatrixAt(i,NADA);m.instanceMatrix.needsUpdate=true;return M});
  const copia=new THREE.Mesh(ms[0].geometry,new THREE.MeshLambertMaterial({vertexColors:true,map:leafTex,alphaTest:.35}));
  copia.userData.dyn=1;copia.frustumCulled=false;originais[0].decompose(copia.position,copia.quaternion,copia.scale);scene.add(copia);
  tr.copia=copia;tr.base=copia.quaternion.clone();tr.marcas=[];
  depoisLonge(VOLTA,tr[0],tr[2],()=>{apagar('arvore'+tr[0]+','+tr[2]);apagar('choqueArvore'+tr[0]+','+tr[2]);scene.remove(copia);copia.material.dispose();
    for(const m of tr.marcas){scene.remove(m);m.material.dispose()}
    ms.forEach((m,k)=>{m.setMatrixAt(i,originais[k]);m.instanceMatrix.needsUpdate=true});tr.copia=null;tr.caida=false;tr.semFolhas=false});
  return copia;
}
function inclinar(tr,dir,angulo){
  const eixo=new THREE.Vector3(dir.z,0,-dir.x).normalize();
  tr.copia.quaternion.setFromAxisAngle(eixo,angulo).multiply(tr.base);
}
function derrubar(tr,dir){
  if(tr.caida||!soltarArvore(tr))return;tr.caida=true;
  for(const m of tr.marcas)m.visible=false;
  let t=0;animados.push(dt=>{t=Math.min(1,t+dt/1.2);if(tr.copia)inclinar(tr,dir,t*t*1.5);return t>=1});
}
function balancar(tr,dir,forca){
  if(tr.caida||tr.balancando||!soltarArvore(tr))return;tr.balancando=true;
  let t=0;animados.push(dt=>{t+=dt;const fim=tr.caida||!tr.copia||t>=2;if(fim)tr.balancando=false;
    if(!tr.caida&&tr.copia)inclinar(tr,dir,fim?0:forca*Math.sin(t*7)*(1-t/2));return fim});
}
// galhada sem folhas: as folhas são os triângulos com textura; o tronco usa o canto branco (.04,.04)
const peladas=new Map();
function semFolhas(geo){
  if(peladas.has(geo))return peladas.get(geo);
  const g=new THREE.BufferGeometry(),uv=geo.attributes.uv,quais=[];
  for(let i=0;i<uv.count;i+=3)if(uv.getX(i)<.05&&uv.getY(i)<.05)quais.push(i,i+1,i+2);
  for(const k in geo.attributes){const a=geo.attributes[k],n=a.itemSize,d=new Float32Array(quais.length*n);
    quais.forEach((v,j)=>{for(let c=0;c<n;c++)d[j*n+c]=a.array[v*n+c]});g.setAttribute(k,new THREE.BufferAttribute(d,n))}
  peladas.set(geo,g);return g;
}
function tirarFolhas(tr,dir,cor,n){
  if(tr.semFolhas||!tr.copia)return;tr.semFolhas=true;tr.copia.geometry=semFolhas(tr[6][0].geometry);
  folhasNoAr(vet(tr[0],tr[1]+6,tr[2]),dir,cor,n);
}
// folhas soltas, que giram e caem
const geoFolha=new THREE.PlaneGeometry(.32,.17),matsFolha=new Map(),folhas=[];
function folhasNoAr(p,dir,cor,n){
  if(!matsFolha.has(cor))matsFolha.set(cor,new THREE.MeshLambertMaterial({color:cor,side:THREE.DoubleSide}));
  for(let i=0;i<n&&folhas.length<220;i++){
    const m=new THREE.Mesh(geoFolha,matsFolha.get(cor));m.userData.dyn=1;m.position.set(p.x+sorte(4),p.y+sorte(3),p.z+sorte(4));scene.add(m);folhas.push(m);
    const v=vet(dir.x*(4+Math.random()*6)+sorte(3),Math.random()*3,dir.z*(4+Math.random()*6)+sorte(3));let vida=3+Math.random()*2,fase=Math.random()*6;
    animados.push(dt=>{vida-=dt;fase+=dt*7;v.multiplyScalar(1-1.2*dt);v.y-=4*dt;const g=at(m.position.x,m.position.z)+.05;
      if(m.position.y>g){m.position.addScaledVector(v,dt);m.position.x+=Math.sin(fase)*dt*.8;m.rotation.set(fase,fase*.6,fase*.3)}else{m.position.y=g;m.rotation.set(-1.57,0,fase)}
      if(vida>0)return false;scene.remove(m);folhas.splice(folhas.indexOf(m),1);return true});
  }
}
function queimarArvore(tr){
  const[x,y,z]=tr,agora=performance.now();if(tr.molhada>agora)return;
  const copia=soltarArvore(tr);if(!copia)return;
  const cor=copia.material.color,carvao=new THREE.Color(0x2a1d16);
  acender('arvore'+x+','+z,()=>[x,y+(tr.caida?.5:tr.semFolhas?3:5),z],1.8,k=>{cor.setRGB(1,1,1).lerp(carvao,k);if(k>.55)tirarFolhas(tr,vet(0,0,0),'#3a2a1e',14)});
}
function molharArvore(tr){
  const[x,y,z]=tr;apagar('arvore'+x+','+z);tr.molhada=performance.now()+10000;
  const copia=soltarArvore(tr);if(!copia)return;
  copia.material.color.setRGB(.55,.68,.85);
  jorro(x,y+4,z,'#4aa8ff',30,4,10,.25,.8);poca(x,z,3.5);
  emissor('pingo'+x+','+z,()=>[x,y+4,z],7,o=>{if(globalThis.efeitos&&Math.random()<.6)efeitos.P(vet(o.x+sorte(3),o.y+sorte(2),o.z+sorte(3)),'#9fd4ff',.09,.8,[0,-1,0],9)},()=>{if(tr.copia)tr.copia.material.color.setRGB(.85,.9,.95)});
}
function despenar(tr,dir){
  const[x,y,z]=tr;if(!soltarArvore(tr))return;
  apagar('pingo'+x+','+z);
  tirarFolhas(tr,dir,'#5f9a45',60);balancar(tr,dir,.09);
  jorro(x,y+5,z,'#eafff5',20,8,1,.2,.6);
}
function eletrocutar(tr,dir){
  const[x,y,z,r]=tr,copia=soltarArvore(tr);if(!copia)return;
  faiscas(x,y+4,z);copia.material.color.setRGB(.5,.42,.56);
  if(!tr.marcas.length)for(const h of[1.6,3.4]){ // manchas ramificadas no tronco, do lado atingido e do oposto
    for(const s of[1,-1]){const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(3),transparent:true,depthWrite:false}));
      const raio=r*1.15;m.position.set(x-dir.x*raio*s,y+h,z-dir.z*raio*s);m.rotation.y=Math.atan2(-dir.x*s,-dir.z*s);m.scale.set(r*2,2.2,1);m.userData.dyn=1;scene.add(m);tr.marcas.push(m)}}
  balancar(tr,dir,.025);
  emissor('choqueArvore'+x+','+z,()=>[x,y+3,z],6,o=>{arcos(o,4.5,{x:r*3,z:r*3});arcos(o,4,{x:r*3,z:r*3});if(Math.random()<.25)arcos(vet(o.x,o.y+3,o.z),2,{x:3,z:3});if(Math.random()<.08)jorro(o.x,o.y+sorte(3),o.z,'#ffffff',4,4,8,.1,.3)});
}

// ----- casas e paredes: as paredes nunca caem, só ficam marcadas -----
const LONGE=50;          // os vestígios somem quando o herói passa desta distância
const vestigios=[];
function guardarVestigio(x,z,limpar){vestigios.push({x,z,limpar});if(vestigios.length>40)vestigios.shift().limpar()}
function distParede(F,k,x,z){const[a,b]=loc(F,x,z);return Math.hypot(Math.max(0,Math.abs(a-k.x)-k.hw),Math.max(0,Math.abs(b-k.z)-k.hd))}
// parede que ocupa este ponto, com a direção da face atingida
function paredeEm(x,y,z,dir){
  for(const F of frames){
    if(Math.abs(F.x-x)>45||Math.abs(F.z-z)>45)continue;
    for(const k of F.walls){
      if(!k.on||y<k.y0||y>k.y1||distParede(F,k,x,z)>.02)continue;
      const[a,b]=loc(F,x-dir.x*.2,z-dir.z*.2),naX=Math.abs(a-k.x)-k.hw>Math.abs(b-k.z)-k.hd;
      const c=toW(F,k.x,k.z),n=toW(F,k.x+(naX?Math.sign(a-k.x):0),k.z+(naX?0:Math.sign(b-k.z)));
      return{x,y,z,k,F,nx:n[0]-c[0],nz:n[1]-c[1],y0:k.y0,y1:k.y1};
    }
  }
  return null;
}

// marcas pintadas em textura, uma por elemento, e a rachadura do poder máximo
const texturas={};
function textura(tipo){
  if(texturas[tipo])return texturas[tipo];
  const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');
  const mancha=(x,y,r,cor)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,cor);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  const traco=(x,y,ang,len,larg,cor,galhos)=>{
    c.strokeStyle=cor;c.lineCap='round';
    for(let i=0;i<7;i++){const nx=x+Math.cos(ang)*len/7,ny=y+Math.sin(ang)*len/7;c.lineWidth=larg*(1-i/8);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();x=nx;y=ny;ang+=sorte(.9);
      if(galhos&&Math.random()<.3)traco(x,y,ang+sorte(2),len*.4,larg*.5,cor,false)}
  };
  if(tipo===0){                                   // fuligem subindo pela parede
    for(let i=0;i<70;i++)mancha(128+sorte(90),150+sorte(70),18+Math.random()*34,'rgba(8,5,3,.35)');
    for(let i=0;i<30;i++)mancha(128+sorte(60),90+sorte(110),10+Math.random()*22,'rgba(15,10,6,.22)');
    for(let i=0;i<40;i++)mancha(128+sorte(90),165+sorte(60),2+Math.random()*4,'rgba(255,110,25,.8)');
  }else if(tipo===1){                             // mancha molhada com escorridos
    for(let i=0;i<45;i++)mancha(128+sorte(110),100+sorte(80),14+Math.random()*30,'rgba(15,45,80,.3)');
    for(let i=0;i<11;i++){const x=70+Math.random()*116;traco(x,110+sorte(40),1.57,50+Math.random()*80,6,'rgba(20,55,95,.55)',false);mancha(x+sorte(8),200+sorte(40),7,'rgba(20,55,95,.5)')}
  }else if(tipo===2){                             // cortes do vento
    for(let i=0;i<9;i++){const y=55+i*18+sorte(14),x=25+sorte(30)+128*Math.random()*.4;
      c.strokeStyle=i%2?'rgba(235,245,240,.75)':'rgba(40,40,35,.6)';c.lineWidth=1.5+Math.random()*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+80,y-30+sorte(20),x+150+sorte(40),y+sorte(24));c.stroke()}
  }else if(tipo===3){                             // queimadura ramificada do raio
    mancha(128,128,60,'rgba(10,5,15,.75)');
    for(let i=0;i<9;i++){const a=i*.7+sorte(.5);traco(128,128,a,70+Math.random()*50,9,'rgba(25,10,35,.85)',true);traco(128,128,a,40,3,'rgba(210,165,255,.9)',false)}
  }else{                                          // rachadura
    mancha(128,128,45,'rgba(0,0,0,.6)');
    for(let i=0;i<8;i++){const a=i*.8+sorte(.5);traco(128,128,a,70+Math.random()*55,8,'rgba(20,14,10,.92)',true)}
  }
  return texturas[tipo]=new THREE.CanvasTexture(cv);
}
const geoMarca=new THREE.PlaneGeometry(1,1);
function marca(hit,y,tipo,tam){
  const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(tipo),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  const fora=.06+(tipo===4?0:.01);
  m.position.set(hit.x+hit.nx*fora,y,hit.z+hit.nz*fora);m.rotation.y=Math.atan2(hit.nx,hit.nz);m.scale.set(tam,tam,1);m.userData.dyn=1;scene.add(m);
  guardarVestigio(hit.x,hit.z,()=>{scene.remove(m);m.material.dispose()});
  if(tipo===1)secar(m,16);
}

const batidas=new Map();
function inflamavel(hit){const F=hit.F;return!!F&&(F.porta===hit.k||F.banca&&hit.k.y1-F.y<2)}
function baterNaParede(hit,elemento,maximo,dir){
  // várias bolhas no mesmo ponto fazem uma marca só
  const ja=elemento+':'+Math.round(hit.x)+','+Math.round(hit.z),agora=performance.now();if(batidas.get(ja)>agora)return;batidas.set(ja,agora+900);
  reacaoIlha(elemento,vet(hit.x,hit.y,hit.z));
  const y=clamp(hit.y,hit.y0+.3,hit.y1-.2),x=hit.x+hit.nx*.2,z=hit.z+hit.nz*.2,tam=maximo?3:1.8;
  const chave=Math.round(hit.x)+','+Math.round(hit.z),larg={x:.25+Math.abs(hit.nz)*tam*.6,z:.25+Math.abs(hit.nx)*tam*.6};
  marca(hit,y,elemento,tam);
  if(elemento===0){                               // só madeira e telhado pegam fogo
    if(inflamavel(hit))acender('parede'+chave,()=>[x,hit.y0+.3,z],maximo?1.5:1);
    else fumaca(x,y,z);
    const F=hit.F;
    if(F&&F.hw&&F.telhado)acender('telhado'+Math.round(F.x)+','+Math.round(F.z),()=>[F.x,F.y+F.h+.5,F.z],2.2);
  }else if(elemento===3){                         // fica eletrizada do mesmo jeito
    faiscas(x,y,z);
    emissor('choque'+chave,()=>[x,y,z],12,o=>arcos(o,tam*.8,larg));
  }else if(elemento===1){                         // água: respingo e gotejamento curtos
    apagarPerto(hit.x,hit.z,maximo?7:4);
    jorro(x,y,z,corEl(1),maximo?90:45,6,11,.25,.8);jorro(x,y,z,'#e8f7ff',20,5,11,.14,.6);
    poca(hit.x+hit.nx*.9,hit.z+hit.nz*.9,maximo?3.5:2);
    emissor('agua'+chave,()=>[x,y-.2,z],3,o=>efeitos.P(vet(o.x+sorte(larg.x),o.y+sorte(.5),o.z+sorte(larg.z)),'#8fd0ff',.1,.6,[0,-.5,0],7));
  }else{                                          // vento: redemoinho curto e poeira
    jorro(x,y,z,'#cbbfa6',maximo?60:30,5,2,.35,.8);
    emissor('vento'+chave,()=>[x,y,z],1.5,(o,t)=>{for(let i=0;i<4;i++){const a=t*14+i*1.57,r=(.3+t*.6);efeitos.P(vet(o.x+Math.cos(a)*r*Math.abs(hit.nz),o.y+Math.sin(a)*r,o.z+Math.cos(a)*r*Math.abs(hit.nx)),i%2?corEl(2):'#ffffff',.14,.25)}});
  }
  if(maximo){marca({...hit,x:hit.x+hit.nx*.01,z:hit.z+hit.nz*.01},y,4,2.6);lascar(hit,y,dir)}
}

// onda de choque e estilhaços do elemento no ponto de contato, como nos poderes
function impacto(elemento,p,tam){
  const ef=globalThis.efeitos;if(!ef)return;
  ef.choqueOnda(p.clone(),corEl(elemento),.6+tam);
  jorro(p.x,p.y,p.z,corEl(elemento),30,8,elemento===1?11:3,.3,.55);
  jorro(p.x,p.y,p.z,'#ffffff',8,6,2,.16,.3);
  if(elemento===3)for(let i=0;i<5;i++)ef.tubo(zigzag(p,1.5,TRONCO),.025,corEl(3),.9,.18);
}
// marca deitada no terreno, acompanhando a inclinação
function bateuNoChao(c,elemento,tam,golpe){
  const x=c.x,z=c.z,y=at(x,z),lado=Math.max(1.4,tam*2);
  reacaoIlha(elemento,vet(x,y+.3,z));
  if(elemento===1){impacto(elemento,vet(x,y+.4,z),tam);apagarPerto(x,z,lado+2);poca(x,z,lado*1.4);return}
  const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(golpe.maximo&&elemento>1?4:elemento),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  const normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,y+.08,z);m.scale.set(lado,lado,1);m.userData.dyn=1;scene.add(m);
  guardarVestigio(x,z,()=>{scene.remove(m);m.material.dispose()});
  impacto(elemento,vet(x,y+.4,z),tam);
  const larg={x:lado*.6,z:lado*.6},chave='chao'+Math.round(x)+','+Math.round(z);
  if(elemento===0){if(Math.hypot(x,z)>130)acender(chave,()=>[x,y,z],.9,null,null,4)} // na praça de pedra só fica a fuligem
  else if(elemento===3)emissor(chave,()=>[x,y+.2,z],3,o=>arcos(o,.4,larg));
}

// só no poder máximo: arranca peças pequenas perto do impacto; a parede continua de pé
const quebradas=new Set(),NADA2=new THREE.Matrix4().makeScale(0,0,0);
function lascar(hit,y,dir){
  const ponto=vet(hit.x,y,hit.z),caixa=new THREE.Box3(),mi=new THREE.Matrix4(),tam=new THREE.Vector3(),pecas=[];
  let corParede=0x9a8a74,maior=0;
  scene.updateMatrixWorld();
  for(const g of scene.children){
    if(!g.userData.casa)continue;
    for(const m of g.children){
      if(!m.isMesh||m.userData.dyn||!m.material.color)continue;
      if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
      const n=m.isInstancedMesh?m.count:1;
      for(let i=0;i<n;i++){
        const local=new THREE.Matrix4();mi.copy(m.matrixWorld);
        if(m.isInstancedMesh){m.getMatrixAt(i,local);mi.multiply(local)}
        caixa.copy(m.geometry.boundingBox).applyMatrix4(mi);
        if(caixa.isEmpty()||caixa.distanceToPoint(ponto)>2)continue;
        caixa.getSize(tam);const lado=Math.max(tam.x,tam.y,tam.z),cor=m.material.color.getHex();
        if(lado>maior){maior=lado;corParede=cor}
        const chave=m.uuid+':'+i;
        if(lado<=3.2&&caixa.min.y>y-1&&!quebradas.has(chave)&&pecas.length<8)pecas.push({m,i,local,chave,cor,c:caixa.getCenter(new THREE.Vector3())});
      }
    }
  }
  for(const p of pecas){quebradas.add(p.chave);if(p.m.isInstancedMesh){p.m.setMatrixAt(p.i,NADA2);p.m.instanceMatrix.needsUpdate=true}else p.m.visible=false}
  const lascas=pecas.map(p=>({c:p.c,cor:p.cor}));
  for(let i=0;i<12;i++)lascas.push({c:vet(hit.x+hit.nx*.3+sorte(1),y+sorte(1),hit.z+hit.nz*.3+sorte(1)),cor:corParede});
  destrocos(lascas,vet(hit.nx,0,hit.nz));          // caem para o lado de fora
  if(pecas.length)guardarVestigio(hit.x,hit.z,()=>{for(const p of pecas){quebradas.delete(p.chave);if(p.m.isInstancedMesh){p.m.setMatrixAt(p.i,p.local);p.m.instanceMatrix.needsUpdate=true}else p.m.visible=true}});
}

function destrocos(pecas,dir){
  for(const{c,cor}of pecas){
    const t=.15+Math.random()*.3,m=add(B(.45,.45,.45),cor,c.x,c.y,c.z);m.scale.setScalar(t/.45);m.userData.dyn=1;
    const v=vet(dir.x*3+sorte(3),1+Math.random()*3,dir.z*3+sorte(3));
    let vida=2.5;
    animados.push(dt=>{v.y-=20*dt;m.position.addScaledVector(v,dt);m.rotation.x+=dt*6;m.rotation.z+=dt*4;
      const g=at(m.position.x,m.position.z)+t/2;if(m.position.y<g){m.position.y=g;v.y=v.y<-2?-v.y*.35:0;v.x*=.7;v.z*=.7}   // quica e perde força
      if((vida-=dt)>0)return false;scene.remove(m);return true});
  }
}

// apaga tudo o que ficou longe
function limparLonge(){
  for(const[chave,e]of[...ativos]){const[x,,z]=e.onde();if(Math.hypot(x-hero.x,z-hero.z)>LONGE)e.fim()}
  for(let i=vestigios.length-1;i>=0;i--){const v=vestigios[i];if(Math.hypot(v.x-hero.x,v.z-hero.z)>LONGE){vestigios.splice(i,1);v.limpar()}}
}

// tarefas com atraso (restaurar árvore, telhado etc. nas próximas etapas)
const pendentes=[];
function depois(segundos,fn){pendentes.push({t:segundos,fn})}
// só restaura quando o herói está longe ou olhando para outro lado
const olhar=new THREE.Vector3();
function foraDeVista(x,z){if(Math.hypot(x-hero.x,z-hero.z)>45)return true;cam.getWorldDirection(olhar);return(x-cam.position.x)*olhar.x+(z-cam.position.z)*olhar.z<0}
function depoisLonge(segundos,x,z,fn){pendentes.push({t:segundos,fn,quando:()=>foraDeVista(x,z)})}
let antesReacao=0;
const reacoes=mod('reações',()=>t=>{
  const dt=Math.min((t-antesReacao)/1000,.05)||0;antesReacao=t;
  limparLonge();
  tempoFx.value=t/1000;
  avisarIlha();
  for(let i=animados.length-1;i>=0;i--)if(animados[i](dt))animados.splice(i,1);
  for(let i=pendentes.length-1;i>=0;i--)if((pendentes[i].t-=dt)<=0&&(!pendentes[i].quando||pendentes[i].quando()))pendentes.splice(i,1)[0].fn();
});
