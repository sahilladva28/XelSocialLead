"use client";

import { useState } from "react";
import { useCrm } from "@/context/CrmContext";

const INITIAL_RULES = [
  {
    id: "social",
    title: "Meta & Instagram Social Ads Desk",
    meta: "6 reps · Facebook & IG Instant Forms · 15-min SLA",
    active: true,
  },
  {
    id: "search",
    title: "Google Search & Website High-Intent Desk",
    meta: "5 reps · Google Ads + Partner Portal · 10-min SLA",
    active: true,
  },
  {
    id: "whatsapp",
    title: "WhatsApp Cloud & Live Chat Desk",
    meta: "4 reps · WhatsApp Official API · 15-min SLA",
    active: true,
  },
  {
    id: "mail",
    title: "Email Sequences & LinkedIn B2B Desk",
    meta: "3 reps · LinkedIn Lead Gen + SMTP Replies · 20-min SLA",
    active: false,
  },
];

export default function SlaEnginePage() {
  const { users, settings } = useCrm();
  const [rules, setRules] = useState(INITIAL_RULES);

  const toggleRule = (id) => {
    setRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, active: !r.active } : r))
    );
  };

  const activeReps = users?.filter((u) => u.role !== "viewer") || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider">
            OMNICHANNEL AUTOMATION
          </span>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue mt-0.5">
            Round-Robin &amp; SLA Routing Engine
          </h1>
        </div>
        <span className="px-3 py-1.5 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
          {settings?.autoAssignRoundRobin
            ? "Workspace Round-Robin: Active"
            : "15-Min Auto-Escalation Active"}
        </span>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Avg First Response
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            1m 12s
          </p>
          <p className="font-body text-body-sm text-success">
            3.8x faster than manual
          </p>
        </article>
        <article className="bg-powder-petal border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Active Sales Reps
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {activeReps.length || 18}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Across 4 channel desks
          </p>
        </article>
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            SLA Compliance
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            97.4%
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Within 15-min window
          </p>
        </article>
        <article className="bg-almond-silk border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface uppercase">
            Auto-Escalations
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            3
          </p>
          <p className="font-body text-body-sm text-light-on-surface">
            Re-routed automatically today
          </p>
        </article>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-light-surface-bright border border-dust-grey rounded-md p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-lg text-yale-blue">
              Channel-Desk Routing Rules
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Toggle automated round-robin queues per social, mail, and web channel
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {rules.map((r) => (
              <div
                key={r.id}
                className="p-4 rounded-sm bg-parchment border border-dust-grey flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-title text-title-md text-light-on-surface">
                    {r.title}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {r.meta}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleRule(r.id)}
                  className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer transition-colors ${
                    r.active
                      ? "bg-yale-blue text-white"
                      : "bg-powder-petal border border-dust-grey text-light-on-surface"
                  }`}
                >
                  {r.active ? "Active" : "Paused"}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-light-surface-bright border border-dust-grey rounded-md p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-lg text-yale-blue">
              Live Team Queue
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Next-up assignment order &amp; current active load
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            {activeReps.length > 0 ? (
              activeReps.slice(0, 5).map((member, idx) => (
                <div
                  key={member.id}
                  className={`p-3 rounded-sm border border-dust-grey flex items-center justify-between ${
                    idx === 0 ? "bg-powder-petal" : "bg-parchment"
                  }`}
                >
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">
                      {idx + 1}. {member.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant capitalize">
                      {member.role} · {member.department || "Sales & Growth"}
                    </p>
                  </div>
                  {idx === 0 ? (
                    <span className="px-2.5 py-0.5 rounded-sm bg-yale-blue text-white font-mono text-mono-sm">
                      Next Up
                    </span>
                  ) : (
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      Queue #{idx + 1}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-light-on-surface-variant">
                Add team members in Team &amp; Roles to populate the live queue.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
