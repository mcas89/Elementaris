// ===== Personagem, animações, física e controles =====
// Arquivo: js/13-hero-controls.js
"use strict";

// ===== CÂMERA E CONTROLES =====
const $=id=>document.getElementById(id);let walk=false,yaw=0,pitch=1.05,dist=2600,q=1;const focus=V(0,0,0),hero=V(0,95,0),keys={},pts=new Map();let vy=0,noAr=false;
// ===== PERSONAGEM =====
const avatar=new THREE.Group();avatar.visible=false;scene.add(avatar);
const anim=(()=>{
const C=JSON.parse(document.getElementById('heroData').textContent);
const raw=atob(C.bin),u8=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)u8[i]=raw.charCodeAt(i);
const get=(n,T)=>new T(u8.buffer,C.sec[n][0],C.sec[n][1]);

// Usa o modelo EXATO hero.fbx (extraído de elementaris_efeitos.html, escala altura = 1.8)
const rig=new THREE.Group();
const obj=window.__heroFbxObj;
rig.add(obj);
avatar.add(rig);

const boneMap={},bones=[];
obj.traverse(n=>{if(n.isBone){boneMap[n.name]=n;bones.push(n)}});

// Animações: locomoção (idle, walk, run, jump, land, swim, dive) do heroData.json no mesmo esqueleto de 78 ossos
const mixer=new THREE.AnimationMixer(obj),acts={};
for(const n in C.clips){
  const len=C.clips[n],isIdle=n=='idle';
  const times=isIdle?Float32Array.from([0,1]):Float32Array.from({length:len},(_,i)=>i/24);
  const q=get(n+'q',Int16Array),p=get(n+'p',Float32Array),tr=[];
  C.bones.forEach(([bName],k)=>{
    const bone=boneMap[bName];if(!bone)return;
    const o=k*len*4,d=isIdle?[q[o],q[o+1],q[o+2],q[o+3],q[o],q[o+1],q[o+2],q[o+3]]:q.subarray(o,o+len*4);
    tr.push(new THREE.QuaternionKeyframeTrack(bone.name+'.quaternion',times,Float32Array.from(d,v=>v/32767)));
  });
  C.mov.forEach((k,m)=>{
    const bone=boneMap[C.bones[k][0]];if(!bone)return;
    const o=m*len*3,d=isIdle?[p[o],p[o+1],p[o+2],p[o],p[o+1],p[o+2]]:p.slice(o,o+len*3);
    tr.push(new THREE.VectorKeyframeTrack(bone.name+'.position',times,Float32Array.from(d)));
  });
  const a=acts[n]=mixer.clipAction(new THREE.AnimationClip(n,-1,tr));
  if(n=='jump'||n=='land'||n=='cast'||n=='dive'){a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true}
}
// Clipes de queda do próprio FBX (defeat_03 e fall)
const fbxQuedas=['defeat_03','fall'].map(nm=>obj.animations.find(a=>a.name.startsWith(nm))).filter(Boolean);
fbxQuedas.forEach((clip,idx)=>{
  const key=idx?'fall_fbx':'defeat_03';
  const a=acts[key]=mixer.clipAction(clip);
  a.setLoop(THREE.LoopOnce);a.clampWhenFinished=true;
});

let cur=null;function play(n){if(cur===n||!acts[n])return;const a=acts[n].reset().play();if(cur&&acts[cur])a.crossFadeFrom(acts[cur],.18,false);cur=n}
play('idle');mixer.update(0);
return{play,acts,mixer,rig,obj,bones,boneMap,fbxQuedas,get cur(){return cur}}})();
// ===== LADEIRAS: acima de SUBIDA_MAX (subida / distância; 1 = 45°) o herói desliza de lado =====
const SUBIDA_MAX=1,ESCALADA_MAX=3; // 3 = cerca de 72°
function ladeira(x,z){const dx=x-hero.x,dz=z-hero.z,d=Math.hypot(dx,dz);if(d<1e-4)return[x,z];
const h=at(x,z),sobe=(h-at(hero.x,hero.z))/d;
if(h<=hero.y+.02||sobe<=0)return[x,z]; // ponte, piso, pulo por cima ou descida
if(sobe<=SUBIDA_MAX){const f=1-.4*sobe/SUBIDA_MAX;return[hero.x+dx*f,hero.z+dz*f]} // subindo cansa: até 40% mais lento
if(noAr||sobe<=ESCALADA_MAX)return[hero.x+dx*.35,hero.z+dz*.35]; // íngreme: escala devagar, sem travar
let gx=at(hero.x+.5,hero.z)-at(hero.x-.5,hero.z),gz=at(hero.x,hero.z+.5)-at(hero.x,hero.z-.5);const g=Math.hypot(gx,gz);if(g<1e-4)return[hero.x,hero.z];
gx/=g;gz/=g;const p=Math.max(0,dx*gx+dz*gz),nx=x-gx*p,nz=z-gz*p;
return at(nx,nz)-at(hero.x,hero.z)>Math.hypot(nx-hero.x,nz-hero.z)*SUBIDA_MAX?[hero.x,hero.z]:[nx,nz]}
// ===== FÍSICA E ESTADOS DO PERSONAGEM =====
let landT=0,castT=0,rollT=0,correr=false,face=Math.PI,lastX=0,lastZ=0,wasJump=false,wasCast=false,wasRoll=false;
// Estado do analógico: direção normalizada (inX, inY) e suavização de velocidade
let joyId=null,joySX=0,joySY=0,joyX=0,joyY=0,joyMag=0;
let curF=0,curS=0,curSp=0,rollF=0,rollS=0,lastAnimN='idle';
const JOY_R=52,JOY_DEAD=0.15,JOY_RUN=0.70;
function getJoyInput(){
  if(joyMag<=JOY_DEAD)return{f:0,s:0,mag:0,run:false};
  const len=Math.hypot(joyX,joyY)||1,ux=joyX/len,uy=joyY/len;
  const run=joyMag>JOY_RUN;
  // Normaliza magnitude suave dentro da faixa de andar (15%..70%) ou correr (>70%)
  const t=run?clamp((joyMag-JOY_RUN)/(1-JOY_RUN),0,1):clamp((joyMag-JOY_DEAD)/(JOY_RUN-JOY_DEAD),0,1);
  return{f:-uy,s:ux,mag:run?1+t:t,t,run,raw:joyMag};
}
function jump(){if(!walk||noAr||swim||rollT>0)return;noAr=true;const depth=at(hero.x,hero.z)-hero.y;vy=depth>.5?clamp(Math.sqrt(2*22*(depth+.8)),8,16):8;castT=0}
function cast(){if(!walk||noAr||swim||rollT>0)return;if(typeof triggerPowerCast==='function'){if(triggerPowerCast())landT=0;return}castT=2.2;anim.acts.cast.timeScale=2}
function roll(){
  if(!walk||noAr||swim||rollT>0)return;
  // Rola na direção do analógico/teclado se houver direção; senão na direção em que o personagem olha
  const j=getJoyInput();
  let rf=(keys.KeyW||0)-(keys.KeyS||0),rs=(keys.KeyD||0)-(keys.KeyA||0);
  if(j.mag>0){rf=j.f;rs=j.s}
  const ml=Math.hypot(rf,rs);
  if(ml>.05){
    rf/=ml;rs/=ml;
    const c=Math.cos(yaw),sn=Math.sin(yaw);
    face=Math.atan2(-sn*rf+c*rs,-c*rf-sn*rs);
    rollF=rf;rollS=rs;
  }else{
    rollF=-Math.cos(face-yaw);rollS=Math.sin(face-yaw);
  }
  rollT=1.25;castT=0;landT=0;
  if(anim.acts.dive)anim.acts.dive.timeScale=2;
}
function heroStep(dt){if(!(dt>0))return;
const j=!!keys.Space,m=!!keys.KeyF,r=!!keys.KeyC;if(j&&!wasJump)jump();if(m&&!wasCast)cast();if(r&&!wasRoll)roll();wasJump=j;wasCast=m;wasRoll=r;
const dx=hero.x-lastX,dz=hero.z-lastZ,d=Math.hypot(dx,dz),sp=d<3?d/dt:0;lastX=hero.x;lastZ=hero.z;
if(sp>.3&&rollT<=0){const a=Math.atan2(dx,dz);face+=Math.atan2(Math.sin(a-face),Math.cos(a-face))*Math.min(1,dt*12);castT=0;landT=0}
landT-=dt;castT-=dt;rollT-=dt;
const pCast=typeof isPowerCasting==='function'&&isPowerCasting();
let n='idle';
if(swim)n='swim';
else if(noAr)n='jump';
else if(rollT>0&&anim.acts.dive)n='dive';
else if(sp>5.8||(lastAnimN==='run'&&sp>4.6))n='run';
else if(sp>.35||(lastAnimN==='walk'&&sp>.18))n='walk';
else if(castT>0&&!pCast)n='cast';
else if(landT>0)n='land';
lastAnimN=n;
anim.play(n);anim.acts.walk.timeScale=clamp(sp/1.6,.75,2.2);anim.acts.run.timeScale=clamp(sp/6.2,.8,1.65);anim.acts.swim.timeScale=sp>.3?1:.45;
anim.rig.position.y=swim?.8:(n=='idle'&&!pCast)?Math.sin(performance.now()/650)*.008:0;
if(typeof undoPowerPose==='function')undoPowerPose(); // devolve os ossos ao estado da animação
anim.mixer.update(dt);avatar.position.copy(hero);avatar.rotation.y=face;
if(typeof applyPowerPose==='function')applyPowerPose(dt,sp)}

