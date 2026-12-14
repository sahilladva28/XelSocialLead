"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import {
  CalendarDays,
  CalendarRange,
  Clock,
  ListTodo,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Building2,
  Phone,
  Mail,
  Search,
  CalendarPlus,
  Sunrise,
  Sun,
  Sunset,
  Sparkles,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import LeadDrawer from "@/components/LeadDrawer";
import { CalendarSkeleton } from "@/components/Skeleton";
import LuxurySelect from "@/components/LuxurySelect";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const PRIORITY_STYLES = {
  urgent: "bg-[#FFDAD6] text-[#93000A] border-[#F4B4AC]",
  high: "bg-[#FCE8DF] text-[#9A3412] border-powder-petal",
  medium: "bg-[#E7F1F8] text-yale-blue border-fresh-sky",
  low: "bg-linen text-light-on-surface-variant border-light-outline-variant",
};

const TIME_SLOTS = [
  {
    id: "morning",
    label: "Morning",
    range: "06:00 – 11:59",
    icon: Sunrise,
    accent: "border-l-vibrant-blue bg-[#F4F9FC]",
    match: (hour) => hour >= 6 && hour < 12,
  },
  {
    id: "afternoon",
    label: "Afternoon",
    range: "12:00 – 16:59",
    icon: Sun,
    accent: "border-l-powder-petal bg-[#FDF7F4]",
    match: (hour) => hour >= 12 && hour < 17,
  },
  {
    id: "evening",
    label: "Evening",
    range: "17:00 – 23:59",
    icon: Sunset,
    accent: "border-l-yale-blue bg-linen/60",
    match: (hour) => hour >= 17 && hour <= 23,
  },
  {
    id: "early",
    label: "Early / Unscheduled",
    range: "00:00 – 05:59",
    icon: Clock,
    accent: "border-l-light-outline bg-parchment",
    match: (hour) => hour >= 0 && hour < 6,
  },
];

const DAY_HOURS = Array.from({ length: 14 }, (_, idx) => idx + 8); // 08:00 to 21:00

function toDateKey(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildMonthGrid(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  const cells = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    cells.push({
      date: d,
      key: toDateKey(d),
      inCurrentMonth: d.getMonth() === month,
    });
  }
  return cells;
}

function buildWeekDays(anchorDateKey) {
  const anchor = new Date(`${anchorDateKey}T00:00:00`);
  const startOffset = anchor.getDay();
  const weekStart = new Date(anchor);
  weekStart.setDate(anchor.getDate() - startOffset);

  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    days.push({
      date: d,
      key: toDateKey(d),
      weekday: WEEKDAYS[d.getDay()],
      dayNum: d.getDate(),
      monthShort: d.toLocaleString("en-US", { month: "short" }),
    });
  }
  return days;
}

