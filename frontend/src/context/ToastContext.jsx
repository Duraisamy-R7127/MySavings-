import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success', duration = 3800) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => {
        if (prev.some((t) => t.message === message && t.type === type)) {
          return prev;
        }
        return [...prev.slice(-2), { id, message, type }];
      });
      setTimeout(() => removeToast(id), duration);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => {
            const config = {
              success: {
                border: 'border-[#35B8A0]/35',
                iconColor: 'text-[#35B8A0]',
                Icon: CheckCircle2,
              },
              error: {
                border: 'border-[#F07878]/40',
                iconColor: 'text-[#F07878]',
                Icon: AlertCircle,
              },
              info: {
                border: 'border-[#5278F5]/35',
                iconColor: 'text-[#5278F5]',
                Icon: Info,
              },
            }[toast.type] || {
              border: 'border-white/15',
              iconColor: 'text-[#5278F5]',
              Icon: Info,
            };

            const { Icon } = config;

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.18 }}
                className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-[#202B3B] border ${config.border} shadow-2xl text-[#F5F7FB]`}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 ${config.iconColor}`} />
                <p className="text-[13px] font-medium flex-1 leading-snug">{toast.message}</p>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="p-1 rounded-md text-[#778397] hover:text-[#F5F7FB] hover:bg-white/5 transition"
                  aria-label="Close notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
