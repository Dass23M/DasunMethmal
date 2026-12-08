'use client';

import { useMemo, useState } from 'react';
import AdminShell from './AdminShell';

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  ip_address: string;
  email_delivered: boolean;
  created_at: string;
}

export default function MessagesClient({
  adminEmail,
  initialMessages,
}: {
  adminEmail: string;
  initialMessages: ContactMessageRow[];
}) {
  const [messages, setMessages] = useState<ContactMessageRow[]>(initialMessages);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(initialMessages[0]?.id ?? null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const unreadCount = useMemo(
    () => messages.filter((m) => m.status === 'unread').length,
    [messages]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((m) => {
      if (filter !== 'all' && m.status !== filter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) || filtered[0] || null,
    [filtered, selectedId]
  );

  const updateStatus = async (id: string, status: 'unread' | 'read' | 'archived') => {
    setBusyId(id);
    try {
      const res = await fetch('/api/admin/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      }
    } finally {
      setBusyId(null);
    }
  };

  const deleteMessage = async (id: string) => {
    if (!window.confirm('Permanently delete this contact message?')) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (selectedId === id) setSelectedId(null);
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <AdminShell
      adminEmail={adminEmail}
      unreadCount={unreadCount}
      title="Contact Inbox"
      subtitle="Every inquiry submitted via your portfolio is saved here alongside Resend email delivery."
    >
      {/* Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {(['all', 'unread', 'read', 'archived'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 font-mono text-[11px] tracking-[0.14em] uppercase border transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-[#9CFF00] text-black border-[#9CFF00] font-bold'
                  : 'bg-[#111111] text-zinc-300 border-white/15 hover:border-white/35'
              }`}
            >
              {tab}
              {tab === 'unread' && unreadCount > 0 ? ` (${unreadCount})` : ''}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or message..."
          className="w-full md:w-72 bg-[#111111] border border-white/15 px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#9CFF00]"
        />
      </div>

      {/* Split Inbox View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left List */}
        <div className="lg:col-span-5 bg-[#111111] border border-white/10 divide-y divide-white/[0.08] max-h-[680px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-8 text-center font-mono text-xs text-zinc-500">
              No messages match this filter.
            </div>
          ) : (
            filtered.map((msg) => {
              const isSelected = selected?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(msg.id);
                    if (msg.status === 'unread') {
                      void updateStatus(msg.id, 'read');
                    }
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#1A1F12] border-l-2 border-l-[#9CFF00]'
                      : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-display text-sm font-medium text-white truncate">
                      {msg.name}
                    </span>
                    <span
                      className={`px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                        msg.status === 'unread'
                          ? 'bg-[#9CFF00] text-black'
                          : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {msg.status}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-zinc-400 truncate">
                    {msg.subject || 'New Portfolio Inquiry'}
                  </p>
                  <p className="font-body text-xs text-zinc-500 truncate mt-1">
                    {msg.message}
                  </p>
                </button>
              );
            })
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-7 bg-[#111111] border border-white/10 p-6 sm:p-8">
          {!selected ? (
            <div className="h-64 flex items-center justify-center font-mono text-xs text-zinc-500">
              Select a message to inspect details.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-dashed border-white/15">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        selected.status === 'unread'
                          ? 'bg-[#9CFF00] text-black'
                          : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {selected.status}
                    </span>
                    <span
                      className={`px-2 py-0.5 font-mono text-[10px] uppercase border ${
                        selected.email_delivered
                          ? 'border-[#9CFF00]/40 text-[#9CFF00]'
                          : 'border-amber-500/40 text-amber-300'
                      }`}
                    >
                      {selected.email_delivered ? 'EMAIL DELIVERED' : 'SAVED IN DB'}
                    </span>
                  </div>

                  <h2 className="font-display text-xl sm:text-2xl font-medium text-white">
                    {selected.subject || 'New Portfolio Inquiry'}
                  </h2>
                  <p className="font-mono text-xs text-zinc-400 mt-1">
                    From <span className="text-white">{selected.name}</span> &lt;{selected.email}&gt;
                  </p>
                </div>

                <span className="font-mono text-[11px] text-zinc-500">
                  {new Date(selected.created_at).toLocaleString()}
                </span>
              </div>

              <div className="bg-[#080808] border border-white/10 p-5">
                <p className="font-body text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={`mailto:${selected.email}?subject=${encodeURIComponent(
                    `Re: ${selected.subject || 'Your Portfolio Inquiry'}`
                  )}`}
                  className="chamfer-btn bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.14em] uppercase px-5 py-2.5 transition-colors"
                >
                  REPLY VIA EMAIL ↗
                </a>

                {selected.status !== 'unread' ? (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => updateStatus(selected.id, 'unread')}
                    className="border border-white/20 hover:border-[#9CFF00] text-zinc-200 hover:text-[#9CFF00] font-mono text-[11px] tracking-[0.14em] uppercase px-4 py-2.5 cursor-pointer"
                  >
                    MARK UNREAD
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => updateStatus(selected.id, 'read')}
                    className="border border-white/20 hover:border-[#9CFF00] text-zinc-200 hover:text-[#9CFF00] font-mono text-[11px] tracking-[0.14em] uppercase px-4 py-2.5 cursor-pointer"
                  >
                    MARK READ
                  </button>
                )}

                {selected.status !== 'archived' && (
                  <button
                    type="button"
                    disabled={busyId === selected.id}
                    onClick={() => updateStatus(selected.id, 'archived')}
                    className="border border-white/20 hover:border-white/50 text-zinc-300 font-mono text-[11px] tracking-[0.14em] uppercase px-4 py-2.5 cursor-pointer"
                  >
                    ARCHIVE
                  </button>
                )}

                <button
                  type="button"
                  disabled={busyId === selected.id}
                  onClick={() => deleteMessage(selected.id)}
                  className="ml-auto border border-red-500/40 hover:bg-red-500/15 text-red-300 font-mono text-[11px] tracking-[0.14em] uppercase px-4 py-2.5 cursor-pointer"
                >
                  DELETE
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminShell>
  );
}
