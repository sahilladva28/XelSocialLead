"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  CreditCard,
  Globe,
  Kanban,
  KeyRound,
  Lock,
  Mail,
  Megaphone,
  Menu,
  Rocket,
  Route,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  AlertCircle,
} from "lucide-react";
import CrmLogo from "@/components/CrmLogo";
import LiveArchitectureShowcase from "@/components/LiveArchitectureShowcase";
import {
  LiveMailAndSocialStudio,
  OmnichannelMarquee,
  ScrollJourneyShowcase,
  ScrollProgressBar,
  ScrollReveal,
} from "@/components/DynamicScrollExperiences";
import PlatformIcon from "@/components/PlatformIcon";
import PwaInstallButton from "@/components/PwaInstallButton";
import { PRICING_PLANS, getPlanQuote } from "@/lib/pricingPlans";

const BRANCHES = {
  all: {
    title: "All Omnichannel Streams (4)",
    leads: "1,284",
    replies: "418",
    deals: "142",
    ad: "Top Channel: Meta & Instagram Lead Ads ($3.40 CPL)",
  },
  social: {
    title: "Social Ad Channels",
    leads: "612",
    replies: "204",
    deals: "68",
    ad: "Top Channel: Instagram Reels & Facebook Instant Forms ($2.95 CPL)",
  },
  mail: {
    title: "Email & LinkedIn Outreach",
    leads: "410",
    replies: "136",
    deals: "46",
    ad: "Top Channel: Branded SMTP Mail Sequences (68.7% Open Rate)",
  },
  partners: {
    title: "Partner & Referral Desk",
    leads: "262",
    replies: "78",
    deals: "28",
    ad: "Top Channel: Partner & Affiliate Attribution ($0 Ad Spend)",
  },
};

const CMD_VIEWS = {
  stream: [
    {
      ini: "AM",
      name: "Aarav Mehta · CloudScale SaaS",
      sub: "Meta Lead Ads + Welcome Mail • Rep: Priya S.",
      val: "$14,200",
    },
    {
      ini: "SJ",
      name: "Sana Javed · Apex Retail Group",
      sub: "LinkedIn Lead Form + WhatsApp • Rep: Vikram R.",
      val: "$22,800",
    },
  ],
  pipeline: [
    {
      ini: "PM",
      name: "Proposal & Mail Sequence · 418 Leads",
      sub: "Meta, Google & SMTP Mail • 92% SLA Compliance",
      val: "Stage 3",
    },
    {
      ini: "CW",
      name: "Closed-Won Revenue · 142 Deals",
      sub: "Avg Turnaround: 9 days • 0 SLA Breaches",
      val: "Stage 5",
    },
  ],
  routing: [
    {
      ini: "SM",
      name: "Social Inbound Desk · Round-Robin Active",
      sub: "6 Reps Online • 52s Avg First Response",
      val: "100%",
    },
    {
      ini: "EM",
      name: "Email & Partner Desk · Auto-Dedupe On",
      sub: "4 Reps Online • Instant SMTP Follow-Up Active",
      val: "100%",
    },
  ],
};

const ASK_PRESETS = {
  social: {
    q: "Score Meta & Instagram social leads & trigger welcome mail",
    lat: "3 commands · 0.4s",
    trace: [
      {
        text: '❯ fetch-leads --source "meta,instagram" --status new',
        cls: "text-dark-on-surface",
      },
      {
        text: "  ↳ Found 48 fresh social leads (19 high-intent)",
        cls: "text-sky-cyan",
      },
      {
        text: "❯ send-mail-sequence --template warm-social-intro",
        cls: "text-dark-on-surface",
      },
      {
        text: "  ↳ Triggered personalized SMTP mail + assigned top 4 reps",
        cls: "text-ice-mint",
      },
    ],
    summary:
      "19 high-intent Meta & IG leads scored 90+ and queued with automated intro emails.",
  },
  mail: {
    q: "Find warm email replies untouched in the last 24 hours",
    lat: "2 commands · 0.3s",
    trace: [
      {
        text: '❯ query-mail --opened ">=3" --replied true --stale 24h',
        cls: "text-dark-on-surface",
      },
      {
        text: "  ↳ Matched 14 hot prospects across Email & LinkedIn forms",
        cls: "text-sky-cyan",
      },
      {
        text: "❯ schedule-callbacks --slot next-available --notify-rep",
        cls: "text-dark-on-surface",
      },
      {
        text: "  ↳ Priority follow-up tasks added to team Calendar",
        cls: "text-ice-mint",
      },
    ],
    summary:
      "14 prospects opened your proposal email 3+ times—follow-up calendar slots are ready.",
  },
  sla: {
    q: "Audit 15-minute SLA compliance across all social & mail channels",
    lat: "3 commands · 0.2s",
    trace: [
      {
        text: '❯ audit-sla --window "last-24h" --threshold 15m',
        cls: "text-dark-on-surface",
      },
      {
        text: "  ↳ Audited 312 incoming Meta, Google, Mail & WhatsApp leads",
        cls: "text-sky-cyan",
      },
      {
        text: "❯ compute-avg-response --group-by channel",
        cls: "text-dark-on-surface",
      },
      {
        text: "  ↳ Meta: 48s · Mail: 1m 04s · WhatsApp: 39s (0 breaches)",
        cls: "text-ice-mint",
      },
    ],
    summary:
      "100% SLA compliance across all channels with 1m 12s average first response.",
  },
};

const WORKFLOW_NODES = [
  {
    id: "trigger",
    badge: "Trigger",
    badgeBg: "bg-yale-blue text-white",
    step: "Running",
    stepCls: "text-success",
    title: "Social or Mail Lead Created",
    desc: "Meta, IG, LinkedIn, Google, or SMTP",
    statusMsg:
      "Node 1 Active: Webhook Trigger (280ms ingestion from Meta, Google, LinkedIn & Mail)",
  },
  {
    id: "enrich",
    badge: "AI Enrich",
    badgeBg: "bg-powder-petal text-light-on-surface",
    step: "Step 2",
    stepCls: "text-yale-blue",
    title: "Deduplicate & Score Intent",
    desc: "Clean profile & engagement signals",
    statusMsg:
      "Node 2 Active: AI Enricher (Zero duplicates, company & channel intent scored)",
  },
  {
    id: "route",
    badge: "If / Else",
    badgeBg: "bg-almond-silk text-light-on-surface",
    step: "Step 3",
    stepCls: "text-yale-blue",
    title: "Round-Robin Team Route",
    desc: "Assign by channel, territory & load",
    statusMsg:
      "Node 3 Active: Smart Channel Router (Weighted Round-Robin across active reps)",
  },
  {
    id: "sequence",
    badge: "Mail + Chat",
    badgeBg: "bg-linen border border-dust-grey text-light-on-surface",
    step: "Step 4",
    stepCls: "text-yale-blue",
    title: "Email + WhatsApp SLA",
    desc: "Instant welcome mail & rep alert",
    statusMsg:
      "Node 4 Active: Mail + WhatsApp SLA (Welcome sequence sent, 15m timer started)",
  },
];

const AI_AGENTS = {
  social: {
    tag: "SOCIAL QUALIFICATION AGENT",
    title: "Capture & qualify social inquiries around the clock.",
    desc: "Responds to Meta Lead Ads, Instagram DMs, LinkedIn forms, and WhatsApp chats instantly—then hands warm leads to your sales team with full context.",
    stat1: "68%",
    stat2: "14 sec",
    steps: [
      [
        "1. Social Lead Captured (Meta Instant Form)",
        "Aarav Mehta · CloudScale SaaS · Campaign: Q4 Growth Demo",
        "280ms",
      ],
      [
        "2. Intent & Company Profile Enriched",
        "Matched work domain, team size (50–200), and budget tier automatically",
        "Scored 98",
      ],
      [
        "3. Rep Handoff & Mail Draft Queued",
        "Routed to Priya S. with instant SMTP welcome mail & WhatsApp ping",
        "Handed Off",
      ],
    ],
  },
  mail: {
    tag: "MAIL & FOLLOW-UP AGENT",
    title: "Send hyper-personalized email sequences & booking reminders.",
    desc: "Drafts context-aware follow-up emails from past call notes, detects link clicks or proposal opens, and keeps your calendar packed with qualified demos.",
    stat1: "68.7%",
    stat2: "1-Click",
    steps: [
      [
        "1. Proposal Open Signal Detected",
        "Sana Javed opened pricing PDF 3 times via branded SMTP tracking",
        "Hot Signal",
      ],
      [
        "2. Branded Follow-Up Mail Drafted",
        "Generated tailored recap email with calendar booking link & ROI sheet",
        "Ready",
      ],
      [
        "3. Calendar Slot & Reminder Synced",
        "Added 15-minute discovery follow-up to the team schedule automatically",
        "Scheduled",
      ],
    ],
  },
  data: {
    tag: "DATA & SLA AGENT",
    title: "Keep every lead clean, deduplicated, and SLA-compliant.",
    desc: "Merges duplicate phone and email records across social ads and web forms, locks partner attribution for 180 days, and escalates untouched leads.",
    stat1: "0 Dupes",
    stat2: "1m 12s",
    steps: [
      [
        "1. Cross-Channel Deduplication",
        "Merged Instagram Lead Ad submission with existing email thread",
        "Merged",
      ],
      [
        "2. 180-Day Partner Attribution Lock",
        "Verified Apex Digital referral timestamp & locked 15% commission",
        "Locked",
      ],
      [
        "3. SLA Escalation Audit",
        "All 24 morning inbound leads contacted within 15-minute team SLA",
        "100% SLA",
      ],
    ],
  },
};

