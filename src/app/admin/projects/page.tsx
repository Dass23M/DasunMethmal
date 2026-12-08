import { redirect } from 'next/navigation';
import { getVerifiedAdminUser } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import ProjectsClient, { type ProjectRow } from '@/components/admin/ProjectsClient';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const user = await getVerifiedAdminUser();
  if (!user) redirect('/admin/login');

  const db = createSupabaseAdminClient();
  let projects: ProjectRow[] = [];
  let unreadCount = 0;

  if (db) {
    const [projRes, msgRes] = await Promise.all([
      db
        .from('projects')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      db
        .from('contact_messages')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'unread'),
    ]);
    projects = (projRes.data || []) as ProjectRow[];
    unreadCount = msgRes.count || 0;
  }

  return (
    <ProjectsClient
      adminEmail={user.email || 'admin'}
      unreadCount={unreadCount}
      initialProjects={projects}
    />
  );
}
