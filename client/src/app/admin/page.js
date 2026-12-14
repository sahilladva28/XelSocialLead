"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  LayoutDashboard,
  Users,
  Clock,
  CreditCard,
  LogOut,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Trash2,
  KeyRound,
  Copy,
  Check,
  Eye,
  EyeOff,
  DollarSign,
  PlusCircle,
  PowerOff,
  Pencil,
  X,
  Mail,
  Phone,
  Building2,
  Calendar,
  Save,
  UserPlus,
  AlertCircle,
} from "lucide-react";
import { AdminOverviewSkeleton, Skeleton } from "@/components/Skeleton";
import CrmLogo from "@/components/CrmLogo";

function formatRemaining(expiresAt) {
  if (!expiresAt) return "—";
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "Expired";
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hrs}h ${remMins}m left`;
}

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState("overview"); // overview | users | demos | payments
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [userFilter, setUserFilter] = useState("all"); // all | paid | demo | active | inactive
  const [paymentFilter, setPaymentFilter] = useState("all"); // all | purchase | demo
  const [revealedPass, setRevealedPass] = useState({});
  const [copiedId, setCopiedId] = useState("");
  const [busyId, setBusyId] = useState("");
  const [toast, setToast] = useState("");
  const [loadError, setLoadError] = useState("");
  const [drawerUserId, setDrawerUserId] = useState("");
  const [drawerMode, setDrawerMode] = useState("view"); // "view" | "edit"
  const [drawerDetails, setDrawerDetails] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    phone: "",
    companyName: "",
    role: "admin",
    plan: "free",
    billingCycle: "none",
    isActive: true,
  });
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState("");
  const [addForm, setAddForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    companyName: "",
    role: "admin",
    plan: "starter",
    billingCycle: "monthly",
    isActive: true,
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const fetchOverview = useCallback(async () => {
    setLoadError("");
    try {
      const res = await fetch("/api/super-admin/overview");
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      const json = await res.json();
      if (!res.ok) {
        setLoadError(json.error || "Failed to load Super Admin data");
        return;
      }
      setData(json);
    } catch {
      setLoadError("Network error while connecting to Admin API");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const fetchDrawerDetails = useCallback(async (uid) => {
    if (!uid) {
      setDrawerDetails(null);
      return;
    }
    setDrawerLoading(true);
    try {
      const res = await fetch(`/api/super-admin/users/${uid}`);
      if (res.ok) {
        const json = await res.json();
        setDrawerDetails(json);
      }
    } finally {
      setDrawerLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDrawerDetails(drawerUserId);
  }, [drawerUserId, fetchDrawerDetails]);

  const handleLogout = async () => {
    await fetch("/api/super-admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
  };

  const copyText = (val, tag) => {
    navigator.clipboard.writeText(val);
    setCopiedId(tag);
    setTimeout(() => setCopiedId(""), 1600);
  };

  const patchUser = async (userId, payload, successMessage) => {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/super-admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await fetchOverview();
        if (successMessage) showToast(successMessage);
      }
    } finally {
      setBusyId("");
    }
  };

  const deleteUser = async (userId, email) => {
    if (!window.confirm(`Delete user ${email} and their orders permanently?`)) {
      return;
    }
    setBusyId(userId);
    try {
      const res = await fetch(`/api/super-admin/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        await fetchOverview();
        showToast(`Deleted ${email}`);
      }
    } finally {
      setBusyId("");
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setAddError("");
    setAddLoading(true);
    try {
      const res = await fetch("/api/super-admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setAddError(json.error || "Failed to add user");
        return;
      }
      await fetchOverview();
      setAddModalOpen(false);
      setAddForm({
        name: "",
        email: "",
        password: "",
        phone: "",
        companyName: "",
        role: "admin",
        plan: "starter",
        billingCycle: "monthly",
        isActive: true,
      });
      showToast(
        `Added ${json.user.email} (Password: ${json.user.visiblePassword})`
      );
    } catch {
      setAddError("Network error while creating user");
    } finally {
      setAddLoading(false);
    }
  };

  const stats = data?.stats || {
    totalUsers: 0,
    paidUsers: 0,
    activeDemos: 0,
    expiredDemos: 0,
    totalRevenue: 0,
    totalPayments: 0,
    totalDemoEnquiries: 0,
  };

  const users = data?.users || [];
  const orders = data?.orders || [];

  const filteredUsers = users.filter((u) => {
    if (userFilter === "paid" && u.isDemo) return false;
    if (userFilter === "demo" && !u.isDemo) return false;
    if (userFilter === "active" && !u.isActive) return false;
    if (userFilter === "inactive" && u.isActive) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.companyName || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const demoEnquiries = orders.filter((o) => {
    if (o.type !== "demo") return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        (o.companyName || "").toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredOrders = orders.filter((o) => {
    if (paymentFilter !== "all" && o.type !== paymentFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        o.customerName.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.transactionId.toLowerCase().includes(q) ||
        o.planName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const navItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "All Users", icon: Users, count: stats.totalUsers },
    {
      id: "demos",
      label: "Demo Enquiries",
      icon: Clock,
      count: stats.totalDemoEnquiries,
    },
    {
      id: "payments",
      label: "Payments & Plans",
      icon: CreditCard,
      count: stats.totalPayments,
    },
  ];

  return (
    <div className="min-h-screen bg-parchment text-light-on-surface flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 md:fixed md:inset-y-0 bg-dark-background text-dark-on-background flex flex-col justify-between border-r border-dark-outline-variant">
        <div>
          <div className="flex flex-col gap-1.5 px-5 py-4 border-b border-dark-outline-variant">
            <CrmLogo light badgeText="ADMIN" />
            <p className="text-[11px] font-mono text-fresh-sky font-semibold">
              Super Admin Console
            </p>
          </div>

          <nav className="space-y-1 px-3 py-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex w-full items-center justify-between rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-yale-blue text-white border border-fresh-sky/40"
                      : "text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-mint-cream"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`rounded-sm px-2 py-0.5 font-mono text-[11px] font-bold ${
                        active
                          ? "bg-dark-surface-container text-fresh-sky"
                          : "bg-dark-surface-container text-dark-on-surface-variant"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-dark-outline-variant p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-sm border border-dark-outline-variant bg-dark-surface-container px-3 py-2 text-xs font-semibold text-mint-cream hover:bg-dark-surface-container-high cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 md:pl-64 min-w-0">
        <main className="w-full p-4 sm:p-6 space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-md border border-dust-grey bg-light-surface-bright px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-headline text-headline-md text-yale-blue">
                {navItems.find((n) => n.id === tab)?.label}
              </h2>
              <span className="px-2 py-0.5 rounded-sm bg-mint-cream border border-dust-grey font-mono text-[11px] text-success">
                xelsociallead_crm
              </span>
            </div>
            <p className="text-xs text-light-on-surface-variant">
              Multi-tenant agency directory, credentials, and plan controls
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-light-on-surface-variant" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, email, TXN..."
                className="w-56 rounded-sm border border-dust-grey bg-parchment pl-9 pr-3 py-2 text-xs focus:border-yale-blue focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={fetchOverview}
              className="inline-flex items-center gap-1.5 rounded-sm border border-dust-grey bg-linen px-3.5 py-2 text-xs font-semibold text-yale-blue hover:bg-powder-petal cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>
        </div>

        {loadError && (
          <div className="flex items-center justify-between gap-3 rounded-sm border border-[#BA1A1A]/30 bg-[#FFDAD6]/45 px-4 py-3 text-xs font-semibold text-[#BA1A1A]">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={fetchOverview}
              className="rounded-sm bg-[#BA1A1A] px-3 py-1 text-white hover:opacity-90 cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {toast && (
          <div className="flex items-center gap-2 rounded-sm border border-[#0F5132]/25 bg-[#E6F4EC] px-4 py-2.5 text-xs font-semibold text-[#0F5132]">
            <CheckCircle2 className="h-4 w-4" />
            {toast}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Total Revenue
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-mint-cream border border-dust-grey text-success">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-headline text-headline-lg text-yale-blue tabular-nums">
              ${stats.totalRevenue}
            </p>
            <p className="mt-1 text-[11px] text-light-on-surface-variant">
              {stats.totalPayments} paid orders
            </p>
          </div>

          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Paid Subscribers
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-linen border border-dust-grey text-yale-blue">
                <CreditCard className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-headline text-headline-lg text-yale-blue tabular-nums">
              {stats.paidUsers}
            </p>
            <p className="mt-1 text-[11px] text-light-on-surface-variant">
              Out of {stats.totalUsers} total accounts
            </p>
          </div>

          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Active Demo Users
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-powder-petal border border-dust-grey text-warning">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-headline text-headline-lg text-yale-blue tabular-nums">
              {stats.activeDemos}
            </p>
            <p className="mt-1 text-[11px] text-light-on-surface-variant">
              {stats.expiredDemos} expired / turned off
            </p>
          </div>

          <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Demo Enquiries
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-almond-silk border border-dust-grey text-yale-blue">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-headline text-headline-lg text-yale-blue tabular-nums">
              {stats.totalDemoEnquiries}
            </p>
            <p className="mt-1 text-[11px] text-light-on-surface-variant">
              2-hour auto-expiring trials
            </p>
          </div>
        </div>

        {loading ? (
          <AdminOverviewSkeleton />
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === "overview" && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 shadow-xs">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-headline text-sm font-bold text-deep-navy">
                      Recent Demo Enquiries
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab("demos")}
                      className="font-label text-xs font-semibold text-yale-blue hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {demoEnquiries.slice(0, 5).map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between rounded-sm border border-dust-grey/70 bg-parchment/60 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-xs font-bold text-deep-navy">
                            {d.customerName}{" "}
                            {d.companyName ? `(${d.companyName})` : ""}
                          </p>
                          <p className="text-[11px] text-slate-body">
                            {d.email} {d.phone ? `• ${d.phone}` : ""}
                          </p>
                        </div>
                        <span
                          className={`rounded-sm px-2.5 py-0.5 text-[11px] font-semibold ${
                            d.userActive
                              ? "bg-[#E6F4EC] text-[#0F5132]"
                              : "bg-linen text-slate-body"
                          }`}
                        >
                          {d.userActive
                            ? formatRemaining(d.demoExpiresAt)
                            : "Expired"}
                        </span>
                      </div>
                    ))}
                    {demoEnquiries.length === 0 && (
                      <p className="py-6 text-center text-xs text-slate-body">
                        No demo enquiries yet.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-md border border-dust-grey bg-light-surface-bright p-5 shadow-xs">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-headline text-sm font-bold text-deep-navy">
                      Recent Plan Payments
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab("payments")}
                      className="font-label text-xs font-semibold text-yale-blue hover:underline cursor-pointer"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {orders
                      .filter((o) => o.type === "purchase")
                      .slice(0, 5)
                      .map((o) => (
                        <div
                          key={o.id}
                          className="flex items-center justify-between rounded-sm border border-dust-grey/70 bg-parchment/60 px-3.5 py-2.5"
                        >
                          <div>
                            <p className="text-xs font-bold text-deep-navy">
                              {o.customerName} — {o.planName} ({o.billingCycle})
                            </p>
                            <p className="text-[11px] text-slate-body font-mono">
                              {o.transactionId} • {o.paymentMethod.toUpperCase()}
                            </p>
                          </div>
                          <span className="rounded-sm bg-[#E6F4EC] px-2.5 py-0.5 font-mono text-xs font-extrabold text-[#0F5132]">
                            ${o.amount}
                          </span>
                        </div>
                      ))}
                    {orders.filter((o) => o.type === "purchase").length ===
                      0 && (
                      <p className="py-6 text-center text-xs text-slate-body">
                        No paid orders yet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ALL USERS TAB */}
            {tab === "users" && (
              <div className="rounded-md border border-dust-grey bg-light-surface-bright shadow-xs overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dust-grey/70 p-4">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: "all", label: "All" },
                      { id: "paid", label: "Paid Plans" },
                      { id: "demo", label: "Demo Accounts" },
                      { id: "active", label: "Active" },
                      { id: "inactive", label: "Off / Expired" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setUserFilter(f.id)}
                        className={`rounded-sm px-3 py-1.5 font-label text-xs font-semibold cursor-pointer transition-colors ${
                          userFilter === f.id
                            ? "bg-yale-blue text-white"
                            : "bg-linen text-deep-navy hover:bg-powder-petal"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAddError("");
                      setAddModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-sm bg-yale-blue px-3.5 py-2 font-label text-xs font-bold text-white hover:bg-deep-navy cursor-pointer transition-colors"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Add User
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-linen text-slate-body uppercase font-label text-[11px] border-b border-dust-grey">
                      <tr>
                        <th className="px-4 py-3">User / Company</th>
                        <th className="px-4 py-3">Credentials</th>
                        <th className="px-4 py-3">Plan</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dust-grey/60">
                      {filteredUsers.map((u) => {
                        const revealed = revealedPass[u.id];
                        return (
                          <tr key={u.id} className="hover:bg-parchment/70 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <p className="font-bold text-deep-navy">
                                  {u.name}
                                </p>
                                {u.subUsersCount > 0 && (
                                  <span className="rounded-sm bg-almond-silk/45 px-2 py-0.5 text-[10px] font-bold text-yale-blue">
                                    +{u.subUsersCount} sub-user{u.subUsersCount > 1 ? "s" : ""}
                                  </span>
                                )}
                              </div>
                              <p className="text-slate-body">
                                {u.companyName || "—"} {u.phone ? `• ${u.phone}` : ""}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-mono text-deep-navy">{u.email}</p>
                              {u.visiblePassword && (
                                <div className="mt-1 flex items-center gap-1.5">
                                  <code className="rounded-sm bg-linen px-1.5 py-0.5 font-mono text-[11px] text-deep-navy">
                                    {revealed ? u.visiblePassword : "••••••••"}
                                  </code>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedPass((p) => ({
                                        ...p,
                                        [u.id]: !p[u.id],
                                      }))
                                    }
                                    className="text-slate-body hover:text-deep-navy cursor-pointer"
                                  >
                                    {revealed ? (
                                      <EyeOff className="h-3.5 w-3.5" />
                                    ) : (
                                      <Eye className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      copyText(u.visiblePassword, `u-${u.id}`)
                                    }
                                    className="text-slate-body hover:text-deep-navy cursor-pointer"
                                  >
                                    {copiedId === `u-${u.id}` ? (
                                      <Check className="h-3.5 w-3.5 text-[#0F5132]" />
                                    ) : (
                                      <Copy className="h-3.5 w-3.5" />
                                    )}
                                  </button>
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <select
                                disabled={busyId === u.id}
                                value={u.plan}
                                onChange={(e) =>
                                  patchUser(
                                    u.id,
                                    { plan: e.target.value },
                                    `Updated ${u.email} to ${e.target.value} plan`
                                  )
                                }
                                className="rounded-sm border border-dust-grey bg-parchment px-2 py-1 text-xs font-semibold capitalize text-deep-navy focus:border-yale-blue focus:outline-none"
                              >
                                <option value="free">Free</option>
                                <option value="demo">Demo</option>
                                <option value="starter">Starter</option>
                                <option value="growth">Growth</option>
                                <option value="enterprise">Enterprise</option>
                              </select>
                            </td>
                            <td className="px-4 py-3">
                              {u.isActive ? (
                                <span className="inline-flex items-center gap-1 rounded-sm bg-[#E6F4EC] px-2.5 py-0.5 font-semibold text-[#0F5132]">
                                  <CheckCircle2 className="h-3 w-3" />
                                  {u.isDemo
                                    ? formatRemaining(u.demoExpiresAt)
                                    : "Active"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-sm bg-[#FFDAD6]/50 px-2.5 py-0.5 font-semibold text-[#BA1A1A]">
                                  <XCircle className="h-3 w-3" />
                                  {u.isDemo ? "Demo Off" : "Deactivated"}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDrawerUserId(u.id);
                                    setDrawerMode("view");
                                    setEditForm({
                                      name: u.name,
                                      phone: u.phone || "",
                                      companyName: u.companyName || "",
                                      role: u.role || "admin",
                                      plan: u.plan || "free",
                                      billingCycle: u.billingCycle || "none",
                                      isActive: u.isActive,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-sm border border-yale-blue/25 bg-almond-silk/35 px-2.5 py-1 font-semibold text-yale-blue hover:bg-almond-silk/65 cursor-pointer"
                                  title="View Details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  View
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDrawerUserId(u.id);
                                    setDrawerMode("edit");
                                    setEditForm({
                                      name: u.name,
                                      phone: u.phone || "",
                                      companyName: u.companyName || "",
                                      role: u.role || "admin",
                                      plan: u.plan || "free",
                                      billingCycle: u.billingCycle || "none",
                                      isActive: u.isActive,
                                    });
                                  }}
                                  className="inline-flex items-center gap-1 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-1 font-semibold text-deep-navy hover:bg-linen cursor-pointer"
                                  title="Edit User"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === u.id}
                                  onClick={() => deleteUser(u.id, u.email)}
                                  className="inline-flex items-center gap-1 rounded-sm border border-[#BA1A1A]/25 bg-[#FFDAD6]/40 px-2.5 py-1 font-semibold text-[#BA1A1A] hover:bg-[#FFDAD6]/75 cursor-pointer"
                                  title="Delete User"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* DEMO ENQUIRIES TAB */}
            {tab === "demos" && (
              <div className="rounded-md border border-dust-grey bg-light-surface-bright shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-linen text-slate-body uppercase font-label text-[11px] border-b border-dust-grey">
                      <tr>
                        <th className="px-4 py-3">Lead / Enquiry</th>
                        <th className="px-4 py-3">Company &amp; Phone</th>
                        <th className="px-4 py-3">Booked At</th>
                        <th className="px-4 py-3">Demo Status</th>
                        <th className="px-4 py-3 text-right">Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dust-grey/60">
                      {demoEnquiries.map((d) => (
                        <tr key={d.id} className="hover:bg-parchment/70 transition-colors">
                          <td className="px-4 py-3">
                            <p className="font-bold text-deep-navy">
                              {d.customerName}
                            </p>
                            <p className="font-mono text-slate-body">{d.email}</p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-medium text-deep-navy">
                              {d.companyName || "—"}
                            </p>
                            <p className="text-slate-body">{d.phone || "—"}</p>
                          </td>
                          <td className="px-4 py-3 text-slate-body">
                            {d.createdAt
                              ? new Date(d.createdAt).toLocaleString()
                              : "—"}
                          </td>
                          <td className="px-4 py-3">
                            {d.userIsDemo === false ? (
                              <span className="rounded-sm bg-almond-silk/45 px-2.5 py-0.5 font-semibold text-yale-blue">
                                Converted ({d.userPlan})
                              </span>
                            ) : d.userActive ? (
                              <span className="rounded-sm bg-[#E6F4EC] px-2.5 py-0.5 font-semibold text-[#0F5132]">
                                Active • {formatRemaining(d.demoExpiresAt)}
                              </span>
                            ) : (
                              <span className="rounded-sm bg-[#FFDAD6]/50 px-2.5 py-0.5 font-semibold text-[#BA1A1A]">
                                Expired / Off
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {d.userId && (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setDrawerUserId(d.userId);
                                    setDrawerMode("view");
                                  }}
                                  className="inline-flex items-center gap-1 rounded-sm border border-yale-blue/25 bg-almond-silk/35 px-2.5 py-1 font-semibold text-yale-blue hover:bg-almond-silk/65 cursor-pointer"
                                  title="View Demo User & Sub-Users"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                  View
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === d.userId}
                                  onClick={() =>
                                    patchUser(
                                      d.userId,
                                      { extendDemoHours: 2 },
                                      `Extended demo by +2h for ${d.email}`
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-1 font-semibold text-deep-navy hover:bg-linen cursor-pointer"
                                >
                                  <PlusCircle className="h-3.5 w-3.5" />
                                  +2h Extend
                                </button>
                                {d.userActive && (
                                  <button
                                    type="button"
                                    disabled={busyId === d.userId}
                                    onClick={() =>
                                      patchUser(
                                        d.userId,
                                        { expireDemoNow: true },
                                        `Turned off demo for ${d.email}`
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded-sm border border-powder-petal bg-powder-petal/35 px-2.5 py-1 font-semibold text-[#8E351A] hover:bg-powder-petal/65 cursor-pointer"
                                  >
                                    <PowerOff className="h-3.5 w-3.5" />
                                    Turn Off
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={busyId === d.userId}
                                  onClick={() => deleteUser(d.userId, d.email)}
                                  className="inline-flex items-center gap-1 rounded-sm border border-[#BA1A1A]/25 bg-[#FFDAD6]/40 px-2.5 py-1 font-semibold text-[#BA1A1A] hover:bg-[#FFDAD6]/75 cursor-pointer"
                                  title="Delete Demo User & All Data"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {demoEnquiries.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-10 text-center text-slate-body"
                          >
                            No demo enquiries found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* PAYMENTS & PLANS TAB */}
            {tab === "payments" && (
              <div className="rounded-md border border-dust-grey bg-light-surface-bright shadow-xs overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dust-grey/70 p-4">
                  <div className="flex gap-1.5">
                    {[
                      { id: "all", label: "All Transactions" },
                      { id: "purchase", label: "Paid Purchases" },
                      { id: "demo", label: "Demo Bookings" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPaymentFilter(f.id)}
                        className={`rounded-sm px-3 py-1.5 font-label text-xs font-semibold cursor-pointer transition-colors ${
                          paymentFilter === f.id
                            ? "bg-yale-blue text-white"
                            : "bg-linen text-deep-navy hover:bg-powder-petal"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-linen text-slate-body uppercase font-label text-[11px] border-b border-dust-grey">
                      <tr>
                        <th className="px-4 py-3">Transaction ID</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Plan &amp; Cycle</th>
                        <th className="px-4 py-3">Method</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dust-grey/60">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-parchment/70 transition-colors">
                          <td className="px-4 py-3 font-mono font-semibold text-deep-navy">
                            {o.transactionId}
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-bold text-deep-navy">
                              {o.customerName}
                            </p>
                            <p className="text-slate-body">{o.email}</p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-semibold text-deep-navy">
                              {o.planName}
                            </span>{" "}
                            <span className="text-slate-body capitalize">
                              ({o.billingCycle})
                            </span>
                          </td>
                          <td className="px-4 py-3 uppercase text-slate-body font-semibold">
                            {o.paymentMethod}
                          </td>
                          <td className="px-4 py-3 font-mono font-extrabold text-deep-navy">
                            ${o.amount}
                          </td>
                          <td className="px-4 py-3">
                            {o.paymentStatus === "paid" ? (
                              <span className="rounded-sm bg-[#E6F4EC] px-2.5 py-0.5 font-semibold text-[#0F5132]">
                                Paid
                              </span>
                            ) : (
                              <span className="rounded-sm bg-powder-petal/45 px-2.5 py-0.5 font-semibold text-[#8E351A]">
                                Demo
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-slate-body">
                            {o.createdAt
                              ? new Date(o.createdAt).toLocaleString()
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
        </main>
      </div>

      {/* Right-Side Slide-Over User Details & Edit Panel */}
      {(() => {
        const drawerUser = drawerUserId
          ? users.find((u) => u.id === drawerUserId) || drawerDetails?.user
          : null;
        if (!drawerUser) return null;

        const userOrders = orders.filter(
          (o) =>
            o.userId === drawerUser.id ||
            o.email.toLowerCase() === drawerUser.email.toLowerCase()
        );

        return (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div
              className="fixed inset-0 bg-on-accent/45 backdrop-blur-xs"
              onClick={() => setDrawerUserId("")}
            />
            <aside className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-dust-grey bg-light-surface-bright shadow-2xl">
              {/* Drawer Header */}
              <div className="flex items-start justify-between bg-on-accent px-6 py-5 text-mint-cream">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-headline text-lg font-extrabold text-mint-cream">
                      {drawerUser.name}
                    </h3>
                    <span
                      className={`rounded-sm px-2.5 py-0.5 text-[11px] font-bold ${
                        drawerUser.isActive
                          ? "bg-[#E6F4EC] text-[#0F5132]"
                          : "bg-[#FFDAD6] text-[#BA1A1A]"
                      }`}
                    >
                      {drawerUser.isActive ? "Active" : "Turned Off"}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-almond-silk">
                    {drawerUser.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerUserId("")}
                  className="rounded-sm p-1.5 text-almond-silk hover:bg-yale-blue hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Mode Switcher */}
              <div className="flex items-center gap-2 border-b border-dust-grey bg-linen px-6 py-2.5">
                <button
                  type="button"
                  onClick={() => setDrawerMode("view")}
                  className={`rounded-sm px-3 py-1.5 font-label text-xs font-semibold cursor-pointer ${
                    drawerMode === "view"
                      ? "bg-light-surface-bright text-yale-blue shadow-xs border border-dust-grey"
                      : "text-slate-body hover:text-deep-navy"
                  }`}
                >
                  Full Details
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditForm({
                      name: drawerUser.name,
                      phone: drawerUser.phone || "",
                      companyName: drawerUser.companyName || "",
                      role: drawerUser.role || "admin",
                      plan: drawerUser.plan || "free",
                      billingCycle: drawerUser.billingCycle || "none",
                      isActive: drawerUser.isActive,
                    });
                    setDrawerMode("edit");
                  }}
                  className={`rounded-sm px-3 py-1.5 font-label text-xs font-semibold cursor-pointer ${
                    drawerMode === "edit"
                      ? "bg-light-surface-bright text-yale-blue shadow-xs border border-dust-grey"
                      : "text-slate-body hover:text-deep-navy"
                  }`}
                >
                  Edit User
                </button>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto bg-parchment/45 p-6 space-y-6">
                {drawerMode === "view" ? (
                  <>
                    {/* Profile Grid */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-sm border border-dust-grey bg-light-surface-bright p-3">
                        <p className="flex items-center gap-1.5 font-label text-[11px] font-semibold text-slate-body">
                          <Building2 className="h-3.5 w-3.5" />
                          Company
                        </p>
                        <p className="mt-1 text-xs font-bold text-deep-navy">
                          {drawerUser.companyName || "—"}
                        </p>
                      </div>
                      <div className="rounded-sm border border-dust-grey bg-light-surface-bright p-3">
                        <p className="flex items-center gap-1.5 font-label text-[11px] font-semibold text-slate-body">
                          <Phone className="h-3.5 w-3.5" />
                          Phone
                        </p>
                        <p className="mt-1 text-xs font-bold text-deep-navy">
                          {drawerUser.phone || "—"}
                        </p>
                      </div>
                      <div className="rounded-sm border border-dust-grey bg-light-surface-bright p-3">
                        <p className="flex items-center gap-1.5 font-label text-[11px] font-semibold text-slate-body">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Plan &amp; Role
                        </p>
                        <p className="mt-1 text-xs font-bold capitalize text-deep-navy">
                          {drawerUser.plan} ({drawerUser.role})
                        </p>
                      </div>
                      <div className="rounded-sm border border-dust-grey bg-light-surface-bright p-3">
                        <p className="flex items-center gap-1.5 font-label text-[11px] font-semibold text-slate-body">
                          <Calendar className="h-3.5 w-3.5" />
                          Joined
                        </p>
                        <p className="mt-1 text-xs font-bold text-deep-navy">
                          {drawerUser.createdAt
                            ? new Date(drawerUser.createdAt).toLocaleDateString()
                            : "—"}
                        </p>
                      </div>
                    </div>

                    {/* Credentials Card */}
                    <div className="rounded-md border border-dust-grey bg-linen/70 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="font-headline text-xs font-bold text-deep-navy">
                          CRM Login Credentials
                        </p>
                        <button
                          type="button"
                          disabled={busyId === drawerUser.id}
                          onClick={() =>
                            patchUser(
                              drawerUser.id,
                              { resetPassword: true },
                              `Password reset for ${drawerUser.email}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-sm border border-dust-grey bg-light-surface-bright px-2.5 py-1 text-[11px] font-semibold text-deep-navy hover:bg-linen cursor-pointer"
                        >
                          <KeyRound className="h-3 w-3" />
                          Reset Password
                        </button>
                      </div>
                      <div className="flex items-center justify-between rounded-sm bg-light-surface-bright px-3 py-2 border border-dust-grey">
                        <div>
                          <p className="text-[10px] text-slate-body">Email</p>
                          <p className="font-mono text-xs font-bold text-deep-navy">
                            {drawerUser.email}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(drawerUser.email, "drawer-email")
                          }
                          className="p-1.5 text-slate-body hover:text-deep-navy cursor-pointer"
                        >
                          {copiedId === "drawer-email" ? (
                            <Check className="h-3.5 w-3.5 text-[#0F5132]" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center justify-between rounded-sm bg-light-surface-bright px-3 py-2 border border-dust-grey">
                        <div>
                          <p className="text-[10px] text-slate-body">Password</p>
                          <p className="font-mono text-xs font-bold text-deep-navy">
                            {drawerUser.visiblePassword || "Not stored"}
                          </p>
                        </div>
                        {drawerUser.visiblePassword && (
                          <button
                            type="button"
                            onClick={() =>
                              copyText(
                                drawerUser.visiblePassword,
                                "drawer-pass"
                              )
                            }
                            className="p-1.5 text-slate-body hover:text-deep-navy cursor-pointer"
                          >
                            {copiedId === "drawer-pass" ? (
                              <Check className="h-3.5 w-3.5 text-[#0F5132]" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Quick Status & Demo Controls */}
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === drawerUser.id}
                        onClick={() =>
                          patchUser(
                            drawerUser.id,
                            { isActive: !drawerUser.isActive },
                            `${drawerUser.email} ${
                              drawerUser.isActive ? "turned off" : "activated"
                            }`
                          )
                        }
                        className={`rounded-sm px-3.5 py-2 text-xs font-semibold cursor-pointer ${
                          drawerUser.isActive
                            ? "border border-[#BA1A1A]/25 bg-[#FFDAD6]/45 text-[#BA1A1A] hover:bg-[#FFDAD6]/75"
                            : "border border-[#0F5132]/25 bg-[#E6F4EC] text-[#0F5132] hover:opacity-90"
                        }`}
                      >
                        {drawerUser.isActive
                          ? "Turn Off Account"
                          : "Activate Account"}
                      </button>

                      {drawerUser.isDemo && (
                        <button
                          type="button"
                          disabled={busyId === drawerUser.id}
                          onClick={() =>
                            patchUser(
                              drawerUser.id,
                              { extendDemoHours: 2 },
                              `Extended demo +2h for ${drawerUser.email}`
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-sm border border-yale-blue/25 bg-almond-silk/35 px-3.5 py-2 text-xs font-semibold text-yale-blue hover:bg-almond-silk/65 cursor-pointer"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Extend Demo +2h
                        </button>
                      )}
                    </div>

                    {/* User Dashboard Overview */}
                    <div className="space-y-3">
                      <h4 className="font-label text-xs font-bold uppercase tracking-wider text-slate-body">
                        User Dashboard Overview
                      </h4>
                      {drawerLoading ? (
                        <div className="space-y-3 rounded-sm border border-dust-grey bg-linen/50 p-4 animate-pulse">
                          <div className="grid grid-cols-3 gap-2.5">
                            <Skeleton className="h-14 w-full rounded-sm" />
                            <Skeleton className="h-14 w-full rounded-sm" />
                            <Skeleton className="h-14 w-full rounded-sm" />
                          </div>
                          <Skeleton className="h-10 w-full rounded-sm" />
                          <Skeleton className="h-10 w-full rounded-sm" />
                        </div>
                      ) : (
                        <>
                          <div className="grid grid-cols-4 gap-2">
                            <div className="rounded-sm border border-dust-grey bg-light-surface-bright p-2.5 text-center">
                              <p className="font-mono text-base font-extrabold text-deep-navy">
                                {drawerDetails?.dashboard?.totalLeads ?? 0}
                              </p>
                              <p className="text-[10px] font-semibold text-slate-body">
                                Total Leads
                              </p>
                            </div>
                            <div className="rounded-sm border border-dust-grey bg-[#E6F4EC]/70 p-2.5 text-center">
                              <p className="font-mono text-base font-extrabold text-[#0F5132]">
                                {drawerDetails?.dashboard?.wonLeads ?? 0}
                              </p>
                              <p className="text-[10px] font-semibold text-[#0F5132]">
                                Won
                              </p>
                            </div>
                            <div className="rounded-sm border border-dust-grey bg-almond-silk/40 p-2.5 text-center">
                              <p className="font-mono text-base font-extrabold text-yale-blue">
                                {drawerDetails?.dashboard?.openLeads ?? 0}
                              </p>
                              <p className="text-[10px] font-semibold text-yale-blue">
                                Open
                              </p>
                            </div>
                            <div className="rounded-sm border border-dust-grey bg-powder-petal/35 p-2.5 text-center">
                              <p className="font-mono text-base font-extrabold text-[#8E351A]">
                                {drawerDetails?.dashboard?.totalActivities ?? 0}
                              </p>
                              <p className="text-[10px] font-semibold text-[#8E351A]">
                                Activities
                              </p>
                            </div>
                          </div>

                          {/* Sub-Users Created */}
                          <div className="space-y-2 pt-2">
                            <h4 className="font-label text-xs font-bold uppercase tracking-wider text-slate-body">
                              Sub-Users Created (
                              {drawerDetails?.subUsers?.length ?? 0})
                            </h4>
                            {drawerDetails?.subUsers?.length > 0 ? (
                              <div className="space-y-2">
                                {drawerDetails.subUsers.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="flex items-center justify-between rounded-sm border border-dust-grey bg-light-surface-bright px-3.5 py-2.5 text-xs"
                                  >
                                    <div>
                                      <p className="font-bold text-deep-navy">
                                        {sub.name}{" "}
                                        <span className="ml-1 rounded-sm bg-linen px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-body">
                                          {sub.role}
                                        </span>
                                      </p>
                                      <p className="font-mono text-[11px] text-slate-body">
                                        {sub.email}
                                        {sub.visiblePassword
                                          ? ` • Pass: ${sub.visiblePassword}`
                                          : ""}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      <span
                                        className={`rounded-sm px-2 py-0.5 text-[10px] font-bold ${
                                          sub.isActive
                                            ? "bg-[#E6F4EC] text-[#0F5132]"
                                            : "bg-[#FFDAD6]/50 text-[#BA1A1A]"
                                        }`}
                                      >
                                        {sub.isActive ? "Active" : "Off"}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await patchUser(
                                            sub.id,
                                            { isActive: !sub.isActive },
                                            `Updated sub-user ${sub.email}`
                                          );
                                          fetchDrawerDetails(drawerUser.id);
                                        }}
                                        className="rounded-sm border border-dust-grey px-2 py-1 text-[10px] font-semibold text-deep-navy hover:bg-linen cursor-pointer"
                                      >
                                        {sub.isActive ? "Turn Off" : "Activate"}
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="rounded-sm border border-dust-grey bg-light-surface-bright p-3 text-center text-xs text-slate-body">
                                No sub-users created by this account yet.
                              </p>
                            )}
                          </div>

                          {/* Recent Leads in User Workspace */}
                          <div className="space-y-2 pt-2">
                            <h4 className="font-label text-xs font-bold uppercase tracking-wider text-slate-body">
                              Recent Leads (
                              {drawerDetails?.dashboard?.recentLeads?.length ??
                                0}
                              )
                            </h4>
                            {drawerDetails?.dashboard?.recentLeads?.length >
                            0 ? (
                              <div className="space-y-1.5">
                                {drawerDetails.dashboard.recentLeads.map(
                                  (lead) => (
                                    <div
                                      key={lead.id}
                                      className="flex items-center justify-between rounded-sm border border-dust-grey bg-light-surface-bright px-3 py-2 text-xs"
                                    >
                                      <div>
                                        <p className="font-bold text-deep-navy">
                                          {lead.leadCode
                                            ? `${lead.leadCode} • `
                                            : ""}
                                          {lead.name}
                                        </p>
                                        <p className="text-[11px] text-slate-body">
                                          {lead.source}{" "}
                                          {lead.phone ? `• ${lead.phone}` : ""}
                                        </p>
                                      </div>
                                      <span className="rounded-sm bg-linen px-2.5 py-0.5 text-[10px] font-bold uppercase text-deep-navy">
                                        {lead.status}
                                      </span>
                                    </div>
                                  )
                                )}
                              </div>
                            ) : (
                              <p className="rounded-sm border border-dust-grey bg-light-surface-bright p-3 text-center text-xs text-slate-body">
                                No leads in this user&apos;s workspace yet.
                              </p>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* User Orders & Payment History */}
                    <div className="space-y-3">
                      <h4 className="font-label text-xs font-bold uppercase tracking-wider text-slate-body">
                        Payments &amp; Demo History ({userOrders.length})
                      </h4>
                      {userOrders.length > 0 ? (
                        <div className="space-y-2">
                          {userOrders.map((ord) => (
                            <div
                              key={ord.id}
                              className="flex items-center justify-between rounded-sm border border-dust-grey bg-light-surface-bright px-3.5 py-2.5 text-xs"
                            >
                              <div>
                                <p className="font-bold text-deep-navy">
                                  {ord.planName} ({ord.billingCycle})
                                </p>
                                <p className="font-mono text-[11px] text-slate-body">
                                  {ord.transactionId} •{" "}
                                  {ord.createdAt
                                    ? new Date(ord.createdAt).toLocaleString()
                                    : ""}
                                </p>
                              </div>
                              <span
                                className={`rounded-sm px-2.5 py-0.5 font-mono font-bold ${
                                  ord.paymentStatus === "paid"
                                    ? "bg-[#E6F4EC] text-[#0F5132]"
                                    : "bg-powder-petal/45 text-[#8E351A]"
                                }`}
                              >
                                {ord.paymentStatus === "paid"
                                  ? `$${ord.amount}`
                                  : "Demo"}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="rounded-sm border border-dust-grey bg-light-surface-bright p-4 text-center text-xs text-slate-body">
                          No orders or demo records linked to this user.
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      await patchUser(
                        drawerUser.id,
                        editForm,
                        `Updated ${drawerUser.email}`
                      );
                      setDrawerMode("view");
                    }}
                    className="space-y-4 rounded-md border border-dust-grey bg-light-surface-bright p-4"
                  >
                    <div>
                      <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={editForm.phone}
                        onChange={(e) =>
                          setEditForm({ ...editForm, phone: e.target.value })
                        }
                        className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={editForm.companyName}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            companyName: e.target.value,
                          })
                        }
                        className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                          Role
                        </label>
                        <select
                          value={editForm.role}
                          onChange={(e) =>
                            setEditForm({ ...editForm, role: e.target.value })
                          }
                          className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                        >
                          <option value="admin">Admin</option>
                          <option value="manager">Manager</option>
                          <option value="agent">Agent</option>
                          <option value="viewer">Viewer</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                          Plan
                        </label>
                        <select
                          value={editForm.plan}
                          onChange={(e) =>
                            setEditForm({ ...editForm, plan: e.target.value })
                          }
                          className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                        >
                          <option value="free">Free</option>
                          <option value="demo">Demo</option>
                          <option value="starter">Starter</option>
                          <option value="growth">Growth</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                      </div>
                    </div>

                    <label className="flex items-center gap-2.5 rounded-sm border border-dust-grey bg-linen px-3.5 py-2.5 text-xs font-semibold text-deep-navy cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editForm.isActive}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            isActive: e.target.checked,
                          })
                        }
                        className="h-4 w-4 rounded accent-yale-blue"
                      />
                      Account Active (can sign in to CRM)
                    </label>

                    <button
                      type="submit"
                      disabled={busyId === drawerUser.id}
                      className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-sm font-bold text-white hover:bg-deep-navy disabled:opacity-60 cursor-pointer transition-colors"
                    >
                      <Save className="h-4 w-4" />
                      {busyId === drawerUser.id ? "Saving..." : "Save Changes"}
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        );
      })()}

      {/* Add User Manually Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-accent/55 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg overflow-hidden rounded-md border border-dust-grey bg-light-surface-bright shadow-2xl">
            <div className="flex items-start justify-between bg-on-accent px-6 py-4 text-mint-cream">
              <div>
                <h3 className="font-headline text-lg font-extrabold text-mint-cream">
                  Add User Manually
                </h3>
                <p className="text-xs text-almond-silk">
                  Create a CRM user account with custom credentials and plan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-sm p-1.5 text-almond-silk hover:bg-yale-blue hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {addError && (
                <div className="mb-4 flex items-center gap-2 rounded-sm border border-[#BA1A1A]/30 bg-[#FFDAD6]/45 px-3 py-2.5 text-xs font-medium text-[#BA1A1A]">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {addError}
                </div>
              )}

              <form onSubmit={handleAddUser} className="space-y-3.5">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Rohit Vala"
                      value={addForm.name}
                      onChange={(e) =>
                        setAddForm({ ...addForm, name: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      placeholder="+91 98765 43210"
                      value={addForm.phone}
                      onChange={(e) =>
                        setAddForm({ ...addForm, phone: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="user@company.com"
                      value={addForm.email}
                      onChange={(e) =>
                        setAddForm({ ...addForm, email: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Password (optional)
                    </label>
                    <input
                      type="text"
                      placeholder="Auto-generated if blank"
                      value={addForm.password}
                      onChange={(e) =>
                        setAddForm({ ...addForm, password: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="Acme Revenue Co."
                    value={addForm.companyName}
                    onChange={(e) =>
                      setAddForm({ ...addForm, companyName: e.target.value })
                    }
                    className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Role
                    </label>
                    <select
                      value={addForm.role}
                      onChange={(e) =>
                        setAddForm({ ...addForm, role: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                    >
                      <option value="admin">Admin</option>
                      <option value="manager">Manager</option>
                      <option value="agent">Agent</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Plan
                    </label>
                    <select
                      value={addForm.plan}
                      onChange={(e) =>
                        setAddForm({ ...addForm, plan: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy focus:border-yale-blue focus:bg-white focus:outline-none"
                    >
                      <option value="free">Free</option>
                      <option value="demo">Demo (2 Hours)</option>
                      <option value="starter">Starter ($19/mo)</option>
                      <option value="growth">Growth ($49/mo)</option>
                      <option value="enterprise">Enterprise ($99/mo)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-label text-xs font-semibold text-deep-navy">
                      Billing Cycle
                    </label>
                    <select
                      disabled={
                        !["starter", "growth", "enterprise"].includes(
                          addForm.plan
                        )
                      }
                      value={addForm.billingCycle}
                      onChange={(e) =>
                        setAddForm({ ...addForm, billingCycle: e.target.value })
                      }
                      className="w-full rounded-sm border border-dust-grey bg-parchment/40 px-3 py-2 text-sm text-deep-navy disabled:opacity-50 focus:border-yale-blue focus:bg-white focus:outline-none"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="annual">Annual</option>
                    </select>
                  </div>
                </div>

                <label className="flex items-center gap-2.5 rounded-sm border border-dust-grey bg-linen px-3.5 py-2.5 text-xs font-semibold text-deep-navy cursor-pointer">
                  <input
                    type="checkbox"
                    checked={addForm.isActive}
                    onChange={(e) =>
                      setAddForm({ ...addForm, isActive: e.target.checked })
                    }
                    className="h-4 w-4 rounded accent-yale-blue"
                  />
                  Account Active immediately
                </label>

                <button
                  type="submit"
                  disabled={addLoading}
                  className="flex w-full items-center justify-center gap-2 rounded-sm bg-yale-blue px-4 py-2.5 font-label text-sm font-bold text-white hover:bg-deep-navy disabled:opacity-60 cursor-pointer transition-colors"
                >
                  <UserPlus className="h-4 w-4" />
                  {addLoading ? "Creating User..." : "Create User"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
