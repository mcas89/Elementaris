#!/usr/bin/env python3
"""Concatena os módulos js/*.js em js/game.bundle.js (um único escopo)."""
import os
BASE = os.path.dirname(os.path.abspath(__file__))
JS = os.path.join(BASE, 'js')
ORDER = [
    '01-config.js', '02-terrain.js', '03-scene-chunks.js', '04-builders.js',
    '05-caves.js', '06-plaza-villages.js', '07-lights-daynight.js', '08-wind.js',
    '09-fire-village.js', '10-temples.js', '11-water-village.js', '12-physics-water.js', '12b-collision.js',
    '13-hero-controls.js', '14-fantasy.js', '15-storm-village.js', '16-air-village.js',
    '17-elevators-clouds.js', '19-efeitos-literal.js', '20-reacoes.js', '21-ilhas.js', '19-powers.js', '18-main.js',
]
parts = ['"use strict";\n']
for fn in ORDER:
    path = os.path.join(JS, fn)
    with open(path, encoding='utf-8') as f:
        text = f.read()
    body = '\n'.join(
        ln for ln in text.splitlines()
        if ln.strip() not in ('"use strict";', "'use strict';")
    )
    parts.append(f'\n// ========== {fn} ==========\n{body}\n')
out = os.path.join(JS, 'game.bundle.js')
with open(out, 'w', encoding='utf-8') as f:
    f.write(''.join(parts))
print('Gerado:', out, f'({sum(len(p) for p in parts)} bytes)')
