'use client';

import { createContext, useContext, useCallback, useState, useEffect, useRef, ReactNode } from 'react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  title: string;
  message?: string;
  type: ToastType;
  duration?: number;
}

interface ToastContextType {
  toast: (toast: Omit<Toast, 'id'>) => void;
  dismiss: (id: string) => void;
  toasts: Toast[];
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const ICONS: Record<ToastType, string> = {
  success: 'CheckCircle2',
  error: 'AlertCircle',
  warning: 'AlertTriangle',
  info: 'Info',
};

const COLORS: Record<ToastType, string> = {
  success: 'bg-green-500 text-white',
  error: 'bg-red-500 text-white',
  warning: 'bg-orange-500 text-white',
  info: 'bg-blue-500 text-white',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2, 11);
    const newToast: Toast = { id, duration: 5000, ...toast };
    setToasts((prev) => [...prev, newToast]);

    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, newToast.duration);
    }
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toast, dismiss, toasts }}>
      {children}
      <div className="toast pointer-events-none">
        {toasts.map((t) => {
          const Icon = ICONS[t.type];
          const color = COLORS[t.type];
          return (
            <div
              key={t.id}
              className={`flex items-start gap-3 p-4 rounded-lg shadow-lg ${color} text-white min-w-[300px] mb-2 animation-[slideIn_0.3s_ease-out] relative`}
              onClick={() => dismiss(t.id)}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center mt-0.5 ${color.replace('text-white', 'bg-white/20')}`}>
                <span className="text-sm">{Icon === 'CheckCircle2' ? '✓' : Icon === 'AlertCircle' ? '⚠' : Icon === 'AlertTriangle' ? '!' : 'ℹ'}</span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm">{t.title}</h4>
                {t.message && <p className="text-sm opacity-90 mt-1">{t.message}</p>}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); dismiss(t.id); }}
                className="ml-2 hover:opacity-70"
              >
                ✕
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
