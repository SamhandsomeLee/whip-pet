import { Pet } from './pet.js';
import { createBubble } from './bubble.js';
import { createWhipHits } from './whip.js';
import { flashWhipStrike } from './whip-fx.js';
import { initDrag } from './drag.js';
import { pickLine, pickRapidTaunt } from './dialogues.js';
import { initSfx, setVolume, playHit, playWhipSwing } from './sfx.js';

const petHit = /** @type {HTMLElement | null} */ (document.getElementById('pet-hit'));
const petRoot = /** @type {HTMLElement | null} */ (document.getElementById('pet-root'));
const petFace = /** @type {HTMLElement | null} */ (document.getElementById('pet-face'));
const painDebug = /** @type {HTMLElement | null} */ (document.getElementById('pain-debug'));
const nameModal = /** @type {HTMLElement | null} */ (document.getElementById('name-modal'));
const nameInput = /** @type {HTMLInputElement | null} */ (document.getElementById('name-input'));
const nameForm = /** @type {HTMLFormElement | null} */ (document.getElementById('name-form'));
const api = window.electronAPI;
if (!api || !petHit || !petRoot || !petFace) {
  throw new Error('Whip Pet: missing DOM or preload API');
}

/** @type {Pet | null} */
let pet = null;
/** @type {ReturnType<createBubble> | null} */
let bubble = null;
/** @type {ReturnType<typeof createWhipHits> | null} */
let whipCtl = null;
/** @type {(() => void) | null} */
let stopWhip = null;
/** @type {(() => void) | null} */
let stopDrag = null;
function applyScale(scale) {
  const s = Math.min(1.5, Math.max(0.5, scale));
  petRoot.style.transform = `scale(${s})`;
}

function renderPetState() {
  if (!pet || !petRoot) return;
  petRoot.dataset.state = pet.state.toLowerCase();
  if (painDebug) painDebug.textContent = `pain: ${Math.round(pet.pain)}`;
}

/**
 * @param {import('./pet.js').Pet} p
 */
function onPetChange(p) {
  renderPetState();
  bubble?.show(pickLine(p.state, p.name));
}

async function persistStatsAfterHit() {
  if (!pet) return;
  const st = await api.getSettings();
  await api.setSettings({
    stats: {
      totalWhips: (st.stats?.totalWhips || 0) + 1,
      totalPainMax: Math.max(st.stats?.totalPainMax || 0, pet.pain),
    },
  });
}

async function bootstrap() {
  const initial = await api.getInitialState();
  initSfx(initial.settings?.volume ?? 0.8);
  applyScale(initial.settings?.scale ?? 1);

  pet = new Pet(initial.petName || '小宠', onPetChange);
  bubble = createBubble(petRoot);

  if (initial.firstRun) {
    nameModal?.classList.add('visible');
    // Main window ignores mouse events until pet-hit is hovered; first-run modal
    // blocks that path, so enable hit-testing while naming.
    api.setInteractive(true);
  } else {
    nameModal?.classList.remove('visible');
  }

  renderPetState();
  bubble.show(pickLine('IDLE', pet.name));

  whipCtl = createWhipHits(petHit, async ({ rapidStreak, clientX, clientY }) => {
    if (!pet) return;
    flashWhipStrike(clientX, clientY, petHit);
    petRoot.classList.remove('wm-hit');
    void petRoot.offsetWidth;
    petRoot.classList.add('wm-hit');
    window.setTimeout(() => petRoot.classList.remove('wm-hit'), 240);
    playWhipSwing();
    pet.hit({
      onStatWhip: () => {
        persistStatsAfterHit();
      },
    });
    playHit();
    const rapid = pickRapidTaunt(rapidStreak, pet.name);
    if (rapid) bubble?.show(rapid);
  });

  stopWhip = () => {
    whipCtl?.dispose();
    whipCtl = null;
  };

  stopDrag = initDrag(petHit, {
    onTap: (ev) => whipCtl?.tryHitFromTap(ev.clientX, ev.clientY),
    onDragStart: () => whipCtl?.setSuppressSwipe(true),
    onDragEnd: () => whipCtl?.setSuppressSwipe(false),
  });

  petHit.addEventListener('pointerenter', () => {
    api.setInteractive(true);
  });
  petHit.addEventListener('pointerleave', () => {
    api.setInteractive(false);
  });

  api.onSettingsChanged((data) => {
    if (data.petName && pet) pet.setName(data.petName);
    if (data.settings?.volume !== undefined) setVolume(data.settings.volume);
    if (data.settings?.scale !== undefined) applyScale(data.settings.scale);
  });

  api.onPetReset?.(() => {
    pet?.resetPain();
    bubble?.show(pickLine('IDLE', pet?.name || '小宠'));
  });
}

nameForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const raw = nameInput?.value?.trim() || '小宠';
  const data = await api.submitPetName(raw);
  if (pet) pet.setName(data.petName);
  nameModal?.classList.remove('visible');
  api.setInteractive(false);
  if (petHit.matches(':hover')) api.setInteractive(true);
  if (pet) bubble?.show(pickLine('IDLE', pet.name));
});

bootstrap().catch(console.error);
