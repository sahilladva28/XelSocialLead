"use client";

import { createContext, useContext, useState, useCallback, useRef } from "react";
import { AlertTriangle, LogOut, Trash2, X } from "lucide-react";

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [state, setState] = useState({
    open: false,
    title: "Are you sure?",
    message: "",
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
    tone: "danger",
    icon: "alert",
  });

  const resolverRef = useRef(null);

  const confirmAction = useCallback((options = {}) => {
    setState({
      open: true,
      title: options.title || "Are you sure?",
      message: options.message || "Please confirm this action.",
      confirmLabel: options.confirmLabel || "Confirm",
      cancelLabel: options.cancelLabel || "Cancel",
      tone: options.tone || "danger",
      icon: options.icon || "alert",
    });

    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const handleClose = (result) => {
    setState((prev) => ({ ...prev, open: false }));
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  };

  const IconComponent =
    state.icon === "logout"
      ? LogOut
      : state.icon === "trash"
      ? Trash2
      : AlertTriangle;

  const toneStyles =
    state.tone === "warning"
      ? {
          iconBg: "bg-powder-petal text-on-accent border border-dust-grey",
          btn: "bg-warning text-white hover:opacity-95",
        }
      : state.tone === "primary"
      ? {
          iconBg: "bg-linen text-yale-blue border border-dust-grey",
          btn: "bg-yale-blue text-white hover:bg-on-accent",
        }
      : {
          iconBg: "bg-[#FFDAD6] text-[#93000A] border border-[#F4B4AC]",
          btn: "bg-[#BA1A1A] text-white hover:bg-[#93000A]",
        };

  return (
    <ConfirmContext.Provider value={{ confirmAction }}>
      {children}

      {state.open && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div
            onClick={() => handleClose(false)}
            className="fixed inset-0 bg-dark-background/60 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-md border border-dust-grey bg-light-surface-bright shadow-2xl">
            <div className="bg-on-accent px-5 py-3.5 flex items-center justify-between text-white">
              <span className="font-mono text-[11px] uppercase tracking-wider text-fresh-sky">
                XelSocialLead Confirmation
              </span>
              <button
                type="button"
                onClick={() => handleClose(false)}
                className="rounded-sm p-1 text-fresh-sky hover:bg-white/10 hover:text-white cursor-pointer"
                aria-label="Close confirmation"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-sm ${toneStyles.iconBg}`}
                >
                  <IconComponent className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-headline text-title-lg text-on-accent">
                    {state.title}
                  </h3>
                  <p className="mt-1.5 font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    {state.message}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-light-outline-variant pt-4">
                <button
                  type="button"
                  onClick={() => handleClose(false)}
                  className="rounded-sm border border-dust-grey bg-parchment px-4 py-2 font-label text-xs font-semibold text-on-accent hover:bg-linen transition-colors cursor-pointer"
                >
                  {state.cancelLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleClose(true)}
                  className={`rounded-sm px-4 py-2 font-label text-xs font-semibold shadow-xs transition-colors cursor-pointer ${toneStyles.btn}`}
                >
                  {state.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within ConfirmProvider");
  }
  return ctx.confirmAction;
}
