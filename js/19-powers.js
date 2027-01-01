// ===== Efeitos Especiais e Poderes Elementais =====
// Arquivo: js/19-powers.js
// Extraído e adaptado de elementaris_efeitos.html para o mundo 3D (Three.js r128)
"use strict";

const ELEMENTARIS_POWERS = [
  { id: 'fogo', n: 'Fogo', cor: '#ff6a1f', p: [
    ['Bola de fogo', 'bola'],
    ['Lança-chamas', 'rajada'],
    ['Meteoros', 'meteoros']
  ]},
  { id: 'agua', n: 'Água', cor: '#2f9bff', p: [
    ['Jato', 'rajada'],
    ['Onda', 'onda'],
    ['Maremoto', 'tsunami']
  ]},
  { id: 'ar', n: 'Ar', cor: '#b8ffe4', p: [
    ['Lâmina de vento', 'bola'],
    ['Canhão de ar', 'canhao'],
    ['Tornado', 'torre']
  ]},
  { id: 'raio', n: 'Raio', cor: '#d9a6ff', p: [
    ['Descarga', 'raios'],
    ['Esfera elétrica', 'esfera'],
    ['Tempestade', 'ceu']
  ]}
];

const _pw = mod('poderes', () => {
  let elIdx = 0, powIdx = 0;
  try {
    const saved = localStorage.getItem('elementaris_el');
    if (saved !== null && +saved >= 0 && +saved < ELEMENTARIS_POWERS.length) elIdx = +saved;
  } catch (e) {}

  // Textura radial e geometrias compartilhadas (baixo uso de memória no celular)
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

  // Shaders de aura / energia (adaptados de elementaris_efeitos.html)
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

  // Converte ponto/vetor local do personagem (right, up, forward) para coordenadas do mundo
  const toWorldPt = (ctx, x, y, z) => new THREE.Vector3(
    ctx.ox + x * ctx.c + z * ctx.s,
    ctx.oy + y,
    ctx.oz - x * ctx.s + z * ctx.c
  );
  const toWorldDir = (ctx, x, y, z) => [
    x * ctx.c + z * ctx.s,
    y,
    -x * ctx.s + z * ctx.c
  ];

  function P(ctx, lx, ly, lz, c, s = 0.25, life = 0.5, lv = [0, 0, 0], grav = 0) {
    if (parts.length >= maxParts()) return;
    const sp = new THREE.Sprite(getSpriteMat(c));
    sp.position.copy(toWorldPt(ctx, lx, ly, lz));
    const sz = s * ctx.m;
    sp.scale.setScalar(sz);
    scene.add(sp);
    const wv = toWorldDir(ctx, lv[0], lv[1], lv[2]);
    parts.push({ m: sp, v: new THREE.Vector3(wv[0], wv[1], wv[2]), life, max: life, s: sz, grav });
  }

  function spray(ctx, lx, ly, lz, c, n, f, s, life, g = 0) {
    const cnt = Math.max(1, Math.round(n * density()));
    for (let i = 0; i < cnt; i++) P(ctx, lx, ly, lz, c, s, life, [rnd(f), rnd(f), rnd(f)], g);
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
      const p = [
        a[0] + (b[0] - a[0]) * u + (i < segs ? rnd(0.36) : 0),
        a[1] + (b[1] - a[1]) * u + (i < segs ? rnd(0.36) : 0),
        a[2] + (b[2] - a[2]) * u + (i < segs ? rnd(0.36) : 0)
      ];
      pts.push(p);
    }
    tubo(ctx, pts, w * 0.85 * ctx.m, c, 0.55, 0.12);
    tubo(ctx, pts, w * 0.18 * ctx.m, '#ffffff', 1, 0.1);
  }

  // Efeitos em coordenadas locais do personagem: saída (0, 1.35, 0.65), direção +Z
  const FX = {
    bola: (ctx, c, t) => {
      const z = 0.65 + t * 8.5;
      spray(ctx, 0, 1.35, z, c, 6, 0.7, 0.48, 0.3);
      if (t > 0.65) {
        spray(ctx, 0, 1.35, z, c, 46, 5.5, 0.45, 0.55, 3);
        choqueOnda(ctx, 0, 1.1, z, c, 1.9);
        return 1;
      }
    },
    rajada: (ctx, c, t) => {
      const cnt = Math.max(2, Math.round(7 * density()));
      for (let i = 0; i < cnt; i++) P(ctx, 0, 1.35, 0.65, c, 0.28, 0.6, [rnd(1.8), rnd(1.5), 7.5 + rnd(2.2)]);
      return t > 0.9;
    },
    meteoros: (ctx, c, t) => {
      for (let i = 0; i < 5; i++) {
        const u = (t - i * 0.18) / 0.55, x = Math.sin(i * 2.4);
        if (u < 0) continue;
        const tx = x * 1.4, tz = 5.5 + Math.cos(i * 1.7) * 1.2;
        if (u < 1) {
          const px = x * 2.8 + (tx - x * 2.8) * u;
          const py = 5.8 + (0.25 - 5.8) * (u * u);
          const pz = 2.0 + (tz - 2.0) * u;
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
        P(ctx, Math.cos(a) * r, 1.3 + Math.sin(a) * r, z, c, 0.28, 0.22);
      }
      spray(ctx, 0, 1.3, z, '#ffffff', 6, 0.6, 0.55, 0.2);
      if (t > 0.65) {
        spray(ctx, 0, 1.3, z, c, 44, 8, 0.4, 0.42);
        choqueOnda(ctx, 0, 1.2, z, c, 2.2);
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
      raio(ctx, [0, 1.35, 0.65], [rnd(0.9), 1.1 + rnd(0.7), 5.6], c, 0.15);
      return t > 0.55;
    },
    esfera: (ctx, c, t) => {
      const u = Math.min(1, t / 0.85), pz = 0.7 + u * 4.8;
      P(ctx, 0, 1.35, pz, '#ffffff', 0.55, 0.1);
      spray(ctx, 0, 1.35, pz, c, 5, 0.45, 0.65, 0.18);
      if (Math.random() < (q === 0 ? 0.5 : 0.9)) {
        raio(ctx, [0, 1.35, pz], [rnd(1.5), 1.35 + rnd(1.5), pz + rnd(1.5)], c, 0.1);
      }
      if (t > 0.85) {
        spray(ctx, 0, 1.35, pz, c, 40, 5.5, 0.4, 0.5);
        choqueOnda(ctx, 0, 1.35, pz, c, 2.1);
        return 1;
      }
    },
    ceu: (ctx, c, t) => {
      for (let n = 0; n < 2; n++) P(ctx, rnd(4.2), 6.2 + rnd(0.5), 5.2 + rnd(3), '#3b2a66', 1.35, 0.42);
      if (t > 0.2 && Math.random() < 0.7) {
        const px = rnd(2.8), pz = 5.2 + rnd(2.6);
        const topo = [px + rnd(1.5), 6.2, pz + rnd(1.1)];
        const base = [px, 0.05, pz];
        raio(ctx, topo, base, '#ffffff', 0.14);
        raio(ctx, topo, base, c, 0.34);
        spray(ctx, px, 0.25, pz, c, 10, 5.2, 0.32, 0.4, 8);
        const wp = toWorldPt(ctx, px, 1.6, pz);
        pLight.color.set(c);
        pLight.position.copy(wp);
        pLight.intensity = 10;
      }
      return t > 1.7;
    }
  };

  let lastT = 0;

  function trigger(idxOverride) {
    if (noAr || swim || rollT > 0) return;
    if (typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3) powIdx = idxOverride;
    const el = ELEMENTARIS_POWERS[elIdx];
    const [, tipo] = el.p[powIdx];
    const cor = new THREE.Color(el.cor);
    const ctx = {
      ox: hero.x, oy: hero.y, oz: hero.z,
      c: Math.cos(face), s: Math.sin(face),
      m: [0.85, 1.1, 1.35][powIdx]
    };
    const out = toWorldPt(ctx, 0, 1.35, 0.65);
    pLight.color.copy(cor);
    pLight.position.copy(out);
    pLight.intensity = 6 + powIdx * 3;
    choqueOnda(ctx, 0, 1.25, 0.65, cor, 0.55 + powIdx * 0.25);
    spray(ctx, 0, 1.35, 0.65, cor, 10 + powIdx * 4, 2.2, 0.24, 0.32);
    fxList.push({ ctx, f: FX[tipo], cor, t: 0 });
    renderUI();
  }

  function renderUI() {
    const el = ELEMENTARIS_POWERS[elIdx];
    const ctrl = document.getElementById('ctrl');
    if (ctrl) ctrl.style.setProperty('--elc', el.cor);
    const bar = document.getElementById('powBar');
    if (bar) {
      bar.style.setProperty('--elc', el.cor);
      const badge = document.getElementById('elBadge');
      if (badge) badge.textContent = el.n;
    }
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
    try { localStorage.setItem('elementaris_el', String(elIdx)); } catch (e) {}
    renderUI();
  }

  function setPower(j, autoCast) {
    if (j < 0 || j >= 3) return;
    powIdx = j;
    renderUI();
    if (autoCast && walk && !noAr && !swim && rollT <= 0) cast();
  }

  globalThis.selectElement = setElement;
  globalThis.selectPower = setPower;
  globalThis.triggerPowerFX = trigger;
  globalThis.getElementState = () => ({ elIdx, powIdx, el: ELEMENTARIS_POWERS[elIdx] });

  // Teclas 1, 2, 3 trocam o poder do elemento ativo (e lançam se estiver a pé)
  addEventListener('keydown', e => {
    if (e.repeat) return;
    if (e.code === 'Digit1') setPower(0, true);
    else if (e.code === 'Digit2') setPower(1, true);
    else if (e.code === 'Digit3') setPower(2, true);
  });

  renderUI();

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
      if (p.life <= 0) {
        scene.remove(p.m);
        parts.splice(i, 1);
        continue;
      }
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
