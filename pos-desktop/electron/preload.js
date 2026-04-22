const { contextBridge, ipcRenderer } = require('electron');

// Expose safe APIs to the React frontend
contextBridge.exposeInMainWorld('electronAPI', {
    silentPrint: () => ipcRenderer.send('silent-print'),
});
