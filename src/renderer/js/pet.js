/** @typedef {'IDLE'|'ANNOYED'|'BEGGING'|'KNEELING'|'KO'} PetStateKey */

export const STATES = {
  IDLE: { min: 0, max: 10, anim: 'idle' },
  ANNOYED: { min: 11, max: 30, anim: 'annoyed' },
  BEGGING: { min: 31, max: 60, anim: 'begging' },
  KNEELING: { min: 61, max: 90, anim: 'kneeling' },
  KO: { min: 91, max: 999, anim: 'ko' },
};

function randomPainDelta() {
  return 3 + Math.floor(Math.random() * 6);
}

export class Pet {
  /**
   * @param {string} name
   * @param {(pet: Pet) => void} [onChange]
   */
  constructor(name, onChange) {
    this.name = name;
    this.pain = 0;
    /** @type {PetStateKey} */
    this.state = 'IDLE';
    this.lastHitTime = Date.now();
    /** @type {ReturnType<typeof setTimeout> | null} */
    this.koTimer = null;
    this.onChange = onChange;

    this._recoveryTimer = setInterval(() => this._tickRecovery(), 3000);
  }

  destroy() {
    clearInterval(this._recoveryTimer);
    if (this.koTimer) clearTimeout(this.koTimer);
  }

  _tickRecovery() {
    if (this.pain <= 0) return;
    if (Date.now() - this.lastHitTime <= 20000) return;
    this.pain = Math.max(0, this.pain - 5);
    this._updateState();
    this.onChange?.(this);
  }

  /**
   * @param {{ onStatWhip?: (delta: number) => void }} [opts]
   */
  hit(opts) {
    const delta = randomPainDelta();
    this.pain = Math.min(100, this.pain + delta);
    this.lastHitTime = Date.now();
    this._updateState();
    opts?.onStatWhip?.(delta);
    this.onChange?.(this);
    return delta;
  }

  /** 设置窗口重置痛苦值 */
  resetPain() {
    this.pain = 0;
    if (this.koTimer) {
      clearTimeout(this.koTimer);
      this.koTimer = null;
    }
    this._updateState();
    this.onChange?.(this);
  }

  _scheduleKoReset() {
    if (this.koTimer) clearTimeout(this.koTimer);
    this.koTimer = setTimeout(() => {
      this.pain = 0;
      this.state = 'IDLE';
      this.koTimer = null;
      this.onChange?.(this);
    }, 10000);
  }

  _updateState() {
    let next = /** @type {PetStateKey} */ ('IDLE');
    if (this.pain > 90) next = 'KO';
    else if (this.pain >= 61) next = 'KNEELING';
    else if (this.pain >= 31) next = 'BEGGING';
    else if (this.pain >= 11) next = 'ANNOYED';
    else next = 'IDLE';

    this.state = next;

    if (next === 'KO') {
      this._scheduleKoReset();
    } else if (this.koTimer) {
      clearTimeout(this.koTimer);
      this.koTimer = null;
    }
  }

  setName(name) {
    this.name = name;
    this.onChange?.(this);
  }
}
