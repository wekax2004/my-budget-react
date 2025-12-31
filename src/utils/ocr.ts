import Tesseract from 'tesseract.js';

export const processReceipt = async (file: File): Promise<number | null> => {
    try {
        // 1. Preprocess Image (Canvas High Contrast)
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await new Promise(r => img.onload = r);

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        // Apply Filters: Grayscale + High Threshold Contrast
        const d = ctx.getImageData(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < d.data.length; i += 4) {
            const avg = (d.data[i] + d.data[i + 1] + d.data[i + 2]) / 3;
            const c = avg > 140 ? 255 : 0; // Threshold 140 (Adjusted for thermal receipts)
            d.data[i] = d.data[i + 1] = d.data[i + 2] = c;
        }
        ctx.putImageData(d, 0, 0);

        // Convert back to blob for Tesseract
        const processedBlob = await new Promise<Blob | null>(r => canvas.toBlob(r));
        if (!processedBlob) return null;
        const processedUrl = URL.createObjectURL(processedBlob);

        // 2. Run OCR
        const result = await Tesseract.recognize(processedUrl, 'eng', {
            logger: m => console.log(m)
        });

        // 3. Extract Max Number (Likely the Total)
        // Looking for currency-like patterns: 12.90, 50.00 etc.
        const text = result.data.text;
        const matches = text.match(/\b\d+\.\d{2}\b/g);

        if (matches) {
            const numbers = matches.map(n => parseFloat(n));
            return Math.max(...numbers);
        }

        return null;

    } catch (error) {
        console.error("OCR Failed", error);
        return null;
    }
};
