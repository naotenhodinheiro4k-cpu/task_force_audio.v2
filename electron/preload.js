const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('tfDesktop', {
  publishState: state => ipcRenderer.send('player-state', state),
  miniControl: action => ipcRenderer.send('mini-control', action),
  showMini: () => ipcRenderer.send('mini-show'),
  hideMini: () => ipcRenderer.send('mini-hide'),
  onPlayerState: callback => ipcRenderer.on('player-state', (_event, state) => callback(state)),
  onMiniControl: callback => ipcRenderer.on('mini-control', (_event, action) => callback(action)),
  onStopPlayback: callback => ipcRenderer.on('stop-playback', callback)
});
