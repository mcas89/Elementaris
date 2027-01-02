// Tela inicial: visual, Multiplayer (em breve) e botão de voltar ao menu
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var inicio = $('inicio');
  var f = document.createElement('div'); f.id = 'faiscas'; f.setAttribute('aria-hidden', 'true');
  var cores = ['#ff6a1f', '#2f9bff', '#b8ffe4', '#d9a6ff'];
  for (var i = 0; i < 36; i++) {
    var p = document.createElement('i');
    p.style.cssText = '--c:' + cores[i % 4] + ';left:' + Math.random() * 100 + '%;animation-duration:' + (6 + Math.random() * 8) + 's;animation-delay:-' + Math.random() * 12 + 's';
    f.appendChild(p);
  }
  inicio.style.isolation = 'isolate'; inicio.prepend(f);

  var multi = document.createElement('div'); multi.id = 'multi'; multi.hidden = true;
  multi.innerHTML = '<section role="dialog" aria-label="Multiplayer"><h2>Multiplayer</h2><p>Em breve: duelos e exploração com outros magos.</p><button type="button">Fechar</button></section>';
  document.body.appendChild(multi);
  multi.querySelector('button').onclick = function () { multi.hidden = true; };
  var bm = document.createElement('button'); bm.type = 'button'; bm.id = 'btnMulti'; bm.className = 'btn-sec'; bm.textContent = 'Multiplayer';
  bm.onclick = function () { multi.hidden = false; };
  $('iniciar').after(bm);

  function voltar() {
    if (inicio.hidden === false) return;
    $('cfg').hidden = true;
    if ($('janela')) $('janela').hidden = true;
    var aPe; try { aPe = walk; } catch (e) { aPe = false; }
    if (aPe) $('mode').click(); // sai do modo a pé; "Iniciar jogo" entra de novo
    $('ctrl').hidden = true;
    inicio.hidden = false;
    $('iniciar').textContent = 'Continuar jogo';
  }
  var casa = '<svg viewBox="0 0 24 24" width="55%" height="55%" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8M6 9v11h12V9M10 20v-6h4v6"/></svg>';
  var topo = document.createElement('button'); topo.type = 'button'; topo.id = 'hMenu'; topo.innerHTML = casa;
  topo.setAttribute('aria-label', 'Voltar ao menu inicial'); topo.title = 'Menu inicial'; topo.onclick = voltar;
  $('hudTop').prepend(topo);
  var noCfg = document.createElement('button'); noCfg.type = 'button'; noCfg.textContent = 'Voltar ao menu inicial'; noCfg.onclick = voltar;
  document.querySelector('.cfg-actions').appendChild(noCfg);
})();

