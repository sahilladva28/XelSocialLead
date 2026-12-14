"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Building2,
  GitBranch,
  Share2,
  SlidersHorizontal,
  Plug,
  ArrowRight,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import LuxurySelect from "@/components/LuxurySelect";
import { SettingsSkeleton } from "@/components/Skeleton";

const INDUSTRIES = [
  "IT & Software",
  "Real Estate",
  "Digital Agency",
  "Education / EdTech",
  "Healthcare",
  "E-Commerce",
  "Finance & Insurance",
  "Consulting",
  "Manufacturing",
  "General Business",
  "Other",
];

export default function SettingsPage() {
  const { settings, refreshAll } = useCrm();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [newSource, setNewSource] = useState("");
  const [optionInputs, setOptionInputs] = useState({});

  useEffect(() => {
    if (settings) {
      setForm({
        businessName: settings.businessName || "",
        industry: settings.industry || "General Business",
        autoAssignRoundRobin: Boolean(settings.autoAssignRoundRobin),
        statuses: settings.statuses || [],
        sources: settings.sources || [],
        customFields: settings.customFields || [],
      });
    }
  }, [settings]);

  if (!form) return <SettingsSkeleton />;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        await refreshAll();
        setSavedMsg("Settings saved successfully!");
        setTimeout(() => setSavedMsg(""), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const addStatus = () => {
    const id = `stage_${Date.now()}`;
    setForm({
      ...form,
      statuses: [
        ...form.statuses,
        {
          id,
          label: "New Stage",
          color: "#6366f1",
          order: form.statuses.length,
          category: "open",
        },
      ],
    });
  };

  const moveStatus = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= form.statuses.length) return;
    const next = [...form.statuses];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setForm({ ...form, statuses: next });
  };

  const addSource = () => {
    const val = newSource.trim();
    if (!val || form.sources.includes(val)) return;
    setForm({
      ...form,
      sources: [...form.sources, val],
    });
    setNewSource("");
  };

  const addCustomField = () => {
    const key = `field_${Date.now()}`;
    setForm({
      ...form,
      customFields: [
        ...form.customFields,
        {
          key,
          label: "New Field",
          type: "text",
          options: [],
          required: false,
        },
      ],
    });
  };

  const addFieldOption = (idx) => {
    const val = (optionInputs[idx] || "").trim();
    if (!val) return;
    const next = [...form.customFields];
    const existing = next[idx].options || [];
    if (!existing.includes(val)) {
      next[idx] = { ...next[idx], options: [...existing, val] };
      setForm({ ...form, customFields: next });
    }
    setOptionInputs((prev) => ({ ...prev, [idx]: "" }));
  };

  return (
    <div className="w-full space-y-6">
      <form onSubmit={handleSave} className="w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue">
            XelSocialLead Settings
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Customize your agency profile, pipeline stages, lead sources, and dynamic fields.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-sm bg-yale-blue px-5 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer self-start"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>

      {savedMsg && (
        <div className="flex items-center gap-2 rounded-sm border border-success/30 bg-[#E6F4EC] px-4 py-3 text-sm font-medium text-success">
          <CheckCircle2 className="h-4 w-4" />
          {savedMsg}
        </div>
      )}

      {/* Top Row: Business Profile & Lead Sources */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Business Profile */}
        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-light-outline-variant pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-linen border border-dust-grey text-yale-blue">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-headline text-base font-bold text-on-accent">
                Business Profile
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                Workspace identity &amp; automatic lead routing
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block font-label text-xs font-semibold text-on-accent mb-1.5">
                Business Name
              </label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                placeholder="Your Company Name"
                className="w-full rounded-sm border border-dust-grey bg-parchment px-3.5 py-2 text-sm text-on-accent focus:border-yale-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-label text-xs font-semibold text-on-accent mb-1.5">
                Industry
              </label>
              <LuxurySelect
                value={
                  INDUSTRIES.includes(form.industry) ? form.industry : "Other"
                }
                onChange={(val) => setForm({ ...form, industry: val })}
                options={INDUSTRIES}
              />
            </div>
          </div>

          {/* Toggle Switch for Round-Robin */}
          <div className="flex items-center justify-between rounded-sm border border-dust-grey bg-parchment px-4 py-3">
            <div className="pr-4">
              <p className="font-label text-sm font-semibold text-on-accent">
                Auto-Assign Round-Robin
              </p>
              <p className="text-xs text-light-on-surface-variant">
                Automatically distribute new &amp; public leads evenly across active team members
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={form.autoAssignRoundRobin}
              onClick={() =>
                setForm({
                  ...form,
                  autoAssignRoundRobin: !form.autoAssignRoundRobin,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                form.autoAssignRoundRobin ? "bg-yale-blue" : "bg-dust-grey"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                  form.autoAssignRoundRobin ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Lead Sources */}
        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-5">
          <div className="flex items-center gap-2.5 border-b border-light-outline-variant pb-3.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-powder-petal/45 border border-dust-grey text-yale-blue">
              <Share2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-headline text-base font-bold text-on-accent">
                Lead Sources
              </h2>
              <p className="text-xs text-light-on-surface-variant">
                Channels available when creating or capturing leads
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2">
            {form.sources.map((src, idx) => (
              <span
                key={idx}
                className="inline-flex items-center justify-between gap-2 rounded-sm border border-dust-grey bg-parchment px-3 py-2 sm:py-1.5 font-label text-xs font-semibold text-on-accent"
              >
                <span className="truncate">{src}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      sources: form.sources.filter((_, i) => i !== idx),
                    })
                  }
                  className="rounded-full p-0.5 text-light-on-surface-variant hover:bg-[#FFDAD6] hover:text-[#93000A] transition-colors cursor-pointer"
                  title="Remove source"
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Add new source (e.g. LinkedIn, Instagram)"
              value={newSource}
              onChange={(e) => setNewSource(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addSource();
                }
              }}
              className="flex-1 rounded-sm border border-dust-grey bg-parchment px-3.5 py-2 text-sm text-on-accent focus:border-yale-blue focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={addSource}
              className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-linen px-4 py-2 font-label text-sm font-semibold text-yale-blue hover:bg-powder-petal cursor-pointer transition-colors"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Row: Pipeline Statuses & Custom Lead Fields */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Pipeline Statuses */}
        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-almond-silk/55 border border-dust-grey text-yale-blue">
                <GitBranch className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-headline text-base font-bold text-on-accent">
                  Pipeline Statuses
                </h2>
                <p className="text-xs text-light-on-surface-variant">
                  Define and reorder the stages every lead moves through
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addStatus}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border border-dust-grey bg-linen px-3 py-2 font-label text-xs font-semibold text-yale-blue hover:bg-powder-petal cursor-pointer transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Status
            </button>
          </div>

          <div className="space-y-2.5">
            {form.statuses.map((st, idx) => (
              <div
                key={st.id}
                className="flex flex-wrap items-center gap-2.5 rounded-sm border border-dust-grey bg-parchment p-2.5"
              >
                <input
                  type="color"
                  value={st.color}
                  onChange={(e) => {
                    const next = [...form.statuses];
                    next[idx] = { ...st, color: e.target.value };
                    setForm({ ...form, statuses: next });
                  }}
                  className="h-8 w-8 shrink-0 cursor-pointer rounded-sm border border-dust-grey bg-light-surface-bright p-0.5"
                  title="Stage color"
                />

                <input
                  type="text"
                  value={st.label}
                  onChange={(e) => {
                    const next = [...form.statuses];
                    next[idx] = { ...st, label: e.target.value };
                    setForm({ ...form, statuses: next });
                  }}
                  className="flex-1 min-w-[130px] rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-1.5 text-sm font-medium text-on-accent focus:border-yale-blue focus:outline-none"
                />

                <LuxurySelect
                  size="sm"
                  className="w-40"
                  value={st.category}
                  onChange={(val) => {
                    const next = [...form.statuses];
                    next[idx] = { ...st, category: val };
                    setForm({ ...form, statuses: next });
                  }}
                  options={[
                    { value: "open", label: "Open Stage", color: "#1E4D6B" },
                    { value: "won", label: "Won (Converted)", color: "#0F5132" },
                    { value: "lost", label: "Lost (Closed)", color: "#BA1A1A" },
                  ]}
                />

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveStatus(idx, -1)}
                    className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen disabled:opacity-35 cursor-pointer"
                    title="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === form.statuses.length - 1}
                    onClick={() => moveStatus(idx, 1)}
                    className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen disabled:opacity-35 cursor-pointer"
                    title="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {form.statuses.length > 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          statuses: form.statuses.filter((_, i) => i !== idx),
                        })
                      }
                      className="rounded-sm bg-[#FFDAD6] p-1.5 text-[#93000A] hover:bg-[#BA1A1A] hover:text-white transition-colors cursor-pointer"
                      title="Delete stage"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Lead Fields */}
        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-[#E6F4EC] border border-success/30 text-success">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-headline text-base font-bold text-on-accent">
                  Custom Lead Fields
                </h2>
                <p className="text-xs text-light-on-surface-variant">
                  Capture custom fields on leads &amp; public forms
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={addCustomField}
              className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-linen px-3.5 py-2 font-label text-xs font-semibold text-yale-blue hover:bg-powder-petal cursor-pointer transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Field
            </button>
          </div>

          {form.customFields.length === 0 ? (
            <div className="rounded-sm border border-dashed border-dust-grey bg-parchment py-10 text-center text-xs text-light-on-surface-variant">
              No custom fields yet. Click &ldquo;Add Field&rdquo; to create one.
            </div>
          ) : (
            <div className="space-y-3">
              {form.customFields.map((cf, idx) => (
                <div
                  key={cf.key}
                  className="rounded-sm border border-dust-grey bg-parchment p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="text"
                      placeholder="Field Label"
                      value={cf.label}
                      onChange={(e) => {
                        const next = [...form.customFields];
                        next[idx] = { ...cf, label: e.target.value };
                        setForm({ ...form, customFields: next });
                      }}
                      className="flex-1 min-w-[150px] rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-1.5 text-sm font-medium text-on-accent focus:border-yale-blue focus:outline-none"
                    />

                    <LuxurySelect
                      size="sm"
                      className="w-32"
                      value={cf.type}
                      onChange={(val) => {
                        const next = [...form.customFields];
                        next[idx] = { ...cf, type: val };
                        setForm({ ...form, customFields: next });
                      }}
                      options={[
                        { value: "text", label: "Text" },
                        { value: "number", label: "Number" },
                        { value: "select", label: "Dropdown" },
                        { value: "date", label: "Date" },
                      ]}
                    />

                    <label className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-1.5 font-label text-xs font-medium text-on-accent cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(cf.required)}
                        onChange={(e) => {
                          const next = [...form.customFields];
                          next[idx] = { ...cf, required: e.target.checked };
                          setForm({ ...form, customFields: next });
                        }}
                        className="rounded border-dust-grey text-yale-blue"
                      />
                      Required
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        setForm({
                          ...form,
                          customFields: form.customFields.filter(
                            (_, i) => i !== idx
                          ),
                        })
                      }
                      className="rounded-sm bg-[#FFDAD6] p-1.5 text-[#93000A] hover:bg-[#BA1A1A] hover:text-white transition-colors cursor-pointer"
                      title="Delete field"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {cf.type === "select" && (
                    <div className="space-y-2 border-t border-light-outline-variant pt-2.5">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-yale-blue">
                        Dropdown Options
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {(cf.options || []).map((opt, optIdx) => (
                          <span
                            key={optIdx}
                            className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-1 text-xs font-medium text-on-accent"
                          >
                            {opt}
                            <button
                              type="button"
                              onClick={() => {
                                const next = [...form.customFields];
                                next[idx] = {
                                  ...cf,
                                  options: (cf.options || []).filter(
                                    (_, i) => i !== optIdx
                                  ),
                                };
                                setForm({ ...form, customFields: next });
                              }}
                              className="text-light-on-surface-variant hover:text-[#BA1A1A] cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add option..."
                          value={optionInputs[idx] || ""}
                          onChange={(e) =>
                            setOptionInputs((prev) => ({
                              ...prev,
                              [idx]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addFieldOption(idx);
                            }
                          }}
                          className="flex-1 rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-1.5 text-xs text-on-accent focus:border-yale-blue focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => addFieldOption(idx)}
                          className="rounded-sm border border-dust-grey bg-linen px-3 py-1.5 font-label text-xs font-semibold text-yale-blue hover:bg-powder-petal cursor-pointer"
                        >
                          Add Option
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      </form>

      <div className="flex flex-col gap-3 rounded-md border border-dust-grey bg-light-surface-bright p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-linen border border-dust-grey text-yale-blue">
            <Plug className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-headline text-base font-bold text-on-accent">
              Platform Lead Capture Integrations
            </h2>
            <p className="text-xs text-light-on-surface-variant">
              Connect Meta Lead Ads, Google Ads, LinkedIn, WhatsApp, Website forms, Zapier, and API keys in the Integration Hub.
            </p>
          </div>
        </div>
        <Link
          href="/integrations"
          className="inline-flex items-center gap-1.5 self-start rounded-sm bg-yale-blue px-4 py-2.5 font-label text-xs font-semibold text-white hover:bg-on-accent sm:self-auto transition-colors"
        >
          Open Integration Hub
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
