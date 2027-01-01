// ===== Reações do mapa aos poderes =====
// Arquivo: js/20-reacoes.js
"use strict";

// alcance = até onde vai à frente (m); meia = meia largura; abre = quanto a largura cresce por metro
// centro/raio = área circular à frente do herói
const AREAS={
  bola:{alcance:10,meia:1},        esfera:{alcance:10,meia:1.2},   raios:{alcance:10,meia:1},
  canhao:{alcance:10,meia:1.6},    torre:{alcance:10,meia:2},      rajada:{alcance:10,meia:.6,abre:.18},
  onda:{alcance:10,meia:1.8},      tsunami:{alcance:11,meia:2.8},
  meteoros:{centro:3.5,raio:2.5},  ceu:{centro:4,raio:3}
};

// pos = pés do herói, dir = direção (unitária, no plano), forca = velocidade dada ao objeto
// elemento: 0 fogo, 1 água, 2 ar, 3 raio (mesma ordem de EL em 19-efeitos-literal.js)
const EMPURRAO=[.7,1,1.8,.6];
function acertar(tipo,pos,dir,forca,elemento,escala=1){
  const a=AREAS[tipo];if(!a)return 0;let total=0;
  const forte=forca>=12;                                // poder 3 (ou poder 2 bem carregado)
  for(const p of props){
    const P=p.m.position,dx=P.x-pos.x,dz=P.z-pos.z;
    if(Math.abs(P.y-pos.y-1)>3)continue;                 // muito acima ou abaixo
    let ex=dir.x,ez=dir.z;                               // direção do empurrão
    if(a.raio){
      const cx=dx-dir.x*a.centro,cz=dz-dir.z*a.centro,d=Math.hypot(cx,cz);
      if(d>a.raio*escala+p.r)continue;
      if(d>.1){ex=cx/d;ez=cz/d}                          // explosão: joga para fora do centro
    }else{
      const frente=dx*dir.x+dz*dir.z,lado=Math.abs(dx*dir.z-dz*dir.x);
      if(frente<0||frente>a.alcance*escala+p.r||lado>a.meia*escala+(a.abre||0)*frente+p.r)continue;
    }
    let f=forca*EMPURRAO[elemento];
    if(elemento===0)queimarObjeto(p);
    if(elemento===1)molharObjeto(p);
    if(elemento===3){if(p.molhado)f*=2;faiscas(P.x,P.y,P.z)}   // molhado conduz melhor
    p.v.x+=ex*f;p.v.z+=ez*f;p.v.y=Math.max(p.v.y,0)+f*(elemento===2||elemento===3?.9:.5);
    P.y+=.15;p.sleep=false;total++;
  }
  // árvores: cada elemento reage de um jeito
  for(const tr of TREES){
    const[x,y,z,r,i,n]=tr;
    if(tr.caida||i>=(n*[.3,.55,.8][q]|0)||Math.abs(y-pos.y)>6)continue;
    if(naArea(a,pos,dir,x,z,r,escala)){
      total++;
      if(elemento===0)queimarArvore(tr);
      else if(elemento===1){molharArvore(tr);if(forte)derrubar(tr,dir)}
      else if(elemento===2){if(forte)derrubar(tr,dir);else balancar(tr,dir)}
      else{faiscas(x,y+5,z);queimarArvore(tr);if(forte)derrubar(tr,dir)}
    }
  }
  // casas e paredes: quebra no ponto de impacto
  const raio=(a.raio||2.2)*escala*Math.sqrt(forca/9);
  const alvo=a.raio?{x:pos.x+dir.x*a.centro,z:pos.z+dir.z*a.centro}:primeiraParede(pos,dir,a.alcance*escala);
  if(alvo){
    if(elemento===1)apagarPerto(alvo.x,alvo.z,raio+3);
    if(elemento===3)faiscas(alvo.x,pos.y+2,alvo.z);
    // fogo e raio sempre danificam; água e ar só com poder forte
    if(elemento===0||elemento===3||forte)total+=quebrar(alvo.x,alvo.z,pos.y,elemento===3?raio*.6:raio,dir);
    if(elemento===0)for(let k=-1;k<=1;k++){const q=alvo.x+dir.z*k,w=alvo.z-dir.x*k;acender('casa'+Math.round(q)+','+Math.round(w),()=>[q,pos.y+.8+Math.abs(k)*.6,w],1.2)}
  }
  return total;
}

