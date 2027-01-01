// ===== Colisão do personagem com os itens do mapa =====
// Arquivo: js/12b-collision.js
"use strict";

const HERO_R=.4,STEP=.45,CEL=8,colGrid=new Map();let colPronto=false;
function colAdd(c){const r=c.r!==undefined?c.r:Math.hypot(c.hx,c.hz);
for(let i=Math.floor((c.x-r-1)/CEL);i<=Math.floor((c.x+r+1)/CEL);i++)for(let j=Math.floor((c.z-r-1)/CEL);j<=Math.floor((c.z+r+1)/CEL);j++){const k=i+','+j;if(!colGrid.has(k))colGrid.set(k,[]);colGrid.get(k).push(c)}}
// Lê os objetos da cena uma vez e cria um colisor para cada item pequeno ou médio
function colBuild(){colPronto=true;scene.updateMatrixWorld(true);
const soltos=new Set(props.map(p=>p.m)),M=new THREE.Matrix4(),I=new THREE.Matrix4(),P=new THREE.Vector3(),S=new THREE.Vector3(),C=new THREE.Vector3(),Q=new THREE.Quaternion(),E=new THREE.Euler(),bb=new THREE.Box3();
const visit=o=>{if(o===avatar||o.userData.casa||o.userData.dyn||soltos.has(o))return;
const m=o.material;
if(o.isMesh&&m&&(m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshStandardMaterial)&&!o.userData.grass&&o.userData.n===undefined&&!(m.transparent&&m.opacity<.6)){
const g=o.geometry,t=g.type;if(!/Torus|Plane|Circle|Ring/.test(t)){if(!g.boundingBox)g.computeBoundingBox();
const n=o.isInstancedMesh?o.count:1;
for(let i=0;i<n;i++){M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(i,I);M.multiply(I)}
M.decompose(P,Q,S);E.setFromQuaternion(Q,'YXZ');
const reto=Math.abs(E.x)<.1&&Math.abs(E.z)<.1,redondo=/Cylinder|Cone|Sphere|Octahedron|Icosahedron|Dodecahedron/.test(t);
bb.copy(g.boundingBox).applyMatrix4(M);const y0=bb.min.y,y1=bb.max.y;if(y1-y0<.5)continue;
g.boundingBox.getCenter(C).applyMatrix4(M);
let hx,hz,a=0;
if(reto){const b=g.boundingBox;hx=(b.max.x-b.min.x)/2*Math.abs(S.x);hz=(b.max.z-b.min.z)/2*Math.abs(S.z);a=E.y}else{hx=(bb.max.x-bb.min.x)/2;hz=(bb.max.z-bb.min.z)/2}
if(Math.max(hx,hz)>6)continue;                       // construções grandes já têm colisão própria
const h=at(C.x,C.z);if(y1<h+STEP||y0>h+14)continue;
if(h-groundAt(C.x,C.z)>.5&&y1<h+2)continue;          // dentro de fosso ou canal: não prende quem cai   // rasteiro ou muito alto
const pedra=/Sphere|Octahedron|Icosahedron|Dodecahedron/.test(t); // pedra inclinada também é redonda, para dar para contornar
colAdd(redondo&&(reto||pedra)?{x:C.x,z:C.z,r:(hx+hz)/2*(reto?.85:.7),y0,y1}:{x:C.x,z:C.z,hx,hz,c:Math.cos(a),s:Math.sin(a),y0,y1})}}}
for(const k of o.children)visit(k)};
visit(scene);
for(const t of TREES){const[x,y,z,r,i,n]=t;colAdd({x,z,r,y0:y-1,y1:y+12,i,n,t})}}
// Empurra o herói para fora dos itens; devolve a nova posição e a altura do que está sob os pés
function colide(x,z,y){if(!colPronto)colBuild();let piso=null;
const l=colGrid.get(Math.floor(x/CEL)+','+Math.floor(z/CEL));if(l)for(const o of l){
if(o.n!==undefined&&o.i>=(o.n*[.3,.55,.8][q]|0))continue; // árvore não desenhada nesta qualidade
if(o.t&&o.t.caida)continue; // árvore derrubada por um poder
if(o.y0>y+1.7||y>o.y1+.05&&y-o.y1>3)continue;
const emCima=o.y1<=y+STEP;
if(o.r!==undefined){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),min=o.r+HERO_R;
if(emCima){if(d<o.r&&(piso===null||o.y1>piso))piso=o.y1}
else if(d<min&&d>1e-4){x=o.x+dx/d*min;z=o.z+dz/d*min}}
else{const dx=x-o.x,dz=z-o.z;let a=dx*o.c-dz*o.s,b=dx*o.s+dz*o.c;
if(emCima){if(Math.abs(a)<o.hx&&Math.abs(b)<o.hz&&(piso===null||o.y1>piso))piso=o.y1}
else{const px=o.hx+HERO_R-Math.abs(a),pz=o.hz+HERO_R-Math.abs(b);
if(px>0&&pz>0){if(px<pz)a+=a<0?-px:px;else b+=b<0?-pz:pz;x=o.x+a*o.c+b*o.s;z=o.z-a*o.s+b*o.c}}}}
return[x,z,piso]}
