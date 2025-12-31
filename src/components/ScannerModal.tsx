import React, { useState, useRef } from 'react';
import { Camera, X, Loader2 } from 'lucide-react';
import { processReceipt } from '../utils/ocr';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onScanComplete: (amount: number) => void;
}

export const ScannerModal: React.FC<Props> = ({ isOpen, onClose, onScanComplete }) => {
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setScanning(true);
        setError('');

        const amount = await processReceipt(file);

        setScanning(false);
        if (amount) {
            onScanComplete(amount);
            onClose();
        } else {
            setError('Could not find total amount. Please try again or enter manually.');
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
            <div className="bg-white w-full max-w-sm rounded-2xl p-6 shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <X size={24} />
                </button>

                <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Camera size={32} />
                    </div>

                    <h2 className="text-xl font-bold text-gray-900">Scan Receipt</h2>
                    <p className="text-sm text-gray-500 px-4">
                        Take a photo ensuring the "Total" is clearly visible. We'll extract the amount for you.
                    </p>

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-medium">
                            {error}
                        </div>
                    )}

                    <div className="space-y-3 pt-2">
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={scanning}
                            className="w-full bg-black text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-800 disabled:opacity-50 transition-all active:scale-95"
                        >
                            {scanning ? (
                                <>
                                    <Loader2 className="animate-spin" />
                                    Scanning...
                                </>
                            ) : (
                                <>
                                    <Camera size={20} />
                                    Take Photo
                                </>
                            )}
                        </button>

                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            ref={fileInputRef}
                            className="hidden"
                            onChange={handleFileChange}
                        />

                        <button onClick={onClose} className="text-sm text-gray-400 font-medium hover:text-gray-600">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
