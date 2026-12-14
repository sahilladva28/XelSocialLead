"use client";

import { useState } from "react";

const PERIOD_METRICS = {
  "30d": {
    spend: "$6,420",
    cpl: "$3.85",
    cpa: "$48.60",
    roas: "6.4x",
  },
  quarter: {
    spend: "$18,900",
    cpl: "$3.40",
    cpa: "$42.10",
    roas: "7.1x",
  },
};

export default function AdRoiPage() {
  const [period, setPeriod] = useState("30d");
  const metrics = PERIOD_METRICS[period];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider">
            SOCIAL, MAIL &amp; AD ATTRIBUTION
          </span>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue mt-0.5">
            Ad, Mail &amp; Conversion ROI Analytics
          </h1>
        </div>
        <div
          className="inline-flex rounded-sm bg-light-surface-bright border border-dust-grey p-1"
          role="tablist"
          aria-label="Analytics period"
        >
          <button
            type="button"
            onClick={() => setPeriod("30d")}
            className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer ${
              period === "30d"
                ? "bg-yale-blue text-white"
                : "text-light-on-surface hover:bg-linen"
            }`}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            onClick={() => setPeriod("quarter")}
            className={`px-3 py-1.5 rounded-sm font-label text-label-sm cursor-pointer ${
              period === "quarter"
                ? "bg-yale-blue text-white"
                : "text-light-on-surface hover:bg-linen"
            }`}
          >
            Full Quarter
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Total Campaign Spend
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            {metrics.spend}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Meta, Google, LinkedIn &amp; Mail
          </p>
        </article>
        <article className="bg-powder-petal border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Cost Per Lead
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {metrics.cpl}
          </p>
          <p className="font-body text-body-sm text-success">
            -18% vs prior cycle
          </p>
        </article>
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Cost Per Closed Deal
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            {metrics.cpa}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            132 closed-won deals attributed
          </p>
        </article>
        <article className="bg-almond-silk border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface uppercase">
            Blended Pipeline ROAS
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            {metrics.roas}
          </p>
          <p className="font-body text-body-sm text-light-on-surface">
            Net revenue return on spend
          </p>
        </article>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <article className="lg:col-span-7 bg-light-surface-bright border border-dust-grey rounded-md p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-lg text-yale-blue">
              Channel Attribution Breakdown
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Campaign spend mapped directly to qualified demos and closed-won deals
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-linen border-b border-dust-grey font-label text-label-sm text-yale-blue uppercase">
                  <th className="py-2.5 px-3">Campaign Channel</th>
                  <th className="py-2.5 px-3">Spend</th>
                  <th className="py-2.5 px-3">Leads</th>
                  <th className="py-2.5 px-3">Closed Won</th>
                  <th className="py-2.5 px-3 text-right">ROAS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dust-grey font-body text-body-sm">
                <tr>
                  <td className="py-3 px-3 font-title text-title-md text-light-on-surface">
                    Meta &amp; Instagram Lead Ads
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    $2,140
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    612
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    48
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-mono-sm text-success">
                    7.2x
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-title text-title-md text-light-on-surface">
                    Google Search Ads
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    $2,480
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    420
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    36
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-mono-sm text-success">
                    5.8x
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-title text-title-md text-light-on-surface">
                    WhatsApp Cloud &amp; Drip Mail
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    $820
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    318
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    29
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-mono-sm text-success">
                    6.9x
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-title text-title-md text-light-on-surface">
                    Partner &amp; Affiliate Network
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    $0
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    218
                  </td>
                  <td className="py-3 px-3 font-mono text-mono-sm tabular-nums">
                    31
                  </td>
                  <td className="py-3 px-3 text-right font-mono text-mono-sm text-light-on-surface">
                    Organic
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>

        <article className="lg:col-span-5 bg-light-surface-bright border border-dust-grey rounded-md p-6 flex flex-col gap-4">
          <div>
            <h2 className="font-title text-title-lg text-yale-blue">
              Team Conversion Leaderboard
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Lead-to-deal conversion performance across desks
            </p>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="p-3.5 rounded-sm bg-powder-petal border border-dust-grey flex items-center justify-between">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Social Inbound Desk
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  142 leads → 39 closed deals
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                27.4%
              </span>
            </div>
            <div className="p-3.5 rounded-sm bg-parchment border border-dust-grey flex items-center justify-between">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Mail &amp; Outbound Desk
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  94 leads → 27 closed deals
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                28.7%
              </span>
            </div>
            <div className="p-3.5 rounded-sm bg-parchment border border-dust-grey flex items-center justify-between">
              <div>
                <p className="font-title text-title-md text-light-on-surface">
                  Enterprise Partner Desk
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  76 leads → 18 closed deals
                </p>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                23.6%
              </span>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
