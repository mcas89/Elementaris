// Minimapa/bússola com dados reais do mundo e efeitos sonoros sintetizados (sem arquivos de áudio).
// Só lê o estado do jogo; não altera movimento nem poderes.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- minimapa ---------- */
  var ALVO = { x: 460, z: 460 }; // Vila das Chamas (missão atual)
  var base, mini, mx;
  function criarMapa() {
    base = document.createElement('canvas'); base.width = base.height = 1200; // 0,5 px por metro, de -1200 a 1200
    var g = base.getContext('2d');
    g.fillStyle = '#5f8246'; g.fillRect(0, 0, 1200, 1200);
    g.setTransform(.5, 0, 0, .5, 600, 600);
    function disco(x, z, r, cor) { g.fillStyle = cor; g.beginPath(); g.arc(x, z, r, 0, 6.283); g.fill(); }
    function linha(pts, w, cor) { g.strokeStyle = cor; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.stroke(); }
    function hex(n) { return '#' + ('000000' + n.toString(16)).slice(-6); }
    R.forEach(function (r) { disco(r.x, r.z, r.s * .6, hex(r.c)); });
    LAKES.forEach(function (l) { disco(l[0], l[1], l[2], '#3f8fd0'); });
    RIVERS.forEach(function (r) { linha(r[1], r[0], '#3f8fd0'); });
    ROADS.forEach(function (r) { linha(r[1], r[0] + 8, '#d8c28c'); });
    R.forEach(function (r) { disco(r.x, r.z, 22, '#f6ecd2'); });
    var b = $('mapa'); b.textContent = ''; b.style.background = '#5f8246';
    mini = document.createElement('canvas'); mini.width = mini.height = 200;
    mini.style.cssText = 'position:static!important;width:100%!important;height:100%!important;display:block;pointer-events:none';
    b.appendChild(mini); mx = mini.getContext('2d');
  }
  var PONTOS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'], ultimoTexto = '';
  function pintarMapa() {
    var lado = 200; // metros à volta: 200 px de base = 400 m
    mx.fillStyle = '#5f8246'; mx.fillRect(0, 0, 200, 200);
    mx.drawImage(base, 600 + hero.x * .5 - lado / 2, 600 + hero.z * .5 - lado / 2, lado, lado, 0, 0, 200, 200);
    var dx = ALVO.x - hero.x, dz = ALVO.z - hero.z, d = Math.hypot(dx, dz), k = Math.min(d * .5, 78) / (d || 1);
    mx.fillStyle = '#ffb23c'; mx.strokeStyle = '#000'; mx.lineWidth = 3;
    mx.beginPath(); mx.arc(100 + dx * k, 100 + dz * k, 8, 0, 6.283); mx.stroke(); mx.fill();
    mx.save(); mx.translate(100, 100); mx.rotate(Math.PI - face);
    mx.fillStyle = '#6fd8ff'; mx.beginPath(); mx.moveTo(0, -17); mx.lineTo(11, 12); mx.lineTo(0, 6); mx.lineTo(-11, 12); mx.closePath(); mx.stroke(); mx.fill(); mx.restore();
    var grau = (Math.atan2(Math.sin(face), -Math.cos(face)) * 180 / Math.PI + 360) % 360;
    var dir = PONTOS[Math.round(grau / 45) % 8], dist = Math.round(d) + 'm';
    if (dir + dist !== ultimoTexto) { ultimoTexto = dir + dist; HUD.set({ direcao: dir, distancia: dist }); }
  }

  /* ---------- sons ---------- */
  var ctx, saida, ruidoBuf, ligado = true;
  try { ligado = localStorage.getItem('elementaris_sfx') !== '0'; } catch (e) {}
  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); saida = ctx.createGain(); saida.gain.value = .5; saida.connect(ctx.destination);
      ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      var d = ruidoBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function envelope(vol, dur, atraso) {
    var g = ctx.createGain(), t = ctx.currentTime + (atraso || 0);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.03, dur / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    g.connect(saida); return { g: g, t: t };
  }
  function tom(tipo, f1, f2, dur, vol, atraso) {
    if (!ligado || !audio()) return;
    var e = envelope(vol, dur, atraso), o = ctx.createOscillator();
    o.type = tipo; o.frequency.setValueAtTime(f1, e.t); o.frequency.exponentialRampToValueAtTime(f2, e.t + dur);
    o.connect(e.g); o.start(e.t); o.stop(e.t + dur);
  }
  function chiado(filtro, f1, f2, dur, vol, atraso) {
    if (!ligado || !audio()) return;
    var e = envelope(vol, dur, atraso), s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = ruidoBuf; f.type = filtro; f.frequency.setValueAtTime(f1, e.t); f.frequency.exponentialRampToValueAtTime(f2, e.t + dur);
    s.connect(f); f.connect(e.g); s.start(e.t, Math.random()); s.stop(e.t + dur);
  }
  // n = 0 fraco, 1 médio, 2 forte
  window.somPoder = function (el, n) {
    var d = .5 + n * .45, v = .35 + n * .15;
    if (el === 0) { chiado('lowpass', 2200, 180, d, v); tom('sawtooth', 160, 45, d, v * .4); }
    if (el === 1) { chiado('bandpass', 500, 1600, d, v); tom('sine', 420, 120, d * .7, v * .5); for (var i = 0; i < 4 + n * 3; i++) tom('sine', 500 + Math.random() * 700, 1400, .07, .12, i * .07); }
    if (el === 2) { chiado('bandpass', 300, 2600, d * .6, v * 1.3); chiado('bandpass', 2600, 400, d, v, d * .3); }
    if (el === 3) { for (var j = 0; j < 5 + n * 5; j++) chiado('highpass', 1800, 4000, .05, v, j * .045 + Math.random() * .03); tom('square', 90, 40, d, v * .35); }
    if (n === 2) tom('sine', 85, 28, 1.1, .8, .25);
  };
  window.somCarga = function (el) { var f = [180, 300, 420, 120][el]; tom(el === 3 ? 'sawtooth' : 'triangle', f, f * 2.5, .55, .14); };
  window.somDefesa = function (el) { tom('triangle', 180, 520, .45, .35); window.somPoder(el, 0); };
  var clique = function () { tom('triangle', 880, 660, .08, .18); };

  /* ---------- sons do ambiente: o volume segue a distância ---------- */
  var amb;
  function canal(tipo, freq, q) {
    var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = ruidoBuf; s.loop = true; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(saida); s.start(0, Math.random()); return { g: g, f: f };
  }
  function distTrecho(x, z, a, b) {
    var dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k);
  }
  function perto(d, alcance) { var k = Math.max(0, 1 - Math.max(0, d) / alcance); return k * k; }
  function ambiente() {
    if (!ctx) return;
    if (!amb) amb = { rio: canal('bandpass', 750, .6), vento: canal('lowpass', 380, 1), lava: canal('lowpass', 140, 2) };
    var x = hero.x, z = hero.z, agua = 1e9;
    RIVERS.forEach(function (r) { for (var i = 1; i < r[1].length; i++) agua = Math.min(agua, distTrecho(x, z, r[1][i - 1], r[1][i]) - r[0] / 2); });
    LAKES.forEach(function (l) { agua = Math.min(agua, Math.hypot(x - l[0], z - l[1]) - l[2]); });
    var ventos = perto(Math.hypot(x - R[2].x, z - R[2].z) - 100, 300), chamas = perto(Math.hypot(x - R[3].x, z - R[3].z) - 100, 250);
    var tempestade = perto(Math.hypot(x - R[4].x, z - R[4].z) - 100, 300);
    var on = ligado && walk && document.body.classList.contains('playing') && !document.hidden ? 1 : 0, t = ctx.currentTime;
    amb.rio.g.gain.setTargetAtTime(on * perto(agua, 60) * .45, t, .2);
    amb.rio.f.frequency.setTargetAtTime(650 + Math.random() * 350, t, .1);
    amb.vento.g.gain.setTargetAtTime(on * (.05 + ventos * .5) * (.6 + .4 * Math.sin(t * .7)), t, .4);
    amb.lava.g.gain.setTargetAtTime(on * chamas * .8, t, .3);
    if (!on) return;
    if (Math.random() < chamas * .25) chiado('highpass', 2500, 5000, .04, .15);
    if (Math.random() < tempestade * .012) { chiado('lowpass', 500, 60, 1.8, .7); tom('sine', 70, 30, 1.4, .4); }
  }

  function ligar() {
    criarMapa();
    HUD.aoUsar(function () { tom('sine', 420, 900, .25, .3); tom('sine', 640, 1300, .25, .2, .1); });
    document.addEventListener('pointerdown', function (e) {
      audio();
      if (e.target.closest && e.target.closest('.el-orb,#hudTop button,#itens button,#janela button')) clique();
    }, true);
    document.addEventListener('keydown', audio, { once: true });
    var cfg = document.querySelector('.cfg-actions');
    var bt = document.createElement('button'); bt.type = 'button';
    function rotulo() { bt.textContent = 'Efeitos sonoros: ' + (ligado ? 'ligados' : 'desligados'); }
    bt.onclick = function () { ligado = !ligado; try { localStorage.setItem('elementaris_sfx', ligado ? '1' : '0'); } catch (e) {} rotulo(); };
    rotulo(); cfg.appendChild(bt);

    var antes = { nado: false, cast: false, ar: false, rola: false, x: hero.x, z: hero.z, passo: 0, t: 0, mapa: 0 };
    function quadro(t) {
      requestAnimationFrame(quadro);
      var dt = Math.min((t - antes.t) / 1000, .1); antes.t = t;
      if (!document.body.classList.contains('playing') || !(dt > 0)) return;
      var andou = Math.hypot(hero.x - antes.x, hero.z - antes.z); antes.x = hero.x; antes.z = hero.z;
      if (walk) {
        var cast = window.isPowerCasting && window.isPowerCasting();
        if (cast && !antes.cast) window.somCarga(window.getElementState ? window.getElementState().elIdx : 0);
        antes.cast = cast;
        if (noAr !== antes.ar) { if (noAr) tom('sine', 220, 480, .18, .22); else chiado('lowpass', 500, 90, .16, .4); antes.ar = noAr; }
        var rola = rollT > 0; if (rola && !antes.rola) chiado('bandpass', 900, 250, .35, .35); antes.rola = rola;
        if (!noAr && !rola && andou < 5 && !swim) { antes.passo += andou; if (antes.passo > 1.9) { antes.passo = 0; chiado('lowpass', 900, 150, .09, .22); } }
      }
      if (walk && swim) { antes.braco = (antes.braco || 0) + andou; if (antes.braco > 2.5) { antes.braco = 0; chiado('bandpass', 1200, 400, .3, .3); } }
      if (walk && !!swim !== antes.nado) { antes.nado = !!swim; if (swim) chiado('bandpass', 1800, 250, .6, .6); }
      if (t - antes.mapa > 100) { antes.mapa = t; pintarMapa(); ambiente(); }
    }
    requestAnimationFrame(quadro);
  }
  // espera o jogo (game.bundle.js) terminar de carregar
  var espera = setInterval(function () {
    var ok; try { ok = !!(hero && ROADS && $('iniciar').onclick); } catch (e) { ok = false; }
    if (ok) { clearInterval(espera); ligar(); }
  }, 300);
})();
