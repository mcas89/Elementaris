// Regenera src/world/elementarisWorld.js a partir de elementaris.html.
// O mapa procedural continua o mesmo; este passo só o embrulha para o React.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(root, 'elementaris.html'), 'utf8');
const from = html.indexOf('"use strict";');
const to = html.lastIndexOf('</script>');
if (from < 0 || to < from) throw new Error('Não achei o script do mapa em elementaris.html');
let src = html.slice(from, to).replace(/^"use strict";\s*/, '');

const patches = [
  [
    'const ren=new THREE.WebGLRenderer({antialias:true});document.body.prepend(ren.domElement);',
    'const ren=new THREE.WebGLRenderer({antialias:true});mount.appendChild(ren.domElement);',
  ],
  [
    'document.body.appendChild(e);return e}',
    'mount.appendChild(e);return e}',
  ],
  [
    'document.body.appendChild(aviso);',
    "mount.appendChild(aviso);aviso.dataset.world='1';",
  ],
  [
    'const avatar=add(cyl(.5,.5,1.8),0xffd257,0,0,0);',
    "const avatar=new THREE.Group();scene.add(avatar);const avatarMarker=new THREE.Mesh(cyl(.35,.35,1.7),mat(0xffd257));avatarMarker.name='marker';avatarMarker.visible=false;avatarMarker.position.y=.85;avatar.add(avatarMarker);",
  ],
  [
    'avatar.position.set(hero.x,hero.y+.9+Math.sin(t/300)*.12,hero.z)',
    'avatar.position.set(hero.x,hero.y+Math.sin(t/300)*.05,hero.z);avatar.rotation.y=facing',
  ],
  [
    'move(f,s,dt);avatar.position.set(hero.x,hero.y+.9,hero.z);',
    'move(f,s,dt);avatar.position.set(hero.x,hero.y,hero.z);avatar.rotation.y=facing;',
  ],
  [
    'const focus=V(0,0,0),hero=V(0,95,0),keys={},pts=new Map();',
    'const focus=V(0,0,0),hero=V(0,95,0),keys={},pts=new Map();let facing=0;',
  ],
  [
    'function move(f,s,dt){const close=frames.filter',
    'function move(f,s,dt){if(Math.hypot(f,s)>0.02){const c0=Math.cos(yaw),n0=Math.sin(yaw),vx=-n0*f+c0*s,vz=-c0*f-n0*s;if(vx||vz)facing=Math.atan2(vx,vz)}const close=frames.filter',
  ],
  [
    'let parou=false;function frame(t){requestAnimationFrame(frame);try{const dt=',
    'let parou=false,raf=0,alive=true;function frame(t){if(!alive)return;raf=requestAnimationFrame(frame);try{const dt=',
  ],
  [
    'if(walk){let f=(keys.KeyW||0)-(keys.KeyS||0)',
    'if(walk){if(keys.ArrowLeft)yaw+=dt*1.6;if(keys.ArrowRight)yaw-=dt*1.6;let f=(keys.KeyW||0)-(keys.KeyS||0)',
  ],
  [
    "function ui(){$('mode').textContent=walk?'Voltar à vista aérea':'Explorar a pé';$('info').textContent=walk?'Arraste à esquerda para andar e à direita para olhar. No teclado: WASD e Shift.':'ELEMENTARIS, 2 × 2 km. Arraste para mover, use dois dedos (ou a roda) para zoom e giro.';scene.fog=fog}",
    "function ui(){$('info').textContent=walk?'Analógico: até o fim corre. Teclado: WASD e Shift. Arraste o lado direito para olhar.':'ELEMENTARIS, 2 × 2 km. Arraste para mover o mapa. Roda ou dois dedos: zoom.';scene.fog=fog}",
  ],
  [
    "$('act').onclick=use;addEventListener('keydown',e=>{if(e.code=='KeyE'&&!e.repeat)use()});",
    "$('act').onclick=use;const onUse=e=>{if(e.code=='KeyE'&&!e.repeat)use()};addEventListener('keydown',onUse);",
  ],
  [
    'onkeydown=e=>keys[e.code]=1;onkeyup=e=>keys[e.code]=0;',
    "const onKeyDown=e=>{keys[e.code]=1;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()};const onKeyUp=e=>{keys[e.code]=0};addEventListener('keydown',onKeyDown);addEventListener('keyup',onKeyUp);",
  ],
  [
    'let escala=1;function size(){ren.setPixelRatio(Math.min(devicePixelRatio,[1,1.5,2][q])*escala);ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}',
    'let escala=1;function size(){const w=mount.clientWidth||innerWidth,h=mount.clientHeight||innerHeight;ren.setPixelRatio(Math.min(devicePixelRatio,[1,1.5,2][q])*escala);ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}',
  ],
  [
    'padrao(t);present(t)}catch(e){if(!parou){parou=true;falha("mapa",e)}}}',
    'padrao(t);present(t);if(boot.onTick)boot.onTick({x:hero.x,y:hero.y,z:hero.z,facing,yaw,onFoot:!!walk,swim:!!swim,indoors:!!inside,moving:!!(walk&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||[...pts.values()].some(p=>p.move))),running:!!(keys.ShiftLeft||keys.ShiftRight),dt})}catch(e){if(!parou){parou=true;falha("mapa",e)}}}',
  ],
  [
    "if(typeof navigator!=='undefined'&&navigator.deviceMemory<=4){q=0;$('q').value='0'}",
    "if(typeof navigator!=='undefined'&&navigator.deviceMemory<=4&&boot.quality==null)q=0",
  ],
  [
    "function daylight(t){const v=$('h').value,",
    "function daylight(t){const v='11',",
  ],
  [
    "document.getElementById('tw').onclick=goTwister;",
    '',
  ],
  [
    "$('mode').onclick=()=>{sound();walk=!walk;if(walk){hero.set(clamp(focus.x,-990,990),0,clamp(focus.z,-990,990)+(Math.hypot(focus.x,focus.z)<40?60:0));pitch=.25}else{focus.copy(hero);dist=600;pitch=.9}ui()};\n$('top').onclick=full;$('q').onchange=e=>{q=+e.target.value;size()};",
    '',
  ],
  [
    'size();full();requestAnimationFrame(frame);',
    `if(boot.quality!=null)q=+boot.quality;
size();
if(boot.startOnFoot){walk=true;hero.set(0,0,78);yaw=Math.PI;facing=0;pitch=.32;ui()}else full();
raf=requestAnimationFrame(frame);
function dispose(){alive=false;cancelAnimationFrame(raf);removeEventListener('keydown',onKeyDown);removeEventListener('keyup',onKeyUp);removeEventListener('keydown',onUse);removeEventListener('resize',size);ren.dispose();ren.domElement.remove();mount.querySelectorAll('.l,[data-world]').forEach(n=>n.remove())}
return {keys,avatar,hero,sound,dispose,get facing(){return facing},get onFoot(){return walk}};`,
  ],
];

for (const [a, b] of patches) {
  const n = src.split(a).length - 1;
  if (n !== 1) throw new Error('Trecho do mapa não encontrado (' + n + '): ' + a.slice(0, 80));
  src = src.replace(a, b);
}

const out = `// Gerado por tools/import-world.mjs a partir de elementaris.html.
// A física (move, pisos, paredes, água e objetos) e o mapa permanecem os do arquivo original.
export function startElementarisWorld(THREE, mount, boot = {}) {
${src}
}
`;

const dest = path.join(root, 'src', 'world', 'elementarisWorld.js');
fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.writeFileSync(dest, out);
console.log('escreveu', dest, out.length);
