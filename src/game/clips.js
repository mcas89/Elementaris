// Nomes das faixas dentro do FBX (Blender / Tripo).
// idle, walk, run e swim acompanham a física.
// greet, dance e cast são ações do jogador.
// fall e dive ficam mapeados para quando houver queda livre ou entrada na água.
export const CLIPS = {
  idle: 'standing_relax.001',
  walk: 'walk.001',
  run: 'run.001',
  swim: 'swim.001',
  greet: 'greet_03.001',
  dance: 'dance_05.001',
  cast: 'cast_a_spell.001',
  fall: 'fall.001',
  dive: 'dive.001',
};

export const ACTIONS = [
  { id: 'greet', label: 'Oi' },
  { id: 'dance', label: 'Dançar' },
  { id: 'cast', label: 'Magia' },
];
