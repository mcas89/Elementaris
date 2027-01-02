// Duelo com a Mestra das Águas e queda dos NPCs atingidos por poderes.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ef, DUR, mestra, quedaBase, duelo = null;
  var raiz = document.createElement('div');
  raiz.innerHTML = '<button type="button" id="bDuelo" hidden>Duelar</button>' +
    '<div id="chefe" hidden><span>Mestra das Águas</span><div><i></i></div></div><div id="dmsg" role="status"></div>';
  var css = document.createElement('style');
  css.textContent = '#bDuelo{position:fixed;z-index:9;left:50%;top:58%;transform:translateX(-50%);padding:10px 26px;font:700 17px Georgia,serif;color:#fff;background:linear-gradient(#2a7ad0,#0f2f5a);border:2px solid #c9a862;border-radius:24px;box-shadow:0 0 18px #2f9bff}' +
    '#chefe{position:fixed;z-index:9;left:50%;top:84px;transform:translateX(-50%);width:min(300px,40vw);text-align:center;font:700 13px Georgia,serif;color:#dff1ff;text-shadow:0 1px 4px #000;pointer-events:none}' +
    '#chefe div{height:10px;background:#000b;border:1px solid #c9a862;border-radius:5px;overflow:hidden}#chefe i{display:block;height:100%;width:100%;background:linear-gradient(#5fc4ff,#1258a8);transition:width .3s}' +
    '#dmsg{position:fixed;z-index:13;left:50%;top:30%;transform:translateX(-50%);font:700 24px Georgia,serif;color:#ffe9b0;text-shadow:0 2px 8px #000;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .3s}#dmsg.on{opacity:1}' +
    '#bDuelo[hidden],#chefe[hidden]{display:none}';
  document.head.appendChild(css); document.body.appendChild(raiz);
  function aviso(t) { var m = $('dmsg'); m.textContent = t; m.classList.add('on'); clearTimeout(m.t); m.t = setTimeout(function () { m.classList.remove('on'); }, 1800); }

  // onde o poder está agora: trecho [a, b] no chão e raio de acerto
  function anda(t, d) { return 10 * (1 - Math.pow(1 - Math.min(1, t / d), 1.7)); }
  function area(f) {
    var d = DUR[f.tipo] || 1.4, z = f.o.z, a, b, r = 1.2, frente = z + anda(f.t, d);
    if (f.tipo === 'rajada' || f.tipo === 'raios') { if (f.t > 1) return null; a = z; b = z + Math.min(9, f.t * 16); }
    else if (f.tipo === 'meteoros' || f.tipo === 'ceu') { if (f.t < .55) return null; a = b = 3.5; r = 2.4; }
    else if (f.tipo === 'torre') { a = b = 1.5 + anda(f.t, 3) * .85; r = 2; }
    else { a = Math.max(z, frente - .9); b = frente; if (f.tipo === 'onda' || f.tipo === 'tsunami') r = 2.3; }
    function mundo(k) { return { x: f.base.o.x + Math.sin(f.base.yaw) * k, z: f.base.o.z + Math.cos(f.base.yaw) * k }; }
    return { a: mundo(a), b: mundo(b), r: r };
  }
  function toca(s, x, z) {
    var dx = s.b.x - s.a.x, dz = s.b.z - s.a.z, k = Math.max(0, Math.min(1, ((x - s.a.x) * dx + (z - s.a.z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - s.a.x - dx * k, z - s.a.z - dz * k) < s.r;
  }

  function cair(n) {
    if (n.caido) return;
    var clipe = n.queda || quedaBase; if (!clipe) return;
    n.mixer.stopAllAction(); n.atual = null; n.destino = null; n.caido = true;
    var a = n.mixer.clipAction(clipe); a.setLoop(2200, 1); a.clampWhenFinished = true; a.reset().play(); // 2200 = LoopOnce
    n.levantar = setTimeout(function () { a.fadeOut(.4); n.caido = false; n.trocar(n.parar); }, 5500);
  }
  function vidaJogador(v) { HUD.set({ vida: [v, HUD.dados.vida[1]] }); }
  function fim(texto) { duelo = null; $('chefe').hidden = true; mestra.ocupado = false; aviso(texto); setTimeout(function () { vidaJogador(HUD.dados.vida[1]); }, 2500); }
  function comecar() {
    duelo = { hp: 160, t: 1.8, prox: 1.8, solta: 0, lado: 1 }; mestra.ocupado = true; vidaJogador(HUD.dados.vida[1]);
    $('chefe').hidden = false; $('chefe').querySelector('i').style.width = '100%'; aviso('Duelo! Defenda ou desvie');
  }
  $('bDuelo').onclick = comecar;

  function atacar() {
    var furia = duelo.hp < 80, s = Math.random(), golpe = s < (furia ? .4 : .6) ? ['bola', 1.1, 9] : s < .85 ? ['onda', 1.2, 14] : ['tsunami', 1.4, 22];
    var p = mestra.g.position, yaw = Math.atan2(hero.x - p.x, hero.z - p.z) + (Math.random() - .5) * .12;
    var base = { o: p.clone(), yaw: yaw }, o = new mestra.g.position.constructor(0, 1.15, .6);
    ef.fx.push({ inimigo: true, dano: golpe[2], m: golpe[1], tipo: golpe[0], f: ef.E[golpe[0]], o: o, c: '#2f9bff', t: 0, base: base, vel: 0, frente: null });
    if (window.somPoder) window.somPoder(1, golpe[0] === 'bola' ? 0 : golpe[0] === 'onda' ? 1 : 2);
  }
  function mestraLuta(dt) {
    var p = mestra.g.position, dx = hero.x - p.x, dz = hero.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (d > 35) return fim('Você saiu do duelo');
    mestra.g.rotation.y = Math.atan2(dx, dz);
    if (duelo.solta > 0) { duelo.solta -= dt; if (duelo.solta <= 0) atacar(); return; }
    duelo.t += dt; duelo.prox -= dt;
    if (duelo.prox <= 0) {
      duelo.prox = (duelo.hp < 80 ? 2 : 2.8) + Math.random(); duelo.solta = .8; duelo.lado *= -1;
      var a = mestra.gesto[mestra.gesto.length - 1]; if (a) { mestra.trocar(a); a.timeScale = 2.5; a.time = 1.2; }
      return;
    }
    if (duelo.prox < 1.6) { // mantém a distância e circula para desviar
      var ir = d > 10 ? 1 : d < 6 ? -1 : 0, vx = dx / d * ir + dz / d * duelo.lado, vz = dz / d * ir - dx / d * duelo.lado;
      var nx = p.x + vx * dt * 2, nz = p.z + vz * dt * 2;
      if (Math.hypot(nx - mestra.casa[0], nz - mestra.casa[1]) < 12 && Math.abs(at(nx, nz) - p.y) < .6) p.set(nx, at(nx, nz), nz);
      mestra.trocar(mestra.andar || mestra.parar);
    } else mestra.trocar(mestra.parar);
  }

  function golpes() {
    ef.fx.forEach(function (f) {
      var s = area(f); if (!s) return;
      f.acertou = f.acertou || new Set();
      if (f.inimigo) {
        if (f.acertou.has(hero) || !toca(s, hero.x, hero.z)) return;
        f.acertou.add(hero);
        if (!duelo) return;
        if (window.isDefending && window.isDefending()) { window.triggerBlock(); return aviso('BLOQUEADO!'); }
        if (rollT > 0) return aviso('Desviou!');
        if (window.triggerHitPose) window.triggerHitPose(1);
        var v = Math.max(0, HUD.dados.vida[0] - f.dano); vidaJogador(v);
        if (!v) fim('Você foi derrotado');
        return;
      }
      window.NPCS.forEach(function (n) {
        var p = n.g.position;
        if (!n.g.visible || f.acertou.has(n) || !toca(s, p.x, p.z)) return;
        f.acertou.add(n);
        if (n !== mestra) return cair(n);
        if (!duelo) return; // fora do duelo a mestra não é ferida
        var dano = f.m < 1 ? 10 : f.m < 1.3 ? 20 : 35;
        duelo.hp = Math.max(0, duelo.hp - dano); $('chefe').querySelector('i').style.width = duelo.hp / 1.6 + '%'; aviso('-' + dano);
        if (!duelo.hp) { fim('Vitória!'); cair(mestra); }
      });
    });
  }

  var antes = 0;
  function quadro(ms) {
    requestAnimationFrame(quadro);
    var dt = Math.min((ms - antes) / 1000, .1) || 0; antes = ms;
    var jogando = walk && !$('inicio').offsetParent && document.body.classList.contains('playing');
    var p = mestra.g.position;
    $('bDuelo').hidden = !(jogando && !duelo && !mestra.caido && Math.hypot(hero.x - p.x, hero.z - p.z) < 7);
    if (!jogando) { if (duelo) fim('Duelo encerrado'); return; }
    if (duelo) mestraLuta(dt);
    golpes();
  }
  var espera = setInterval(function () {
    if (!window.NPCS || !window.combate) return;
    clearInterval(espera);
    ef = window.combate.ef; DUR = window.combate.DUR; mestra = window.NPCS[0];
    window.NPCS.some(function (n) { if (n.queda) quedaBase = n.queda; return !!n.queda; });
    window.iniciarDuelo = comecar;
    requestAnimationFrame(quadro);
  }, 500);
})();
