import { redirect } from 'next/navigation';
import { getVerifiedAdminUser } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import MessagesClient, { type ContactMessageRow } from '@/components/admin/MessagesClient';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const user = await getVerifiedAdminUser();
  if (!user) redirect('/admin/login');

  const db = createSupabaseAdminClient();
  let messages: ContactMessageRow[] = [];

  if (db) {
    const { data } = await db
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    messages = (data || []) as ContactMessageRow[];
  }

  return <MessagesClient adminEmail={user.email || 'admin'} initialMessages={messages} />;
}
