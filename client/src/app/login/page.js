"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
} from "lucide-react";
import CrmLogo from "@/components/CrmLogo";

export default function LoginPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const emailParam = params.get("email");
      const expiredParam = params.get("expired");
      const deactivatedParam = params.get("deactivated");
      if (emailParam) {
        setForm((prev) => ({ ...prev, email: emailParam }));
      }
      if (expiredParam === "1") {
        setError(
          "Your demo session has expired. Please purchase a plan on the landing page to continue."
        );
      } else if (deactivatedParam === "1") {
        setError(
          "Your session ended because your account was deactivated or removed by the administrator."
        );
      }
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    fetch("/api/auth/me", { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        if (data?.user) {
          router.push("/dashboard");
        }
      })
      .catch(() => {})
      .finally(() => clearTimeout(timeoutId));

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password");
        setSubmitting(false);
        return;
      }

      router.push(data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-parchment text-light-on-surface flex flex-col">
      <header className="border-b border-dust-grey bg-linen">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-8 lg:px-10 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <CrmLogo size="md" />
          </Link>
          <div className="flex items-center gap-3 text-label-md font-label">
            <Link
              href="/admin/login"
              className="text-light-on-surface-variant hover:text-yale-blue"
            >
              Super Admin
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
        <div className="w-full max-w-md animate-lead-in">
          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-8 shadow-sm">
            <div className="mb-6">
              <span className="inline-block px-2.5 py-0.5 rounded-sm bg-powder-petal border border-dust-grey font-mono text-mono-sm text-light-on-surface">
                UNIVERSAL SOCIAL &amp; LEAD CRM
              </span>
              <h1 className="mt-2 font-headline text-headline-md text-yale-blue">
                Sign in to your workspace
              </h1>
              <p className="mt-1 text-body-sm text-light-on-surface-variant">
                Enter your team, manager, or workspace admin credentials
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-start gap-2.5 rounded-sm border border-light-error/40 bg-light-error-container px-3.5 py-2.5 text-xs font-medium text-light-error">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block font-label text-label-md text-light-on-surface">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-light-on-surface-variant" />
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-label text-label-md text-light-on-surface">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-light-on-surface-variant" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="w-full rounded-sm border border-dust-grey bg-parchment pl-9 pr-10 py-2 text-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:border-yale-blue focus:outline-none focus:ring-2 focus:ring-yale-blue/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-2 rounded-sm p-1 text-light-on-surface-variant hover:bg-linen cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-label-lg text-white hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {submitting ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-dust-grey pt-4 flex items-center justify-between text-xs">
              <Link href="/" className="font-medium text-yale-blue hover:underline">
                ← Back to Home &amp; Pricing
              </Link>
              <Link
                href="/admin/login"
                className="font-medium text-light-on-surface-variant hover:text-yale-blue"
              >
                Super Admin →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
