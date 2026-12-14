"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  Kanban,
  Mail,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import PlatformIcon from "@/components/PlatformIcon";

/* -------------------------------------------------------------------------- */
/* 1. Top Scroll Progress Bar + Back-to-Top Pill                              */
/* -------------------------------------------------------------------------- */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setProgress(pct);
      setShowTop(scrollTop > 600);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div
        className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none"
        aria-hidden="true"
      >
        <div
          className="h-full bg-gradient-to-r from-yale-blue via-vibrant-blue to-[#FF5500] transition-[width] duration-75"
          style={{ width: `${progress}%` }}
        />
      </div>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-1.5 rounded-full border border-dust-grey bg-dark-background/95 px-3.5 py-2 font-mono text-[11px] font-semibold text-mint-cream shadow-lg hover:bg-yale-blue cursor-pointer transition-all"
        >
          <ArrowUp className="h-3.5 w-3.5 text-powder-petal" />
          <span className="hidden sm:inline">{Math.round(progress)}%</span>
        </button>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Scroll-Triggered Reveal Wrapper                                         */
/* -------------------------------------------------------------------------- */
export function ScrollReveal({ children, className = "", delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return undefined;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`scroll-reveal ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Continuous Omnichannel Social & Mail Event Marquee                      */
/* -------------------------------------------------------------------------- */
const MARQUEE_EVENTS = [
  {
    icon: "meta",
    title: "Meta IG Reels Form",
    detail: "Captured Aarav M. → Routed in 280ms",
    tag: "SCORE 98",
  },
  {
    icon: "linkedin",
    title: "LinkedIn Lead Gen",
    detail: "B2B Lead Synced → Welcome Mail Sent",
    tag: "MAIL OPENED",
  },
  {
    icon: "whatsapp",
    title: "WhatsApp Cloud API",
    detail: "Instant Reply → 15m Rep SLA Active",
    tag: "52s SLA",
  },
  {
    icon: "google-ads",
    title: "Google High-Intent Search",
    detail: "Campaign UTM Mapped → Kanban Stage 2",
    tag: "6.4x ROAS",
  },
  {
    icon: "website",
    title: "Website Pricing Form",
    detail: "Auto-Deduplicated → Demo Slot Booked",
    tag: "CALENDAR SYNC",
  },
  {
    icon: "rest-api",
    title: "Partner Webhook API",
    detail: "180-Day Attribution Locked Automatically",
    tag: "0 DUPES",
  },
];

export function OmnichannelMarquee() {
  const items = [...MARQUEE_EVENTS, ...MARQUEE_EVENTS];

  return (
    <div className="w-full overflow-hidden border-y border-dust-grey bg-dark-background py-3">
      <div className="marquee-track flex items-center gap-4 px-2">
        {items.map((ev, idx) => (
          <div
            key={`${ev.title}-${idx}`}
            className="inline-flex items-center gap-3 rounded-sm border border-dark-outline-variant bg-dark-surface-container px-3.5 py-2 shrink-0"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-parchment p-1">
              <PlatformIcon platform={ev.icon} className="h-4.5 w-4.5" />
            </span>
            <div className="flex items-center gap-2.5 text-xs">
              <span className="font-label font-semibold text-mint-cream">
                {ev.title}
              </span>
              <span className="font-body text-fresh-sky/90">{ev.detail}</span>
              <span className="rounded-sm bg-powder-petal px-1.5 py-0.5 font-mono text-[10px] font-bold text-on-accent">
                {ev.tag}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Dynamic Scroll Storytelling Showcase (Sticky Visual Stage)              */
/* -------------------------------------------------------------------------- */
const JOURNEY_CHAPTERS = [
  {
    id: "capture",
    step: "01",
    label: "MULTI-CHANNEL CAPTURE",
    title: "Every social click, form fill, and DM arrives in 280ms.",
    desc: "Native webhooks ingest Meta & Instagram Lead Ads, LinkedIn forms, Google Search extensions, WhatsApp Cloud chats, and custom website payloads simultaneously — zero CSV downloads.",
    metrics: [
      { k: "Ingestion Latency", v: "280ms" },
      { k: "Native Channels", v: "10+" },
    ],
  },
  {
    id: "score",
    step: "02",
    label: "AI DEDUPE & SCORING",
    title: "Clean, enriched lead profiles with zero duplicates.",
    desc: "When the same buyer clicks your Instagram ad and later submits a web form, XelSocialLead merges their history automatically and computes a real-time 0–100 conversion score.",
    metrics: [
      { k: "Duplicate Rate", v: "0%" },
      { k: "Auto-Enriched Fields", v: "14+" },
    ],
  },
  {
    id: "mail",
    step: "03",
    label: "MAIL DRIP & WHATSAPP SLA",
    title: "Automated welcome emails & 15-minute rep follow-ups.",
    desc: "The instant a lead arrives, branded SMTP email sequences fire with open/reply tracking, WhatsApp confirmation goes out, and a 15-minute round-robin SLA timer holds your team accountable.",
    metrics: [
      { k: "Avg Mail Open Rate", v: "68.7%" },
      { k: "SLA Compliance", v: "99.4%" },
    ],
  },
  {
    id: "roi",
    step: "04",
    label: "PIPELINE CLOSE & ROAS",
    title: "Visual Kanban deals tied directly to campaign ROI.",
    desc: "Track every deal from New Lead to Closed Won on an interactive board, schedule callbacks on the 4-view Calendar, and see exact revenue return per social ad and mail campaign.",
    metrics: [
      { k: "Blended ROAS", v: "6.4x" },
      { k: "Deal Velocity Lift", v: "2.4x" },
    ],
  },
];

export function ScrollJourneyShowcase() {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step-idx"));
            if (!Number.isNaN(idx)) setActiveStep(idx);
          }
        }
      },
      { threshold: 0.45, rootMargin: "-15% 0px -30% 0px" }
    );

    for (const el of stepRefs.current) {
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, []);

  const current = JOURNEY_CHAPTERS[activeStep] || JOURNEY_CHAPTERS[0];

  return (
    <section
      id="dynamic-journey"
      className="bg-parchment border-b border-dust-grey py-18"
    >
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10">
        <div className="max-w-3xl mb-12">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
            SCROLL-SYNCED PRODUCT WALKTHROUGH
          </span>
          <h2 className="font-headline text-headline-lg text-light-on-surface mt-2">
            Scroll through the live lifecycle of every social &amp; mail lead.
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            As you scroll down or click a stage below, watch how XelSocialLead captures, scores, nurtures, and closes revenue.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Scrollable Narrative Chapters */}
          <div className="lg:col-span-5 space-y-5">
            {JOURNEY_CHAPTERS.map((ch, idx) => {
              const isActive = idx === activeStep;
              return (
                <div
                  key={ch.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  data-step-idx={idx}
                  onClick={() => setActiveStep(idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveStep(idx);
                    }
                  }}
                  className={`rounded-md border p-6 transition-all cursor-pointer ${
                    isActive
                      ? "border-yale-blue bg-light-surface-bright shadow-sm ring-2 ring-yale-blue/15"
                      : "border-dust-grey bg-linen/55 opacity-75 hover:opacity-100 hover:bg-light-surface-bright"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-yale-blue">
                      STAGE {ch.step} · {ch.label}
                    </span>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-powder-petal px-2 py-0.5 font-mono text-[10px] font-bold text-on-accent">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF5500]" />
                        VIEWING
                      </span>
                    )}
                  </div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    {ch.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant mt-2 leading-relaxed">
                    {ch.desc}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5 mt-4 pt-3 border-t border-dust-grey/60">
                    {ch.metrics.map((m) => (
                      <div key={m.k} className="rounded-sm bg-parchment px-3 py-2 border border-dust-grey/70">
                        <span className="block font-label text-[10px] uppercase text-light-on-surface-variant">
                          {m.k}
                        </span>
                        <span className="font-mono text-sm font-bold text-yale-blue">
                          {m.v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky Live Visual Telemetry Stage */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="rounded-md border border-dark-outline bg-dark-background text-mint-cream overflow-hidden shadow-lg">
              {/* Stage Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-outline-variant bg-dark-surface-container px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5500]" />
                  <span className="font-mono text-xs font-bold text-fresh-sky">
                    LIVE STAGE {current.step} PREVIEW · {current.label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  {JOURNEY_CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setActiveStep(idx)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeStep
                          ? "w-6 bg-powder-petal"
                          : "w-2 bg-dark-outline-variant hover:bg-fresh-sky"
                      }`}
                      aria-label={`Jump to stage ${ch.step}`}
                    />
                  ))}
                </div>
              </div>

              {/* Dynamic Visual Body */}
              <div className="p-6 min-h-[420px] flex flex-col justify-between gap-5">
                {activeStep === 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-headline text-title-lg text-mint-cream">
                        Omnichannel Webhook Stream
                      </h4>
                      <span className="rounded-sm bg-powder-petal px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-accent">
                        280ms P95
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { p: "meta", name: "Instagram Reels Form", meta: "POST /webhooks/meta · 200 OK" },
                        { p: "google-ads", name: "Google Search Ads", meta: "POST /webhooks/google · 200 OK" },
                        { p: "linkedin", name: "LinkedIn Executive Ad", meta: "POST /webhooks/linkedin · 200 OK" },
                        { p: "whatsapp", name: "WhatsApp Cloud API", meta: "Incoming Chat · Verified" },
                      ].map((row) => (
                        <div
                          key={row.name}
                          className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-3.5 flex items-center gap-3"
                        >
                          <div className="h-9 w-9 shrink-0 rounded-sm bg-parchment flex items-center justify-center p-1.5">
                            <PlatformIcon platform={row.p} className="h-5 w-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-label text-xs font-bold text-mint-cream truncate">
                              {row.name}
                            </p>
                            <p className="font-mono text-[10px] text-fresh-sky truncate">
                              {row.meta}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container-lowest p-4 font-mono text-xs text-fresh-sky space-y-1">
                      <p className="text-powder-petal">❯ Incoming Social Webhook Verified</p>
                      <p>{"{ lead: 'Aarav Mehta', utm_source: 'ig_reels_q4', email: 'aarav@cloudscale.io' }"}</p>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-headline text-title-lg text-mint-cream">
                        Unified Lead Profile &amp; AI Intent Engine
                      </h4>
                      <span className="rounded-sm bg-fresh-sky px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-accent">
                        SCORE: 98 / 100
                      </span>
                    </div>
                    <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="font-title text-base font-bold text-mint-cream">
                            Aarav Mehta · VP Engineering
                          </p>
                          <p className="font-mono text-xs text-fresh-sky">
                            CloudScale SaaS (50–200 employees) · +91 98765 43210
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-sm bg-[#E6F4EC] px-2 py-1 font-mono text-[11px] font-bold text-success">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Merged 2 Touchpoints
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-dark-outline-variant text-center">
                        <div className="rounded-sm bg-dark-surface-container-low p-2.5">
                          <span className="block font-mono text-[10px] text-fresh-sky">SOURCE 1</span>
                          <span className="font-label text-xs font-bold">IG Reels Ad</span>
                        </div>
                        <div className="rounded-sm bg-dark-surface-container-low p-2.5">
                          <span className="block font-mono text-[10px] text-fresh-sky">SOURCE 2</span>
                          <span className="font-label text-xs font-bold">Pricing Form</span>
                        </div>
                        <div className="rounded-sm bg-dark-surface-container-low p-2.5">
                          <span className="block font-mono text-[10px] text-powder-petal">ASSIGNED</span>
                          <span className="font-label text-xs font-bold">Priya S. (52s)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-headline text-title-lg text-mint-cream">
                        Automated SMTP Mail &amp; WhatsApp SLA Execution
                      </h4>
                      <span className="rounded-sm bg-powder-petal px-2.5 py-0.5 font-mono text-[11px] font-bold text-on-accent">
                        OPENED 3X
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-3.5 flex items-start gap-3">
                        <Mail className="h-5 w-5 text-[#FF5500] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-label text-xs font-bold text-mint-cream">
                              Step 1: Instant Welcome Mail Sent
                            </p>
                            <span className="font-mono text-[10px] text-fresh-sky">t + 2s</span>
                          </div>
                          <p className="font-body text-xs text-dark-on-surface-variant mt-0.5">
                            &ldquo;Hi Aarav, here is your custom XelSocialLead demo link &amp; growth deck...&rdquo;
                          </p>
                        </div>
                      </div>
                      <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-3.5 flex items-start gap-3">
                        <MessageSquare className="h-5 w-5 text-fresh-sky shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-label text-xs font-bold text-mint-cream">
                              Step 2: WhatsApp Cloud Ping Delivered
                            </p>
                            <span className="font-mono text-[10px] text-fresh-sky">t + 14s</span>
                          </div>
                          <p className="font-body text-xs text-dark-on-surface-variant mt-0.5">
                            Confirmed discovery slot for Tomorrow 10:30 AM with Priya S.
                          </p>
                        </div>
                      </div>
                      <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-3.5 flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 font-label text-xs font-semibold text-mint-cream">
                          <CalendarClock className="h-4 w-4 text-powder-petal" />
                          15-Minute Team SLA Timer Satisfied
                        </span>
                        <span className="font-mono text-xs font-bold text-[#4ADE80]">
                          First Reply: 52s
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 3 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-headline text-title-lg text-mint-cream">
                        Visual Pipeline &amp; Attribution Revenue
                      </h4>
                      <span className="rounded-sm bg-[#E6F4EC] px-2.5 py-0.5 font-mono text-[11px] font-bold text-success">
                        6.4x ROAS
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { stage: "Qualified", count: "42 Deals", val: "$64k" },
                        { stage: "Proposal Sent", count: "24 Deals", val: "$48k" },
                        { stage: "Closed Won", count: "18 Deals", val: "$39k" },
                      ].map((col) => (
                        <div
                          key={col.stage}
                          className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-3"
                        >
                          <span className="font-mono text-[10px] text-fresh-sky uppercase">
                            {col.stage}
                          </span>
                          <p className="font-headline text-lg font-bold text-mint-cream mt-1">
                            {col.val}
                          </p>
                          <p className="font-mono text-[11px] text-powder-petal">
                            {col.count}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-4 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <TrendingUp className="h-5 w-5 text-[#FF5500]" />
                        <div>
                          <p className="font-label text-xs font-bold text-mint-cream">
                            Multi-Touch Revenue Attribution Synced
                          </p>
                          <p className="font-body text-xs text-fresh-sky">
                            Meta Reels (48%) · SMTP Mail Drip (34%) · Partner Lock (18%)
                          </p>
                        </div>
                      </div>
                      <Kanban className="h-5 w-5 text-fresh-sky" />
                    </div>
                  </div>
                )}

                {/* Bottom Stage Navigator */}
                <div className="pt-3 border-t border-dark-outline-variant flex items-center justify-between font-mono text-[11px] text-fresh-sky">
                  <span>Interactive Stage {activeStep + 1} of 4</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStep((s) => (s + 3) % JOURNEY_CHAPTERS.length)
                      }
                      className="rounded-sm border border-dark-outline-variant px-2.5 py-1 hover:bg-dark-surface-container cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveStep((s) => (s + 1) % JOURNEY_CHAPTERS.length)
                      }
                      className="rounded-sm bg-powder-petal px-2.5 py-1 font-bold text-on-accent hover:opacity-95 cursor-pointer"
                    >
                      Next Stage →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Live Mail Drip + Social Sequence Simulator                              */
/* -------------------------------------------------------------------------- */
const SIMULATOR_PRESETS = {
  meta: {
    label: "Meta / IG Ad Lead",
    iconId: "meta",
    lead: "Aarav Mehta · CloudScale",
    subject: "Welcome to XelSocialLead — Your Live Sandbox & Growth Guide",
    openRate: "71.4%",
    replyRate: "24.8%",
    steps: [
      { t: "0.2s", ch: "Webhook", action: "Captured Instagram Reels Instant Form + UTM campaign" },
      { t: "2.0s", ch: "Mail SMTP", action: "Sent personalized Welcome Email with interactive pricing PDF" },
      { t: "15s", ch: "WhatsApp", action: "Delivered WhatsApp Cloud greeting & rep intro card" },
      { t: "Day 2", ch: "Mail Follow-Up", action: "Auto-triggered Case Study Mail (Detected 3x pricing clicks)" },
    ],
  },
  linkedin: {
    label: "LinkedIn B2B Form",
    iconId: "linkedin",
    lead: "Sana Javed · Apex Retail",
    subject: "Scaling your multi-channel lead SLA below 60 seconds",
    openRate: "64.9%",
    replyRate: "19.2%",
    steps: [
      { t: "0.3s", ch: "LinkedIn Sync", action: "Ingested VP-level Lead Gen Form & enriched domain" },
      { t: "1.8s", ch: "Mail SMTP", action: "Sent tailored B2B ROI Deck from rep's custom domain" },
      { t: "45s", ch: "Team Alert", action: "Assigned to Enterprise AE + added tomorrow follow-up slot" },
      { t: "Day 3", ch: "Mail Breakup", action: "Scheduled 15-min calendar booking reminder automatically" },
    ],
  },
  whatsapp: {
    label: "WhatsApp Cloud Inquiry",
    iconId: "whatsapp",
    lead: "Kabir Verma · NovaReach",
    subject: "Recap of our WhatsApp chat + setup checklist",
    openRate: "88.2%",
    replyRate: "38.5%",
    steps: [
      { t: "0.1s", ch: "WhatsApp API", action: "Captured live chat inquiry & matched existing CRM lead" },
      { t: "4.0s", ch: "Auto Reply", action: "Sent instant slot picker & qualified budget tier" },
      { t: "12s", ch: "Mail Summary", action: "Emailed conversation transcript & setup checklist via SMTP" },
      { t: "Day 1", ch: "Calendar", action: "Demo meeting confirmed & synced to team Calendar view" },
    ],
  },
};

export function LiveMailAndSocialStudio() {
  const [presetKey, setPresetKey] = useState("meta");
  const [executedSteps, setExecutedSteps] = useState(4);
  const [running, setRunning] = useState(false);

  const preset = SIMULATOR_PRESETS[presetKey];

  const handleReplay = () => {
    setRunning(true);
    setExecutedSteps(1);
    setTimeout(() => setExecutedSteps(2), 450);
    setTimeout(() => setExecutedSteps(3), 950);
    setTimeout(() => {
      setExecutedSteps(4);
      setRunning(false);
    }, 1450);
  };

  return (
    <section
      id="mail-studio"
      className="bg-light-surface-bright border-b border-dust-grey py-16"
    >
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
              OMNICHANNEL MAIL + SOCIAL SEQUENCE SIMULATOR
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface mt-2">
              Test automated email drips &amp; instant social replies live.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              Select a social lead trigger below and run the live sequence to see how XelSocialLead orchestrates SMTP emails, WhatsApp pings, and calendar bookings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Object.entries(SIMULATOR_PRESETS).map(([key, item]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setPresetKey(key);
                  setExecutedSteps(4);
                }}
                className={`inline-flex items-center gap-2 rounded-sm px-3.5 py-2 font-label text-xs font-semibold cursor-pointer transition-colors ${
                  presetKey === key
                    ? "bg-yale-blue text-white"
                    : "bg-linen border border-dust-grey text-light-on-surface hover:bg-powder-petal"
                }`}
              >
                <PlatformIcon platform={item.iconId} className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive Sequence Execution Timeline */}
          <div className="lg:col-span-7 rounded-md border border-dust-grey bg-parchment p-6 flex flex-col justify-between gap-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dust-grey pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-light-surface-bright border border-dust-grey p-1">
                  <PlatformIcon platform={preset.iconId} className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-title text-sm font-bold text-light-on-surface">
                    {preset.lead}
                  </p>
                  <p className="font-mono text-[11px] text-yale-blue">
                    Automated Mail + Social Playbook
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={running}
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue px-3.5 py-1.5 font-label text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                {running ? (
                  <>
                    <RotateCcw className="h-3.5 w-3.5 animate-spin" />
                    Running Sequence...
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Run Live Sequence
                  </>
                )}
              </button>
            </div>

            <div className="space-y-3">
              {preset.steps.map((st, idx) => {
                const done = idx < executedSteps;
                return (
                  <div
                    key={st.t}
                    className={`rounded-sm border p-3.5 flex items-center justify-between gap-3 transition-all ${
                      done
                        ? "border-yale-blue/40 bg-light-surface-bright shadow-2xs"
                        : "border-dust-grey bg-linen/40 opacity-45"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`rounded-sm px-2 py-1 font-mono text-[11px] font-bold shrink-0 ${
                          done
                            ? "bg-powder-petal text-on-accent"
                            : "bg-linen text-light-on-surface-variant"
                        }`}
                      >
                        {st.t}
                      </span>
                      <div className="min-w-0">
                        <p className="font-label text-xs font-bold text-yale-blue">
                          {st.ch}
                        </p>
                        <p className="font-body text-xs text-light-on-surface truncate">
                          {st.action}
                        </p>
                      </div>
                    </div>
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        done ? "text-success" : "text-dust-grey"
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Live Email Preview & Telemetry */}
          <div className="lg:col-span-5 rounded-md border border-dark-outline bg-dark-background text-mint-cream p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between border-b border-dark-outline-variant pb-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-fresh-sky">
                <Send className="h-3.5 w-3.5 text-[#FF5500]" />
                BRANDED SMTP MAIL PREVIEW
              </span>
              <span className="rounded-sm bg-dark-surface-container px-2 py-0.5 font-mono text-[10px] text-powder-petal">
                DKIM &amp; SPF Verified
              </span>
            </div>

            <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-4 space-y-2.5">
              <p className="font-mono text-[11px] text-fresh-sky">
                <span className="text-dark-on-surface-variant">From:</span> hello@yourcompany.com
              </p>
              <p className="font-mono text-[11px] text-mint-cream font-semibold">
                <span className="text-dark-on-surface-variant font-normal">Subject:</span>{" "}
                {preset.subject}
              </p>
              <div className="border-t border-dark-outline-variant pt-2.5 font-body text-xs text-dark-on-surface-variant leading-relaxed">
                Hi {preset.lead.split(" ")[0]}, thanks for connecting with us via {preset.label}. Your dedicated account specialist has shared our interactive ROI workbook and reserved a priority demo window for you.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                <span className="font-mono text-[10px] text-fresh-sky uppercase">
                  Mail Open Rate
                </span>
                <p className="font-headline text-2xl font-bold text-mint-cream tabular-nums mt-0.5">
                  {preset.openRate}
                </p>
              </div>
              <div className="rounded-sm border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                <span className="font-mono text-[10px] text-powder-petal uppercase">
                  Direct Reply Rate
                </span>
                <p className="font-headline text-2xl font-bold text-powder-petal tabular-nums mt-0.5">
                  {preset.replyRate}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
