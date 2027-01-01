// ===== Poderes por ilha: força, recarga, aviso e reações =====
// Arquivo: js/21-ilhas.js
"use strict";

// índice em R -> ilha. Elementos: 0 fogo, 1 água, 2 ar, 3 raio
const ILHAS={
  1:{nome:'Ilha das Marés',forte:1,fraco:0},
  2:{nome:'Ilha dos Ventos',forte:2,fraco:3},
  3:{nome:'Ilha das Chamas',forte:0,fraco:1},
  4:{nome:'Ilha da Tempestade',forte:3,fraco:2}
};
function ilhaEm(x,z){for(const n in ILHAS)if(Math.hypot(x-R[n].x,z-R[n].z)<260)return+n;return 0}
function forcaIlha(el){
  const I=ILHAS[ilhaEm(hero.x,hero.z)];
  if(I&&I.forte===el)return{f:1.3,recarga:7000};
  if(I&&I.fraco===el)return{f:.7,recarga:10000};
  return{f:1,recarga:10000};
}

// ----- aviso ao entrar na ilha -----
let ilhaAtual=0,avisoT;
const aviso=document.createElement('div');
aviso.style.cssText='position:fixed;left:50%;top:calc(52px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:5;padding:8px 16px;border-radius:12px;background:rgba(10,18,28,.8);color:#fff;font:600 14px Georgia,serif;text-align:center;pointer-events:none;opacity:0;transition:opacity .5s;max-width:80vw';
document.body.appendChild(aviso);
function avisarIlha(){
  const n=walk?ilhaEm(hero.x,hero.z):0;if(n===ilhaAtual)return;ilhaAtual=n;
  const I=ILHAS[n],el=['Fogo','Água','Ar','Raio'];if(!I){aviso.style.opacity=0;return}
  aviso.textContent=I.nome+': '+el[I.forte]+' mais forte · '+el[I.fraco]+' perde força';
  aviso.style.opacity=1;clearTimeout(avisoT);avisoT=setTimeout(()=>aviso.style.opacity=0,4500);
}

// ----- peças usadas pelas reações -----
// repete 'passo' por alguns segundos
function porTempo(seg,passo,fim){let t=0;animados.push(dt=>{t+=dt;if(t<seg){if(passo)passo(t,dt);return false}if(fim)fim();return true})}
const particula=(p,cor,s,vida,v,grav=0)=>{if(globalThis.efeitos)efeitos.P(p,cor,s,vida,v,grav)};
const vapor=p=>porTempo(2,()=>particula(vet(p.x+sorte(2),p.y+.2,p.z+sorte(2)),'#eef6f8',.7,1.2,[sorte(.6),1.6,sorte(.6)]));
// marca no chão que some sozinha
function selo(p,tex,lado,seg,mat){
  const m=new THREE.Mesh(geoMarca,mat||new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}));
  const x=p.x,z=p.z,y=groundAt(x,z),normal=vet(at(x-.5,z)-at(x+.5,z),1,at(x,z-.5)-at(x,z+.5)).normalize();
  m.quaternion.setFromUnitVectors(vet(0,0,1),normal);m.position.set(x,y+.11,z);m.scale.set(lado,lado,1);m.userData.dyn=1;scene.add(m);
  porTempo(seg,t=>m.material.opacity=Math.min(1,(seg-t)/4),()=>{scene.remove(m);m.material.dispose()});
}
let texBrasa;
function brasaTex(){
  if(texBrasa)return texBrasa;const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');
  for(let i=0;i<9;i++){let x=128,y=128,a=i*.7+sorte(.5);
    for(let k=0;k<6;k++){const nx=x+Math.cos(a)*19,ny=y+Math.sin(a)*19;for(const[larg,cor]of[[12,'rgba(30,8,2,.9)'],[6,'#ff5a10'],[2,'#ffe08a']]){c.strokeStyle=cor;c.lineCap='round';c.lineWidth=larg*(1-k/8);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke()}x=nx;y=ny;a+=sorte(1.1)}}
  return texBrasa=new THREE.CanvasTexture(cv);
}
const arvoresPerto=(x,z,raio,n,fora)=>TREES.filter(t=>t!==fora&&!t.caida&&t[4]<(t[5]*[.3,.55,.8][q]|0)&&Math.hypot(t[0]-x,t[2]-z)<raio)
  .sort((a,b)=>Math.hypot(a[0]-x,a[2]-z)-Math.hypot(b[0]-x,b[2]-z)).slice(0,n);
