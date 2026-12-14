"use client";

import { ShieldAlert } from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import IntegrationsManager from "@/components/IntegrationsManager";

export default function IntegrationsPage() {
  const { user } = useCrm();

  if (user && user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl rounded-md border border-dust-grey bg-light-surface-bright p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-md bg-powder-petal/35 text-[#8E351A]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="font-headline text-lg font-bold text-deep-navy">Admin Access Required</h2>
        <p className="mt-1 text-sm text-slate-body">
          Only workspace administrators can configure lead capture integrations and webhook credentials.
        </p>
      </div>
    );
  }

  return <IntegrationsManager />;
}
