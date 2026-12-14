"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  GripVertical,
  ChevronDown,
  ChevronRight,
  ArrowRightLeft,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import LeadModal from "@/components/LeadModal";
import LeadDrawer from "@/components/LeadDrawer";
import { KanbanSkeleton } from "@/components/Skeleton";
import StatusFollowUpModal from "@/components/StatusFollowUpModal";

export default function KanbanPage() {
  const { user, settings } = useCrm();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedId, setDraggedId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeStage, setActiveStage] = useState("all");
  const [collapsedStages, setCollapsedStages] = useState({});
  const [statusModal, setStatusModal] = useState({
    open: false,
    lead: null,
    targetStatus: "",
  });
  const [drawerState, setDrawerState] = useState({
    open: false,
    leadId: null,
    mode: "view",
  });

  const toggleCollapse = (stageId) => {
    setCollapsedStages((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  const canEdit = user?.role !== "viewer";

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/leads");
      const data = await res.json();
      setLeads(data.leads || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const moveLeadToStatus = (leadId, newStatus) => {
    const existing = leads.find((l) => l.id === leadId);
    if (!existing || existing.status === newStatus) return;

    setStatusModal({
      open: true,
      lead: existing,
      targetStatus: newStatus,
    });
  };

  const statuses = settings?.statuses || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue">
            Status Pipeline
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Move social, email, and inbound leads across stages from New Lead to
            Closed Won.
          </p>
        </div>

        {canEdit && (
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue px-4 py-2 font-label text-label-md text-white hover:opacity-95 cursor-pointer self-start"
          >
            <Plus className="h-4 w-4" />
            Add Lead
          </button>
        )}
      </div>

      {loading ? (
        <KanbanSkeleton stages={4} />
      ) : (
        <div className="space-y-4">
          {/* Stage Quick Filter Strip */}
          <div className="bg-light-surface-bright border border-dust-grey rounded-md p-2 flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveStage("all")}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-1.5 font-label text-label-sm transition-colors cursor-pointer ${
                activeStage === "all"
                  ? "bg-yale-blue text-white"
                  : "border border-dust-grey bg-parchment text-light-on-surface hover:bg-linen"
              }`}
            >
              <span>All Stages</span>
              <span
                className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                  activeStage === "all"
                    ? "bg-white/20 text-white"
                    : "bg-linen text-yale-blue"
                }`}
              >
                {leads.length}
              </span>
            </button>
            {statuses.map((col) => {
              const count = leads.filter((l) => l.status === col.id).length;
              const isSelected = activeStage === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setActiveStage(col.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm px-3 py-1.5 font-label text-label-sm transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-yale-blue text-white"
                      : "border border-dust-grey bg-parchment text-light-on-surface hover:bg-linen"
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: isSelected ? "#ffffff" : col.color,
                    }}
                  />
                  <span>{col.label}</span>
                  <span
                    className={`rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      isSelected
                        ? "bg-white/20 text-white"
                        : "bg-linen text-yale-blue"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {statuses
            .filter((col) => activeStage === "all" || col.id === activeStage)
            .map((col) => {
              const colLeads = leads.filter((l) => l.status === col.id);
              const isCollapsed = Boolean(collapsedStages[col.id]);

              return (
                <div
                  key={col.id}
                  onDragOver={(e) => {
                    if (canEdit) e.preventDefault();
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (canEdit && draggedId) {
                      moveLeadToStatus(draggedId, col.id);
                      setDraggedId(null);
                    }
                  }}
                  className="rounded-md border border-dust-grey bg-linen p-3.5 sm:p-4 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => toggleCollapse(col.id)}
                    className="flex w-full items-center justify-between gap-2 pb-2 border-b border-dust-grey cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: col.color }}
                      />
                      <h2 className="font-title text-title-md text-yale-blue">
                        {col.label}
                      </h2>
                      <span className="rounded-full bg-light-surface-bright px-2.5 py-0.5 font-mono text-mono-sm text-yale-blue border border-dust-grey">
                        {colLeads.length}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-light-on-surface-variant">
                      {isCollapsed ? (
                        <>
                          <span>Show</span>
                          <ChevronRight className="h-4 w-4" />
                        </>
                      ) : (
                        <>
                          <span>Hide</span>
                          <ChevronDown className="h-4 w-4" />
                        </>
                      )}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="mt-3">
                      {colLeads.length === 0 ? (
                        <div className="rounded-sm border border-dashed border-dust-grey bg-light-surface-bright/60 py-5 text-center text-xs font-medium text-light-on-surface-variant">
                          No leads in {col.label} — drag a lead card here
                        </div>
                      ) : (
                        <div className="max-h-[380px] sm:max-h-[460px] overflow-y-auto pr-1 grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {colLeads.map((lead) => (
                            <div
                              key={lead.id}
                              draggable={canEdit}
                              onDragStart={() => setDraggedId(lead.id)}
                              onDragEnd={() => setDraggedId(null)}
                              onClick={() =>
                                setDrawerState({
                                  open: true,
                                  leadId: lead.id,
                                  mode: "view",
                                })
                              }
                              className="group rounded-sm border border-dust-grey bg-light-surface-bright p-3.5 transition-all hover:border-yale-blue cursor-pointer"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-title text-title-md text-light-on-surface group-hover:text-yale-blue truncate">
                                  {lead.name}
                                </span>
                                <div className="flex items-center gap-1 shrink-0">
                                  {canEdit && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setStatusModal({
                                          open: true,
                                          lead,
                                          targetStatus: lead.status,
                                        });
                                      }}
                                      className="inline-flex items-center gap-1 rounded-sm border border-dust-grey bg-powder-petal px-1.5 py-0.5 text-[10px] font-semibold text-light-on-surface hover:opacity-90 cursor-pointer"
                                      title="Move Stage & Set Follow-up"
                                    >
                                      <ArrowRightLeft className="h-2.5 w-2.5" />
                                      Move
                                    </button>
                                  )}
                                  {canEdit && (
                                    <GripVertical className="hidden sm:block h-4 w-4 text-dust-grey group-hover:text-yale-blue" />
                                  )}
                                </div>
                              </div>

                              {(lead.company || lead.source) && (
                                <p className="mt-0.5 text-xs text-light-on-surface-variant truncate">
                                  {lead.company || lead.source}
                                </p>
                              )}

                              <div className="mt-3 pt-2 border-t border-dust-grey/70 flex items-center justify-between">
                                <span className="font-mono text-[11px] font-medium capitalize text-light-on-surface-variant">
                                  {lead.priority} priority
                                </span>
                                {lead.assignedTo ? (
                                  <span
                                    className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                                    style={{
                                      backgroundColor:
                                        lead.assignedTo.avatarColor ||
                                        "#1E4D6B",
                                    }}
                                    title={lead.assignedTo.name}
                                  >
                                    {lead.assignedTo.name
                                      ?.charAt(0)
                                      .toUpperCase()}
                                  </span>
                                ) : (
                                  <span className="font-mono text-[10px] text-light-on-surface-variant">
                                    Unassigned
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}

      <LeadModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => fetchLeads()}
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
    </div>
  );
}
