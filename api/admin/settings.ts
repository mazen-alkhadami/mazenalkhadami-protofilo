import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { getDb } from '../_lib/db.js';

function hasOwn(obj: Record<string, unknown>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function toIntInRange(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const sql = getDb();

  if (req.method === 'GET') {
    try {
      const rows = await sql`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`;
      return res.status(200).json({ settings: rows[0] ?? null });
    } catch (err) {
      console.error('Get settings error:', err);
      return res.status(500).json({ error: 'Failed to fetch settings' });
    }
  }

  if (req.method === 'PUT' || req.method === 'PATCH') {
    try {
      const body =
        typeof req.body === 'string'
          ? (JSON.parse(req.body || '{}') as Record<string, unknown>)
          : ((req.body ?? {}) as Record<string, unknown>);

      const existingRows =
        await sql`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`;
      const cur = (existingRows[0] ?? {}) as Record<string, unknown>;

      const isAvailable =
        hasOwn(body, 'is_available') && typeof body.is_available === 'boolean'
          ? body.is_available
          : Boolean(cur.is_available ?? true);

      const availabilityLabelAr =
        hasOwn(body, 'availability_label_ar') &&
        typeof body.availability_label_ar === 'string'
          ? body.availability_label_ar.trim()
          : String(cur.availability_label_ar ?? 'متاح لمشاريع جديدة');

      const availabilityLabelEn =
        hasOwn(body, 'availability_label_en') &&
        typeof body.availability_label_en === 'string'
          ? body.availability_label_en.trim()
          : String(cur.availability_label_en ?? 'Available for new projects');

      const whatsappNumber =
        hasOwn(body, 'whatsapp_number') &&
        typeof body.whatsapp_number === 'string'
          ? body.whatsapp_number.trim()
          : String(cur.whatsapp_number ?? '967779628873');

      const email =
        hasOwn(body, 'email') && typeof body.email === 'string'
          ? body.email.trim()
          : String(cur.email ?? 'Mazenalkhadami123@gmail.com');

      const githubUrl =
        hasOwn(body, 'github_url') && typeof body.github_url === 'string'
          ? body.github_url.trim()
          : String(cur.github_url ?? '');

      const linkedinUrl =
        hasOwn(body, 'linkedin_url') && typeof body.linkedin_url === 'string'
          ? body.linkedin_url.trim()
          : String(cur.linkedin_url ?? '');

      const instagramUrl =
        hasOwn(body, 'instagram_url') && typeof body.instagram_url === 'string'
          ? body.instagram_url.trim()
          : String(cur.instagram_url ?? '');

      const discountEnabled =
        hasOwn(body, 'discount_enabled') &&
        typeof body.discount_enabled === 'boolean'
          ? body.discount_enabled
          : Boolean(cur.discount_enabled ?? true);

      const discountPercent = hasOwn(body, 'discount_percent')
        ? toIntInRange(
            body.discount_percent,
            0,
            90,
            Number(cur.discount_percent ?? 20),
          )
        : Number(cur.discount_percent ?? 20);

      const discountHours = hasOwn(body, 'discount_hours')
        ? toIntInRange(
            body.discount_hours,
            1,
            720,
            Number(cur.discount_hours ?? 48),
          )
        : Number(cur.discount_hours ?? 48);

      const updated = await sql`
        INSERT INTO site_settings (
          id, is_available, availability_label_ar, availability_label_en,
          whatsapp_number, email, github_url, linkedin_url, instagram_url,
          discount_enabled, discount_percent, discount_hours, updated_at
        )
        VALUES (
          1, ${isAvailable}, ${availabilityLabelAr}, ${availabilityLabelEn},
          ${whatsappNumber}, ${email}, ${githubUrl}, ${linkedinUrl}, ${instagramUrl},
          ${discountEnabled}, ${discountPercent}, ${discountHours}, now()
        )
        ON CONFLICT (id) DO UPDATE SET
          is_available = EXCLUDED.is_available,
          availability_label_ar = EXCLUDED.availability_label_ar,
          availability_label_en = EXCLUDED.availability_label_en,
          whatsapp_number = EXCLUDED.whatsapp_number,
          email = EXCLUDED.email,
          github_url = EXCLUDED.github_url,
          linkedin_url = EXCLUDED.linkedin_url,
          instagram_url = EXCLUDED.instagram_url,
          discount_enabled = EXCLUDED.discount_enabled,
          discount_percent = EXCLUDED.discount_percent,
          discount_hours = EXCLUDED.discount_hours,
          updated_at = now()
        RETURNING *
      `;

      return res.status(200).json({ settings: updated[0] });
    } catch (err) {
      console.error('Update settings error:', err);
      return res.status(500).json({ error: 'Failed to update settings' });
    }
  }

  res.setHeader('Allow', 'GET, PUT, PATCH');
  return res.status(405).json({ error: 'Method not allowed' });
}