// Cenário animado, ícones dos botões e ornamentos da tela inicial
(function () {
  'use strict';
  var inicio = document.getElementById('inicio'), f = document.getElementById('faiscas');
  if (f) f.remove();
  var P = { iniciar: 'M5 19 19 5M14 5h5v5M5 14l5 5M4 20l3-3', btnMulti: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 11a3 3 0 0 0 0-6M17 14c2 0 4 2 4 6', btnCfg: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', btnMusica: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z' };
  var SUB = { iniciar: 'Entre no mundo elemental', btnMulti: 'Duelos entre magos • em breve', btnCfg: 'Gráficos, horário e sons', btnMusica: 'Trilha do reino' };
  // o jogo troca o texto dos botões; o ícone e o subtítulo são repostos a cada troca
  Object.keys(P).forEach(function (id) {
    var b = document.getElementById(id); if (!b) return;
    var obs = new MutationObserver(vestir);
    function vestir() {
      obs.disconnect();
      var texto = (b.querySelector('b') || b).textContent;
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + P[id] + '"/></svg><span><b></b><small>' + SUB[id] + '</small></span>';
      b.querySelector('b').textContent = texto;
      obs.observe(b, { childList: true });
    }
    vestir();
    new MutationObserver(function () { if (!b.querySelector('svg')) vestir(); }).observe(b, { childList: true });
  });
  var o = document.createElement('div'); o.className = 'orn';
  ['#ff6a1f', '#2f9bff', '#b8ffe4', '#d9a6ff'].forEach(function (c) { var i = document.createElement('i'); i.style.setProperty('--c', c); o.appendChild(i); });
  inicio.querySelector('.brand').appendChild(o);

  var cv = document.createElement('canvas'); cv.id = 'cena'; inicio.prepend(cv);
  var g = cv.getContext('2d'), W, H;
  function r(i) { var s = Math.sin(i * 127.1) * 43758.5; return s - Math.floor(s); }
  function disco(x, y, raio, cor, a) { var q = g.createRadialGradient(x, y, 0, x, y, raio); q.addColorStop(0, cor); q.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - raio, y - raio, raio * 2, raio * 2); g.globalAlpha = 1; }
  function serra(base, alt, cor, semente, n) {
    g.fillStyle = cor; g.beginPath(); g.moveTo(0, H);
    for (var i = 0; i <= n; i++) g.lineTo(W * i / n, H * base - H * alt * (i % 2 ? r(i + semente) : r(i + semente) * .3));
    g.lineTo(W, H); g.fill();
  }
  function poli(pts, cor) { g.fillStyle = cor; g.beginPath(); pts.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); g.fill(); }
  function desenhar(ms) {
    requestAnimationFrame(desenhar);
    if (inicio.hidden) return;
    var t = ms / 1000, d = Math.min(devicePixelRatio || 1, 1.5);
    if (cv.width !== Math.round(cv.clientWidth * d)) cv.width = Math.round(cv.clientWidth * d);
    if (cv.height !== Math.round(cv.clientHeight * d)) cv.height = Math.round(cv.clientHeight * d);
    W = cv.width; H = cv.height; var u = H / 100, i, x, y;
    var ceu = g.createLinearGradient(0, 0, 0, H); ceu.addColorStop(0, '#060820'); ceu.addColorStop(.55, '#2a1f55'); ceu.addColorStop(.8, '#8a4060'); g.fillStyle = ceu; g.fillRect(0, 0, W, H);
    for (i = 0; i < 130; i++) { g.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * (.4 + r(i)) + i)); g.fillStyle = '#fff'; g.fillRect(r(i + 1) * W, r(i + 2) * H * .6, u * .3, u * .3); }
    g.globalAlpha = 1; g.lineWidth = u * 5; g.lineCap = 'round';
    ['#3fffc0', '#5a9bff', '#c77dff'].forEach(function (c, k) { g.strokeStyle = c; g.globalAlpha = .09; g.beginPath(); for (x = 0; x <= W; x += W / 30) g[x ? 'lineTo' : 'moveTo'](x, u * (14 + k * 7) + Math.sin(x / W * 7 + t * .4 + k * 2) * u * 7); g.stroke(); });
    g.globalAlpha = 1;
    var px = W * .68, py = H * .47; // portal elemental
    disco(px, py, u * 38, '#ffcf7a', .5);
    [[23, '#e9c97d', .5, 40], [19, '#8fe4ff', -.8, 24], [15, '#d9a6ff', 1.2, 14]].forEach(function (a) {
      g.strokeStyle = a[1]; g.lineWidth = u * .5; g.beginPath(); g.arc(px, py, u * a[0], 0, 6.283); g.stroke();
      for (var k = 0; k < a[3]; k++) { var q = k / a[3] * 6.283 + t * a[2] * .3; g.beginPath(); g.moveTo(px + Math.cos(q) * u * a[0], py + Math.sin(q) * u * a[0]); g.lineTo(px + Math.cos(q + .05) * u * (a[0] + 2), py + Math.sin(q + .05) * u * (a[0] + 2)); g.stroke(); }
    });
    ['#ff6a1f', '#2f9bff', '#b8ffe4', '#d9a6ff'].forEach(function (c, k) {
      for (var j = 0; j < 14; j++) { var q = t * .6 + k * 1.571 - j * .07; disco(px + Math.cos(q) * u * 27, py + Math.sin(q) * u * 27, u * (5 - j * .3), c, 1 - j / 15); }
    });
    serra(.74, .3, '#2b2350', 3, 18); serra(.84, .2, '#17163a', 40, 24);
    var vx = W * .93; poli([[vx - u * 30, H * .88], [vx - u * 5, H * .55], [vx + u * 5, H * .55], [vx + u * 30, H * .88]], '#1c0f1e'); disco(vx, H * .55, u * 14, '#ff5a14', .6 + .2 * Math.sin(t * 3));
    if (t % 5 < .25) { g.strokeStyle = '#eadcff'; g.lineWidth = u * .45; g.beginPath(); x = W * (.08 + r(Math.floor(t / 5)) * .3); g.moveTo(x, 0); for (i = 1; i < 9; i++) g.lineTo(x + (r(i + Math.floor(t * 12)) - .5) * u * 10, H * .08 * i); g.stroke(); disco(x, H * .3, u * 40, '#b48cff', .3); }
    serra(.93, .09, '#0a0d22', 90, 30);
    // rochedo e mago
    poli([[px - u * 30, H], [px - u * 13, H * .8], [px + u * 10, H * .78], [px + u * 27, H]], '#05060f');
    var b = H * .8, s = u * 1.15, v = Math.sin(t * 2) * s * 1.5;
    poli([[px - 3 * s, b - 15 * s], [px + 3 * s, b - 15 * s], [px + 7 * s + v, b - s], [px - 6 * s + v * .5, b]], '#03040a');
    g.fillStyle = '#03040a'; g.beginPath(); g.arc(px, b - 18 * s, 2.8 * s, 0, 6.283); g.fill();
    g.strokeStyle = '#03040a'; g.lineWidth = s; g.beginPath(); g.moveTo(px - 8 * s, b); g.lineTo(px - 8 * s, b - 23 * s); g.stroke();
    disco(px - 8 * s, b - 24 * s, 6 * s, '#ffd98a', .9);
    for (i = 0; i < 60; i++) { x = (r(i + 5) * W + Math.sin(t + i) * u * 3) % W; y = H - ((t * (4 + r(i) * 9) + r(i + 9) * 100) % 100) * u; disco(x, y, u * (.6 + r(i + 3)), ['#ff6a1f', '#2f9bff', '#b8ffe4', '#d9a6ff'][i % 4], .8); }
    var sombra = g.createLinearGradient(0, 0, W * .6, 0); sombra.addColorStop(0, '#040614cc'); sombra.addColorStop(1, 'transparent'); g.fillStyle = sombra; g.fillRect(0, 0, W * .6, H);
  }
  requestAnimationFrame(desenhar);
})();
(function () {
  'use strict';
  var s = document.createElement('span'); s.className = 'eyebrow'; s.textContent = 'CRÔNICAS ELEMENTAIS';
  document.querySelector('#inicio .brand').prepend(s);
})();

// Escolha do personagem (recarrega a página para trocar o modelo)
(function () {
  'use strict';
  var fem = false; try { fem = localStorage.getItem('elementaris_char') === 'f'; } catch (e) {}
  var d = document.createElement('div'); d.id = 'quem'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Escolha o personagem');
  d.innerHTML = '<span>Personagem</span>';
  [['m', 'Mago'], ['f', 'Maga']].forEach(function (o) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1];
    var ativo = (o[0] === 'f') === fem; b.setAttribute('aria-pressed', ativo);
    b.onclick = function () { if (ativo) return; try { localStorage.setItem('elementaris_char', o[0]); } catch (e) {} location.reload(); };
    d.appendChild(b);
  });
  document.querySelector('#inicio .menu-btns').prepend(d);
})();
