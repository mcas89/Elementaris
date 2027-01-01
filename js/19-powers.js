// ===== Efeitos Especiais, Poses Procedurais e Poderes Elementais =====
// Arquivo: js/19-powers.js
// Extraído e adaptado fielmente de elementaris_efeitos.html (Three.js r128)
"use strict";

/* pose: braço esquerdo [braço,antebraço], direito [braço,antebraço], [inclina, gira, altura]
   direções: x = para fora do corpo, y = cima, z = frente */
const _B = (a, b, c) => ({ L: a, R: b, c });
const _both = (u, f, c) => _B([u, f], [u, f], c);

const ELEMENTARIS_POWERS = [
  { id: 'fogo', n: 'Fogo', cor: '#ff6a1f', g: _B([[.4,-.7,.4],[-.1,.5,.8]],[[.4,-.8,.1],[-.1,.4,.9]],[.08,-.25,-.02]), p: [
    ['Bola de fogo', 'bola',
      _B([[.3,-.2,.9],[-.2,.1,1]],[[.6,-.2,-.8],[0,.4,.6]],[-.05,-.8,0]),
      _B([[.6,-.6,-.3],[0,.3,.6]],[[-.1,0,1],[-.1,0,1]],[.25,.5,-.05])],
    ['Lança-chamas', 'rajada',
      _both([.5,-.5,-.6],[0,.2,.8],[-.15,0,-.08]),
      _both([.1,-.2,1],[-.15,0,1],[.25,0,-.08])],
    ['Meteoros', 'meteoros',
      _both([.4,1,0],[-.2,1,0],[-.25,0,.04]),
      _both([.2,-.3,1],[0,-.5,1],[.4,0,-.1])]
  ]},
  { id: 'agua', n: 'Água', cor: '#2f9bff', g: _B([[.7,-.5,.3],[.2,0,1]],[[.5,-.7,.2],[-.6,.1,.7]],[0,.3,-.04]), p: [
    ['Jato', 'rajada',
      _B([[.9,0,-.4],[.3,.4,-.2]],[[-.5,-.2,.8],[-.9,.2,.3]],[0,.9,-.05]),
      _both([0,-.1,1],[-.1,0,1],[.15,0,-.05])],
    ['Onda', 'onda',
      _both([.8,-.6,-.4],[.6,-.6,0],[.3,0,-.12]),
      _both([.3,0,1],[0,.4,1],[.1,0,-.03])],
    ['Maremoto', 'tsunami',
      _both([.4,-1,.1],[0,-.8,.6],[.5,0,-.14]),
      _both([.3,.6,.7],[0,.9,.5],[-.2,0,.02])]
  ]},
  { id: 'ar', n: 'Ar', cor: '#b8ffe4', g: _B([[1,-.6,0],[.9,-.2,.4]],[[1,-.6,0],[.9,-.2,.4]],[-.05,0,.02]), p: [
    ['Lâmina de vento', 'bola',
      _B([[.8,-.4,0],[.7,0,.3]],[[.9,.5,-.5],[.5,.8,-.3]],[-.1,-1,0]),
      _B([[.8,-.5,-.3],[.6,-.4,0]],[[-.6,-.3,.8],[-.9,-.4,.4]],[.25,.8,-.04])],
    ['Canhão de ar', 'canhao',
      _both([.6,-.5,-.5],[-.3,0,.8],[-.2,0,-.1]),
      _both([.15,-.05,1],[-.15,0,1],[.3,0,-.08])],
    ['Tornado', 'torre',
      _both([.9,-.5,.2],[-.5,.2,.9],[.2,-1.2,-.08]),
      _both([.6,.7,.3],[-.2,1,.3],[-.1,1.2,.18])]
  ]},
  { id: 'raio', n: 'Raio', cor: '#d9a6ff', g: _B([[.5,-.8,.2],[-.3,.1,1]],[[.8,-.4,0],[0,1,.3]],[.05,-.4,-.03]), p: [
    ['Descarga', 'raios',
      _B([[.5,-.5,.3],[-.8,.1,.6]],[[.7,0,-.7],[-.1,.8,.2]],[0,-.9,0]),
      _B([[.7,-.7,-.2],[.2,-.5,.3]],[[-.15,.05,1],[-.1,0,1]],[.12,.4,-.04])],
    ['Esfera elétrica', 'esfera',
      _both([.3,-.4,.8],[-.9,.2,.4],[-.15,0,-.08]),
      _both([.1,-.1,1],[-.2,0,1],[.3,0,-.1])],
    ['Tempestade', 'ceu',
      _B([[.5,-.8,0],[.2,-.6,.5]],[[.15,1,0],[0,1,0]],[-.25,0,.08]),
      _B([[.6,-.6,0],[.2,-.4,.5]],[[0,-.2,1],[0,-.6,.8]],[.35,0,-.12])]
  ]}
];