const salto=(a,b)=>{if(globalThis.efeitos)efeitos.tubo([a,a.clone().lerp(b,.33).add(vet(sorte(3),sorte(3),sorte(3))),a.clone().lerp(b,.66).add(vet(sorte(3),sorte(3),sorte(3))),b],.07,corEl(3),.95,.14)};

// ----- reações: REACOES[ilha][elemento](ponto, árvore atingida ou null) -----
const REACOES={
  3:[ // Chamas
    p=>{selo(p,brasaTex(),8,14);porTempo(6,()=>{if(Math.random()<.5)particula(vet(p.x+sorte(4),groundAt(p.x,p.z)+.2,p.z+sorte(4)),'#ff8a2a',.12,1,[sorte(.5),2,sorte(.5)],-.5)})},
    p=>{vapor(p);for(const[x,y,z,r]of pools)if(Math.hypot(p.x-x,p.z-z)<r+2)selo(vet(p.x,y,p.z),textura(0),3.5,20)},
    p=>porTempo(2.5,()=>{for(let i=0;i<3;i++)particula(vet(p.x+sorte(5),groundAt(p.x,p.z)+.3,p.z+sorte(5)),i?'#6b6460':'#ff8a2a',i?.25:.14,1.4,[sorte(3),1.5+Math.random()*3,sorte(3)])}),
    p=>selo(p,null,4,16,new THREE.MeshPhongMaterial({color:0x2a3038,emissive:0x552a80,specular:0xffffff,shininess:200,map:textura(3),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}))
  ],
  1:[ // Marés
    p=>{vapor(p);apagarPerto(p.x,p.z,4)}, // o fogo dura pouco
    p=>{poca(p.x,p.z,7);porTempo(3,t=>{for(let i=0;i<4;i++){const a=t*7+i*1.57,r=2.6*(1-t/3.4);particula(vet(p.x+Math.cos(a)*r,groundAt(p.x,p.z)+.25+t*.15,p.z+Math.sin(a)*r),i%2?'#4aa8ff':'#e8f7ff',.22,.35,[0,0,0])}})},
    p=>{let prox=0;porTempo(1.8,t=>{if(t<prox)return;prox+=.4;if(globalThis.efeitos)efeitos.choqueOnda(vet(p.x,groundAt(p.x,p.z)+1,p.z),'#9fd8ff',2+t*2);jorro(p.x,groundAt(p.x,p.z)+.4,p.z,'#cfeeff',14,6,9,.18,.6)})},
    p=>{ // corre pela água até o que estiver molhado
      const de=vet(p.x,groundAt(p.x,p.z)+.25,p.z);
      const alvos=[...pocas.filter(m=>m.position.distanceTo(de)<18).map(m=>()=>m.position),...props.filter(o=>o.molhado&&o.m.position.distanceTo(de)<18).map(o=>()=>o.m.position)].slice(0,5);
      porTempo(2.5,()=>{if(Math.random()<.35)for(const a of alvos)salto(de,a().clone());if(Math.random()<.5)arcos(de,.5,{x:4,z:4})})}
  ],
  2:[ // Ventos
    (p,tr)=>{ // o vento leva o fogo para até duas árvores vizinhas, sem continuar
      const vizinhas=arvoresPerto(p.x,p.z,18,2,tr);
      porTempo(1.6,t=>{for(const v of vizinhas){const k=t/1.6;particula(vet(mix(p.x,v[0],k),p.y+3+Math.sin(k*3.14)*2,mix(p.z,v[2],k)),'#ff8a2a',.3,.5,[sorte(1),sorte(1),sorte(1)])}},()=>vizinhas.forEach(queimarArvore))},
    p=>{const bolhas=[...Array(9)].map((_,i)=>{const m=new THREE.Mesh(geoOrbe,matBolha);m.userData.dyn=1;m.position.set(p.x+sorte(3),p.y+sorte(1),p.z+sorte(3));m.scale.setScalar(.14+i%3*.08);scene.add(m);return m});
      porTempo(4,(t,dt)=>bolhas.forEach((m,i)=>{m.position.y+=dt*(1+i%3*.5);m.position.x+=Math.sin(t*3+i)*dt*.8}),()=>bolhas.forEach(m=>{scene.remove(m);jorro(m.position.x,m.position.y,m.position.z,'#d8f2ff',6,3,8,.1,.4)}))},
    p=>porTempo(3,(t,dt)=>{ // miniciclone que ergue caixas
      const g=groundAt(p.x,p.z);for(let i=0;i<12;i++){const h=Math.random()*6,a=t*12+h+i,r=.4+h*.35;particula(vet(p.x+Math.cos(a)*r,g+h,p.z+Math.sin(a)*r),i%2?corEl(2):'#ffffff',.38,.3,[0,1,0])}
      for(const o of props){const P=o.m.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz);if(d>6||!o.m.visible)continue;o.sleep=false;o.base=null;o.v.x+=(-dz/(d||1)*14-dx*3)*dt;o.v.z+=(dx/(d||1)*14-dz*3)*dt;if(P.y<g+4)o.v.y+=34*dt}}),
    p=>{const lado=Math.random()<.5?-1:1;porTempo(.8,t=>{const a=vet(p.x,p.y,p.z),b=vet(p.x+lado*(2+t*7),p.y+t*5,p.z+sorte(3));if(Math.random()<.5)salto(a,b)})} // o raio se desvia
  ],
  4:[ // Tempestade
    p=>{porTempo(3,()=>particula(vet(p.x+sorte(3),p.y+3+sorte(1),p.z+sorte(3)),'#3b3548',1.6,1.2,[sorte(.5),.7,sorte(.5)]));porTempo(4,t=>{if(t>1&&Math.random()<.25)arcos(vet(p.x,p.y+4.5,p.z),2,{x:5,z:5})})},
    p=>{poca(p.x,p.z,5);porTempo(8,()=>{if(Math.random()<.4)arcos(vet(p.x,groundAt(p.x,p.z)+.25,p.z),.25,{x:4.5,z:4.5})})},
    p=>jorro(p.x,p.y,p.z,'#dfe8e4',8,1,0,.4,.5), // o vento se desfaz
    (p,tr)=>{ // salta para árvores e torres próximas
      const de=vet(p.x,p.y+3,p.z),perto=arvoresPerto(p.x,p.z,25,3,tr),alvos=perto.map(t=>vet(t[0],t[1]+5,t[2]));
      for(const s of spires){const t=vet(...s);if(Math.hypot(t.x-p.x,t.z-p.z)<70)alvos.push(t)}
      perto.forEach(t=>eletrocutar(t,vet(t[0]-p.x,0,t[2]-p.z).normalize()));
      porTempo(1.5,()=>{if(Math.random()<.3)for(const a of alvos.slice(0,5))salto(de,a)})}
  ]
};
const recentes=new Map();
function reacaoIlha(elemento,p,tr){
  const n=ilhaEm(p.x,p.z);if(!n)return;
  // um golpe que acerta várias coisas juntas reage uma vez só
  const chave=n+':'+elemento+':'+Math.round(p.x/6)+','+Math.round(p.z/6),agora=performance.now();
  if(recentes.get(chave)>agora)return;recentes.set(chave,agora+2000);
  REACOES[n][elemento](vet(p.x,p.y,p.z),tr||null);
}
