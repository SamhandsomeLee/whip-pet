/**
 * @param {HTMLElement} root
 */
export function createBubble(root) {
  const el = document.createElement('div');
  el.className = 'speech-bubble';
  el.setAttribute('role', 'status');
  root.appendChild(el);

  /** @type {ReturnType<typeof setTimeout> | null} */
  let hideTimer = null;
  /** @type {string | null} */
  let lastText = null;

  /**
   * @param {string} text
   * @param {number} [durationMs]
   */
  function show(text, durationMs = 3000) {
    if (text === lastText) return;
    lastText = text;
    el.textContent = text;
    el.classList.add('visible');
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      el.classList.remove('visible');
      hideTimer = null;
    }, durationMs);
  }

  function clearLast() {
    lastText = null;
  }

  return { show, clearLast, el };
}
