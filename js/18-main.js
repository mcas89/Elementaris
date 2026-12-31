// ===== Padrões elementais, otimização e bootstrap =====
// Arquivo: js/18-main.js
"use strict";

// ===== PADRÃO ELEMENTAL: água, cristal e chama compartilhados =====
const padrao=mod('padrão elemental',()=>{
const VS='varying vec3 vW;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\nvec4 w=modelMatrix*p;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
const agua=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{wt,uHz:HZ},vertexShader:VS,fragmentShader:`uniform float wt;uniform vec3 uHz;varying vec3 vW;
void main(){vec2 p=vW.xz;float a=sin(p.x*.9+wt*1.7+sin(p.y*.6+wt)),b=sin(p.y*1.3-wt*2.1+sin(p.x*.8)),c=sin((p.x+p.y)*2.7+wt*3.);
vec3 n=normalize(vec3(a*.12+c*.05,1.,b*.12+c*.05)),v=normalize(cameraPosition-vW);float f=pow(1.-abs(dot(n,v)),3.);
vec3 col=mix(vec3(.02,.2,.28),vec3(.1,.48,.55),.5+.25*a*b);col=mix(col,uHz,clamp(.12+f,0.,.85));
col+=pow(max(dot(reflect(-v,n),normalize(vec3(.4,.8,.3))),0.),60.)*.7+smoothstep(.85,1.,a*c)*.18;gl_FragColor=vec4(col,.72+f*.25);}`});
const cristal=sh=>{sh.vertexShader='varying vec3 vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');
sh.fragmentShader='varying vec3 vP;\n'+sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);vec3 q=vP*4./max(1.,length(vP));
float veio=sin(q.x*3.+sin(q.y*2.))*sin(q.y*4.+q.z*3.);
gl_FragColor.rgb=gl_FragColor.rgb*(.82+.18*veio)+(diffuse*.6+.25)*fr+pow(max(veio,0.),14.)*.35;gl_FragColor.a=mix(gl_FragColor.a,1.,fr);`)};
const novos=new Map();let lastP=-1;
return ()=>{if(scene.children.length===lastP)return;lastP=scene.children.length;scene.traverse(o=>{const m=o.material;if(!o.isMesh||!m||m.isShaderMaterial||!m.color)return;
if(m.isMeshLambertMaterial&&m.color.getHex()==0x2f87ad){o.material=agua;return}
const gema=o.geometry.type=='OctahedronGeometry',vidro=m.isMeshPhongMaterial&&m.flatShading&&m.transparent;
if(!(gema||vidro)||m.userData.cr)return;
let n=vidro?m:novos.get(m);
if(!n){n=new THREE.MeshPhongMaterial({color:m.color,emissive:m.emissive&&m.emissive.getHex()?m.emissive:m.color.clone().multiplyScalar(.25),specular:0xffffff,shininess:140,flatShading:true});novos.set(m,n)}
if(!n.userData.cr){n.userData.cr=1;n.onBeforeCompile=cristal;n.needsUpdate=true}o.material=n})}});
// ===== OTIMIZAÇÃO: alcance dos efeitos, resolução dinâmica e qualidade inicial =====
if(typeof navigator!=='undefined'&&(isMob||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=2)){q=0;$('q').value='0'}
const otim=mod('otimização',()=>{let n=0,t0=0;const minEsc=isMob?.85:.9;return t=>{globalThis.alcance=walk?[360,850,1500][q]:2500;n++;
if(t-t0>2000){const fps=n*1000/(t-t0);if(t0){if(fps<26&&escala>minEsc){escala=Math.max(minEsc,escala-.1);size()}else if(fps>52&&escala<1){escala=Math.min(1,escala+.1);size()}}t0=t;n=0}}});
size();full();requestAnimationFrame(frame);
