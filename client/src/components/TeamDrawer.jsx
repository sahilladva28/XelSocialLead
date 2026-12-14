"use client";

import { useEffect, useState } from "react";
import {
  X,
  Mail,
  Phone,
  Briefcase,
  Shield,
  Lock,
  Eye,
  Pencil,
  Save,
  Calendar,
  Copy,
  Check,
} from "lucide-react";
import LuxurySelect from "@/components/LuxurySelect";

export default function TeamDrawer({
  open,
  member,
  initialMode = "view",
  isSelf = false,
  canEdit = false,
  onClose,
  onSaved,
}) {
  const [mounted, setMounted] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);
  const [mode, setMode] = useState(initialMode);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "Sales",
    role: "agent",
    isActive: true,
    password: "",
  });

  useEffect(() => {
    if (open) {
      setMounted(true);
      setMode(initialMode);
      setResettingPassword(false);
      setNewPassword("");
      setError("");
      if (member) {
        setForm({
          name: member.name || "",
          email: member.email || "",
          phone: member.phone || "",
          department: member.department || "Sales",
          role: member.role || "agent",
          isActive: member.isActive ?? true,
        });
      }
      const id = requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimateIn(true));
      });
      return () => cancelAnimationFrame(id);
    } else {
      setAnimateIn(false);
      const timer = setTimeout(() => setMounted(false), 300);
      return () => clearTimeout(timer);
    }
  }, [open, initialMode, member]);

  if (!mounted || !member) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        department: form.department,
      };
      if (!isSelf) {
        payload.role = form.role;
        payload.isActive = form.isActive;
      }

      const res = await fetch(`/api/users/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update member");
        setSaving(false);
        return;
      }
      onSaved?.(data.user);
      setMode("view");
    } catch {
      setError("Network error while saving");
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) return;
    setSavingPassword(true);
    try {
      const res = await fetch(`/api/users/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setResettingPassword(false);
        setNewPassword("");
        onSaved?.(data.user);
      }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-dark-background/60 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${
          animateIn ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Right Side Panel */}
      <aside
        className={`relative z-10 flex h-full w-full max-w-2xl flex-col bg-light-surface-bright shadow-2xl border-l border-dust-grey transition-transform duration-300 ease-out ${
          animateIn ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-dark-outline-variant px-6 py-4 bg-on-accent text-white">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white border border-white/25"
              style={{ backgroundColor: member.avatarColor || "#1E4D6B" }}
            >
              {member.name?.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-headline text-lg font-bold text-white">
                {member.name}
              </h2>
              <p className="font-body text-xs capitalize text-fresh-sky">
                {member.role} · {member.department || "Sales"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {canEdit && (
              <button
                type="button"
                onClick={() => setMode(mode === "view" ? "edit" : "view")}
                className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-white/10 px-3 py-1.5 font-label text-xs font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                {mode === "view" ? (
                  <>
                    <Pencil className="h-3.5 w-3.5 text-powder-petal" />
                    Edit
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5 text-fresh-sky" />
                    View
                  </>
                )}
              </button>
            )}
            <button
              onClick={onClose}
              className="rounded-sm p-2 text-fresh-sky hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              aria-label="Close panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto bg-parchment/50 p-6">
          {mode === "edit" ? (
            <form onSubmit={handleSave} className="space-y-4">
              {error && (
                <div className="rounded-sm border border-light-error/40 bg-light-error-container px-4 py-2.5 text-sm font-medium text-light-error">
                  {error}
                </div>
              )}

              <div>
                <label className="block font-label text-xs font-semibold text-on-accent mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
              </div>

              <div>
                <label className="block font-label text-xs font-semibold text-on-accent mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block font-label text-xs font-semibold text-on-accent mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    placeholder="+1 555-0100"
                    className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                  />
                </div>
                <div>
                  <label className="block font-label text-xs font-semibold text-on-accent mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="w-full rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-sm text-on-accent focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/15"
                  />
                </div>
              </div>

              {!isSelf && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-accent mb-1">
                      Role
                    </label>
                    <LuxurySelect
                      value={form.role}
                      onChange={(val) => setForm({ ...form, role: val })}
                      options={[
                        { value: "admin", label: "Admin" },
                        { value: "manager", label: "Manager" },
                        { value: "agent", label: "Agent" },
                        { value: "viewer", label: "Viewer" },
                      ]}
                    />
                  </div>
                  <div>
                    <label className="block font-label text-xs font-semibold text-on-accent mb-1">
                      Account Status
                    </label>
                    <LuxurySelect
                      value={form.isActive ? "active" : "inactive"}
                      onChange={(val) =>
                        setForm({ ...form, isActive: val === "active" })
                      }
                      options={[
                        { value: "active", label: "Active", color: "#0F5132" },
                        { value: "inactive", label: "Inactive", color: "#619DC6" },
                      ]}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-light-outline-variant">
                <button
                  type="button"
                  onClick={() => setMode("view")}
                  className="rounded-sm border border-dust-grey bg-light-surface-bright px-4 py-2 font-label text-sm font-medium text-on-accent hover:bg-linen cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue px-5 py-2 font-label text-sm font-semibold text-white hover:bg-on-accent disabled:opacity-60 cursor-pointer transition-colors"
                >
                  <Save className="h-4 w-4" />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 space-y-4 text-sm">
                <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-yale-blue">
                    Account Status
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold ${
                      member.isActive
                        ? "bg-[#E6F4EC] text-success"
                        : "bg-linen text-light-on-surface-variant"
                    }`}
                  >
                    {member.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-vibrant-blue shrink-0" />
                    <div>
                      <p className="font-label text-[11px] text-light-on-surface-variant">Email</p>
                      <p className="font-semibold text-on-accent">
                        {member.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Lock className="h-4 w-4 text-vibrant-blue shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-label text-[11px] text-light-on-surface-variant">Password</p>
                          <p className="font-mono text-sm font-semibold text-on-accent">
                            {member.visiblePassword || "Not available (reset below)"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {member.visiblePassword && (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(
                                  member.visiblePassword
                                );
                                setCopied(true);
                                setTimeout(() => setCopied(false), 1500);
                              }}
                              className="rounded-sm border border-dust-grey bg-parchment p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                              title="Copy password"
                            >
                              {copied ? (
                                <Check className="h-3.5 w-3.5 text-success" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                          {canEdit && !resettingPassword && (
                            <button
                              type="button"
                              onClick={() => setResettingPassword(true)}
                              className="ml-1 font-label text-xs font-semibold text-yale-blue hover:underline cursor-pointer"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>

                      {resettingPassword && (
                        <form
                          onSubmit={handleResetPassword}
                          className="mt-2.5 flex items-center gap-2"
                        >
                          <input
                            type="text"
                            required
                            minLength={6}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password (min 6 chars)"
                            className="flex-1 rounded-sm border border-dust-grey bg-parchment px-2.5 py-1.5 text-xs text-on-accent focus:border-yale-blue focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={savingPassword || newPassword.length < 6}
                            className="rounded-sm bg-yale-blue px-3 py-1.5 font-label text-xs font-semibold text-white hover:bg-on-accent disabled:opacity-50 cursor-pointer"
                          >
                            {savingPassword ? "..." : "Save"}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResettingPassword(false);
                              setNewPassword("");
                            }}
                            className="rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-1.5 font-label text-xs font-medium text-on-accent hover:bg-linen cursor-pointer"
                          >
                            Cancel
                          </button>
                        </form>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-vibrant-blue shrink-0" />
                    <div>
                      <p className="font-label text-[11px] text-light-on-surface-variant">Phone</p>
                      <p className="font-semibold text-on-accent">
                        {member.phone || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Briefcase className="h-4 w-4 text-vibrant-blue shrink-0" />
                    <div>
                      <p className="font-label text-[11px] text-light-on-surface-variant">Department</p>
                      <p className="font-semibold text-on-accent">
                        {member.department || "Sales"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Shield className="h-4 w-4 text-vibrant-blue shrink-0" />
                    <div>
                      <p className="font-label text-[11px] text-light-on-surface-variant">Role</p>
                      <p className="font-semibold capitalize text-on-accent">
                        {member.role}
                      </p>
                    </div>
                  </div>

                  {member.createdAt && (
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-vibrant-blue shrink-0" />
                      <div>
                        <p className="font-label text-[11px] text-light-on-surface-variant">Joined</p>
                        <p className="font-semibold text-on-accent">
                          {new Date(member.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
