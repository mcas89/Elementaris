// Encaixe do multiplayer. O jogo já publica a posição do herói a cada tick.
// Quando for a hora:
// - Firebase Auth + Realtime Database (ou Firestore) para identidade, sala e presença
// - WebSocket para o estado rápido (x, y, z, facing, animação) entre plataformas
// Os remotos entram como grupos filhos de `remotes`, no mesmo chão do mapa.

export function createNetSession() {
  const remotes = new Map();
  let last = null;

  return {
    remotes,
    status: 'offline',
    lastSnapshot() {
      return last;
    },
    async connect() {
      this.status = 'offline';
      return { ok: false, reason: 'offline' };
    },
    disconnect() {
      this.status = 'offline';
      remotes.clear();
    },
    publish(snapshot) {
      last = snapshot;
    },
  };
}