function naArea(a,pos,dir,x,z,r,escala){
  const dx=x-pos.x,dz=z-pos.z;
  if(a.raio)return Math.hypot(dx-dir.x*a.centro,dz-dir.z*a.centro)<=a.raio*escala+r;
  const frente=dx*dir.x+dz*dir.z,lado=Math.abs(dx*dir.z-dz*dir.x);
  return frente>=0&&frente<=a.alcance*escala+r&&lado<=a.meia*escala+(a.abre||0)*frente+r;
}

const VOLTA=20; // segundos até o mapa se restaurar
const animados=[];

// ----- fogo -----
const fogos=new Map(),matChama=[0xff5a10,0xff9a20,0xffd040].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false}));
const geoChama=new THREE.ConeGeometry(.35,1,6);
// onde() devolve [x,y,z] a cada quadro, para a chama acompanhar o objeto
function acender(chave,onde,tam,aoQueimar,aoApagar){
  if(fogos.has(chave)||fogos.size>=30)return;
  const g=new THREE.Group();g.userData.dyn=1;scene.add(g);
  for(let i=0;i<5;i++)g.add(new THREE.Mesh(geoChama,matChama[i%3]));
  const fim=()=>{scene.remove(g);fogos.delete(chave);if(aoApagar)aoApagar()};
  const f={onde,fim,t:0,vivo:true};fogos.set(chave,f);
  animados.push(dt=>{
    if(!f.vivo)return true;
    f.t+=dt;const[x,y,z]=onde();g.position.set(x,y,z);
    g.children.forEach((c,i)=>{const s=tam*(.7+.4*Math.sin(f.t*11+i*2));c.position.set(Math.cos(i*1.3)*tam*.4,s*.5+(i%3)*.15,Math.sin(i*1.3)*tam*.4);c.scale.set(s,s*1.5,s)});
    if(aoQueimar)aoQueimar(Math.min(1,f.t/4));
    if(f.t<6)return false;f.vivo=false;fim();return true;
  });
}
function apagar(chave){const f=fogos.get(chave);if(f){f.vivo=false;f.fim();fumaca(...f.onde())}}
function apagarPerto(x,z,raio){for(const[chave,f]of[...fogos]){const[a,,b]=f.onde();if(Math.hypot(a-x,b-z)<=raio)apagar(chave)}}

// partículas soltas: fumaça e faíscas
function particulas(x,y,z,cor,n,vel,gravidade,vida){
  for(let i=0;i<n;i++){
    const m=add(B(.14,.14,.14),cor,x,y,z,{emissive:cor});m.userData.dyn=1;
    const v=new THREE.Vector3((Math.random()-.5)*vel,Math.random()*vel*.6,(Math.random()-.5)*vel);let t=vida*(.6+Math.random()*.6);
    animados.push(dt=>{v.y-=gravidade*dt;m.position.addScaledVector(v,dt);if((t-=dt)>0)return false;scene.remove(m);return true});
  }
}
function faiscas(x,y,z){particulas(x,y,z,0xd9a6ff,10,8,12,.45)}
function fumaca(x,y,z){particulas(x,y+.5,z,0xb8c4cc,8,2,-1.5,1.2)}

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
  particulas(tr[0],tr[1]+4,tr[2],0x4aa8ff,8,3,14,.8);
}

// ----- casas e paredes -----
// distância no plano até a parede k da construção F
function distParede(F,k,x,z){const[a,b]=loc(F,x,z);return Math.hypot(Math.max(0,Math.abs(a-k.x)-k.hw),Math.max(0,Math.abs(b-k.z)-k.hd))}
function primeiraParede(pos,dir,alcance){
  const perto=frames.filter(F=>Math.hypot(F.x-pos.x,F.z-pos.z)<alcance+40);
  for(let d=.5;d<=alcance;d+=.4){
    const x=pos.x+dir.x*d,z=pos.z+dir.z*d;
    for(const F of perto)for(const k of F.walls)
      if(k.on&&k.y1>pos.y+.5&&k.y0<pos.y+3&&distParede(F,k,x,z)<.3)return{x,z};
  }
  return null;
}

