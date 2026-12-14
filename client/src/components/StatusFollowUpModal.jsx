"use client";

import { useEffect, useState } from "react";
import {
  X,
  CalendarClock,
  MessageSquarePlus,
  ArrowRight,
  Check,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import LuxurySelect from "@/components/LuxurySelect";

function toLocalParts(val) {
  if (!val) return { date: "", time: "" };
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return { date: "", time: "" };
  const pad = (n) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

export default function StatusFollowUpModal({
  open,
  onClose,
  lead,
  targetStatus,
  onSaved,
}) {
  const { settings } = useCrm();
  const [status, setStatus] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpTime, setFollowUpTime] = useState("");
  const [channel, setChannel] = useState("note");
  const [remark, setRemark] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open && lead) {
      setStatus(targetStatus || lead.status || "new");
      const parts = toLocalParts(lead.nextFollowUp);
      setFollowUpDate(parts.date);
      setFollowUpTime(parts.time);
      setChannel("note");
      setRemark("");
      setError("");
    }
  }, [open, lead, targetStatus]);

  if (!open || !lead) return null;

  const statuses = settings?.statuses || [];
  const fromObj = statuses.find((s) => s.id === lead.status);
  const toObj = statuses.find((s) => s.id === status);

  const submitPatch = async ({ includeFollowUpAndRemark = true } = {}) => {
    setSaving(true);
    setError("");
    try {
      const payload = { status };
      if (includeFollowUpAndRemark) {
        if (followUpDate) {
          const timeVal = followUpTime || "10:00";
          payload.nextFollowUp = new Date(
            `${followUpDate}T${timeVal}`
          ).toISOString();
        } else {
          payload.nextFollowUp = null;
        }
        if (remark.trim()) {
          payload.remark = remark.trim();
          payload.channel = channel;
        }
      }

      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update lead");
        setSaving(false);
        return;
      }
      window.dispatchEvent(new Event("crm:refresh-reminders"));
      onSaved?.(data.lead);
      onClose();
    } catch {
      setError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitPatch({ includeFollowUpAndRemark: true });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-dark-background/60 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-t-md sm:rounded-md border border-dust-grey bg-light-surface-bright shadow-2xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-dust-grey sm:hidden" />
        {/* Header */}
        <div className="flex items-center justify-between border-b border-dark-outline-variant bg-on-accent text-white px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2 className="font-headline text-base font-bold text-white truncate">
              Update Status &amp; Follow-up
            </h2>
            <p className="font-body text-xs text-fresh-sky truncate">
              {lead.name}
              {lead.company ? ` · ${lead.company}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-sm p-1.5 text-fresh-sky hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 sm:space-y-5 bg-parchment/40">
          {error && (
            <div className="rounded-sm border border-light-error/40 bg-light-error-container px-3.5 py-2.5 text-xs font-medium text-light-error">
              {error}
            </div>
          )}

          {/* Status Transition */}
          <div className="rounded-sm border border-dust-grey bg-linen/70 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border"
                style={{
                  borderColor: `${fromObj?.color || "#619DC6"}40`,
                  backgroundColor: `${fromObj?.color || "#619DC6"}15`,
                  color: fromObj?.color || "#1E4D6B",
                }}
              >
                {fromObj?.label || lead.status}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-vibrant-blue" />
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 border"
                style={{
                  borderColor: `${toObj?.color || "#1E4D6B"}40`,
                  backgroundColor: `${toObj?.color || "#1E4D6B"}18`,
                  color: toObj?.color || "#1E4D6B",
                }}
              >
                {toObj?.label || status}
              </span>
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-yale-blue mb-1">
                Status
              </label>
              <LuxurySelect
                value={status}
                onChange={setStatus}
                options={statuses.map((s) => ({
                  value: s.id,
                  label: s.label,
                  color: s.color,
                }))}
              />
            </div>
          </div>

          {/* Follow-up Timing */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-accent">
                <CalendarClock className="h-3.5 w-3.5 text-yale-blue" />
                Next Follow-up Date &amp; Time
              </label>
              {(followUpDate || followUpTime) && (
                <button
                  type="button"
                  onClick={() => {
                    setFollowUpDate("");
                    setFollowUpTime("");
                  }}
                  className="text-[11px] font-semibold text-[#BA1A1A] hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="block font-label text-[11px] font-medium text-light-on-surface-variant mb-1">
                  Date
                </span>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => {
                    setFollowUpDate(e.target.value);
                    if (e.target.value && !followUpTime) {
                      setFollowUpTime("10:00");
                    }
                  }}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-xs sm:text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
              </div>
              <div>
                <span className="block font-label text-[11px] font-medium text-light-on-surface-variant mb-1">
                  Time
                </span>
                <input
                  type="time"
                  value={followUpTime}
                  onChange={(e) => setFollowUpTime(e.target.value)}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-xs sm:text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
              </div>
            </div>
          </div>

          {/* Remark / Note */}
          <div className="space-y-2">
            <label className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-on-accent">
              <MessageSquarePlus className="h-3.5 w-3.5 text-yale-blue" />
              Remark / Log Channel
            </label>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: "note", label: "Note" },
                { id: "call", label: "Call" },
                { id: "email", label: "Email" },
                { id: "chat", label: "Chat / WhatsApp" },
                { id: "meeting", label: "Meeting" },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={`rounded-sm px-2.5 py-1 font-label text-xs font-semibold transition-colors cursor-pointer ${
                    channel === ch.id
                      ? "bg-yale-blue text-white shadow-xs"
                      : "border border-dust-grey bg-light-surface-bright text-on-accent hover:bg-linen"
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              placeholder="Write what was discussed, next steps, or follow-up remark..."
              className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3.5 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 border-t border-light-outline-variant pt-4 pb-2 sm:pb-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto rounded-sm border border-dust-grey bg-light-surface-bright px-3.5 py-2.5 sm:py-2 font-label text-xs font-semibold text-on-accent hover:bg-linen cursor-pointer"
            >
              Cancel
            </button>
            {status !== lead.status && (
              <button
                type="button"
                disabled={saving}
                onClick={() => submitPatch({ includeFollowUpAndRemark: false })}
                className="w-full sm:w-auto rounded-sm border border-powder-petal bg-powder-petal/45 px-3.5 py-2.5 sm:py-2 font-label text-xs font-semibold text-on-accent hover:bg-powder-petal disabled:opacity-50 cursor-pointer"
              >
                Just Update Status
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-sm bg-yale-blue px-4 py-2.5 sm:py-2 font-label text-xs font-semibold text-white shadow-xs hover:bg-on-accent disabled:opacity-50 cursor-pointer transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
