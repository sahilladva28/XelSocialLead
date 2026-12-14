"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";
import CrmLogo from "@/components/CrmLogo";

export default function SuperAdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@xelsociallead.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/super-admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-parchment text-light-on-surface flex flex-col">
      <header className="border-b border-dust-grey bg-linen">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <CrmLogo size="md" badgeText="ADMIN" />
          </Link>
          <div className="flex items-center gap-3 text-label-md font-label">
            <Link
              href="/login"
              className="text-light-on-surface-variant hover:text-yale-blue"
            >
              Workspace Login
            </Link>
            <Link
              href="/"
              className="px-3 py-1.5 rounded-sm bg-light-surface-bright border border-dust-grey text-light-on-surface hover:bg-powder-petal"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <div className="flex-1 attio-grid-bg flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md animate-lead-in overflow-hidden rounded-md border border-dust-grey bg-light-surface-bright shadow-sm">
          <div className="bg-on-accent px-8 py-6 text-mint-cream">
            <div className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue border border-fresh-sky/30 px-2.5 py-0.5 font-mono text-[11px] text-fresh-sky">
              <ShieldCheck className="h-3.5 w-3.5" />
              SUPER ADMIN CONSOLE
            </div>
            <h1 className="mt-2.5 font-headline text-headline-md text-mint-cream">
              XelSocialLead Super Admin
            </h1>
            <p className="mt-1 text-xs text-almond-silk">
              Manage agency workspaces, demo enquiries, and subscription plans
            </p>
          </div>

          <div className="p-8">
            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-sm border border-[#BA1A1A]/35 bg-[#FFDAD6]/45 px-3.5 py-2.5 text-xs font-medium text-[#BA1A1A]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-label text-label-md text-deep-navy">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-body" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-yale-blue/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-md text-deep-navy">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-body" />
                  <input
                    type="password"
                    required
                    placeholder="Enter super admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-yale-blue/20"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-label-lg text-white hover:bg-deep-navy disabled:opacity-60 transition-colors cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In to Super Admin
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-dust-grey pt-4 text-xs">
              <Link href="/" className="font-medium text-yale-blue hover:underline">
                ← Back to Home
              </Link>
              <Link href="/login" className="font-medium text-slate-body hover:text-yale-blue">
                Agency CRM Login →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
