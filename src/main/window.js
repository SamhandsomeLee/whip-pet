const path = require('path');
const { BrowserWindow, ipcMain, app, shell } = require('electron');
const { getAll, setPatch } = require('./store');

/** @type {BrowserWindow | null} */
let mainWindow = null;
/** @type {BrowserWindow | null} */
let settingsWindow = null;

/** Main pet window: must fit #pet-root + speech bubble above + margins (was 400×320 content → clipped). */
const MAIN_WIDTH = 340;
const MAIN_HEIGHT = 520;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: MAIN_WIDTH,
    height: MAIN_HEIGHT,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.setIgnoreMouseEvents(true, { forward: true });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  return mainWindow;
}

function getMainWindow() {
  return mainWindow;
}

function createSettingsWindow() {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.focus();
    return settingsWindow;
  }

  settingsWindow = new BrowserWindow({
    width: 420,
    height: 520,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  settingsWindow.loadFile(path.join(__dirname, '../renderer/settings.html'));

  settingsWindow.once('ready-to-show', () => {
    settingsWindow?.show();
  });

  settingsWindow.on('closed', () => {
    settingsWindow = null;
  });

  return settingsWindow;
}

function broadcastSettingsToMain() {
  const data = getAll();
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('settings:changed', data);
  }
}

function registerWindowIpc() {
  ipcMain.handle('pet:set-interactive', (event, flag) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed()) return;
    win.setIgnoreMouseEvents(!flag, { forward: true });
  });

  ipcMain.on('window:drag-delta', (event, { dx, dy }) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win || win.isDestroyed()) return;
    const [x, y] = win.getPosition();
    win.setPosition(Math.round(x + dx), Math.round(y + dy));
  });

  ipcMain.handle('window:open-settings', () => {
    createSettingsWindow();
    return true;
  });

  ipcMain.handle('settings:get', () => getAll());

  ipcMain.handle('settings:set', (event, patch) => {
    const raw = patch && typeof patch === 'object' ? { ...patch } : {};
    const resetPet = !!raw.commandResetPet;
    delete raw.commandResetPet;

    const next = setPatch(raw);
    if (resetPet && mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('pet:reset');
    }
    broadcastSettingsToMain();
    if (raw.settings?.autoStart !== undefined) {
      app.setLoginItemSettings({
        openAtLogin: !!raw.settings.autoStart,
        path: process.execPath,
      });
    }
    return next;
  });

  ipcMain.handle('app:get-initial-state', () => getAll());

  ipcMain.handle('pet:submit-name', (event, name) => {
    const trimmed = String(name || '').trim() || '小宠';
    setPatch({ petName: trimmed, firstRun: false });
    broadcastSettingsToMain();
    return getAll();
  });

  ipcMain.handle('shell:open-external', (event, url) => {
    if (typeof url === 'string' && /^https?:\/\//i.test(url)) {
      shell.openExternal(url);
    }
  });
}

module.exports = {
  createMainWindow,
  createSettingsWindow,
  getMainWindow,
  registerWindowIpc,
  broadcastSettingsToMain,
  MAIN_WIDTH,
  MAIN_HEIGHT,
};
