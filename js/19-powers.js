// ===== Integração do código literal de elementaris_efeitos.html =====
// Arquivo: js/19-powers.js
// Usa __createEfeitosModule (gerado literalmente de elementaris_efeitos.html em js/19-efeitos-literal.js)
"use strict";

const _pw = mod('poderes', () => {
  const glow = new THREE.PointLight(0xffffff, 0, 8);
  scene.add(glow);

  // Grupo local de efeitos posicionado no personagem (x, y, z) e girado em face
  // Assim TODAS as fórmulas literais de E (z=0 -> z=3.5) funcionam em qualquer lugar e direção do mapa!
  const fxGroup = new THREE.Group();
  fxGroup.background = scene.background;
  scene.add(fxGroup);

  const ef = __createEfeitosModule({ T: THREE, scene, fxGroup, glow });
  const { EL, DEF, DANO, PLANO, E, Q, V, W, girar, mirar, mola, choqueOnda, tubo, spray, atualizarMalhas, tempo, parts, fx, malhas } = ef;

  let elIdx = 0, powIdx = 0;
  try {
    const saved = localStorage.getItem('elementaris_el');
    if (saved !== null && +saved >= 0 && +saved < EL.length) elIdx = +saved;
  } catch (e) {}

  // ===== RIG E POSES DO MODELO FBX (lógica literal de criar() em elementaris_efeitos.html) =====
  const obj = anim.obj;
  const N = n => obj.getObjectByName(n);
  const rest = new Map();
  let hip = null, hip0 = null, pes = null, mem = {};
  let ready = false;

  function ensureRest() {
    if (ready) return;
    ready = true;
    const oldP = avatar.position.clone(), oldR = avatar.rotation.y;
    avatar.position.set(0, 0, 0);
    avatar.rotation.y = 0;
    avatar.updateMatrixWorld(true);
    obj.traverse(n => { if (n.isBone) rest.set(n, n.quaternion.clone()); });
    hip = N('Hip');
    hip0 = hip ? hip.position.clone() : new THREE.Vector3();
    // Pés em coordenadas LOCAIS do personagem (avatar na origem e rot=0)
    pes = ['L', 'R'].map(l => {
      const t = N(l + '_Thigh'), c = N(l + '_Calf'), f = N(l + '_Foot');
      if (!t || !c || !f) return null;
      return {
        t, c, f,
        p: avatar.worldToLocal(W(f)),
        q: f.getWorldQuaternion(Q()),
        a: W(t).distanceTo(W(c)),
        b: W(c).distanceTo(W(f))
      };
    }).filter(Boolean);
    avatar.position.copy(oldP);
    avatar.rotation.y = oldR;
    avatar.updateMatrixWorld(true);
  }

  // Função pose() copiada literalmente de elementaris_efeitos.html, com suporte a upperOnly (andando) e pés locais
  function pose(p, time, dt, forca, upperOnly) {
    ensureRest();
    const yaw0 = avatar.rotation.y, Y = V(0, 1, 0), rot = v => v.applyAxisAngle(Y, yaw0);
    if (!upperOnly) {
      rest.forEach((q, b) => b.quaternion.copy(q));
      if (hip && hip0) hip.position.copy(hip0);
    }
    const [lean, twist, h] = mola(mem, 'c', p.c, 60 * forca, 0.75, dt);
    const resp = Math.sin(time * 1.9), balanco = Math.sin(time * 0.8);
    avatar.updateMatrixWorld(true);
    if (!upperOnly && hip) {
      const alvoHip = W(hip).add(rot(V(balanco * 0.012 + twist * 0.04, Math.min(h, 0) * 1.3 + Math.max(h, 0) - 0.035 + resp * 0.005, lean * 0.22)));
      hip.position.copy(hip.parent.worldToLocal(alvoHip));
    }
    const gira = (nome, x, y, z) => {
      const b = N(nome);
      if (b) girar(b, Q().setFromEuler(new THREE.Euler(x * Math.cos(yaw0), y, z * Math.cos(yaw0))), 1);
    };
    gira('Waist', lean * 0.35, twist * 0.35, balanco * 0.012);
    gira('Spine01', lean * 0.4 + resp * 0.012, twist * 0.35, 0);
    gira('Spine02', lean * 0.25 + resp * 0.018, twist * 0.25, -balanco * 0.015);
    gira('Head', -lean * 0.55, -twist * 0.7 + Math.sin(time * 0.43) * 0.04, 0);
    for (const [l, s] of [['L', 1], ['R', -1]]) {
      const a = N(l + '_Upperarm'), b = N(l + '_Forearm'), m = N(l + '_Hand');
      if (!a || !b || !m) continue;
      const solto = [0, resp * 0.025, Math.sin(time * 1.3 + s) * 0.025], soma = d => d.map((x, i) => x + solto[i]);
      const u = mola(mem, l + 'u', soma(p[l][0]), 130 * forca, 0.7, dt);
      const f = mola(mem, l + 'f', soma(p[l][1]), 85 * forca, 0.55, dt);
      const dir = d => V(d[0] * s, d[1], d[2]).normalize().applyAxisAngle(Y, twist * 0.6 + yaw0);
      mirar(a, b, dir(u));
      mirar(b, m, dir(f));
    }
    if (upperOnly) return;
    // Pés em coordenadas LOCAIS do personagem (funciona em qualquer posição e direção!)
    const avQ = avatar.getWorldQuaternion(Q());
    for (const L of pes) {
      const alvoPe = L.p.clone();
      alvoPe.y += Math.max(h, 0);
      avatar.localToWorld(alvoPe);
      L.t.updateWorldMatrix(true, true);
      const o = W(L.t), d = alvoPe.clone().sub(o), len = Math.min(d.length(), (L.a + L.b) * 0.999);
      d.normalize();
      const x = (L.a * L.a - L.b * L.b + len * len) / (2 * len);
      const y = Math.sqrt(Math.max(0, L.a * L.a - x * x));
      const polo = rot(V(0, 0, 1)).addScaledVector(d, -d.dot(rot(V(0, 0, 1)))).normalize();
      const joelho = o.clone().addScaledVector(d, x).addScaledVector(polo, y);
      mirar(L.t, L.c, joelho.sub(o));
      mirar(L.c, L.f, alvoPe.sub(W(L.c)));
      L.f.parent.updateWorldMatrix(true, false);
      const qTarget = avQ.clone().multiply(L.q);
      L.f.quaternion.copy(L.f.parent.getWorldQuaternion(Q()).invert().multiply(qTarget));
    }
  }

  let activeCast = null, defT = 0, hitT = 0, hitEl = 0, time = 0, lastT = 0;

  function startCast(idxOverride) {
    if (!walk || noAr || swim || rollT > 0 || activeCast) return false;
    if (typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3) powIdx = idxOverride;
    const e = EL[elIdx];
    const p = e.p[powIdx];
    // Atualiza o frame local do efeito para a posição e direção atuais do personagem
    fxGroup.position.copy(hero);
    fxGroup.rotation.y = face;
    fxGroup.updateMatrixWorld(true);
    ef.setTarget(fxGroup);
    mem = {};
    activeCast = { p, t: 0, saiu: false, cor: new THREE.Color(e.cor), elIdx, powIdx };
    renderUI();
    return true;
  }

  // Chamada EXATAMENTE DEPOIS de anim.mixer.update(dt) em js/13-hero-controls.js
  function applyPoseStep(dt, speed) {
    if (!walk || noAr || swim || rollT > 0) {
      activeCast = null;
      return;
    }
    time += dt;
    const upperOnly = speed > 0.35;
    if (hitT > 0) {
      hitT -= dt;
      pose(DANO[hitEl][0], time, dt, 2.4, upperOnly);
      return;
    }
    if (defT > 0) {
      defT -= dt;
      pose(DEF[elIdx], time, dt, 1.8, upperOnly);
      return;
    }
    if (!activeCast) return;

    const e = EL[activeCast.elIdx];
    activeCast.t += dt;
    const t = activeCast.t;
    const [, tipo, prep, solta] = activeCast.p;

    // Tempos LITERAIS do elementaris_efeitos.html:
    // t < .55: prep (forca = .8)
    // t < 1.25: solta (forca = 2.2)
    // t >= 1.25 .. 1.8: postura e.g (forca = .6)
    const atual = t < 0.55 ? prep : t < 1.25 ? solta : e.g;
    pose(atual, time, dt, t < 0.55 ? 0.8 : t < 1.25 ? 2.2 : 0.6, upperOnly);
    avatar.updateMatrixWorld(true);

    // Mãos convertidas para o espaço local do fxGroup (onde o atacante está em z=0, igual ao HTML!)
    const m = fxGroup.worldToLocal(N('L_Hand').getWorldPosition(V()));
    const d = fxGroup.worldToLocal(N('R_Hand').getWorldPosition(V()));
    if (t < 0.68) {
      spray(d, activeCast.cor, 2, 0.5, 0.16, 0.25);
      spray(m, activeCast.cor, 2, 0.5, 0.16, 0.25);
    } else if (!activeCast.saiu) {
      activeCast.saiu = true;
      const n = activeCast.powIdx;
      const o = tipo == 'bola' || tipo == 'raios' ? d : m.clone().lerp(d, 0.5);
      fx.push({ m: [0.8, 1.1, 1.4][n], f: E[tipo], o, c: activeCast.cor, t: 0 });
      glow.color.copy(activeCast.cor);
      glow.position.copy(fxGroup.localToWorld(o.clone()));
      glow.intensity = 15 + n * 15;
      choqueOnda(o, activeCast.cor, 0.5 + n * 0.3);
      for (let i = 0; i < 5 + n * 3; i++) {
        const dir = V(ef.rnd(2), ef.rnd(2), ef.rnd(2)).normalize().multiplyScalar(0.5 + n * 0.3);
        tubo([o.clone(), o.clone().add(dir)], 0.05 + n * 0.02, activeCast.cor, 0.7, 0.3);
      }
    }
    if (t > 1.8) activeCast = null;
  }

  function renderUI() {
    const el = EL[elIdx];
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
    elIdx = ((i % EL.length) + EL.length) % EL.length;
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
  globalThis.triggerDefensePose = (dur = 1.2) => { if (!walk || noAr || swim || rollT > 0) return; activeCast = null; mem = {}; defT = dur; };
  globalThis.triggerHitPose = (el = elIdx, dur = 0.9) => { if (!walk || noAr || swim) return; activeCast = null; mem = {}; hitEl = el; hitT = dur; };
  globalThis.getElementState = () => ({ elIdx, powIdx, el: EL[elIdx] });
  globalThis.verifyAllPoses = () => {
    const rows = [], seen = new Set(); let dup = 0;
    EL.forEach(e => e.p.forEach(([nm, tipo, prep, solta]) => {
      const sig = JSON.stringify([prep, solta]);
      if (seen.has(sig)) dup++;
      seen.add(sig);
      rows.push({ elemento: e.n, poder: nm, efeito: tipo, prep, solta });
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

  // Loop de atualização dos efeitos literais de elementaris_efeitos.html
  return t => {
    const dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0;
    lastT = t;
    if (!dt) return;
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      ef.M = f.m;
      const fim = f.f(f.o, f.c, f.t);
      ef.M = 1;
      if (fim) fx.splice(i, 1);
    }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        if (p.m.parent) p.m.parent.remove(p.m);
        p.m.material.dispose();
        parts.splice(i, 1);
        continue;
      }
      p.v.y -= p.grav * dt;
      p.m.position.addScaledVector(p.v, dt);
      p.m.scale.setScalar(p.s * p.life / p.max);
    }
    glow.intensity *= 0.93;
    tempo.value += dt;
    atualizarMalhas(dt);
    ef.tremor *= 0.9;
  };
});
