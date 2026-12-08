'use client';

import { useState } from 'react';
import AdminShell from './AdminShell';

export interface BlogRow {
  slug: string;
  title: string;
  description: string;
  content: string;
  author: string;
  published_date: string;
  read_time: string;
  category_label: string;
  cover_image: string;
  hero_image: string;
  tools: string[];
  published: boolean;
  sort_order: number;
}

const EMPTY_POST: BlogRow = {
  slug: '',
  title: '',
  description: '',
  content: '',
  author: 'Dasun Methmal',
  published_date: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
  read_time: '4 min read',
  category_label: 'Design & Engineering',
  cover_image: '/images/cover_bg_2.png',
  hero_image: '/images/cover_bg_2.png',
  tools: [],
  published: true,
  sort_order: 0,
};

export default function BlogClient({
  adminEmail,
  unreadCount,
  initialPosts,
}: {
  adminEmail: string;
  unreadCount: number;
  initialPosts: BlogRow[];
}) {
  const [posts, setPosts] = useState<BlogRow[]>(initialPosts);
  const [editing, setEditing] = useState<BlogRow | null>(null);
  const [toolsInput, setToolsInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState('');

  const openEditor = (post: BlogRow) => {
    setEditing({ ...post });
    setToolsInput((post.tools || []).join(', '));
    setFeedback('');
  };

  const handleUpload = async (file: File) => {
    if (!editing) return;
    setUploading(true);
    setFeedback('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'blog');
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = (await res.json()) as { ok?: boolean; url?: string; message?: string };
      if (res.ok && data.ok && data.url) {
        setEditing((prev) =>
          prev ? { ...prev, cover_image: data.url!, hero_image: data.url! } : prev
        );
        setFeedback('Cover image uploaded to Supabase Storage.');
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

    const tools = toolsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const res = await fetch('/api/admin/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...editing, tools }),
      });
      const data = (await res.json()) as { ok?: boolean; post?: BlogRow; message?: string };
      if (res.ok && data.ok && data.post) {
        const saved = data.post;
        setPosts((prev) => {
          const exists = prev.some((p) => p.slug === saved.slug);
          return exists
            ? prev.map((p) => (p.slug === saved.slug ? saved : p))
            : [saved, ...prev];
        });
        setEditing(null);
        setFeedback(`Saved "${saved.title}" and revalidated /blog.`);
      } else {
        setFeedback(data.message || 'Could not save blog post.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug: string, title: string) => {
    if (!window.confirm(`Delete blog post "${title}"?`)) return;
    const res = await fetch(`/api/admin/blog?slug=${encodeURIComponent(slug)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setPosts((prev) => prev.filter((p) => p.slug !== slug));
      setFeedback(`Deleted "${title}".`);
    }
  };

  return (
    <AdminShell
      adminEmail={adminEmail}
      unreadCount={unreadCount}
      title="Blog / Journal Manager"
      subtitle="Write, edit, publish/draft articles and manage cover artwork with instant cache revalidation."
      actions={
        <button
          type="button"
          onClick={() => openEditor({ ...EMPTY_POST, sort_order: posts.length + 1 })}
          className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-5 py-2.5 cursor-pointer"
        >
          + NEW POST
        </button>
      }
    >
      {feedback && (
        <div className="mb-6 bg-[#12160B] border border-[#9CFF00]/40 px-4 py-3 font-mono text-xs text-[#9CFF00]">
          {feedback}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="mb-8 bg-[#111111] border border-[#9CFF00]/50 p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between pb-4 border-b border-dashed border-white/15">
            <h2 className="font-display text-xl text-white">
              {editing.slug ? `Edit Post (${editing.slug})` : 'Create New Article'}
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
                URL SLUG (AUTO IF EMPTY)
              </label>
              <input
                value={editing.slug}
                onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                placeholder="e.g. modern-nextjs-architecture"
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                CATEGORY
              </label>
              <input
                value={editing.category_label}
                onChange={(e) => setEditing({ ...editing, category_label: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  DATE
                </label>
                <input
                  value={editing.published_date}
                  onChange={(e) => setEditing({ ...editing, published_date: e.target.value })}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                  READ TIME
                </label>
                <input
                  value={editing.read_time}
                  onChange={(e) => setEditing({ ...editing, read_time: e.target.value })}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                COVER IMAGE URL OR UPLOAD
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  value={editing.cover_image}
                  onChange={(e) =>
                    setEditing({ ...editing, cover_image: e.target.value, hero_image: e.target.value })
                  }
                  className="flex-1 bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
                />
                <label className="inline-flex items-center justify-center px-4 py-2.5 border border-[#9CFF00]/50 text-[#9CFF00] hover:bg-[#9CFF00] hover:text-black font-mono text-xs uppercase cursor-pointer transition-colors">
                  {uploading ? 'UPLOADING...' : 'UPLOAD COVER'}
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
                SHORT SUMMARY / EXCERPT
              </label>
              <textarea
                rows={2}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                FULL ARTICLE BODY (PARAGRAPHS SEPARATED BY BLANK LINE)
              </label>
              <textarea
                rows={6}
                value={editing.content}
                onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                placeholder="Write your full article content here..."
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-1.5">
                TOOLS / TAGS (COMMA SEPARATED)
              </label>
              <input
                value={toolsInput}
                onChange={(e) => setToolsInput(e.target.value)}
                placeholder="Next.js, Figma, Photoshop, GSAP"
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#9CFF00] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-dashed border-white/15">
            <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="accent-[#9CFF00]"
              />
              <span>PUBLISHED ON LIVE SITE</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-6 py-3 cursor-pointer disabled:opacity-50"
            >
              {saving ? 'SAVING...' : 'SAVE ARTICLE >'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-[#111111] border border-white/10 divide-y divide-white/[0.08]">
        {posts.length === 0 ? (
          <div className="p-10 text-center font-mono text-xs text-zinc-500">
            No blog posts in Supabase yet. Click &ldquo;+ NEW POST&rdquo; or use &ldquo;IMPORT EXISTING DATA&rdquo; on the Overview page.
          </div>
        ) : (
          posts.map((post) => (
            <div
              key={post.slug}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02]"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`px-2 py-0.5 font-mono text-[9px] font-bold uppercase ${
                      post.published ? 'bg-[#9CFF00] text-black' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {post.published ? 'LIVE' : 'DRAFT'}
                  </span>
                  <h3 className="font-display text-base font-medium text-white truncate">
                    {post.title}
                  </h3>
                </div>
                <p className="font-mono text-[11px] text-zinc-400 mt-1 truncate">
                  {post.category_label} · {post.published_date} · /blog/{post.slug}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openEditor(post)}
                  className="border border-white/20 hover:border-[#9CFF00] text-white hover:text-[#9CFF00] font-mono text-[11px] uppercase px-3.5 py-2 cursor-pointer"
                >
                  EDIT
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post.slug, post.title)}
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
