'use client';

import React, { createContext, useContext, useState } from 'react';

interface ToastContextType {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const ToastContext = createContext<ToastContextType>({
  showToast: () => {}
});

export const useCamToast = () => useContext(ToastContext);

export function CamToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [toastTimeoutId, setToastTimeoutId] = useState<NodeJS.Timeout | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    if (toastTimeoutId) {
      clearTimeout(toastTimeoutId);
    }
    setToast({ message, type });
    const id = setTimeout(() => {
      setToast(null);
    }, 3000);
    setToastTimeoutId(id);
  };

  const toastStyles = {
    success: 'bg-green-50 border-green-200 text-green-700',
    error: 'bg-red-50 border-red-200 text-red-700',
    info: 'bg-blue-50 border-blue-200 text-blue-700'
  };

  const toastIcons = {
    success: '●',
    error: '●',
    info: '●'
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      <div className="min-h-screen bg-gray-50 text-gray-800 antialiased font-sans flex flex-col">
        <div className="w-full max-w-md mx-auto min-h-screen flex flex-col bg-white border-x border-gray-100 relative shadow-sm">
          {children}
        </div>

        {/* Global Floating Toast */}
        {toast && (
          <div className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-[99999] px-5 py-3 rounded-xl text-xs font-medium shadow-lg border text-center flex items-center gap-2.5 ${toastStyles[toast.type]}`}>
            <span className="opacity-60">{toastIcons[toast.type]}</span>
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
