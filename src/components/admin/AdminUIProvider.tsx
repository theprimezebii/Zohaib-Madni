"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, AlertCircle, Info, X, AlertTriangle } from "lucide-react";

type ToastType = "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ConfirmOptions {
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface AdminUIContextValue {
  toast: (message: string, type?: ToastType) => void;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const AdminUIContext = createContext<AdminUIContextValue | null>(null);

export function AdminUIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<{
    options: ConfirmOptions;
    resolve: (value: boolean) => void;
  } | null>(null);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = "success") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => dismissToast(id), 3600);
    },
    [dismissToast]
  );

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setModal({ options, resolve });
    });
  }, []);

  function handleConfirmClose(result: boolean) {
    if (!modal) return;
    modal.resolve(result);
    setModal(null);
  }

  return (
    <AdminUIContext.Provider value={{ toast, confirm }}>
      {children}

      {/* Toast Stack */}
      <div className="pointer-events-none fixed bottom-24 right-5 z-[120] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
        {toasts.map((t) => {
          const isSuccess = t.type === "success";
          const isError = t.type === "error";
          const barColor = isSuccess
            ? "bg-emerald-500"
            : isError
            ? "bg-red-500"
            : "bg-[#ff4d00]";
          const label = isSuccess ? "SYSTEM // OK" : isError ? "SYSTEM // ERR" : "SYSTEM // INFO";

          return (
            <div
              key={t.id}
              className="pointer-events-auto overflow-hidden border-2 border-[#0f172a] bg-white shadow-[5px_5px_0_#0f172a] dark:border-slate-700 dark:bg-[#0f172a] dark:shadow-[5px_5px_0_#ff4d00]"
            >
              <div className={`h-1 w-full ${barColor}`} />
              <div className="flex items-start justify-between gap-3 px-4 py-3">
                <div className="flex items-start gap-2.5">
                  {isSuccess ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : isError ? (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                  ) : (
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4d00]" />
                  )}
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                      {label}
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold leading-snug text-[#0f172a] dark:text-white">
                      {t.message}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => dismissToast(t.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 p-0.5 text-slate-400 transition hover:text-[#0f172a] dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Blueprint Confirm Modal */}
      {modal && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#020617]/70 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md border-2 border-[#0f172a] bg-white shadow-[8px_8px_0_#0f172a] dark:border-slate-700 dark:bg-[#0f172a] dark:shadow-[8px_8px_0_#ff4d00]">
            <div className="flex items-center justify-between border-b-2 border-[#0f172a] bg-[#0f172a] px-4 py-2.5 text-white dark:border-slate-700">
              <span className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-[0.2em]">
                <AlertTriangle className="h-3.5 w-3.5 text-[#ff4d00]" />
                Confirm Action
              </span>
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                aria-label="Cancel"
                className="text-slate-400 transition hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2 p-5">
              <h3 className="text-base font-black text-[#0f172a] dark:text-white">
                {modal.options.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {modal.options.description}
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 border-t-2 border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleConfirmClose(false)}
                className="border-2 border-[#0f172a] bg-white px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-widest text-[#0f172a] transition hover:bg-slate-100 dark:border-slate-600 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {modal.options.cancelLabel || "Cancel"}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmClose(true)}
                className={`border-2 px-4 py-2 font-mono text-[10px] font-black uppercase tracking-widest text-white transition ${
                  modal.options.danger
                    ? "border-red-600 bg-red-600 hover:bg-red-700"
                    : "border-[#0f172a] bg-[#ff4d00] hover:bg-[#e04300]"
                }`}
              >
                {modal.options.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminUIContext.Provider>
  );
}

export function useAdminUI() {
  const ctx = useContext(AdminUIContext);
  if (!ctx) {
    throw new Error("useAdminUI must be used inside AdminUIProvider");
  }
  return ctx;
}

