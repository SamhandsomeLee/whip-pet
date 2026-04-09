/** @type {InstanceType<typeof window.Howl> | null} */
let whipSwing = null;
/** @type {InstanceType<typeof window.Howl> | null} */
let hitSound = null;

/** @type {AudioContext | null} */
let audioCtx = null;

function beep(freq, duration = 0.06, vol = 0.08) {
  try {
    if (!audioCtx) audioCtx = new AudioContext();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g);
    g.connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + duration);
  } catch {
    /* ignore */
  }
}

/**
 * @param {number} volume 0..1
 */
export function initSfx(volume = 0.8) {
  try {
    const Howl = window.Howl;
    if (Howl) {
      whipSwing = new Howl({
        src: [
          'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==',
        ],
        volume: volume * 0.35,
      });
      hitSound = new Howl({
        src: [
          'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==',
        ],
        volume: volume * 0.55,
      });
    }
  } catch {
    /* optional */
  }
}

/**
 * @param {number} volume
 */
export function setVolume(volume) {
  try {
    if (whipSwing) whipSwing.volume(volume * 0.35);
    if (hitSound) hitSound.volume(volume * 0.55);
  } catch {
    /* ignore */
  }
}

export function playWhipSwing() {
  try {
    if (whipSwing) whipSwing.play();
    else beep(440, 0.04, 0.06);
  } catch {
    beep(440, 0.04, 0.06);
  }
}

export function playHit() {
  try {
    if (hitSound) hitSound.play();
    else beep(880, 0.08, 0.1);
  } catch {
    beep(880, 0.08, 0.1);
  }
}