// Uma pose de defesa por elemento (igual ao elementaris_efeitos.html)
const ELEMENTARIS_DEF = [
  _both([.4,-.4,.8],[-.5,.9,.3],[.15,0,-.12]),
  _both([.9,.1,.4],[-.2,.9,.4],[0,0,-.06]),
  _B([[.5,-.2,.9],[-.7,.3,.5]],[[.9,.3,0],[.2,1,.2]],[-.05,.6,-.05]),
  _both([.6,-.6,.5],[-1,.5,.4],[.2,0,-.14])
];

// Uma reação de dano por elemento (igual ao elementaris_efeitos.html)
const ELEMENTARIS_DANO = [
  [_both([.5,-.2,.8],[-.8,.8,.3],[-.35,.4,-.1]), .3],
  [_both([1,.2,-.4],[.7,.6,0],[-.5,-.2,-.14]), .7],
  [_B([[.8,.6,-.2],[.5,.8,0]],[[1,0,-.5],[.7,.5,-.2]],[-.25,1.3,.25]), .5],
  [_both([.9,-.5,0],[.3,.3,.8],[-.2,0,-.08]), .15]
];

const _pw = mod('poderes', () => {
  let elIdx = 0, powIdx = 0;
  try {
    const saved = localStorage.getItem('elementaris_el');
    if (saved !== null && +saved >= 0 && +saved < ELEMENTARIS_POWERS.length) elIdx = +saved;
  } catch (e) {}

  // ===== SISTEMA DE POSES PROCEDURAIS (mola, mirar, girar, pose) =====
  const Q = () => new THREE.Quaternion();
  const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
  const Y_AXIS = V3(0, 1, 0);
  const bm = anim.boneMap || {};
  const bn = name => bm[name];
  const restQ = new Map();
  let hip0 = null, pesLocal = null, poseMem = {}, poseTime = 0;
  let activeCast = null, defT = 0, hitT = 0, hitEl = 0;

  function initRestPose() {
    if (pesLocal) return;
    // Garante pose neutra de repouso (idle frame 0) com avatar na origem para capturar pés em espaço local
    const oldPos = avatar.position.clone(), oldRotY = avatar.rotation.y;
    avatar.position.set(0, 0, 0);
    avatar.rotation.y = 0;
    avatar.updateMatrixWorld(true);
    anim.bones.forEach(b => restQ.set(b, b.quaternion.clone()));
    const hip = bn('Hip');
    if (hip) hip0 = hip.position.clone();
    const wp = n => n.getWorldPosition(V3());
    pesLocal = ['L', 'R'].map(l => {
      const t = bn(l + '_Thigh'), c = bn(l + '_Calf'), f = bn(l + '_Foot');
      if (!t || !c || !f) return null;
      return {
        t, c, f,
        p: wp(f), // posição LOCAL ao avatar (pois avatar está em 0,0,0 rot=0)
        q: f.getWorldQuaternion(Q()), // orientação LOCAL ao avatar
        a: wp(t).distanceTo(wp(c)),
        b: wp(c).distanceTo(wp(f))
      };
    }).filter(Boolean);
    avatar.position.copy(oldPos);
    avatar.rotation.y = oldRotY;
    avatar.updateMatrixWorld(true);
  }

  function girar(b, d, w) {
    if (!b || !b.parent) return;
    b.parent.updateWorldMatrix(true, false);
    const pq = b.parent.getWorldQuaternion(Q());
    const inv = pq.clone().invert();
    b.quaternion.premultiply(inv.multiply(Q().slerp(d, w)).multiply(pq));
  }

  function mirar(b, filho, dir) {
    if (!b || !filho) return;
    b.updateWorldMatrix(true, true);
    const atual = filho.getWorldPosition(V3()).sub(b.getWorldPosition(V3()));
    if (atual.lengthSq() < 1e-8) return;
    atual.normalize();
    const nd = dir.clone().normalize();
    girar(b, Q().setFromUnitVectors(atual, nd), 1);
  }

  function mola(mem, id, alvo, k, am, dt) {
    const s = mem[id] || (mem[id] = { x: [...alvo], v: alvo.map(() => 0) });
    const w = 2 * am * Math.sqrt(k);
    const sub = 3, d = Math.min(dt, 0.05) / sub;
    for (let n = 0; n < sub; n++) {
      for (let i = 0; i < alvo.length; i++) {
        s.v[i] += ((alvo[i] - s.x[i]) * k - s.v[i] * w) * d;
        s.x[i] += s.v[i] * d;
      }
    }
    return s.x;
  }

  function applyPose(p, time, dt, forca, upperOnly, blendW = 1) {
    initRestPose();
    const yaw0 = avatar.rotation.y;
    const rot = v => v.applyAxisAngle(Y_AXIS, yaw0);
    const wp = n => n.getWorldPosition(V3());
    const hip = bn('Hip');

    // Salva pose atual das pernas/quadril se for modo andando (upperOnly)
    const saved = new Map();
    if (upperOnly) {
      ['Waist', 'Spine01', 'Spine02', 'Head', 'L_Upperarm', 'L_Forearm', 'R_Upperarm', 'R_Forearm'].forEach(nm => {
        const b = bn(nm); if (b) saved.set(b, b.quaternion.clone());
      });
    } else {
      restQ.forEach((rq, b) => b.quaternion.copy(rq));
      if (hip && hip0) hip.position.copy(hip0);
      if (blendW < 0.999) {
        // Quando está saindo da pose parada, mistura suavemente a partir da pose do mixer
      }
    }

    const [lean, twist, h] = mola(poseMem, 'c', p.c, 60 * forca, 0.75, dt);
    const resp = Math.sin(time * 1.9), balanco = Math.sin(time * 0.8);
    avatar.updateMatrixWorld(true);

    if (!upperOnly && hip && hip0) {
      const alvoHip = wp(hip).add(rot(V3(
        balanco * 0.012 + twist * 0.04,
        Math.min(h, 0) * 1.3 + Math.max(h, 0) - 0.035 + resp * 0.005,
        lean * 0.22
      )));
      hip.position.copy(hip.parent.worldToLocal(alvoHip));
    }

    const giraLocal = (nome, x, y, z) => {
      const b = bn(nome);
      if (!b) return;
      girar(b, Q().setFromEuler(new THREE.Euler(x * Math.cos(yaw0), y, z * Math.cos(yaw0))), 1);
    };

    giraLocal('Waist', lean * 0.35, twist * 0.35, balanco * 0.012);
    giraLocal('Spine01', lean * 0.4 + resp * 0.012, twist * 0.35, 0);
    giraLocal('Spine02', lean * 0.25 + resp * 0.018, twist * 0.25, -balanco * 0.015);
    giraLocal('Head', -lean * 0.55, -twist * 0.7 + Math.sin(time * 0.43) * 0.04, 0);

    for (const [l, s] of [['L', 1], ['R', -1]]) {
      const a = bn(l + '_Upperarm'), b = bn(l + '_Forearm'), m = bn(l + '_Hand');
      if (!a || !b || !m) continue;
      const solto = [0, resp * 0.025, Math.sin(time * 1.3 + s) * 0.025];
      const soma = d => d.map((x, i) => x + solto[i]);
      const u = mola(poseMem, l + 'u', soma(p[l][0]), 130 * forca, 0.7, dt);
      const f = mola(poseMem, l + 'f', soma(p[l][1]), 85 * forca, 0.55, dt);
      const dir = d => V3(d[0] * s, d[1], d[2]).normalize().applyAxisAngle(Y_AXIS, twist * 0.6 + yaw0);
      mirar(a, b, dir(u));
      mirar(b, m, dir(f));
    }

    // Se estiver andando, faz fade suave apenas da cintura para cima e mantém as pernas do mixer
    if (upperOnly) {
      if (blendW < 0.999) {
        saved.forEach((sq, b) => {
          const target = b.quaternion.clone();
          b.quaternion.copy(sq).slerp(target, blendW);
        });
      }
      return;
    }

    // IK de 2 ossos para os pés em coordenadas LOCAIS do avatar (funciona em qualquer lugar e direção)
    const avatarQuat = Q();
    avatar.getWorldQuaternion(avatarQuat);
    for (const L of pesLocal) {
      const alvoPe = L.p.clone();
      alvoPe.y += Math.max(h, 0);
      avatar.localToWorld(alvoPe);
      L.t.updateWorldMatrix(true, true);
      const o = wp(L.t);
      const d = alvoPe.clone().sub(o);
      const len = Math.min(d.length(), (L.a + L.b) * 0.999);
      if (len < 1e-4) continue;
      d.normalize();
      const x = (L.a * L.a - L.b * L.b + len * len) / (2 * len);
      const y = Math.sqrt(Math.max(0, L.a * L.a - x * x));
      const fwd = rot(V3(0, 0, 1));
      const polo = fwd.addScaledVector(d, -fwd.dot(d)).normalize();
      const joelho = o.clone().addScaledVector(d, x).addScaledVector(polo, y);
      mirar(L.t, L.c, joelho.sub(o));
      mirar(L.c, L.f, alvoPe.sub(wp(L.c)));
      L.f.parent.updateWorldMatrix(true, false);
      const targetFootQ = avatarQuat.clone().multiply(L.q);
      L.f.quaternion.copy(L.f.parent.getWorldQuaternion(Q()).invert().multiply(targetFootQ));
    }
  }

  // ===== TEXTURA, CACHE E EFEITOS DE PARTÍCULAS/AURA =====
  const pDot = document.createElement('canvas');
  pDot.width = pDot.height = 64;
  const pg = pDot.getContext('2d');
  const pgr = pg.createRadialGradient(32, 32, 0, 32, 32, 32);
  pgr.addColorStop(0, '#fff');
  pgr.addColorStop(0.35, '#fffa');
  pgr.addColorStop(1, '#fff0');
  pg.fillStyle = pgr;
  pg.fillRect(0, 0, 64, 64);
  const pTex = new THREE.CanvasTexture(pDot);

  const pMatCache = new Map();
  const getSpriteMat = c => {
    const key = typeof c === 'string' ? c : '#' + c.getHexString();
    let m = pMatCache.get(key);
    if (!m) {
      m = new THREE.SpriteMaterial({
        map: pTex,
        color: new THREE.Color(key),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true
      });
      pMatCache.set(key, m);
    }
    return m;
  };

  const tempo = { value: 0 };
  const VS = `varying vec3 n,v,q;void main(){q=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}`;
  const FS = `uniform vec3 cor;uniform float op,t,modo;varying vec3 n,v,q;void main(){float d=abs(dot(normalize(n),normalize(v)));
float f=pow(1.-d,2.2);float s=pow(.5+.5*sin(q.y*16.-t*7.+sin(q.x*9.+t*3.)*2.+sin(q.z*11.-t*2.)*2.),6.);
float a=modo<.5?f*1.3+s*.45+.04:pow(d,2.5);gl_FragColor=vec4(cor*(1.+f),a*op);}`;
  const aura = (c, modo = 0, op = 1) => new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(c) }, op: { value: op }, t: tempo, modo: { value: modo } },
    vertexShader: VS, fragmentShader: FS,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    side: modo ? THREE.FrontSide : THREE.DoubleSide
  });

  const anelG = new THREE.RingGeometry(0.82, 1, 40);
  const cascaG = new THREE.SphereGeometry(1, 20, 14);
  const pLight = new THREE.PointLight(0xffffff, 0, 18);
  scene.add(pLight);

  const parts = [], malhas = [], fxList = [];
  const rnd = a => (Math.random() - 0.5) * a;
  const maxParts = () => [320, 650, 1100][q] || 320;
  const density = () => [0.45, 0.72, 1][q] || 0.45;
  const maxMalhas = () => [28, 52, 85][q] || 28;

  const toWorldPt = (ctx, x, y, z) => new THREE.Vector3(
    ctx.ox + x * ctx.c + z * ctx.s,
    ctx.oy + y,
    ctx.oz - x * ctx.s + z * ctx.c
  );
  const toWorldDir = (ctx, x, y, z) => [x * ctx.c + z * ctx.s, y, -x * ctx.s + z * ctx.c];

  function PWorld(wp, c, s = 0.25, life = 0.5, wv = [0, 0, 0], grav = 0, scaleM = 1) {
    if (parts.length >= maxParts()) return;
    const sp = new THREE.Sprite(getSpriteMat(c));
    sp.position.copy(wp);
    const sz = s * scaleM;
    sp.scale.setScalar(sz);
    scene.add(sp);
    parts.push({ m: sp, v: V3(wv[0], wv[1], wv[2]), life, max: life, s: sz, grav });
  }

  function P(ctx, lx, ly, lz, c, s = 0.25, life = 0.5, lv = [0, 0, 0], grav = 0) {
    PWorld(toWorldPt(ctx, lx, ly, lz), c, s, life, toWorldDir(ctx, lv[0], lv[1], lv[2]), grav, ctx.m);
  }

  function spray(ctx, lx, ly, lz, c, n, f, s, life, g = 0) {
    const cnt = Math.max(1, Math.round(n * density()));
    for (let i = 0; i < cnt; i++) P(ctx, lx, ly, lz, c, s, life, [rnd(f), rnd(f), rnd(f)], g);
  }

  function sprayWorld(wp, c, n, f, s, life, g = 0) {
    const cnt = Math.max(1, Math.round(n * density()));
    for (let i = 0; i < cnt; i++) PWorld(wp, c, s, life, [rnd(f), rnd(f), rnd(f)], g, 1);
  }

  function solta(m, vida, cresce, op) {
    if (malhas.length >= maxMalhas()) {
      const old = malhas.shift();
      scene.remove(old.m);
      if (old.m.material && old.m.material.dispose) old.m.material.dispose();
      if (old.m.geometry !== anelG && old.m.geometry !== cascaG && old.m.geometry.dispose) old.m.geometry.dispose();
    }
    scene.add(m);
    malhas.push({ m, vida, max: vida, cresce, op });
  }

  function tubo(ctx, lpts, r, c, op, vida) {
    if (lpts.length < 2) return;
    const cam = new THREE.CurvePath();
    const wpts = lpts.map(p => toWorldPt(ctx, p[0], p[1], p[2]));
    for (let i = 1; i < wpts.length; i++) cam.add(new THREE.LineCurve3(wpts[i - 1], wpts[i]));
    solta(new THREE.Mesh(new THREE.TubeGeometry(cam, wpts.length * 2, r, 5, false), aura(c, 1, op)), vida, 0, op);
  }

  function choqueOnda(ctx, lx, ly, lz, c, tam) {
    const wp = toWorldPt(ctx, lx, ly, lz);
    choqueOndaW(wp, c, tam);
  }

  function choqueOndaW(wp, c, tam) {
    const anel = new THREE.Mesh(anelG, aura(c, 0, 0.9));
    anel.rotation.x = -Math.PI / 2;
    anel.position.set(wp.x, wp.y + 0.08, wp.z);
    anel.scale.setScalar(0.15);
    solta(anel, 0.6, tam * 1.6, 0.9);
    const casca = new THREE.Mesh(cascaG, aura(c, 0, 0.55));
    casca.position.copy(wp);
    casca.scale.setScalar(0.15);
    solta(casca, 0.4, tam, 0.55);
  }

  function raio(ctx, a, b, c, w = 0.13) {
    if (malhas.length >= maxMalhas()) return;
    const segs = q === 0 ? 5 : 8;
    const pts = [a];
    for (let i = 1; i <= segs; i++) {
      const u = i / segs;
      pts.push([
        a[0] + (b[0] - a[0]) * u + (i < segs ? rnd(0.36) : 0),
        a[1] + (b[1] - a[1]) * u + (i < segs ? rnd(0.36) : 0),
        a[2] + (b[2] - a[2]) * u + (i < segs ? rnd(0.36) : 0)
      ]);
    }
    tubo(ctx, pts, w * 0.85 * ctx.m, c, 0.55, 0.12);
    tubo(ctx, pts, w * 0.18 * ctx.m, '#ffffff', 1, 0.1);
  }

  const FX = {
    bola: (ctx, c, t) => {
      const z = ctx.oz0 + t * 8.5;
      spray(ctx, ctx.ox0, ctx.oy0, z, c, 6, 0.7, 0.48, 0.3);
      if (t > 0.65) {
        spray(ctx, ctx.ox0, ctx.oy0, z, c, 46, 5.5, 0.45, 0.55, 3);
        choqueOnda(ctx, ctx.ox0, ctx.oy0 - 0.1, z, c, 1.9);
        return 1;
      }
    },
    rajada: (ctx, c, t) => {
      const cnt = Math.max(2, Math.round(7 * density()));
      for (let i = 0; i < cnt; i++) P(ctx, ctx.ox0, ctx.oy0, ctx.oz0, c, 0.28, 0.6, [rnd(1.8), rnd(1.5), 7.5 + rnd(2.2)]);
      return t > 0.9;
    },
    meteoros: (ctx, c, t) => {
      for (let i = 0; i < 5; i++) {
        const u = (t - i * 0.18) / 0.55, x = Math.sin(i * 2.4);
        if (u < 0) continue;
        const tx = x * 1.4, tz = 5.5 + Math.cos(i * 1.7) * 1.2;
        if (u < 1) {
          const px = x * 2.8 + (tx - x * 2.8) * u, py = 5.8 + (0.25 - 5.8) * (u * u), pz = 2.0 + (tz - 2.0) * u;
          P(ctx, px, py, pz, '#fff1b0', 0.46, 0.1);
          spray(ctx, px, py, pz, c, 5, 0.6, 0.6, 0.35);
        } else if (u < 1.09) {
          spray(ctx, tx, 0.25, tz, c, 20, 4.5, 0.5, 0.5, 6);
          choqueOnda(ctx, tx, 0.1, tz, c, 1.3);
        }
      }
      return t > 1.5;
    },
    onda: (ctx, c, t) => {
      const st = q === 0 ? 0.32 : 0.22;
      for (let x = -1.8; x <= 1.8; x += st) {
        const y = 0.85 * Math.cos(x * 0.72);
        P(ctx, x, y * Math.random() + 0.1, 0.9 + t * 5.2, c, 0.4, 0.24);
        P(ctx, x, y + 0.1, 1.05 + t * 5.2, '#e8f7ff', 0.22, 0.26, [0, 0.6, 1.2], 4);
      }
      return t > 1.05;
    },
    tsunami: (ctx, c, t) => {
      const alt = Math.min(1, t * 2) * 2.8, z = 0.8 + t * 4.2;
      const cnt = Math.max(18, Math.round(68 * density()));
      for (let i = 0; i < cnt; i++) {
        const x = rnd(5.6), u = Math.random();
        const hx = alt * Math.cos(x * 0.45) * (1 + 0.14 * Math.sin(x * 3.5 + t * 11));
        const frente = z - x * x * 0.1 + (1 - Math.cos(u * 2.6)) * 0.45;
        P(ctx, x, Math.max(0.1, hx * Math.sin(u * 1.9)), frente, u > 0.85 ? '#bfe8ff' : u > 0.4 ? c : '#0d5fd0', 0.54, 0.18);
      }
      const sp = Math.max(3, Math.round(8 * density()));
      for (let i = 0; i < sp; i++) {
        const x = rnd(4.5);
        P(ctx, x, alt * Math.cos(x * 0.45) * 0.85, z - x * x * 0.1 + 0.8, '#ffffff', 0.18, 0.55, [rnd(1), 1.6 + Math.random(), 2 + Math.random() * 2], 7);
      }
      return t > 1.4;
    },
    canhao: (ctx, c, t) => {
      const z = 0.7 + t * 7.8;
      const cnt = Math.max(10, Math.round(24 * density()));
      for (let i = 0; i < cnt; i++) {
        const a = i / cnt * 6.283 + t * 18, r = 0.25 + t * 0.85;
        P(ctx, Math.cos(a) * r, ctx.oy0 + Math.sin(a) * r, z, c, 0.28, 0.22);
      }
      spray(ctx, 0, ctx.oy0, z, '#ffffff', 6, 0.6, 0.55, 0.2);
      if (t > 0.65) {
        spray(ctx, 0, ctx.oy0, z, c, 44, 8, 0.4, 0.42);
        choqueOnda(ctx, 0, ctx.oy0, z, c, 2.2);
        return 1;
      }
    },
    torre: (ctx, c, t) => {
      const z = Math.min(5.4, 1.6 + t * 3.0);
      const cnt = Math.max(12, Math.round(30 * density()));
      for (let i = 0; i < cnt; i++) {
        const y = Math.random() * 5.2, a = t * 24 + y * 3 + (i % 3) * 2.1, r = 0.25 + y * 0.36 + rnd(0.15);
        const s = Math.sin(a), k = Math.cos(a);
        P(ctx, k * r, y, z + s * r, i % 5 ? c : '#ffffff', 0.28 + y * 0.08, 0.16, [-s * 6, 1.5, k * 6]);
      }
      for (let i = 0; i < 3; i++) {
        const a = t * 15 + i * 2.1;
        P(ctx, Math.cos(a) * 1.3, 0.1 + Math.random(), z + Math.sin(a) * 1.3, '#a8957a', 0.2, 0.48, [-Math.sin(a) * 5, 2, Math.cos(a) * 5], 3);
      }
      return t > 1.9;
    },
    raios: (ctx, c, t) => {
      raio(ctx, [ctx.ox0, ctx.oy0, ctx.oz0], [rnd(0.9), 1.1 + rnd(0.7), 5.6], c, 0.15);
      return t > 0.55;
    },
    esfera: (ctx, c, t) => {
      const u = Math.min(1, t / 0.85), pz = ctx.oz0 + u * 4.8;
      P(ctx, 0, ctx.oy0, pz, '#ffffff', 0.55, 0.1);
      spray(ctx, 0, ctx.oy0, pz, c, 5, 0.45, 0.65, 0.18);
      if (Math.random() < (q === 0 ? 0.5 : 0.9)) {
        raio(ctx, [0, ctx.oy0, pz], [rnd(1.5), ctx.oy0 + rnd(1.5), pz + rnd(1.5)], c, 0.1);
      }
      if (t > 0.85) {
        spray(ctx, 0, ctx.oy0, pz, c, 40, 5.5, 0.4, 0.5);
        choqueOnda(ctx, 0, ctx.oy0, pz, c, 2.1);
        return 1;
      }
    },
    ceu: (ctx, c, t) => {
      for (let n = 0; n < 2; n++) P(ctx, rnd(4.2), 6.2 + rnd(0.5), 5.2 + rnd(3), '#3b2a66', 1.35, 0.42);
      if (t > 0.2 && Math.random() < 0.7) {
        const px = rnd(2.8), pz = 5.2 + rnd(2.6);
        raio(ctx, [px + rnd(1.5), 6.2, pz + rnd(1.1)], [px, 0.05, pz], '#ffffff', 0.14);
        raio(ctx, [px + rnd(1.5), 6.2, pz + rnd(1.1)], [px, 0.05, pz], c, 0.34);
        spray(ctx, px, 0.25, pz, c, 10, 5.2, 0.32, 0.4, 8);
        pLight.color.set(c);
        pLight.position.copy(toWorldPt(ctx, px, 1.6, pz));
        pLight.intensity = 10;
      }
      return t > 1.7;
    }
  };

  function handWorld(name) {
    const b = bn(name);
    return b ? b.getWorldPosition(V3()) : V3(hero.x, hero.y + 1.35, hero.z);
  }

  function startCast(idxOverride) {
    if (!walk || noAr || swim || rollT > 0 || activeCast) return false;
    if (typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3) powIdx = idxOverride;
    const el = ELEMENTARIS_POWERS[elIdx];
    const p = el.p[powIdx];
    poseMem = {};
    activeCast = {
      elIdx, powIdx, p, t: 0, saiu: false,
      cor: new THREE.Color(el.cor),
      g: el.g
    };
    renderUI();
    return true;
  }

  function fireFromHands(c) {
    const [, tipo] = c.p;
    const lh = handWorld('L_Hand'), rh = handWorld('R_Hand');
    const originW = (tipo === 'bola' || tipo === 'raios') ? rh.clone() : lh.clone().lerp(rh, 0.5);
    const localInAvatar = avatar.worldToLocal(originW.clone());
    const ctx = {
      ox: hero.x, oy: hero.y, oz: hero.z,
      c: Math.cos(face), s: Math.sin(face),
      ox0: localInAvatar.x, oy0: localInAvatar.y, oz0: localInAvatar.z,
      m: [0.8, 1.1, 1.4][c.powIdx]
    };
    pLight.color.copy(c.cor);
    pLight.position.copy(originW);
    pLight.intensity = 8 + c.powIdx * 4;
    choqueOndaW(originW, c.cor, 0.5 + c.powIdx * 0.3);
    sprayWorld(originW, c.cor, 8 + c.powIdx * 4, 2.2, 0.24, 0.3);
    fxList.push({ ctx, f: FX[tipo], cor: c.cor, t: 0 });
  }

  // Chamada EXATAMENTE DEPOIS de anim.mixer.update(dt) em js/13-hero-controls.js
  function applyPoseStep(dt, speed) {
    if (!walk || noAr || swim || rollT > 0) {
      activeCast = null;
      return;
    }
    poseTime += dt;
    const upperOnly = speed > 0.35;

    if (hitT > 0) {
      hitT -= dt;
      applyPose(ELEMENTARIS_DANO[hitEl][0], poseTime, dt, 2.2, upperOnly, 1);
      return;
    }
    if (defT > 0) {
      defT -= dt;
      applyPose(ELEMENTARIS_DEF[elIdx], poseTime, dt, 1.8, upperOnly, 1);
      return;
    }
    if (!activeCast) return;

    activeCast.t += dt;
    const t = activeCast.t;
    const [, , prep, solta] = activeCast.p;

    // Tempos exatos do elementaris_efeitos.html:
    // 0 .. 0.55 s: preparo (partículas nas mãos)
    // 0.55 .. 1.25 s: lançamento
    // 0.68 s: efeito sai das mãos
    // 1.25 .. 1.80 s: volta suavemente à postura do elemento
    let p, forca;
    if (t < 0.55) { p = prep; forca = 0.8; }
    else if (t < 1.25) { p = solta; forca = 2.2; }
    else { p = activeCast.g; forca = 0.6; }

    const blendW = t < 0.12 ? t / 0.12 : t > 1.55 ? Math.max(0, (1.8 - t) / 0.25) : 1;
    applyPose(p, poseTime, dt, forca, upperOnly, blendW);

    if (t < 0.68) {
      const lh = handWorld('L_Hand'), rh = handWorld('R_Hand');
      sprayWorld(lh, activeCast.cor, 1, 0.5, 0.16, 0.22);
      sprayWorld(rh, activeCast.cor, 1, 0.5, 0.16, 0.22);
    } else if (!activeCast.saiu) {
      activeCast.saiu = true;
      fireFromHands(activeCast);
    }

    if (t >= 1.8) activeCast = null;
  }

  function renderUI() {
    const el = ELEMENTARIS_POWERS[elIdx];
    const ctrl = document.getElementById('ctrl');
    if (ctrl) ctrl.style.setProperty('--elc', el.cor);
    document.querySelectorAll('[data-pow]').forEach(b => {
      const j = +b.getAttribute('data-pow');
      const p = el.p[j];
      if (!p) return;
      const lbl = b.querySelector('.pn');
      if (lbl) lbl.textContent = p[0];
      b.setAttribute('aria-pressed', j === powIdx ? 'true' : 'false');
    });
    document.querySelectorAll('[data-el]').forEach(b => {
      b.setAttribute('aria-pressed', +b.getAttribute('data-el') === elIdx ? 'true' : 'false');
    });
    const sel = document.getElementById('selEl');
    if (sel) sel.value = String(elIdx);
  }

  function setElement(i) {
    elIdx = ((i % ELEMENTARIS_POWERS.length) + ELEMENTARIS_POWERS.length) % ELEMENTARIS_POWERS.length;
    powIdx = 0;
    activeCast = null;
    try { localStorage.setItem('elementaris_el', String(elIdx)); } catch (e) {}
    renderUI();
  }

  function setPower(j, autoCast) {
    if (j < 0 || j >= 3) return;
    if (noAr || swim || rollT > 0) return;
    powIdx = j;
    renderUI();
    if (autoCast && walk) startCast(j);
  }

  globalThis.selectElement = setElement;
  globalThis.selectPower = setPower;
  globalThis.triggerPowerCast = startCast;
  globalThis.triggerPowerFX = startCast;
  globalThis.isPowerCasting = () => !!(activeCast || defT > 0 || hitT > 0);
  globalThis.applyPowerPose = applyPoseStep;
  globalThis.triggerDefensePose = (dur = 1.2) => { if (!walk || noAr || swim || rollT > 0) return; activeCast = null; poseMem = {}; defT = dur; };
  globalThis.triggerHitPose = (el = elIdx, dur = 0.9) => { if (!walk || noAr || swim) return; activeCast = null; poseMem = {}; hitEl = el; hitT = dur; };
  globalThis.getElementState = () => ({ elIdx, powIdx, el: ELEMENTARIS_POWERS[elIdx] });
  globalThis.verifyAllPoses = () => {
    const rows = [], seen = new Set();
    let dup = 0;
    ELEMENTARIS_POWERS.forEach(e => e.p.forEach(([nm, tipo, prep, solta]) => {
      const sig = JSON.stringify([prep, solta]);
      if (seen.has(sig)) dup++;
      seen.add(sig);
      rows.push({ elemento: e.n, poder: nm, efeito: tipo, prep: JSON.stringify(prep), solta: JSON.stringify(solta) });
    }));
    return { total: rows.length, unique: seen.size, duplicates: dup, rows };
  };

  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'Digit1') setPower(0, true);
    else if (e.code === 'Digit2') setPower(1, true);
    else if (e.code === 'Digit3') setPower(2, true);
  });

  renderUI();
  let lastT = 0;

  return t => {
    const dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0;
    lastT = t;
    if (!dt) return;
    tempo.value += dt;

    for (let i = fxList.length - 1; i >= 0; i--) {
      const f = fxList[i];
      f.t += dt;
      if (f.f(f.ctx, f.cor, f.t)) fxList.splice(i, 1);
    }

    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { scene.remove(p.m); parts.splice(i, 1); continue; }
      p.v.y -= p.grav * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.scale.setScalar(p.s * (p.life / p.max));
    }

    for (let i = malhas.length - 1; i >= 0; i--) {
      const o = malhas[i], u = o.m.material.uniforms;
      o.vida -= dt;
      const k = Math.max(0, o.vida / o.max);
      u.op.value = o.op * k;
      if (o.cresce) o.m.scale.setScalar(0.15 + o.cresce * (1 - k * k));
      if (o.vida <= 0) {
        scene.remove(o.m);
        o.m.material.dispose();
        if (o.m.geometry !== anelG && o.m.geometry !== cascaG) o.m.geometry.dispose();
        malhas.splice(i, 1);
      }
    }

    if (pLight.intensity > 0.05) pLight.intensity *= Math.pow(0.08, dt);
    else pLight.intensity = 0;
  };
});
