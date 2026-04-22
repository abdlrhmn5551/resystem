import { app, BrowserWindow, globalShortcut, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        fullscreen: true, // POS systems usually run fullscreen
        autoHideMenuBar: true, // Disable the menu bar
        webPreferences: {
            nodeIntegration: false, // Security best practice
            contextIsolation: true, // Security best practice
            preload: path.join(__dirname, 'preload.js'),
        },
    });

    // Load Vite dev server if running locally, otherwise load the built React app
    const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

    if (isDev) {
        mainWindow.loadURL('http://localhost:5173').catch((err) => {
            console.error('Failed to load dev server:', err);
        });
        // Open DevTools in dev mode
        mainWindow.webContents.openDevTools({ mode: 'detach' });
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html')).catch((err) => {
            console.error('Failed to load production build:', err);
        });
    }

    ipcMain.removeAllListeners('silent-print');
    ipcMain.on('silent-print', (event) => {
        const webContents = event.sender;
        webContents.print({ silent: true, printBackground: true }, (success, failureReason) => {
            if (!success) console.error('Silent print failed:', failureReason);
            else console.log('Silent print successful');
        });
    });

    // Prevent zooming
    mainWindow.webContents.on('did-finish-load', () => {
        mainWindow.webContents.setVisualZoomLevelLimits(1, 1);
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    createWindow();

    // Optional: Global shortcut to exit fullscreen (for emergency/dev)
    globalShortcut.register('CommandOrControl+Shift+F', () => {
        if (mainWindow) {
            mainWindow.setFullScreen(!mainWindow.isFullScreen());
        }
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
