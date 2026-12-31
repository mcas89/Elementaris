# ELEMENTARIS — React + Vite + Three.js modular

O protótipo original foi migrado para React + Vite + Three.js em módulos ES, **sem iframe**, para permitir editar cada região, personagem e interface ponto a ponto.

O HTML original permanece salvo apenas como backup em `public/legacy/elementaris.html`.

## Executar localmente

Requer Node.js 20.19+ ou 22.12+.

```bash
npm install
npm run dev
```

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Estrutura modular

```text
src/
  config/
    assets.js            # caminhos centralizados do personagem e texturas
    regions.js           # Praça do Poder, 4 aldeias, estradas, rios, lagos, cavernas
    graphics.js          # qualidade, horário e velocidades do jogador
  state/
    gameStore.js         # ponte reativa leve entre Three.js (60 fps) e React
  engine/
    createEngine.js      # renderer, cena, câmera, loop, resize e dispose
    math.js              # ruído procedural, interpolação e referenciais locais
    materials.js         # shaders procedurais, cache de materiais e instanciamento
    terrain.js           # heightfield 401×401, erosão, estradas, rios e chunks LOD
    trees.js             # árvores procedurais (6 espécies, 2 LODs) com vento
    water.js             # shader de água planar/refração, rios, lagos e pontes
    sky.js               # céu procedural, nuvens, ciclo dia/noite, aurora e lua
    buildings.js         # casas (120 variações), portas, baús, cavernas e cachoeira secreta
    plaza.js             # Praça do Poder, obelisco, 4 cristais e 8 lojas
    villages/
      base.js            # base das aldeias, feira, moinhos e marcos distantes
      mares.js           # Vila das Marés (canais, aqueduto, templo no lago, Pedra da Água)
      chamas.js          # Vila das Chamas (cratera, lava, Pedra do Fogo, 3 templos)
      tempestade.js      # Vila da Tempestade (raios, veios, tecnologia ancestral)
      ventos.js          # Vila dos Ventos (ilha flutuante, mini tornados, elevadores)
    atmosphere.js        # redemoinhos, vórtices mágicos, poeira, nuvens sprite
    lighting.js          # postes, lâmpadas, sombras e passes de água
    physics.js           # natação, respingos, objetos soltos e raycast
    player/
      characterModel.js    # FBX + texturas PBR + AnimationMixer (reutilizável para multiplayer)
      playerController.js  # movimento, colisões, câmera e controles
  components/
    GameViewport.jsx     # monta o canvas Three.js diretamente no React
    HUD.jsx              # camada principal de interface sobre o jogo
    TopInfoBar.jsx       # ajuda, região atual e cristais coletados
    ControlBar.jsx       # ações, horário, modo explorar/aéreo e qualidade
    VillageLabels.jsx    # nomes projetados das regiões na vista aérea
    ToastBanner.jsx      # mensagens de baús, lojas e eventos
    ElevatorNotice.jsx   # contagem dos elevadores das ilhas flutuantes
    ErrorOverlay.jsx     # exibição de erros em runtime
```

## Preparado para multiplayer futuro

- `createCharacterModel()` pode ser instanciado várias vezes para representar outros jogadores.
- `playerController.js` separa estado físico/transformação local (`hero`, `yaw`, `pitch`, `swim`) do renderizador.
- `gameStore.js` mantém a UI React desacoplada do loop 3D.
