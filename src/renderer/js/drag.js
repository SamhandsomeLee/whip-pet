const DRAG_THRESHOLD_PX = 8;

/**
 * @param {HTMLElement} handle
 * @param {object} [options]
 * @param {(ev: PointerEvent) => void} [options.onTap] — primary button, movement under threshold
 * @param {() => void} [options.onDragStart]
 * @param {() => void} [options.onDragEnd]
 */
export function initDrag(handle, options = {}) {
  const api = window.electronAPI;
  if (!api) return () => {};

  const { onTap, onDragStart, onDragEnd } = options;

  let dragging = false;
  let dragMoved = false;
  /** @type {{ x: number; y: number } | null} */
  let start = null;
  /** @type {{ x: number; y: number } | null} */
  let last = null;

  function onDown(ev) {
    if (ev.button !== 0) return;
    dragging = true;
    dragMoved = false;
    start = { x: ev.screenX, y: ev.screenY };
    last = { x: ev.screenX, y: ev.screenY };
    handle.setPointerCapture(ev.pointerId);
  }

  function onMove(ev) {
    if (!dragging || !start || !last) return;
    const dx = ev.screenX - start.x;
    const dy = ev.screenY - start.y;
    if (!dragMoved) {
      if (dx * dx + dy * dy < DRAG_THRESHOLD_PX * DRAG_THRESHOLD_PX) return;
      dragMoved = true;
      onDragStart?.();
    }
    const mdx = ev.screenX - last.x;
    const mdy = ev.screenY - last.y;
    last = { x: ev.screenX, y: ev.screenY };
    if (mdx !== 0 || mdy !== 0) api.dragDelta(mdx, mdy);
  }

  function onUp(ev) {
    if (dragging && !dragMoved && onTap) onTap(ev);
    dragging = false;
    dragMoved = false;
    start = null;
    last = null;
    onDragEnd?.();
    try {
      handle.releasePointerCapture(ev.pointerId);
    } catch {
      /* ignore */
    }
  }

  handle.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  return () => {
    handle.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
  };
}
