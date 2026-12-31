import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { CLIPS } from './clips.js';

const MODEL = '/models/tripo_convert_00dde448-f1b8-49d4-b066-bbdc68e6cd4f.fbx';
const HEIGHT = 1.75;
// O FBX olha para +Z. O grupo do avatar já gira na direção do passo.
const MODEL_YAW = 0;

function clipByName(clips, name) {
  return clips.find((c) => c.name === name || c.name.startsWith(name));
}

export function attachCharacter(THREE, avatar) {
  const loader = new FBXLoader();
  return new Promise((resolve, reject) => {
    loader.load(MODEL, (fbx) => {
      fbx.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(fbx);
      const size = box.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      fbx.scale.setScalar(HEIGHT / height);
      fbx.updateMatrixWorld(true);
      const fitted = new THREE.Box3().setFromObject(fbx);
      const center = fitted.getCenter(new THREE.Vector3());
      fbx.position.set(-center.x, -fitted.min.y, -center.z);
      fbx.rotation.y = MODEL_YAW;
      fbx.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.receiveShadow = true;
      });
      avatar.add(fbx);
      const marker = avatar.getObjectByName('marker');
      if (marker) marker.visible = false;

      const mixer = new THREE.AnimationMixer(fbx);
      const clips = fbx.animations;
      let current = null;
      let emote = null;

      mixer.addEventListener('finished', (e) => {
        if (emote && e.action === emote.action) {
          emote = null;
          current = null;
        }
      });

      function fadeTo(name, once) {
        const clip = clipByName(clips, name);
        if (!clip || (current === clip && !once)) return;
        const next = mixer.clipAction(clip);
        next.reset();
        next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
        next.clampWhenFinished = !!once;
        next.enabled = true;
        next.setEffectiveWeight(1);
        next.fadeIn(0.18).play();
        if (current) mixer.clipAction(current).fadeOut(0.18);
        current = clip;
        return next;
      }

      resolve({
        names: clips.map((c) => c.name),
        playEmote(id) {
          const name = CLIPS[id];
          if (!name) return;
          const action = fadeTo(name, true);
          if (action) emote = { action };
        },
        update(state, dt) {
          if (state.indoors) {
            mixer.update(dt);
            return;
          }
          if (!emote) {
            const name = state.swim
              ? CLIPS.swim
              : state.moving
                ? state.running
                  ? CLIPS.run
                  : CLIPS.walk
                : CLIPS.idle;
            fadeTo(name, false);
          }
          mixer.update(dt);
        },
      });
    }, undefined, reject);
  });
}
