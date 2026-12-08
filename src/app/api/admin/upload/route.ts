import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { requireAdminApi } from '@/lib/admin/auth';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
};

export async function POST(request: Request) {
  const { errorResponse } = await requireAdminApi();
  if (errorResponse) return errorResponse;

  const db = createSupabaseAdminClient();
  if (!db) {
    return NextResponse.json({ ok: false, message: 'Storage unavailable.' }, { status: 503 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folder = String(formData.get('folder') || 'uploads').replace(/[^a-z0-9-_]/gi, '');

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, message: 'No image file provided.' }, { status: 400 });
    }

    const ext = ALLOWED_MIME_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { ok: false, message: 'Only JPEG, PNG, WebP, and AVIF images are allowed.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, message: 'Image must be 5 MB or smaller.' },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const filePath = `${folder}/${Date.now()}-${randomUUID()}.${ext}`;

    const { error } = await db.storage
      .from('portfolio-media')
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType: file.type,
        cacheControl: '31536000',
        upsert: false,
      });

    if (error) {
      return NextResponse.json({ ok: false, message: error.message }, { status: 500 });
    }

    const { data: publicUrlData } = db.storage.from('portfolio-media').getPublicUrl(filePath);

    return NextResponse.json({
      ok: true,
      url: publicUrlData.publicUrl,
      path: filePath,
    });
  } catch {
    return NextResponse.json({ ok: false, message: 'Upload failed.' }, { status: 500 });
  }
}