function formatTime(dt) {
  return new Date(dt).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(dt) {
  return new Date(dt).toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatHourLabel(hour) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(h12).padStart(2, "0")}:00 ${suffix}`;
}

export default function CalendarPage() {
  const { user, settings, users } = useCrm();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("month"); // "month" | "week" | "day" | "agenda"

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState(() =>
    toDateKey(new Date())
  );

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [hideClosed, setHideClosed] = useState(true);

  const [drawerLeadId, setDrawerLeadId] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const canEdit = user?.role !== "viewer";

  const fetchLeads = useCallback(async () => {
    try {
      const res = await fetch("/api/leads");
      if (!res.ok) return;
      const data = await res.json();
      setLeads(data.leads || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
    const onRefresh = () => fetchLeads();
    window.addEventListener("crm:refresh-reminders", onRefresh);
    return () => window.removeEventListener("crm:refresh-reminders", onRefresh);
  }, [fetchLeads]);

  const closedStatusIds = useMemo(() => {
    const statuses = settings?.statuses || [];
    return new Set(
      statuses
        .filter((s) => s.category === "won" || s.category === "lost")
        .map((s) => s.id)
    );
  }, [settings]);

  const statusMap = useMemo(() => {
    const map = {};
    for (const s of settings?.statuses || []) {
      map[s.id] = s;
    }
    return map;
  }, [settings]);

  const scheduledLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads
      .filter((l) => Boolean(l.nextFollowUp))
      .filter((l) => (hideClosed ? !closedStatusIds.has(l.status) : true))
      .filter((l) =>
        priorityFilter === "all" ? true : l.priority === priorityFilter
      )
      .filter((l) => {
        if (assigneeFilter === "all") return true;
        if (assigneeFilter === "unassigned") return !l.assignedTo;
        return l.assignedTo?.id === assigneeFilter;
      })
      .filter((l) => {
        if (!q) return true;
        return (
          l.name?.toLowerCase().includes(q) ||
          l.company?.toLowerCase().includes(q) ||
          l.email?.toLowerCase().includes(q) ||
          l.phone?.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(a.nextFollowUp) - new Date(b.nextFollowUp));
  }, [
    leads,
    hideClosed,
    closedStatusIds,
    priorityFilter,
    assigneeFilter,
    search,
  ]);

  const todayKey = toDateKey(new Date());

  const stats = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const endOfToday = new Date(startOfToday);
    endOfToday.setHours(23, 59, 59, 999);

    const endOfWeek = new Date(endOfToday);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    let overdue = 0;
    let today = 0;
    let upcoming = 0;

    for (const l of scheduledLeads) {
      const d = new Date(l.nextFollowUp);
      if (d < startOfToday) overdue++;
      else if (d <= endOfToday) today++;
      else if (d <= endOfWeek) upcoming++;
    }

    return {
      overdue,
      today,
      upcoming,
      total: scheduledLeads.length,
    };
  }, [scheduledLeads]);

  const leadsByDay = useMemo(() => {
    const map = {};
    for (const l of scheduledLeads) {
      const key = toDateKey(l.nextFollowUp);
      if (!map[key]) map[key] = [];
      map[key].push(l);
    }
    return map;
  }, [scheduledLeads]);

  const agendaGroups = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const endOfToday = new Date(startOfToday);
    endOfToday.setHours(23, 59, 59, 999);
    const endOfWeek = new Date(endOfToday);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const overdue = [];
    const today = [];
    const upcoming = [];
    const later = [];

    for (const l of scheduledLeads) {
      const d = new Date(l.nextFollowUp);
      if (d < startOfToday) overdue.push(l);
      else if (d <= endOfToday) today.push(l);
      else if (d <= endOfWeek) upcoming.push(l);
      else later.push(l);
    }

    return [
      { key: "overdue", title: "Overdue Attention", tone: "overdue", items: overdue },
      { key: "today", title: "Due Today", tone: "today", items: today },
      { key: "upcoming", title: "Next 7 Days", tone: "upcoming", items: upcoming },
      { key: "later", title: "Later Horizon", tone: "later", items: later },
    ];
  }, [scheduledLeads]);

  const monthCells = useMemo(
    () => buildMonthGrid(currentMonth.getFullYear(), currentMonth.getMonth()),
    [currentMonth]
  );

  const weekDays = useMemo(() => buildWeekDays(selectedDayKey), [selectedDayKey]);

  const monthLabel = currentMonth.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const weekRangeLabel = useMemo(() => {
    if (weekDays.length < 7) return "";
    const first = weekDays[0];
    const last = weekDays[6];
    return `${first.monthShort} ${first.dayNum} – ${last.monthShort} ${last.dayNum}, ${last.date.getFullYear()}`;
  }, [weekDays]);

  const shiftMonth = (delta) => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1)
    );
  };

  const shiftSelectedDay = (deltaDays) => {
    const d = new Date(`${selectedDayKey}T00:00:00`);
    d.setDate(d.getDate() + deltaDays);
    setSelectedDayKey(toDateKey(d));
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
  };

  const jumpToToday = () => {
    const d = new Date();
    setCurrentMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    setSelectedDayKey(toDateKey(d));
  };

  const handleMarkDone = async (lead) => {
    if (!canEdit || busyId) return;
    setBusyId(lead.id);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextFollowUp: null,
          lastContactedAt: new Date().toISOString(),
        }),
      });
      if (res.ok) {
        await fetch(`/api/leads/${lead.id}/activities`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "note",
            content: `Completed scheduled follow-up (${formatDateTime(
              lead.nextFollowUp
            )})`,
          }),
        });
        setLeads((prev) =>
          prev.map((l) =>
            l.id === lead.id ? { ...l, nextFollowUp: null } : l
          )
        );
        window.dispatchEvent(new Event("crm:refresh-reminders"));
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleReschedule = async (lead, daysToAdd) => {
    if (!canEdit || busyId) return;
    setBusyId(lead.id);
    try {
      const base = new Date(lead.nextFollowUp);
      const target = base < new Date() ? new Date() : base;
      target.setDate(target.getDate() + daysToAdd);
      if (base < new Date()) {
        target.setHours(10, 0, 0, 0);
      }
      const nextIso = target.toISOString();

      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nextFollowUp: nextIso }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === lead.id ? { ...l, nextFollowUp: nextIso } : l
          )
        );
        window.dispatchEvent(new Event("crm:refresh-reminders"));
      }
    } finally {
      setBusyId(null);
    }
  };

  const selectedDayLeads = useMemo(
    () => leadsByDay[selectedDayKey] || [],
    [leadsByDay, selectedDayKey]
  );

  const selectedDayFormatted = new Date(
    `${selectedDayKey}T00:00:00`
  ).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const dayTimelineBuckets = useMemo(() => {
    const byHour = {};
    const offHours = [];
    for (const h of DAY_HOURS) byHour[h] = [];

    for (const l of selectedDayLeads) {
      const hr = new Date(l.nextFollowUp).getHours();
      if (byHour[hr]) byHour[hr].push(l);
      else offHours.push(l);
    }
    return { byHour, offHours };
  }, [selectedDayLeads]);

  const getItemTone = (dt) => {
    const dKey = toDateKey(dt);
    const isPast = new Date(dt) < new Date();
    if (dKey < todayKey || (dKey === todayKey && isPast)) {
      return {
        chip: "bg-[#FFDAD6] text-[#93000A] border border-[#F4B4AC]",
        dot: "bg-[#BA1A1A]",
        cardStripe: "border-l-[#BA1A1A]",
        timeText: "text-[#93000A]",
      };
    }
    if (dKey === todayKey) {
      return {
        chip: "bg-[#FCE8DF] text-[#9A3412] border border-powder-petal",
        dot: "bg-[#D97706]",
        cardStripe: "border-l-[#D97706]",
        timeText: "text-[#9A3412]",
      };
    }
    return {
      chip: "bg-[#E7F1F8] text-yale-blue border border-fresh-sky",
      dot: "bg-yale-blue",
      cardStripe: "border-l-yale-blue",
      timeText: "text-yale-blue",
    };
  };

  const renderTaskCard = (lead) => {
    const statusInfo = statusMap[lead.status];
    const isBusy = busyId === lead.id;
    const tone = getItemTone(lead.nextFollowUp);

    return (
      <div
        key={lead.id}
        className={`rounded-md border border-light-outline-variant border-l-4 ${tone.cardStripe} bg-light-surface-bright p-3.5 shadow-xs transition-all hover:border-yale-blue/50 hover:shadow-sm space-y-3`}
      >
        {/* Top Row: Name & Badges */}
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => setDrawerLeadId(lead.id)}
            className="min-w-0 flex-1 text-left cursor-pointer group"
          >
            <p className="truncate font-title text-title-md text-on-accent group-hover:text-yale-blue transition-colors">
              {lead.name}
            </p>
            {lead.company && (
              <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-light-on-surface-variant truncate">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-vibrant-blue" />
                <span className="truncate">{lead.company}</span>
              </p>
            )}
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            {statusInfo && (
              <span
                className="inline-flex items-center rounded-full px-2 py-0.5 font-label text-[10px] font-semibold"
                style={{
                  backgroundColor: `${statusInfo.color}1F`,
                  color: statusInfo.color,
                }}
              >
                {statusInfo.label}
              </span>
            )}
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 font-label text-[10px] font-semibold capitalize ${
                PRIORITY_STYLES[lead.priority] || PRIORITY_STYLES.medium
              }`}
            >
              {lead.priority}
            </span>
          </div>
        </div>

        {/* Contact & Follow-up Details */}
        <button
          type="button"
          onClick={() => setDrawerLeadId(lead.id)}
          className="w-full rounded-sm bg-parchment border border-light-outline-variant/60 p-2.5 text-left space-y-1.5 text-xs text-light-on-surface-variant cursor-pointer hover:bg-linen/70 transition-colors"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-mono-sm font-semibold ${tone.timeText}`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              {formatDateTime(lead.nextFollowUp)}
            </span>
            {lead.assignedTo && (
              <span className="inline-flex items-center gap-1.5 font-label text-[11px] font-medium text-on-accent">
                <span
                  className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white"
                  style={{
                    backgroundColor: lead.assignedTo.avatarColor || "#1E4D6B",
                  }}
                >
                  {lead.assignedTo.name?.[0]?.toUpperCase() || "U"}
                </span>
                <span>{lead.assignedTo.name}</span>
              </span>
            )}
          </div>

          {lead.phone && (
            <div className="flex items-center gap-1.5 text-on-accent font-mono text-[11px]">
              <Phone className="h-3.5 w-3.5 shrink-0 text-vibrant-blue" />
              <span>{lead.phone}</span>
            </div>
          )}

          {lead.email && (
            <div className="flex items-center gap-1.5 min-w-0 text-[11px]">
              <Mail className="h-3.5 w-3.5 shrink-0 text-vibrant-blue" />
              <span className="truncate">{lead.email}</span>
            </div>
          )}
        </button>

        {/* Bottom Action Row */}
        {canEdit && (
          <div className="flex items-center justify-between gap-2 border-t border-light-outline-variant/70 pt-2.5">
            <div className="flex items-center gap-1.5">
              {[
                { label: "+1d", days: 1 },
                { label: "+3d", days: 3 },
                { label: "+1w", days: 7 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleReschedule(lead, opt.days)}
                  className="rounded-sm border border-dust-grey bg-parchment px-2.5 py-1 font-mono text-[11px] font-semibold text-yale-blue hover:bg-linen disabled:opacity-50 cursor-pointer transition-colors"
                  title={`Reschedule by ${opt.label}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleMarkDone(lead)}
              className="inline-flex items-center gap-1 rounded-sm border border-success/30 bg-[#E6F4EC] px-3 py-1 font-label text-xs font-semibold text-success hover:bg-[#D2EBD9] disabled:opacity-50 cursor-pointer transition-colors"
              title="Mark follow-up completed"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Done
            </button>
          </div>
        )}
      </div>
    );
  };

  const viewTabs = [
    { id: "month", label: "Month Matrix", icon: CalendarDays },
    { id: "week", label: "Week Time-Grid", icon: CalendarRange },
    { id: "day", label: "Day Timeline", icon: Clock },
    { id: "agenda", label: "Agenda Stream", icon: ListTodo },
  ];

  return (
    <div className="space-y-5">
      {/* Executive Stitch Header Banner */}
      <div className="rounded-md border border-dust-grey bg-on-accent text-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-label text-[11px] uppercase tracking-wider text-powder-petal mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              Counseling Schedule &amp; SLA Cadence
            </div>
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-white">
              Tasks &amp; Follow-up Calendar
            </h1>
            <p className="font-body text-body-md text-fresh-sky mt-1">
              Switch seamlessly between Month Matrix, Weekly Time-Slots, Hourly Day Focus, and Agenda Stream.
            </p>
          </div>

          {/* 4-View Calendar Mode Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-md bg-white/10 p-1.5 border border-white/15 self-start lg:self-auto">
            {viewTabs.map((tab) => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-2 font-label text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-powder-petal text-on-accent shadow-xs"
                      : "text-fresh-sky hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stitch KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-md border border-[#F4B4AC] bg-[#FFF4F2] p-4">
          <div className="flex items-center justify-between font-label text-[11px] font-semibold uppercase tracking-wider text-[#93000A]">
            <span>Overdue</span>
            <AlertTriangle className="h-4 w-4 text-[#BA1A1A]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[#93000A]">
            {stats.overdue}
          </p>
          <p className="mt-0.5 font-body text-[11px] text-[#BA1A1A]">
            Needs immediate rescue
          </p>
        </div>

        <div className="rounded-md border border-powder-petal bg-[#FDF4EE] p-4">
          <div className="flex items-center justify-between font-label text-[11px] font-semibold uppercase tracking-wider text-warning">
            <span>Due Today</span>
            <Clock className="h-4 w-4 text-warning" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-on-accent">
            {stats.today}
          </p>
          <p className="mt-0.5 font-body text-[11px] text-light-on-surface-variant">
            Active counseling slots
          </p>
        </div>

        <div className="rounded-md border border-fresh-sky bg-[#EEF5FA] p-4">
          <div className="flex items-center justify-between font-label text-[11px] font-semibold uppercase tracking-wider text-yale-blue">
            <span>Next 7 Days</span>
            <CalendarPlus className="h-4 w-4 text-vibrant-blue" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-yale-blue">
            {stats.upcoming}
          </p>
          <p className="mt-0.5 font-body text-[11px] text-light-on-surface-variant">
            Upcoming week pipeline
          </p>
        </div>

        <div className="rounded-md border border-yale-blue bg-yale-blue p-4 text-white">
          <div className="flex items-center justify-between font-label text-[11px] font-semibold uppercase tracking-wider text-fresh-sky">
            <span>Total Scheduled</span>
            <CalendarDays className="h-4 w-4 text-powder-petal" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-white">
            {stats.total}
          </p>
          <p className="mt-0.5 font-body text-[11px] text-fresh-sky">
            Filtered active queue
          </p>
        </div>
      </div>

      {/* Filters & Color Legend Bar */}
      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-3.5 space-y-3">
        <div className="grid grid-cols-2 gap-2.5 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
          <div className="relative col-span-2 lg:min-w-[220px] lg:flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-vibrant-blue" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lead, company, phone..."
              className="w-full rounded-sm border border-dust-grey bg-parchment py-2 pl-9 pr-3 font-body text-sm text-on-accent placeholder:text-light-on-surface-variant focus:border-yale-blue focus:bg-white focus:outline-none"
            />
          </div>

          <div className="w-full lg:w-40">
            <LuxurySelect
              value={priorityFilter}
              onChange={setPriorityFilter}
              options={[
                { value: "all", label: "All Priorities" },
                { value: "urgent", label: "Urgent" },
                { value: "high", label: "High" },
                { value: "medium", label: "Medium" },
                { value: "low", label: "Low" },
              ]}
            />
          </div>

          {user?.role === "admin" && (
            <div className="w-full lg:w-44">
              <LuxurySelect
                value={assigneeFilter}
                onChange={setAssigneeFilter}
                options={[
                  { value: "all", label: "All Owners" },
                  { value: "unassigned", label: "Unassigned" },
                  ...users.map((u) => ({ value: u.id, label: u.name })),
                ]}
              />
            </div>
          )}

          <label
            className={`${
              user?.role === "admin" ? "col-span-2" : "col-span-1"
            } lg:col-span-1 inline-flex items-center justify-center sm:justify-start gap-2 rounded-sm border border-dust-grey bg-parchment px-3 py-2 font-label text-xs font-medium text-on-accent cursor-pointer hover:bg-linen transition-colors`}
          >
            <input
              type="checkbox"
              checked={hideClosed}
              onChange={(e) => setHideClosed(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-dust-grey text-yale-blue focus:ring-yale-blue"
            />
            Hide Won / Lost
          </label>
        </div>

        {/* Color Legend Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-light-outline-variant pt-2.5 text-[11px] font-label text-light-on-surface-variant">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#BA1A1A]" />
              Overdue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" />
              Due Today
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-yale-blue" />
              Upcoming
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-5 rounded-xs bg-powder-petal" />
              Selected / Peak Day
            </span>
          </div>
          <span className="font-mono text-[11px] text-yale-blue">
            {scheduledLeads.length} scheduled item{scheduledLeads.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {loading ? (
        <CalendarSkeleton />
      ) : viewMode === "month" ? (
        /* ================= 1. MONTH MATRIX + DAY INSPECTOR ================= */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden lg:col-span-8">
            <div className="flex items-center justify-between bg-linen/70 border-b border-dust-grey px-4 py-3">
              <div>
                <h2 className="font-headline text-title-lg text-on-accent">
                  {monthLabel}
                </h2>
                <p className="font-body text-[11px] text-light-on-surface-variant">
                  Click any date to inspect follow-ups &amp; quick-reschedule
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="rounded-sm border border-yale-blue bg-yale-blue px-3 py-1 font-label text-xs font-semibold text-white hover:bg-on-accent cursor-pointer transition-colors"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 bg-on-accent text-center font-label text-[11px] font-semibold uppercase tracking-wider text-fresh-sky">
              {WEEKDAYS.map((day, idx) => (
                <div
                  key={day}
                  className={`py-2 ${
                    idx === 0 || idx === 6 ? "text-powder-petal" : ""
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 p-2 bg-parchment/70">
              {monthCells.map((cell) => {
                const dayItems = leadsByDay[cell.key] || [];
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedDayKey;
                const isWeekend =
                  cell.date.getDay() === 0 || cell.date.getDay() === 6;

                const heatBarClass =
                  dayItems.length >= 4
                    ? "bg-[#BA1A1A]"
                    : dayItems.length >= 2
                    ? "bg-powder-petal"
                    : dayItems.length === 1
                    ? "bg-vibrant-blue"
                    : "bg-transparent";

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => setSelectedDayKey(cell.key)}
                    className={`relative flex min-h-[58px] sm:min-h-[96px] flex-col rounded-sm border p-1.5 text-left transition-all cursor-pointer overflow-hidden ${
                      isSelected
                        ? "border-yale-blue bg-[#EDF5FA] ring-2 ring-yale-blue/30 shadow-xs"
                        : isToday
                        ? "border-powder-petal bg-[#FFF8F4]"
                        : isWeekend
                        ? "border-light-outline-variant bg-linen/45 hover:border-yale-blue/50"
                        : "border-light-outline-variant bg-light-surface-bright hover:border-yale-blue/50"
                    } ${!cell.inCurrentMonth ? "opacity-45" : ""}`}
                  >
                    {/* Top heat bar indicator */}
                    <span
                      className={`absolute inset-x-0 top-0 h-1 ${heatBarClass}`}
                    />

                    <div className="flex w-full items-center justify-between pt-0.5">
                      <span
                        className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold ${
                          isToday
                            ? "bg-yale-blue text-white ring-2 ring-powder-petal"
                            : isSelected
                            ? "bg-on-accent text-white"
                            : "text-on-accent"
                        }`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {dayItems.length > 0 && (
                        <span className="hidden sm:inline rounded-full bg-linen px-1.5 py-0.5 font-mono text-[10px] font-bold text-yale-blue">
                          {dayItems.length}
                        </span>
                      )}
                    </div>

                    {/* Mobile Dot Indicators */}
                    {dayItems.length > 0 && (
                      <div className="mt-1.5 flex items-center justify-center gap-1 sm:hidden">
                        {dayItems.slice(0, 3).map((item) => {
                          const tone = getItemTone(item.nextFollowUp);
                          return (
                            <span
                              key={item.id}
                              className={`h-1.5 w-1.5 rounded-full ${tone.dot}`}
                            />
                          );
                        })}
                        {dayItems.length > 3 && (
                          <span className="font-mono text-[9px] font-bold text-yale-blue">
                            +
                          </span>
                        )}
                      </div>
                    )}

                    {/* Desktop Event Chips */}
                    <div className="mt-1.5 hidden sm:block w-full space-y-1">
                      {dayItems.slice(0, 2).map((item) => {
                        const tone = getItemTone(item.nextFollowUp);
                        return (
                          <div
                            key={item.id}
                            className={`truncate rounded-xs px-1.5 py-0.5 text-[10px] font-semibold ${tone.chip}`}
                          >
                            <span className="font-mono">
                              {formatTime(item.nextFollowUp)}
                            </span>{" "}
                            {item.name}
                          </div>
                        );
                      })}
                      {dayItems.length > 2 && (
                        <div className="px-1 font-mono text-[10px] font-bold text-yale-blue">
                          +{dayItems.length - 2} more
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Day Command Panel */}
          <div className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden lg:col-span-4 flex flex-col">
            <div className="bg-on-accent text-white px-4 py-3.5 flex items-center justify-between">
              <div>
                <h3 className="font-title text-title-md text-white">
                  {selectedDayFormatted}
                </h3>
                <p className="font-body text-xs text-fresh-sky">
                  {selectedDayLeads.length}{" "}
                  {selectedDayLeads.length === 1 ? "follow-up" : "follow-ups"} queued
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {selectedDayKey === todayKey && (
                  <span className="rounded-full bg-powder-petal px-2.5 py-0.5 font-label text-[11px] font-bold text-on-accent">
                    Today
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setViewMode("day")}
                  className="rounded-sm bg-white/10 px-2 py-1 font-label text-[11px] font-semibold text-white hover:bg-white/20 cursor-pointer"
                >
                  Hourly
                </button>
              </div>
            </div>

            <div className="p-4 flex-1 bg-parchment/50">
              {selectedDayLeads.length === 0 ? (
                <div className="py-14 text-center space-y-2">
                  <CalendarDays className="h-8 w-8 mx-auto text-dust-grey" />
                  <p className="font-body text-xs text-light-on-surface-variant">
                    No follow-ups scheduled for this date.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
                  {selectedDayLeads.map(renderTaskCard)}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : viewMode === "week" ? (
        /* ================= 2. WEEK TIME-GRID (SLOTS x 7 DAYS) ================= */
        <div className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-linen/70 border-b border-dust-grey px-4 py-3">
            <div>
              <h2 className="font-headline text-title-lg text-on-accent">
                Week Planner · {weekRangeLabel}
              </h2>
              <p className="font-body text-[11px] text-light-on-surface-variant">
                Organized by counseling time blocks across all 7 days
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={jumpToToday}
                className="rounded-sm border border-yale-blue bg-yale-blue px-3 py-1 font-label text-xs font-semibold text-white hover:bg-on-accent cursor-pointer"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => shiftSelectedDay(-7)}
                className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                aria-label="Previous week"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftSelectedDay(7)}
                className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                aria-label="Next week"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[860px]">
              {/* Day Column Headers */}
              <div className="grid grid-cols-8 bg-on-accent text-white border-b border-yale-blue">
                <div className="px-3 py-3 font-label text-[11px] uppercase tracking-wider text-fresh-sky flex items-center">
                  Time Window
                </div>
                {weekDays.map((wd) => {
                  const isToday = wd.key === todayKey;
                  const count = (leadsByDay[wd.key] || []).length;
                  return (
                    <button
                      key={wd.key}
                      type="button"
                      onClick={() => {
                        setSelectedDayKey(wd.key);
                        setViewMode("day");
                      }}
                      className={`px-2.5 py-2.5 text-left border-l border-white/10 transition-colors cursor-pointer ${
                        isToday ? "bg-yale-blue" : "hover:bg-white/5"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-label text-[11px] uppercase tracking-wider text-fresh-sky">
                          {wd.weekday}
                        </span>
                        {count > 0 && (
                          <span className="rounded-full bg-powder-petal px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-accent">
                            {count}
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-sm font-bold text-white mt-0.5">
                        {wd.monthShort} {wd.dayNum}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Time Slot Rows */}
              {TIME_SLOTS.map((slot) => {
                const SlotIcon = slot.icon;
                return (
                  <div
                    key={slot.id}
                    className="grid grid-cols-8 border-b border-light-outline-variant last:border-b-0"
                  >
                    <div
                      className={`px-3 py-4 border-l-4 ${slot.accent} flex flex-col justify-center`}
                    >
                      <div className="flex items-center gap-1.5 font-title text-xs font-bold text-on-accent">
                        <SlotIcon className="h-3.5 w-3.5 text-yale-blue shrink-0" />
                        <span>{slot.label}</span>
                      </div>
                      <span className="font-mono text-[10px] text-light-on-surface-variant mt-0.5">
                        {slot.range}
                      </span>
                    </div>

                    {weekDays.map((wd) => {
                      const items = (leadsByDay[wd.key] || []).filter((l) =>
                        slot.match(new Date(l.nextFollowUp).getHours())
                      );
                      const isToday = wd.key === todayKey;

                      return (
                        <div
                          key={`${slot.id}-${wd.key}`}
                          className={`p-2 border-l border-light-outline-variant min-h-[104px] space-y-1.5 ${
                            isToday ? "bg-[#F4F9FC]" : "bg-light-surface-bright"
                          }`}
                        >
                          {items.map((item) => {
                            const tone = getItemTone(item.nextFollowUp);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setDrawerLeadId(item.id)}
                                className={`w-full text-left rounded-sm p-1.5 transition-all hover:shadow-xs cursor-pointer ${tone.chip}`}
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-mono text-[10px] font-bold">
                                    {formatTime(item.nextFollowUp)}
                                  </span>
                                  {item.assignedTo && (
                                    <span
                                      className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[8px] font-bold text-white shrink-0"
                                      style={{
                                        backgroundColor:
                                          item.assignedTo.avatarColor || "#1E4D6B",
                                      }}
                                    >
                                      {item.assignedTo.name?.[0]?.toUpperCase() ||
                                        "U"}
                                    </span>
                                  )}
                                </div>
                                <p className="truncate font-label text-[11px] font-bold mt-0.5">
                                  {item.name}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : viewMode === "day" ? (
        /* ================= 3. DAY HOURLY TIMELINE ================= */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-linen/70 border-b border-dust-grey px-4 py-3">
              <div>
                <h2 className="font-headline text-title-lg text-on-accent">
                  {selectedDayFormatted}
                </h2>
                <p className="font-body text-[11px] text-light-on-surface-variant">
                  Hour-by-hour team follow-up dispatch schedule
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="rounded-sm border border-yale-blue bg-yale-blue px-3 py-1 font-label text-xs font-semibold text-white hover:bg-on-accent cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => shiftSelectedDay(-1)}
                  className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                  aria-label="Previous day"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftSelectedDay(1)}
                  className="rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                  aria-label="Next day"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-light-outline-variant">
              {dayTimelineBuckets.offHours.length > 0 && (
                <div className="grid grid-cols-12 bg-linen/40">
                  <div className="col-span-3 sm:col-span-2 px-3 py-3 font-mono text-[11px] font-semibold text-light-on-surface-variant border-r border-light-outline-variant">
                    Off-Hours
                  </div>
                  <div className="col-span-9 sm:col-span-10 p-2.5 flex flex-wrap gap-2">
                    {dayTimelineBuckets.offHours.map((item) => {
                      const tone = getItemTone(item.nextFollowUp);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setDrawerLeadId(item.id)}
                          className={`rounded-sm px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${tone.chip}`}
                        >
                          <span className="font-mono">
                            {formatTime(item.nextFollowUp)}
                          </span>{" "}
                          · {item.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {DAY_HOURS.map((hour) => {
                const items = dayTimelineBuckets.byHour[hour] || [];
                const isCurrentHour =
                  selectedDayKey === todayKey && new Date().getHours() === hour;
                return (
                  <div
                    key={hour}
                    className={`grid grid-cols-12 min-h-[58px] ${
                      isCurrentHour ? "bg-[#FDF4EE]" : "bg-light-surface-bright"
                    }`}
                  >
                    <div
                      className={`col-span-3 sm:col-span-2 px-3 py-3 font-mono text-[11px] font-semibold border-r border-light-outline-variant flex items-start justify-between ${
                        isCurrentHour
                          ? "text-warning bg-powder-petal/30"
                          : "text-yale-blue bg-parchment/50"
                      }`}
                    >
                      <span>{formatHourLabel(hour)}</span>
                      {isCurrentHour && (
                        <span className="h-2 w-2 rounded-full bg-[#BA1A1A] mt-1" />
                      )}
                    </div>
                    <div className="col-span-9 sm:col-span-10 p-2 flex flex-wrap items-center gap-2">
                      {items.length === 0 ? (
                        <span className="font-body text-[11px] text-light-on-surface-variant/45 px-1">
                          Open slot
                        </span>
                      ) : (
                        items.map((item) => {
                          const tone = getItemTone(item.nextFollowUp);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setDrawerLeadId(item.id)}
                              className={`inline-flex items-center gap-2 rounded-sm px-3 py-1.5 text-xs font-semibold cursor-pointer hover:shadow-xs ${tone.chip}`}
                            >
                              <span className="font-mono">
                                {formatTime(item.nextFollowUp)}
                              </span>
                              <span>{item.name}</span>
                              {item.company && (
                                <span className="opacity-75 hidden sm:inline">
                                  ({item.company})
                                </span>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden lg:col-span-4">
            <div className="bg-on-accent text-white px-4 py-3.5">
              <h3 className="font-title text-title-md text-white">
                Action Queue ({selectedDayLeads.length})
              </h3>
              <p className="font-body text-xs text-fresh-sky">
                Quick-complete or reschedule follow-ups
              </p>
            </div>
            <div className="p-4 space-y-2.5 max-h-[680px] overflow-y-auto bg-parchment/50">
              {selectedDayLeads.length === 0 ? (
                <p className="py-12 text-center font-body text-xs text-light-on-surface-variant">
                  Zero follow-ups scheduled for {selectedDayFormatted}.
                </p>
              ) : (
                selectedDayLeads.map(renderTaskCard)
              )}
            </div>
          </div>
        </div>
      ) : (
        /* ================= 4. AGENDA STREAM VIEW ================= */
        <div className="space-y-5">
          {scheduledLeads.length === 0 ? (
            <div className="rounded-md border border-dust-grey bg-light-surface-bright py-16 text-center font-body text-sm text-light-on-surface-variant">
              No scheduled follow-ups match your filters.
            </div>
          ) : (
            agendaGroups.map((group) => {
              if (group.items.length === 0) return null;
              const headerTheme =
                group.tone === "overdue"
                  ? "bg-[#93000A] text-white"
                  : group.tone === "today"
                  ? "bg-powder-petal text-on-accent"
                  : group.tone === "upcoming"
                  ? "bg-yale-blue text-white"
                  : "bg-on-accent text-white";

              const countBadge =
                group.tone === "today"
                  ? "bg-on-accent text-white"
                  : "bg-white/20 text-white";

              return (
                <div
                  key={group.key}
                  className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden"
                >
                  <div
                    className={`px-4 py-3 flex items-center justify-between ${headerTheme}`}
                  >
                    <h2 className="font-title text-title-md">{group.title}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-xs font-bold ${countBadge}`}
                    >
                      {group.items.length}
                    </span>
                  </div>
                  <div className="p-4 grid grid-cols-1 gap-3 md:grid-cols-2 bg-parchment/40">
                    {group.items.map(renderTaskCard)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <LeadDrawer
        open={Boolean(drawerLeadId)}
        leadId={drawerLeadId}
        initialMode="view"
        onClose={() => setDrawerLeadId(null)}
        onSaved={() => {
          fetchLeads();
          window.dispatchEvent(new Event("crm:refresh-reminders"));
        }}
      />
    </div>
  );
}
