"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  TrendingUp,
  Activity,
  CalendarClock,
  ArrowRight,
  Award,
  BarChart3,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";

function AnimatedNumber({ value = 0, suffix = "", duration = 650 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

function FlowAreaChart({ items, getLabel, getCount, getColor }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const width = 620;
  const height = 220;
  const padX = 36;
  const padTop = 32;
  const padBottom = 38;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const totalCount = items.reduce((sum, i) => sum + getCount(i), 0);
  const maxVal = Math.max(1, ...items.map((i) => getCount(i)));
  const stepX = items.length > 1 ? plotW / (items.length - 1) : 0;

  const points = items.map((item, idx) => {
    const count = getCount(item);
    const x = items.length === 1 ? width / 2 : padX + idx * stepX;
    const y = padTop + plotH - (count / maxVal) * plotH;
    const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
    return {
      x,
      y,
      count,
      pct,
      label: getLabel(item),
      color: getColor(item, idx),
    };
  });

  let linePath = "";
  if (points.length === 1) {
    linePath = `M ${padX} ${points[0].y} L ${width - padX} ${points[0].y}`;
  } else if (points.length > 1) {
    linePath = points
      .map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = points[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      })
      .join(" ");
  }

  const baseY = padTop + plotH;
  const areaPath =
    points.length === 1
      ? `M ${padX} ${points[0].y} L ${width - padX} ${points[0].y} L ${
          width - padX
        } ${baseY} L ${padX} ${baseY} Z`
      : points.length > 1
      ? `${linePath} L ${points[points.length - 1].x} ${baseY} L ${
          points[0].x
        } ${baseY} Z`
      : "";

  const gradId = `flowGrad-${items.length}-${points[0]?.label?.slice(0, 3) || "x"}`;

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[420px] h-56"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E4D6B" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#A6C8E2" stopOpacity="0.04" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
          const y = padTop + plotH * ratio;
          return (
            <line
              key={idx}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="currentColor"
              className="text-dust-grey dark:text-dark-outline-variant"
              strokeDasharray="4 4"
              strokeWidth="1"
            />
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#1E4D6B"
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {points.map((p, idx) => {
          const isHovered = hoveredIdx === idx;
          return (
            <g
              key={idx}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {isHovered && (
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="11"
                  fill={p.color}
                  fillOpacity="0.2"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHovered ? "7" : "5.5"}
                fill={p.color}
                stroke="#ffffff"
                strokeWidth="2"
                className="transition-all duration-200"
              />
              <text
                x={p.x}
                y={p.y - (isHovered ? 15 : 11)}
                textAnchor="middle"
                className={`transition-all duration-200 font-bold ${
                  isHovered
                    ? "fill-yale-blue dark:fill-fresh-sky text-[13px]"
                    : "fill-light-on-surface dark:fill-mint-cream text-[11px]"
                }`}
              >
                {isHovered ? `${p.count} (${p.pct}%)` : p.count}
              </text>
              <text
                x={p.x}
                y={height - 10}
                textAnchor="middle"
                className="fill-light-on-surface-variant dark:fill-fresh-sky text-[10px] font-medium"
              >
                {p.label.length > 11 ? `${p.label.slice(0, 10)}…` : p.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useCrm();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartMode, setChartMode] = useState("bar");

  useEffect(() => {
    fetch("/api/analytics")
      .then((res) => res.json())
      .then((d) => setData(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 rounded-sm bg-linen" />
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-md bg-linen" />
          ))}
        </div>
      </div>
    );
  }

  const kpis = data?.kpis || {
    totalLeads: 0,
    wonCount: 0,
    activeCount: 0,
    conversionRate: 0,
    dueFollowUps: 0,
  };

  const maxStatusCount = Math.max(
    1,
    ...(data?.statusBreakdown || []).map((s) => s.count)
  );
  const maxSourceCount = Math.max(
    1,
    ...(data?.sourceBreakdown || []).map((s) => s.count)
  );
  const SOURCE_COLORS = [
    "#1E4D6B",
    "#619DC6",
    "#0F5132",
    "#F4BAA3",
    "#A6C8E2",
    "#9A3412",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue">
            Welcome back, {user?.name?.split(" ")[0] || "Team"}
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Here is your universal social, mail, and inbound lead pipeline overview.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/kanban"
            className="rounded-sm border border-dust-grey bg-light-surface-bright px-4 py-2 font-label text-label-md text-yale-blue hover:bg-linen transition-colors"
          >
            Open Pipeline
          </Link>
          <Link
            href="/leads"
            className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue px-4 py-2 font-label text-label-md text-white hover:opacity-95 transition-opacity"
          >
            Manage Leads
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Total Leads
            </span>
            <div className="rounded-sm bg-powder-petal border border-dust-grey p-1.5 sm:p-2 text-yale-blue shrink-0">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="font-headline text-2xl sm:text-3xl font-bold text-yale-blue tabular-nums">
              <AnimatedNumber value={kpis.totalLeads} />
            </p>
            <p className="mt-1 text-body-sm text-light-on-surface-variant">
              {kpis.wonCount} closed deals / won
            </p>
          </div>
        </div>

        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Active Open Leads
            </span>
            <div className="rounded-sm bg-linen border border-dust-grey p-1.5 sm:p-2 text-yale-blue shrink-0">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="font-headline text-2xl sm:text-3xl font-bold text-yale-blue tabular-nums">
              <AnimatedNumber value={kpis.activeCount} />
            </p>
            <p className="mt-1 text-body-sm text-light-on-surface-variant">
              Currently active in pipeline
            </p>
          </div>
        </div>

        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Conversion Rate
            </span>
            <div className="rounded-sm bg-mint-cream border border-dust-grey p-1.5 sm:p-2 text-success shrink-0">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="font-headline text-2xl sm:text-3xl font-bold text-yale-blue tabular-nums">
              <AnimatedNumber value={kpis.conversionRate} suffix="%" />
            </p>
            <p className="mt-1 text-body-sm text-light-on-surface-variant">
              Leads moved to Won
            </p>
          </div>
        </div>

        <Link
          href="/leads?dueOnly=true"
          className="rounded-md border border-dust-grey bg-light-surface-bright p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-yale-blue transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
              Due Follow-ups
            </span>
            <div className="rounded-sm bg-powder-petal border border-dust-grey p-1.5 sm:p-2 text-yale-blue shrink-0">
              <CalendarClock className="h-4 w-4" />
            </div>
          </div>
          <div>
            <p className="font-headline text-2xl sm:text-3xl font-bold text-yale-blue tabular-nums">
              <AnimatedNumber value={kpis.dueFollowUps} />
            </p>
            <p className="mt-1 text-xs font-semibold text-yale-blue hover:underline">
              View due today / overdue →
            </p>
          </div>
        </Link>
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Status-wise Lead Chart */}
        <div className="lg:col-span-2 rounded-md border border-dust-grey bg-light-surface-bright p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-title text-title-lg text-yale-blue">
                Status-wise Lead Funnel
              </h2>
              <p className="text-body-sm text-light-on-surface-variant">
                Distribution across all active pipeline stages
              </p>
            </div>
            <div className="inline-flex items-center rounded-sm border border-dust-grey bg-parchment p-0.5">
              <button
                type="button"
                onClick={() => setChartMode("bar")}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1 font-label text-label-sm transition-colors cursor-pointer ${
                  chartMode === "bar"
                    ? "bg-yale-blue text-white"
                    : "text-light-on-surface-variant hover:text-yale-blue"
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Bar Chart
              </button>
              <button
                type="button"
                onClick={() => setChartMode("flow")}
                className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1 font-label text-label-sm transition-colors cursor-pointer ${
                  chartMode === "flow"
                    ? "bg-yale-blue text-white"
                    : "text-light-on-surface-variant hover:text-yale-blue"
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                Flow View
              </button>
            </div>
          </div>

          {chartMode === "flow" ? (
            <FlowAreaChart
              items={data?.statusBreakdown || []}
              getLabel={(s) => s.label}
              getCount={(s) => s.count}
              getColor={(s) => s.color || "#1E4D6B"}
            />
          ) : (
            <div className="flex items-end justify-between gap-2 sm:gap-4 h-56 pt-6 pb-2 border-b border-dust-grey">
              {(data?.statusBreakdown || []).map((item) => {
                const pct = Math.round((item.count / maxStatusCount) * 100);
                return (
                  <div
                    key={item.id}
                    className="group relative flex flex-1 flex-col items-center h-full justify-end gap-1.5 min-w-0 cursor-pointer"
                  >
                    <span className="font-mono text-mono-sm font-bold text-yale-blue transition-transform duration-200 group-hover:scale-110">
                      <AnimatedNumber value={item.count} />
                    </span>
                    <div className="w-full max-w-[44px] flex-1 flex items-end justify-center bg-parchment border border-dust-grey rounded-t-sm overflow-hidden">
                      <div
                        className="w-full rounded-t-sm transition-all duration-500 group-hover:brightness-110"
                        style={{
                          height: `${item.count > 0 ? Math.max(pct, 10) : 0}%`,
                          backgroundColor: item.color || "#1E4D6B",
                        }}
                      />
                    </div>
                    <div className="flex items-center gap-1 max-w-full">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color || "#1E4D6B" }}
                      />
                      <span className="truncate font-label text-[11px] text-light-on-surface-variant group-hover:text-light-on-surface">
                        {item.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Leads by Source Chart */}
        <div className="rounded-md border border-dust-grey bg-light-surface-bright p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-title text-title-lg text-yale-blue">
              Leads by Source
            </h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Connected webhook &amp; ad channels
            </p>
          </div>
          {data?.sourceBreakdown?.length ? (
            chartMode === "flow" ? (
              <FlowAreaChart
                items={data.sourceBreakdown}
                getLabel={(s) => s.source}
                getCount={(s) => s.count}
                getColor={(_, idx) =>
                  SOURCE_COLORS[idx % SOURCE_COLORS.length]
                }
              />
            ) : (
              <div className="space-y-3.5">
                {data.sourceBreakdown.map((item, idx) => {
                  const pct = Math.round((item.count / maxSourceCount) * 100);
                  const color = SOURCE_COLORS[idx % SOURCE_COLORS.length];
                  return (
                    <div
                      key={item.source}
                      className="group space-y-1.5 rounded-sm p-1 -mx-1 hover:bg-linen transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-light-on-surface">
                          {item.source}
                        </span>
                        <span className="font-mono font-bold text-yale-blue tabular-nums">
                          <AnimatedNumber value={item.count} />
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-parchment">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : (
            <p className="text-sm text-light-on-surface-variant">
              No lead data yet.
            </p>
          )}
        </div>
      </div>

      {/* Upcoming & 1-Hour Follow-up Reminders */}
      {data?.upcomingFollowUps?.length > 0 && (
        <div className="rounded-md border border-dust-grey bg-linen p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-yale-blue" />
              <h2 className="font-title text-title-md text-yale-blue">
                Upcoming &amp; 1-Hour Follow-up Reminders
              </h2>
            </div>
            <Link
              href="/leads?dueOnly=true"
              className="font-label text-label-md text-yale-blue hover:underline"
            >
              View All Due →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.upcomingFollowUps.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={`/leads/${item.id}`}
                className={`rounded-sm border bg-light-surface-bright p-3.5 transition-colors hover:border-yale-blue ${
                  item.isWithinOneHour
                    ? "border-warning"
                    : item.isOverdue
                    ? "border-light-error"
                    : "border-dust-grey"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-light-on-surface truncate">
                    {item.name}
                  </span>
                  {item.isWithinOneHour ? (
                    <span className="shrink-0 rounded-sm bg-powder-petal px-2 py-0.5 font-mono text-[10px] font-bold text-warning">
                      In &lt; 1 hr
                    </span>
                  ) : item.isOverdue ? (
                    <span className="shrink-0 rounded-sm bg-light-error-container px-2 py-0.5 font-mono text-[10px] font-bold text-light-error">
                      Overdue
                    </span>
                  ) : (
                    <span className="shrink-0 rounded-sm bg-linen px-2 py-0.5 font-mono text-[10px] font-semibold text-yale-blue">
                      Upcoming
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-xs text-light-on-surface-variant">
                  {new Date(item.nextFollowUp).toLocaleString("en-US", {
                    month: "short",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {item.company ? ` · ${item.company}` : ""}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Team Performance (Admin Only) */}
      {user?.role === "admin" && (
        <div className="rounded-md border border-dust-grey bg-light-surface-bright overflow-hidden">
          <div className="px-6 py-4 border-b border-dust-grey flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yale-blue" />
              <h2 className="font-title text-title-lg text-yale-blue">
                Team Assignment &amp; Performance
              </h2>
            </div>
            <Link
              href="/team"
              className="font-label text-label-md text-yale-blue hover:underline"
            >
              View Team &amp; Roles
            </Link>
          </div>
          {data?.agentPerformance?.length ? (
            <div className="p-4 sm:p-0">
              {/* Mobile Cards */}
              <div className="space-y-3 md:hidden">
                {data.agentPerformance.map((member) => {
                  const winRate =
                    member.total > 0
                      ? `${Math.round((member.won / member.total) * 100)}%`
                      : "0%";
                  return (
                    <div
                      key={member.id}
                      className="rounded-sm border border-dust-grey bg-parchment p-3.5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{
                              backgroundColor: member.avatarColor || "#1E4D6B",
                            }}
                          >
                            {member.name?.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-light-on-surface">
                              {member.name}
                            </p>
                            <span className="inline-block rounded-sm bg-linen px-1.5 py-0.5 text-[10px] font-semibold capitalize text-yale-blue">
                              {member.role}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-sm bg-powder-petal px-2.5 py-1 font-mono text-xs font-bold text-light-on-surface">
                          {winRate} Win
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 border-t border-dust-grey pt-2.5 text-center">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                            Assigned
                          </p>
                          <p className="mt-0.5 font-mono text-sm font-bold text-light-on-surface">
                            {member.total}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                            Won
                          </p>
                          <p className="mt-0.5 font-mono text-sm font-bold text-success">
                            {member.won}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-light-on-surface-variant">
                            Win Rate
                          </p>
                          <p className="mt-0.5 font-mono text-sm font-bold text-light-on-surface">
                            {winRate}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-linen border-b border-dust-grey font-label text-label-sm uppercase tracking-wider text-yale-blue">
                      <th className="px-6 py-3">Owner / Rep</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Assigned Leads</th>
                      <th className="px-6 py-3">Converted / Won</th>
                      <th className="px-6 py-3 text-right">Win Rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dust-grey">
                    {data.agentPerformance.map((member) => (
                      <tr key={member.id} className="hover:bg-parchment/60">
                        <td className="px-6 py-3 font-medium text-light-on-surface">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold text-white"
                              style={{
                                backgroundColor: member.avatarColor || "#1E4D6B",
                              }}
                            >
                              {member.name?.charAt(0).toUpperCase()}
                            </span>
                            {member.name}
                          </div>
                        </td>
                        <td className="px-6 py-3 capitalize text-light-on-surface-variant">
                          {member.role}
                        </td>
                        <td className="px-6 py-3 font-mono font-semibold text-light-on-surface tabular-nums">
                          {member.total}
                        </td>
                        <td className="px-6 py-3 font-mono text-success font-semibold tabular-nums">
                          {member.won}
                        </td>
                        <td className="px-6 py-3 text-right font-mono font-semibold text-yale-blue tabular-nums">
                          {member.total > 0
                            ? `${Math.round((member.won / member.total) * 100)}%`
                            : "0%"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="p-6 text-sm text-light-on-surface-variant">
              Assign leads to team members to track performance here.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
