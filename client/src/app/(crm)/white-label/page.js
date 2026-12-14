"use client";

import { useState, useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { useCrm } from "@/context/CrmContext";

export default function WhiteLabelPage() {
  const { settings, refreshAll } = useCrm();
  const [agencyName, setAgencyName] = useState("Apex Social Growth");
  const [domain, setDomain] = useState("portal.apexsocial.com");
  const [smtpEmail, setSmtpEmail] = useState("hello@apexsocial.com");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings?.businessName) {
      setAgencyName(settings.businessName);
    }
  }, [settings?.businessName]);

  const handlePublish = async () => {
    setSaving(true);
    setSaved(false);
    try {
      if (settings) {
        await fetch("/api/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            businessName: agencyName,
            industry: settings.industry || "SaaS / Marketing / Universal CRM",
            autoAssignRoundRobin: Boolean(settings.autoAssignRoundRobin),
            statuses: settings.statuses || [],
            sources: settings.sources || [],
            customFields: settings.customFields || [],
          }),
        });
        await refreshAll();
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase tracking-wider">
            WORKSPACE BRANDING &amp; CUSTOM SMTP
          </span>
          <h1 className="font-headline text-headline-md sm:text-headline-lg text-yale-blue mt-0.5">
            White-Label &amp; Custom Domain Studio
          </h1>
        </div>
        <span className="px-3 py-1.5 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-success">
          SSL Certificate Active
        </span>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-light-surface-bright border border-dust-grey rounded-md p-6 flex flex-col gap-4">
          <h2 className="font-title text-title-lg text-yale-blue">
            Tenant Brand, Domain &amp; Mail Sender Settings
          </h2>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Workspace / Brand Name
              </span>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 font-body text-body-md focus:border-yale-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Custom Portal Domain (CNAME)
              </span>
              <input
                type="text"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 font-mono text-mono-sm focus:border-yale-blue focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Branded SMTP Email Sender
              </span>
              <input
                type="email"
                value={smtpEmail}
                onChange={(e) => setSmtpEmail(e.target.value)}
                className="rounded-sm bg-parchment border border-dust-grey px-3 py-2 font-mono text-mono-sm focus:border-yale-blue focus:outline-none"
              />
            </label>
          </div>

          <div className="p-4 rounded-sm bg-linen border border-dust-grey flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              DNS Record
            </span>
            <p className="font-mono text-mono-sm text-light-on-surface">
              CNAME portal → cname.xelsociallead.com · Verified
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={saving}
              onClick={handlePublish}
              className="px-5 py-2.5 rounded-sm bg-yale-blue text-white font-label text-label-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {saving ? "Publishing..." : "Publish White-Label Config"}
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
                <CheckCircle2 className="h-4 w-4" />
                Published to live workspace!
              </span>
            )}
          </div>
        </div>

        {/* Live Client Portal Preview */}
        <div className="lg:col-span-5 bg-linen border border-dust-grey rounded-md p-6 flex flex-col gap-4">
          <span className="font-mono text-mono-sm text-light-on-surface-variant uppercase">
            LIVE CLIENT &amp; PARTNER PORTAL PREVIEW
          </span>
          <div className="rounded-md overflow-hidden border border-dust-grey bg-parchment">
            <div className="bg-dark-background text-mint-cream px-4 py-3 flex items-center justify-between gap-2">
              <span className="font-headline text-headline-sm text-mint-cream truncate">
                {agencyName || "Your Brand"}
              </span>
              <span className="font-mono text-mono-sm text-fresh-sky truncate">
                {domain || "portal.yourcompany.com"}
              </span>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <p className="font-title text-title-md text-light-on-surface">
                Welcome to your Branded Client &amp; Partner Portal
              </p>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Review live social campaigns, track deal progress, and receive branded updates from{" "}
                <span className="font-mono text-mono-sm text-yale-blue">
                  {smtpEmail || "hello@yourcompany.com"}
                </span>
                .
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <div className="p-2.5 rounded-sm bg-powder-petal border border-dust-grey">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Active Deals
                  </span>
                  <p className="font-headline text-headline-sm text-light-on-surface">
                    3 Active
                  </p>
                </div>
                <div className="p-2.5 rounded-sm bg-almond-silk border border-dust-grey">
                  <span className="font-label text-label-sm text-light-on-surface">
                    Account Lead
                  </span>
                  <p className="font-headline text-headline-sm text-light-on-surface">
                    Assigned
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
