declare global {
    interface Window {
        electronAPI?: {
            silentPrint: () => void;
        };
    }
}

export const printReceipt = () => {
    // Determine if we are in Electron environment
    if (window.electronAPI) {
        // Invoke Electron silent print
        window.electronAPI.silentPrint();
    } else {
        // Fallback for standard browser behavior
        window.print();
    }
};
