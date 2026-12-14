"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  CalendarClock,
  X,
  Clock,
  Check,
  CheckCheck,
  UserPlus,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

const FOLLOWUP_READ_KEY = "crm_read_followups_v1";

function getFollowUpKey(item) {
  return `${item.id}:${item.nextFollowUp}`;
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function playAlertChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playTone = (freq, start, duration) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.exponentialRampToValueAtTime(0.16, now + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration);
    };

    playTone(880, 0, 0.16);
    playTone(1174.66, 0.14, 0.24);
  } catch {
    // Ignore autoplay restrictions
  }
}

function triggerDeviceAlert(title, body, url = "/dashboard", tag = "xelsociallead-alert") {
  playAlertChime();
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate([250, 120, 250]);
    } catch {
      // ignore
    }
  }
  if (
    typeof window !== "undefined" &&
    "Notification" in window &&
    Notification.permission === "granted" &&
    navigator.serviceWorker
  ) {
    navigator.serviceWorker.ready
      .then((reg) =>
        reg.showNotification(title, {
          body,
          icon: "/icons/icon-192.png",
          badge: "/icons/icon-192.png",
          vibrate: [250, 120, 250],
          tag,
          renotify: true,
          silent: false,
          data: { url },
        })
      )
      .catch(() => {});
  }
}

