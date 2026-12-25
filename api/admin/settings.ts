import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { ensureDynamicCategorySchema, getDb } from '../_lib/db.js';

interface CategoryDef {
  id: string;
  label_ar: string;
  label_en: string;
  heading_ar?: string;
  heading_en?: string;
  description_ar?: string;
  description_en?: string;
}

function sanitizeCategories(raw: unknown): CategoryDef[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: CategoryDef[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = String(obj.id ?? '').trim().slice(0, 64);
    const labelAr = String(obj.label_ar ?? '').trim().slice(0, 120);
    const labelEn = String(obj.label_en ?? '').trim().slice(0, 120);
    if (!id || !labelAr || !labelEn || seen.has(id)) continue;
    seen.add(id);
    const next: CategoryDef = { id, label_ar: labelAr, label_en: labelEn };
    if (hasOwn(obj, 'heading_ar') && typeof obj.heading_ar === 'string') {
      next.heading_ar = obj.heading_ar.trim().slice(0, 180);
    }
    if (hasOwn(obj, 'heading_en') && typeof obj.heading_en === 'string') {
      next.heading_en = obj.heading_en.trim().slice(0, 180);
    }
    if (
      hasOwn(obj, 'description_ar') &&
      typeof obj.description_ar === 'string'
    ) {
      next.description_ar = obj.description_ar.trim().slice(0, 600);
    }
    if (
      hasOwn(obj, 'description_en') &&
      typeof obj.description_en === 'string'
    ) {
      next.description_en = obj.description_en.trim().slice(0, 600);
    }
    out.push(next);
  }
  return out;
}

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
  await ensureDynamicCategorySchema(sql);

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

      const designCategories = hasOwn(body, 'design_categories')
        ? sanitizeCategories(body.design_categories)
        : ((cur.design_categories as CategoryDef[] | null) ?? null);

      const projectCategories = hasOwn(body, 'project_categories')
        ? sanitizeCategories(body.project_categories)
        : ((cur.project_categories as CategoryDef[] | null) ?? null);

      const designCatsJson = designCategories
        ? JSON.stringify(designCategories)
        : null;
      const projectCatsJson = projectCategories
        ? JSON.stringify(projectCategories)
        : null;

      const updated = await sql`
        INSERT INTO site_settings (
          id, is_available, availability_label_ar, availability_label_en,
          whatsapp_number, email, github_url, linkedin_url, instagram_url,
          discount_enabled, discount_percent, discount_hours,
          design_categories, project_categories, updated_at
        )
        VALUES (
          1, ${isAvailable}, ${availabilityLabelAr}, ${availabilityLabelEn},
          ${whatsappNumber}, ${email}, ${githubUrl}, ${linkedinUrl}, ${instagramUrl},
          ${discountEnabled}, ${discountPercent}, ${discountHours},
          ${designCatsJson}::jsonb, ${projectCatsJson}::jsonb, now()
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
          design_categories = EXCLUDED.design_categories,
          project_categories = EXCLUDED.project_categories,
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
