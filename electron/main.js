const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain } = require('electron');
const path = require('path');
let mainWindow, miniWindow, tray;
function sendToMain(channel, data) { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, data); }
function createMain() {
  mainWindow = new BrowserWindow({ width: 1080, height: 820, minWidth: 760, minHeight: 620, backgroundColor: '#0b0c0e', show: false, webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  mainWindow.loadFile(path.join(__dirname, '..', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('close', e => {
    if (!app.isQuitting) {
      e.preventDefault();
      // Closing the main player should stop audio even though the app remains in the tray.
      if (!mainWindow.isDestroyed()) mainWindow.webContents.send('stop-playback');
      mainWindow.hide();
    }
  });
}
function createMini() {
  miniWindow = new BrowserWindow({ width: 360, height: 150, x: 40, y: 80, frame: false, resizable: true, alwaysOnTop: true, skipTaskbar: true, show: false, backgroundColor: '#151719', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false } });
  miniWindow.loadFile(path.join(__dirname, 'mini.html'));
  miniWindow.on('closed', () => { miniWindow = null; });
}
function showMini() { if (!miniWindow) createMini(); miniWindow.showInactive(); miniWindow.setAlwaysOnTop(true, 'screen-saver'); }
app.whenReady().then(() => {
  createMain(); createMini();
  tray = new Tray(path.join(__dirname, '..', 'icons', 'icon-192.png'));
  tray.setToolTip('TASKFORCE AUDIO');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Abrir leitor principal', click: () => { mainWindow.show(); mainWindow.focus(); } },
    { label: 'Mostrar/ocultar mini-player', click: () => miniWindow && miniWindow.isVisible() ? miniWindow.hide() : showMini() },
    { type: 'separator' }, { label: 'Sair', click: () => { app.isQuitting = true; app.quit(); } }
  ]));
  tray.on('double-click', () => { mainWindow.show(); mainWindow.focus(); });
  globalShortcut.register('CommandOrControl+Alt+Up', () => miniWindow && miniWindow.isVisible() ? miniWindow.hide() : showMini());
});
ipcMain.on('player-state', (_e, state) => { if (miniWindow && !miniWindow.isDestroyed()) miniWindow.webContents.send('player-state', state); });
ipcMain.on('mini-control', (_e, action) => sendToMain('mini-control', action));
ipcMain.on('mini-show', () => showMini());
ipcMain.on('mini-hide', () => miniWindow && miniWindow.hide());
app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { /* Keep tray app running on Windows. */ });
