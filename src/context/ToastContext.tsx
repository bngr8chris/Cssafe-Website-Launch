import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { AlertTriangle, Flame, ShieldAlert, X, Radio, ArrowRight, Bell } from 'lucide-react';

export interface ToastAlert {
  id: string;
  title: string;
  message: string;
  severity: 'HIGH' | 'CRITICAL' | 'MEDIUM' | 'LOW' | 'INFO';
  timestamp?: string;
  sourceIp?: string;
  target?: string;
  category?: string;
  action?: string;
  duration?: number;
  onInspect?: () => void;
}

interface ToastContextType {
  toasts: ToastAlert[];
  addToast: (toast: Omit<ToastAlert, 'id'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastAlert[]>([]);
  const timeoutsRef = useRef<Record<string, NodeJS.Timeout>>({});

  const removeToast = useCallback((id: string) => {
    if (timeoutsRef.current[id]) {
      clearTimeout(timeoutsRef.current[id]);
      delete timeoutsRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: Omit<ToastAlert, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const duration = toast.duration ?? 7000;

    const newToast: ToastAlert = {
      ...toast,
      id,
      timestamp: toast.timestamp || new Date().toLocaleTimeString()
    };

    setToasts((prev) => [newToast, ...prev.slice(0, 4)]); // Keep at most 5 toasts at once

    // Play subtle audio alert if possible
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(620, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.18);
    } catch {
      // Audio playback restrictions handled gracefully
    }

    if (duration > 0) {
      timeoutsRef.current[id] = setTimeout(() => {
        removeToast(id);
      }, duration);
    }

    return id;
  }, [removeToast]);

  const clearToasts = useCallback(() => {
    Object.values(timeoutsRef.current).forEach(clearTimeout);
    timeoutsRef.current = {};
    setToasts([]);
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, clearToasts }}>
      {children}
      {/* Toast Floating HUD Container (Top-Right) */}
      <div 
        aria-live="assertive" 
        className="fixed top-24 right-4 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none sm:max-w-md select-none"
      >
        {toasts.map((toast) => {
          const isHigh = toast.severity === 'HIGH';
          const isCritical = toast.severity === 'CRITICAL';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto w-full rounded-sm border p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 animate-in slide-in-from-right-8 fade-in font-mono ${
                isHigh
                  ? 'bg-[#0f0702]/95 border-orange-500/70 shadow-[0_0_25px_rgba(249,115,22,0.25)] text-orange-200'
                  : isCritical
                  ? 'bg-[#120303]/95 border-red-500/80 shadow-[0_0_25px_rgba(239,68,68,0.3)] text-red-200'
                  : 'bg-navy/95 border-primary/50 shadow-[0_0_20px_rgba(0,174,239,0.2)] text-gray-200'
              }`}
            >
              {/* Header Bar */}
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${isHigh ? 'bg-orange-500 animate-ping' : isCritical ? 'bg-red-500 animate-ping' : 'bg-primary'}`} />
                  <span className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                    isHigh ? 'text-orange-400' : isCritical ? 'text-red-400' : 'text-primary'
                  }`}>
                    {isHigh ? <AlertTriangle className="w-3.5 h-3.5" /> : <Flame className="w-3.5 h-3.5" />}
                    <span>{toast.severity} SEVERITY ALERT</span>
                  </span>
                  {toast.category && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-black/60 border border-white/10 text-gray-400 uppercase">
                      {toast.category}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-400 font-mono">
                    {toast.timestamp}
                  </span>
                  <button
                    onClick={() => removeToast(toast.id)}
                    className="text-gray-400 hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors"
                    aria-label="Dismiss alert"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Title & Body */}
              <div className="space-y-1.5">
                <h4 className="text-sm font-bold text-white tracking-wide leading-tight">
                  {toast.title}
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed font-sans font-normal">
                  {toast.message}
                </p>
              </div>

              {/* Threat Vector Telemetry */}
              {(toast.sourceIp || toast.target) && (
                <div className="mt-2.5 pt-2 border-t border-white/10 text-[11px] flex flex-wrap items-center justify-between gap-2 bg-black/40 px-2.5 py-1.5 rounded">
                  <div className="flex items-center gap-1.5 text-gray-300 truncate">
                    <span className="text-gray-500 uppercase text-[9px]">SRC:</span>
                    <span className="text-orange-300 font-bold">{toast.sourceIp || 'UNKNOWN'}</span>
                    <span className="text-gray-500">→</span>
                    <span className="text-gray-500 uppercase text-[9px]">TGT:</span>
                    <span className="text-white truncate max-w-[130px]">{toast.target || 'CORE'}</span>
                  </div>
                  {toast.action && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-red-950/80 border border-red-800 text-red-300">
                      {toast.action}
                    </span>
                  )}
                </div>
              )}

              {/* Animated Progress Bar */}
              <div className="mt-2.5 w-full bg-white/10 h-0.5 rounded-full overflow-hidden">
                <div 
                  className={`h-full animate-[shrink_7s_linear_forwards] ${
                    isHigh ? 'bg-orange-500' : isCritical ? 'bg-red-500' : 'bg-primary'
                  }`}
                  style={{ animationDuration: `${toast.duration ?? 7000}ms` }}
                />
              </div>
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
    // Provide a safe fallback dummy to avoid crashes if rendered outside provider
    return {
      toasts: [],
      addToast: () => '',
      removeToast: () => {},
      clearToasts: () => {}
    };
  }
  return context;
}
