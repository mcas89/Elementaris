// ===== Música ambiente gerada no navegador (sem arquivo de áudio) =====
// Fica fora do bundle para funcionar já na tela inicial.
(function () {
  var KEY = 'elementaris_musica';
  var ligada = true, ctx = null, master = null, timer = null, prox = 0, passo = 0;
  try { ligada = localStorage.getItem(KEY) !== '0'; } catch (e) {}

  // Ré menor, Si bemol, Fá, Dó (frequências em Hz)
  var ACORDES = [[146.8, 220, 293.7, 349.2], [116.5, 233.1, 293.7, 349.2],
                 [174.6, 261.6, 349.2, 440], [130.8, 196, 261.6, 329.6]];
  var DUR = 6;

  function nota(freq, inicio, dur, vol, tipo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.value = freq;
    g.gain.setValueAtTime(0, inicio);
    g.gain.linearRampToValueAtTime(vol, inicio + Math.min(1.5, dur * 0.3));
    g.gain.linearRampToValueAtTime(0, inicio + dur);
    o.connect(g); g.connect(master);
    o.start(inicio); o.stop(inicio + dur);
  }

  function agenda() {
    if (prox < ctx.currentTime) prox = ctx.currentTime + 0.1;
    while (prox < ctx.currentTime + 2) {
      var ac = ACORDES[passo % ACORDES.length];
      ac.forEach(function (f) { nota(f, prox, DUR + 1, 0.05, 'triangle'); });
      // pequeno dedilhado por cima do acorde
      [1, 2, 3, 2].forEach(function (n, i) { nota(ac[n] * 2, prox + i * DUR / 4, 1.4, 0.035, 'sine'); });
      prox += DUR; passo++;
    }
  }

  function tocar() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    if (!ctx) {
      ctx = new A();
      master = ctx.createGain(); master.gain.value = 0.6; master.connect(ctx.destination);
    }
    if (!timer) { agenda(); timer = setInterval(agenda, 500); }
    ctx.resume();
  }

  function parar() {
    if (ctx) ctx.suspend();
  }

  function pintar() {
    document.querySelectorAll('.btn-musica').forEach(function (b) {
      b.textContent = 'Música: ' + (ligada ? 'ligada' : 'desligada');
      b.setAttribute('aria-pressed', ligada);
    });
  }

  document.querySelectorAll('.btn-musica').forEach(function (b) {
    b.addEventListener('click', function () {
      ligada = !ligada;
      try { localStorage.setItem(KEY, ligada ? '1' : '0'); } catch (e) {}
      if (ligada) tocar(); else parar();
      pintar();
    });
  });

  // O navegador só libera áudio depois de um gesto do jogador
  function gesto(e) {
    if (e.target.closest && e.target.closest('.btn-musica')) return;
    if (ligada) tocar();
  }
  addEventListener('click', gesto, true);
  addEventListener('keydown', gesto, true);
  document.addEventListener('visibilitychange', function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (ligada) ctx.resume();
  });
  pintar();
})();
