"use client";

import { useEffect, useState, useCallback, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Search,
  Download,
  Upload,
  Trash2,
  CalendarClock,
  ArrowUpDown,
  Eye,
  Pencil,
  Check,
  History,
  Phone,
  Mail,
  Building2,
  User,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import { useConfirm } from "@/context/ConfirmContext";
import LeadModal from "@/components/LeadModal";
import LeadDrawer from "@/components/LeadDrawer";
import LuxurySelect from "@/components/LuxurySelect";
import { TableRowsSkeleton } from "@/components/Skeleton";
import StatusFollowUpModal from "@/components/StatusFollowUpModal";

const PRIORITY_STYLES = {
  low: "bg-[#E6F4EC] text-success border-success/30",
  medium: "bg-[#E7F1F8] text-yale-blue border-fresh-sky",
  high: "bg-powder-petal/45 text-on-accent border-powder-petal",
  urgent: "bg-[#FFDAD6] text-[#93000A] border-[#F4B4AC]",
};

function formatShortDate(dateVal) {
  if (!dateVal) return "-";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatFollowUp(dateVal) {
  if (!dateVal) return { label: "-", tone: "normal" };
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return { label: "-", tone: "normal" };
  const now = Date.now();
  const diff = d.getTime() - now;
  const label = d.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
  if (diff < 0) return { label, tone: "overdue" };
  if (diff <= 60 * 60 * 1000) return { label, tone: "soon" };
  return { label, tone: "normal" };
}

function LeadsContent() {
  const searchParams = useSearchParams();
  const { user, settings, users } = useCrm();
  const confirmAction = useConfirm();

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerState, setDrawerState] = useState({
    open: false,
    leadId: null,
    mode: "view",
  });
  const [statusModal, setStatusModal] = useState({
    open: false,
    lead: null,
    targetStatus: "",
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [importing, setImporting] = useState(false);

  const [sortConfig, setSortConfig] = useState({
    key: "createdAt",
    direction: "desc",
  });

  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    assignedTo: "",
    source: "all",
    priority: "all",
    dueOnly: searchParams.get("dueOnly") === "true",
  });

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.status !== "all") params.set("status", filters.status);
      if (filters.assignedTo) params.set("assignedTo", filters.assignedTo);
      if (filters.source !== "all") params.set("source", filters.source);
      if (filters.priority !== "all") params.set("priority", filters.priority);
      if (filters.dueOnly) params.set("dueOnly", "true");

      const res = await fetch(`/api/leads?${params.toString()}`);
      const data = await res.json();
      setLeads(data.leads || []);
    } catch (err) {
      console.error("Failed to fetch leads:", err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const statusMap = useMemo(() => {
    const map = {};
    (settings?.statuses || []).forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [settings?.statuses]);

  const sortedLeads = useMemo(() => {
    const items = [...leads];
    const { key, direction } = sortConfig;
    const mult = direction === "asc" ? 1 : -1;

    items.sort((a, b) => {
      let valA = "";
      let valB = "";

      if (key === "assignedTo") {
        valA = a.assignedTo?.name || "";
        valB = b.assignedTo?.name || "";
      } else if (key === "nextFollowUp" || key === "createdAt") {
        valA = a[key] ? new Date(a[key]).getTime() : 0;
        valB = b[key] ? new Date(b[key]).getTime() : 0;
        return (valA - valB) * mult;
      } else {
        valA = String(a[key] || "").toLowerCase();
        valB = String(b[key] || "").toLowerCase();
      }

      return valA.localeCompare(valB) * mult;
    });

    return items;
  }, [leads, sortConfig]);

  const toggleSort = (key) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const canEdit = user?.role !== "viewer";
  const canAssign = user?.role === "admin";

  const handleQuickUpdate = async (leadId, patch) => {
    const res = await fetch(`/api/leads/${leadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { lead } = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === leadId ? lead : l)));
      window.dispatchEvent(new Event("crm:refresh-reminders"));
    }
  };

  const handleDelete = async (leadId) => {
    const ok = await confirmAction({
      title: "Delete Lead",
      message: "Are you sure you want to permanently delete this lead and all its activity logs?",
      confirmLabel: "Delete Lead",
      tone: "danger",
      icon: "trash",
    });
    if (!ok) return;

    const res = await fetch(`/api/leads/${leadId}`, { method: "DELETE" });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== leadId));
      window.dispatchEvent(new Event("crm:refresh-reminders"));
    }
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.length) return;
    const ok = await confirmAction({
      title: "Delete Selected Leads",
      message: `Are you sure you want to permanently delete ${selectedIds.length} selected lead${
        selectedIds.length === 1 ? "" : "s"
      }?`,
      confirmLabel: "Delete All",
      tone: "danger",
      icon: "trash",
    });
    if (!ok) return;

    const res = await fetch("/api/leads/bulk", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ leadIds: selectedIds }),
    });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => !selectedIds.includes(l.id)));
      setSelectedIds([]);
      window.dispatchEvent(new Event("crm:refresh-reminders"));
    }
  };

  const exportCsv = () => {
    const headers = [
      "ID",
      "Name",
      "Email",
      "Phone",
      "Company",
      "Status",
      "Source",
      "Priority",
      "Assigned To",
      "Follow-up",
      "Created",
    ];
    const rows = sortedLeads.map((l) => [
      l.leadCode || l.id.slice(-6).toUpperCase(),
      l.name,
      l.email,
      l.phone,
      l.company,
      statusMap[l.status]?.label || l.status,
      l.source,
      l.priority,
      l.assignedTo?.name || "Unassigned",
      formatShortDate(l.nextFollowUp),
      formatShortDate(l.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((r) =>
        r.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportCsv = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) return;
      const headers = lines[0]
        .split(",")
        .map((h) => h.replace(/"/g, "").trim().toLowerCase());

      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i]
          .split(",")
          .map((c) => c.replace(/^"|"$/g, "").trim());
        const row = {};
        headers.forEach((h, idx) => {
          row[h] = cols[idx] || "";
        });
        if (!row.name) continue;
        await fetch("/api/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: row.name,
            email: row.email || "",
            phone: row.phone || "",
            company: row.company || "",
            source: row.source || "Website",
          }),
        });
      }
      fetchLeads();
    } finally {
      setImporting(false);
      e.target.value = "";
    }
  };

  const SortHeader = ({ label, sortKey }) => (
    <th
      onClick={() => toggleSort(sortKey)}
      className="px-3.5 py-3 text-left text-xs font-semibold tracking-wide text-mint-cream whitespace-nowrap cursor-pointer select-none hover:bg-yale-blue transition-colors"
    >
      <div className="inline-flex items-center gap-1.5">
        <span>{label}</span>
        <ArrowUpDown className="h-3 w-3 text-fresh-sky opacity-80" />
      </div>
    </th>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue">
            Leads Directory
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {sortedLeads.length} lead{sortedLeads.length === 1 ? "" : "s"}{" "}
            matching your filters
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <button
            onClick={exportCsv}
            className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-2 sm:px-3.5 text-xs font-semibold text-light-on-surface hover:bg-linen cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>Export</span>
            <span className="hidden sm:inline">CSV</span>
          </button>

          {canEdit && (
            <label className="inline-flex items-center justify-center gap-1.5 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-2 sm:px-3.5 text-xs font-semibold text-light-on-surface hover:bg-linen cursor-pointer whitespace-nowrap">
              <Upload className="h-3.5 w-3.5 shrink-0" />
              {importing ? (
                "Importing..."
              ) : (
                <>
                  <span>Import</span>
                  <span className="hidden sm:inline">CSV</span>
                </>
              )}
              <input
                type="file"
                accept=".csv"
                onChange={handleImportCsv}
                className="hidden"
              />
            </label>
          )}

          {canEdit && (
            <button
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-sm bg-yale-blue px-2.5 py-2 sm:px-4 text-xs sm:text-sm font-semibold text-white hover:opacity-95 cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span>Add Lead</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 gap-2.5 rounded-md border border-dust-grey bg-light-surface-bright p-3.5 sm:p-4 lg:grid-cols-6">
        <div className="relative col-span-2 lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-vibrant-blue" />
          <input
            type="text"
            placeholder="Search name, email, phone, company..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-sm text-on-accent placeholder:text-light-on-surface-variant focus:border-yale-blue focus:bg-white focus:outline-none"
          />
        </div>

        <LuxurySelect
          value={filters.status}
          onChange={(val) => setFilters({ ...filters, status: val })}
          options={[
            { value: "all", label: "All Statuses" },
            ...(settings?.statuses || []).map((s) => ({
              value: s.id,
              label: s.label,
              color: s.color,
            })),
          ]}
        />

        {canAssign && (
          <LuxurySelect
            value={filters.assignedTo}
            onChange={(val) => setFilters({ ...filters, assignedTo: val })}
            options={[
              { value: "", label: "All Assignees" },
              { value: "unassigned", label: "Unassigned" },
              ...users
                .filter((u) => u.role !== "admin")
                .map((u) => ({
                  value: u.id,
                  label: `${u.name} (${u.role})`,
                })),
            ]}
          />
        )}

        <LuxurySelect
          value={filters.priority}
          onChange={(val) => setFilters({ ...filters, priority: val })}
          options={[
            { value: "all", label: "All Priorities" },
            { value: "low", label: "Low", color: "#0F5132" },
            { value: "medium", label: "Medium", color: "#1E4D6B" },
            { value: "high", label: "High", color: "#9A3412" },
            { value: "urgent", label: "Urgent", color: "#BA1A1A" },
          ]}
        />

        <button
          onClick={() => setFilters({ ...filters, dueOnly: !filters.dueOnly })}
          className={`inline-flex items-center justify-center gap-1.5 rounded-sm border px-2.5 py-2 font-label text-xs sm:text-sm font-medium cursor-pointer whitespace-nowrap transition-colors ${
            filters.dueOnly
              ? "border-powder-petal bg-powder-petal/60 text-on-accent"
              : "border-dust-grey bg-parchment text-on-accent hover:bg-linen"
          }`}
        >
          <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 text-yale-blue" />
          <span>Due Follow-ups</span>
        </button>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && canAssign && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm bg-[#FFF4F2] border border-[#F4B4AC] px-4 py-3">
          <span className="font-label text-sm font-semibold text-[#93000A]">
            {selectedIds.length} selected
          </span>
          <button
            onClick={handleBulkDelete}
            className="inline-flex items-center gap-1.5 rounded-sm bg-[#BA1A1A] px-4 py-2 font-label text-xs font-semibold text-white hover:bg-[#93000A] transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete Selected
          </button>
        </div>
      )}

      {/* Desktop Data Table */}
      <div className="hidden md:block overflow-hidden rounded-md border border-dust-grey bg-light-surface-bright">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-dark-background text-mint-cream">
              <tr>
                {canAssign && (
                  <th className="w-10 px-3.5 py-3">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds(
                          sortedLeads.length > 0 &&
                            selectedIds.length === sortedLeads.length
                            ? []
                            : sortedLeads.map((l) => l.id)
                        )
                      }
                      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors cursor-pointer ${
                        sortedLeads.length > 0 &&
                        selectedIds.length === sortedLeads.length
                          ? "border-powder-petal bg-powder-petal text-on-accent"
                          : "border-fresh-sky/70 bg-white/10 hover:border-white"
                      }`}
                      aria-label="Select all leads"
                    >
                      {sortedLeads.length > 0 &&
                        selectedIds.length === sortedLeads.length && (
                          <Check className="h-3 w-3 stroke-[3]" />
                        )}
                    </button>
                  </th>
                )}
                <SortHeader label="ID" sortKey="leadCode" />
                <SortHeader label="Name" sortKey="name" />
                <SortHeader label="Email" sortKey="email" />
                <SortHeader label="Phone" sortKey="phone" />
                <SortHeader label="Company" sortKey="company" />
                <SortHeader label="Status" sortKey="status" />
                <SortHeader label="Source" sortKey="source" />
                <SortHeader label="Priority" sortKey="priority" />
                <SortHeader label="Assigned To" sortKey="assignedTo" />
                <SortHeader label="Follow-up" sortKey="nextFollowUp" />
                <th className="px-3.5 py-3 text-left text-xs font-semibold tracking-wide text-white whitespace-nowrap">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {loading ? (
                <TableRowsSkeleton rows={7} cols={canAssign ? 12 : 11} />
              ) : sortedLeads.length === 0 ? (
                <tr>
                  <td colSpan={12} className="py-12 text-center text-light-on-surface-variant">
                    No leads found. Click &ldquo;Add Lead&rdquo; to create your
                    first lead.
                  </td>
                </tr>
              ) : (
                sortedLeads.map((lead) => {
                  const st = statusMap[lead.status];
                  const code =
                    lead.leadCode || `LEAD${lead.id.slice(-3).toUpperCase()}`;

                  return (
                    <tr
                      key={lead.id}
                      className="hover:bg-parchment/70 transition-colors"
                    >
                      {canAssign && (
                        <td className="px-3.5 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedIds((prev) =>
                                prev.includes(lead.id)
                                  ? prev.filter((id) => id !== lead.id)
                                  : [...prev, lead.id]
                              )
                            }
                            className={`flex h-4 w-4 items-center justify-center rounded border transition-colors cursor-pointer ${
                              selectedIds.includes(lead.id)
                                ? "border-yale-blue bg-yale-blue text-white"
                                : "border-dust-grey bg-white hover:border-yale-blue"
                            }`}
                            aria-label={`Select ${lead.name}`}
                          >
                            {selectedIds.includes(lead.id) && (
                              <Check className="h-3 w-3 stroke-[3]" />
                            )}
                          </button>
                        </td>
                      )}
                      <td className="px-3.5 py-3 font-mono font-medium text-light-on-surface-variant whitespace-nowrap">
                        {code}
                      </td>
                      <td className="px-3.5 py-3 font-semibold text-on-accent whitespace-nowrap">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="hover:text-yale-blue"
                        >
                          {lead.name}
                        </Link>
                      </td>
                      <td className="px-3.5 py-3 text-light-on-surface-variant whitespace-nowrap">
                        {lead.email || "-"}
                      </td>
                      <td className="px-3.5 py-3 font-mono text-xs text-light-on-surface-variant whitespace-nowrap">
                        {lead.phone || "-"}
                      </td>
                      <td className="px-3.5 py-3 text-on-accent whitespace-nowrap">
                        {lead.company || "-"}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        {canEdit ? (
                          <LuxurySelect
                            size="sm"
                            variant="pill"
                            value={lead.status}
                            onChange={(val) => {
                              if (val !== lead.status) {
                                setStatusModal({
                                  open: true,
                                  lead,
                                  targetStatus: val,
                                });
                              }
                            }}
                            pillStyle={{
                              backgroundColor: `${st?.color || "#1E4D6B"}18`,
                              color: st?.color || "#1E4D6B",
                            }}
                            options={(settings?.statuses || []).map((s) => ({
                              value: s.id,
                              label: s.label,
                              color: s.color,
                            }))}
                          />
                        ) : (
                          <span
                            style={{
                              backgroundColor: `${st?.color || "#1E4D6B"}18`,
                              color: st?.color || "#1E4D6B",
                            }}
                            className="inline-block rounded-sm px-2.5 py-1 text-xs font-semibold"
                          >
                            {st?.label || lead.status}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-3 text-on-accent whitespace-nowrap">
                        {lead.source || "Website"}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        {canEdit ? (
                          <LuxurySelect
                            size="sm"
                            variant="pill"
                            value={lead.priority}
                            onChange={(val) =>
                              handleQuickUpdate(lead.id, { priority: val })
                            }
                            pillClassName={
                              PRIORITY_STYLES[lead.priority] ||
                              PRIORITY_STYLES.medium
                            }
                            options={[
                              { value: "low", label: "Low", color: "#0F5132" },
                              { value: "medium", label: "Medium", color: "#1E4D6B" },
                              { value: "high", label: "High", color: "#9A3412" },
                              { value: "urgent", label: "Urgent", color: "#BA1A1A" },
                            ]}
                          />
                        ) : (
                          <span
                            className={`inline-block rounded-sm border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              PRIORITY_STYLES[lead.priority] ||
                              PRIORITY_STYLES.medium
                            }`}
                          >
                            {lead.priority}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        {canAssign ? (
                          <LuxurySelect
                            size="sm"
                            value={lead.assignedTo?.id || ""}
                            onChange={(val) =>
                              handleQuickUpdate(lead.id, {
                                assignedTo: val || null,
                              })
                            }
                            options={[
                              { value: "", label: "Unassigned" },
                              ...users
                                .filter((u) => u.role !== "admin")
                                .map((u) => ({
                                  value: u.id,
                                  label: u.name,
                                })),
                            ]}
                          />
                        ) : (
                          <span className="text-xs text-light-on-surface-variant">
                            {lead.assignedTo?.name || "Unassigned"}
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            setDrawerState({
                              open: true,
                              leadId: lead.id,
                              mode: "history",
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-linen px-2.5 py-1 font-label text-xs font-semibold text-yale-blue hover:bg-powder-petal/45 transition-colors cursor-pointer"
                          title={
                            lead.nextFollowUp
                              ? `Next follow-up: ${formatFollowUp(lead.nextFollowUp).label}`
                              : "View follow-up & remark history"
                          }
                        >
                          <History className="h-3.5 w-3.5" />
                          History
                        </button>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              setDrawerState({
                                open: true,
                                leadId: lead.id,
                                mode: "view",
                              })
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-linen border border-dust-grey text-yale-blue hover:bg-fresh-sky/40 transition-colors cursor-pointer"
                            title="View Lead"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          {canEdit && (
                            <button
                              onClick={() =>
                                setDrawerState({
                                  open: true,
                                  leadId: lead.id,
                                  mode: "edit",
                                })
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-powder-petal/45 border border-powder-petal text-on-accent hover:bg-powder-petal transition-colors cursor-pointer"
                              title="Edit Lead"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          )}

                          {canAssign && (
                            <button
                              onClick={() => handleDelete(lead.id)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#FFDAD6] border border-[#F4B4AC] text-[#93000A] hover:bg-[#BA1A1A] hover:text-white transition-colors cursor-pointer"
                              title="Delete Lead"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="space-y-3 md:hidden">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="rounded-md border border-dust-grey bg-light-surface-bright p-4 space-y-3"
            >
              <div className="flex justify-between">
                <div className="space-y-1.5">
                  <div className="h-3 w-16 rounded-sm skeleton-shimmer" />
                  <div className="h-5 w-36 rounded-sm skeleton-shimmer" />
                </div>
                <div className="h-6 w-16 rounded-sm skeleton-shimmer" />
              </div>
              <div className="h-3 w-48 rounded-sm skeleton-shimmer" />
              <div className="h-3 w-40 rounded-sm skeleton-shimmer" />
              <div className="flex justify-between pt-2">
                <div className="h-7 w-24 rounded-full skeleton-shimmer" />
                <div className="h-7 w-28 rounded-sm skeleton-shimmer" />
              </div>
            </div>
          ))
        ) : sortedLeads.length === 0 ? (
          <div className="rounded-md border border-dust-grey bg-light-surface-bright py-10 text-center text-sm text-light-on-surface-variant">
            No leads found. Click &ldquo;Add Lead&rdquo; to create your first
            lead.
          </div>
        ) : (
          sortedLeads.map((lead) => {
            const st = statusMap[lead.status];
            const code =
              lead.leadCode || `LEAD${lead.id.slice(-3).toUpperCase()}`;
            return (
              <div
                key={lead.id}
                className="rounded-md border border-dust-grey bg-light-surface-bright p-4 shadow-xs space-y-3"
              >
                {/* Card Top: Code, Name, Company + Priority/Source */}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-xs bg-linen px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wide text-yale-blue">
                        {code}
                      </span>
                      <span className="text-[11px] font-medium text-light-on-surface-variant">
                        {lead.source || "Website"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({
                          open: true,
                          leadId: lead.id,
                          mode: "view",
                        })
                      }
                      className="mt-1 block truncate text-left font-headline text-base font-bold text-on-accent hover:text-yale-blue cursor-pointer"
                    >
                      {lead.name}
                    </button>
                    {lead.company && (
                      <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant truncate">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-vibrant-blue" />
                        <span className="truncate">{lead.company}</span>
                      </p>
                    )}
                  </div>
                  <span
                    className={`shrink-0 rounded-sm border px-2 py-0.5 text-[11px] font-semibold capitalize ${
                      PRIORITY_STYLES[lead.priority] || PRIORITY_STYLES.medium
                    }`}
                  >
                    {lead.priority}
                  </span>
                </div>

                {/* Direct Contact & Assignment Details */}
                <div className="space-y-1.5 rounded-sm bg-parchment border border-light-outline-variant p-2.5 text-xs text-light-on-surface-variant">
                  {lead.phone && (
                    <a
                      href={`tel:${lead.phone}`}
                      className="flex items-center gap-2 font-mono font-medium text-on-accent hover:text-yale-blue"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-vibrant-blue" />
                      <span>{lead.phone}</span>
                    </a>
                  )}
                  {lead.email && (
                    <a
                      href={`mailto:${lead.email}`}
                      className="flex items-center gap-2 truncate hover:text-yale-blue"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-vibrant-blue" />
                      <span className="truncate">{lead.email}</span>
                    </a>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px] text-light-on-surface-variant">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3 w-3 text-vibrant-blue" />
                      {lead.assignedTo?.name || "Unassigned"}
                    </span>
                    {lead.nextFollowUp && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-warning">
                        <CalendarClock className="h-3 w-3" />
                        {formatFollowUp(lead.nextFollowUp).label}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom Action Row */}
                <div className="flex items-center justify-between gap-2 border-t border-light-outline-variant pt-2.5">
                  <div>
                    {canEdit ? (
                      <LuxurySelect
                        size="sm"
                        variant="pill"
                        value={lead.status}
                        onChange={(val) => {
                          if (val !== lead.status) {
                            setStatusModal({
                              open: true,
                              lead,
                              targetStatus: val,
                            });
                          }
                        }}
                        pillStyle={{
                          backgroundColor: `${st?.color || "#1E4D6B"}18`,
                          color: st?.color || "#1E4D6B",
                        }}
                        options={(settings?.statuses || []).map((s) => ({
                          value: s.id,
                          label: s.label,
                          color: s.color,
                        }))}
                      />
                    ) : (
                      <span
                        style={{
                          backgroundColor: `${st?.color || "#1E4D6B"}18`,
                          color: st?.color || "#1E4D6B",
                        }}
                        className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold"
                      >
                        {st?.label || lead.status}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDrawerState({
                          open: true,
                          leadId: lead.id,
                          mode: "history",
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-sm border border-dust-grey bg-linen px-2.5 py-1.5 font-label text-[11px] font-semibold text-yale-blue hover:bg-powder-petal/45 cursor-pointer"
                    >
                      <History className="h-3.5 w-3.5" />
                      History
                    </button>
                    {canAssign && (
                      <button
                        type="button"
                        onClick={() => handleDelete(lead.id)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-[#FFDAD6] border border-[#F4B4AC] text-[#93000A] hover:bg-[#BA1A1A] hover:text-white cursor-pointer"
                        title="Delete Lead"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => fetchLeads()}
      />

      <LeadDrawer
        open={drawerState.open}
        leadId={drawerState.leadId}
        initialMode={drawerState.mode}
        onClose={() => setDrawerState((prev) => ({ ...prev, open: false }))}
        onSaved={(updatedLead) => {
          if (updatedLead) {
            setLeads((prev) =>
              prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
            );
          } else {
            fetchLeads();
          }
        }}
      />
      <StatusFollowUpModal
        open={statusModal.open}
        lead={statusModal.lead}
        targetStatus={statusModal.targetStatus}
        onClose={() =>
          setStatusModal({ open: false, lead: null, targetStatus: "" })
        }
        onSaved={(updatedLead) => {
          if (updatedLead) {
            setLeads((prev) =>
              prev.map((l) => (l.id === updatedLead.id ? updatedLead : l))
            );
          } else {
            fetchLeads();
          }
        }}
      />
    </div>
  );
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center font-mono text-xs text-yale-blue">
          Loading leads...
        </div>
      }
    >
      <LeadsContent />
    </Suspense>
  );
}
