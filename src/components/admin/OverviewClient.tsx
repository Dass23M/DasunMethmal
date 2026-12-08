'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AdminShell from './AdminShell';

interface RecentMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  status: string;
  created_at: string;
}

interface OverviewClientProps {
  adminEmail: string;
  stats: {
    projectsTotal: number;
    projectsPublished: number;
    blogTotal: number;
    blogPublished: number;
    unreadMessages: number;
    totalMessages: number;
    availableForProjects: boolean;
    availabilityLabel: string;
  };
  recentMessages: RecentMessage[];
  needsSeed: boolean;
}

export default function OverviewClient({
  adminEmail,
  stats,
  recentMessages,
  needsSeed,
}: OverviewClientProps) {
  const router = useRouter();
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');

  const handleSeed = async () => {
    setSeeding(true);
    setSeedNotice('');
    try {
      const res = await fetch('/api/admin/seed', { method: 'POST' });
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        seeded?: { projects: number; blogPosts: number; testimonials: number };
      };
      if (res.ok && data.ok && data.seeded) {
        setSeedNotice(
          `Imported ${data.seeded.projects} projects, ${data.seeded.blogPosts} blog posts, and ${data.seeded.testimonials} testimonials into Supabase.`
        );
        router.refresh();
      } else {
        setSeedNotice(data.message || 'Seed failed. Make sure supabase/schema.sql has been executed.');
      }
    } catch {
      setSeedNotice('Network error while seeding data.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <AdminShell
      adminEmail={adminEmail}
      unreadCount={stats.unreadMessages}
      title="Command Center"
      subtitle="Monitor portfolio content, incoming client inquiries, and live site availability."
      actions={
        <>
          <Link
            href="/admin/projects"
            className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-5 py-2.5 transition-colors"
          >
            + MANAGE PROJECTS
          </Link>
          <Link
            href="/admin/blog"
            className="border border-white/20 hover:border-[#9CFF00] text-white hover:text-[#9CFF00] font-mono text-xs tracking-[0.14em] uppercase px-5 py-2.5 transition-colors"
          >
            + NEW POST
          </Link>
        </>
      }
    >
      {/* One-Click Initial Seed Banner */}
      {(needsSeed || seedNotice) && (
        <div className="mb-8 bg-[#12160B] border border-[#9CFF00]/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#9CFF00] block">
              [DATABASE SYNC]
            </span>
            <p className="font-body text-sm text-zinc-200 mt-1">
              {seedNotice ||
                'Your Supabase tables are empty. Import your existing 6 projects, 6 blog posts, 4 testimonials, and site settings in one click.'}
            </p>
          </div>
          {needsSeed && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="shrink-0 bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-5 py-3 transition-colors cursor-pointer disabled:opacity-50"
            >
              {seeding ? 'IMPORTING...' : 'IMPORT EXISTING DATA'}
            </button>
          )}
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
        <Link
          href="/admin/messages"
          className="bg-[#111111] border border-white/10 hover:border-[#9CFF00] p-6 transition-colors"
        >
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400">
            UNREAD INQUIRIES
          </span>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-4xl font-semibold text-[#9CFF00] tabular-nums">
              {stats.unreadMessages}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {stats.totalMessages} TOTAL
            </span>
          </div>
        </Link>

        <Link
          href="/admin/projects"
          className="bg-[#111111] border border-white/10 hover:border-[#9CFF00] p-6 transition-colors"
        >
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400">
            PORTFOLIO PROJECTS
          </span>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-4xl font-semibold text-white tabular-nums">
              {stats.projectsPublished}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {stats.projectsTotal} TOTAL
            </span>
          </div>
        </Link>

        <Link
          href="/admin/blog"
          className="bg-[#111111] border border-white/10 hover:border-[#9CFF00] p-6 transition-colors"
        >
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400">
            BLOG ARTICLES
          </span>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="font-display text-4xl font-semibold text-white tabular-nums">
              {stats.blogPublished}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {stats.blogTotal} TOTAL
            </span>
          </div>
        </Link>

        <Link
          href="/admin/settings"
          className="bg-[#111111] border border-white/10 hover:border-[#9CFF00] p-6 transition-colors"
        >
          <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400">
            AVAILABILITY STATUS
          </span>
          <div className="mt-3">
            <span
              className={`inline-flex items-center gap-2 font-mono text-xs font-bold uppercase ${
                stats.availableForProjects ? 'text-[#9CFF00]' : 'text-amber-400'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  stats.availableForProjects ? 'bg-[#9CFF00]' : 'bg-amber-400'
                }`}
              />
              {stats.availableForProjects ? 'AVAILABLE' : 'BOOKED'}
            </span>
            <p className="font-mono text-[10px] text-zinc-500 mt-1.5 truncate">
              {stats.availabilityLabel}
            </p>
          </div>
        </Link>
      </div>

      {/* Recent Contact Inquiries */}
      <div className="bg-[#111111] border border-white/10">
        <div className="px-6 py-4 border-b border-dashed border-white/15 flex items-center justify-between">
          <span className="font-mono text-xs tracking-[0.16em] uppercase text-white">
            [RECENT INBOX MESSAGES]
          </span>
          <Link
            href="/admin/messages"
            className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#9CFF00] hover:underline"
          >
            OPEN INBOX &gt;
          </Link>
        </div>

        {recentMessages.length === 0 ? (
          <div className="p-10 text-center font-mono text-xs text-zinc-500">
            No messages received yet. Every contact form submission will appear here automatically.
          </div>
        ) : (
          <div className="divide-y divide-white/[0.08]">
            {recentMessages.map((msg) => (
              <Link
                key={msg.id}
                href="/admin/messages"
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.02] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                        msg.status === 'unread'
                          ? 'bg-[#9CFF00] text-black'
                          : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {msg.status}
                    </span>
                    <span className="font-display text-sm font-medium text-white truncate">
                      {msg.name}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500 truncate">
                      ({msg.email})
                    </span>
                  </div>
                  <p className="font-body text-xs text-zinc-400 truncate mt-1">
                    {msg.subject || 'New Portfolio Inquiry'}
                  </p>
                </div>

                <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                  {new Date(msg.created_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
