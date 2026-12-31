import { memo, useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { startElementarisWorld } from './world/elementarisWorld.js';
import { attachCharacter } from './game/character.js';
import { ACTIONS } from './game/clips.js';
import { createNetSession } from './net/session.js';

const QUALITIES = [
  { id: 0, label: 'Gráficos baixos' },
  { id: 1, label: 'Gráficos médios' },
  { id: 2, label: 'Gráficos altos' },
];

export default function App() {
  const [screen, setScreen] = useState('menu');
  const [quality, setQuality] = useState(1);

  return screen === 'menu' ? (
    <Menu quality={quality} onQuality={setQuality} onPlay={() => setScreen('game')} />
  ) : (
    <Game quality={quality} />
  );
}

function Menu({ quality, onQuality, onPlay }) {
  return (
    <main className="menu">
      <p className="kicker">RPG de fantasia</p>
      <h1>Elementaris</h1>
      <p className="lead">
        Praça do Poder e quatro aldeias elementais. O mapa e a física do terreno continuam os mesmos.
      </p>
      <label className="quality">
        Qualidade
        <select value={quality} onChange={(e) => onQuality(Number(e.target.value))}>
          {QUALITIES.map((q) => (
            <option key={q.id} value={q.id}>{q.label}</option>
          ))}
        </select>
      </label>
      <button className="play" type="button" onClick={onPlay}>Jogar</button>
    </main>
  );
}

const STICK_MAX = 46;
const STICK_RUN = 0.9;

function applyStick(apiRef, x, y, run) {
  const keys = apiRef.current?.keys;
  if (!keys) return;
  keys.KeyW = y < 0 ? -y : 0;
  keys.KeyS = y > 0 ? y : 0;
  keys.KeyD = x > 0 ? x : 0;
  keys.KeyA = x < 0 ? -x : 0;
  keys.ShiftLeft = run ? 1 : 0;
}

function Stick({ apiRef }) {
  const baseRef = useRef(null);
  const knobRef = useRef(null);

  const place = (x, y, run) => {
    applyStick(apiRef, x, y, run);
    const knob = knobRef.current;
    if (!knob) return;
    knob.style.transform = `translate(${x * STICK_MAX}px, ${y * STICK_MAX}px)`;
    knob.classList.toggle('run', run);
  };

  const fromEvent = (e) => {
    const rect = baseRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len < 10) {
      place(0, 0, false);
      return;
    }
    const mag = Math.min(1, len / STICK_MAX);
    place((dx / len) * mag, (dy / len) * mag, mag >= STICK_RUN);
  };

  return (
    <div
      className="stick"
      ref={baseRef}
      aria-label="Movimento"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        fromEvent(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) fromEvent(e);
      }}
      onPointerUp={() => place(0, 0, false)}
      onPointerCancel={() => place(0, 0, false)}
    >
      <div className="stick-knob" ref={knobRef} />
    </div>
  );
}

function holdKey(apiRef, code) {
  const set = (down) => {
    const keys = apiRef.current?.keys;
    if (keys) keys[code] = down ? 1 : 0;
  };
  return {
    onPointerDown: (e) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      set(true);
    },
    onPointerUp: () => set(false),
    onPointerCancel: () => set(false),
  };
}

const Game = memo(function Game({ quality }) {
  const mountRef = useRef(null);
  const apiRef = useRef(null);
  const actorRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [actorLabel, setActorLabel] = useState('Carregando personagem…');

  useEffect(() => {
    const mount = mountRef.current;
    const session = createNetSession();
    let lastNet = 0;
    let disposed = false;
    const world = startElementarisWorld(THREE, mount, {
      startOnFoot: true,
      quality,
      onTick(state) {
        actorRef.current?.update(state, state.dt);
        if (state.onFoot && performance.now() - lastNet > 100) {
          lastNet = performance.now();
          session.publish({
            x: state.x,
            y: state.y,
            z: state.z,
            facing: state.facing,
            moving: state.moving,
            running: state.running,
            swim: state.swim,
          });
        }
      },
    });
    apiRef.current = world;
    setReady(true);
    attachCharacter(THREE, world.avatar).then(
      (actor) => {
        if (disposed) return;
        actorRef.current = actor;
        setActorLabel(actor.names.length ? 'No mapa' : 'Sem animações no arquivo');
      },
      () => {
        if (!disposed) setActorLabel('Personagem não carregou — cápsula no lugar');
      },
    );
    return () => {
      disposed = true;
      session.disconnect();
      world.dispose();
      apiRef.current = null;
      actorRef.current = null;
    };
  }, [quality]);

  const emote = useCallback((id) => actorRef.current?.playEmote(id), []);

  return (
    <div className="stage">
      <div className="world" ref={mountRef}>
        <div id="info" />
        <div id="toast" />
        <button id="act" type="button" hidden />
      </div>

      <div className="controls">
        <Stick apiRef={apiRef} />
        <div className="side">
          <button type="button" {...holdKey(apiRef, 'ArrowLeft')}>Girar</button>
          <button type="button" {...holdKey(apiRef, 'ArrowRight')}>Girar</button>
          <div className="emotes">
            {ACTIONS.map((a) => (
              <button key={a.id} type="button" onClick={() => emote(a.id)}>{a.label}</button>
            ))}
          </div>
          <p className="status">{actorLabel}</p>
        </div>
      </div>

      {!ready && <div className="loading">Erguendo o mundo…</div>}
    </div>
  );
});
