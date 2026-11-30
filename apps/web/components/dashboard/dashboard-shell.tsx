'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  Menu,
  ScrollText,
  Settings,
  ShieldCheck,
  Smile,
  UserCog,
  Users,
  UserRound,
  X,
  type LucideIcon,
} from 'lucide-react';
import { dashboardTokens } from '@adcms/ui';
import { cn } from '../../lib/cn';
import { previewBranch, previewUser } from '../../lib/dashboard-preview';
import { logout } from '../../lib/auth-api';

type NavItem = {
  label: string;
  href?: string;
  icon: LucideIcon;
};

const dashboardItem: NavItem = { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard };

const clinicOperations: NavItem[] = [
  dashboardItem,
  { label: 'Reservations', icon: CalendarDays },
  { label: 'Appointments', icon: CalendarCheck },
  { label: 'Patients', icon: Users },
  { label: 'Dentists', icon: UserRound },
  { label: 'Dentist Scheduling', icon: CalendarClock },
  { label: 'Dental Services', icon: Smile },
];

const financial: NavItem[] = [
  { label: 'Billing & Payments', icon: CreditCard },
  { label: 'HMO Management', icon: ShieldCheck },
];

const administration: NavItem[] = [
  { label: 'Branches', icon: Building2 },
  { label: 'Reports', icon: BarChart3 },
  { label: 'Users & Roles', icon: UserCog },
  { label: 'Audit Logs', icon: ScrollText },
  { label: 'Settings', icon: Settings },
];

function ToothMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 7c-7 2-11 9-9 18 1.5 7 5 10 6 17 .9 6 2 14 6 14 4.5 0 4-12 7-12s2.5 12 7 12c4 0 5-8 6-14 1-7 4.5-10 6-17 2-9-2-16-9-18-5-1.4-8 1-10 1s-5-2.4-10-1Z" />
      <path d="M24 18c2-3 5-4 8-4s6 1 8 4" />
    </svg>
  );
}

function NavButton({
  item,
  active,
  onUnavailable,
}: {
  item: NavItem;
  active?: boolean;
  onUnavailable: (label: string) => void;
}) {
  const Icon = item.icon;
  const base =
    'group flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-[15px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
  if (item.href) {
    return (
      <Link
        href={item.href}
        className={cn(base, 'text-white')}
        style={{
          background: 'linear-gradient(90deg, #0B9B99 0%, #078F8F 45%, #067F80 100%)',
          boxShadow: active ? '0 6px 16px rgba(7,143,143,0.28)' : undefined,
        }}
        aria-current={active ? 'page' : undefined}
      >
        <Icon className="h-[21px] w-[21px] shrink-0" strokeWidth={1.8} />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cn(base, 'text-[#E8F0F6] hover:bg-white/10')}
      onClick={() => onUnavailable(item.label)}
      title={`${item.label} is not implemented in Stage 1B`}
    >
      <Icon className="h-[21px] w-[21px] shrink-0 opacity-90" strokeWidth={1.8} />
      <span className="truncate">{item.label}</span>
    </button>
  );
}

function GroupLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 flex items-center gap-3 px-1 first:mt-0">
      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B7C4D1]">
        {children}
      </span>
      <span className="h-px flex-1 bg-white/15" />
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'branch' | 'profile' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const headerMenusRef = useRef<HTMLDivElement>(null);

  const signOut = async () => {
    try {
      await logout();
    } finally {
      router.replace('/login');
      router.refresh();
    }
  };

  const notify = (label: string) => {
    setNotice(`${label} is not implemented in the Stage 1B UI baseline.`);
    setOpenMenu(null);
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!headerMenusRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const sidebar = (
    <div className="flex h-full flex-col overflow-y-auto px-4 pb-6 pt-5">
      <Link
        href="/dashboard"
        className="mb-6 flex items-center gap-3 px-1"
        aria-label="ADCMS dashboard home"
      >
        <ToothMark className="h-12 w-12 shrink-0 text-white" />
        <span className="min-w-0">
          <span className="block text-[1.35rem] font-bold leading-6 tracking-tight text-white">
            Alejandrino
          </span>
          <span className="block text-[1.35rem] font-bold leading-6 tracking-tight text-white">
            Dental Clinic
          </span>
          <span className="mt-1 block text-[10.5px] font-medium tracking-[0.02em] text-[#C4D0DB]">
            Management System (ADCMS)
          </span>
        </span>
      </Link>

      <nav aria-label="Primary navigation" className="flex flex-col gap-1.5">
        <NavButton item={dashboardItem} active={pathname === '/dashboard'} onUnavailable={notify} />
        <GroupLabel>Clinic Operations</GroupLabel>
        {clinicOperations.slice(1).map((item) => (
          <NavButton key={item.label} item={item} onUnavailable={notify} />
        ))}
        <GroupLabel>Financial</GroupLabel>
        {financial.map((item) => (
          <NavButton key={item.label} item={item} onUnavailable={notify} />
        ))}
        <GroupLabel>Administration</GroupLabel>
        {administration.map((item) => (
          <NavButton key={item.label} item={item} onUnavailable={notify} />
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-dvh bg-adcms-page text-adcms-ink">
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden w-[300px] flex-col lg:flex"
        style={{ backgroundColor: dashboardTokens.sidebar.background }}
        aria-label="Sidebar"
      >
        {sidebar}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/50"
            aria-label="Close navigation overlay"
            onClick={() => setMobileOpen(false)}
          />
          <aside
            className="absolute inset-y-0 left-0 w-[300px] shadow-2xl"
            style={{ backgroundColor: dashboardTokens.sidebar.background }}
            aria-label="Mobile sidebar"
          >
            <div className="flex justify-end px-4 pt-4">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-2 text-white/80 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                aria-label="Close navigation"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {sidebar}
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[300px]">
        <header
          className="sticky top-0 z-30 border-b border-adcms-line"
          style={{ backgroundColor: dashboardTokens.page.headerBackground }}
        >
          <div className="flex h-[66px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              className="rounded-lg p-2 text-adcms-ink hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-adcms-teal lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div ref={headerMenusRef} className="ml-auto flex items-center gap-3 sm:gap-5">
              <div className="relative">
                <button
                  type="button"
                  className="flex h-10 items-center gap-2 rounded-[10px] border border-adcms-line bg-white px-3 text-sm font-medium text-adcms-ink shadow-sm hover:bg-adcms-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-adcms-teal sm:px-4"
                  onClick={() => setOpenMenu(openMenu === 'branch' ? null : 'branch')}
                  aria-haspopup="menu"
                  aria-expanded={openMenu === 'branch'}
                >
                  <Building2 className="h-5 w-5 text-adcms-teal" strokeWidth={1.8} />
                  <span className="hidden text-adcms-muted sm:inline">Branch:</span>
                  <span className="max-w-[150px] truncate">{previewBranch.name}</span>
                  <ChevronDown className="h-4 w-4 text-adcms-muted" />
                </button>
                {openMenu === 'branch' ? (
                  <div
                    className="absolute right-0 mt-2 w-64 rounded-xl border border-adcms-line bg-white p-1.5 shadow-xl"
                    role="menu"
                    aria-label="Branch selector"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-adcms-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-adcms-teal"
                      onClick={() => {
                        setNotice(
                          `Branch selector is a Stage 1B preview; ${previewBranch.name} is illustrative.`,
                        );
                        setOpenMenu(null);
                      }}
                    >
                      <span>{previewBranch.name}</span>
                      <span className="text-xs font-semibold text-adcms-teal">Current</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      disabled
                      className="mt-1 flex w-full items-center rounded-lg px-3 py-2 text-left text-sm text-adcms-muted opacity-60"
                    >
                      All authorized branches (not available)
                    </button>
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                className="relative rounded-full p-2 text-adcms-ink hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-adcms-teal"
                aria-label="Notifications (3 preview notifications)"
                onClick={() => notify('Notifications')}
              >
                <Bell className="h-6 w-6" strokeWidth={1.8} />
                <span className="absolute right-0.5 top-0 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                  3
                </span>
              </button>

              <span className="hidden h-9 w-px bg-adcms-line sm:block" aria-hidden="true" />

              <div className="relative">
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-white/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-adcms-teal"
                  onClick={() => setOpenMenu(openMenu === 'profile' ? null : 'profile')}
                  aria-haspopup="menu"
                  aria-expanded={openMenu === 'profile'}
                  aria-label="Open user profile menu"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0E5F73] text-sm font-bold text-white">
                    {previewUser.initials}
                  </span>
                  <span className="hidden text-left md:block">
                    <span className="block text-sm font-semibold leading-4 text-adcms-ink">
                      {previewUser.name}
                    </span>
                    <span className="mt-0.5 block text-xs leading-4 text-adcms-muted">
                      {previewUser.role}
                    </span>
                  </span>
                  <ChevronDown className="hidden h-4 w-4 text-adcms-muted md:block" />
                </button>
                {openMenu === 'profile' ? (
                  <div
                    className="absolute right-0 mt-2 w-60 rounded-xl border border-adcms-line bg-white p-1.5 shadow-xl"
                    role="menu"
                    aria-label="User menu"
                  >
                    <div className="px-3 py-2">
                      <p className="text-sm font-semibold text-adcms-ink">{previewUser.name}</p>
                      <p className="text-xs text-adcms-muted">{previewUser.role}</p>
                      <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-adcms-teal">
                        UI preview
                      </p>
                    </div>
                    <div className="my-1 h-px bg-adcms-line" />
                    <Link
                      href="/account"
                      role="menuitem"
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-adcms-ink hover:bg-adcms-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-adcms-teal"
                      onClick={() => setOpenMenu(null)}
                    >
                      Account settings
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      className="w-full rounded-lg px-3 py-2 text-left text-sm text-red-700 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600"
                      onClick={signOut}
                    >
                      Logout
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </header>

        <main id="main-content" className="px-4 py-5 sm:px-6 lg:px-8 lg:py-5">
          <div className="mx-auto min-w-0 max-w-[1372px]">{children}</div>
        </main>
      </div>

      {notice ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-xl border border-adcms-line bg-white px-4 py-3 text-sm text-adcms-ink shadow-xl"
        >
          {notice}
        </div>
      ) : null}
    </div>
  );
}
