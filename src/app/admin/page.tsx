import { redirect } from 'next/navigation';
import { getVerifiedAdminUser } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { DEFAULT_SITE_SETTINGS } from '@/lib/cms/queries';
import OverviewClient from '@/components/admin/OverviewClient';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const user = await getVerifiedAdminUser();
  if (!user) redirect('/admin/login');

  const db = createSupabaseAdminClient();
  let projectsTotal = 0;
  let projectsPublished = 0;
  let blogTotal = 0;
  let blogPublished = 0;
  let unreadMessages = 0;
  let totalMessages = 0;
  let settings = DEFAULT_SITE_SETTINGS;
  let recentMessages: {
    id: string;
    name: string;
    email: string;
    subject: string;
    status: string;
    created_at: string;
  }[] = [];

  if (db) {
    const [projRes, blogRes, msgRes, settingsRes] = await Promise.all([
      db.from('projects').select('id, published'),
      db.from('blog_posts').select('slug, published'),
      db
        .from('contact_messages')
        .select('id, name, email, subject, status, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
      db.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    const projs = projRes.data || [];
    projectsTotal = projs.length;
    projectsPublished = projs.filter((p) => p.published).length;

    const posts = blogRes.data || [];
    blogTotal = posts.length;
    blogPublished = posts.filter((p) => p.published).length;

    const msgs = msgRes.data || [];
    totalMessages = msgs.length;
    unreadMessages = msgs.filter((m) => m.status === 'unread').length;
    recentMessages = msgs.slice(0, 6);

    if (settingsRes.data) {
      settings = { ...DEFAULT_SITE_SETTINGS, ...settingsRes.data };
    }
  }

  return (
    <OverviewClient
      adminEmail={user.email || 'admin'}
      stats={{
        projectsTotal,
        projectsPublished,
        blogTotal,
        blogPublished,
        unreadMessages,
        totalMessages,
        availableForProjects: settings.available_for_projects,
        availabilityLabel: settings.availability_label,
      }}
      recentMessages={recentMessages}
      needsSeed={projectsTotal === 0 && blogTotal === 0}
    />
  );
}
