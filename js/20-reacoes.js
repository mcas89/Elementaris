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
// elemento fica reservado para as próximas etapas (queimar, molhar, eletrizar)
function acertar(tipo,pos,dir,forca,elemento,escala=1){
  const a=AREAS[tipo];if(!a)return 0;let total=0;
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
    p.v.x+=ex*forca;p.v.z+=ez*forca;p.v.y=Math.max(p.v.y,0)+forca*.5;
    P.y+=.15;p.sleep=false;total++;
  }
  return total;
}

// tarefas com atraso (restaurar árvore, telhado etc. nas próximas etapas)
const pendentes=[];
function depois(segundos,fn){pendentes.push({t:segundos,fn})}
let antesReacao=0;
const reacoes=mod('reações',()=>t=>{
  const dt=Math.min((t-antesReacao)/1000,.05)||0;antesReacao=t;
  for(let i=pendentes.length-1;i>=0;i--)if((pendentes[i].t-=dt)<=0)pendentes.splice(i,1)[0].fn();
});
