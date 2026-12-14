"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Kanban,
  CalendarDays,
  UserCog,
  Plug,
  Settings,
  LogOut,
  MoreHorizontal,
  Sun,
  Moon,
  Clock,
  Megaphone,
  Handshake,
  BarChart3,
  Route,
  Globe,
  ShieldCheck,
} from "lucide-react";
import { useCrm } from "@/context/CrmContext";
import { useConfirm } from "@/context/ConfirmContext";
import { useTheme } from "@/context/ThemeContext";
import FollowUpNotifier from "@/components/FollowUpNotifier";
import CrmLogo from "@/components/CrmLogo";
import { AppShellSkeleton } from "@/components/Skeleton";
import PwaInstallButton from "@/components/PwaInstallButton";

const ROLE_BADGE_STYLES = {
  admin: "bg-dark-surface-container-high text-fresh-sky border-dark-outline-variant",
  manager: "bg-powder-petal/20 text-powder-petal border-powder-petal/40",
  agent: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  viewer: "bg-dark-surface-container text-dark-on-surface-variant border-dark-outline-variant",
};

export default function AppShell({ children }) {
  const pathname = usePathname();
  const { user, settings, loading, logout } = useCrm();
  const confirmAction = useConfirm();
  const { theme, toggleTheme } = useTheme();
  const [moreOpen, setMoreOpen] = useState(false);
  const [demoRemaining, setDemoRemaining] = useState("");

  useEffect(() => {
    if (!user?.isDemo || !user?.demoExpiresAt) return;
    const target = new Date(user.demoExpiresAt).getTime();

    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        setDemoRemaining("00:00:00");
        logout();
        return;
      }
      const hrs = String(Math.floor(diff / 3600000)).padStart(2, "0");
      const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(
        2,
        "0"
      );
      const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, "0");
      setDemoRemaining(`${hrs}:${mins}:${secs}`);
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [user?.isDemo, user?.demoExpiresAt, logout]);

  const handleLogout = async () => {
    const ok = await confirmAction({
      title: "Sign Out",
      message: "Are you sure you want to sign out of your CRM account?",
      confirmLabel: "Sign Out",
      tone: "danger",
      icon: "logout",
    });
    if (ok) {
      await logout();
    }
  };

  if (loading) {
    return <AppShellSkeleton />;
  }

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/leads", label: "Leads", icon: Users },
    { href: "/kanban", label: "Pipeline", icon: Kanban },
    { href: "/calendar", label: "Calendar", icon: CalendarDays },
    ...(user?.role === "admin"
      ? [
          { href: "/team", label: "Team", icon: UserCog },
          { href: "/integrations", label: "Integrations", icon: Plug },
          { href: "/settings", label: "Settings", icon: Settings },
        ]
      : []),
  ];

  const moduleItems = [
    { href: "/campaigns", label: "Mail & Social Hub", icon: Megaphone },
    { href: "/sub-agents", label: "Partner Network", icon: Handshake },
    { href: "/ad-roi", label: "Ad & Mail ROI", icon: BarChart3 },
    { href: "/sla-engine", label: "Routing & SLA", icon: Route },
    { href: "/white-label", label: "White-Label", icon: Globe },
  ];

  const isActive = (href) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-dark-background text-dark-on-background border-r border-dark-outline-variant p-gutter-md overflow-y-auto">
      <div className="flex flex-col gap-gutter-md">
        <div className="px-1 pt-1 flex flex-col gap-gutter-xs">
          <Link href="/" className="inline-flex items-center">
            <CrmLogo light size="sm" />
          </Link>
          <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-fresh-sky">
            <span className="w-1.5 h-1.5 rounded-full bg-fresh-sky" />
            <span className="truncate">
              {settings?.businessName || user?.companyName || "Universal Lead CRM"}
            </span>
          </span>
        </div>

        <nav aria-label="CRM workspace navigation" className="flex flex-col gap-gutter-xs">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`w-full flex items-center gap-gutter-sm px-3 py-2 rounded-sm font-label text-label-md transition-colors ${
                  active
                    ? "bg-yale-blue text-light-on-primary border border-fresh-sky/40"
                    : "text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-mint-cream"
                }`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-col gap-gutter-xs">
          <span className="px-1 font-label text-label-sm uppercase tracking-wider text-dark-on-surface-variant">
            Modules &amp; Admin
          </span>
          {moduleItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                className={`w-full flex items-center gap-gutter-sm px-3 py-1.5 rounded-sm font-label text-label-sm transition-colors ${
                  active
                    ? "bg-yale-blue text-light-on-primary border border-fresh-sky/40"
                    : "text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-mint-cream"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {user?.role === "admin" && (
            <Link
              href="/admin/login"
              onClick={() => setMoreOpen(false)}
              className="w-full flex items-center gap-gutter-sm px-3 py-1.5 rounded-sm font-label text-label-sm text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-mint-cream transition-colors"
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Super Admin</span>
            </Link>
          )}
        </div>
      </div>

      {user && (
        <div className="pt-gutter-md border-t border-dark-outline-variant flex flex-col gap-gutter-sm mt-4">
          <PwaInstallButton
            label="Install App"
            className="w-full justify-center rounded-sm border-dark-outline-variant bg-dark-surface-container text-fresh-sky hover:bg-dark-surface-container-high"
          />
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-sm bg-dark-surface-container border border-dark-outline-variant">
            <div
              className="w-7 h-7 shrink-0 rounded-full bg-fresh-sky text-on-accent font-label text-label-sm flex items-center justify-center font-bold"
              style={
                user.avatarColor
                  ? { backgroundColor: user.avatarColor, color: "#FFFFFF" }
                  : undefined
              }
            >
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate font-label text-label-sm text-mint-cream">
                  {user.name}
                </span>
                <span
                  className={`shrink-0 rounded-sm border px-1 py-0.5 font-mono text-[9px] font-bold uppercase ${
                    ROLE_BADGE_STYLES[user.role] || ROLE_BADGE_STYLES.viewer
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <span className="truncate font-mono text-[10px] text-fresh-sky">
                {user.email}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-gutter-sm px-3 py-2 rounded-sm border border-dark-outline-variant bg-dark-surface-container text-mint-cream hover:bg-dark-surface-container-high font-label text-label-md transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-parchment text-light-on-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden md:fixed md:inset-y-0 md:left-0 md:z-30 md:block md:w-68">
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-dark-outline-variant bg-dark-background px-3.5 py-2.5 text-mint-cream md:hidden">
        <Link href="/dashboard" className="flex min-w-0 items-center">
          <CrmLogo light size="sm" />
        </Link>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-sm border border-dark-outline-variant bg-dark-surface-container p-2 text-mint-cream hover:bg-dark-surface-container-high transition-colors cursor-pointer"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-powder-petal" />
            ) : (
              <Moon className="h-4 w-4 text-fresh-sky" />
            )}
          </button>
          <FollowUpNotifier />
        </div>
      </header>

      {/* Mobile More Popover Menu */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-dark-background/50 backdrop-blur-[1px]"
            onClick={() => setMoreOpen(false)}
          />
          <div className="fixed bottom-16 right-3 z-50 w-64 max-h-[75vh] overflow-y-auto rounded-md border border-dust-grey bg-light-surface-bright p-2 shadow-2xl">
            <div className="mb-1.5 flex items-center gap-2.5 rounded-sm bg-linen px-3 py-2.5 border border-dust-grey">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-yale-blue text-xs font-bold text-white">
                {user?.name?.charAt(0).toUpperCase() || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-light-on-surface">
                  {user?.name}
                </p>
                <p className="truncate text-[11px] text-light-on-surface-variant">
                  {user?.email}
                </p>
              </div>
            </div>

            {navItems.slice(4).length > 0 && (
              <div className="space-y-0.5 border-b border-dust-grey pb-1.5 mb-1.5">
                {navItems.slice(4).map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-yale-blue text-white"
                          : "text-light-on-surface hover:bg-linen"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            <div className="space-y-0.5 border-b border-dust-grey pb-1.5 mb-1.5">
              {moduleItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-yale-blue text-white"
                        : "text-light-on-surface hover:bg-linen"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="space-y-1">
              <PwaInstallButton
                label="Install App"
                className="w-full justify-start rounded-sm border-dust-grey bg-linen px-3 py-2 text-xs font-semibold text-yale-blue hover:bg-powder-petal"
              />
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-xs font-semibold text-light-error hover:bg-light-error-container transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="md:pl-68 pb-20 md:pb-10">
        {user?.isDemo && (
          <div className="bg-yale-blue border-b border-fresh-sky/30 px-4 py-2.5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 font-medium">
                <Clock className="h-4 w-4 shrink-0 text-powder-petal" />
                <span>
                  <strong>Live Sandbox Mode</strong> — Your 2-hour demo account
                  will automatically turn off in{" "}
                  <span className="rounded-sm bg-dark-background/50 px-1.5 py-0.5 font-mono font-bold text-fresh-sky">
                    {demoRemaining || "--:--:--"}
                  </span>
                </span>
              </div>
              <Link
                href="/#pricing"
                className="inline-flex items-center gap-1 rounded-sm bg-powder-petal px-3 py-1 font-semibold text-on-accent hover:opacity-95"
              >
                Choose a Plan
              </Link>
            </div>
          </div>
        )}
        <div className="hidden md:flex items-center justify-end gap-2.5 px-6 sm:px-8 lg:px-10 pt-4">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center justify-center rounded-sm border border-dust-grey bg-light-surface-bright p-2 text-yale-blue hover:bg-linen transition-colors cursor-pointer"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-powder-petal" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <FollowUpNotifier />
        </div>
        <div className="w-full px-4 py-5 sm:px-8 lg:px-10">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-dust-grey bg-light-surface-bright py-2 md:hidden">
        {navItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMoreOpen(false)}
              className={`flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-medium ${
                active ? "text-yale-blue font-semibold" : "text-light-on-surface-variant"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          className={`flex flex-col items-center gap-0.5 px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
            moreOpen || navItems.slice(4).some((i) => isActive(i.href))
              ? "text-yale-blue font-semibold"
              : "text-light-on-surface-variant"
          }`}
          aria-label="More options"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
