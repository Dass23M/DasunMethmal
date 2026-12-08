'use client';

import { useState } from 'react';
import AdminShell from './AdminShell';

export interface ProjectRow {
  id: string;
  title: string;
  subtitle: string;
  category_label: string;
  categories: string;
  role: string;
  client: string;
  project_date: string;
  visit_url: string;
  github_url: string;
  cover_image: string;
  gallery_images: string[];
  tech_stack: string[];
  description1: string;
  description2: string;
  featured: boolean;
  published: boolean;
  sort_order: number;
}

const EMPTY_PROJECT: ProjectRow = {
  id: '',
  title: '',
  subtitle: '',
  category_label: 'Web Development',
  categories: 'web',
  role: 'Full-Stack Developer',
  client: '',
  project_date: String(new Date().getFullYear()),
  visit_url: '',
  github_url: 'https://github.com/Dass23M',
  cover_image: '/images/cover_bg_2.png',
  gallery_images: [],
  tech_stack: [],
  description1: '',
  description2: '',
  featured: true,
  published: true,
  sort_order: 0,
};

export default function ProjectsClient({
  adminEmail,
  unreadCount,
  initialProjects,
}: {
  adminEmail: string;
  unreadCount: number;
  initialProjects: ProjectRow[];
}) {
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [editing, setEditing] = useState<ProjectRow | null>(null);
  const [techInput, setTechInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const openEditor = (proj: ProjectRow) => {
    setEditing({ ...proj });
    setTechInput((proj.tech_stack || []).join(', '));
    setFeedback('');
  };

  const handleUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setFeedback('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'projects');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { ok?: boolean; url?: string; message?: string };
      if (res.ok && data.ok && data.url) {
        setEditing((prev) =>
          prev
            ? {
                ...prev,
                cover_image: data.url!,
                gallery_images: prev.gallery_images.includes(data.url!)
                  ? prev.gallery_images
                  : [data.url!, ...prev.gallery_images],
              }
            : prev
        );
        setFeedback('Image uploaded to Supabase Storage.');
      } else {
        setFeedback(data.message || 'Image upload failed.');
      }
    } catch {
      setFeedback('Upload network error.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setFeedback('');

    const tech_stack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editing, tech_stack }),
      });
      const data = (await res.json()) as { ok?: boolean; project?: ProjectRow; message?: string };
      if (res.ok && data.ok && data.project) {
        const saved = data.project;
        setProjects((prev) => {
          const exists = prev.some((p) => p.id === saved.id);
          return exists
            ? prev.map((p) => (p.id === saved.id ? saved : p))
            : [saved, ...prev];
        });
        setEditing(null);
        setFeedback(`Saved "${saved.title}" and revalidated live pages.`);
      } else {
        setFeedback(data.message || 'Could not save project.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setFeedback(`Deleted "${title}".`);
    }
  };

  return (
    <AdminShell
      adminEmail={adminEmail}
      unreadCount={unreadCount}
      title="Projects / Works CMS"
      subtitle="Create, edit, reorder, publish/draft, and upload cover media for portfolio case studies."
      actions={
        <button
          type="button"
          onClick={() => openEditor({ ...EMPTY_PROJECT, sort_order: projects.length + 1 })}
          className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-5 py-2.5 cursor-pointer"
        >
          + NEW PROJECT
        </button>
      }
    >
      {feedback && (
        <div className="mb-6 bg-[#12160B] border border-[#9CFF00]/40 px-4 py-3 font-mono text-xs text-[#9CFF00]">
          {feedback}
        </div>
      )}

      {/* Editor Drawer / Panel */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="mb-8 bg-[#111111] border border-[#9CFF00]/50 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-dashed border-white/15">
            <h2 className="font-display text-xl text-white">
              {editing.id ? `Edit Project (${editing.id})` : 'Create New Project'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="font-mono text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              CANCEL ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                TITLE *
              </label>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                SLUG / ID (AUTO IF EMPTY)
              </label>
              <input
                value={editing.id}
                onChange={(e) => setEditing({ ...editing, id: e.target.value })}
                placeholder="e.g. ai-career-coach"
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                SUBTITLE
              </label>
              <input
                value={editing.subtitle}
                onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                CATEGORY LABEL
              </label>
              <input
                value={editing.category_label}
                onChange={(e) => setEditing({ ...editing, category_label: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                ROLE &amp; YEAR
              </label>
              <div className="grid grid-cols-3 gap-2">
                <input
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  placeholder="Role"
                  className="col-span-2 bg-[#080808] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
                <input
                  value={editing.project_date}
                  onChange={(e) => setEditing({ ...editing, project_date: e.target.value })}
                  placeholder="2025"
                  className="bg-[#080808] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                LIVE URL
              </label>
              <input
                value={editing.visit_url}
                onChange={(e) => setEditing({ ...editing, visit_url: e.target.value })}
                placeholder="https://..."
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                GITHUB URL
              </label>
              <input
                value={editing.github_url}
                onChange={(e) => setEditing({ ...editing, github_url: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                COVER IMAGE URL OR UPLOAD (SUPABASE STORAGE)
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={editing.cover_image}
                  onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                  className="flex-1 bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
                <label className="inline-flex items-center justify-center px-4 py-2.5 border border-[#9CFF00]/50 text-[#9CFF00] hover:bg-[#9CFF00] hover:text-black font-mono text-xs uppercase cursor-pointer transition-colors">
                  {uploading ? 'UPLOADING...' : 'UPLOAD IMAGE'}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUpload(f);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                TECH STACK (COMMA SEPARATED)
              </label>
              <input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                placeholder="Next.js, TypeScript, Tailwind CSS, Supabase"
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                OVERVIEW PARAGRAPH 1
              </label>
              <textarea
                rows={4}
                value={editing.description1}
                onChange={(e) => setEditing({ ...editing, description1: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                OVERVIEW PARAGRAPH 2
              </label>
              <textarea
                rows={4}
                value={editing.description2}
                onChange={(e) => setEditing({ ...editing, description2: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-dashed border-white/15">
            <div className="flex items-center gap-6 font-mono text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.published}
                  onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  className="accent-[#9CFF00]"
                />
                <span>PUBLISHED</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                  className="accent-[#9CFF00]"
                />
                <span>FEATURED</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <span className="text-zinc-400">ORDER</span>
                <input
                  type="number"
                  value={editing.sort_order}
                  onChange={(e) =>
                    setEditing({ ...editing, sort_order: Number(e.target.value) || 0 })
                  }
                  className="w-16 bg-[#080808] border border-white/15 px-2 py-1 text-white"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-6 py-3 cursor-pointer disabled:opacity-50"
            >
              {saving ? 'SAVING...' : 'SAVE PROJECT >'}
            </button>
          </div>
        </form>
      )}

      {/* Projects Table */}
      <div className="bg-[#111111] border border-white/10 divide-y divide-white/[0.08]">
        {projects.length === 0 ? (
          <div className="p-10 text-center font-mono text-xs text-zinc-500">
            No projects in Supabase yet. Click &ldquo;+ NEW PROJECT&rdquo; or use &ldquo;IMPORT EXISTING DATA&rdquo; on the Overview page.
          </div>
        ) : (
          projects.map((p) => (
            <div
              key={p.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                      p.published ? 'bg-[#9CFF00] text-black' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {p.published ? 'LIVE' : 'DRAFT'}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">#{p.sort_order}</span>
                  <h3 className="font-display text-base font-medium text-white truncate">
                    {p.title}
                  </h3>
                </div>
                <p className="font-mono text-[11px] text-zinc-400 mt-1 truncate">
                  {p.category_label} · {p.project_date} · /portfolio/{p.id}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditor(p)}
                  className="border border-white/20 hover:border-[#9CFF00] text-white hover:text-[#9CFF00] font-mono text-[11px] uppercase px-3.5 py-2 cursor-pointer"
                >
                  EDIT
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(p.id, p.title)}
                  className="border border-red-500/35 hover:bg-red-500/15 text-red-300 font-mono text-[11px] uppercase px-3.5 py-2 cursor-pointer"
                >
                  DELETE
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
}
