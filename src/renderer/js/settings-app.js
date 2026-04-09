const api = window.electronAPI;
if (!api) throw new Error('electronAPI missing');

const petName = /** @type {HTMLInputElement | null} */ (document.getElementById('pet-name'));
const volume = /** @type {HTMLInputElement | null} */ (document.getElementById('volume'));
const volumeVal = document.getElementById('volume-val');
const scale = /** @type {HTMLInputElement | null} */ (document.getElementById('scale'));
const scaleVal = document.getElementById('scale-val');
const autostart = /** @type {HTMLInputElement | null} */ (document.getElementById('autostart'));
const statWhips = document.getElementById('stat-whips');
const statPain = document.getElementById('stat-pain');
const btnReset = document.getElementById('btn-reset-stats');

async function load() {
  const data = await api.getSettings();
  if (petName) petName.value = data.petName || '';
  if (volume) {
    volume.value = String(Math.round((data.settings?.volume ?? 0.8) * 100));
    if (volumeVal) volumeVal.textContent = `${volume.value}%`;
  }
  if (scale) {
    const pct = Math.round((data.settings?.scale ?? 1) * 100);
    scale.value = String(Math.min(150, Math.max(50, pct)));
    if (scaleVal) scaleVal.textContent = `${scale.value}%`;
  }
  if (autostart) autostart.checked = !!data.settings?.autoStart;
  if (statWhips) statWhips.textContent = String(data.stats?.totalWhips ?? 0);
  if (statPain) statPain.textContent = String(data.stats?.totalPainMax ?? 0);
}

volume?.addEventListener('input', async () => {
  if (volumeVal) volumeVal.textContent = `${volume.value}%`;
  await api.setSettings({ settings: { volume: Number(volume.value) / 100 } });
});

scale?.addEventListener('input', async () => {
  if (scaleVal) scaleVal.textContent = `${scale.value}%`;
  await api.setSettings({ settings: { scale: Number(scale.value) / 100 } });
});

petName?.addEventListener('change', async () => {
  const v = petName.value.trim() || '小宠';
  await api.setSettings({ petName: v });
});

autostart?.addEventListener('change', async () => {
  await api.setSettings({ settings: { autoStart: !!autostart?.checked } });
});

btnReset?.addEventListener('click', async () => {
  await api.setSettings({
    stats: { totalWhips: 0, totalPainMax: 0 },
    commandResetPet: true,
  });
  await load();
});

load().catch(console.error);
