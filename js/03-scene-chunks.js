// ===== Cena Three.js, céu, chunks LOD =====
// Arquivo: js/03-scene-chunks.js
"use strict";

// ===== REFERENCIAIS E CAVERNAS (escavação) =====
function Fr(x,z,a,y){return{x,z,a,y,c:Math.cos(a),s:Math.sin(a),walls:[],floors:[]}}
const loc=(F,x,z)=>[(x-F.x)*F.c-(z-F.z)*F.s,(x-F.x)*F.s+(z-F.z)*F.c],toW=(F,x,z)=>[F.x+x*F.c+z*F.s,F.z-x*F.s+z*F.c];
const CAVES=[[-752,-682,Math.PI/4,34],[-790,-640,Math.PI,14],[640,650,-2.36,14],[-710,650,2.36,14],[780,-560,-1.57,14]].map(([x,z,a,T],i)=>Object.assign(Fr(x,z,a,i?at(x,z):4.2),{T}));
stamp(-640,-260,96,(k,d)=>{const sand={r:.83,g:.76,b:.57};d*=.94+noise((k%N)/6,(k/N|0)/6)*.12;if(d<75){H[k]=4-1.2-9*sm((73-d)/45);wet[k]=1;paint(k,sand,sm((d-40)/25))}else if(d<92&&!wet[k]){H[k]=mix(4.5,H[k],sm((d-80)/12));paint(k,sand,sm((90-d)/8))}});
for(const F of CAVES)stamp(F.x,F.z,120,k=>{const[x,z]=loc(F,k%N*5-1000,(k/N|0)*5-1000);if(Math.abs(x)<68&&z<3&&z>-96)wet[k]=1;if(Math.abs(x)<34&&z<3&&z>-59){H[k]=F.y-.4;wet[k]=1;paint(k,rock,1)}});
// Cabeceiras das pontes da Vila das Marés: aterro em rampa que encosta no tabuleiro e refaz o caminho
{const cell=(x,z)=>Math.round((z+1000)/5)*N+Math.round((x+1000)/5),road=new THREE.Color(R[1].road),L=14;
for(const{w,s,y}of profiles){const W=s.map(([x,z])=>wet[cell(x,z)]&&Math.hypot(x+460,z+460)<330),todo=[];
s.forEach(([x,z],i)=>{if(wet[cell(x,z)])return;let p=0,q=0;for(let d=1;d<=L;d++){if(!p&&W[i-d])p=d;if(!q&&W[i+d])q=d}if(!p&&!q)return;
const h=p&&q?mix(y[i-p]+1,y[i+q]+1,p/(p+q)):mix(y[p?i-p:i+q]+1,at(x,z),sm(((p||q)-1)/L));todo.push([x,z,h-.1])});
for(const[x,z,h]of todo)stamp(x,z,w/2+14,(k,d)=>{if(wet[k]&&d>7)return;H[k]=mix(H[k],h,sm(1-(d-w/2-2)/12));if(d<w/2+2){RD[k]=1;paint(k,road,1)}})}}
// ===== CENA =====
const isMob=typeof navigator!=='undefined'&&((typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches)||/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent||''));
const ren=new THREE.WebGLRenderer({antialias:!isMob,powerPreference:'high-performance'});document.body.prepend(ren.domElement);
const hemi=new THREE.HemisphereLight(0xdcecff,0x4a4232,.75*Math.PI),scene=new THREE.Scene();scene.background=new THREE.Color(0x8fb4c9);
const cam=new THREE.PerspectiveCamera(55,1,1,14000),fog=new THREE.Fog(0x8fb4c9,200,900);
scene.add(hemi);const sun=new THREE.DirectionalLight(0xffe2b5,.8*Math.PI);sun.position.set(-1,1.3,.5);scene.add(sun);
// Texturas procedurais (0 solo/rocha, 1 alvenaria, 2 madeira, 3 água)
const CUT2={value:null},CUT={value:null},lid={value:0},SUN={value:new THREE.Vector3(-1,1.3,.5).normalize()},HZ={value:new THREE.Color()},ZE={value:new THREE.Color()},CL={value:new THREE.Color()};
function tex(m,k){m.userData.k=k;m.onBeforeCompile=s=>{s.uniforms.uK={value:k};s.uniforms.uL=lid;s.uniforms.uSun=SUN;s.uniforms.uCut=CUT;s.uniforms.uCut2=CUT2;
s.vertexShader='attribute float aRd;varying float vRd;varying vec3 vN;varying vec3 vWp;varying float vUp;\n'+s.vertexShader.replace('#include <fog_vertex>',`#include <fog_vertex>
vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;
#endif
vWp=(modelMatrix*wp).xyz;vN=normalize(mat3(modelMatrix)*wn);vUp=vN.y;vRd=aRd;`);
s.fragmentShader=`uniform sampler2D uCut,uCut2;uniform vec3 uSun;varying float vRd;uniform float uL;varying vec3 vN;uniform float uK;varying vec3 vWp;varying float vUp;
float hs(vec3 p){p=fract(p*.3183+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
float nr=1.-smoothstep(60.,350.,length(vWp-cameraPosition));
float t=.76+.28*ns(vWp*.045)+.2*ns(vWp*.3);
if(nr>.01)t+=(ns(vWp*2.2)-.5)*.35*nr;
if(uK<.5){float rk=1.-smoothstep(.6,.85,abs(vUp));t*=1.-rk*.28*step(.5,fract(vWp.y*.22+ns(vWp*.08)*2.));}
else if(uK<1.5){if(nr>.01){vec2 b=vec2((vWp.x*.8+vWp.z*.6)*.9,vWp.y*1.7);b.x+=.5*mod(floor(b.y),2.);t*=1.-max(step(.92,fract(b.x)),step(.86,fract(b.y)))*.35*nr;}}
else if(uK<2.5){if(nr>.01)t*=1.-step(.9,fract((vWp.x+vWp.z)*2.))*.3*nr;t*=.9+.2*ns(vWp*vec3(.6,7.,.6));}
diffuseColor.rgb*=t;
if(uK<-.5){vec2 c2=(vWp.xz+660.)/400.;if(c2.x>0.&&c2.x<1.&&c2.y>0.&&c2.y<1.&&texture2D(uCut2,c2).r>.5)discard;vec2 cu=(vWp.xz-300.)/700.;if(cu.x>0.&&cu.x<1.&&cu.y>0.&&cu.y<1.&&texture2D(uCut,cu).r>.5)discard;vec3 c0=diffuseColor.rgb;
float rk=smoothstep(.12,.34,1.-abs(normalize(vN).y))*(1.-vRd);
float st=ns(vec3(vWp.x*.02,vWp.y*.45+ns(vWp*.06)*3.,vWp.z*.02));
c0=mix(c0,mix(vec3(.23,.21,.19),vec3(.52,.47,.4),st),rk*.85);
float g1=ns(vWp*.11),g2=ns(vWp*.027+7.);
c0*=mix(vec3(1.),mix(vec3(.82,1.05,.75),vec3(1.22,1.08,.72),g2),(1.-rk)*(1.-vRd));
c0=mix(c0,vec3(.3,.22,.13),smoothstep(.62,.8,g1)*.5*(1.-rk));
vec2 p=vWp.xz*1.1;p.x+=.5*mod(floor(p.y),2.);vec2 f=abs(fract(p)-.5);
float joint=smoothstep(.36,.48,max(f.x,f.y))*nr;
c0=mix(c0,c0*(.8+.45*hs(vec3(floor(p),1.)))*(1.-.45*joint),smoothstep(.4,.8,vRd));
diffuseColor.rgb=c0;}
// mapa de normais procedural (calculado só perto da câmera onde nr > 0)
vec3 n0=normalize(vN),n2=n0,sd=uSun;
if(nr>.01){vec3 q=vWp*(uK<.5?.9:uK<1.5?1.7:uK<2.5?3.:2.);float a0=ns(q);vec3 gr=vec3(ns(q+vec3(.15,0,0)),ns(q+vec3(0,.15,0)),ns(q+vec3(0,0,.15)))-a0;
n2=normalize(n0-(gr-n0*dot(gr,n0))*4.);
diffuseColor.rgb*=clamp(1.+(dot(n2,sd)-dot(n0,sd))*1.1*nr,.55,1.45);}`).replace('#include <fog_fragment>',`float ro=clamp((uK<.5?.93:uK<1.5?.8:uK<2.5?.55:.07)*(nr>.01?.85+.3*ns(vWp*.6):1.),.04,1.),gl=1.-ro;
vec3 V=normalize(cameraPosition-vWp),L=uSun;
gl_FragColor.rgb+=vec3(1.,.87,.65)*pow(max(dot(n2,normalize(L+V)),0.),mix(180.,6.,ro))*gl*gl*1.6+vec3(.4,.55,.75)*pow(1.-max(dot(n2,V),0.),5.)*gl*.6;
// sombreamento de relevo no terreno e nas montanhas (plano fica igual)
if(uK<-.5){float sh=max(dot(normalize(vN*vec3(1.,.4,1.)),normalize(vec3(-.6,.55,-.55))),0.);gl_FragColor.rgb*=clamp(1.+(sh-.56)*.95,.45,1.4);}
#ifdef USE_FOG
if(uK<-.5)gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,exp(-max(vWp.y-3.,0.)/13.)*smoothstep(90.,600.,length(vWp-cameraPosition))*.4);
#endif
#include <fog_fragment>`)};return m}
const PAL=[0,[0xb9c8cf,0x9fc0c4,0xd5dde0,0x8aa6c0],[0xeee8d8,0xf3dfc0,0xdde8e0,0xe8d5d0],[0x39302d,0x4a3030,0x56413a,0x2f2b30],[0x3a3d4a,0x4a4f5e,0x333644,0x555b6b]],ROOF=[0,[0x2e5f8a,0x1f7a7a,0x41507a],[0x8aa9b8,0xb5654a,0x6f93a8],[0x8a3a22,0x55201a,0xa8541f],[0x7d86a0,0x3d4668,0x5b4690]];
const kind=c=>PAL.flat().includes(c)&&c?1:[0x7a5a3c,0x8a6a45,0x5a3820,0x6b4a2c,0x5b4330,0x8a5a2a].includes(c)?2:c==0x2f87ad?3:0;
const mats={};const mat=(c,o={})=>mats[c]||(mats[c]=tex(new THREE.MeshLambertMaterial(Object.assign({color:c},o)),kind(c)));
function add(g,c,x,y,z,o){const m=new THREE.Mesh(g,mat(c,o));m.position.set(x,y,z);scene.add(m);return m}
// ===== CHUNKS 200 m com 3 níveis de detalhe (borda rebaixada esconde frestas) =====
const tmat=tex(new THREE.MeshLambertMaterial({vertexColors:true}),-1),chunks=[];
function tile(x0,z0,s){const g=new THREE.PlaneGeometry(1,1,s+2,s+2),p=g.attributes.position,col=[],rd=[];
for(let v=0;v<p.count;v++){const i=v%(s+3),j=v/(s+3)|0,x=x0+clamp(i-1,0,s)*200/s,z=z0+clamp(j-1,0,s)*200/s,skirt=!i||!j||i==s+2||j==s+2;
p.setXYZ(v,x,at(x,z)-(skirt?12:0),z);const k=Math.round((z+1000)/5)*N+Math.round((x+1000)/5);col.push(C[k*3],C[k*3+1],C[k*3+2]);rd.push(RD[k])}
g.setAttribute('aRd',new THREE.Float32BufferAttribute(rd,1));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));// normais tiradas da grade de alturas: iguais dos dois lados da emenda e na borda rebaixada
const nor=g.attributes.normal,nv=new THREE.Vector3();for(let v=0;v<p.count;v++){const x=p.getX(v),z=p.getZ(v);nv.set(at(x-5,z)-at(x+5,z),10,at(x,z-5)-at(x,z+5)).normalize();nor.setXYZ(v,nv.x,nv.y,nv.z)}
g.computeBoundingSphere();const m=new THREE.Mesh(g,tmat);scene.add(m);return m}
// Árvores procedurais: 4 espécies, 2 níveis de detalhe, vento no shader
const d=new THREE.Object3D(),breeze={uW:{value:0},uD:{value:new THREE.Vector3(1,0,.5)}};
const treeMat=new THREE.MeshLambertMaterial({vertexColors:true});
treeMat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,breeze);sh.vertexShader='attribute float aS;uniform float uW;uniform vec3 uD;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
objectNormal.x+=aS*sin(uW*2.6+position.x*1.9+position.z)*.3*uD.z;objectNormal.z+=aS*cos(uW*2.1+position.y*1.7)*.3*uD.z;`).replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
float ph=instanceMatrix[3].x*.07+instanceMatrix[3].z*.05;
float sw=aS*uD.z*(.45+.35*sin(uW*1.7+ph)+.12*sin(uW*4.3+ph*3.+position.y));
transformed.x+=uD.x*sw;transformed.z+=uD.y*sw;transformed.y+=aS*sin(uW*3.+ph+position.x)*.08*uD.z;
#endif`)};
function treeGeo(sp,far){const P=[],Nn=[],Co=[],S=[],UV=[],V3=(x,y,z)=>new THREE.Vector3(x,y,z),c=new THREE.Color();
const push=(g,col,sway,leaf)=>{g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);P.push(x,y,z);Nn.push(n.getX(i),n.getY(i),n.getZ(i));c.set(col).multiplyScalar(leaf?.75+hash(x*3+y,z*3)*.5:.85+hash(x+z,y)*.3);Co.push(c.r,c.g,c.b);S.push(sway*Math.min(1,y/12));if(leaf)UV.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));else UV.push(.04,.04)}};
const limb=(a,b,r0,r1)=>{const v=b.clone().sub(a),g=new THREE.CylinderGeometry(r1,r0,v.length(),far?4:7,1,true);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),v.normalize())));const m=a.clone().add(b).multiplyScalar(.5);g.translate(m.x,m.y,m.z);push(g,0x5b4330,0)};
if(sp>3){const grow=(a,dir,len,w,n)=>{const b=a.clone().addScaledVector(dir,len);limb(a,b,w,w*.6);if(n)for(let k=0;k<(n>2?3:2);k++){const t=hash(n*7+k,sp)*6.283;grow(b,V3(dir.x+Math.cos(t)*.9,dir.y*.55+hash(k,n)*.5,dir.z+Math.sin(t)*.9).normalize(),len*.72,w*.55,n-1)}};
grow(V3(0,-.4,0),V3(sp==4?.18:-.25,1,.1).normalize(),sp==4?4.5:3,sp==4?.75:.55,far?2:3);for(let i=0;i<4;i++){const t=i*1.6;limb(V3(0,.8,0),V3(Math.cos(t)*1.8,-.2,Math.sin(t)*1.8),.3,.06)}
for(let i=0;i<Co.length;i++)Co[i]*=.45;return finish()}
const [h,w,lc,blobs]=[[7,1,0x3f7a35,7],[13,.7,0x2c5c38,6],[8,.8,0x5d8a38,6],[6,1.9,0x35642f,8]][sp];
limb(V3(0,-.5,0),V3(.3,h*.55,.1),w,w*.65);limb(V3(.3,h*.55,.1),V3(-.1,h,-.2),w*.65,w*.3);
if(!far)for(let i=0;i<5;i++){const a=i*1.26;limb(V3(Math.cos(a)*w*.5,1.1,Math.sin(a)*w*.5),V3(Math.cos(a)*w*2.3,-.2,Math.sin(a)*w*2.3),w*.35,.08)}
const n=far?3:blobs;for(let i=0;i<n;i++){const a=i*2.4+sp,u=i/n,q=sp==1?2.2*(1-u)+.3:(sp==2?2+hash(i,sp)*3.5:2+hash(i,sp)*1.8)*(i?1:0),y=sp==1?h*.55+u*h*.75:h+1+(hash(sp,i)-.3)*(sp==2?5:3),end=V3(Math.cos(a)*q*(sp==3?1.5:1),y,Math.sin(a)*q*(sp==3?1.5:1));
if(!far&&i)limb(V3(0,h*(.45+u*.35),0),end,w*.3,.1);
const R0=(sp==1?2.6*(1-u*.55):sp==3?3.1:2.7)*(far?1.3:1),cards=far?7:28,cp=[],cn=[],cu=[];
for(let k=0;k<cards;k++){const h1=hash(k+i*31,sp+1),t=hash(k,i+sp*7)*6.283,yy=hash(i+2,k)*2-1,rr=Math.sqrt(1-yy*yy),o=V3(Math.cos(t)*rr,yy*.75,Math.sin(t)*rr).multiplyScalar(R0*(.45+h1*.6)),half=R0*(far?.8:.48);
const A=V3(Math.cos(t*3+k),h1-.5,Math.sin(t*3+k)).normalize().multiplyScalar(half),Bv=V3(-A.z,(hash(k,i)-.3)*half*2,A.x).normalize().multiplyScalar(half);
const corner=(a,b)=>[o.clone().addScaledVector(A,a).addScaledVector(Bv,b).add(end),.57+a*.43,.57+b*.43],Q=[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)],nv=o.clone();nv.y+=R0*.4;nv.normalize();
for(const q of[0,1,2,0,2,3,0,2,1,0,3,2]){const[pt,a,b]=Q[q];cp.push(pt.x,pt.y,pt.z);cn.push(nv.x,nv.y,nv.z);cu.push(a,b)}}
const g=new THREE.BufferGeometry();for(const[k,a,m]of[['position',cp,3],['normal',cn,3],['uv',cu,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,m));push(g,lc,1,true)}
return finish();function finish(){const g=new THREE.BufferGeometry();for(const[k,a,m]of[['position',P,3],['normal',Nn,3],['color',Co,3],['aS',S,1],['uv',UV,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,m));return g}}
const leafTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,224,32,32);
for(let i=0;i<170;i++){const a=hash(i,1)*6.283,q=Math.sqrt(hash(i,2))*92,v=170+hash(i,3)*85|0;c.save();c.translate(146+Math.cos(a)*q,110+Math.sin(a)*q);c.rotate(a+hash(i,4)*2);c.fillStyle=`rgb(${v},${v},${v})`;c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(0,-9,15,0);c.quadraticCurveTo(0,9,-15,0);c.fill();c.restore()}
const t=new THREE.CanvasTexture(cv);t.anisotropy=4;return t})();
treeMat.map=leafTex;treeMat.alphaTest=.35;
const leafDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.35});
const species=[0,1,2,3,4,5].map(i=>[treeGeo(i,false),treeGeo(i,true)]);
const TREES=[];
for(let cz=-1000;cz<1000;cz+=200)for(let cx=-1000;cx<1000;cx+=200){const list=[];
for(let n=0;n<130;n++){const x=cx+hash(cx+n,cz)*200,z=cz+hash(cz-n,cx+7)*200,k=Math.round((z+1000)/5)*N+Math.round((x+1000)/5),h=at(x,z);
if(wet[k]||roadW[k]>.04||h>100||noise(x/110,z/110)<.42||(x>300&&z>300&&n%5)||R.some(r=>Math.hypot(x-r.x,z-r.z)<r.s*.6))continue;if(TEMPLES.every(t=>Math.hypot(t.x-x,t.z-z)>t.r+4))list.push([x,h,z,.6+hash(x,z)*.9])}
const trees=[];species.forEach((geos,sp)=>{const burnt=cx>=200&&cz>=200,own=list.filter(p=>Math.hypot(p[0]-720,p[2]-720)>190&&(burnt?4+(hash(p[0],p[2])*2|0):hash(p[0],p[2])*4|0)==sp);if(!own.length)return;
const ms=[]; // malhas desta espécie, para os poderes poderem derrubar uma árvore
own.forEach(([x,y,z,sc],i)=>TREES.push([x,y,z,[.8,.55,.65,1.4,.6,.45][sp]*sc,i,own.length,ms]));
geos.forEach((src,lv)=>{const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(cx+100,60,cz+100),200);
const m=new THREE.InstancedMesh(g,treeMat,own.length),tint=new THREE.Color(0xffffff);own.forEach(([x,y,z,sc],i)=>{d.position.set(x,y,z);d.rotation.y=hash(z,x)*6.3;d.scale.set(sc*(.85+hash(x,x)*.3),sc,sc*(.85+hash(z,z)*.3));d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,tint)});
m.customDepthMaterial=leafDepth;m.userData={n:own.length,near:!lv};m.visible=!!lv;scene.add(m);trees.push(m);ms.push(m)})});
chunks.push({x:cx+100,z:cz+100,n:list.length,trees,lod:[tile(cx,cz,40),tile(cx,cz,20),tile(cx,cz,10)]})}
// Água e cachoeira
const water={transparent:true,opacity:.8,side:THREE.DoubleSide};
// Água: reflexo planar + refração
const wu={tRef:{value:null},tRfr:{value:null},uM:{value:new THREE.Matrix4()},uRes:{value:new THREE.Vector2(1,1)},uTm:{value:0},uOn:{value:0},uLv:{value:0},uF:{value:new THREE.Vector2(1e5,2e5)},uSun:SUN,uSky:HZ};
const wmat=new THREE.ShaderMaterial({uniforms:wu,transparent:true,side:THREE.DoubleSide,vertexShader:'uniform mat4 uM;varying vec3 vW;varying vec4 vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=uM*w;gl_Position=projectionMatrix*viewMatrix*w;}',
fragmentShader:`uniform sampler2D tRef,tRfr;uniform vec2 uRes,uF;uniform float uTm,uOn,uLv;uniform vec3 uSun,uSky;varying vec3 vW;varying vec4 vR;
void main(){vec2 w=vec2(sin(vW.x*.7+uTm*2.)+sin(vW.z*1.3-uTm*1.7),cos(vW.z*.8+uTm*1.9)+sin((vW.x+vW.z)*.9+uTm))*.5;
vec3 V=normalize(cameraPosition-vW),n=normalize(vec3(w.x*.12,1.,w.y*.12)),sky=uSky,deep=vec3(.06,.3,.38)*(.25+sky.g);
float fr=clamp(.06+.94*pow(1.-max(dot(V,n),0.),4.),0.,.9),al=.82;vec3 rf=sky,bg=vec3(.18,.52,.67);
if(uOn>.5){bg=mix(texture2D(tRfr,gl_FragCoord.xy/uRes+w*.008).rgb*vec3(.65,.9,.95),deep,.3);al=1.;if(abs(vW.y-uLv)<1.5)rf=texture2D(tRef,vR.xy/vR.w+w*.012).rgb;}
vec3 c=mix(bg,rf,fr)+vec3(1.,.85,.6)*pow(max(dot(n,normalize(V+uSun)),0.),200.);
gl_FragColor=vec4(mix(c,sky,smoothstep(uF.x,uF.y,length(cameraPosition-vW))),al);}`});
mats[0x2f87ad]=wmat;
for(const[w,p]of RIVERS){const s=samples(p,10),pos=[],ix=[];s.forEach(([x,z,l],i)=>{const a=s[Math.max(0,i-1)],b=s[Math.min(s.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1,ox=-dz/n*(w/2+2),oz=dx/n*(w/2+2);
pos.push(x+ox,l-.5,z+oz,x-ox,l-.5,z-oz);if(i){const q=i*2;ix.push(q-2,q-1,q,q-1,q+1,q)}});
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,0x2f87ad,0,0,0,water)}
for(const[x,z,r,l]of LAKES)add(new THREE.CircleGeometry(r+3,32).rotateX(-Math.PI/2),0x2f87ad,x,l-.5,z,water);
{const pos=[],ix=[];flow.forEach(([x,z,y],i)=>{const a=flow[Math.max(0,i-1)],b=flow[Math.min(flow.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1,ox=-dz/n*9,oz=dx/n*9;pos.push(x+ox,y-1,z+oz,x-ox,y-1,z-oz);if(i){const q=i*2;ix.push(q-2,q-1,q,q-1,q+1,q)}});
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();add(g,0xff5a10,0,0,0,{emissive:0xc03a00,side:THREE.DoubleSide})}
// Pontes onde estrada cruza água
for(const{w,s,y}of profiles)s.forEach(([x,z],i)=>{const k=Math.round((z+1000)/5)*N+Math.round((x+1000)/5);if(wet[k]){const n=s[i+1]||s[i-1],m=add(new THREE.BoxGeometry(w,2,7),0x9a978e,x,y[i],z);m.rotation.y=Math.atan2(n[0]-x,n[1]-z);decks.push([x,z,w/2+3,y[i]+1])}});
