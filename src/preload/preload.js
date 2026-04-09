const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  setInteractive: (flag) => ipcRenderer.invoke('pet:set-interactive', flag),
  dragDelta: (dx, dy) => ipcRenderer.send('window:drag-delta', { dx, dy }),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSettings: (patch) => ipcRenderer.invoke('settings:set', patch),
  onSettingsChanged: (cb) => {
    const handler = (_, data) => cb(data);
    ipcRenderer.on('settings:changed', handler);
    return () => ipcRenderer.removeListener('settings:changed', handler);
  },
  openSettings: () => ipcRenderer.invoke('window:open-settings'),
  submitPetName: (name) => ipcRenderer.invoke('pet:submit-name', name),
  getInitialState: () => ipcRenderer.invoke('app:get-initial-state'),
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),
  onPetReset: (cb) => {
    const handler = () => cb();
    ipcRenderer.on('pet:reset', handler);
    return () => ipcRenderer.removeListener('pet:reset', handler);
  },
});