const CASE_STUDIES = {
  enterprise: {
    quote:
      "“Before XelSocialLead, social ad leads sat in spreadsheets for hours. Now every lead receives an instant welcome email, routes in 30 seconds, and our close rate jumped 38%.”",
    ini: "RN",
    author: "Raghavendra Nair",
    role: "VP of Growth, SocialPulse Media (6 Teams · 42 Partners)",
    k1Label: "Lead-to-Deal Conversion Lift",
    k1Val: "+38%",
    k2Label: "Avg First Response Time",
    k2Val: "52 sec",
    k3Label: "Duplicate Lead Records",
    k3Val: "0",
  },
  growth: {
    quote:
      "“Having Meta Ads, Google Search, WhatsApp Cloud, and our automated mail drips flowing into one clean CRM transformed our revenue team overnight.”",
    ini: "MD",
    author: "Meera Deshmukh",
    role: "Head of Revenue, GrowthStack Digital (35 Sales Reps)",
    k1Label: "Monthly Closed Deals",
    k1Val: "2.4x",
    k2Label: "Team Hours Saved / Mo",
    k2Val: "140 hrs",
    k3Label: "Campaign ROAS",
    k3Val: "6.4x",
  },
  boutique: {
    quote:
      "“The 2-hour live sandbox let our team test Meta webhooks, Kanban pipelines, and automated mail follow-ups before we even subscribed.”",
    ini: "DB",
    author: "Daniel Brooks",
    role: "Founder, NovaReach Studio (B2B Lead Agency)",
    k1Label: "Speed-to-Lead Improvement",
    k1Val: "3.8x",
    k2Label: "Setup Time",
    k2Val: "< 10 min",
    k3Label: "Webhook Uptime",
    k3Val: "99.9%",
  },
};

const FAQS = [
  {
    q: "How fast can we connect Meta Lead Ads, Google Ads, LinkedIn, or WhatsApp?",
    a: "Under 5 minutes. Every XelSocialLead workspace includes ready-to-use webhook URLs and native connectors for Meta, Google Ads, LinkedIn, WhatsApp Cloud, website forms, and Zapier.",
  },
  {
    q: "What happens when I launch the 2-Hour Live Sandbox?",
    a: "You receive auto-provisioned Admin credentials for a live XelSocialLead workspace pre-loaded with sample social leads, email campaigns, and Kanban pipelines for 2 hours.",
  },
  {
    q: "Can we white-label the portal with our company domain and SMTP mail?",
    a: "Yes. On the Enterprise plan, you can bind your custom SSL domain (such as portal.yourcompany.com), custom logo, and branded SMTP email senders for your entire team and partners.",
  },
  {
    q: "How does Round-Robin & 15-minute SLA routing work?",
    a: "Incoming leads are matched to the right channel or territory desk (Social, Search, Mail, Partners) and assigned sequentially across active reps, triggering automatic alerts if a lead goes untouched past the SLA window.",
  },
];

const INTEGRATIONS_LIST = [
  { name: "Meta Lead Ads", sub: "FB & IG Instant Forms", iconId: "meta" },
  { name: "Google Ads", sub: "Search & YouTube", iconId: "google-ads" },
  { name: "LinkedIn Ads", sub: "B2B Lead Gen Forms", iconId: "linkedin" },
  { name: "WhatsApp Cloud", sub: "Official API Chat", iconId: "whatsapp" },
  { name: "Website Forms", sub: "HTML / React / Next", iconId: "website" },
  { name: "Partner Portal", sub: "Affiliate Attribution", iconId: "partners" },
  { name: "Zapier & Make", sub: "5,000+ Connected Apps", iconId: "zapier" },
  { name: "Calendly", sub: "Meeting Bookings", iconId: "calendly" },
  { name: "Custom REST API", sub: "JSON Webhook Payload", iconId: "rest-api" },
  { name: "CSV Bulk Import", sub: "Instant Sheet Migration", iconId: "csv-import" },
];

