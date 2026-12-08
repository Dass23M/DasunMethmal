'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';
  const urlError = searchParams.get('error');
  const setupRequired = searchParams.get('setup') === 'required';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    urlError === 'unauthorized'
      ? 'Access denied: Your account does not have Admin privileges.'
      : ''
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = (await res.json()) as { ok?: boolean; message?: string };

      if (!res.ok || !data.ok) {
        setError(data.message || 'Sign-in failed. Check your credentials.');
        setLoading(false);
        return;
      }

      const safeNext = nextPath.startsWith('/admin') ? nextPath : '/admin';
      router.push(safeNext);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#080808] editorial-noise flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-[#111111] border border-white/15 p-7 sm:p-10 space-y-7">
        <div className="space-y-2 border-b border-dashed border-white/15 pb-6">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-[#9CFF00]">
            <span className="w-2 h-2 bg-[#9CFF00]" />
            RESTRICTED ADMIN ACCESS
          </span>
          <h1 className="font-display text-3xl font-medium tracking-tight text-white">
            Portfolio <span className="text-[#9CFF00]">Admin_</span>
          </h1>
          <p className="font-body text-xs text-zinc-400 leading-relaxed">
            Sign in with your Supabase Admin account to manage projects, blog posts, contact inbox, and site settings.
          </p>
        </div>

        {setupRequired && (
          <div className="bg-amber-950/40 border border-amber-500/40 p-4 space-y-2 font-mono text-[11px] text-amber-200">
            <p className="font-bold uppercase tracking-wider text-amber-300">
              Supabase Setup Required
            </p>
            <p className="text-amber-200/85 leading-relaxed">
              Add <code className="text-white">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
              <code className="text-white">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,{' '}
              <code className="text-white">SUPABASE_SERVICE_ROLE_KEY</code>, and{' '}
              <code className="text-white">ADMIN_EMAIL</code> to <code className="text-white">.env.local</code>, then run{' '}
              <code className="text-white">supabase/schema.sql</code> in Supabase SQL Editor.
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-950/50 border border-red-500/40 p-3.5 font-mono text-xs text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400 mb-2"
            >
              ADMIN EMAIL
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="dasunmethmal23@gmail.com"
              className="w-full bg-[#080808] border border-white/15 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#9CFF00]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-400 mb-2"
            >
              PASSWORD
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#080808] border border-white/15 px-4 py-3 pr-16 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#9CFF00]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-[10px] tracking-wider uppercase text-zinc-400 hover:text-[#9CFF00] cursor-pointer"
              >
                {showPassword ? 'HIDE' : 'SHOW'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="chamfer-btn w-full bg-[#9CFF00] hover:bg-[#B4FF3D] text-black font-mono font-bold text-xs tracking-[0.16em] uppercase py-3.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            {loading ? 'AUTHENTICATING...' : 'SIGN IN TO CONSOLE >'}
          </button>
        </form>

        <div className="pt-4 border-t border-dashed border-white/10 flex items-center justify-between font-mono text-[10px] tracking-[0.14em] uppercase text-zinc-500">
          <Link href="/" className="hover:text-[#9CFF00] transition-colors">
            &lt; BACK TO PORTFOLIO
          </Link>
          <span>PROTECTED BY RBAC</span>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen w-full bg-[#080808] flex items-center justify-center font-mono text-xs text-zinc-400">
          LOADING CONSOLE...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
