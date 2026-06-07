declare global {
    interface Window {
        electronAPI?: {
            silentPrint: () => void;
            getPrinters: () => Promise<any[]>;
            printTicket: (options: { html: string, printerName?: string, silent?: boolean }) => void;
            onPrintFailed: (callback: (data: any) => void) => void;
        };
    }
}

export const printReceipt = () => {
    // Keep for backwards compatibility or standard window print
    if (window.electronAPI) {
        window.electronAPI.silentPrint();
    } else {
        window.print();
    }
};

const generateKitchenHtml = (order: any) => {
    return `
        <div style="text-align: center; margin-bottom: 20px;">
            <h1 style="margin: 0; font-size: 24px; font-weight: bold; border-bottom: 2px dashed black; padding-bottom: 10px;">KITCHEN TICKET</h1>
            <p style="font-size: 18px; margin: 5px 0;">Order: <strong>${order.order_number || 'UNKNOWN'}</strong></p>
            <p style="font-size: 16px; margin: 5px 0;">Time: ${new Date().toLocaleTimeString()}</p>
            ${order.table_number ? `<p style="font-size: 20px; font-weight: bold; margin: 10px 0; border: 2px solid black; padding: 5px;">TABLE: ${order.table_number}</p>` : ''}
            ${order.type ? `<p style="font-size: 16px; font-weight: bold; margin: 5px 0; text-transform: uppercase;">TYPE: ${order.type.replace('_', ' ')}</p>` : ''}
        </div>
        <table style="width: 100%; text-align: left; font-size: 16px; border-collapse: collapse;">
            <thead>
                <tr style="border-bottom: 2px solid black;">
                    <th style="width: 15%; padding-bottom: 5px;">QTY</th>
                    <th style="padding-bottom: 5px;">ITEM</th>
                </tr>
            </thead>
            <tbody>
                ${(order.items || order.cartSnapshot || []).map((item: any) => `
                    <tr style="border-bottom: 1px solid #ccc;">
                        <td style="font-weight: bold; font-size: 18px; padding: 10px 0; vertical-align: top;">${item.quantity}x</td>
                        <td style="padding: 10px 0;">
                            <div style="font-weight: bold; font-size: 18px;">${item.name || item.product?.name}</div>
                            ${(item.options || item.product_options || []).map((opt: any) => `
                                <div style="margin-top: 5px; font-size: 14px;">+ ${opt.name}</div>
                            `).join('')}
                            ${(item.ingredients || item.product?.ingredients || []).map((ing: any) => `
                                <div style="margin-top: 5px; font-size: 14px; text-decoration: line-through;">- NO ${ing.name}</div>
                            `).join('')}
                            ${item.notes ? `
                                <div style="margin-top: 5px; font-size: 14px; font-weight: bold; border: 1px solid black; padding: 2px;">NOTE: ${item.notes}</div>
                            ` : ''}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div style="text-align: center; margin-top: 20px; border-top: 2px dashed black; padding-top: 10px;">
            <p>--- END OF TICKET ---</p>
        </div>
    `;
};

const generateCashierHtml = (order: any) => {
    return `
        <div style="text-align: center; margin-bottom: 15px;">
            <h1 style="margin: 0; font-size: 20px; font-weight: bold;">RESYSTEM POS</h1>
            <p style="font-size: 12px; margin: 2px 0;">Receipt: ${order.order_number}</p>
            <p style="font-size: 12px; margin: 2px 0;">${new Date(order.created_at || new Date()).toLocaleString()}</p>
        </div>
        <table style="width: 100%; font-size: 12px; border-bottom: 1px dashed black; margin-bottom: 10px;">
            <thead>
                <tr style="border-bottom: 1px solid black; text-align: left;">
                    <th>Qty</th>
                    <th>Item</th>
                    <th style="text-align: right;">Total</th>
                </tr>
            </thead>
            <tbody>
                ${(order.items || order.cartSnapshot || []).map((item: any) => `
                    <tr>
                        <td style="padding: 5px 0;">${item.quantity}</td>
                        <td style="padding: 5px 0;">${item.name || item.product?.name}</td>
                        <td style="text-align: right; padding: 5px 0;">$${((item.price || item.total) * (item.quantity || 1)).toFixed(2)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        <div style="font-size: 12px; border-bottom: 1px dashed black; padding-bottom: 10px; margin-bottom: 10px;">
            <div style="display: flex; justify-content: space-between;"><span>Subtotal:</span><span>$${(order.subtotal || 0).toFixed(2)}</span></div>
            <div style="display: flex; justify-content: space-between;"><span>Tax:</span><span>$${(order.tax || 0).toFixed(2)}</span></div>
            <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 16px; margin-top: 5px; border-top: 1px solid black; padding-top: 5px;">
                <span>TOTAL:</span><span>$${(order.total_price || order.total || 0).toFixed(2)}</span>
            </div>
        </div>
        <div style="text-align: center; font-size: 10px;">
            <p>Thank you for your visit!</p>
        </div>
    `;
};

export const printTickets = async (order: any, type: 'cashier' | 'kitchen' | 'both') => {
    if (!window.electronAPI) {
        // Fallback for browser (just triggers normal print dialog)
        window.print();
        return;
    }

    try {
        const printers = await window.electronAPI.getPrinters();
        
        const cashierPrinter = printers.find(p => p.name.toLowerCase().includes('cashier') || p.name.toLowerCase().includes('receipt'));
        const kitchenPrinter = printers.find(p => p.name.toLowerCase().includes('kitchen') || p.name.toLowerCase().includes('order'));

        // If 'both' and we have specific printers, send to both.
        // If we only have one printer, send everything to that one.
        
        if (type === 'cashier' || type === 'both') {
            const html = generateCashierHtml(order);
            const target = cashierPrinter?.name || printers[0]?.name;
            window.electronAPI.printTicket({ html, printerName: target, silent: true });
        }

        if (type === 'kitchen' || type === 'both') {
            const html = generateKitchenHtml(order);
            const target = kitchenPrinter?.name || printers[0]?.name;
            window.electronAPI.printTicket({ html, printerName: target, silent: true });
        }

    } catch (e) {
        console.error('Print routing failed', e);
        // Fallback to normal
        window.print();
    }
};