export default function FollowUpNotifier() {
  const [followUps, setFollowUps] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [readFollowUpKeys, setReadFollowUpKeys] = useState([]);
  const [pushState, setPushState] = useState("default"); // default | granted | denied | unsupported
  const [enablingPush, setEnablingPush] = useState(false);
  const seenIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  const subscribePush = useCallback(async () => {
    if (
      typeof window === "undefined" ||
      !("serviceWorker" in navigator) ||
      !("PushManager" in window)
    ) {
      setPushState("unsupported");
      return;
    }
    try {
      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const res = await fetch("/api/push/subscribe");
      if (!res.ok) return;
      const { publicKey } = await res.json();
      if (!publicKey) return;

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        });
      }
      await fetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sub.toJSON()),
      });
      setPushState("granted");
    } catch {
      // ignore push registration failure
    }
  }, []);

  const handleEnablePush = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushState("unsupported");
      return;
    }
    setEnablingPush(true);
    try {
      const perm = await Notification.requestPermission();
      setPushState(perm);
      if (perm === "granted") {
        await subscribePush();
        triggerDeviceAlert(
          "XelSociallead Alerts Enabled",
          "You will now receive real-time lead & follow-up alerts with sound and vibration.",
          "/dashboard",
          "xelsociallead-push-enabled"
        );
      }
    } finally {
      setEnablingPush(false);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (!("Notification" in window) || !("serviceWorker" in navigator)) {
        setPushState("unsupported");
      } else {
        setPushState(Notification.permission);
        navigator.serviceWorker.register("/sw.js").catch(() => {});
        if (Notification.permission === "granted") {
          subscribePush();
        }
      }
    }
    try {
      const saved = JSON.parse(localStorage.getItem(FOLLOWUP_READ_KEY) || "[]");
      if (Array.isArray(saved)) setReadFollowUpKeys(saved);
    } catch {
      // ignore
    }
  }, [subscribePush]);

  const fetchAll = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = await res.json();
      setFollowUps(data.followUpReminders || []);
      setNotifications(data.notifications || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    const eventSource = new EventSource("/api/notifications/stream");

    const handleNotifications = (event) => {
      try {
        const data = JSON.parse(event.data);
        const nextFollowUps = data.followUpReminders || [];
        const nextNotifs = data.notifications || [];
        setFollowUps(nextFollowUps);
        setNotifications(nextNotifs);

        if (!initializedRef.current) {
          initializedRef.current = true;
          nextNotifs.forEach((n) => seenIdsRef.current.add(`n:${n.id}`));
          nextFollowUps.forEach((f) =>
            seenIdsRef.current.add(`f:${getFollowUpKey(f)}`)
          );
          return;
        }

        for (const n of nextNotifs) {
          const key = `n:${n.id}`;
          if (!seenIdsRef.current.has(key)) {
            seenIdsRef.current.add(key);
            triggerDeviceAlert(
              n.title || "XelSociallead CRM Alert",
              n.message,
              n.leadId ? `/leads/${n.leadId}` : "/leads",
              key
            );
          }
        }
        for (const f of nextFollowUps) {
          const key = `f:${getFollowUpKey(f)}`;
          if (!seenIdsRef.current.has(key)) {
            seenIdsRef.current.add(key);
            triggerDeviceAlert(
              f.isOverdue ? "Overdue Follow-up" : "Follow-up Due Soon",
              `${f.name}${f.company ? ` (${f.company})` : ""}`,
              `/leads/${f.id}`,
              key
            );
          }
        }
      } catch {
        // ignore malformed event payload
      }
    };

    eventSource.addEventListener("notifications", handleNotifications);

    const onRefresh = () => fetchAll();
    window.addEventListener("crm:refresh-reminders", onRefresh);

    return () => {
      eventSource.removeEventListener("notifications", handleNotifications);
      eventSource.close();
      window.removeEventListener("crm:refresh-reminders", onRefresh);
    };
  }, [fetchAll]);

  // Only unread follow-up reminders remain in the list
  const visibleFollowUps = followUps.filter(
    (f) => !readFollowUpKeys.includes(getFollowUpKey(f))
  );

  const totalUnread = visibleFollowUps.length + notifications.length;

  const markFollowUpRead = (keys) => {
    setReadFollowUpKeys((prev) => {
      const next = Array.from(new Set([...prev, ...keys]));
      try {
        localStorage.setItem(FOLLOWUP_READ_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const markNotificationRead = async (ids) => {
    setNotifications((prev) => prev.filter((n) => !ids.includes(n.id)));
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationIds: ids }),
    });
  };

  const markAllRead = async () => {
    if (visibleFollowUps.length > 0) {
      markFollowUpRead(visibleFollowUps.map(getFollowUpKey));
    }
    if (notifications.length > 0) {
      setNotifications([]);
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAll: true }),
      });
    }
  };

  const activeFollowUpToast = visibleFollowUps.find((r) => r.isWithinOneHour);
  const activeNotifToast = !activeFollowUpToast ? notifications[0] : null;

  const formatDateTime = (dt) => {
    const d = new Date(dt);
    return d.toLocaleString("en-US", {
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getNotifIcon = (type) => {
    if (type === "new_lead" || type === "assignment") return UserPlus;
    if (type === "status_change") return RefreshCw;
    return MessageSquare;
  };

  return (
    <>
      {/* Bell Trigger */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="relative inline-flex items-center justify-center rounded-sm border border-dust-grey bg-light-surface-bright p-2 text-yale-blue hover:bg-linen transition-colors cursor-pointer"
          title="Notifications & Follow-up Reminders"
        >
          <Bell className="h-4 w-4" />
          {totalUnread > 0 && (
            <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#BA1A1A] px-1 font-mono text-[10px] font-bold text-white">
              {totalUnread}
            </span>
          )}
        </button>

        {open && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setOpen(false)}
            />
            <div className="absolute right-0 z-50 mt-2 w-88 rounded-md border border-dust-grey bg-light-surface-bright p-3.5 shadow-xl">
              <div className="flex items-center justify-between border-b border-light-outline-variant pb-2 mb-2.5">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-yale-blue">
                  Notifications ({totalUnread})
                </span>
                {totalUnread > 0 && (
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1 font-label text-[11px] font-semibold text-yale-blue hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              {pushState === "default" && (
                <button
                  type="button"
                  disabled={enablingPush}
                  onClick={handleEnablePush}
                  className="mb-2.5 flex w-full items-center justify-center gap-1.5 rounded-sm border border-dust-grey bg-powder-petal/45 px-3 py-2 font-label text-xs font-semibold text-on-accent hover:bg-powder-petal cursor-pointer"
                >
                  <BellRing className="h-3.5 w-3.5 text-yale-blue" />
                  {enablingPush
                    ? "Enabling Alerts..."
                    : "Enable Mobile Push, Sound & Vibration"}
                </button>
              )}

              {pushState === "granted" && (
                <div className="mb-2.5 flex items-center justify-between rounded-sm border border-success/30 bg-[#E6F4EC] px-3 py-1.5 text-[11px] font-medium text-success">
                  <span>Mobile Push Alerts Active</span>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDeviceAlert(
                        "XelSocialLead Test Alert",
                        "Sound, vibration & lock-screen push are working!",
                        "/dashboard",
                        `test-${Date.now()}`
                      )
                    }
                    className="font-bold underline hover:opacity-80 cursor-pointer"
                  >
                    Test Alert
                  </button>
                </div>
              )}

              {totalUnread === 0 ? (
                <p className="py-6 text-center font-body text-xs text-light-on-surface-variant">
                  You&apos;re all caught up! No unread notifications.
                </p>
              ) : (
                <div className="max-h-80 space-y-2 overflow-y-auto">
                  {/* Follow-up Reminders */}
                  {visibleFollowUps.map((r) => {
                    const key = getFollowUpKey(r);
                    return (
                      <div
                        key={key}
                        className={`rounded-sm border p-2.5 transition-colors ${
                          r.isWithinOneHour
                            ? "border-powder-petal bg-[#FDF4EE]"
                            : "border-[#F4B4AC] bg-[#FFF4F2]"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/leads/${r.id}`}
                            onClick={() => {
                              markFollowUpRead([key]);
                              setOpen(false);
                            }}
                            className="min-w-0 flex-1"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className="font-title text-xs font-bold text-on-accent truncate">
                                {r.name}
                              </span>
                              <span
                                className={`shrink-0 rounded-xs px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                                  r.isWithinOneHour
                                    ? "bg-powder-petal text-on-accent"
                                    : "bg-[#FFDAD6] text-[#93000A]"
                                }`}
                              >
                                {r.isWithinOneHour ? "In < 1 hr" : "Overdue"}
                              </span>
                            </div>
                            <p className="mt-0.5 font-body text-[11px] text-light-on-surface-variant">
                              Follow-up: {formatDateTime(r.nextFollowUp)}
                              {r.company ? ` · ${r.company}` : ""}
                            </p>
                          </Link>

                          <button
                            type="button"
                            onClick={() => markFollowUpRead([key])}
                            className="shrink-0 rounded-sm border border-dust-grey bg-light-surface-bright p-1 text-yale-blue hover:bg-[#E6F4EC] hover:text-success cursor-pointer"
                            title="Mark as read"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Real-time Activity & Lead Notifications */}
                  {notifications.map((n) => {
                    const Icon = getNotifIcon(n.type);
                    return (
                      <div
                        key={n.id}
                        className="rounded-sm border border-fresh-sky bg-[#EEF5FA] p-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={n.leadId ? `/leads/${n.leadId}` : "/leads"}
                            onClick={() => {
                              markNotificationRead([n.id]);
                              setOpen(false);
                            }}
                            className="flex min-w-0 flex-1 gap-2.5"
                          >
                            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-yale-blue text-white">
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="font-title text-xs font-bold text-on-accent truncate">
                                {n.title}
                              </p>
                              <p className="mt-0.5 font-body text-[11px] text-light-on-surface-variant line-clamp-2">
                                {n.message}
                              </p>
                              <p className="mt-0.5 font-mono text-[10px] text-yale-blue">
                                {formatDateTime(n.createdAt)}
                              </p>
                            </div>
                          </Link>

                          <button
                            type="button"
                            onClick={() => markNotificationRead([n.id])}
                            className="shrink-0 rounded-sm border border-dust-grey bg-light-surface-bright p-1 text-yale-blue hover:bg-[#E6F4EC] hover:text-success cursor-pointer"
                            title="Mark as read"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* 1-Hour Follow-up Toast */}
      {activeFollowUpToast && (
        <div className="fixed bottom-20 right-4 z-40 md:bottom-5 md:right-6 w-80 rounded-md border border-powder-petal bg-light-surface-bright p-4 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-powder-petal text-on-accent">
              <Clock className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-warning">
                  1-Hour Follow-up Reminder
                </span>
                <button
                  type="button"
                  onClick={() =>
                    markFollowUpRead([getFollowUpKey(activeFollowUpToast)])
                  }
                  className="text-light-on-surface-variant hover:text-on-accent cursor-pointer"
                  title="Mark as read"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 font-title text-sm font-semibold text-on-accent truncate">
                {activeFollowUpToast.name}
              </p>
              <p className="font-mono text-xs text-light-on-surface-variant">
                Scheduled at {formatDateTime(activeFollowUpToast.nextFollowUp)}
              </p>
              <Link
                href={`/leads/${activeFollowUpToast.id}`}
                onClick={() =>
                  markFollowUpRead([getFollowUpKey(activeFollowUpToast)])
                }
                className="mt-2 inline-flex items-center gap-1 font-label text-xs font-semibold text-yale-blue hover:underline"
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Open Lead →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Real-time New Lead / Note / Assignment Toast */}
      {activeNotifToast && (
        <div className="fixed bottom-20 right-4 z-40 md:bottom-5 md:right-6 w-80 rounded-md border border-dust-grey bg-light-surface-bright p-4 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm bg-yale-blue text-white">
              <Bell className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between">
                <span className="font-title text-xs font-bold text-yale-blue">
                  {activeNotifToast.title}
                </span>
                <button
                  type="button"
                  onClick={() => markNotificationRead([activeNotifToast.id])}
                  className="text-light-on-surface-variant hover:text-on-accent cursor-pointer"
                  title="Mark as read"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1 font-body text-xs text-on-accent line-clamp-2">
                {activeNotifToast.message}
              </p>
              <Link
                href={
                  activeNotifToast.leadId
                    ? `/leads/${activeNotifToast.leadId}`
                    : "/leads"
                }
                onClick={() => markNotificationRead([activeNotifToast.id])}
                className="mt-2 inline-flex items-center gap-1 font-label text-xs font-semibold text-yale-blue hover:underline"
              >
                View Lead →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
