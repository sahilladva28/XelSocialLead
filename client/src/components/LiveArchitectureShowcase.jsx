"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Database,
  GitBranch,
  Kanban,
  Mail,
  Pause,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import PlatformIcon from "@/components/PlatformIcon";

const INGESTION_SOURCES = [
  {
    id: "meta",
    name: "Meta & IG Lead Ads",
    protocol: "Graph Webhook · JSON",
    rate: "+42 / hr",
    leadSample: {
      lead: "Aarav Mehta",
      company: "CloudScale SaaS",
      channel: "Instagram Reels Form",
      score: 97,
      assignee: "Priya S.",
      mailTemplate: "Welcome_Social_Demo_v2",
      stage: "Qualified",
      dealValue: "$14,200",
    },
  },
  {
    id: "google-ads",
    name: "Google Search Ads",
    protocol: "Lead Form Extension",
    rate: "+28 / hr",
    leadSample: {
      lead: "Rohan Kapoor",
      company: "FinEdge Payments",
      channel: "Google High-Intent Search",
      score: 95,
      assignee: "Vikram R.",
      mailTemplate: "Instant_Pricing_Quote",
      stage: "Proposal Sent",
      dealValue: "$22,500",
    },
  },
  {
    id: "linkedin",
    name: "LinkedIn Lead Gen",
    protocol: "Sponsored Form Sync",
    rate: "+19 / hr",
    leadSample: {
      lead: "Sana Javed",
      company: "Apex Retail Group",
      channel: "LinkedIn Executive Ad",
      score: 93,
      assignee: "Ananya K.",
      mailTemplate: "B2B_Case_Study_Drip",
      stage: "Demo Booked",
      dealValue: "$31,000",
    },
  },
  {
    id: "whatsapp",
    name: "WhatsApp Cloud API",
    protocol: "Live Message Stream",
    rate: "+35 / hr",
    leadSample: {
      lead: "Kabir Verma",
      company: "NovaReach Studio",
      channel: "WhatsApp Click-to-Chat",
      score: 91,
      assignee: "Dev M.",
      mailTemplate: "WhatsApp_Recap_Mail",
      stage: "Contacted",
      dealValue: "$9,800",
    },
  },
  {
    id: "website",
    name: "Website & Typeform",
    protocol: "Embed JS / Webhook",
    rate: "+24 / hr",
    leadSample: {
      lead: "Meera Nair",
      company: "PulseCommerce",
      channel: "Pricing Interactive Form",
      score: 89,
      assignee: "Priya S.",
      mailTemplate: "Sandbox_Onboarding_Mail",
      stage: "New Lead",
      dealValue: "$12,400",
    },
  },
  {
    id: "rest-api",
    name: "REST API & Partners",
    protocol: "x-api-key · CSV / Zapier",
    rate: "+16 / hr",
    leadSample: {
      lead: "Daniel Brooks",
      company: "ScaleWave Digital",
      channel: "Partner Referral API",
      score: 94,
      assignee: "Vikram R.",
      mailTemplate: "Partner_Attributed_Intro",
      stage: "Qualified",
      dealValue: "$18,600",
    },
  },
];

const PIPELINE_STAGES = [
  {
    id: "ingest",
    step: "01",
    title: "Capture & Normalize",
    detail: "280ms schema parse + UTM extraction",
    icon: Zap,
  },
  {
    id: "dedupe",
    step: "02",
    title: "Dedupe & AI Score",
    detail: "Phone/email merge + 0–100 intent score",
    icon: ShieldCheck,
  },
  {
    id: "route",
    step: "03",
    title: "Round-Robin & 15m SLA",
    detail: "Assign rep by load + escalation timer",
    icon: GitBranch,
  },
  {
    id: "dispatch",
    step: "04",
    title: "Omnichannel Dispatch",
    detail: "Sync CRM, Mail drip, WhatsApp & ROI",
    icon: Sparkles,
  },
];

const OUTPUT_DESTINATIONS = [
  {
    id: "kanban",
    title: "CRM Lead & Kanban Pipeline",
    desc: "Auto-created card in Visual Pipeline with full social attribution",
    icon: Kanban,
    badge: "Synced",
  },
  {
    id: "mail",
    title: "Automated SMTP Mail Sequence",
    desc: "Personalized welcome email & pricing deck dispatched in < 2s",
    icon: Mail,
    badge: "Mail Sent",
  },
  {
    id: "calendar",
    title: "WhatsApp Alert & Calendar Slot",
    desc: "Rep pinged instantly + 15-min SLA follow-up scheduled",
    icon: CalendarClock,
    badge: "15m SLA",
  },
  {
    id: "roi",
    title: "Live Ad & Channel ROI Ledger",
    desc: "CPL, campaign attribution, and deal forecast updated in real time",
    icon: BarChart3,
    badge: "Attributed",
  },
];

