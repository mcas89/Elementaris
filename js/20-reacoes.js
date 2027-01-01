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
  if(f.k>1)q.sub(c).multiplyScalar(f.k).add(c);
  return q.applyAxisAngle(vet(0,1,0),f.base.yaw).add(f.base.o);
}

// chamada por 19-powers.js logo depois do disparo, com o próprio efeito 'f'
function lancar(f,forca,elemento,maximo){
  const voo=VOO[f.tipo],quedas=QUEDAS[f.tipo];if(!voo&&!quedas)return;
  const golpe={forca,elemento,maximo,forte:forca>=12,ja:new Set()};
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
  if(elemento===0)queimarObjeto(p);
  if(elemento===1)molharObjeto(p);
  if(elemento===3){if(p.molhado)f*=2;faiscas(P.x,P.y,P.z);emissor('raio'+p.m.uuid,()=>[P.x,P.y,P.z],3,o=>arcos(o,1,CUBO))}
  p.v.x+=dir.x*f;p.v.z+=dir.z*f;p.v.y=Math.max(p.v.y,0)+f*(elemento>=2?.9:.5);
  P.y+=.15;p.sleep=false;
}
function atingirArvore(tr,dir,{elemento,forte}){
  const[x,y,z]=tr;
  if(elemento===0)queimarArvore(tr);
  else if(elemento===1){molharArvore(tr);if(forte)derrubar(tr,dir)}
  else if(elemento===2){if(forte)derrubar(tr,dir);else balancar(tr,dir)}
  else{faiscas(x,y+5,z);queimarArvore(tr);if(forte)derrubar(tr,dir)}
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

const VOLTA=20; // segundos até o mapa se restaurar
const animados=[];

// ----- fogo e eletricidade, desenhados com as mesmas partículas dos poderes -----
const ativos=new Map();
const vet=(x,y,z)=>new THREE.Vector3(x,y,z),sorte=a=>(Math.random()-.5)*a;
const corEl=i=>['#ff6a1f','#2f9bff','#b8ffe4','#d9a6ff'][i];
// emite partículas em onde() a cada quadro; tempo = 0 dura até apagar ou se afastar
function emissor(chave,onde,tempo,desenha,aoApagar){
  if(ativos.has(chave)||ativos.size>=24)return;
  const e={onde,vivo:true,t:0,relogio:0};ativos.set(chave,e);
  e.fim=()=>{if(!e.vivo)return;e.vivo=false;ativos.delete(chave);if(aoApagar)aoApagar()};
  animados.push(dt=>{
    if(!e.vivo)return true;
    e.t+=dt;e.relogio+=dt;
    if(e.relogio>.033){e.relogio=0;if(globalThis.efeitos)desenha(vet(...onde()),e.t)}
    if(!tempo||e.t<tempo)return false;e.fim();return true;
  });
}
function chamas(o,tam,larg){
  const ef=efeitos;
  for(let i=0;i<4;i++)ef.P(vet(o.x+sorte(larg.x),o.y+sorte(.2),o.z+sorte(larg.z)),i?corEl(0):'#ffd27a',tam*(.18+Math.random()*.22),.35+Math.random()*.35,[sorte(.3),1+Math.random()*1.4,sorte(.3)]);
  if(Math.random()<.15)ef.P(o,'#ffd27a',.07,1,[sorte(1.5),2+Math.random()*2,sorte(1.5)],1);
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
function acender(chave,onde,tam,aoQueimar,aoApagar){
  emissor(chave,onde,6,(o,t)=>{chamas(o,tam,tam>1?TRONCO:CUBO);if(aoQueimar)aoQueimar(Math.min(1,t/4))},aoApagar);
}
function apagar(chave){const e=ativos.get(chave);if(e){const o=e.onde();e.fim();fumaca(...o)}}
function apagarPerto(x,z,raio){for(const[chave,e]of[...ativos]){const[a,,b]=e.onde();if(Math.hypot(a-x,b-z)<=raio)apagar(chave)}}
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
  depois(10,()=>{if(p.molhado===vez){p.molhado=0;limpar(p)}});
}

// ----- árvores -----
const NADA=new THREE.Matrix4().makeScale(0,0,0);
// troca a instância por uma cópia individual, que pode tombar, balançar ou queimar
function soltarArvore(tr){
  const[,,,,i,,ms]=tr;if(tr.copia)return tr.copia;if(!ms.length)return null;
  const originais=ms.map(m=>{const M=new THREE.Matrix4();m.getMatrixAt(i,M);m.setMatrixAt(i,NADA);m.instanceMatrix.needsUpdate=true;return M});
  const copia=new THREE.Mesh(ms[0].geometry,new THREE.MeshLambertMaterial({vertexColors:true,map:leafTex,alphaTest:.35}));
  copia.userData.dyn=1;originais[0].decompose(copia.position,copia.quaternion,copia.scale);scene.add(copia);
  tr.copia=copia;tr.base=copia.quaternion.clone();
  depois(VOLTA,()=>{apagar('arvore'+tr[0]+','+tr[2]);scene.remove(copia);copia.material.dispose();ms.forEach((m,k)=>{m.setMatrixAt(i,originais[k]);m.instanceMatrix.needsUpdate=true});tr.copia=null;tr.caida=false});
  return copia;
}
function inclinar(tr,dir,angulo){
  const eixo=new THREE.Vector3(dir.z,0,-dir.x).normalize();
  tr.copia.quaternion.setFromAxisAngle(eixo,angulo).multiply(tr.base);
}
function derrubar(tr,dir){
  if(tr.caida||!soltarArvore(tr))return;tr.caida=true;
  let t=0;animados.push(dt=>{t=Math.min(1,t+dt/1.2);inclinar(tr,dir,t*t*1.5);return t>=1});
}
function balancar(tr,dir){
  if(tr.caida||!soltarArvore(tr))return;
  let t=0;animados.push(dt=>{if(tr.caida)return true;t+=dt;inclinar(tr,dir,.45*Math.sin(t*6)*Math.max(0,1-t/2.5));return t>=2.5});
}
function queimarArvore(tr){
  const[x,y,z]=tr,agora=performance.now();if(tr.molhada>agora)return;
  const copia=soltarArvore(tr);if(!copia)return;
  const cor=copia.material.color,carvao=new THREE.Color(0x241a14);
  acender('arvore'+x+','+z,()=>[x,y+(tr.caida?.5:3),z],1.8,k=>cor.setRGB(1,1,1).lerp(carvao,k));
}
function molharArvore(tr){
  apagar('arvore'+tr[0]+','+tr[2]);tr.molhada=performance.now()+10000;
  jorro(tr[0],tr[1]+4,tr[2],'#4aa8ff',30,4,10,.25,.8);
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
      return{x,y,z,k,nx:n[0]-c[0],nz:n[1]-c[1],y0:k.y0,y1:k.y1};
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
}

function baterNaParede(hit,elemento,maximo,dir){
  const y=clamp(hit.y,hit.y0+.3,hit.y1-.2),x=hit.x+hit.nx*.2,z=hit.z+hit.nz*.2,tam=maximo?3:1.8;
  const chave=Math.round(hit.x)+','+Math.round(hit.z),larg={x:.25+Math.abs(hit.nz)*tam*.6,z:.25+Math.abs(hit.nx)*tam*.6};
  marca(hit,y,elemento,tam);
  if(elemento===0){                               // queima até apagar com água ou se afastar
    emissor('parede'+chave,()=>[x,y-.4,z],12,o=>chamas(o,maximo?1.5:1,larg));
  }else if(elemento===3){                         // fica eletrizada do mesmo jeito
    faiscas(x,y,z);
    emissor('choque'+chave,()=>[x,y,z],12,o=>arcos(o,tam*.8,larg));
  }else if(elemento===1){                         // água: respingo e gotejamento curtos
    apagarPerto(hit.x,hit.z,maximo?7:4);
    jorro(x,y,z,corEl(1),maximo?90:45,6,11,.25,.8);jorro(x,y,z,'#e8f7ff',20,5,11,.14,.6);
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
  const m=new THREE.Mesh(geoMarca,new THREE.MeshBasicMaterial({map:textura(golpe.maximo&&elemento>1?4:elemento),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));
  const normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,y+.08,z);m.scale.set(lado,lado,1);m.userData.dyn=1;scene.add(m);
  guardarVestigio(x,z,()=>{scene.remove(m);m.material.dispose()});
  impacto(elemento,vet(x,y+.4,z),tam);
  const larg={x:lado*.6,z:lado*.6},chave='chao'+Math.round(x)+','+Math.round(z);
  if(elemento===0)emissor(chave,()=>[x,y+.1,z],5,o=>chamas(o,.8,larg));
  else if(elemento===3)emissor(chave,()=>[x,y+.2,z],3,o=>arcos(o,.4,larg));
  else if(elemento===1)apagarPerto(x,z,lado+2);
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
let antesReacao=0;
const reacoes=mod('reações',()=>t=>{
  const dt=Math.min((t-antesReacao)/1000,.05)||0;antesReacao=t;
  limparLonge();
  for(let i=animados.length-1;i>=0;i--)if(animados[i](dt))animados.splice(i,1);
  for(let i=pendentes.length-1;i>=0;i--)if((pendentes[i].t-=dt)<=0)pendentes.splice(i,1)[0].fn();
});
