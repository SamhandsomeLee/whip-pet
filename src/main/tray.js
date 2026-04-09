const path = require('path');
const { Tray, Menu, nativeImage, app } = require('electron');

/** @type {Tray | null} */
let tray = null;

function createTray({ getMainWindow, createSettingsWindow }) {
  const iconPath = path.join(__dirname, '../../build/tray-icon.png');
  let image;
  try {
    image = nativeImage.createFromPath(iconPath);
    if (image.isEmpty()) {
      image = nativeImage.createEmpty();
    }
  } catch {
    image = nativeImage.createEmpty();
  }

  tray = new Tray(image.isEmpty() ? nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
  ) : image);

  const buildMenu = () =>
    Menu.buildFromTemplate([
      {
        label: '显示 / 隐藏',
        click: () => {
          const win = getMainWindow();
          if (!win || win.isDestroyed()) return;
          if (win.isVisible()) win.hide();
          else win.show();
        },
      },
      {
        label: '设置',
        click: () => createSettingsWindow(),
      },
      { type: 'separator' },
      {
        label: '退出',
        click: () => app.quit(),
      },
    ]);

  tray.setToolTip('Whip Pet');
  tray.setContextMenu(buildMenu());

  tray.on('double-click', () => {
    const win = getMainWindow();
    if (!win || win.isDestroyed()) return;
    if (win.isVisible()) win.hide();
    else win.show();
  });
}

module.exports = { createTray };