export default function LandingPageClient() {
  const router = useRouter();
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Interactive Stitch states
  const [activeBranch, setActiveBranch] = useState("all");
  const [activeCmd, setActiveCmd] = useState("stream");
  const [activeAsk, setActiveAsk] = useState("social");
  const [askInput, setAskInput] = useState(ASK_PRESETS.social.q);
  const [activeWf, setActiveWf] = useState("trigger");
  const [activeAgent, setActiveAgent] = useState("social");
  const [activeSegment, setActiveSegment] = useState("enterprise");
  const [leadVolume, setLeadVolume] = useState(250);
  const [openFaq, setOpenFaq] = useState(0);

  // Book Demo Modal State
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoForm, setDemoForm] = useState({
    name: "",
    email: "",
    phone: "",
    companyName: "",
  });
  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState("");
  const [demoResult, setDemoResult] = useState(null);

  // Checkout Modal State
  const [checkoutPlanId, setCheckoutPlanId] = useState("");
  const [checkoutForm, setCheckoutForm] = useState({
    name: "",
    email: "",
    phone: "",
    companyName: "",
  });
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [checkoutResult, setCheckoutResult] = useState(null);

  const [copiedField, setCopiedField] = useState("");
  const [autoLoggingIn, setAutoLoggingIn] = useState(false);
  const [savedCredentials, setSavedCredentials] = useState(null);
  const [credentialsModalOpen, setCredentialsModalOpen] = useState(false);

  const saveCredentialsToStorage = (creds) => {
    setSavedCredentials(creds);
    try {
      localStorage.setItem(
        "xelsociallead_saved_credentials",
        JSON.stringify(creds)
      );
    } catch {}
  };

  useEffect(() => {
    const clearIfExpired = () => {
      try {
        const raw = localStorage.getItem("xelsociallead_saved_credentials");
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (parsed?.label === "2-Hour Live Demo" && !parsed?.expiresAt) {
          localStorage.removeItem("xelsociallead_saved_credentials");
          setSavedCredentials(null);
          setCredentialsModalOpen(false);
          return;
        }
        if (parsed?.expiresAt && Date.now() >= Number(parsed.expiresAt)) {
          localStorage.removeItem("xelsociallead_saved_credentials");
          setSavedCredentials(null);
          setCredentialsModalOpen(false);
          return;
        }
        if (parsed?.email && parsed?.password) {
          setSavedCredentials(parsed);
          fetch(
            `/api/public/credentials/check?email=${encodeURIComponent(
              parsed.email
            )}`
          )
            .then((r) => r.json())
            .then((d) => {
              if (d && d.valid === false) {
                localStorage.removeItem("xelsociallead_saved_credentials");
                setSavedCredentials(null);
                setCredentialsModalOpen(false);
              }
            })
            .catch(() => {});
        }
      } catch {}
    };

    clearIfExpired();
    const interval = setInterval(clearIfExpired, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d?.user) setLoggedInUser(d.user);
      })
      .catch(() => {});
  }, []);

  const copyText = (val, key) => {
    navigator.clipboard.writeText(val);
    setCopiedField(key);
    setTimeout(() => setCopiedField(""), 1800);
  };

  const handleBookDemo = async (e) => {
    e.preventDefault();
    setDemoError("");
    setDemoLoading(true);
    try {
      const res = await fetch("/api/public/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(demoForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setDemoError(data.error || "Could not create demo account");
        return;
      }
      setDemoResult(data.credentials);
      saveCredentialsToStorage({
        email: data.credentials.email,
        password: data.credentials.password,
        loginUrl: data.credentials.loginUrl,
        label: "2-Hour Live Demo",
        isDemo: true,
        expiresAt: data.credentials.expiresAt
          ? new Date(data.credentials.expiresAt).getTime()
          : Date.now() + 2 * 60 * 60 * 1000,
      });
    } catch {
      setDemoError("Network error. Please try again.");
    } finally {
      setDemoLoading(false);
    }
  };

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (typeof window !== "undefined" && window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePurchase = async (e) => {
    e.preventDefault();
    setCheckoutError("");
    setCheckoutLoading(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setCheckoutError(
          "Could not load Razorpay Checkout. Please check your connection and try again."
        );
        setCheckoutLoading(false);
        return;
      }

      const orderRes = await fetch("/api/public/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: checkoutForm.name,
          email: checkoutForm.email,
          planId: checkoutPlanId,
          billingCycle,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setCheckoutError(orderData.error || "Could not create Razorpay order");
        setCheckoutLoading(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "XelSocialLead",
        description: `${activeQuote?.plan?.name || "CRM"} Plan (${billingCycle})`,
        order_id: orderData.orderId,
        prefill: {
          name: checkoutForm.name,
          email: checkoutForm.email,
          contact: checkoutForm.phone || undefined,
        },
        theme: { color: "#1E4D6B" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/public/checkout", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: checkoutForm.name,
                email: checkoutForm.email,
                phone: checkoutForm.phone,
                companyName: checkoutForm.companyName,
                planId: checkoutPlanId,
                billingCycle,
                paymentMethod: "razorpay",
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setCheckoutError(
                verifyData.error || "Payment verification failed"
              );
              return;
            }
            setCheckoutResult(verifyData);
            saveCredentialsToStorage({
              email: verifyData.credentials.email,
              password: verifyData.credentials.password,
              loginUrl: verifyData.credentials.loginUrl,
              label: `${verifyData.order?.planName || "Premium"} Plan`,
              transactionId: verifyData.order?.transactionId,
            });
          } catch {
            setCheckoutError("Network error while verifying payment.");
          } finally {
            setCheckoutLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setCheckoutLoading(false);
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setCheckoutError(
          resp?.error?.description || "Payment failed. Please try again."
        );
        setCheckoutLoading(false);
      });

      rzp.open();
    } catch {
      setCheckoutError("Network error. Please try again.");
      setCheckoutLoading(false);
    }
  };

  const handleInstantLogin = async (email, password) => {
    setAutoLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (res.ok) {
        router.push("/dashboard");
        router.refresh();
      } else {
        router.push(`/login?email=${encodeURIComponent(email)}`);
      }
    } catch {
      router.push(`/login?email=${encodeURIComponent(email)}`);
    } finally {
      setAutoLoggingIn(false);
    }
  };

  const activeQuote = checkoutPlanId
    ? getPlanQuote(checkoutPlanId, billingCycle)
    : null;

  const branchData = BRANCHES[activeBranch];
  const cmdRows = CMD_VIEWS[activeCmd];
  const askData = ASK_PRESETS[activeAsk];
  const activeWfNode = WORKFLOW_NODES.find((w) => w.id === activeWf) || WORKFLOW_NODES[0];
  const agentData = AI_AGENTS[activeAgent];
  const segData = CASE_STUDIES[activeSegment];

  const estDeals = Math.round(leadVolume * 12 * 0.27);
  const estRevenue = estDeals * 320;
  const estHours = Math.round(leadVolume * 0.5);

  const planMeta = [
    {
      id: "starter",
      displayName: "Starter",
      summary: "Up to 1,000 leads/mo · 3 team seats · Mail & Social Capture",
      cardClass:
        "bg-light-surface-bright attio-card border border-dust-grey rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md",
      titleClass: "text-light-on-surface",
      priceClass: "text-yale-blue",
      subClass: "text-light-on-surface-variant",
      btnClass:
        "w-full py-2.5 text-center rounded-sm bg-linen border border-dust-grey text-light-on-surface font-label text-label-md hover:bg-powder-petal transition-colors cursor-pointer",
      ctaLabel: "Start with Starter",
    },
    {
      id: "growth",
      displayName: "Growth",
      summary:
        "Unlimited leads · 15 seats · All 7+ Social & Mail Integrations + SLA",
      cardClass:
        "bg-dark-background text-dark-on-surface rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md border border-dark-outline",
      titleClass: "text-dark-on-surface",
      priceClass: "text-dark-on-surface",
      subClass: "text-dark-on-surface-variant",
      btnClass:
        "w-full py-2.5 text-center rounded-sm bg-ice-mint text-dark-on-primary font-label text-label-md hover:bg-sky-cyan transition-colors cursor-pointer",
      ctaLabel: "Choose Growth Plan",
      popular: true,
    },
    {
      id: "enterprise",
      displayName: "Enterprise",
      summary:
        "Unlimited seats & teams · Custom SSL Domain & Branded SMTP Mail",
      cardClass:
        "bg-powder-petal attio-card border border-dust-grey rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md",
      titleClass: "text-light-on-surface",
      priceClass: "text-yale-blue",
      subClass: "text-light-on-surface-variant",
      btnClass:
        "w-full py-2.5 text-center rounded-sm bg-yale-blue text-light-on-primary font-label text-label-md hover:opacity-95 transition-opacity cursor-pointer",
      ctaLabel: "Go Enterprise",
    },
  ];

  const PRODUCT_HUBS = [
    {
      href: "/leads",
      icon: BarChart3,
      badge: "280ms Sync",
      title: "Social Lead Capture",
      desc: "Capture Meta, Instagram, LinkedIn, Google Ads, and WhatsApp leads with auto-deduplication.",
      cta: "Open Lead Capture →",
      bg: "bg-linen",
      badgeCls: "text-yale-blue",
    },
    {
      href: "/campaigns",
      icon: Mail,
      badge: "68.7% Open",
      title: "Mail & Social Hub",
      desc: "Run automated SMTP email drips, Instagram callbacks, and WhatsApp broadcasts from one view.",
      cta: "Open Mail & Social Hub →",
      bg: "bg-powder-petal",
      badgeCls: "text-light-on-surface",
    },
    {
      href: "/sub-agents",
      icon: Users,
      badge: "180-Day Lock",
      title: "Partner & Affiliate Hub",
      desc: "Onboard referral partners and agencies with locked lead attribution and payout ledgers.",
      cta: "Open Partner Portal →",
      bg: "bg-linen",
      badgeCls: "text-yale-blue",
    },
    {
      href: "/sla-engine",
      icon: Route,
      badge: "15-Min SLA",
      title: "Routing & SLA Hub",
      desc: "Route leads by social channel, region, or campaign intent with automatic SLA escalation.",
      cta: "Open Routing Engine →",
      bg: "bg-almond-silk",
      badgeCls: "text-light-on-surface",
    },
    {
      href: "/ad-roi",
      icon: Sparkles,
      badge: "6.4x ROAS",
      title: "Ad & Mail ROI Hub",
      desc: "Connect social ad spend and email campaigns directly to closed deals and team conversion.",
      cta: "Open ROI Analytics →",
      bg: "bg-powder-petal",
      badgeCls: "text-light-on-surface",
    },
    {
      href: "/white-label",
      icon: Globe,
      badge: "Custom SSL",
      title: "White-Label Studio",
      desc: "Run your workspace, client portal, and branded SMTP emails under your own custom domain.",
      cta: "Open White-Label Studio →",
      bg: "bg-linen",
      badgeCls: "text-yale-blue",
    },
    {
      href: "/kanban",
      icon: Kanban,
      badge: "Visual CRM",
      title: "Visual Deal Pipeline",
      desc: "Drag social and inbound leads through custom stages with automated calendar follow-ups.",
      cta: "Open Pipeline Board →",
      bg: "bg-almond-silk",
      badgeCls: "text-light-on-surface",
    },
    {
      href: "/admin/login",
      icon: ShieldCheck,
      badge: "Multi-Tenant",
      title: "Super Admin Hub",
      desc: "Provision client workspaces, govern RBAC roles, monitor demo sandboxes, and manage plans.",
      cta: "Open Super Admin →",
      bg: "bg-linen",
      badgeCls: "text-yale-blue",
    },
  ];

  return (
    <div className="landing-page min-h-screen flex flex-col bg-parchment text-light-on-surface font-body">
      <ScrollProgressBar />
      {/* Top Utility Strip */}
      <div className="bg-linen border-b border-dust-grey">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10 h-9 flex items-center justify-between text-[12px] font-label text-light-on-surface-variant">
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-yale-blue" />
              Global · English
            </span>
            <span className="hidden sm:inline">24/7 Omnichannel Support</span>
          </div>
          <div className="flex items-center gap-4">
            <PwaInstallButton
              label="Install App"
              className="hidden sm:inline-flex border-0 bg-transparent px-1 py-0 text-[12px] font-semibold text-light-on-surface-variant hover:text-yale-blue shadow-none"
            />
            {savedCredentials && (
              <button
                type="button"
                onClick={() => setCredentialsModalOpen(true)}
                className="inline-flex items-center gap-1 rounded-sm bg-powder-petal px-2 py-0.5 text-[11px] font-semibold text-light-on-surface hover:opacity-90 cursor-pointer"
              >
                <KeyRound className="h-3 w-3 text-yale-blue" />
                My Credentials
              </button>
            )}
            <Link href="/admin/login" className="hover:text-yale-blue">
              Super Admin
            </Link>
            <Link href="/login" className="hover:text-yale-blue">
              Team Login
            </Link>
          </div>
        </div>
      </div>

      {/* Corporate Sticky Header */}
      <header className="sticky top-0 z-40 bg-parchment/95 backdrop-blur border-b border-dust-grey">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
          <Link href="#top" className="shrink-0 flex items-center">
            <CrmLogo size="sm" className="sm:hidden" showBadge={false} />
            <CrmLogo size="md" className="hidden sm:inline-flex" />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {[
              { href: "#architecture", label: "Architecture" },
              { href: "#hubs", label: "Products" },
              { href: "#dynamic-journey", label: "Journey" },
              { href: "#mail-studio", label: "Mail Studio" },
              { href: "#ai-agents", label: "AI Agents" },
              { href: "#pricing", label: "Pricing" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap font-label text-label-md text-light-on-surface-variant hover:text-yale-blue transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <Link
              href={loggedInUser ? "/dashboard" : "/login"}
              className="hidden sm:inline-flex whitespace-nowrap px-3 py-1.5 rounded-sm bg-linen border border-dust-grey text-light-on-surface hover:bg-powder-petal font-label text-label-md transition-colors"
            >
              {loggedInUser ? "Open Dashboard" : "Open CRM"}
            </Link>
            <button
              type="button"
              onClick={() => {
                setDemoResult(null);
                setDemoError("");
                setDemoOpen(true);
              }}
              className="whitespace-nowrap px-3.5 sm:px-4 py-1.5 rounded-sm bg-yale-blue text-light-on-primary font-label text-label-md hover:opacity-95 cursor-pointer"
            >
              Get a Demo
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="inline-flex lg:hidden items-center justify-center rounded-sm border border-dust-grey bg-light-surface-bright p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-dust-grey bg-light-surface-bright px-4 py-3 space-y-2 shadow-md">
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { href: "#architecture", label: "Architecture" },
                { href: "#hubs", label: "Products" },
                { href: "#dynamic-journey", label: "Journey" },
                { href: "#mail-studio", label: "Mail Studio" },
                { href: "#ai-agents", label: "AI Agents" },
                { href: "#pricing", label: "Pricing" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 font-label text-xs font-semibold text-light-on-surface hover:bg-linen"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <Link
              href={loggedInUser ? "/dashboard" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center rounded-sm bg-linen border border-dust-grey px-3 py-2 font-label text-xs font-semibold text-yale-blue sm:hidden"
            >
              {loggedInUser ? "Open Dashboard" : "Open CRM Workspace"}
            </Link>
          </div>
        )}
      </header>

      <main id="top" className="flex-1 flex flex-col">
        {/* Agentic Platform Hero */}
        <section className="bg-gradient-to-b from-linen via-parchment to-parchment border-b border-dust-grey">
          <div className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5">
              <span className="w-fit px-3 py-1 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
                XELSOCIALLEAD · UNIVERSAL SOCIAL, MAIL &amp; LEAD CRM
              </span>
              <h1 className="font-display text-display-md sm:text-display-lg text-light-on-surface text-balance">
                Capture social leads, automate mail follow-ups, and close deals — all in one CRM.
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                XelSocialLead unifies Meta, Instagram, LinkedIn, Google Ads, WhatsApp, and branded email outreach around your customer data — so your team always knows the next winning move.
              </p>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDemoResult(null);
                    setDemoError("");
                    setDemoOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-sm bg-yale-blue text-light-on-primary font-label text-label-lg hover:opacity-95 cursor-pointer"
                >
                  <Rocket className="h-[18px] w-[18px]" />
                  <span>Get a Live Demo</span>
                </button>
                <a
                  href="#pricing"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-sm bg-light-surface-bright border border-dust-grey text-light-on-surface hover:bg-powder-petal font-label text-label-lg transition-colors"
                >
                  <span>Start Free 2-Hour Sandbox</span>
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-md pt-2 font-mono text-mono-sm text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-yale-blue" />
                  No credit card required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <KeyRound className="h-4 w-4 text-yale-blue" />
                  Instant 2-Hour Admin
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-4 w-4 text-yale-blue" />
                  1,200+ Teams · Universal CRM
                </span>
              </div>
            </div>

            {/* Dynamic Command Center Preview */}
            <div className="lg:col-span-6 bg-light-surface-bright border border-dust-grey rounded-md p-6 sm:p-7 flex flex-col gap-gutter-md shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-dust-grey">
                <div>
                  <span className="font-mono text-mono-sm text-yale-blue">
                    XELSOCIALLEAD — COMMAND CENTER
                  </span>
                  <h2 className="font-headline text-headline-sm text-light-on-surface">
                    {branchData.title}
                  </h2>
                </div>
                <div
                  className="flex flex-wrap gap-1"
                  role="tablist"
                  aria-label="Command center view"
                >
                  {[
                    { id: "stream", label: "Live Stream" },
                    { id: "pipeline", label: "Pipeline" },
                    { id: "routing", label: "Routing" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveCmd(tab.id)}
                      className={`px-2.5 py-1 rounded-sm font-label text-label-sm cursor-pointer transition-colors ${
                        activeCmd === tab.id
                          ? "bg-yale-blue text-light-on-primary"
                          : "bg-linen border border-dust-grey text-light-on-surface hover:bg-powder-petal"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex flex-wrap gap-1"
                  role="tablist"
                  aria-label="Filter channels"
                >
                  {[
                    { id: "all", label: "All" },
                    { id: "social", label: "Social Ads" },
                    { id: "mail", label: "Mail & B2B" },
                    { id: "partners", label: "Partners" },
                  ].map((br) => (
                    <button
                      key={br.id}
                      type="button"
                      onClick={() => setActiveBranch(br.id)}
                      className={`px-2.5 py-1 rounded-sm font-label text-label-sm cursor-pointer transition-colors ${
                        activeBranch === br.id
                          ? "bg-yale-blue text-light-on-primary"
                          : "bg-linen border border-dust-grey text-light-on-surface hover:bg-powder-petal"
                      }`}
                    >
                      {br.label}
                    </button>
                  ))}
                </div>
                <span className="px-2 py-0.5 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-success">
                  ● SLA 1m 12s avg
                </span>
              </div>

              <div className="grid grid-cols-3 gap-gutter-sm">
                <div className="p-3 rounded-sm bg-linen border border-dust-grey">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Active Leads
                  </span>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-0.5">
                    {branchData.leads}
                  </p>
                </div>
                <div className="p-3 rounded-sm bg-powder-petal border border-dust-grey">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Mail &amp; Chat Replies
                  </span>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-0.5">
                    {branchData.replies}
                  </p>
                </div>
                <div className="p-3 rounded-sm bg-almond-silk border border-dust-grey">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Closed Deals
                  </span>
                  <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-0.5">
                    {branchData.deals}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {cmdRows.map((row, idx) => (
                  <div
                    key={row.name}
                    className="p-2.5 rounded-sm bg-parchment border border-dust-grey flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 shrink-0 rounded-sm ${
                          idx === 0 ? "bg-powder-petal" : "bg-almond-silk"
                        } border border-dust-grey flex items-center justify-center font-mono text-mono-sm text-light-on-surface`}
                      >
                        {row.ini}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-label text-label-md text-light-on-surface">
                          {row.name}
                        </p>
                        <p className="truncate font-body text-body-sm text-light-on-surface-variant">
                          {row.sub}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-mono-sm text-yale-blue tabular-nums">
                      {row.val}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-gutter-sm rounded-sm bg-linen border border-dust-grey flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-light-on-surface">
                  {branchData.ad}
                </span>
                <span className="px-2 py-0.5 rounded-sm bg-powder-petal font-mono text-mono-sm text-success">
                  Live
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Continuous Omnichannel Live Ticker */}
        <OmnichannelMarquee />

        {/* What is XelSocialLead + Trusted Teams Strip */}
        <section
          id="architecture"
          className="bg-light-surface-bright border-b border-dust-grey py-16"
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 flex flex-col gap-8 text-center">
            <ScrollReveal className="max-w-3xl mx-auto flex flex-col gap-2">
              <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
                WHAT IS XELSOCIALLEAD?
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Your social channels, email drips, and sales pipeline — unified on one revenue engine.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                XelSocialLead connects Meta &amp; Google Ads, LinkedIn, WhatsApp Cloud, branded SMTP email sequences, and partner portals so every inbound lead converts from first touch to closed deal.
              </p>
            </ScrollReveal>

            {/* Live Interactive Data Architecture Showcase */}
            <ScrollReveal delay={80}>
              <LiveArchitectureShowcase />
            </ScrollReveal>

            <div className="pt-6 border-t border-dust-grey flex flex-col gap-gutter-sm">
              <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider">
                TRUSTED BY 1,200+ HIGH-GROWTH SALES TEAMS &amp; DIGITAL AGENCIES
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm pt-2">
                {[
                  { name: "SocialPulse", cls: "bg-linen text-yale-blue", badge: "SP" },
                  {
                    name: "GrowthStack",
                    cls: "bg-powder-petal text-light-on-surface",
                    badge: "GS",
                  },
                  { name: "NovaReach", cls: "bg-linen text-yale-blue", badge: "NR" },
                  {
                    name: "ScaleWave",
                    cls: "bg-almond-silk text-light-on-surface",
                    badge: "SW",
                  },
                  { name: "PulseMail", cls: "bg-linen text-yale-blue", badge: "PM" },
                  {
                    name: "AdVantage",
                    cls: "bg-powder-petal text-light-on-surface",
                    badge: "AV",
                  },
                ].map((ag) => (
                  <div
                    key={ag.name}
                    className={`p-3.5 rounded-sm border border-dust-grey font-title text-title-md flex items-center justify-center gap-2 ${ag.cls}`}
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-yale-blue text-[10px] font-mono font-bold text-white">
                      {ag.badge}
                    </span>
                    <span>{ag.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Product Hubs Grid */}
        <section
          id="hubs"
          className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 py-18 flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
                POWERED BY AI · 8 INTEGRATED HUBS
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-2">
                Scaling social &amp; mail pipeline is hard. XelSocialLead makes it effortless.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Disconnected spreadsheets and scattered inboxes slow your reps down. Run social capture, email drips, SLA routing, and deal tracking in one platform.
              </p>
            </div>
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-sm bg-yale-blue text-light-on-primary font-label text-label-md hover:opacity-95"
            >
              Explore Full CRM Suite →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {PRODUCT_HUBS.map((hub) => {
              const Icon = hub.icon;
              return (
                <article
                  key={hub.title}
                  className={`${hub.bg} attio-card border border-dust-grey rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md`}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="w-9 h-9 rounded-sm bg-yale-blue text-light-on-primary flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className={`font-mono text-mono-sm ${hub.badgeCls}`}>
                        {hub.badge}
                      </span>
                    </div>
                    <h3 className="font-title text-title-lg text-light-on-surface">
                      {hub.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {hub.desc}
                    </p>
                  </div>
                  <Link
                    href={hub.href}
                    className="font-label text-label-md text-yale-blue hover:underline"
                  >
                    {hub.cta}
                  </Link>
                </article>
              );
            })}
          </div>
        </section>

        {/* Interactive Workflow Graph & Enriched Lead Table */}
        <section
          id="attio-engine"
          className="attio-grid-bg bg-light-surface-bright border-t border-dust-grey py-16"
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-linen border border-dust-grey font-mono text-mono-sm text-yale-blue">
                  <span className="w-2 h-2 rounded-full bg-vibrant-blue attio-pulse" />
                  AGENTIC WORKFLOW ENGINE
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface mt-2">
                  The intelligent revenue engine that never sleeps.
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                  Picks up Meta, LinkedIn &amp; WhatsApp leads at 2am. Enriches company fit &amp; mail opens automatically. Hands your team the exact next action before they ask.
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
                Click any workflow node or prompt below
              </span>
            </div>

            {/* Interactive Ask XelSocialLead (⌘K) Command Bar */}
            <div className="bg-parchment border border-dust-grey rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-dust-grey pb-3">
                <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
                  <span className="px-2 py-0.5 rounded-sm bg-yale-blue text-light-on-primary font-mono text-mono-sm">
                    ⌘K
                  </span>
                  <input
                    type="text"
                    value={askInput}
                    onChange={(e) => setAskInput(e.target.value)}
                    aria-label="Ask XelSocialLead AI"
                    className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface focus:ring-0 focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: "social", label: "Score Social Leads" },
                    { id: "mail", label: "Hot Mail Replies" },
                    { id: "sla", label: "Audit 15m SLA" },
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setActiveAsk(chip.id);
                        setAskInput(ASK_PRESETS[chip.id].q);
                      }}
                      className={`px-2.5 py-1 rounded-sm font-label text-label-sm cursor-pointer transition-colors ${
                        activeAsk === chip.id
                          ? "bg-yale-blue text-light-on-primary"
                          : "bg-linen border border-dust-grey text-light-on-surface hover:bg-powder-petal"
                      }`}
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md items-stretch">
                {/* Left: Terminal Command Trace */}
                <div className="lg:col-span-5 bg-dark-background text-dark-on-surface rounded-sm p-gutter-md flex flex-col justify-between gap-3">
                  <div className="flex items-center justify-between border-b border-dark-outline-variant pb-2">
                    <span className="font-mono text-mono-sm text-sky-cyan">
                      ● XelSocialLead Agent Trace
                    </span>
                    <span className="font-mono text-mono-sm text-ice-mint">
                      {askData.lat}
                    </span>
                  </div>
                  <div className="flex flex-col gap-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
                    {askData.trace.map((line) => (
                      <p key={line.text} className={line.cls}>
                        {line.text}
                      </p>
                    ))}
                  </div>
                  <div className="p-2.5 rounded-sm bg-dark-surface-container border border-dark-outline-variant font-body text-body-sm text-dark-on-surface">
                    {askData.summary}
                  </div>
                </div>

                {/* Right: Enriched Lead Data Grid */}
                <div className="lg:col-span-7 bg-light-surface-bright border border-dust-grey rounded-sm overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-dust-grey bg-linen font-mono text-mono-sm text-light-on-surface-variant uppercase">
                        <th className="py-2.5 px-3">Lead</th>
                        <th className="py-2.5 px-3">Channel &amp; Mail</th>
                        <th className="py-2.5 px-3">Lead Score</th>
                        <th className="py-2.5 px-3">Agent Signal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dust-grey font-body text-body-sm">
                      <tr className="hover:bg-linen/50 transition-colors">
                        <td className="py-2.5 px-3 font-label text-label-md text-light-on-surface">
                          Aarav Mehta · CloudScale
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-sm text-light-on-surface-variant">
                          Meta Ads · 4 Mail Opens
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-sm bg-powder-petal font-mono text-mono-sm text-light-on-surface">
                            98
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-yale-blue">
                          Ready for demo booking today
                        </td>
                      </tr>
                      <tr className="hover:bg-linen/50 transition-colors">
                        <td className="py-2.5 px-3 font-label text-label-md text-light-on-surface">
                          Sana Javed · Apex Retail
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-sm text-light-on-surface-variant">
                          LinkedIn · Replied Mail
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-sm bg-almond-silk font-mono text-mono-sm text-light-on-surface">
                            94
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-success">
                          Proposal reviewed · Contract ready
                        </td>
                      </tr>
                      <tr className="hover:bg-linen/50 transition-colors">
                        <td className="py-2.5 px-3 font-label text-label-md text-light-on-surface">
                          Rohan Kapoor · FinEdge
                        </td>
                        <td className="py-2.5 px-3 font-mono text-mono-sm text-light-on-surface-variant">
                          Google Ads · WhatsApp
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-sm bg-powder-petal font-mono text-mono-sm text-light-on-surface">
                            96
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-yale-blue">
                          Growth annual quote drafted
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Interactive 4-Node Workflow Canvas */}
            <div className="bg-linen border border-dust-grey rounded-md p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
                  LIVE AUTOMATION GRAPH · SPEED TO LEAD
                </span>
                <span className="px-2.5 py-0.5 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
                  {activeWfNode.statusMsg}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
                {WORKFLOW_NODES.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveWf(node.id)}
                    className={`attio-node text-left p-gutter-md rounded-sm bg-light-surface-bright flex flex-col gap-1.5 cursor-pointer ${
                      activeWf === node.id
                        ? "border-2 border-yale-blue"
                        : "border border-dust-grey"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`px-2 py-0.5 rounded-sm font-mono text-mono-sm ${node.badgeBg}`}
                      >
                        {node.badge}
                      </span>
                      <span className={`font-mono text-mono-sm ${node.stepCls}`}>
                        {node.step}
                      </span>
                    </div>
                    <p className="font-title text-title-md text-light-on-surface">
                      {node.title}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {node.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Scroll Storytelling Walkthrough */}
        <ScrollJourneyShowcase />

        {/* Interactive Omnichannel Mail & Social Simulator */}
        <ScrollReveal>
          <LiveMailAndSocialStudio />
        </ScrollReveal>

        {/* Built-in AI Agents Dark Cobalt Band */}
        <section
          id="ai-agents"
          className="bg-dark-background text-dark-on-surface py-16 border-y border-dark-outline-variant"
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-electric-indigo text-on-accent font-mono text-mono-sm">
                  24/7 AGENTIC TEAMMATES
                </span>
                <h2 className="font-headline text-headline-lg text-dark-on-surface mt-2">
                  Built-in AI agents that nurture social &amp; mail leads 24/7.
                </h2>
                <p className="font-body text-body-md text-dark-on-surface-variant mt-1">
                  Qualify 65%+ of inbound social inquiries automatically, draft branded SMTP follow-up emails, and flag SLA risks before leads go cold.
                </p>
              </div>
              <div
                className="flex flex-wrap gap-1.5"
                role="tablist"
                aria-label="AI Agents"
              >
                {[
                  { id: "social", label: "Social Agent" },
                  { id: "mail", label: "Mail Assist" },
                  { id: "data", label: "Data & SLA Agent" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveAgent(tab.id)}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer transition-colors ${
                      activeAgent === tab.id
                        ? "bg-bright-azure text-dark-on-primary"
                        : "bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
              <div className="lg:col-span-5 bg-dark-surface-container border border-dark-outline-variant rounded-md p-gutter-lg flex flex-col justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="w-fit px-2.5 py-0.5 rounded-sm bg-sky-cyan text-dark-on-primary font-mono text-mono-sm">
                    {agentData.tag}
                  </span>
                  <h3 className="font-headline text-headline-md text-dark-on-surface">
                    {agentData.title}
                  </h3>
                  <p className="font-body text-body-md text-dark-on-surface-variant">
                    {agentData.desc}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-dark-outline-variant">
                  <div className="p-3 rounded-sm bg-dark-surface-container-low border border-dark-outline-variant">
                    <span className="font-mono text-mono-sm text-sky-cyan">
                      Resolution Rate
                    </span>
                    <p className="font-headline text-headline-md text-dark-on-surface tabular-nums mt-0.5">
                      {agentData.stat1}
                    </p>
                  </div>
                  <div className="p-3 rounded-sm bg-dark-surface-container-low border border-dark-outline-variant">
                    <span className="font-mono text-mono-sm text-ice-mint">
                      Avg Response
                    </span>
                    <p className="font-headline text-headline-md text-dark-on-surface tabular-nums mt-0.5">
                      {agentData.stat2}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-dark-surface-container-low border border-dark-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between border-b border-dark-outline-variant pb-3">
                  <span className="font-mono text-mono-sm text-sky-cyan flex items-center gap-1.5">
                    <Bot className="h-4 w-4" />
                    LIVE AGENT EXECUTION LOG
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-ice-mint text-dark-on-primary font-mono text-mono-sm">
                    Active
                  </span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {agentData.steps.map(([title, sub, tag]) => (
                    <div
                      key={title}
                      className="p-3 rounded-sm bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-label text-label-md text-dark-on-surface">
                          {title}
                        </p>
                        <p className="font-body text-body-sm text-dark-on-surface-variant">
                          {sub}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-mono-sm text-sky-cyan">
                        {tag}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Integrations & Performance Benchmarks */}
        <section
          id="integrations"
          className="bg-linen border-b border-dust-grey py-16"
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div>
                <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
                  2,000+ APP &amp; SOCIAL INTEGRATIONS
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                  Works with the social, mail &amp; ad tools you already use
                </h2>
              </div>
              <Link
                href="/integrations"
                className="font-label text-label-md text-yale-blue hover:underline"
              >
                See all integrations →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-sm">
              {INTEGRATIONS_LIST.map((item) => (
                <div
                  key={item.name}
                  className="p-3.5 rounded-sm bg-light-surface-bright border border-dust-grey flex items-center gap-3"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-dust-grey bg-parchment p-1.5">
                    <PlatformIcon platform={item.iconId} className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-label text-label-md text-light-on-surface">
                      {item.name}
                    </p>
                    <p className="truncate font-body text-body-sm text-light-on-surface-variant">
                      {item.sub}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-4 border-t border-dust-grey">
              <div className="p-gutter-md rounded-sm bg-light-surface-bright border border-dust-grey">
                <p className="font-display text-headline-lg text-yale-blue tabular-nums">
                  3.8x
                </p>
                <p className="font-label text-label-md text-light-on-surface mt-1">
                  Faster Speed-to-Lead
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Instant round-robin routing
                </p>
              </div>
              <div className="p-gutter-md rounded-sm bg-powder-petal border border-dust-grey">
                <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
                  99.9%
                </p>
                <p className="font-label text-label-md text-light-on-surface mt-1">
                  Webhook Uptime SLA
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Zero dropped social leads
                </p>
              </div>
              <div className="p-gutter-md rounded-sm bg-almond-silk border border-dust-grey">
                <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
                  2.4x
                </p>
                <p className="font-label text-label-md text-light-on-surface mt-1">
                  Deal Velocity Lift
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Visual pipeline + SLA alerts
                </p>
              </div>
              <div className="p-gutter-md rounded-sm bg-light-surface-bright border border-dust-grey">
                <p className="font-display text-headline-lg text-yale-blue tabular-nums">
                  68.7%
                </p>
                <p className="font-label text-label-md text-light-on-surface mt-1">
                  Avg Mail Open Rate
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Branded SMTP drip sequences
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Segmented Case Studies */}
        <section
          id="case-studies"
          className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 py-16 flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div>
              <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
                CUSTOMER CASE STUDIES
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                Remarkable results for every sales &amp; marketing team.
              </h2>
            </div>
            <div
              className="flex flex-wrap gap-1.5"
              role="tablist"
              aria-label="Team size"
            >
              {[
                { id: "enterprise", label: "Enterprise Teams" },
                { id: "growth", label: "Growth Agencies" },
                { id: "boutique", label: "Boutique Studios" },
              ].map((seg) => (
                <button
                  key={seg.id}
                  type="button"
                  onClick={() => setActiveSegment(seg.id)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer transition-colors ${
                    activeSegment === seg.id
                      ? "bg-yale-blue text-light-on-primary"
                      : "bg-linen border border-dust-grey text-light-on-surface hover:bg-powder-petal"
                  }`}
                >
                  {seg.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-linen border border-dust-grey rounded-md p-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <p className="font-headline text-headline-md text-light-on-surface leading-snug">
                {segData.quote}
              </p>
              <div className="flex items-center gap-3 pt-2">
                <span className="w-10 h-10 rounded-sm bg-yale-blue text-light-on-primary flex items-center justify-center font-mono text-mono-sm">
                  {segData.ini}
                </span>
                <div>
                  <p className="font-label text-label-md text-light-on-surface">
                    {segData.author}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {segData.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-gutter-sm">
              <div className="p-gutter-md rounded-sm bg-light-surface-bright border border-dust-grey flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {segData.k1Label}
                </span>
                <span className="font-headline text-headline-md text-yale-blue tabular-nums">
                  {segData.k1Val}
                </span>
              </div>
              <div className="p-gutter-md rounded-sm bg-powder-petal border border-dust-grey flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface">
                  {segData.k2Label}
                </span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {segData.k2Val}
                </span>
              </div>
              <div className="p-gutter-md rounded-sm bg-almond-silk border border-dust-grey flex items-center justify-between">
                <span className="font-body text-body-sm text-light-on-surface">
                  {segData.k3Label}
                </span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {segData.k3Val}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive ROI Calculator */}
        <section
          id="roi-calculator"
          className="max-w-[1380px] w-full mx-auto px-6 sm:px-10 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center"
        >
          <div className="lg:col-span-5 flex flex-col gap-gutter-sm">
            <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
              INTERACTIVE ROI ESTIMATOR
            </span>
            <h2 className="font-headline text-headline-lg text-light-on-surface">
              Calculate your team’s annual revenue lift.
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Adjust your monthly social &amp; inbound lead volume to estimate closed deals and revenue expansion with automated mail &amp; SLA follow-ups.
            </p>
          </div>

          <div className="lg:col-span-7 bg-linen border border-dust-grey rounded-md p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <label
                htmlFor="lead-slider"
                className="font-title text-title-md text-light-on-surface"
              >
                Monthly Social &amp; Inbound Leads
              </label>
              <span className="px-3 py-1 rounded-sm bg-yale-blue text-light-on-primary font-mono text-mono-sm tabular-nums">
                {leadVolume} leads/mo
              </span>
            </div>
            <input
              id="lead-slider"
              type="range"
              min="50"
              max="1000"
              step="50"
              value={leadVolume}
              onChange={(e) => setLeadVolume(Number(e.target.value))}
              className="w-full accent-yale-blue cursor-pointer"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-2">
              <div className="p-gutter-md rounded-sm bg-light-surface-bright border border-dust-grey">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Est. Closed Deals / Yr
                </span>
                <p className="font-headline text-headline-md text-yale-blue tabular-nums mt-1">
                  {estDeals.toLocaleString()}
                </p>
              </div>
              <div className="p-gutter-md rounded-sm bg-powder-petal border border-dust-grey">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Est. Revenue Lift
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                  ${estRevenue.toLocaleString()}
                </p>
              </div>
              <div className="p-gutter-md rounded-sm bg-almond-silk border border-dust-grey">
                <span className="font-label text-label-sm text-light-on-surface">
                  Hours Saved / Mo
                </span>
                <p className="font-headline text-headline-md text-light-on-surface tabular-nums mt-1">
                  {estHours} hrs
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Corporate Pricing & Comparison Matrix */}
        <section
          id="pricing"
          className="bg-linen border-t border-dust-grey py-16"
        >
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 flex flex-col gap-gutter-lg">
            <div className="flex flex-wrap items-end justify-between gap-gutter-md">
              <div>
                <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
                  TRANSPARENT PLANS
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                  Predictable pricing for growing teams &amp; agencies
                </h2>
              </div>
              <div className="inline-flex rounded-sm bg-light-surface-bright border border-dust-grey p-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-yale-blue text-light-on-primary"
                      : "text-light-on-surface"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("annual")}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer ${
                    billingCycle === "annual"
                      ? "bg-yale-blue text-light-on-primary"
                      : "text-light-on-surface"
                  }`}
                >
                  Annual (Save 20%)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
              {planMeta.map((pm) => {
                const planObj = PRICING_PLANS.find((p) => p.id === pm.id);
                const rate =
                  billingCycle === "annual"
                    ? planObj.annualPrice
                    : planObj.monthlyPrice;
                return (
                  <article key={pm.id} className={pm.cardClass}>
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className={`font-title text-title-lg ${pm.titleClass}`}>
                          {pm.displayName}
                        </h3>
                        {pm.popular && (
                          <span className="px-2.5 py-0.5 rounded-sm bg-sky-cyan text-dark-on-primary font-label text-label-sm">
                            Popular
                          </span>
                        )}
                      </div>
                      <p
                        className={`font-display text-display-md tabular-nums mt-2 ${pm.priceClass}`}
                      >
                        ${rate}
                        <span className={`font-body text-body-md ${pm.subClass}`}>
                          {" "}
                          / mo
                        </span>
                      </p>
                      <p className={`font-body text-body-sm mt-2 ${pm.subClass}`}>
                        {pm.summary}
                      </p>
                      <ul className={`mt-4 space-y-1.5 text-body-sm ${pm.subClass}`}>
                        {planObj.features.slice(0, 4).map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check className="h-4 w-4 shrink-0 mt-0.5 text-yale-blue" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCheckoutResult(null);
                        setCheckoutError("");
                        setCheckoutPlanId(pm.id);
                      }}
                      className={pm.btnClass}
                    >
                      {pm.ctaLabel}
                    </button>
                  </article>
                );
              })}
            </div>

            <div className="bg-light-surface-bright border border-dust-grey rounded-md p-gutter-lg overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-dust-grey font-label text-label-sm text-light-on-surface-variant uppercase">
                    <th className="py-2.5 pr-4">Platform Capability</th>
                    <th className="py-2.5 px-4">Starter</th>
                    <th className="py-2.5 px-4">Growth</th>
                    <th className="py-2.5 pl-4">Enterprise</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dust-grey font-body text-body-sm">
                  <tr>
                    <td className="py-3 pr-4 font-label text-label-md text-light-on-surface">
                      Monthly Leads &amp; Team Seats
                    </td>
                    <td className="py-3 px-4">1,000 Leads · 3 Seats</td>
                    <td className="py-3 px-4">Unlimited Leads · 15 Seats</td>
                    <td className="py-3 pl-4 font-label text-label-md text-yale-blue">
                      Unlimited Leads &amp; Seats
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-label text-label-md text-light-on-surface">
                      Social Ads &amp; Partner Attribution
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant">Web &amp; WhatsApp</td>
                    <td className="py-3 px-4">All 7+ Ad Integrations</td>
                    <td className="py-3 pl-4 font-label text-label-md text-yale-blue">
                      Unlimited + Payout Ledger
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-label text-label-md text-light-on-surface">
                      Mail &amp; Social Drip Hub
                    </td>
                    <td className="py-3 px-4 text-success">Included</td>
                    <td className="py-3 px-4 text-success">Included</td>
                    <td className="py-3 pl-4 text-success">
                      Included + Automated AI Drafts
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-label text-label-md text-light-on-surface">
                      Round-Robin &amp; 15-Min SLA Escalation
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant">—</td>
                    <td className="py-3 px-4 text-success">Included</td>
                    <td className="py-3 pl-4 text-success">
                      Included + Custom Rules
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-label text-label-md text-light-on-surface">
                      Custom SSL Domain &amp; Branded SMTP
                    </td>
                    <td className="py-3 px-4 text-light-on-surface-variant">—</td>
                    <td className="py-3 px-4 text-light-on-surface-variant">—</td>
                    <td className="py-3 pl-4 font-label text-label-md text-yale-blue">
                      Full White-Label
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Interactive FAQ Accordion */}
        <section id="faq" className="bg-parchment border-t border-dust-grey py-16">
          <div className="max-w-[920px] mx-auto px-gutter-lg flex flex-col gap-gutter-lg">
            <div className="text-center">
              <span className="font-mono text-mono-sm text-yale-blue uppercase tracking-wider">
                FREQUENTLY ASKED QUESTIONS
              </span>
              <h2 className="font-headline text-headline-lg text-light-on-surface mt-1">
                Got questions? We have answers.
              </h2>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="bg-light-surface-bright border border-dust-grey rounded-md overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-gutter-lg py-gutter-md flex items-center justify-between text-left gap-4 cursor-pointer"
                    >
                      <span className="font-title text-title-md text-light-on-surface">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-5 w-5 text-yale-blue shrink-0" />
                      ) : (
                        <ChevronDown className="h-5 w-5 text-yale-blue shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-gutter-lg pb-gutter-md font-body text-body-sm text-light-on-surface-variant">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA Band */}
        <section className="bg-powder-petal border-t border-dust-grey py-16">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 flex flex-wrap items-center justify-between gap-gutter-lg">
            <div className="max-w-xl">
              <h2 className="font-headline text-headline-lg text-light-on-surface">
                Turn every social click and mail reply into closed revenue.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant mt-1">
                Launch an instant 2-hour live CRM sandbox with zero setup, or book a guided walkthrough for your sales &amp; marketing team.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setDemoResult(null);
                  setDemoError("");
                  setDemoOpen(true);
                }}
                className="px-gutter-lg py-3 rounded-sm bg-yale-blue text-light-on-primary font-label text-label-lg hover:opacity-95 cursor-pointer"
              >
                Start Instant 2-Hour Demo
              </button>
              <a
                href="#pricing"
                className="px-gutter-lg py-3 rounded-sm bg-light-surface-bright border border-dust-grey text-light-on-surface font-label text-label-lg hover:bg-linen"
              >
                Compare Plans
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Multi-Column Corporate Footer */}
      <footer className="bg-dark-background text-dark-on-surface py-12">
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 grid grid-cols-2 md:grid-cols-4 gap-gutter-lg pb-8 border-b border-dark-outline-variant">
          <div className="col-span-2 md:col-span-1 flex flex-col gap-2">
            <CrmLogo light size="sm" />
            <p className="font-body text-body-sm text-dark-on-surface-variant mt-1">
              Universal Social, Mail &amp; Lead Management CRM for sales teams, marketing agencies, and growing brands.
            </p>
          </div>
          <div className="flex flex-col gap-2 font-body text-body-sm text-dark-on-surface-variant">
            <span className="font-label text-label-md text-sky-cyan">
              Platform Hubs
            </span>
            <Link href="/leads" className="hover:text-dark-on-surface">
              Social Lead Capture
            </Link>
            <Link
              href="/campaigns"
              className="hover:text-dark-on-surface"
            >
              Mail &amp; Social Hub
            </Link>
            <Link href="/sub-agents" className="hover:text-dark-on-surface">
              Partner &amp; Affiliate Hub
            </Link>
          </div>
          <div className="flex flex-col gap-2 font-body text-body-sm text-dark-on-surface-variant">
            <span className="font-label text-label-md text-sky-cyan">
              Automation &amp; ROI
            </span>
            <Link href="/sla-engine" className="hover:text-dark-on-surface">
              Routing &amp; SLA Hub
            </Link>
            <Link href="/ad-roi" className="hover:text-dark-on-surface">
              Ad &amp; Mail ROI Hub
            </Link>
            <Link href="/white-label" className="hover:text-dark-on-surface">
              White-Label Studio
            </Link>
          </div>
          <div className="flex flex-col gap-2 font-body text-body-sm text-dark-on-surface-variant">
            <span className="font-label text-label-md text-sky-cyan">
              Administration
            </span>
            <Link href="/admin/login" className="hover:text-dark-on-surface">
              Super Admin Panel
            </Link>
            <Link href="/dashboard" className="hover:text-dark-on-surface">
              CRM Workspace
            </Link>
            <Link href="/login" className="hover:text-dark-on-surface">
              Sign In
            </Link>
          </div>
        </div>
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 pt-6 flex flex-wrap items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            © {new Date().getFullYear()} XelSocialLead. Universal Social, Mail &amp; Lead Management CRM.
          </p>
          <div className="flex items-center gap-gutter-md font-label text-label-sm text-ice-mint">
            <a href="#hubs">Products</a>
            <a href="#ai-agents">AI Agents</a>
            <a href="#integrations">Integrations</a>
            <a href="#faq">FAQ</a>
          </div>
        </div>
      </footer>

      {/* BOOK DEMO MODAL */}
      {demoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/70 p-4 backdrop-blur-xs">
          <div className="animate-modal-pop relative w-full max-w-md rounded-md border border-dust-grey bg-light-surface-bright p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setDemoOpen(false)}
              className="absolute right-4 top-4 rounded-sm p-1.5 text-light-on-surface-variant hover:bg-linen cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {!demoResult ? (
              <form onSubmit={handleBookDemo} className="space-y-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-sm bg-powder-petal border border-dust-grey px-2.5 py-0.5 font-mono text-[11px] font-semibold text-light-on-surface">
                    <Clock className="h-3.5 w-3.5 text-yale-blue" />
                    AUTO-EXPIRING 2-HOUR SANDBOX
                  </span>
                  <h3 className="mt-2.5 font-headline text-headline-sm text-light-on-surface">
                    Launch 2-Hour Live CRM Sandbox
                  </h3>
                  <p className="mt-1 text-body-sm text-light-on-surface-variant">
                    Get immediate Admin credentials pre-loaded with social leads, mail campaigns, and Kanban pipelines. Turns off automatically after 2 hours.
                  </p>
                </div>

                {demoError && (
                  <div className="flex items-center gap-2 rounded-sm border border-light-error/40 bg-light-error-container px-3 py-2.5 text-xs font-medium text-light-error">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {demoError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-label text-label-md text-light-on-surface">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Rahul Sharma"
                      value={demoForm.name}
                      onChange={(e) =>
                        setDemoForm({ ...demoForm, name: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-label-md text-light-on-surface">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98765 43210"
                      value={demoForm.phone}
                      onChange={(e) =>
                        setDemoForm({ ...demoForm, phone: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-label text-label-md text-light-on-surface">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="rahul@acme.com"
                    value={demoForm.email}
                    onChange={(e) =>
                      setDemoForm({ ...demoForm, email: e.target.value })
                    }
                    className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block font-label text-label-md text-light-on-surface">
                    Company / Brand Name
                  </label>
                  <input
                    type="text"
                    placeholder="Acme Digital"
                    value={demoForm.companyName}
                    onChange={(e) =>
                      setDemoForm({
                        ...demoForm,
                        companyName: e.target.value,
                      })
                    }
                    className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={demoLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {demoLoading
                    ? "Provisioning Demo Workspace..."
                    : "Provision Instant Sandbox"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-mint-cream border border-dust-grey text-success">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      Demo Workspace Ready!
                    </h3>
                    <p className="text-xs text-light-on-surface-variant">
                      Active for {demoResult.durationHours} hours (expires{" "}
                      {new Date(demoResult.expiresAt).toLocaleTimeString()})
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 rounded-sm border border-dust-grey bg-linen p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-light-on-surface-variant">
                        Demo Email / ID
                      </p>
                      <p className="font-mono text-xs font-bold text-light-on-surface">
                        {demoResult.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(demoResult.email, "demo-email")}
                      className="rounded-sm border border-dust-grey bg-white p-1.5 text-yale-blue hover:bg-parchment cursor-pointer"
                    >
                      {copiedField === "demo-email" ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-dust-grey pt-2.5">
                    <div>
                      <p className="text-[11px] font-semibold text-light-on-surface-variant">
                        Temporary Password
                      </p>
                      <p className="font-mono text-xs font-bold text-light-on-surface">
                        {demoResult.password}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(demoResult.password, "demo-pass")
                      }
                      className="rounded-sm border border-dust-grey bg-white p-1.5 text-yale-blue hover:bg-parchment cursor-pointer"
                    >
                      {copiedField === "demo-pass" ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={autoLoggingIn}
                    onClick={() =>
                      handleInstantLogin(demoResult.email, demoResult.password)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                  >
                    {autoLoggingIn
                      ? "Signing you in..."
                      : "Enter Live CRM Workspace →"}
                  </button>
                  <Link
                    href={`/login?email=${encodeURIComponent(demoResult.email)}`}
                    className="text-center text-xs font-semibold text-light-on-surface-variant hover:text-yale-blue"
                  >
                    Or sign in manually at /login
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT / PURCHASE PLAN MODAL */}
      {checkoutPlanId && activeQuote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/70 p-4 backdrop-blur-xs overflow-y-auto">
          <div className="animate-modal-pop relative my-8 w-full max-w-lg rounded-md border border-dust-grey bg-light-surface-bright p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCheckoutPlanId("")}
              className="absolute right-4 top-4 rounded-sm p-1.5 text-light-on-surface-variant hover:bg-linen cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {!checkoutResult ? (
              <form onSubmit={handlePurchase} className="space-y-4">
                <div className="border-b border-dust-grey pb-3.5">
                  <span className="rounded-sm bg-powder-petal border border-dust-grey px-2.5 py-0.5 font-mono text-[11px] font-semibold text-light-on-surface">
                    {activeQuote.plan.name} Plan •{" "}
                    {activeQuote.billingCycle === "annual"
                      ? "Annual Billing"
                      : "Monthly Billing"}
                  </span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      Complete Your Purchase
                    </h3>
                    <span className="font-headline text-headline-md text-yale-blue tabular-nums">
                      ${activeQuote.totalAmount}
                    </span>
                  </div>
                </div>

                {checkoutError && (
                  <div className="flex items-center gap-2 rounded-sm border border-light-error/40 bg-light-error-container px-3 py-2.5 text-xs font-medium text-light-error">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {checkoutError}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-label text-label-md text-light-on-surface">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Priya Patel"
                      value={checkoutForm.name}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          name: e.target.value,
                        })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-label-md text-light-on-surface">
                      Agency / Company
                    </label>
                    <div className="relative">
                      <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-light-on-surface-variant" />
                      <input
                        type="text"
                        placeholder="Acme Digital"
                        value={checkoutForm.companyName}
                        onChange={(e) =>
                          setCheckoutForm({
                            ...checkoutForm,
                            companyName: e.target.value,
                          })
                        }
                        className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-label text-label-md text-light-on-surface">
                      Account Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="priya@acme.com"
                      value={checkoutForm.email}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          email: e.target.value,
                        })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-label-md text-light-on-surface">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98765 43210"
                      value={checkoutForm.phone}
                      onChange={(e) =>
                        setCheckoutForm({
                          ...checkoutForm,
                          phone: e.target.value,
                        })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                    />
                  </div>
                </div>

                <div className="rounded-sm border border-dust-grey bg-linen p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-yale-blue text-white">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-light-on-surface">
                        Razorpay Secure Checkout
                      </p>
                      <p className="text-[11px] text-light-on-surface-variant">
                        Cards, UPI, Netbanking &amp; Wallets supported
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-sm bg-mint-cream border border-dust-grey px-2 py-0.5 font-mono text-[10px] font-bold text-success">
                    <ShieldCheck className="h-3 w-3" />
                    256-bit SSL
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={checkoutLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-3 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  <Lock className="h-4 w-4" />
                  {checkoutLoading
                    ? "Opening Razorpay..."
                    : `Pay $${activeQuote.totalAmount} with Razorpay`}
                </button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-sm bg-mint-cream border border-dust-grey text-success">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      Payment Successful!
                    </h3>
                    <p className="text-xs text-light-on-surface-variant">
                      {checkoutResult.order.planName} Plan activated • Receipt{" "}
                      <span className="font-mono font-semibold">
                        {checkoutResult.order.transactionId}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="rounded-sm border border-dust-grey bg-linen p-4 space-y-2.5">
                  <p className="text-xs font-bold text-yale-blue">
                    Your Permanent CRM Login Credentials
                  </p>
                  <div className="flex items-center justify-between gap-2 rounded-sm bg-white px-3 py-2 border border-dust-grey">
                    <div>
                      <p className="text-[11px] text-light-on-surface-variant">
                        Login Email
                      </p>
                      <p className="font-mono text-xs font-bold text-light-on-surface">
                        {checkoutResult.credentials.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(checkoutResult.credentials.email, "paid-email")
                      }
                      className="rounded-sm p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                    >
                      {copiedField === "paid-email" ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-sm bg-white px-3 py-2 border border-dust-grey">
                    <div>
                      <p className="text-[11px] text-light-on-surface-variant">
                        Password
                      </p>
                      <p className="font-mono text-xs font-bold text-light-on-surface">
                        {checkoutResult.credentials.password}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        copyText(
                          checkoutResult.credentials.password,
                          "paid-pass"
                        )
                      }
                      className="rounded-sm p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                    >
                      {copiedField === "paid-pass" ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={autoLoggingIn}
                    onClick={() =>
                      handleInstantLogin(
                        checkoutResult.credentials.email,
                        checkoutResult.credentials.password
                      )
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-3 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                  >
                    {autoLoggingIn
                      ? "Logging in..."
                      : "Sign In & Launch CRM Now"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    href={checkoutResult.credentials.loginUrl}
                    className="text-center text-xs font-semibold text-light-on-surface-variant hover:text-yale-blue"
                  >
                    Go to /login with pre-filled email
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SAVED CREDENTIALS MODAL */}
      {credentialsModalOpen && savedCredentials && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/70 p-4 backdrop-blur-xs">
          <div className="animate-modal-pop relative w-full max-w-md rounded-md border border-dust-grey bg-light-surface-bright p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setCredentialsModalOpen(false)}
              className="absolute right-4 top-4 rounded-sm p-1.5 text-light-on-surface-variant hover:bg-linen cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-sm bg-powder-petal border border-dust-grey text-yale-blue">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Your CRM Credentials
                  </h3>
                  <p className="text-xs text-light-on-surface-variant">
                    {savedCredentials.label || "Active Workspace"}
                    {savedCredentials.transactionId
                      ? ` • ${savedCredentials.transactionId}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="rounded-sm border border-dust-grey bg-linen p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 rounded-sm bg-white px-3 py-2 border border-dust-grey">
                  <div className="min-w-0">
                    <p className="text-[11px] text-light-on-surface-variant">
                      Login Email
                    </p>
                    <p className="truncate font-mono text-xs font-bold text-light-on-surface">
                      {savedCredentials.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(savedCredentials.email, "saved-email")
                    }
                    className="rounded-sm p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                  >
                    {copiedField === "saved-email" ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 rounded-sm bg-white px-3 py-2 border border-dust-grey">
                  <div className="min-w-0">
                    <p className="text-[11px] text-light-on-surface-variant">
                      Password
                    </p>
                    <p className="truncate font-mono text-xs font-bold text-light-on-surface">
                      {savedCredentials.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(savedCredentials.password, "saved-pass")
                    }
                    className="rounded-sm p-1.5 text-yale-blue hover:bg-linen cursor-pointer"
                  >
                    {copiedField === "saved-pass" ? (
                      <Check className="h-3.5 w-3.5 text-success" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={autoLoggingIn}
                  onClick={() =>
                    handleInstantLogin(
                      savedCredentials.email,
                      savedCredentials.password
                    )
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-3 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60 cursor-pointer"
                >
                  {autoLoggingIn
                    ? "Logging in..."
                    : "Sign In & Launch CRM Now"}
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem(
                        "xelsociallead_saved_credentials"
                      );
                    } catch {}
                    setSavedCredentials(null);
                    setCredentialsModalOpen(false);
                  }}
                  className="text-center text-xs font-medium text-light-on-surface-variant hover:text-light-error transition-colors cursor-pointer"
                >
                  Clear saved credentials from this browser
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
