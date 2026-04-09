let hideFxTimer = 0;

/**
 * Brief lash line from click/toward pet center (fixed positioning).
 *
 * @param {number} fromX
 * @param {number} fromY
 * @param {HTMLElement} petEl
 */
export function flashWhipStrike(fromX, fromY, petEl) {
  const fx = document.getElementById('whip-fx');
  if (!fx) return;
  const rect = petEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = cx - fromX;
  const dy = cy - fromY;
  const len = Math.max(24, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  fx.style.left = `${fromX}px`;
  fx.style.top = `${fromY}px`;
  fx.style.width = `${len}px`;
  fx.style.setProperty('--whip-angle', `${angle}deg`);
  fx.classList.remove('active');
  // reflow to restart animation
  void fx.offsetWidth;
  fx.classList.add('active');
  window.clearTimeout(hideFxTimer);
  hideFxTimer = window.setTimeout(() => {
    fx.classList.remove('active');
  }, 220);
}
