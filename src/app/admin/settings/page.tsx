import { redirect } from 'next/navigation';
import { getVerifiedAdminUser } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { DEFAULT_SITE_SETTINGS, type SiteSettings, type TestimonialRecord } from '@/lib/cms/queries';
import SettingsClient from '@/components/admin/SettingsClient';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const user = await getVerifiedAdminUser();
  if (!user) redirect('/admin/login');

  const db = createSupabaseAdminClient();
  let settings: SiteSettings = DEFAULT_SITE_SETTINGS;
  let testimonials: TestimonialRecord[] = [];
  let unreadCount = 0;

  if (db) {
    const [settingsRes, testiRes, msgRes] = await Promise.all([
      db.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      db.from('testimonials').select('*').order('sort_order', { ascending: true }),
      db
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'unread'),
    ]);

    if (settingsRes.data) {
      settings = { ...DEFAULT_SITE_SETTINGS, ...settingsRes.data };
    }
    testimonials = (testiRes.data || []) as TestimonialRecord[];
    unreadCount = msgRes.count || 0;
  }

  return (
    <SettingsClient
      adminEmail={user.email || 'admin'}
      unreadCount={unreadCount}
      initialSettings={settings}
      initialTestimonials={testimonials}
    />
  );
}
