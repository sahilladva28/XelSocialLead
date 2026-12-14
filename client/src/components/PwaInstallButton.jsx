"use client";

import { useEffect, useState } from "react";
import { Download, Smartphone, Share, PlusSquare, X } from "lucide-react";

export default function PwaInstallButton({
  variant = "default",
  label = "Install App",
  className = "",
}) {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Register service worker for PWA installability everywhere
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;
    setIsInstalled(standalone);

    const ua = window.navigator.userAgent || "";
    setIsIos(/iPad|iPhone|iPod/.test(ua) && !window.MSStream);

    if (window.__pwaInstallPrompt) {
      setDeferredPrompt(window.__pwaInstallPrompt);
    }

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      window.__pwaInstallPrompt = e;
      setDeferredPrompt(e);
    };

    const handlePromptReady = () => {
      if (window.__pwaInstallPrompt) {
        setDeferredPrompt(window.__pwaInstallPrompt);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      window.__pwaInstallPrompt = null;
      setDeferredPrompt(null);
      setGuideOpen(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("pwa:prompt-ready", handlePromptReady);
    window.addEventListener("appinstalled", handleAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("pwa:prompt-ready", handlePromptReady);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleClick = async () => {
    const promptEvent = deferredPrompt || window.__pwaInstallPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        window.__pwaInstallPrompt = null;
        setDeferredPrompt(null);
      }
      return;
    }
    setGuideOpen(true);
  };

  const buttonClasses =
    variant === "hero"
      ? "inline-flex items-center gap-2 rounded-sm border border-fresh-sky/40 bg-yale-blue px-5 py-3 text-sm font-bold text-white hover:bg-on-accent transition-all cursor-pointer"
      : variant === "nav"
      ? "inline-flex items-center gap-1.5 rounded-full border border-dust-grey bg-linen px-3.5 py-2 text-xs font-bold text-yale-blue hover:bg-powder-petal transition-colors cursor-pointer"
      : "inline-flex items-center justify-center gap-1.5 rounded-sm border border-dust-grey bg-linen px-3.5 py-2 text-xs sm:text-sm font-semibold text-yale-blue hover:bg-powder-petal transition-colors cursor-pointer whitespace-nowrap";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`${buttonClasses} ${className}`}
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>{label}</span>
      </button>

      {guideOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-dark-background/60 backdrop-blur-xs p-0 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-t-md sm:rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden shadow-2xl text-on-accent">
            <div className="flex items-center justify-between bg-on-accent text-white px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-white/10 text-powder-petal">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-headline text-sm font-bold text-white">
                    Install XelSocialLead CRM App
                  </h3>
                  <p className="text-[11px] text-fresh-sky">
                    Add to home screen for instant push alerts
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="rounded-sm p-1.5 text-fresh-sky hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {isIos ? (
                <div className="space-y-3 text-xs text-light-on-surface-variant">
                  <div className="flex items-center gap-3 rounded-sm border border-dust-grey bg-parchment p-3">
                    <Share className="h-5 w-5 shrink-0 text-yale-blue" />
                    <span>
                      1. Tap the <strong>Share</strong> button at the bottom of
                      Safari.
                    </span>
                  </div>
                  <div className="flex items-center gap-3 rounded-sm border border-dust-grey bg-parchment p-3">
                    <PlusSquare className="h-5 w-5 shrink-0 text-yale-blue" />
                    <span>
                      2. Scroll down and tap{" "}
                      <strong>&ldquo;Add to Home Screen&rdquo;</strong>, then tap{" "}
                      <strong>Add</strong>.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-xs text-light-on-surface-variant">
                  <div className="rounded-sm border border-dust-grey bg-parchment p-3 leading-relaxed">
                    Open your browser menu (<strong>⋮</strong> in Chrome/Android or
                    the install icon in the address bar) and tap{" "}
                    <strong>&ldquo;Install App&rdquo;</strong> or{" "}
                    <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="w-full rounded-sm bg-yale-blue py-2.5 font-label text-xs font-semibold text-white hover:bg-on-accent cursor-pointer transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
