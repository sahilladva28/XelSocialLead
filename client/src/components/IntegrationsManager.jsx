"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plug,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Send,
  KeyRound,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Search,
  ExternalLink,
  Terminal,
  Info,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import { useConfirm } from "@/context/ConfirmContext";
import LuxurySelect from "@/components/LuxurySelect";
import PlatformIcon from "@/components/PlatformIcon";
import { PLATFORM_DEFINITIONS } from "@/lib/integrationPlatforms";
import { IntegrationsSkeleton } from "@/components/Skeleton";

export default function IntegrationsManager() {
  const { settings, users } = useCrm();
  const confirmAction = useConfirm();

  const [integrations, setIntegrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState("meta");
  const [guideOpen, setGuideOpen] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState("all"); // all | connected | available
  const [copiedId, setCopiedId] = useState("");
  const [savingPlatform, setSavingPlatform] = useState("");
  const [testingPlatform, setTestingPlatform] = useState("");
  const [feedback, setFeedback] = useState({}); // { [platformId]: { type: 'success'|'error', text: string } }

  // Local draft state per platform
  const [drafts, setDrafts] = useState({});

  // Custom REST API keys state
  const [creatingCustom, setCreatingCustom] = useState(false);
  const [revealedKeys, setRevealedKeys] = useState({});
  const [newCustom, setNewCustom] = useState({
    name: "",
    source: "Website",
    defaultStatus: "new",
    assignedTo: "",
  });

  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const fetchIntegrations = useCallback(async () => {
    try {
      const res = await fetch("/api/integrations");
      if (res.ok) {
        const data = await res.json();
        setIntegrations(data.integrations || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchIntegrations();
  }, [fetchIntegrations]);

  // Initialize drafts only for platforms not yet populated in local state
  useEffect(() => {
    setDrafts((prev) => {
      const nextDrafts = { ...prev };
      for (const plat of PLATFORM_DEFINITIONS) {
        if (nextDrafts[plat.id]) continue;
        const existing = integrations.find((i) => i.platform === plat.id);
        nextDrafts[plat.id] = {
          source: existing?.source || plat.defaultSource,
          defaultStatus:
            existing?.defaultStatus || settings?.statuses?.[0]?.id || "new",
          assignedTo: existing?.assignedTo?.id || "",
          config: { ...(existing?.config || {}) },
        };
      }
      return nextDrafts;
    });
  }, [integrations, settings]);

  const copyText = (text, tag) => {
    navigator.clipboard.writeText(text);
    setCopiedId(tag);
    setTimeout(() => setCopiedId(""), 1800);
  };

  const setPlatformFeedback = (platId, type, text) => {
    setFeedback((prev) => ({ ...prev, [platId]: { type, text } }));
    setTimeout(() => {
      setFeedback((prev) => {
        const copy = { ...prev };
        delete copy[platId];
        return copy;
      });
    }, 4500);
  };

  const updateDraft = (platId, patch) => {
    setDrafts((prev) => ({
      ...prev,
      [platId]: {
        ...(prev[platId] || { config: {} }),
        ...patch,
      },
    }));
  };

  const updateDraftConfig = (platId, key, value) => {
    setDrafts((prev) => ({
      ...prev,
      [platId]: {
        ...(prev[platId] || {}),
        config: {
          ...(prev[platId]?.config || {}),
          [key]: value,
        },
      },
    }));
  };

  const handleSavePlatform = async (plat) => {
    const existing = integrations.find((i) => i.platform === plat.id);
    const draft = drafts[plat.id] || {};

    // Validate required fields
    for (const f of plat.fields) {
      if (f.required && !String(draft.config?.[f.key] || "").trim()) {
        setPlatformFeedback(
          plat.id,
          "error",
          `Please fill in required field: ${f.label}`
        );
        return;
      }
    }

    setSavingPlatform(plat.id);
    try {
      const payload = {
        name: plat.name,
        platform: plat.id,
        source: draft.source || plat.defaultSource,
        defaultStatus: draft.defaultStatus || "new",
        assignedTo: draft.assignedTo || null,
        config: draft.config || {},
        isConnected: true,
        isActive: true,
      };

      const res = existing
        ? await fetch(`/api/integrations/${existing.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/integrations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

      if (res.ok) {
        const { integration } = await res.json();
        setIntegrations((prev) => {
          const exists = prev.some((item) => item.id === integration.id);
          return exists
            ? prev.map((item) => (item.id === integration.id ? integration : item))
            : [integration, ...prev];
        });
        setPlatformFeedback(
          plat.id,
          "success",
          `${plat.name} saved & connected!`
        );
      } else {
        const err = await res.json();
        setPlatformFeedback(
          plat.id,
          "error",
          err.error || "Failed to save integration"
        );
      }
    } finally {
      setSavingPlatform("");
    }
  };

  const handleToggleActive = async (plat, existing) => {
    if (!existing) return;
    const res = await fetch(`/api/integrations/${existing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !existing.isActive }),
    });
    if (res.ok) {
      const { integration } = await res.json();
      setIntegrations((prev) =>
        prev.map((item) => (item.id === integration.id ? integration : item))
      );
    }
  };

  const handleRegenerateVerifyToken = async (plat, existing) => {
    if (!existing) return;
    const res = await fetch(`/api/integrations/${existing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        regenerateVerifyToken: true,
        regenerateKey: true,
      }),
    });
    if (res.ok) {
      const { integration } = await res.json();
      setIntegrations((prev) =>
        prev.map((item) => (item.id === integration.id ? integration : item))
      );
      setPlatformFeedback(plat.id, "success", "Credentials regenerated.");
    }
  };

  const handleSendTestLead = async (plat) => {
    let existing = integrations.find((i) => i.platform === plat.id);
    if (!existing) {
      setPlatformFeedback(
        plat.id,
        "error",
        "Please click 'Save & Connect' first before sending a test lead."
      );
      return;
    }
    setTestingPlatform(plat.id);
    try {
      const res = await fetch(plat.webhookPath, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": existing.apiKey,
        },
        body: JSON.stringify({
          name: `Test Lead (${plat.name})`,
          email: `test.${plat.id}@example.com`,
          phone: "+91 98765 00000",
          company: "Sample Prospect Co.",
          notesSummary: `Automated test lead captured from ${plat.name} Integration Hub.`,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchIntegrations();
        setPlatformFeedback(
          plat.id,
          "success",
          `Test lead created (${data.leadCode})! Check your Leads page.`
        );
      } else {
        setPlatformFeedback(
          plat.id,
          "error",
          data.error || "Test webhook failed"
        );
      }
    } finally {
      setTestingPlatform("");
    }
  };

  // Custom webhook handlers
  const handleCreateCustom = async (e) => {
    e.preventDefault();
    if (!newCustom.name.trim()) return;
    setCreatingCustom(true);
    try {
      const res = await fetch("/api/integrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newCustom,
          platform: "custom",
          isConnected: true,
        }),
      });
      if (res.ok) {
        const { integration } = await res.json();
        setIntegrations((prev) => [integration, ...prev]);
        setRevealedKeys((prev) => ({ ...prev, [integration.id]: true }));
        setNewCustom({
          name: "",
          source: settings?.sources?.[0] || "Website",
          defaultStatus: settings?.statuses?.[0]?.id || "new",
          assignedTo: "",
        });
      }
    } finally {
      setCreatingCustom(false);
    }
  };

  const handleDeleteCustom = async (id) => {
    const ok = await confirmAction({
      title: "Delete API Key",
      message:
        "Are you sure you want to delete this API key? External apps using it will stop working.",
      confirmLabel: "Delete Key",
      tone: "danger",
      icon: "trash",
    });
    if (!ok) return;
    const res = await fetch(`/api/integrations/${id}`, { method: "DELETE" });
    if (res.ok) {
      setIntegrations((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const customIntegrations = integrations.filter(
    (i) => !i.platform || i.platform === "custom"
  );

  const connectedCount = PLATFORM_DEFINITIONS.filter((p) => {
    const found = integrations.find((i) => i.platform === p.id);
    return found?.isConnected && found?.isActive;
  }).length;

  const totalCapturedLeads = integrations.reduce(
    (sum, i) => sum + (i.leadsCount || 0),
    0
  );

  const filteredPlatforms = PLATFORM_DEFINITIONS.filter((plat) => {
    const existing = integrations.find((i) => i.platform === plat.id);
    const isConnected = Boolean(existing?.isConnected);
    if (filterMode === "connected" && !isConnected) return false;
    if (filterMode === "available" && isConnected) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        plat.name.toLowerCase().includes(q) ||
        plat.subtitle.toLowerCase().includes(q) ||
        plat.defaultSource.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const statusOptions = (settings?.statuses || []).map((st) => ({
    value: st.id,
    label: st.label,
  }));

  const userOptions = [
    { value: "", label: "Round-Robin / Auto" },
    ...(users || [])
      .filter((u) => u.isActive !== false)
      .map((u) => ({ value: u.id, label: u.name })),
  ];

  return (
    <div className="w-full space-y-6">
      {/* Hub Header Banner */}
      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-4 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-sm bg-powder-petal text-yale-blue border border-dust-grey">
              <Plug className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-headline text-headline-md text-yale-blue">
                Integration Hub
              </h1>
              <p className="mt-0.5 font-body text-body-sm text-light-on-surface-variant">
                Connect social, ad, email, and webhook sources to capture leads
                automatically into your CRM in 280ms.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
            <div className="rounded-sm border border-dust-grey bg-mint-cream px-3 py-2 text-center sm:text-left font-mono text-mono-sm">
              <span className="font-bold text-success">
                {connectedCount} / {PLATFORM_DEFINITIONS.length}
              </span>{" "}
              <span className="text-success">Connected</span>
            </div>
            <div className="rounded-sm border border-dust-grey bg-linen px-3 py-2 text-center sm:text-left font-mono text-mono-sm">
              <span className="font-bold text-yale-blue">
                {totalCapturedLeads}
              </span>{" "}
              <span className="text-yale-blue">Leads Captured</span>
            </div>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="mt-4 sm:mt-5 flex flex-col gap-2.5 sm:gap-3 border-t border-dust-grey pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-light-on-surface-variant" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Meta, Google Ads, WhatsApp, Zapier..."
              className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-sm text-light-on-surface focus:border-yale-blue focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-1 sm:flex sm:items-center sm:gap-1.5 rounded-sm border border-dust-grey bg-parchment p-1">
            {[
              { id: "all", label: "All" },
              { id: "connected", label: "Connected" },
              { id: "available", label: "Available" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterMode(tab.id)}
                className={`rounded-sm px-2.5 sm:px-3 py-1.5 font-label text-label-sm whitespace-nowrap transition-colors cursor-pointer ${
                  filterMode === tab.id
                    ? "bg-yale-blue text-white"
                    : "text-light-on-surface-variant hover:text-yale-blue"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Section Label */}
      <div className="flex items-center gap-2 px-1 font-label text-label-sm tracking-wider text-yale-blue uppercase">
        <Plug className="h-3.5 w-3.5 text-yale-blue" />
        Active Workspace Integrations
      </div>

      {/* Platform Cards */}
      {loading ? (
        <IntegrationsSkeleton count={5} />
      ) : (
        <div className="space-y-4">
          {filteredPlatforms.map((plat) => {
            const existing = integrations.find((i) => i.platform === plat.id);
            const isExpanded = expandedId === plat.id;
            const isConnected = Boolean(existing?.isConnected);
            const isActive = existing ? Boolean(existing.isActive) : false;
            const draft = drafts[plat.id] || {
              source: plat.defaultSource,
              defaultStatus: settings?.statuses?.[0]?.id || "new",
              assignedTo: "",
              config: {},
            };
            const webhookUrl = `${origin}${plat.webhookPath}`;
            const tokenValue =
              plat.id === "meta" || plat.id === "whatsapp"
                ? existing?.verifyToken || "Save & Connect to generate token"
                : existing?.apiKey || "Save & Connect to generate API key";
            const msg = feedback[plat.id];

            return (
              <div
                key={plat.id}
                className="overflow-hidden rounded-md border border-dust-grey bg-light-surface-bright transition-all"
              >
                {/* Card Header */}
                <div className="flex flex-col gap-3 p-4 sm:p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-dust-grey bg-parchment p-1.5">
                      <PlatformIcon platform={plat.id} className="h-7 w-7" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-md sm:text-title-lg text-yale-blue">
                          {plat.name}
                        </h2>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-label text-[11px] font-semibold border ${
                            isConnected && isActive
                              ? "bg-mint-cream text-success border-dust-grey"
                              : isConnected && !isActive
                              ? "bg-powder-petal text-warning border-dust-grey"
                              : "bg-linen text-light-on-surface-variant border-dust-grey"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isConnected && isActive
                                ? "bg-success"
                                : isConnected && !isActive
                                ? "bg-warning"
                                : "bg-vibrant-blue"
                            }`}
                          />
                          {isConnected
                            ? isActive
                              ? "Connected"
                              : "Paused"
                            : "Not Connected"}
                        </span>
                        {existing?.leadsCount > 0 && (
                          <span className="rounded-sm bg-linen border border-dust-grey px-2 py-0.5 font-mono text-[11px] font-semibold text-yale-blue">
                            {existing.leadsCount} leads
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-body-sm text-light-on-surface-variant">
                        {plat.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 sm:pt-0">
                    {existing && (
                      <button
                        type="button"
                        onClick={() => handleToggleActive(plat, existing)}
                        className={`flex-1 sm:flex-none rounded-sm border px-3 py-2 font-label text-label-sm transition-colors cursor-pointer ${
                          isActive
                            ? "border-dust-grey bg-parchment text-light-on-surface hover:bg-linen"
                            : "border-dust-grey bg-mint-cream text-success hover:opacity-90"
                        }`}
                      >
                        {isActive ? "Pause" : "Resume"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? "" : plat.id)
                      }
                      className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-sm px-4 py-2 font-label text-label-sm transition-colors cursor-pointer whitespace-nowrap ${
                        isExpanded
                          ? "bg-yale-blue text-white hover:opacity-95"
                          : "border border-dust-grey bg-linen text-yale-blue hover:bg-powder-petal"
                      }`}
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" />
                          Hide Setup
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" />
                          Configure
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded Setup Panel */}
                {isExpanded && (
                  <div className="border-t border-dust-grey bg-linen p-4 sm:p-5 space-y-5">
                    <p className="text-body-sm leading-relaxed text-light-on-surface-variant">
                      {plat.description}
                    </p>

                    <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 space-y-5">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-dust-grey pb-3.5">
                        <div>
                          <h3 className="font-title text-title-md text-yale-blue">
                            {plat.name} Integration Settings
                          </h3>
                          <p className="text-xs text-light-on-surface-variant">
                            Configure your webhook receiver credentials and
                            authorize lead imports.
                          </p>
                        </div>
                        {existing && (
                          <button
                            type="button"
                            onClick={() =>
                              handleRegenerateVerifyToken(plat, existing)
                            }
                            className="inline-flex items-center gap-1.5 self-start rounded-sm border border-dust-grey bg-linen px-2.5 py-1.5 text-xs font-medium text-yale-blue hover:bg-powder-petal cursor-pointer"
                          >
                            <RefreshCw className="h-3 w-3" />
                            Regenerate Keys
                          </button>
                        )}
                      </div>

                      {/* Webhook URI & Verify Token / API Key */}
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block font-label text-label-sm text-yale-blue">
                            {plat.webhookLabel}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              readOnly
                              value={webhookUrl}
                              className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 font-mono text-xs text-light-on-surface focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                copyText(webhookUrl, `${plat.id}-uri`)
                              }
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-dust-grey bg-parchment text-yale-blue hover:bg-linen cursor-pointer"
                              title="Copy Webhook URI"
                            >
                              {copiedId === `${plat.id}-uri` ? (
                                <Check className="h-4 w-4 text-success" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block font-label text-label-sm text-yale-blue">
                            {plat.tokenLabel}
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              readOnly
                              value={tokenValue}
                              className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 font-mono text-xs text-light-on-surface focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={!existing}
                              onClick={() =>
                                copyText(tokenValue, `${plat.id}-tok`)
                              }
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-dust-grey bg-parchment text-yale-blue hover:bg-linen disabled:opacity-40 cursor-pointer"
                              title="Copy Token"
                            >
                              {copiedId === `${plat.id}-tok` ? (
                                <Check className="h-4 w-4 text-success" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Step-by-step Guide Accordion */}
                      <div className="rounded-sm border border-dust-grey bg-parchment">
                        <button
                          type="button"
                          onClick={() =>
                            setGuideOpen((prev) => ({
                              ...prev,
                              [plat.id]: !prev[plat.id],
                            }))
                          }
                          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-semibold text-light-on-surface cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <Info className="h-4 w-4 text-yale-blue" />
                            How to connect {plat.name} — Step-by-step guide
                          </span>
                          {guideOpen[plat.id] ? (
                            <ChevronUp className="h-4 w-4 text-yale-blue" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-yale-blue" />
                          )}
                        </button>
                        {guideOpen[plat.id] && (
                          <ol className="space-y-2 border-t border-dust-grey px-4 py-3 text-xs text-light-on-surface-variant list-decimal list-inside">
                            {plat.guideSteps.map((step, i) => (
                              <li key={i} className="leading-relaxed">
                                {step}
                              </li>
                            ))}
                          </ol>
                        )}
                      </div>

                      {/* Platform-specific Credential Fields */}
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {plat.fields.map((field) => (
                          <div
                            key={field.key}
                            className={
                              field.type === "textarea" ? "md:col-span-2" : ""
                            }
                          >
                            <label className="mb-1.5 block font-label text-xs font-semibold text-deep-navy">
                              {field.label}{" "}
                              {field.required && (
                                <span className="text-[#BA1A1A]">*</span>
                              )}
                            </label>
                            {field.type === "textarea" ? (
                              <textarea
                                rows={2}
                                placeholder={field.placeholder}
                                value={draft.config?.[field.key] || ""}
                                onChange={(e) =>
                                  updateDraftConfig(
                                    plat.id,
                                    field.key,
                                    e.target.value
                                  )
                                }
                                className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 font-mono text-xs text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                              />
                            ) : (
                              <input
                                type="text"
                                placeholder={field.placeholder}
                                value={draft.config?.[field.key] || ""}
                                onChange={(e) =>
                                  updateDraftConfig(
                                    plat.id,
                                    field.key,
                                    e.target.value
                                  )
                                }
                                className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                              />
                            )}
                            {field.hint && (
                              <p className="mt-1 text-[11px] text-slate-body">
                                {field.hint}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Lead Routing Controls */}
                      <div className="grid grid-cols-1 gap-4 border-t border-dust-grey/60 pt-4 sm:grid-cols-3">
                        <div>
                          <label className="mb-1.5 block font-label text-xs font-semibold text-deep-navy">
                            Lead Source Tag
                          </label>
                          <input
                            type="text"
                            value={draft.source || plat.defaultSource}
                            onChange={(e) =>
                              updateDraft(plat.id, { source: e.target.value })
                            }
                            className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block font-label text-xs font-semibold text-deep-navy">
                            Default Pipeline Stage
                          </label>
                          <LuxurySelect
                            value={draft.defaultStatus || "new"}
                            onChange={(val) =>
                              updateDraft(plat.id, { defaultStatus: val })
                            }
                            options={statusOptions}
                          />
                        </div>

                        <div>
                          <label className="mb-1.5 block font-label text-xs font-semibold text-deep-navy">
                            Auto-Assign To
                          </label>
                          <LuxurySelect
                            value={draft.assignedTo || ""}
                            onChange={(val) =>
                              updateDraft(plat.id, { assignedTo: val })
                            }
                            options={userOptions}
                          />
                        </div>
                      </div>

                      {/* Feedback Banner */}
                      {msg && (
                        <div
                          className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                            msg.type === "success"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {msg.type === "success" ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                          ) : (
                            <AlertCircle className="h-4 w-4 shrink-0" />
                          )}
                          {msg.text}
                        </div>
                      )}

                      {/* Actions Footer */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dust-grey pt-4">
                        <button
                          type="button"
                          disabled={testingPlatform === plat.id}
                          onClick={() => handleSendTestLead(plat)}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-linen px-4 py-2 font-label text-label-sm text-yale-blue hover:bg-powder-petal disabled:opacity-60 cursor-pointer"
                        >
                          <Send className="h-3.5 w-3.5 text-yale-blue" />
                          {testingPlatform === plat.id
                            ? "Sending Test Lead..."
                            : "Send Test Lead"}
                        </button>

                        <button
                          type="button"
                          disabled={savingPlatform === plat.id}
                          onClick={() => handleSavePlatform(plat)}
                          className="inline-flex items-center gap-2 rounded-sm bg-yale-blue px-5 py-2 font-label text-label-sm text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {savingPlatform === plat.id
                            ? "Saving..."
                            : isConnected
                            ? "Update Settings"
                            : "Save & Connect"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Custom API Keys & Universal Webhook Section */}
      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 space-y-5">
        <div className="flex items-center gap-2.5 border-b border-dust-grey pb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-powder-petal border border-dust-grey text-yale-blue">
            <KeyRound className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-title text-title-lg text-yale-blue">
              Custom REST API Keys
            </h2>
            <p className="text-xs text-light-on-surface-variant">
              Create additional API keys for custom apps or mobile backends using{" "}
              <code className="rounded-sm bg-linen border border-dust-grey px-1.5 py-0.5 font-mono text-[11px] font-semibold text-yale-blue">
                POST /api/webhooks/leads
              </code>
            </p>
          </div>
        </div>

        <form
          onSubmit={handleCreateCustom}
          className="grid grid-cols-1 gap-3 rounded-sm border border-dust-grey bg-linen p-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            placeholder="Key Name (e.g. Mobile App)"
            value={newCustom.name}
            onChange={(e) =>
              setNewCustom({ ...newCustom, name: e.target.value })
            }
            className="rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
          />

          <LuxurySelect
            value={newCustom.source}
            onChange={(val) => setNewCustom({ ...newCustom, source: val })}
            options={(settings?.sources || ["Website"]).map((src) => ({
              value: src,
              label: `Source: ${src}`,
            }))}
          />

          <LuxurySelect
            value={newCustom.defaultStatus}
            onChange={(val) =>
              setNewCustom({ ...newCustom, defaultStatus: val })
            }
            options={statusOptions.map((s) => ({
              value: s.value,
              label: `Stage: ${s.label}`,
            }))}
          />

          <LuxurySelect
            value={newCustom.assignedTo}
            onChange={(val) => setNewCustom({ ...newCustom, assignedTo: val })}
            options={userOptions}
          />

          <button
            type="submit"
            disabled={creatingCustom}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-yale-blue px-4 py-2 font-label text-label-md text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {creatingCustom ? "Creating..." : "Create API Key"}
          </button>
        </form>

        {customIntegrations.length > 0 && (
          <div className="space-y-3">
            {customIntegrations.map((item) => {
              const revealed = revealedKeys[item.id];
              const masked = `${item.apiKey.slice(0, 12)}••••••••••••${item.apiKey.slice(-4)}`;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-sm border border-dust-grey bg-parchment p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-title text-title-md text-light-on-surface">
                        {item.name}
                      </span>
                      <span className="rounded-sm bg-linen border border-dust-grey px-2 py-0.5 text-[11px] font-medium text-yale-blue">
                        {item.source}
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant">
                        {item.leadsCount || 0} leads
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="rounded-sm bg-light-surface-bright border border-dust-grey px-2.5 py-1 font-mono text-xs text-light-on-surface">
                        {revealed ? item.apiKey : masked}
                      </code>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedKeys((p) => ({
                            ...p,
                            [item.id]: !p[item.id],
                          }))
                        }
                        className="rounded-sm p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                      >
                        {revealed ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(item.apiKey, item.id)}
                        className="rounded-sm p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-success" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCustom(item.id)}
                    className="inline-flex items-center gap-1 self-start rounded-sm border border-light-error/40 bg-light-error-container px-2.5 py-1.5 text-xs font-medium text-light-error hover:opacity-90 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="rounded-sm bg-dark-background p-4 text-mint-cream">
          <div className="mb-2 flex items-center gap-2 font-mono text-xs font-semibold text-fresh-sky">
            <Terminal className="h-3.5 w-3.5" />
            Quick cURL Example (Universal Webhook)
          </div>
          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-dark-on-surface-variant">
{`curl -X POST "${origin}/api/webhooks/leads" \\
  -H "Content-Type: application/json" \\
  -H "x-api-key: YOUR_API_KEY" \\
  -d '{"name":"Priya Sharma","email":"priya@example.com","phone":"+91 9876543210","company":"Acme Digital"}'`}
          </pre>
        </div>
      </div>
    </div>
  );
}
