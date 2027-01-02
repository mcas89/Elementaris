// ===== Integração do código literal de elementaris_efeitos.html =====
// Arquivo: js/19-powers.js
// Usa __createEfeitosModule (gerado literalmente de elementaris_efeitos.html em js/19-efeitos-literal.js)
"use strict";

const _pw = mod('poderes', () => {
  const glow = new THREE.PointLight(0xffffff, 0, 8);
  scene.add(glow);

  const ef = __createEfeitosModule({ T: THREE, scene, glow, altura: () => ren.domElement.height });
  globalThis.efeitos = ef; // usado pelos vestígios em 20-reacoes.js
  setTimeout(() => { globalThis.combate = { ef, DUR }; }); // usado pelo duelo (26-duelo.js)
  const { EL, DEF, DANO, E, Q, V, W, girar, mirar, mola, choqueOnda, tubo, spray, atualizarMalhas, tempo, fx } = ef;
  const vel = new THREE.Vector3(), antesPos = new THREE.Vector3();
  const SEGUE = ['rajada', 'raios'], AREA = ['meteoros', 'ceu'];
  const DUR = { bolhas: 2, bolasfogo: 2, bola: 1.3, rajada: 1.3, canhao: 1.3, raios: .7, esfera: 1.7, onda: 1.8, tsunami: 2.4, torre: 3, meteoros: 1.4, ceu: 1.8 };
  const paraMundo = (p, b) => p.clone().applyAxisAngle(V(0, 1, 0), b.yaw).add(b.o);
  const maos = b => {
    const local = n => N(n).getWorldPosition(V()).sub(b.o).applyAxisAngle(V(0, 1, 0), -b.yaw);
    return [local('L_Hand'), local('R_Hand')];
  };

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
    guardar();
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

  ensureRest(); // guarda a pose neutra logo no início (personagem parado)
  // Cópia dos ossos antes da pose do poder, para desfazer no quadro seguinte
  const copia = [...rest.keys()].map(b => [b, b.quaternion.clone()]), hipCopia = new THREE.Vector3();
  let temCopia = false;
  function guardar() {
    for (const [b, q] of copia) q.copy(b.quaternion);
    if (hip) hipCopia.copy(hip.position);
    temCopia = true;
  }
  globalThis.undoPowerPose = () => {
    if (!temCopia) return;
    for (const [b, q] of copia) b.quaternion.copy(q);
    if (hip) hip.position.copy(hipCopia);
    temCopia = false;
  };

  let activeCast = null, defEl = 0, defT = 0, hitT = 0, hitEl = 0, time = 0, lastT = 0;

  // Poder 3 (mais forte): recarga. Poder 2 (médio): segurar o botão carrega.
  const RECARGA = 10000, CARGA_MAX = 2;
  let recargaTotal = RECARGA;
  let prontoEm = 0;
  const falta = () => Math.max(0, prontoEm - performance.now());
  const soltar = () => { if (activeCast) activeCast.segurando = false; };

  function startCast(idxOverride) {
    if (!walk || noAr || swim || rollT > 0 || activeCast) return false;
    const pedido = typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3 ? idxOverride : powIdx;
    if (pedido === 2 && falta() > 0) return false;
    if (typeof idxOverride === 'number' && idxOverride >= 0 && idxOverride < 3) powIdx = idxOverride;
    const e = EL[elIdx];
    const p = e.p[powIdx];
    mem = {};
    activeCast = { p, carga: 0, segurando: false, t: 0, saiu: false, cor: new THREE.Color(e.cor), elIdx, powIdx };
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
      pose(DEF[defEl], time, dt, 1.8, upperOnly);
      return;
    }
    if (!activeCast) return;

    const e = EL[activeCast.elIdx];
    activeCast.t += dt;
    if (activeCast.segurando) { // fica na pose de preparo enquanto o botão está apertado
      activeCast.t = Math.min(activeCast.t, 0.54);
      activeCast.carga = Math.min(1, activeCast.carga + dt / CARGA_MAX);
    }
    const t = activeCast.t;
    const [, tipo, prep, solta] = activeCast.p;

    // Tempos LITERAIS do elementaris_efeitos.html:
    // t < .55: prep (forca = .8)
    // t < 1.25: solta (forca = 2.2)
    // t >= 1.25 .. 1.8: postura e.g (forca = .6)
    const atual = t < 0.55 ? prep : t < 1.25 ? solta : e.g;
    pose(atual, time, dt, t < 0.55 ? 0.8 : t < 1.25 ? 2.2 : 0.6, upperOnly);
    avatar.updateMatrixWorld(true);

    // Origem calculada AGORA, com a posição e direção atuais (nunca fica para trás)
    const base = { o: avatar.position.clone(), yaw: face };
    const [m, d] = maos(base);
    if (t < 0.68) {
      const c = activeCast.carga;
      for (const h of [m, d]) spray(paraMundo(h, base), activeCast.cor, 2 + Math.round(c * 6), 0.5 + c * 0.6, 0.16 + c * 0.3, 0.25);
    } else if (!activeCast.saiu) {
      activeCast.saiu = true;
      if (globalThis.somPoder) globalThis.somPoder(activeCast.elIdx, activeCast.powIdx);
      const n = activeCast.powIdx, carga = activeCast.carga;
      const aqui = forcaIlha(activeCast.elIdx); // bônus ou perda de força da ilha
      if (n === 2) { recargaTotal = aqui.recarga; prontoEm = performance.now() + recargaTotal; }
      const o = tipo == 'bola' || tipo == 'raios' ? d : m.clone().lerp(d, 0.5);
      const frente = V(0, 0, 1).applyAxisAngle(V(0, 1, 0), face);
      fx.push({ m: [0.8, 1.1, 1.4][n] * (1 + carga * 0.5) * aqui.f, k: (1 + carga * 0.8) * aqui.f, tipo, f: E[tipo], o, c: activeCast.cor, t: 0, base,
        vel: AREA.includes(tipo) || SEGUE.includes(tipo) ? 0 : Math.max(0, vel.dot(frente)), frente });
      // colisão real: só marca e causa dano o que o poder encostar
      lancar(fx[fx.length - 1], [6, 9, 13][n] * (1 + carga * 0.5) * aqui.f, activeCast.elIdx, n === 2);
      const w = paraMundo(o, base);
      glow.color.copy(activeCast.cor);
      glow.position.copy(w);
      glow.intensity = 15 + n * 15;
      choqueOnda(w, activeCast.cor, (0.5 + n * 0.3) * (1 + carga));
      for (let i = 0; i < 5 + n * 3; i++) {
        const dir = V(ef.rnd(2), ef.rnd(2), ef.rnd(2)).normalize().multiplyScalar(0.5 + n * 0.3);
        tubo([w.clone(), w.clone().add(dir)], 0.05 + n * 0.02, activeCast.cor, 0.7, 0.3);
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
    if (j === 2 && falta() > 0) return;
    if (noAr || swim || rollT > 0) return;
    powIdx = j;
    renderUI();
    if (autoCast && walk && startCast(j) && j === 1) activeCast.segurando = true;
  }

  globalThis.selectElement = setElement;
  globalThis.selectPower = setPower;
  globalThis.triggerPowerCast = startCast;
  globalThis.triggerPowerFX = startCast;
  globalThis.isPowerCasting = () => !!(activeCast || defT > 0 || hitT > 0);
  globalThis.applyPowerPose = applyPoseStep;
  globalThis.triggerDefensePose = (dur = 3) => { if (!walk || noAr || swim || rollT > 0 || defT > 0) return; activeCast = null; mem = {}; defEl = elIdx; defT = dur; if (globalThis.somDefesa) globalThis.somDefesa(elIdx); };
  // Chame quando um ataque inimigo atingir a barreira (ainda não há inimigo no jogo)
  globalThis.triggerBlock = () => { if (defT > 0) ef.bloquear(defEl, avatar.position, face); };
  document.querySelectorAll('[data-def]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); globalThis.triggerDefensePose(); }));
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
    else if (e.code === 'Digit4') globalThis.triggerDefensePose();
  });
  addEventListener('keyup', e => { if (e.code === 'Digit2') soltar(); });
  addEventListener('blur', soltar);
  const botaoMedio = document.querySelector('[data-pow="1"]');
  if (botaoMedio) {
    let dedo = null;
    botaoMedio.addEventListener('pointerdown', e => { dedo = e.pointerId; botaoMedio.setPointerCapture(dedo); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])
      botaoMedio.addEventListener(ev, e => { if (e.pointerId === dedo) { dedo = null; soltar(); } });
    botaoMedio.addEventListener('contextmenu', e => e.preventDefault());
  }

  // Botão do poder forte: mostra a contagem enquanto recarrega
  const botaoForte = document.querySelector('[data-pow="2"]');
  let mostrado = -1;
  function recargaUI() {
    const ms = falta(), s = Math.ceil(ms / 1000);
    botaoForte.style.setProperty('--rec', (ms / recargaTotal * 360) + 'deg');
    const nome = s ? s + 's' : EL[elIdx].p[2][0], lbl = botaoForte.querySelector('.pn');
    if (lbl.textContent !== nome) lbl.textContent = nome;
    if (s !== mostrado) {
      mostrado = s;
      botaoForte.classList.toggle('recarregando', s > 0);
      botaoForte.setAttribute('aria-disabled', s > 0);
    }
  }

  renderUI();

  // Loop de atualização dos efeitos literais de elementaris_efeitos.html
  return t => {
    const dt = lastT ? Math.min((t - lastT) / 1000, 0.05) : 0;
    lastT = t;
    recargaUI();
    if (!dt) return;
    vel.copy(avatar.position).sub(antesPos).divideScalar(dt); vel.y = 0;
    if (vel.length() > 40) vel.set(0, 0, 0); // teleporte
    antesPos.copy(avatar.position);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i];
      f.t += dt;
      if (SEGUE.includes(f.tipo)) {
        f.base = { o: avatar.position.clone(), yaw: face };
        const [m, d] = maos(f.base);
        f.o = f.tipo == 'raios' ? d : m.lerp(d, 0.5);
      } else if (f.vel) f.base.o.addScaledVector(f.frente, f.vel * dt);
      f.base.k = f.k;
      f.base.c = f.tipo === 'onda' ? V() : f.o; // a onda cresce a partir do chão; os outros, das mãos
      ef.base = f.base;
      ef.M = f.m * (0.25 + 0.75 * ef.some(f.t, DUR[f.tipo]));
      ef.corte = f.corte || 0;
      const fim = f.f(f.o, f.c, f.t);
      ef.corte = 0;
      ef.M = 1;
      ef.base = null;
      if (fim) fx.splice(i, 1);
    }
    const ativo = defT > 0 && walk;
    if (ativo) defT -= dt;
    ef.defesa(defEl, ativo, avatar.position, face, t / 1000, dt);
    ef.particulas(dt);
    glow.intensity *= 0.93;
    tempo.value += dt;
    atualizarMalhas(dt);
    ef.tremor *= 0.9;
  };
});