function full(){walk=false;focus.set(0,0,0);yaw=0;pitch=1.15;dist=1100/(Math.tan(.48)*Math.min(1,innerWidth/innerHeight));ui()}
function ui(){$('mode').textContent=walk?'Voltar à vista aérea':'Explorar a pé';$('info').textContent=walk?'Toque: arraste à esquerda para andar e à direita para olhar. Teclado: WASD, Shift, Espaço (pular), C (rolar), F (magia), E (interagir).':'ELEMENTARIS, 2 × 2 km. Arraste para mover, use dois dedos (ou a roda) para zoom e giro.';scene.fog=fog}
addEventListener('keydown',e=>{if(e.code=='KeyE'&&!e.repeat)use()});
$('mode').onclick=()=>{sound();walk=!walk;if(walk){hero.set(clamp(focus.x,-990,990),0,clamp(focus.z,-990,990)+(Math.hypot(focus.x,focus.z)<40?60:0));hero.y=groundAt(hero.x,hero.z);pitch=.25}else{focus.copy(hero);dist=600;pitch=.9}ui()};
$('top').onclick=full;$('iniciar').onclick=()=>{$('inicio').hidden=true;$('ctrl').hidden=false;$('iniciar').blur();$('mode').onclick()};$('q').onchange=e=>{q=+e.target.value;size()};
let escala=1;function size(){ren.setPixelRatio(Math.min(devicePixelRatio,[1.25,1.5,2][q])*escala);ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',size);
const el=ren.domElement;
const updatePadKnob=(ox,oy)=>{const pad=$('pad');if(!pad)return;const k=pad.querySelector('.pad-knob');if(k)k.style.transform=`translate(${ox}px,${oy}px)`};
const padEl=$('pad');
if(padEl){
  padEl.addEventListener('pointerdown',e=>{
    if(!walk||joyId!==null)return;
    e.preventDefault();e.stopPropagation();
    joyId=e.pointerId;padEl.setPointerCapture(e.pointerId);
    const r=padEl.getBoundingClientRect();joySX=r.left+r.width/2;joySY=r.top+r.height/2;
    const dx=e.clientX-joySX,dy=e.clientY-joySY,l=Math.hypot(dx,dy),cl=Math.min(l,JOY_R);
    joyX=l?dx/l*cl:0;joyY=l?dy/l*cl:0;joyMag=cl/JOY_R;
    updatePadKnob(joyX,joyY);
  });
  padEl.addEventListener('pointermove',e=>{
    if(e.pointerId!==joyId)return;
    const dx=e.clientX-joySX,dy=e.clientY-joySY,l=Math.hypot(dx,dy),cl=Math.min(l,JOY_R);
    joyX=l?dx/l*cl:0;joyY=l?dy/l*cl:0;joyMag=cl/JOY_R;
    updatePadKnob(joyX,joyY);
  });
  const endJoy=e=>{if(e.pointerId!==joyId)return;joyId=null;joyX=0;joyY=0;joyMag=0;updatePadKnob(0,0)};
  padEl.addEventListener('pointerup',endJoy);
  padEl.addEventListener('pointercancel',endJoy);
}
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,move:walk&&joyId===null&&e.clientX<innerWidth/2&&e.pointerType=='touch',btn:e.button})};
el.onpointerup=el.onpointercancel=e=>{const p=pts.get(e.pointerId);if(p?.move){joyX=0;joyY=0;joyMag=0;$('stick').hidden=true;updatePadKnob(0,0)}pts.delete(e.pointerId)};
el.addEventListener('pointerdown',e=>{const p=pts.get(e.pointerId);if(walk&&p&&p.move){const k=$('stick');k.hidden=false;k.style.left=p.x+'px';k.style.top=p.y+'px';k.firstChild.style.transform=''}});
el.onpointermove=e=>{const p=pts.get(e.pointerId);if(!p)return;if(p.move){const a=e.clientX-p.sx,b=e.clientY-p.sy,l=Math.hypot(a,b),cl=Math.min(l,JOY_R);joyX=l?a/l*cl:0;joyY=l?b/l*cl:0;joyMag=cl/JOY_R;$('stick').firstChild.style.transform=`translate(${joyX}px,${joyY}px)`;updatePadKnob(joyX,joyY)}const dx=e.clientX-p.x,dy=e.clientY-p.y,o=[...pts.values()].find(a=>a!==p);
if(walk){if(!p.move){yaw-=dx*.006;pitch=clamp(pitch+dy*.004,-.15,1)}}
else if(o){const a=Math.hypot(p.x-o.x,p.y-o.y),b=Math.hypot(e.clientX-o.x,e.clientY-o.y);if(b>5)dist=clamp(dist*a/b,80,6000);
let t=Math.atan2(e.clientY-o.y,e.clientX-o.x)-Math.atan2(p.y-o.y,p.x-o.x);t=Math.atan2(Math.sin(t),Math.cos(t));yaw+=t;pitch=clamp(pitch+dy*.002,.35,1.5)}
else if(p.btn==2){yaw-=dx*.005;pitch=clamp(pitch+dy*.004,.35,1.5)}
else{const k=dist/innerHeight,c=Math.cos(yaw),s=Math.sin(yaw);focus.x=clamp(focus.x-(dx*c+dy*s)*k,-1000,1000);focus.z=clamp(focus.z-(dy*c-dx*s)*k,-1000,1000)}
p.x=e.clientX;p.y=e.clientY};
el.onwheel=e=>{if(!walk)dist=clamp(dist*(e.deltaY>0?1.12:.89),80,6000)};el.oncontextmenu=e=>e.preventDefault();
const alias={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'};
onkeydown=e=>{keys[alias[e.code]||e.code]=1;if(e.code=='Space'||alias[e.code])e.preventDefault()};onkeyup=e=>keys[alias[e.code]||e.code]=0;onblur=()=>{for(const k in keys)keys[k]=0};
const press=(id,fn)=>{const b=$(id);if(b)b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();fn()}};
press('bRolar',roll);press('bPular',jump);press('bMagia',cast);press('act',use);if($('bCorrer'))press('bCorrer',()=>{correr=!correr;$('bCorrer').setAttribute('aria-pressed',correr)});
const labels=R.map((r,n)=>{const e=document.createElement('div');e.className='l';e.textContent=r.n;e.style.borderColor=['#e5c56d','#48b6f0','#d8f0e8','#ff7a35','#b98cff'][n];document.body.appendChild(e);return e});
let last=0;
let parou=false;function frame(t){requestAnimationFrame(frame);try{const dt=Math.min((t-last)/1000,.05);last=t;
if(walk){
  let tf=(keys.KeyW||0)-(keys.KeyS||0),ts=(keys.KeyD||0)-(keys.KeyA||0),tSpd=0;
  const ji=getJoyInput();
  if(ji.mag>0){
    tf=ji.f;ts=ji.s;
    const walkMax=inside?3.6:4.2,runMax=inside?6:11.5;
    tSpd=ji.run?mix(walkMax+1.4,runMax,ji.t):mix(1.2,walkMax,ji.t);
  }else{
    const kl=Math.hypot(tf,ts);
    if(kl>0){
      tf/=kl;ts/=kl;
      const isRun=!!(keys.ShiftLeft||keys.ShiftRight||correr);
      tSpd=isRun?(inside?6:11.5):(inside?3.6:4.2);
    }
  }
  const kRate=tSpd>curSp?9:11,smK=1-Math.exp(-kRate*dt);
  if(rollT>0){
    curF=rollF;curS=rollS;curSp=inside?3.5:4.8;
    move(rollF,rollS,dt,curSp);
  }else{
    curF+=(tf-curF)*smK;curS+=(ts-curS)*smK;curSp+=(tSpd-curSp)*smK;
    const dirLen=Math.hypot(curF,curS);
    if(curSp>.08&&dirLen>.01)move(curF/dirLen,curS/dirLen,dt,curSp);
    else move(0,0,dt,0); // parado: gravidade e chão continuam valendo
  }
  heroStep(dt);focus.set(hero.x,hero.y+1.6,hero.z);
}else focus.y=at(focus.x,focus.z);
avatar.visible=walk;const D=walk?7:dist;
cam.position.set(focus.x+Math.sin(yaw)*Math.cos(pitch)*D,focus.y+Math.sin(pitch)*D,focus.z+Math.cos(yaw)*Math.cos(pitch)*D);
if(walk){cam.position.y=Math.max(cam.position.y,at(cam.position.x,cam.position.z)+2);for(const F of CAVES){const h=F.mound(...loc(F,cam.position.x,cam.position.z));if(h!==null)cam.position.y=Math.max(cam.position.y,h+2)}}cam.lookAt(focus);world(t);const nr=walk?.2:2;if(cam.near!=nr){cam.near=nr;cam.updateProjectionMatrix()}
if(inside){avatar.visible=false;cam.position.set(hero.x,hero.y+2.4,hero.z);cam.lookAt(hero.x-Math.sin(yaw),hero.y+2.4-(pitch-.25),hero.z-Math.cos(yaw))}
const view=[900,1500,2400][q],mata=[200,480,820][q],cutDist=view*1.6+220,nearTree=q?110+q*60:60;
for(const c of chunks){const dd=Math.hypot(c.x-focus.x,c.z-focus.z),on=!walk||dd<cutDist,l=walk?(dd<250+q*120?0:dd<700?1:2):(q?0:1);
c.lod.forEach((m,i)=>m.visible=on&&i==l);const trees=!lid.value&&(walk?dd<mata:dist<1800||q>0);for(const m of c.trees){m.visible=on&&trees&&m.userData.near==(walk&&dd<nearTree);m.count=m.userData.n*[.3,.55,.8][q]|0}}
R.forEach((r,n)=>{const p=V(r.x,r.z,r.h+60).project(cam),e=labels[n];e.style.display=!walk&&p.z<1?'':'none';e.style.left=(p.x+1)*innerWidth/2+'px';e.style.top=(1-p.y)*innerHeight/2+'px'});
daylight(t);plaza(t);villages(t);nature(t);fire(t,.016);tide(t/1000);fog.near=walk?view*.35:dist*.8;fog.far=walk?view*1.6:dist+2800;physics(t);reacoes(t);magia(t);otim(t);raios(t);veios(t);tec(t);ar(t);elev(t);nuvens(t);if(typeof _pw==='function')_pw(t);padrao(t);present(t)}catch(e){if(!parou){parou=true;falha("mapa",e)}}}
// Proteção: identifica a parte com defeito sem derrubar o mapa
function falha(nome,e){console.error('Falha em '+nome+': '+(e&&e.message)+'\n'+String(e&&e.stack).split('\n').slice(0,4).join('\n'))}
function mod(nome,cria){try{let f=cria();return t=>{if(f)try{f(t)}catch(e){f=null;falha(nome,e)}}}catch(e){falha(nome,e);return()=>{}}}