export default function LiveArchitectureShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [activeStage, setActiveStage] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [eventsCount, setEventsCount] = useState(1428);
  const [feed, setFeed] = useState(() => [
    {
      uid: "init-1",
      sourceId: "meta",
      sourceName: "Meta & IG Lead Ads",
      lead: "Aarav Mehta",
      company: "CloudScale SaaS",
      assignee: "Priya S.",
      score: 97,
      time: "Just now",
    },
    {
      uid: "init-2",
      sourceId: "google-ads",
      sourceName: "Google Search Ads",
      lead: "Rohan Kapoor",
      company: "FinEdge Payments",
      assignee: "Vikram R.",
      score: 95,
      time: "18s ago",
    },
    {
      uid: "init-3",
      sourceId: "whatsapp",
      sourceName: "WhatsApp Cloud API",
      lead: "Kabir Verma",
      company: "NovaReach Studio",
      assignee: "Dev M.",
      score: 91,
      time: "41s ago",
    },
  ]);

  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const sourceRefs = useRef([]);
  const destRefs = useRef([]);

  const [wires, setWires] = useState({
    width: 0,
    height: 0,
    left: [],
    right: [],
  });

  const activeSource = INGESTION_SOURCES[activeIdx] || INGESTION_SOURCES[0];

  const measureWires = useCallback(() => {
    const canvas = canvasRef.current;
    const engine = engineRef.current;
    if (!canvas || !engine) return;

    const cRect = canvas.getBoundingClientRect();
    const eRect = engine.getBoundingClientRect();
    if (cRect.width < 768) {
      setWires({ width: 0, height: 0, left: [], right: [] });
      return;
    }

    const eLeftX = eRect.left - cRect.left;
    const eRightX = eRect.right - cRect.left;
    const eTopY = eRect.top - cRect.top;
    const eHeight = eRect.height;

    const leftWires = INGESTION_SOURCES.map((_, idx) => {
      const el = sourceRefs.current[idx];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const sx = r.right - cRect.left;
      const sy = r.top + r.height / 2 - cRect.top;
      // Evenly spread input ports along the central portion of the Engine left edge
      const portRatio = (idx + 1) / (INGESTION_SOURCES.length + 1);
      const ey = eTopY + eHeight * (0.18 + portRatio * 0.64);
      const cx1 = sx + (eLeftX - sx) * 0.48;
      const cx2 = sx + (eLeftX - sx) * 0.52;
      return {
        sx,
        sy,
        ex: eLeftX,
        ey,
        d: `M ${sx} ${sy} C ${cx1} ${sy}, ${cx2} ${ey}, ${eLeftX} ${ey}`,
      };
    }).filter(Boolean);

    const rightWires = OUTPUT_DESTINATIONS.map((_, idx) => {
      const el = destRefs.current[idx];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const dx = r.left - cRect.left;
      const dy = r.top + r.height / 2 - cRect.top;
      const portRatio = (idx + 1) / (OUTPUT_DESTINATIONS.length + 1);
      const sy = eTopY + eHeight * (0.2 + portRatio * 0.6);
      const cx1 = eRightX + (dx - eRightX) * 0.48;
      const cx2 = eRightX + (dx - eRightX) * 0.52;
      return {
        sx: eRightX,
        sy,
        dx,
        dy,
        d: `M ${eRightX} ${sy} C ${cx1} ${sy}, ${cx2} ${dy}, ${dx} ${dy}`,
      };
    }).filter(Boolean);

    setWires({
      width: cRect.width,
      height: cRect.height,
      left: leftWires,
      right: rightWires,
    });
  }, []);

  useLayoutEffect(() => {
    measureWires();
    const raf = requestAnimationFrame(measureWires);
    window.addEventListener("resize", measureWires);

    let ro;
    if (typeof ResizeObserver !== "undefined" && canvasRef.current) {
      ro = new ResizeObserver(measureWires);
      ro.observe(canvasRef.current);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measureWires);
      if (ro) ro.disconnect();
    };
  }, [measureWires]);

  const pushEvent = useCallback((idx) => {
    const src = INGESTION_SOURCES[idx];
    setActiveIdx(idx);
    setActiveStage(0);
    setEventsCount((c) => c + 1);
    setFeed((prev) => [
      {
        uid: `${src.id}-${Date.now()}`,
        sourceId: src.id,
        sourceName: src.name,
        lead: src.leadSample.lead,
        company: src.leadSample.company,
        assignee: src.leadSample.assignee,
        score: src.leadSample.score,
        time: "Live · 280ms",
      },
      ...prev.slice(0, 2),
    ]);
  }, []);

  // Animate internal stages sequentially for the active lead packet
  useEffect(() => {
    const t1 = setTimeout(() => setActiveStage(1), 600);
    const t2 = setTimeout(() => setActiveStage(2), 1200);
    const t3 = setTimeout(() => setActiveStage(3), 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [activeIdx, eventsCount]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      pushEvent((activeIdx + 1) % INGESTION_SOURCES.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [isPlaying, activeIdx, pushEvent]);

  return (
    <div className="w-full text-left rounded-md border border-dust-grey bg-parchment overflow-hidden shadow-sm">
      {/* Top Architecture Telemetry Toolbar */}
      <div className="bg-dark-background text-mint-cream px-4 sm:px-6 py-3.5 border-b border-dark-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2.5 rounded-full bg-dark-surface-container border border-dark-outline-variant px-3 py-1 font-mono text-[11px] font-semibold text-fresh-sky">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF5500] opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF5500]" />
            </span>
            LIVE DATA ARCHITECTURE · {eventsCount.toLocaleString()} LEADS ROUTED
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 font-mono text-[11px] text-dark-on-surface-variant">
            <Activity className="h-3.5 w-3.5 text-powder-petal" />
            280ms Ingestion · 0 Duplicates · 99.9% SLA
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => pushEvent((activeIdx + 1) % INGESTION_SOURCES.length)}
            className="inline-flex items-center gap-1.5 rounded-sm bg-powder-petal px-3 py-1.5 font-label text-xs font-semibold text-on-accent hover:opacity-95 cursor-pointer transition-opacity"
          >
            <Plus className="h-3.5 w-3.5" />
            Simulate Lead Event
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-sm border border-dark-outline-variant bg-dark-surface-container px-3 py-1.5 font-label text-xs font-semibold text-mint-cream hover:bg-dark-surface-container-high cursor-pointer transition-colors"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3.5 w-3.5 text-powder-petal" />
                Pause Stream
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-fresh-sky" />
                Resume Stream
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Architecture Canvas */}
      <div className="attio-grid-bg p-4 sm:p-6 lg:p-8">
        {/* Aligned Top Column Header Row */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-12 mb-4 items-center">
          <div className="lg:col-span-3 flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue">
              1. Lead Data Sources
            </span>
            <span className="font-mono text-[10px] text-light-on-surface-variant">
              Click any node
            </span>
          </div>
          <div className="lg:col-span-6 flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue">
              2. Core Routing &amp; AI Engine
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-sm bg-powder-petal px-2.5 py-0.5 font-mono text-[10px] font-bold text-on-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
              Active: {activeSource.name}
            </span>
          </div>
          <div className="lg:col-span-3 flex items-center justify-between px-1">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue">
              3. Live Outputs &amp; Actions
            </span>
            <span className="font-mono text-[10px] text-success font-semibold">
              All Active
            </span>
          </div>
        </div>

        {/* Measured Relative 3-Column Topology + Pixel-Exact SVG Wire Layer */}
        <div
          ref={canvasRef}
          className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center"
        >
          {/* SVG Wire Overlay (Measured exact node ports on desktop) */}
          {wires.width > 0 && (
            <svg
              width={wires.width}
              height={wires.height}
              viewBox={`0 0 ${wires.width} ${wires.height}`}
              className="pointer-events-none absolute inset-0 z-0 hidden lg:block"
              aria-hidden="true"
            >
              {/* Left Source -> Core Engine wires */}
              {wires.left.map((w, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <g key={`l-${idx}`}>
                    <path
                      d={w.d}
                      fill="none"
                      stroke={isActive ? "#1E4D6B" : "#A6C8E2"}
                      strokeWidth={isActive ? 2.5 : 1.4}
                      className={isActive ? "arch-flow-line" : ""}
                      opacity={isActive ? 1 : 0.65}
                    />
                    {/* Source & Engine Port Pins */}
                    <circle
                      cx={w.sx}
                      cy={w.sy}
                      r={isActive ? 4.5 : 3}
                      fill={isActive ? "#FF5500" : "#FAF8F2"}
                      stroke={isActive ? "#132D42" : "#619DC6"}
                      strokeWidth="1.5"
                    />
                    <circle
                      cx={w.ex}
                      cy={w.ey}
                      r={isActive ? 4 : 2.5}
                      fill={isActive ? "#F4BAA3" : "#1E4D6B"}
                    />
                    {isActive && (
                      <circle r="4.5" fill="#FF5500">
                        <animateMotion
                          dur="1.0s"
                          repeatCount="indefinite"
                          path={w.d}
                        />
                      </circle>
                    )}
                  </g>
                );
              })}

              {/* Core Engine -> Right Output wires */}
              {wires.right.map((w, idx) => {
                const isHighlighted = activeStage === 3 || idx === activeStage;
                return (
                  <g key={`r-${idx}`}>
                    <path
                      d={w.d}
                      fill="none"
                      stroke={isHighlighted ? "#1E4D6B" : "#A6C8E2"}
                      strokeWidth={isHighlighted ? 2.4 : 1.5}
                      className="arch-flow-line"
                      opacity={isHighlighted ? 1 : 0.75}
                    />
                    <circle
                      cx={w.sx}
                      cy={w.sy}
                      r={3.5}
                      fill="#F4BAA3"
                    />
                    <circle
                      cx={w.dx}
                      cy={w.dy}
                      r={isHighlighted ? 4.5 : 3}
                      fill={isHighlighted ? "#FF5500" : "#FAF8F2"}
                      stroke="#1E4D6B"
                      strokeWidth="1.5"
                    />
                    <circle
                      r="4"
                      fill={idx % 2 === 0 ? "#FF5500" : "#619DC6"}
                    >
                      <animateMotion
                        dur={`${1.0 + idx * 0.14}s`}
                        repeatCount="indefinite"
                        path={w.d}
                      />
                    </circle>
                  </g>
                );
              })}
            </svg>
          )}

          {/* ZONE 1: 6 INGESTION SOURCES */}
          <div className="relative z-10 lg:col-span-3 flex flex-col gap-2.5">
            <div className="flex lg:hidden items-center justify-between px-1 pb-1">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue">
                1. Lead Data Sources
              </span>
              <span className="font-mono text-[10px] text-light-on-surface-variant">
                Click any node
              </span>
            </div>

            {INGESTION_SOURCES.map((src, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={src.id}
                  ref={(el) => {
                    sourceRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => pushEvent(idx)}
                  className={`w-full text-left rounded-sm border p-3 flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                    isActive
                      ? "border-yale-blue bg-light-surface-bright ring-2 ring-yale-blue/25 shadow-sm"
                      : "border-dust-grey bg-light-surface-bright hover:border-yale-blue/60"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-dust-grey bg-parchment p-1.5">
                      <PlatformIcon platform={src.id} className="h-5 w-5" />
                      {isActive && (
                        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#FF5500] ring-2 ring-white" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-title text-xs font-bold text-light-on-surface">
                        {src.name}
                      </p>
                      <p className="truncate font-mono text-[10px] text-light-on-surface-variant">
                        {src.protocol}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-sm px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      isActive
                        ? "bg-yale-blue text-white"
                        : "bg-linen text-yale-blue"
                    }`}
                  >
                    {src.rate}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ZONE 2: CORE XELSOCIALLEAD ROUTING ENGINE */}
          <div className="relative z-10 lg:col-span-6">
            <div className="flex lg:hidden items-center justify-between px-1 pb-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue">
                2. Core Routing &amp; AI Engine
              </span>
              <span className="rounded-sm bg-powder-petal px-2 py-0.5 font-mono text-[10px] font-bold text-on-accent">
                {activeSource.name}
              </span>
            </div>

            <div
              ref={engineRef}
              className="rounded-md border border-dark-outline bg-dark-background text-mint-cream p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-md"
            >
              {/* Engine Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-outline-variant pb-3.5">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/logo-light.png"
                    alt="XelSocialLead"
                    className="h-6 w-auto object-contain"
                  />
                  <span className="rounded-sm bg-dark-surface-container border border-dark-outline-variant px-2 py-0.5 font-mono text-[10px] text-fresh-sky">
                    CORE BUS · STEP 0{activeStage + 1}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-powder-petal">
                  <Database className="h-3.5 w-3.5" />
                  MongoDB Atlas Synced
                </span>
              </div>

              {/* 4 Pipeline Processing Steps (2x2 clean grid on desktop, crisp progression) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PIPELINE_STAGES.map((st, sIdx) => {
                  const Icon = st.icon;
                  const isStepActive = sIdx === activeStage;
                  const isCompleted = sIdx < activeStage;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-sm border px-3 py-2.5 flex items-center justify-between gap-2 transition-all ${
                        isStepActive
                          ? "border-[#FF5500] bg-dark-surface-container-high shadow-xs"
                          : "border-dark-outline-variant bg-dark-surface-container"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-sm font-mono text-[11px] font-bold transition-colors ${
                            isStepActive
                              ? "bg-[#FF5500] text-white"
                              : "bg-yale-blue text-powder-petal"
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="font-label text-xs font-semibold text-mint-cream truncate">
                            {st.step}. {st.title}
                          </p>
                          <p className="font-body text-[11px] text-fresh-sky/85 truncate">
                            {st.detail}
                          </p>
                        </div>
                      </div>
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          isStepActive
                            ? "text-[#FF5500]"
                            : isCompleted
                            ? "text-[#4ADE80]"
                            : "text-fresh-sky/50"
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Live Packet Inspector */}
              <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container-lowest p-3.5 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10.5px] text-fresh-sky">
                  <span className="inline-flex items-center gap-1.5">
                    <PlatformIcon platform={activeSource.id} className="h-3.5 w-3.5" />
                    LIVE STREAMING PACKET · {activeSource.name.toUpperCase()}
                  </span>
                  <span className="rounded-sm bg-dark-surface-container px-2 py-0.5 text-powder-petal font-bold">
                    Fit Score {activeSource.leadSample.score}/100
                  </span>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-dark-on-surface-variant">
{`{
  "source": "${activeSource.leadSample.channel}",
  "lead": "${activeSource.leadSample.lead} (${activeSource.leadSample.company})",
  "assignedTo": "${activeSource.leadSample.assignee}",
  "mailSequence": "${activeSource.leadSample.mailTemplate}",
  "pipelineStage": "${activeSource.leadSample.stage}",
  "dealValue": "${activeSource.leadSample.dealValue}"
}`}
                </pre>
              </div>
            </div>
          </div>

          {/* ZONE 3: 4 AUTOMATED OUTPUT DESTINATIONS */}
          <div className="relative z-10 lg:col-span-3 flex flex-col gap-3">
            <div className="flex lg:hidden items-center justify-between px-1 pb-1">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue">
                3. Live Outputs &amp; Actions
              </span>
              <span className="font-mono text-[10px] text-success font-semibold">
                All Active
              </span>
            </div>

            {OUTPUT_DESTINATIONS.map((dest, idx) => {
              const Icon = dest.icon;
              const isFiring = activeStage === 3 || activeStage === idx;
              const badgeCls =
                idx === 0
                  ? "bg-powder-petal text-on-accent"
                  : idx === 1
                  ? "bg-[#E6F4EC] text-success"
                  : idx === 2
                  ? "bg-almond-silk text-on-accent"
                  : "bg-yale-blue text-white";
              return (
                <div
                  key={dest.id}
                  ref={(el) => {
                    destRefs.current[idx] = el;
                  }}
                  className={`rounded-sm border bg-light-surface-bright p-3.5 flex flex-col gap-2 transition-all ${
                    isFiring
                      ? "border-yale-blue ring-1 ring-yale-blue/20 shadow-xs"
                      : "border-dust-grey"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-linen border border-dust-grey text-yale-blue">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span
                      className={`rounded-sm px-2 py-0.5 font-mono text-[10px] font-bold ${badgeCls}`}
                    >
                      {dest.badge}
                    </span>
                  </div>
                  <div>
                    <p className="font-title text-xs font-bold text-light-on-surface">
                      {dest.title}
                    </p>
                    <p className="font-body text-[11px] text-light-on-surface-variant mt-0.5 leading-snug">
                      {dest.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Live Arrival Ticker */}
        <div className="mt-6 pt-4 border-t border-dust-grey flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-yale-blue inline-flex items-center gap-1.5">
              <ArrowRight className="h-3.5 w-3.5 text-[#FF5500]" />
              Recent Real-Time Lead Captures Flowing Through Pipeline
            </span>
            <span className="font-mono text-[10px] text-light-on-surface-variant hidden sm:inline">
              Source → AI Score → Owner → Mail Drip
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {feed.map((item, i) => (
              <div
                key={item.uid}
                className={`rounded-sm border px-3 py-2.5 flex items-center justify-between gap-2.5 ${
                  i === 0
                    ? "border-yale-blue bg-light-surface-bright shadow-2xs"
                    : "border-dust-grey bg-linen/70"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-7 w-7 shrink-0 rounded-sm border border-dust-grey bg-parchment flex items-center justify-center p-1">
                    <PlatformIcon platform={item.sourceId} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-label text-xs font-bold text-light-on-surface">
                      {item.lead} · {item.company}
                    </p>
                    <p className="truncate font-mono text-[10px] text-light-on-surface-variant">
                      {item.sourceName} → {item.assignee}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 rounded-sm bg-powder-petal/60 px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-accent">
                  {item.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
