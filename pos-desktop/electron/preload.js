const { contextBridge, ipcRenderer } = require('electron');

// Expose safe APIs to the React frontend
contextBridge.exposeInMainWorld('electronAPI', {
    silentPrint: () => ipcRenderer.send('silent-print'),
    getPrinters: () => ipcRenderer.invoke('get-printers'),
    printTicket: (options) => ipcRenderer.send('print-ticket', options),
    onPrintFailed: (callback) => ipcRenderer.on('print-failed', (_event, data) => callback(data)),
});
