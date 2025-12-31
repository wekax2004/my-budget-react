import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-xs text-gray-500 mb-1 font-medium px-1">
                    {label}
                </label>
            )}
            <input
                className={`w-full bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl focus:ring-2 focus:ring-primary focus:border-primary block p-3 outline-none transition-all ${error ? 'border-red-500 bg-red-50' : ''} ${className}`}
                {...props}
            />
            {error && <p className="mt-1 text-xs text-red-500 px-1">{error}</p>}
        </div>
    );
};
