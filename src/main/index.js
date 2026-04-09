const { app } = require('electron');
const {
  createMainWindow,
  registerWindowIpc,
  getMainWindow,
  createSettingsWindow,
} = require('./window');
const { createTray } = require('./tray');
if (process.platform === 'win32') {
  app.setAppUserModelId('com.whippet.app');
}

app.whenReady().then(() => {
  registerWindowIpc();
  createMainWindow();

  createTray({
    getMainWindow,
    createSettingsWindow,
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  const { BrowserWindow } = require('electron');
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
