import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { destroyCloudinaryImage } from '../_lib/cloudinary.js';
import { ensureDynamicCategorySchema, getDb } from '../_lib/db.js';

function isValidCategory(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.trim().length <= 64
  );
}

function parseBody(req: VercelRequest): Record<string, unknown> {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}') as Record<string, unknown>;
  }
  return (req.body ?? {}) as Record<string, unknown>;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const sql = getDb();
  await ensureDynamicCategorySchema(sql);

  if (req.method === 'GET') {
    try {
      const items = await sql`
        SELECT * FROM design_works
        ORDER BY sort_order ASC, created_at DESC
      `;
      return res.status(200).json({ items });
    } catch (err) {
      console.error('GET design-works error:', err);
      return res.status(500).json({ error: 'Failed to load design works' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseBody(req);

      if (body.action === 'bulk_seed' && Array.isArray(body.items)) {
        const existingRows = await sql`SELECT image_url FROM design_works`;
        const existingUrls = new Set(
          existingRows.map((r) => String(r.image_url ?? '').trim().toLowerCase()),
        );
        const maxRes = await sql`
          SELECT COALESCE(MAX(sort_order), -1)::int AS max_order
          FROM design_works
        `;
        let nextOrder = Number(maxRes[0]?.max_order ?? -1) + 1;
        let importedCount = 0;
        let skippedCount = 0;

        for (const raw of body.items as Array<Record<string, unknown>>) {
          const category = String(raw.category ?? '').trim();
          const titleAr = String(raw.title_ar ?? '').trim();
          const titleEn = String(raw.title_en ?? '').trim();
          const imageUrl = String(raw.image_url ?? '').trim();
          if (
            !isValidCategory(category) ||
            !titleAr ||
            !titleEn ||
            !imageUrl
          ) {
            skippedCount += 1;
            continue;
          }
          const key = imageUrl.toLowerCase();
          if (existingUrls.has(key)) {
            skippedCount += 1;
            continue;
          }
          existingUrls.add(key);

          await sql`
            INSERT INTO design_works (
              category, title_ar, title_en, image_url, cloudinary_public_id,
              sort_order, is_published
            )
            VALUES (
              ${category}, ${titleAr}, ${titleEn}, ${imageUrl}, ${null},
              ${nextOrder}, ${raw.is_published !== false}
            )
          `;
          nextOrder += 1;
          importedCount += 1;
        }

        const items = await sql`
          SELECT * FROM design_works
          ORDER BY sort_order ASC, created_at DESC
        `;
        return res.status(201).json({ importedCount, skippedCount, items });
      }

      const category = String(body.category ?? '').trim();
      const titleAr = String(body.title_ar ?? '').trim();
      const titleEn = String(body.title_en ?? '').trim();
      const imageUrl = String(body.image_url ?? '').trim();
      const publicId =
        typeof body.cloudinary_public_id === 'string' &&
        body.cloudinary_public_id.trim()
          ? body.cloudinary_public_id.trim()
          : null;
      const isPublished =
        typeof body.is_published === 'boolean' ? body.is_published : true;

      if (!isValidCategory(category) || !titleAr || !titleEn || !imageUrl) {
        return res
          .status(400)
          .json({ error: 'يرجى تعبئة الفئة والعناوين ورفع الصورة' });
      }

      const maxRes = await sql`
        SELECT COALESCE(MAX(sort_order), -1)::int AS max_order
        FROM design_works
        WHERE category = ${category}
      `;
      const nextOrder = Number(maxRes[0]?.max_order ?? -1) + 1;

      const inserted = await sql`
        INSERT INTO design_works (
          category, title_ar, title_en, image_url, cloudinary_public_id,
          sort_order, is_published
        )
        VALUES (
          ${category}, ${titleAr}, ${titleEn}, ${imageUrl}, ${publicId},
          ${nextOrder}, ${isPublished}
        )
        RETURNING *
      `;

      return res.status(201).json({ item: inserted[0] });
    } catch (err) {
      console.error('POST design-works error:', err);
      return res.status(500).json({ error: 'Failed to create design work' });
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = parseBody(req);
      const id = String(body.id ?? '').trim();
      if (!id) return res.status(400).json({ error: 'Missing id' });

      const existing = await sql`SELECT * FROM design_works WHERE id = ${id} LIMIT 1`;
      if (!existing[0]) {
        return res.status(404).json({ error: 'Design work not found' });
      }
      const cur = existing[0];

      const category = isValidCategory(body.category)
        ? body.category.trim()
        : String(cur.category);
      const titleAr =
        typeof body.title_ar === 'string' && body.title_ar.trim()
          ? body.title_ar.trim()
          : String(cur.title_ar);
      const titleEn =
        typeof body.title_en === 'string' && body.title_en.trim()
          ? body.title_en.trim()
          : String(cur.title_en);
      const imageUrl =
        typeof body.image_url === 'string' && body.image_url.trim()
          ? body.image_url.trim()
          : String(cur.image_url);
      const publicId =
        typeof body.cloudinary_public_id === 'string'
          ? body.cloudinary_public_id.trim() || null
          : (cur.cloudinary_public_id as string | null);
      const isPublished =
        typeof body.is_published === 'boolean'
          ? body.is_published
          : Boolean(cur.is_published);

      const updated = await sql`
        UPDATE design_works
        SET
          category = ${category},
          title_ar = ${titleAr},
          title_en = ${titleEn},
          image_url = ${imageUrl},
          cloudinary_public_id = ${publicId},
          is_published = ${isPublished}
        WHERE id = ${id}
        RETURNING *
      `;

      return res.status(200).json({ item: updated[0] });
    } catch (err) {
      console.error('PUT design-works error:', err);
      return res.status(500).json({ error: 'Failed to update design work' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const body = parseBody(req);
      const action = String(body.action ?? '');

      if (action === 'toggle_publish') {
        const id = String(body.id ?? '').trim();
        const isPublished = Boolean(body.is_published);
        if (!id) return res.status(400).json({ error: 'Missing id' });

        const updated = await sql`
          UPDATE design_works
          SET is_published = ${isPublished}
          WHERE id = ${id}
          RETURNING *
        `;
        return res.status(200).json({ item: updated[0] ?? null });
      }

      if (action === 'reorder' && Array.isArray(body.items)) {
        for (const entry of body.items as Array<{ id?: string; sort_order?: number }>) {
          if (!entry?.id || typeof entry.sort_order !== 'number') continue;
          await sql`
            UPDATE design_works
            SET sort_order = ${Math.round(entry.sort_order)}
            WHERE id = ${entry.id}
          `;
        }
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Invalid PATCH action' });
    } catch (err) {
      console.error('PATCH design-works error:', err);
      return res.status(500).json({ error: 'Failed to update design works' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id =
        typeof req.query.id === 'string' ? req.query.id.trim() : '';
      if (!id) return res.status(400).json({ error: 'Missing id' });

      const deleted = await sql`
        DELETE FROM design_works
        WHERE id = ${id}
        RETURNING cloudinary_public_id
      `;
      const publicId = deleted[0]?.cloudinary_public_id as string | null | undefined;
      if (publicId) {
        await destroyCloudinaryImage(publicId);
      }

      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error('DELETE design-works error:', err);
      return res.status(500).json({ error: 'Failed to delete design work' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
