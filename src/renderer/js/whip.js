function segmentIntersectsRect(x1, y1, x2, y2, left, top, right, bottom) {
  const inside = (x, y) => x >= left && x <= right && y >= top && y <= bottom;
  if (inside(x1, y1) || inside(x2, y2)) return true;
  const edges = [
    [left, top, right, top],
    [right, top, right, bottom],
    [right, bottom, left, bottom],
    [left, bottom, left, top],
  ];
  for (const [ex1, ey1, ex2, ey2] of edges) {
    if (segmentsIntersect(x1, y1, x2, y2, ex1, ey1, ex2, ey2)) return true;
  }
  return false;
}

function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
  const o1 = orient(ax, ay, bx, by, cx, cy);
  const o2 = orient(ax, ay, bx, by, dx, dy);
  const o3 = orient(cx, cy, dx, dy, ax, ay);
  const o4 = orient(cx, cy, dx, dy, bx, by);
  if (o1 !== o2 && o3 !== o4) return true;
  return false;
}

function orient(ax, ay, bx, by, cx, cy) {
  const v = (by - ay) * (cx - bx) - (bx - ax) * (cy - by);
  if (Math.abs(v) < 1e-9) return 0;
  return v > 0 ? 1 : 2;
}

/**
 * @typedef {{ rapidStreak: number; clientX: number; clientY: number }} WhipHitInfo
 */

/**
 * Swipe-across + shared throttle / rapid streak. Use {@link tryHitFromTap} for clicks.
 *
 * @param {HTMLElement} petEl
 * @param {(info: WhipHitInfo) => void} onHit
 */
export function createWhipHits(petEl, onHit) {
  /** @type {{ x: number; y: number } | null} */
  let last = null;
  let lastHitAt = 0;
  let rapidStreak = 0;
  /** @type {ReturnType<typeof setTimeout> | null} */
  let rapidResetTimer = null;
  let suppressSwipe = false;

  function bumpRapid() {
    rapidStreak += 1;
    if (rapidResetTimer) clearTimeout(rapidResetTimer);
    rapidResetTimer = setTimeout(() => {
      rapidStreak = 0;
      rapidResetTimer = null;
    }, 600);
  }

  /**
   * @param {number} clientX
   * @param {number} clientY
   */
  function tryHit(clientX, clientY) {
    const now = Date.now();
    if (now - lastHitAt < 120) return;
    lastHitAt = now;
    bumpRapid();
    onHit({ rapidStreak, clientX, clientY });
  }

  function handler(ev) {
    if (!(ev instanceof MouseEvent)) return;
    if (suppressSwipe) {
      last = null;
      return;
    }
    const cur = { x: ev.clientX, y: ev.clientY };
    if (!last) {
      last = cur;
      return;
    }
    const r = petEl.getBoundingClientRect();
    const hit = segmentIntersectsRect(last.x, last.y, cur.x, cur.y, r.left, r.top, r.right, r.bottom);
    last = cur;
    if (!hit) return;
    tryHit(cur.x, cur.y);
  }

  window.addEventListener('mousemove', handler, { passive: true });

  return {
    tryHitFromTap(clientX, clientY) {
      tryHit(clientX, clientY);
    },
    setSuppressSwipe(v) {
      suppressSwipe = v;
      if (v) last = null;
    },
    dispose() {
      window.removeEventListener('mousemove', handler);
      if (rapidResetTimer) clearTimeout(rapidResetTimer);
    },
  };
}

/**
 * @param {HTMLElement} petEl
 * @param {(info: { rapidStreak: number }) => void} onHit
 */
export function initWhip(petEl, onHit) {
  const ctl = createWhipHits(petEl, (info) => onHit({ rapidStreak: info.rapidStreak }));
  return ctl.dispose;
}
