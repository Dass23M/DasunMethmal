'use client';

import { useState } from 'react';
import AdminShell from './AdminShell';
import type { SiteSettings, TestimonialRecord } from '@/lib/cms/queries';

const EMPTY_TESTIMONIAL: TestimonialRecord = {
  id: '',
  name: '',
  role_tag: '',
  position: '',
  quote: '',
  image: '/images/person_man_1.jpg',
  pos_top: '30%',
  pos_left: '25%',
  published: true,
  sort_order: 0,
};

export default function SettingsClient({
  adminEmail,
  unreadCount,
  initialSettings,
  initialTestimonials,
}: {
  adminEmail: string;
  unreadCount: number;
  initialSettings: SiteSettings;
  initialTestimonials: TestimonialRecord[];
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>(initialTestimonials);
  const [editingT, setEditingT] = useState<TestimonialRecord | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savingT, setSavingT] = useState(false);
  const [feedback, setFeedback] = useState('');

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setFeedback('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as { ok?: boolean; settings?: SiteSettings; message?: string };
      if (res.ok && data.ok && data.settings) {
        setSettings(data.settings);
        setFeedback('Site settings saved and live pages revalidated.');
      } else {
        setFeedback(data.message || 'Could not save site settings.');
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const saveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingT) return;
    setSavingT(true);
    setFeedback('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingT),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        testimonial?: TestimonialRecord;
        message?: string;
      };
      if (res.ok && data.ok && data.testimonial) {
        const saved = data.testimonial;
        setTestimonials((prev) => {
          const exists = prev.some((t) => t.id === saved.id);
          return exists ? prev.map((t) => (t.id === saved.id ? saved : t)) : [...prev, saved];
        });
        setEditingT(null);
        setFeedback(`Saved testimonial from "${saved.name}".`);
      } else {
        setFeedback(data.message || 'Failed to save testimonial.');
      }
    } finally {
      setSavingT(false);
    }
  };

  const deleteTestimonial = async (id: string, name: string) => {
    if (!window.confirm(`Delete testimonial from "${name}"?`)) return;
    const res = await fetch(`/api/admin/settings?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      setFeedback(`Deleted testimonial from "${name}".`);
    }
  };

  return (
    <AdminShell
      adminEmail={adminEmail}
      unreadCount={unreadCount}
      title="Site Settings & Testimonials"
      subtitle="Control live project availability, contact channels, social URLs, and client testimonials."
    >
      {feedback && (
        <div className="mb-6 bg-[#12160B] border border-[#9CFF00]/40 px-4 py-3 font-mono text-xs text-[#9CFF00]">
          {feedback}
        </div>
      )}

      {/* Section 1: Global Site Settings */}
      <form
        onSubmit={saveSettings}
        className="bg-[#111111] border border-white/10 p-6 sm:p-8 space-y-6 mb-10"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-dashed border-white/15">
          <div>
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9CFF00]">
              [GLOBAL PROFILE]
            </span>
            <h2 className="font-display text-xl text-white mt-1">
              Availability &amp; Contact Channels
            </h2>
          </div>

          <label className="inline-flex items-center gap-3 bg-[#080808] border border-white/15 px-4 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.available_for_projects}
              onChange={(e) =>
                setSettings({ ...settings, available_for_projects: e.target.checked })
              }
              className="accent-[#9CFF00] w-4 h-4"
            />
            <span className="font-mono text-xs uppercase tracking-wider text-white">
              {settings.available_for_projects ? 'OPEN FOR PROJECTS' : 'CURRENTLY BOOKED'}
            </span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              AVAILABILITY BADGE TEXT
            </label>
            <input
              value={settings.availability_label}
              onChange={(e) => setSettings({ ...settings, availability_label: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              CONTACT EMAIL
            </label>
            <input
              type="email"
              value={settings.contact_email}
              onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              PHONE NUMBER
            </label>
            <input
              value={settings.phone}
              onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              LOCATION
            </label>
            <input
              value={settings.location}
              onChange={(e) => setSettings({ ...settings, location: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              ABOUT TAGLINE
            </label>
            <input
              value={settings.tagline}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              GITHUB URL
            </label>
            <input
              value={settings.github_url}
              onChange={(e) => setSettings({ ...settings, github_url: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
              LINKEDIN URL
            </label>
            <input
              value={settings.linkedin_url}
              onChange={(e) => setSettings({ ...settings, linkedin_url: e.target.value })}
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={savingSettings}
            className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-6 py-3 cursor-pointer disabled:opacity-50"
          >
            {savingSettings ? 'SAVING...' : 'SAVE SETTINGS >'}
          </button>
        </div>
      </form>

      {/* Section 2: Testimonials Manager */}
      <div className="bg-[#111111] border border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-dashed border-white/15">
          <div>
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[#9CFF00]">
              [SOCIAL PROOF]
            </span>
            <h2 className="font-display text-xl text-white mt-1">Testimonials Manager</h2>
          </div>

          <button
            type="button"
            onClick={() =>
              setEditingT({ ...EMPTY_TESTIMONIAL, sort_order: testimonials.length + 1 })
            }
            className="border border-[#9CFF00]/60 text-[#9CFF00] hover:bg-[#9CFF00] hover:text-black font-mono text-xs tracking-[0.14em] uppercase px-4 py-2 transition-colors cursor-pointer"
          >
            + ADD TESTIMONIAL
          </button>
        </div>

        {editingT && (
          <form
            onSubmit={saveTestimonial}
            className="bg-[#080808] border border-[#9CFF00]/40 p-5 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  CLIENT NAME *
                </label>
                <input
                  required
                  value={editingT.name}
                  onChange={(e) => setEditingT({ ...editingT, name: e.target.value })}
                  className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  NEON ROLE TAG *
                </label>
                <input
                  required
                  value={editingT.role_tag}
                  onChange={(e) => setEditingT({ ...editingT, role_tag: e.target.value })}
                  placeholder="CEO OF ACME"
                  className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  POSITION &amp; CITY
                </label>
                <input
                  value={editingT.position}
                  onChange={(e) => setEditingT({ ...editingT, position: e.target.value })}
                  placeholder="FOUNDER, ACME · LONDON"
                  className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  AVATAR IMAGE URL
                </label>
                <input
                  value={editingT.image}
                  onChange={(e) => setEditingT({ ...editingT, image: e.target.value })}
                  className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  QUOTE *
                </label>
                <textarea
                  required
                  rows={3}
                  value={editingT.quote}
                  onChange={(e) => setEditingT({ ...editingT, quote: e.target.value })}
                  className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setEditingT(null)}
                className="font-mono text-xs text-zinc-400 hover:text-white cursor-pointer"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={savingT}
                className="bg-[#9CFF00] text-black font-mono font-bold text-xs uppercase px-5 py-2.5 cursor-pointer"
              >
                {savingT ? 'SAVING...' : 'SAVE TESTIMONIAL'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-white/[0.08]">
          {testimonials.length === 0 ? (
            <p className="py-6 text-center font-mono text-xs text-zinc-500">
              No testimonials in Supabase yet. Click &ldquo;+ ADD TESTIMONIAL&rdquo; or import defaults from Overview.
            </p>
          ) : (
            testimonials.map((t) => (
              <div
                key={t.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="bg-[#9CFF00] text-black font-mono text-[9px] font-bold px-2 py-0.5 uppercase">
                      {t.role_tag}
                    </span>
                    <span className="font-display text-sm font-medium text-white">{t.name}</span>
                  </div>
                  <p className="font-body text-xs text-zinc-400 mt-1 line-clamp-2">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setEditingT(t)}
                    className="border border-white/20 hover:border-[#9CFF00] text-white hover:text-[#9CFF00] font-mono text-[10px] uppercase px-3 py-1.5 cursor-pointer"
                  >
                    EDIT
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTestimonial(t.id, t.name)}
                    className="border border-red-500/35 hover:bg-red-500/15 text-red-300 font-mono text-[10px] uppercase px-3 py-1.5 cursor-pointer"
                  >
                    DELETE
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
