"use client";

import { useState, useMemo } from "react";
import {
  Mail,
  Send,
  Search,
  Plus,
  X,
  CheckCircle2,
  Sparkles,
  MessageSquare,
} from "lucide-react";
import PlatformIcon from "@/components/PlatformIcon";

const INITIAL_CAMPAIGNS = [
  {
    id: "cmp-1",
    channel: "Email",
    iconId: "rest-api",
    status: "Active",
    title: "3-Step Warm Inbound Mail Drip",
    audience: "Meta & Google Lead Form Captures",
    cadence: "Immediate → Day 2 → Day 5",
    openRate: "64.2%",
    replyRate: "18.4%",
    sent: 1420,
  },
  {
    id: "cmp-2",
    channel: "Meta Ads",
    iconId: "meta",
    status: "Active",
    title: "Instagram Reels Instant Callback Flow",
    audience: "IG / FB Lead Form Submissions",
    cadence: "Instant Auto-Reply + Mail Summary",
    openRate: "71.8%",
    replyRate: "24.1%",
    sent: 980,
  },
  {
    id: "cmp-3",
    channel: "WhatsApp",
    iconId: "whatsapp",
    status: "Active",
    title: "WhatsApp Cloud Demo Confirmation",
    audience: "Qualified Pipeline Leads",
    cadence: "15m Before Call + Follow-Up Mail",
    openRate: "92.5%",
    replyRate: "41.0%",
    sent: 615,
  },
  {
    id: "cmp-4",
    channel: "LinkedIn",
    iconId: "linkedin",
    status: "Active",
    title: "B2B Decision-Maker Outreach Sequence",
    audience: "LinkedIn Lead Gen Forms",
    cadence: "Day 1 Intro Mail → Day 4 Case Study",
    openRate: "58.0%",
    replyRate: "16.7%",
    sent: 430,
  },
  {
    id: "cmp-5",
    channel: "Email",
    iconId: "website",
    status: "Paused",
    title: "Stalled Deal Win-Back Newsletter",
    audience: "Leads Untouched 14+ Days",
    cadence: "Weekly Digest + Calendar Link",
    openRate: "49.4%",
    replyRate: "11.2%",
    sent: 870,
  },
  {
    id: "cmp-6",
    channel: "Google Ads",
    iconId: "google-ads",
    status: "Active",
    title: "High-Intent Search Proposal Mail",
    audience: "Search Form & Pricing Page Leads",
    cadence: "2-Min Instant Quote + Rep Intro",
    openRate: "76.1%",
    replyRate: "29.3%",
    sent: 540,
  },
];

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [channelFilter, setChannelFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    channel: "Email",
    audience: "All New Leads",
    cadence: "Instant Mail + Day 2 Follow-Up",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return campaigns.filter((c) => {
      if (channelFilter !== "all" && c.channel !== channelFilter) return false;
      if (
        q &&
        !`${c.title} ${c.audience} ${c.channel}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [campaigns, channelFilter, search]);

  const toggleStatus = (id) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === "Active" ? "Paused" : "Active" }
          : c
      )
    );
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const iconMap = {
      Email: "rest-api",
      "Meta Ads": "meta",
      WhatsApp: "whatsapp",
      LinkedIn: "linkedin",
      "Google Ads": "google-ads",
    };
    setCampaigns((prev) => [
      {
        id: `cmp-${Date.now()}`,
        channel: form.channel,
        iconId: iconMap[form.channel] || "rest-api",
        status: "Active",
        title: form.title.trim(),
        audience: form.audience.trim() || "All Active Leads",
        cadence: form.cadence.trim() || "Instant Welcome Mail",
        openRate: "—",
        replyRate: "—",
        sent: 0,
      },
      ...prev,
    ]);
    setForm({
      title: "",
      channel: "Email",
      audience: "All New Leads",
      cadence: "Instant Mail + Day 2 Follow-Up",
    });
    setModalOpen(false);
  };

  const activeCount = campaigns.filter((c) => c.status === "Active").length;
  const totalSent = campaigns.reduce((sum, c) => sum + c.sent, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-dust-grey bg-on-accent text-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-powder-petal">
            <Sparkles className="h-3.5 w-3.5" />
            OMNICHANNEL MAIL &amp; SOCIAL SEQUENCES
          </span>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-white mt-2">
            Mail &amp; Social Campaign Hub
          </h1>
          <p className="font-body text-body-md text-fresh-sky mt-1">
            Orchestrate automated email sequences, Meta &amp; LinkedIn lead follow-ups, and WhatsApp broadcasts from one command center.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-sm bg-powder-petal px-5 py-3 font-label text-label-md font-semibold text-on-accent hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Mail / Social Sequence</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-light-surface-bright border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Active Sequences
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            {activeCount}
          </p>
          <p className="font-body text-body-sm text-success">
            Across Mail, Meta, WhatsApp &amp; LinkedIn
          </p>
        </article>
        <article className="bg-powder-petal/45 border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Total Touchpoints Sent
          </span>
          <p className="font-headline text-headline-lg text-on-accent tabular-nums mt-1">
            {totalSent.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Automated emails &amp; social replies
          </p>
        </article>
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Avg Mail Open Rate
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            68.7%
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Branded SMTP + dynamic personalization
          </p>
        </article>
        <article className="bg-almond-silk/65 border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-on-accent uppercase">
            Lead Reply Conversion
          </span>
          <p className="font-headline text-headline-lg text-on-accent tabular-nums mt-1">
            23.9%
          </p>
          <p className="font-body text-body-sm text-on-accent">
            Direct calendar &amp; CRM booking lift
          </p>
        </article>
      </section>

      {/* Filter & Search Bar */}
      <div className="rounded-md border border-dust-grey bg-light-surface-bright p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {["all", "Email", "Meta Ads", "WhatsApp", "LinkedIn", "Google Ads"].map(
            (ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`rounded-sm px-3 py-1.5 font-label text-label-sm cursor-pointer transition-colors ${
                  channelFilter === ch
                    ? "bg-yale-blue text-white"
                    : "bg-parchment border border-dust-grey text-on-accent hover:bg-linen"
                }`}
              >
                {ch === "all" ? "All Channels" : ch}
              </button>
            )
          )}
        </div>

        <div className="relative min-w-[240px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-vibrant-blue" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search mail or social sequences..."
            className="w-full rounded-sm bg-parchment border border-dust-grey pl-9 pr-3 py-2 font-body text-body-sm focus:border-yale-blue focus:outline-none"
          />
        </div>
      </div>

      {/* Sequences Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((cmp) => (
          <article
            key={cmp.id}
            className="bg-light-surface-bright border border-dust-grey rounded-md p-5 flex flex-col justify-between gap-4 hover:border-yale-blue transition-colors"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-linen border border-dust-grey font-label text-label-sm text-yale-blue">
                  <PlatformIcon platform={cmp.iconId} className="h-4 w-4" />
                  {cmp.channel}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                    cmp.status === "Active"
                      ? "bg-[#E6F4EC] text-success"
                      : "bg-linen text-light-on-surface-variant"
                  }`}
                >
                  {cmp.status}
                </span>
              </div>

              <div>
                <h2 className="font-title text-title-lg text-on-accent">
                  {cmp.title}
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                  Audience: {cmp.audience}
                </p>
                <p className="font-mono text-mono-sm text-yale-blue mt-1.5">
                  {cmp.cadence}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-3 border-t border-light-outline-variant">
              <div className="grid grid-cols-3 gap-2 text-center bg-parchment rounded-sm p-2.5 border border-light-outline-variant">
                <div>
                  <span className="block font-label text-[10px] text-light-on-surface-variant uppercase">
                    Sent
                  </span>
                  <span className="font-mono text-xs font-bold text-on-accent">
                    {cmp.sent.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-[10px] text-light-on-surface-variant uppercase">
                    Open
                  </span>
                  <span className="font-mono text-xs font-bold text-yale-blue">
                    {cmp.openRate}
                  </span>
                </div>
                <div>
                  <span className="block font-label text-[10px] text-light-on-surface-variant uppercase">
                    Replies
                  </span>
                  <span className="font-mono text-xs font-bold text-success">
                    {cmp.replyRate}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleStatus(cmp.id)}
                  className={`flex-1 rounded-sm px-3 py-2 font-label text-label-sm font-semibold cursor-pointer transition-colors ${
                    cmp.status === "Active"
                      ? "bg-linen border border-dust-grey text-on-accent hover:bg-powder-petal/60"
                      : "bg-yale-blue text-white hover:bg-on-accent"
                  }`}
                >
                  {cmp.status === "Active" ? "Pause Sequence" : "Activate Sequence"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Create Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-background/70 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-md border border-dust-grey bg-light-surface-bright p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-sm p-1.5 text-light-on-surface-variant hover:bg-linen cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="font-headline text-headline-sm text-yale-blue mb-1">
              Create Mail / Social Sequence
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-4">
              Trigger automated email drips or instant social replies whenever a new lead enters your CRM.
            </p>
            <form onSubmit={handleCreate} className="space-y-3.5">
              <div>
                <label className="block font-label text-label-md text-on-accent mb-1">
                  Sequence Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Meta Inbound Welcome + Mail Drip"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-accent mb-1">
                  Primary Channel
                </label>
                <select
                  value={form.channel}
                  onChange={(e) => setForm({ ...form, channel: e.target.value })}
                  className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                >
                  <option value="Email">Email (Branded SMTP)</option>
                  <option value="Meta Ads">Meta Ads (FB / IG)</option>
                  <option value="WhatsApp">WhatsApp Cloud</option>
                  <option value="LinkedIn">LinkedIn Lead Gen</option>
                  <option value="Google Ads">Google Ads</option>
                </select>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-accent mb-1">
                  Target Segment
                </label>
                <input
                  type="text"
                  value={form.audience}
                  onChange={(e) =>
                    setForm({ ...form, audience: e.target.value })
                  }
                  className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-accent mb-1">
                  Follow-Up Cadence
                </label>
                <input
                  type="text"
                  value={form.cadence}
                  onChange={(e) =>
                    setForm({ ...form, cadence: e.target.value })
                  }
                  className="w-full rounded-sm border border-dust-grey bg-parchment px-3 py-2 text-sm focus:border-yale-blue focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-label-md font-semibold text-white hover:bg-on-accent cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Launch Sequence
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
