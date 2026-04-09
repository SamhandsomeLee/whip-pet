const Store = require('electron-store');

const defaults = {
  petName: '小宠',
  firstRun: true,
  stats: {
    totalWhips: 0,
    totalPainMax: 0,
  },
  settings: {
    volume: 0.8,
    scale: 1,
    autoStart: false,
  },
  skinId: 'default',
};

const store = new Store({
  name: 'whip-pet-config',
  defaults,
});

function getAll() {
  return {
    petName: store.get('petName'),
    firstRun: store.get('firstRun'),
    stats: { ...store.get('stats') },
    settings: { ...store.get('settings') },
    skinId: store.get('skinId'),
  };
}

function setPatch(patch) {
  if (patch.petName !== undefined) store.set('petName', String(patch.petName).slice(0, 32));
  if (patch.firstRun !== undefined) store.set('firstRun', !!patch.firstRun);
  if (patch.stats) {
    const cur = store.get('stats');
    store.set('stats', { ...cur, ...patch.stats });
  }
  if (patch.settings) {
    const cur = store.get('settings');
    store.set('settings', { ...cur, ...patch.settings });
  }
  if (patch.skinId !== undefined) store.set('skinId', patch.skinId);
  return getAll();
}

module.exports = { store, getAll, setPatch, defaults };
