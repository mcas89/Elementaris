// HUD (aparência). Os dados ficam em HUD.dados; o Firebase só precisa chamar HUD.set({...}).
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var dados = { // valores de exemplo
    nome: 'Elementaris', classe: 'Guerreiro', nivel: 1, exp: 45,
    vida: [100, 100], mana: [80, 80], stamina: [100, 100],
    missao: 'Explore o Templo de Fogo', direcao: 'N • NW', distancia: '120m',
    itens: { vida: 5, mana: 3 }
  };
  var P = {
    0: '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-6 2 1 2 3 2 3s3-3 2-8z"/>',
    1: '<path d="M12 3s7 8 7 12a7 7 0 0 1-14 0c0-4 7-12 7-12z"/>',
    2: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h6"/>',
    3: '<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>',
    meteoro: '<circle cx="9" cy="15" r="6"/><path d="M13 11 21 3M10 8l6-6M16 14l6-6"/>',
    escudo: '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
    pular: '<path d="M7 5v8l10 3v4H5V5zM19 10V3M16 6l3-3 3 3"/>',
    rolar: '<path d="M4 13a8 8 0 1 1 8 8M4 13l-2-4M4 13l4-2"/>',
    correr: '<path d="M8 5v8l10 3v4H6V5zM2 9h3M1 13h3"/>',
    som: '<path d="M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6"/>',
    bolsa: '<path d="M6 8h12l1 12H5zM9 8V6a3 3 0 0 1 6 0v2M8 13h8"/>',
    livro: '<path d="M6 3h13v18H6a2 2 0 0 1 0-4h13M10 8h5"/>',
    chat: '<path d="M4 4h16v12H10l-6 5z"/>',
    frasco: '<path d="M10 3h4M11 3v5l-5 8a3 3 0 0 0 3 5h6a3 3 0 0 0 3-5l-5-8V3M8 15h8"/>'
  };
  function svg(k, cor) { return '<svg class="ico" viewBox="0 0 24 24"' + (cor ? ' style="color:' + cor + '"' : '') + ' aria-hidden="true">' + P[k] + '</svg>'; }
  function barra(id, rotulo) { return '<div class="br" id="b-' + id + '"><i></i><span>' + rotulo + '</span><em></em></div>'; }
  var h = document.createElement('div');
  h.id = 'hud2';
  h.innerHTML = '<div class="hx" id="perfil"><div id="nivel">LV.<b></b></div><div class="nome"></div>' + barra('vida', 'VIDA') + barra('mana', 'MANA') + barra('stamina', 'STAMINA') + barra('exp', '') + '</div>' +
    '<div class="hx" id="missao"><div><small>MISSÃO ATUAL:</small><span></span></div><span id="bussola"></span></div>' +
    '<button type="button" class="hx" id="mapa" aria-label="Abrir mapa"><b>▲</b></button>' +
    '<div class="hx" id="itens"><button type="button" data-item="vida" aria-label="Poção de vida">' + svg('frasco', '#ff6b70') + '<b></b></button><button type="button" data-item="mana" aria-label="Poção de mana">' + svg('frasco', '#5fc4ff') + '<b></b></button><button type="button" id="bChat" aria-label="Chat">' + svg('chat') + '</button></div>' +
    '<div id="janela" hidden><section role="dialog"><div></div><button type="button">Fechar</button></section></div>';
  document.body.appendChild(h);

  function pintar() {
    h.querySelector('#nivel b').textContent = dados.nivel;
    var n = h.querySelector('.nome'); n.textContent = dados.nome + ' ';
    var c = document.createElement('small'); c.textContent = '• ' + dados.classe; n.appendChild(c);
    ['vida', 'mana', 'stamina'].forEach(function (k) {
      var v = dados[k], b = $('b-' + k);
      b.querySelector('i').style.width = (v[1] ? v[0] / v[1] * 100 : 0) + '%';
      b.querySelector('em').textContent = v[0] + ' / ' + v[1];
    });
    $('b-exp').querySelector('i').style.width = dados.exp + '%';
    $('b-exp').querySelector('span').textContent = 'EXP: ' + dados.exp + '%';
    h.querySelector('#missao div span').textContent = dados.missao;
    $('bussola').textContent = dados.direcao + '  ·  ' + dados.distancia;
    ['vida', 'mana'].forEach(function (k) { h.querySelector('[data-item="' + k + '"] b').textContent = 'x' + dados.itens[k]; });
  }
  function janela(titulo, texto) {
    var d = h.querySelector('#janela div'); d.textContent = '';
    var t = document.createElement('h3'), p = document.createElement('p');
    t.textContent = titulo; p.textContent = texto; d.append(t, p); $('janela').hidden = false;
  }
  var ouvintes = [];
  window.HUD = {
    dados: dados,
    set: function (novo) { Object.assign(dados, novo); pintar(); },
    aoUsar: function (fn) { ouvintes.push(fn); } // fn(item): ligar ao Firebase depois
  };
  h.querySelector('#janela button').onclick = function () { $('janela').hidden = true; };
  h.querySelectorAll('[data-item]').forEach(function (b) {
    b.onclick = function () {
      var k = b.getAttribute('data-item'), barraV = dados[k];
      if (!dados.itens[k] || barraV[0] >= barraV[1]) return;
      dados.itens[k]--; barraV[0] = Math.min(barraV[1], barraV[0] + 40); pintar();
      ouvintes.forEach(function (fn) { fn(k); });
    };
  });
  $('bChat').onclick = function () { janela('Chat', 'Em breve: conversa entre jogadores.'); };
  $('mapa').onclick = function () { $('hudMode').click(); };

  function topo(id, icone, rotulo, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.id = id; b.setAttribute('aria-label', rotulo);
    b.innerHTML = svg(icone); b.onclick = fn; $('hudTop').insertBefore(b, $('hudCfg'));
  }
  topo('hDiario', 'livro', 'Diário', function () { janela('Diário', 'Missão atual: ' + dados.missao); });
  topo('hBolsa', 'bolsa', 'Mochila', function () { janela('Mochila', 'Poções de vida: ' + dados.itens.vida + ' · Poções de mana: ' + dados.itens.mana); });
  topo('hSom', 'som', 'Música', function () { $('btnMusica').click(); });

  document.querySelectorAll('.el-orb').forEach(function (b) {
    var nome = b.textContent.trim(), i = b.getAttribute('data-el');
    b.innerHTML = svg(i) + '<span>' + nome.toUpperCase() + '</span>';
  });
  function icone(sel, k) {
    var b = document.querySelector(sel); if (!b) return;
    var s = b.querySelector('svg'); if (s) s.remove();
    b.insertAdjacentHTML('afterbegin', svg(k));
  }
  function elemento() {
    var e = document.querySelector('.el-orb[aria-pressed="true"]'), i = e ? e.getAttribute('data-el') : 0;
    icone('.pow-1', i); icone('.pow-2', i); icone('.pow-3', i == 0 ? 'meteoro' : i);
  }
  new MutationObserver(elemento).observe($('elRail'), { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  elemento();
  icone('.pow-4', 'escudo'); icone('#bPular', 'pular'); icone('#bRolar', 'rolar'); icone('#bCorrer', 'correr');
  pintar();
})();
