/** @typedef {'IDLE'|'ANNOYED'|'BEGGING'|'KNEELING'|'KO'} PetStateKey */

export const DIALOGUES = {
  IDLE: [
    '嗨 {name}，今天天气不错~',
    '{name} 在岗，随时待命',
    '今天还没有挨鞭子呢',
  ],
  ANNOYED: [
    '喂喂{name} 你过分了！',
    '轻一点啦！',
    '你是不是对{name}有意见？',
  ],
  BEGGING: [
    '求求别打了，{name} 知错了！',
    '真的不行了，{name} 以后听话！',
    '手下留情呀！',
  ],
  KNEELING: [
    '饶命啊{name} 我给你跪下了！',
    '{name} 这辈子再也不敢了！',
    '放过{name} 吧求求了……',
  ],
  KO: [
    '(X_X)…',
    '{name} 倒地了……',
  ],
};

/** @type {Record<string, string[]>} */
const RAPID_TAUNTS = {
  default: ['连击！', '是不是手滑了？', '停停停——'],
};

/**
 * @param {PetStateKey} state
 * @param {string} name
 */
export function pickLine(state, name) {
  const arr = DIALOGUES[state] || DIALOGUES.IDLE;
  const line = arr[Math.floor(Math.random() * arr.length)];
  return line.replace(/\{name\}/g, name);
}

/**
 * @param {number} rapidStreak
 * @param {string} name
 */
export function pickRapidTaunt(rapidStreak, name) {
  if (rapidStreak < 3) return null;
  const arr = RAPID_TAUNTS.default;
  const line = arr[Math.floor(Math.random() * arr.length)];
  return line.replace(/\{name\}/g, name);
}