const quebradas=new Set(),caixaGrupo=new WeakMap(),cx=new THREE.Box3(),mi=new THREE.Matrix4();
function quebrar(x,z,chao,raio,dir){
  const ponto=new THREE.Vector3(x,chao+1.5,z),esconder=[];
  scene.updateMatrixWorld();
  for(const g of scene.children){
    if(!g.userData.casa)continue;
    let limite=caixaGrupo.get(g);
    if(!limite)caixaGrupo.set(g,limite=new THREE.Box3().setFromObject(g));
    if(limite.distanceToPoint(ponto)>raio+2)continue;
    for(const m of g.children){
      if(!m.isMesh||m.userData.dyn)continue;
      const n=m.isInstancedMesh?m.count:1;
      if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
      for(let i=0;i<n;i++){
        mi.copy(m.matrixWorld);
        const local=new THREE.Matrix4();
        if(m.isInstancedMesh){m.getMatrixAt(i,local);mi.multiply(local)}
        cx.copy(m.geometry.boundingBox).applyMatrix4(mi);
        if(cx.isEmpty()||cx.max.y<chao+.6||cx.min.y>chao+12)continue;   // poupa o piso
        const dx=Math.max(cx.min.x-x,0,x-cx.max.x),dz=Math.max(cx.min.z-z,0,z-cx.max.z);
        if(Math.hypot(dx,dz)>raio)continue;
        const chave=m.uuid+':'+i;if(quebradas.has(chave))continue;
        const cor=m.material.color?m.material.color.getHex():0x999999;
        esconder.push({m,i,local,chave,cor,c:cx.getCenter(new THREE.Vector3())});
      }
    }
  }
  if(!esconder.length)return 0;
  for(const p of esconder){
    quebradas.add(p.chave);
    if(p.m.isInstancedMesh){p.m.setMatrixAt(p.i,NADA);p.m.instanceMatrix.needsUpdate=true}else p.m.visible=false;
  }
  const paredes=[];
  for(const F of frames){
    if(Math.hypot(F.x-x,F.z-z)>60)continue;
    for(const k of F.walls)if(k.on&&k.y1>chao+.6&&k.y0<chao+12&&distParede(F,k,x,z)<=raio){k.on=false;paredes.push(k)}
  }
  destrocos(esconder.slice(0,24),dir);
  depois(VOLTA,()=>{
    for(const p of esconder){
      quebradas.delete(p.chave);
      if(p.m.isInstancedMesh){p.m.setMatrixAt(p.i,p.local);p.m.instanceMatrix.needsUpdate=true}else p.m.visible=true;
    }
    for(const k of paredes)k.on=true;
  });
  return esconder.length;
}

function destrocos(pecas,dir){
  for(const{c,cor}of pecas){
    const m=add(B(.45,.45,.45),cor,c.x,c.y,c.z);m.userData.dyn=1;
    const v=new THREE.Vector3(dir.x*4+(Math.random()-.5)*5,2+Math.random()*4,dir.z*4+(Math.random()-.5)*5);
    let vida=2;
    animados.push(dt=>{v.y-=20*dt;m.position.addScaledVector(v,dt);m.rotation.x+=dt*6;m.rotation.z+=dt*4;
      const g=at(m.position.x,m.position.z)+.22;if(m.position.y<g){m.position.y=g;v.set(0,0,0)}
      if((vida-=dt)>0)return false;scene.remove(m);return true});
  }
}

// tarefas com atraso (restaurar árvore, telhado etc. nas próximas etapas)
const pendentes=[];
function depois(segundos,fn){pendentes.push({t:segundos,fn})}
let antesReacao=0;
const reacoes=mod('reações',()=>t=>{
  const dt=Math.min((t-antesReacao)/1000,.05)||0;antesReacao=t;
  for(let i=animados.length-1;i>=0;i--)if(animados[i](dt))animados.splice(i,1);
  for(let i=pendentes.length-1;i>=0;i--)if((pendentes[i].t-=dt)<=0)pendentes.splice(i,1)[0].fn();
});
