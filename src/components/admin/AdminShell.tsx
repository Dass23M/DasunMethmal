'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface AdminShellProps {
  adminEmail: string;
  unreadCount?: number;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/admin', label: 'OVERVIEW', code: '01' },
  { href: '/admin/messages', label: 'INBOX', code: '02' },
  { href: '/admin/projects', label: 'PROJECTS', code: '03' },
  { href: '/admin/blog', label: 'BLOG', code: '04' },
  { href: '/admin/settings', label: 'SETTINGS', code: '05' },
];

export default function AdminShell({
  adminEmail,
  unreadCount = 0,
  title,
  subtitle,
  actions,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const handleLogout = async () => {
    setSigningOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#080808] text-white flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#0C0C0C]/95 backdrop-blur-md border-b border-dashed border-white/15 px-4 h-16 flex items-center justify-between">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 bg-[#9CFF00] inline-block" />
          <span className="font-mono text-xs font-bold tracking-[0.18em] uppercase text-white">
            METHMAL <span className="text-[#9CFF00]">ADMIN</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileNavOpen((prev) => !prev)}
          className="border border-white/20 px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-white hover:border-[#9CFF00] hover:text-[#9CFF00]"
        >
          {mobileNavOpen ? 'CLOSE' : 'MENU'}
        </button>
      </header>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileNavOpen ? 'flex' : 'hidden'
        } lg:flex flex-col justify-between w-full lg:w-64 shrink-0 bg-[#0D0D0D] border-b lg:border-b-0 lg:border-r border-white/10 p-6 lg:min-h-screen lg:sticky lg:top-0`}
      >
        <div>
          <div className="hidden lg:flex items-center gap-2.5 pb-6 mb-6 border-b border-dashed border-white/15">
            <span className="w-2.5 h-2.5 bg-[#9CFF00] inline-block" />
            <span className="font-mono text-xs font-bold tracking-[0.2em] uppercase text-white">
              METHMAL <span className="text-[#9CFF00]">ADMIN</span>
            </span>
          </div>

          <div className="mb-4 font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-500">
            [CONSOLE MODULES]
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname?.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 font-mono text-xs tracking-[0.14em] uppercase border transition-colors ${
                    isActive
                      ? 'bg-[#9CFF00] text-black border-[#9CFF00] font-bold'
                      : 'bg-transparent text-zinc-300 border-transparent hover:border-white/15 hover:bg-white/[0.03] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={isActive ? 'text-black/60' : 'text-zinc-600'}>
                      {item.code}
                    </span>
                    <span>{item.label}</span>
                  </span>

                  {item.href === '/admin/messages' && unreadCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive ? 'bg-black text-[#9CFF00]' : 'bg-[#9CFF00] text-black'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 mt-8 border-t border-dashed border-white/15 space-y-3">
          <div className="bg-[#141414] border border-white/10 p-3">
            <span className="block font-mono text-[10px] tracking-[0.14em] uppercase text-[#9CFF00]">
              ● ADMIN ROLE
            </span>
            <span className="block font-mono text-[11px] text-zinc-300 truncate mt-1">
              {adminEmail}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 text-center border border-white/15 hover:border-[#9CFF00] text-zinc-300 hover:text-[#9CFF00] font-mono text-[10px] tracking-[0.14em] uppercase py-2.5 transition-colors"
            >
              LIVE SITE ↗
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="flex-1 border border-red-500/35 hover:bg-red-500/15 text-red-300 font-mono text-[10px] tracking-[0.14em] uppercase py-2.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {signingOut ? '...' : 'SIGN OUT'}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10 max-w-[1440px]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 mb-8 border-b border-dashed border-white/15">
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-medium tracking-tight text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="font-body text-sm text-zinc-400 mt-1.5">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
        </div>

        {children}
      </main>
    </div>
  );
}
