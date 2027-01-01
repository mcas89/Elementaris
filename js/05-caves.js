// ===== Cavernas =====
// Arquivo: js/05-caves.js
"use strict";

// ===== MÓDULO: cavernas (C baú, * cristal, L alavanca, D porta secreta, ~ lago) =====
const MAP=['#########','#C.*#*L.#','#...#...#','##D##.###','#*......#','#.##.##~#','#..#..~~#','####.####'];
CAVES.forEach((F,n)=>{const g=group(F),T=F.T;let secret;F.cave=true;F.in=(x,z)=>Math.abs(x)<31.5&&z<-1&&z>-56;F.floors.push((x,z)=>Math.abs(x)<31.5&&z<=0&&z>-56?0:null);
MAP.forEach((row,j)=>[...row].forEach((t,i)=>{const x=(i-4)*7,z=-(7-j)*7-3.5;if(t=='#'){part(F,g,7,T,7,(i+j)%2?0x55504a:0x49453f,x,T/2,z,true);return}
part(F,g,7,.4,7,0x2e2b28,x,-.2,z);part(F,g,7,T-10,7,0x3c3935,x,(T+10)/2,z);
if(n==0&&(i+j)%2)part(F,g,1.6,.5,1.6,0x3f8a52,x+2.5,.2,z-2.5);
if(t=='~')part(F,g,7,.1,7,0x2f87ad,x,.05,z,false,{emissive:0x0a3040});
if(t=='*'){const m=new THREE.Mesh(gem(1.1),mat(0x55b8ff,{emissive:0x1a60c0}));m.position.set(x,1.4,z);m.scale.y=1.8;g.add(m);item(F,x,0,z,()=>m.visible?'Coletar cristal':'',()=>{m.visible=false;say('Cristais coletados: '+ ++got)})}
if(t=='C')chest(F,g,x,0,z,n?'Você encontrou minérios raros.':'Artefato antigo: a Pérola das Marés!');
if(t=='D'){secret=part(F,g,7,10,1.5,0x514c45,x,5,z,true);secret.userData.dyn=1}
if(t=='L'){const l=part(F,g,.3,2,.3,0xe0b13c,x,1,z);l.rotation.z=.6;l.userData.dyn=1;item(F,x,0,z,()=>secret.visible?'Puxar alavanca':'',()=>{l.rotation.z=-.6;secret.visible=false;secret.wall.on=false;say('Uma passagem de pedra se abriu.')})}}));instance(g);frames.push(F)});
const wt={value:0},uOpen={value:0};
function fall(w,h,open){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,24,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{wt,uOpen:open?uOpen:{value:0},S:{value:new THREE.Vector2(w,h)}},
vertexShader:'uniform float wt;uniform vec2 S;varying vec2 v;void main(){v=uv;vec3 p=position;float f=1.-uv.y;p.x*=1.+f*f*.35+sin(uv.y*13.+uv.x*4.)*.05;p.z+=f*f*2.6+sin(uv.x*17.)*.5*f+sin(p.x*1.7+wt*3.)*.25+sin(p.y*.9+wt*9.+p.x)*.18;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
fragmentShader:`uniform float wt,uOpen;uniform vec2 S;varying vec2 v;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){vec2 p=v*S;float fl=pow(1.-v.y,.5)*S.y*.5;
float a=ns(vec2(p.x*1.6,p.y*.22+wt*3.2+fl*.1)),b=ns(vec2(p.x*4.+9.,p.y*.5+wt*6.)),foam=smoothstep(.55,.9,a*.6+b*.5)+smoothstep(.25,0.,v.y)*b+smoothstep(.95,1.,v.y);
vec3 c=mix(vec3(.16,.45,.58),vec3(.95,.99,1.),clamp(foam,0.,1.));
float al=(.45+.3*a+.4*foam)*smoothstep(0.,.08+.1*ns(vec2(p.y*.4+wt*4.,1.)),min(v.x,1.-v.x));
float st=ns(vec2(p.x*.9,p.y*.06+wt*.5))*.65+ns(vec2(p.x*2.7+5.,p.y*.14+wt*1.7))*.35;al*=mix(smoothstep(.28,.52,st),1.,smoothstep(.85,1.,v.y)*.8);c*=.82+.36*st;
al*=1.-uOpen*(1.-smoothstep(.8,1.15,length(vec2((v.x-.5)*S.x/4.5,p.y/10.))));
gl_FragColor=vec4(c,clamp(al,0.,.95));}`}));return m}
// Cachoeira secreta: cortina atravessável, patamar e rampa
const W=CAVES[0],wg=group(W),curtain={transparent:true,opacity:.6,side:THREE.DoubleSide},drops=[];
for(const[z,k]of[[1.8,1],[2.5,.8]]){const m=fall(20*k,37,true);m.position.set(0,17,z);wg.add(m)}part(W,wg,24,.2,17,0x2f87ad,0,35.3,-6.5);
{const rock=new THREE.MeshPhongMaterial({color:0x3f423c,specular:0x8899aa,shininess:60,flatShading:true}),im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),rock,70),o=new THREE.Object3D();
for(let i=0;i<70;i++){const e=i%2?1:-1,low=i<30,x=e*(low?10.5+hash(i,1)*9:10+hash(i,2)*4),y=low?hash(i,3)*2-2:hash(i,4)*36,z=low?2+hash(i,5)*18:.5+hash(i,6)*2,v=1+hash(i,7)*2.2;o.position.set(x,y,z);o.rotation.set(i,i*2,i*3);o.scale.set(v,v*.75,v);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;wg.add(im);
const[px,pz]=toW(W,0,19);add(new THREE.CircleGeometry(17,32).rotateX(-Math.PI/2),0x2f87ad,px,3.45,pz)}
part(W,wg,18,1,6,0x6a665e,0,-.5,3);part(W,wg,18,1,12.8,0x6a665e,0,-2.75,12).rotation.x=.359;
W.floors.push((x,z)=>Math.abs(x)<9&&z>0&&z<18?(z<6?0:-(z-6)*.375):null);
const pass=(z,msg)=>{const[x,q]=toW(W,0,z);hero.set(x,W.y,q);yaw=W.a+(z<0?0:Math.PI);say(msg)};
item(W,0,0,8,()=>loc(W,hero.x,hero.z)[1]>0?'Entrar na passagem':'',()=>pass(-10,'Você atravessou a cachoeira.'),14);
item(W,0,0,-8,()=>loc(W,hero.x,hero.z)[1]<=0?'Sair da passagem':'',()=>pass(9,'De volta à cachoeira.'),7);
// Montanhas que envolvem as cavernas: topo irregular + paredão com a boca
const mmat=tex(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),-1);
CAVES.forEach((F,n)=>{const M=(x,z)=>{const[a,b]=toW(F,x,z),d=Math.hypot(Math.max(0,Math.abs(x)-32),Math.max(0,-57-z));let h=mix(F.y+F.T+3+fbm(a*5,b*5)*9+noise(a/11,b/11)*7,at(a,b)-1.5,sm(d/36));if(!n)h=Math.min(h,mix(F.y+F.T+.5,h,sm((Math.abs(x)-12)/10)));return h};
F.mound=(x,z)=>z>0||z<-96||Math.abs(x)>68?null:M(x,z);
const pos=[],col=[],c=new THREE.Color();
const v=(x,y,z)=>{const[a,b]=toW(F,x,z);pos.push(a,y,b);c.copy(y>F.y+F.T+7?grass:rock).multiplyScalar(.8+hash(x,y+z)*.35);col.push(c.r,c.g,c.b)};
const quad=(a,b,d,e)=>{for(const p of[a,b,d,b,e,d])v(...p)};
const xs=[];for(let x=-68;x<=-8;x+=4)xs.push(x);xs.push(-3.5,0,3.5);for(let x=8;x<=68;x+=4)xs.push(x);
for(let i=0;i<xs.length-1;i++){const a=xs[i],b=xs[i+1];
for(let z=0;z>-96;z-=4){const P=(x,q)=>[x,M(x,q),q];quad(P(a,z),P(b,z),P(a,z-4),P(b,z-4))}
const open=Math.abs(a+b)<7,P=(x,t)=>{const lo=open?F.y+(x?7.5:9.5):at(...toW(F,x,1))-2,hi=Math.max(lo,M(x,0));return[x,mix(lo,hi,t),t>.99?0:.3+hash(x,t*9)*1.2]};
for(let j=0;j<5;j++)quad(P(a,j/5),P(b,j/5),P(a,(j+1)/5),P(b,(j+1)/5))}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();scene.add(new THREE.Mesh(g,mmat))});
// Céu procedural de alto alcance e nuvens por ray marching
const uT={value:0},uSt={value:14};
const NZ=`uniform float uT,uSt;uniform vec3 uSun,uHz,uZe,uCl;varying vec3 vP;
float hs(vec3 p){p=fract(p*.3183+.1)*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return .57*ns(p)+.29*ns(p*2.1)+.14*ns(p*4.3);}`;
function volume(geo,body,o){const m=new THREE.Mesh(geo,new THREE.ShaderMaterial(Object.assign({uniforms:{uT,uSt,uSun:SUN,uHz:HZ,uZe:ZE,uCl:CL},vertexShader:'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:NZ+'void main(){vec3 d=normalize(vP-cameraPosition);'+body+'}',side:THREE.BackSide,depthWrite:false},o)));scene.add(m);return m}
const sky=volume(new THREE.SphereGeometry(9000,24,16),`
vec3 c=mix(uHz,uZe,pow(max(d.y,0.),.55));
float su=max(dot(d,uSun),0.);float nt=1.-smoothstep(.1,.45,uCl.g);c+=mix(vec3(1.,.75,.45),vec3(.5,.6,.9),nt)*(pow(su,8.)*.25+pow(su,900.)*mix(8.,3.,nt));c+=step(.9975,hs(floor(d*320.)))*nt*smoothstep(0.,.2,d.y);
if(d.y>.03&&cameraPosition.y<500.){float dt=220./d.y/uSt,a=0.,li=0.;vec3 p=cameraPosition+d*((500.-cameraPosition.y)/d.y+dt*hs(vec3(gl_FragCoord.xy,1.)));
for(int i=0;i<24;i++){if(float(i)>=uSt)break;float al=smoothstep(.52,.75,fb(p*.004+vec3(uT*.02,0,0)))*min(dt*.012,.5)*(1.-a);li+=al*mix(.65,1.1,clamp((p.y-500.)/220.,0.,1.));a+=al;p+=d*dt;}
c=mix(c,uCl*(li/max(a,.001)),a*smoothstep(.03,.2,d.y));}
gl_FragColor=vec4(c,1.);`);
sky.renderOrder=-1;sky.frustumCulled=false;
const storm=volume(new THREE.BoxGeometry(600,80,600).translate(-460,135,460),`
vec3 lo=vec3(-760,95,160),hi=vec3(-160,175,760),a1=(lo-cameraPosition)/d,a2=(hi-cameraPosition)/d,mn=min(a1,a2),mx=max(a1,a2);
float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(mx.x,min(mx.y,mx.z));if(t1<=t0)discard;
float dt=(t1-t0)/uSt,a=0.;vec3 col=vec3(0.),p=cameraPosition+d*(t0+dt*hs(vec3(gl_FragCoord.xy,2.)));
for(int i=0;i<24;i++){if(float(i)>=uSt)break;float h=clamp((p.y-95.)/80.,0.,1.);
float n=smoothstep(.45,.7,fb(p*.018+vec3(uT*.15,0,uT*.05)))*(1.-smoothstep(.65,1.,length((p.xz-vec2(-460,460))/300.)))*smoothstep(0.,.2,h)*(1.-smoothstep(.6,1.,h));
float al=(1.-exp(-n*dt*.035))*(1.-a);col+=al*mix(vec3(.16,.15,.23),vec3(.62,.6,.72),h);a+=al;p+=d*dt;}
if(a<.01)discard;gl_FragColor=vec4(col/a*(.3+.7*uCl),a*.9);`,{transparent:true});
let night=0,glows;const lamp=new THREE.PointLight(0xffd9a0,0,32);scene.add(lamp);
let ac,vol,inside=null,near=null;
function sound(){if(ac)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;const s=ac.createBufferSource(),f=ac.createBiquadFilter();vol=ac.createGain();vol.gain.value=0;f.frequency.value=900;s.buffer=b;s.loop=true;s.connect(f);f.connect(vol);vol.connect(ac.destination);s.start()}
// Movimento com colisões e pisos
const _close=[];
function move(f,s,dt,spd){_close.length=0;for(let i=0;i<frames.length;i++){const F=frames[i];if(Math.hypot(F.x-hero.x,F.z-hero.z)<80)_close.push(F)}const close=_close,v=(spd!==undefined?spd:rollT>0?(inside?3.5:4.5):keys.ShiftLeft||keys.ShiftRight||correr?(inside?6:12):4)*dt,c=Math.cos(yaw),n=Math.sin(yaw),dx=(-n*f+c*s)*v*(swim?.5:1),dz=(-c*f-n*s)*v*(swim?.5:1),steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.4))||1;
let ground=null;for(let k=0;k<steps;k++){let x=clamp(hero.x+dx/steps,-998,998),z=clamp(hero.z+dz/steps,-998,998);
for(const[a,b,r]of solid){const e=Math.hypot(x-a,z-b);if(e<r&&e>0){x=a+(x-a)/e*r;z=b+(z-b)/e*r}}
for(const F of close)for(const w of F.walls){if(!w.on||hero.y+1.7<w.y0||hero.y+.6>w.y1)continue;let[a,b]=loc(F,x,z);const px=w.hw+.5-Math.abs(a-w.x),pz=w.hd+.5-Math.abs(b-w.z);if(px>0&&pz>0){if(px<pz)a+=a<w.x?-px:px;else b+=b<w.z?-pz:pz;[x,z]=toW(F,a,b)}}
const[cx,cz,topo]=colide(x,z,hero.y);x=cx;z=cz;
if(!swim&&!waterAt(x,z))[x,z]=ladeira(x,z);
let y=groundAt(x,z);if(topo!==null&&topo>y)y=topo;for(const F of close){const p=loc(F,x,z);for(const fn of F.floors){const h=fn(...p);if(h!==null&&F.y+h<=hero.y+1.6&&F.y+h>y)y=F.y+h}}
for(const[a,b,r,h]of decks)if(Math.hypot(x-a,z-b)<r&&h<=hero.y+1.6&&h>y)y=h;
let stop=false;for(const F of CAVES){const p=loc(F,x,z);if(Math.abs(p[0])<31.5&&p[1]<=0&&p[1]>-56&&hero.y<F.y+3)continue;const h=F.mound(...p);if(h===null)continue;if(h<=hero.y+1.6)y=Math.max(y,h);else{const o=F.mound(...loc(F,hero.x,hero.z));if(o===null||o<=hero.y+1.6)stop=true}}
{const p=loc(W,x,z);if(Math.abs(p[0])<9&&p[1]<5&&p[1]>-6&&Math.abs(p[0])>2.6){const q=toW(W,p[0]*.85,p[1]);x=q[0];z=q[1]}}
if(hero.y-groundAt(hero.x,hero.z)>8&&hero.y-y>1.2)stop=true;
if(!stop||(!dx&&!dz)){hero.x=x;hero.z=z;ground=y}}
if(ground===null)ground=hero.y;
if(swim){noAr=false;vy=0;const h=waterAt(hero.x,hero.z);hero.y=h?Math.max(ground,h[2]-1.2):ground}
else if(!noAr&&ground>=hero.y-.8){hero.y=ground;vy=0}
else{noAr=true;vy-=22*dt;hero.y+=vy*dt;if(hero.y<=ground){if(vy<-7)landT=.45;hero.y=ground;vy=0;noAr=false}}}
function world(t){inside=null;sky.position.copy(cam.position);uT.value=t/1000;uSt.value=[8,14,24][q];storm.visible=false;for(const F of frames){const e=Math.hypot(F.x-hero.x,F.z-hero.z),on=walk&&e<70;if(on&&F.build&&!F.int)F.build();if(F.int)F.int.visible=on;if(F.deco){const dn=walk&&e<130;if(dn&&!F.det){F.det=group(F);F.deco(F.det)}if(F.det)F.det.visible=dn}if(walk&&e<70&&F.in(...loc(F,hero.x,hero.z))&&(!F.cave||hero.y<F.y+3))inside=F}
for(const{hinge,door}of doors)hinge.rotation.y+=((door.on?0:1.7)-hinge.rotation.y)*.15;
drops.forEach((m,i)=>m.position.y=35-((t/60+i*7.3)%36));
lamp.intensity=inside?.8:0;if(inside){lamp.color.set(inside.cave?0x66b8ff:0xffd9a0);lamp.position.set(hero.x,hero.y+3,hero.z)}
if(vol)vol.gain.value=walk?.3*clamp(1-Math.hypot(hero.x-W.x,hero.z-W.z)/70,0,1):0;
near=null;let best=9;if(walk)for(const o of items){const e=Math.hypot(o.x-hero.x,o.z-hero.z);if(e<o.r&&e<best&&Math.abs(o.y-hero.y)<3&&o.label()){near=o;best=e}}
const b=document.getElementById('act');b.hidden=!near;if(near)b.textContent=near.label()}
function use(){if(near)near.act()}
