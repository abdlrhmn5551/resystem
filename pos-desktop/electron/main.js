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
        mainWindow.loadURL('http://localhost:5174');
        // Open DevTools in dev mode
        mainWindow.webContents.openDevTools({ mode: 'detach' });
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    ipcMain.handle('get-printers', async (event) => {
        try {
            return await event.sender.getPrintersAsync();
        } catch (error) {
            console.error('Failed to get printers', error);
            return [];
        }
    });

    ipcMain.on('print-ticket', (event, { html, printerName, silent }) => {
        const printWindow = new BrowserWindow({
            show: false,
            webPreferences: {
                nodeIntegration: false,
                contextIsolation: true
            }
        });

        // Add some basic styling for the thermal printer
        const fullHtml = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <style>
                    body { font-family: monospace; width: 80mm; margin: 0; padding: 10px; color: black; font-size: 12px; }
                    @page { margin: 0; }
                </style>
            </head>
            <body>${html}</body>
            </html>
        `;

        printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(fullHtml)}`);

        printWindow.webContents.on('did-finish-load', () => {
            const printOptions = {
                silent: silent !== false,
                printBackground: true,
                margins: { marginType: 'none' }
            };

            if (printerName) {
                printOptions.deviceName = printerName;
            }

            printWindow.webContents.print(printOptions, (success, failureReason) => {
                if (!success) {
                    console.error(`Print failed to ${printerName || 'default'}:`, failureReason);
                    event.sender.send('print-failed', { printerName, failureReason });
                    
                    if (silent) {
                        console.log('Falling back to system dialog due to silent print failure');
                        printWindow.webContents.print({ silent: false, printBackground: true });
                    }
                } else {
                    console.log(`Successfully printed to ${printerName || 'default'}`);
                }
                
                // Cleanup window
                setTimeout(() => {
                    if (!printWindow.isDestroyed()) {
                        printWindow.destroy();
                    }
                }, 2000);
            });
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
