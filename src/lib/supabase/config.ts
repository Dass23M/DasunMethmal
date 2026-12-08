function cleanEnv(value?: string): string {
  return (value || '').trim().replace(/^["']|["']$/g, '');
}

function isPlaceholder(value: string): boolean {
  return !value || /your[-_]|placeholder|example/i.test(value);
}

export function getSupabaseUrl(): string {
  return cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL)
    .replace(/\/rest\/v1\/?$/i, '')
    .replace(/\/+$/, '');
}

export function getSupabaseAnonKey(): string {
  return cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseServiceRoleKey(): string {
  return cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getAdminEmail(): string {
  return cleanEnv(process.env.ADMIN_EMAIL).toLowerCase();
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const key = getSupabaseAnonKey();
  return !isPlaceholder(url) && url.startsWith('https://') && !isPlaceholder(key) && key.length > 20;
}

export function isServiceRoleConfigured(): boolean {
  const serviceKey = getSupabaseServiceRoleKey();
  return isSupabaseConfigured() && !isPlaceholder(serviceKey) && serviceKey.length > 20;
}
