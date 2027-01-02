// NPCs leves: mestra de água (única, na Vila das Marés), aldeãs e alquimistas pelo mapa.
(function () {
  'use strict';
  async function iniciar() {
    const T = await import('three');
    const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
    const Esq = await import('three/addons/utils/SkeletonUtils.js');
    const dados = JSON.parse(document.getElementById('heroData').textContent);

    async function modelo(nome) {
      const buf = await (await fetch('data/npc/' + nome + '.fbx?v=1')).arrayBuffer();
      const mgr = new T.LoadingManager(); mgr.setURLModifier(u => u.startsWith('data:') ? u : 'data/npc/' + nome + '.jpg?v=1');
      const o = new FBXLoader(mgr).parse(buf, '');
      const map = new T.TextureLoader().load('data/npc/' + nome + '.jpg?v=1'); map.colorSpace = T.SRGBColorSpace;
      const mat = new T.MeshStandardMaterial({ map, roughness: .85 });
      o.traverse(n => { if (n.isMesh) { n.material = mat; n.castShadow = false; } });
      const cx = new T.Box3().setFromObject(o), k = 1.75 / (cx.max.y - cx.min.y);
      o.scale.multiplyScalar(k); o.position.y = -cx.min.y * k;
      return o;
    }
    // pose parada: um quadro do "idle" do herói (mesmo esqueleto)
    function parado() {
      const s = dados.sec.idleq, bin = atob(dados.bin.slice(0)), u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      const q = new Int16Array(u.buffer, s[0], s[1]), len = dados.clips.idle;
      const tr = dados.bones.map(([nome], k) => { const a = [...q.subarray(k * len * 4, k * len * 4 + 4)].map(v => v / 32767); return new T.QuaternionKeyframeTrack(nome + '.quaternion', [0, 1], a.concat(a)); });
      return new T.AnimationClip('parado', 1, tr);
    }
    const idle = parado();
    // só rotações: o NPC anima no lugar e quem move é o código
    const soRotacao = c => c && new T.AnimationClip(c.name, c.duration, c.tracks.filter(t => t.name.endsWith('.quaternion')));

    // pontos livres: sobre as estradas, perto (ou longe) das vilas
    const pontos = [];
    ROADS.forEach(r => { const p = r[1]; for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); for (let s = 0; s < d; s += 25) { const k = s / d; pontos.push([p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]); } } });
    const usados = [];
    function perto(x, z) {
      let melhor = [x, z], d = 1e9;
      pontos.forEach(p => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d && usados.every(u => Math.hypot(u[0] - p[0], u[1] - p[1]) > 12)) { d = q; melhor = p; } });
      usados.push(melhor); return melhor;
    }

    const npcs = [];
    function placa(texto) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d');
      g.font = '700 28px Georgia'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#000c'; g.strokeText(texto, 128, 42); g.fillStyle = '#ffe9b0'; g.fillText(texto, 128, 42);
      const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(c), depthWrite: false })); s.scale.set(1.9, .48, 1); s.position.y = 2.15; return s;
    }
    function criar(base, nome, x, z, opc) {
      const g = new T.Group(), corpo = Esq.clone(base), mixer = new T.AnimationMixer(corpo);
      const [px, pz] = perto(x, z);
      g.add(corpo, placa(nome)); g.position.set(px, at(px, pz), pz); g.visible = false; scene.add(g);
      const acao = n => { const c = base.animations.find(a => a.name.startsWith(n)); return c && mixer.clipAction(soRotacao(c)); };
      const n = { g, mixer, casa: [px, pz], destino: null, espera: Math.random() * 4, andar: opc.anda && acao('walk'), parar: mixer.clipAction(idle), gesto: opc.gesto ? opc.gesto.map(acao).filter(Boolean) : [], vez: 0, atual: null };
      const q = base.animations.find(a => a.name.startsWith('fall'));
      n.queda = q && new T.AnimationClip('queda', q.duration, q.tracks.filter(t => t.name.endsWith('.quaternion') || t.name === 'Hip.position'));
      n.trocar = a => trocar(n, a); trocar(n, n.parar); npcs.push(n);
    }
    function trocar(n, a) { if (!a || n.atual === a) return; a.reset().fadeIn(.3).play(); if (n.atual) n.atual.fadeOut(.3); n.atual = a; }

    const [mestra, aldea, alq] = await Promise.all([modelo('mestra'), modelo('aldea'), modelo('alquimista')]);
    const mares = R[1];
    criar(mestra, 'Mestra das Águas', mares.x + 30, mares.z + 30, { anda: true, gesto: ['agree', 'cast_a_spell'] });
    R.forEach((r, i) => {
      criar(aldea, 'Aldeã', r.x + 55, r.z - 20, { anda: true });
      if (i !== 2) criar(aldea, 'Aldeã', r.x - 90, r.z + 70, { anda: true });
      if (i % 2 === 0) criar(alq, 'Alquimista', r.x - 45, r.z - 55, { anda: false });
      else criar(alq, 'Alquimista', (r.x + R[0].x) / 2, (r.z + R[0].z) / 2, { anda: true });
    });

    const relogio = new T.Clock();
    (function quadro() {
      requestAnimationFrame(quadro);
      const dt = Math.min(relogio.getDelta(), .1);
      for (const n of npcs) {
        const p = n.g.position, dh = Math.hypot(hero.x - p.x, hero.z - p.z);
        n.g.visible = dh < 110; // longe não desenha nem anima
        if (!n.g.visible) continue;
        n.espera -= dt;
        if (n.caido || n.ocupado) { n.mixer.update(dt); continue; }
        if (dh < 4) { n.destino = null; n.g.rotation.y = Math.atan2(hero.x - p.x, hero.z - p.z); trocar(n, n.parar); } // olha para o jogador
        else if (n.destino) {
          const dx = n.destino[0] - p.x, dz = n.destino[1] - p.z, d = Math.hypot(dx, dz);
          if (d < .2) { n.destino = null; n.espera = 2 + Math.random() * 5; trocar(n, n.parar); }
          else { const v = Math.min(d, dt); p.x += dx / d * v; p.z += dz / d * v; p.y = at(p.x, p.z); n.g.rotation.y = Math.atan2(dx, dz); trocar(n, n.andar); }
        } else if (n.espera <= 0) {
          if (n.andar && !n.gesto.length) n.destino = [n.casa[0] + (Math.random() - .5) * 6, n.casa[1] + (Math.random() - .5) * 6];
          else if (n.gesto.length) { const a = n.gesto[n.vez++ % n.gesto.length]; trocar(n, a); n.espera = a.getClip().duration; setTimeout(() => trocar(n, n.parar), n.espera * 1000); n.espera += 3; }
          else n.espera = 5;
        }
        n.mixer.update(dt);
      }
    })();
    window.NPCS = npcs;
  }
  const espera = setInterval(() => {
    let ok; try { ok = !!(scene && hero && ROADS && document.getElementById('iniciar').onclick); } catch (e) { ok = false; }
    if (ok) { clearInterval(espera); iniciar().catch(e => console.warn('NPCs não carregaram:', e)); }
  }, 400);
})();
