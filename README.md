# ELEMENTARIS — estrutura modular

Blockout 3D separado em arquivos para facilitar edição.

## Como abrir

É preciso servir por HTTP (o `fetch` do JSON não funciona em `file://`):

```bash
cd elementaris
python3 -m http.server 8080
```

Abra **http://localhost:8080**

## Fluxo de edição

1. Edite o módulo em `js/0x-....js` (ou CSS / heroData)
2. Rode o build para regenerar o bundle:

```bash
python3 build.py
```

3. Recarregue o browser

O `index.html` carrega **`js/game.bundle.js`**, que é a concatenação dos módulos num **único escopo** (necessário porque o jogo usa muitas variáveis compartilhadas com `let`/`const`).

## Estrutura

```
elementaris/
├── index.html
├── build.py                 # regenera js/game.bundle.js
├── css/style.css
├── data/heroData.json       # esqueleto + animações + textura
└── js/
    ├── 00-errors.js
    ├── 01-config.js         # regiões, estradas, rios, lagos
    ├── 02-terrain.js        # heightmap, at(x,z)
    ├── 03-scene-chunks.js   # Three.js scene, LOD
    ├── 04-builders.js       # casas, itens, interação
    ├── 05-caves.js
    ├── 06-plaza-villages.js
    ├── 07-lights-daynight.js
    ├── 08-wind.js
    ├── 09-fire-village.js
    ├── 10-temples.js
    ├── 11-water-village.js
    ├── 12-physics-water.js
    ├── 13-hero-controls.js  # pulo, mergulho, corrida, input
    ├── 14-fantasy.js
    ├── 15-storm-village.js
    ├── 16-air-village.js
    ├── 17-elevators-clouds.js
    ├── 18-main.js           # otimização + loop
    └── game.bundle.js       # gerado pelo build.py
```

## Onde editar

| Objetivo | Arquivo |
|----------|---------|
| Posição das aldeias / estradas | `js/01-config.js` |
| Formato do terreno | `js/02-terrain.js` |
| Pulo, mergulho, corrida, teclado | `js/13-hero-controls.js` |
| Colisão / natação | `js/12-physics-water.js`, `js/13-hero-controls.js` |
| Performance / alcance | `js/18-main.js` |
| Vila das Chamas | `js/09-fire-village.js` |
| Tempestade | `js/15-storm-village.js` |
| Ilhas / elevadores | `js/16-air-village.js`, `js/17-elevators-clouds.js` |
| UI | `css/style.css` |
| Modelo do herói | `data/heroData.json` |

**Não edite `game.bundle.js` direto** — ele é sobrescrito pelo `build.py`.
