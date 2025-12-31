import React from 'react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    onAdd?: () => void;
}

export const ListModal: React.FC<Props> = ({ isOpen, onClose, title, children, onAdd }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-xl flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="p-5 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white rounded-t-2xl z-10">
                    <h2 className="text-xl font-bold text-gray-800">{title}</h2>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        &times;
                    </button>
                </div>

                {/* Content */}
                <div className="p-5 overflow-y-auto min-h-0">
                    {children}
                </div>

                {/* Footer Action */}
                {onAdd && (
                    <div className="p-5 border-t border-gray-100 bg-gray-50 rounded-b-2xl sticky bottom-0">
                        <button
                            onClick={onAdd}
                            className="w-full py-3 bg-black text-white rounded-xl font-bold hover:bg-gray-800 active:scale-95 transition-all shadow-lg shadow-gray-200"
                        >
                            + Add New
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
