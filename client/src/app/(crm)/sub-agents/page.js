"use client";

import { useState, useMemo } from "react";
import { UserPlus, X } from "lucide-react";

const INITIAL_PARTNERS = [
  {
    id: "PT-104",
    name: "Apex Digital Collective",
    city: "New Delhi",
    tier: "Platinum",
    tierLabel: "Platinum (15%)",
    referred: 64,
    closedDeals: 28,
    pendingAmount: 6400,
    settled: false,
  },
  {
    id: "PT-119",
    name: "Horizon Media Partners",
    city: "London",
    tier: "Gold",
    tierLabel: "Gold (12%)",
    referred: 48,
    closedDeals: 19,
    pendingAmount: 4250,
    settled: false,
  },
  {
    id: "PT-128",
    name: "Meridian Growth Agency",
    city: "Toronto",
    tier: "Platinum",
    tierLabel: "Platinum (15%)",
    referred: 52,
    closedDeals: 22,
    pendingAmount: 5100,
    settled: false,
  },
  {
    id: "PT-141",
    name: "Crestline Lead Network",
    city: "Austin",
    tier: "Standard",
    tierLabel: "Standard (10%)",
    referred: 31,
    closedDeals: 12,
    pendingAmount: 2850,
    settled: true,
  },
];

export default function PartnersPage() {
  const [partners, setPartners] = useState(INITIAL_PARTNERS);
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    city: "",
    tier: "Standard",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (tier !== "all" && p.tier !== tier) return false;
      if (
        q &&
        !`${p.name} ${p.city} ${p.id}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [partners, search, tier]);

  const pendingTotal = useMemo(
    () =>
      partners
        .filter((p) => !p.settled)
        .reduce((acc, p) => acc + p.pendingAmount, 0) + 8850,
    [partners]
  );

  const settledTotal = useMemo(
    () =>
      partners
        .filter((p) => p.settled)
        .reduce((acc, p) => acc + p.pendingAmount, 0) + 65600,
    [partners]
  );

  const approvePayout = (id) => {
    setPartners((prev) =>
      prev.map((p) => (p.id === id ? { ...p, settled: true } : p))
    );
  };

  const handleOnboard = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const rate =
      form.tier === "Platinum" ? "15%" : form.tier === "Gold" ? "12%" : "10%";
    setPartners((prev) => [
      {
        id: `PT-${Math.floor(150 + Math.random() * 800)}`,
        name: form.name.trim(),
        city: form.city.trim() || "Global",
        tier: form.tier,
        tierLabel: `${form.tier} (${rate})`,
        referred: 0,
        closedDeals: 0,
        pendingAmount: 0,
        settled: true,
      },
      ...prev,
    ]);
    setForm({ name: "", city: "", tier: "Standard" });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider">
            PARTNER NETWORK &amp; AFFILIATE PAYOUTS
          </span>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue mt-0.5">
            Partner &amp; Affiliate Portal
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-yale-blue text-white font-label text-label-md hover:opacity-95 cursor-pointer"
        >
          <UserPlus className="h-4 w-4" />
          <span>Onboard Partner</span>
        </button>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Active Partners
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            {38 + partners.length}
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Agencies, affiliates &amp; resellers
          </p>
        </article>
        <article className="bg-powder-petal border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Locked Attributions
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            218
          </p>
          <p className="font-body text-body-sm text-success">
            180-day duplicate lock active
          </p>
        </article>
        <article className="bg-linen border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
            Pending Payouts
          </span>
          <p className="font-headline text-headline-lg text-yale-blue tabular-nums mt-1">
            ${pendingTotal.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-warning">
            Partner invoices ready
          </p>
        </article>
        <article className="bg-almond-silk border border-dust-grey rounded-md p-5">
          <span className="font-label text-label-sm text-light-on-surface uppercase">
            Settled This Quarter
          </span>
          <p className="font-headline text-headline-lg text-light-on-surface tabular-nums mt-1">
            ${settledTotal.toLocaleString()}
          </p>
          <p className="font-body text-body-sm text-light-on-surface">
            100% reconciled with closed deals
          </p>
        </article>
      </section>

      {/* Partner Directory & Commission Ledger */}
      <section className="bg-light-surface-bright border border-dust-grey rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search partner agency or city..."
              className="w-64 rounded-sm bg-parchment border border-dust-grey px-3 py-2 font-body text-body-sm focus:border-yale-blue focus:outline-none"
            />
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value)}
              aria-label="Filter by partner tier"
              className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 font-label text-label-md focus:border-yale-blue focus:outline-none"
            >
              <option value="all">All Tiers</option>
              <option value="Platinum">Platinum (15%)</option>
              <option value="Gold">Gold (12%)</option>
              <option value="Standard">Standard (10%)</option>
            </select>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            Attribution Lock: Email + Phone
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-linen border-b border-dust-grey font-label text-label-sm text-yale-blue uppercase">
                <th className="py-3 px-4">Partner Agency</th>
                <th className="py-3 px-4">Tier</th>
                <th className="py-3 px-4">Referred Leads</th>
                <th className="py-3 px-4">Closed Deals</th>
                <th className="py-3 px-4">Pending Payout</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dust-grey font-body text-body-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-parchment/60">
                  <td className="py-3.5 px-4">
                    <p className="font-title text-title-md text-light-on-surface">
                      {p.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {p.city} · Partner ID #{p.id}
                    </p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-sm border border-dust-grey font-label text-label-sm ${
                        p.tier === "Platinum" ? "bg-powder-petal" : "bg-parchment"
                      }`}
                    >
                      {p.tierLabel}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-sm tabular-nums">
                    {p.referred}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-sm tabular-nums">
                    {p.closedDeals}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-mono-md text-light-on-surface tabular-nums">
                    ${p.pendingAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {p.settled ? (
                      <span className="px-3 py-1.5 rounded-sm bg-almond-silk text-light-on-surface font-label text-label-sm">
                        Settled
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => approvePayout(p.id)}
                        className="px-3 py-1.5 rounded-sm bg-yale-blue text-white font-label text-label-sm hover:opacity-95 cursor-pointer"
                      >
                        Approve Payout
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Onboard Partner Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-dark-background/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-light-surface-bright border border-dust-grey rounded-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-yale-blue">
                Onboard New Partner
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-light-on-surface-variant hover:text-yale-blue cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleOnboard} className="flex flex-col gap-3">
              <input
                type="text"
                required
                placeholder="Partner Agency Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 text-sm"
              />
              <input
                type="text"
                required
                placeholder="City & Country *"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 text-sm"
              />
              <select
                value={form.tier}
                onChange={(e) => setForm({ ...form, tier: e.target.value })}
                className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 text-sm font-label"
              >
                <option value="Standard">Standard (10% Commission)</option>
                <option value="Gold">Gold (12% Commission)</option>
                <option value="Platinum">Platinum (15% Commission)</option>
              </select>
              <button
                type="submit"
                className="mt-2 py-2.5 rounded-sm bg-yale-blue text-white font-label text-label-md cursor-pointer"
              >
                Create Partner Portal Access
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
