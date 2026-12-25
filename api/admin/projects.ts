import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { destroyCloudinaryImage } from '../_lib/cloudinary.js';
import { ensureDynamicCategorySchema, getDb } from '../_lib/db.js';

function parseBody(req: VercelRequest): Record<string, unknown> {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}') as Record<string, unknown>;
  }
  return (req.body ?? {}) as Record<string, unknown>;
}

function makeSlug(rawSlug: string, fallbackTitle: string): string {
  const base = (rawSlug || fallbackTitle)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (base.length >= 2) return base;
  return `project-${Date.now().toString(36)}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const sql = getDb();
  await ensureDynamicCategorySchema(sql);

  if (req.method === 'GET') {
    try {
      const items = await sql`
        SELECT * FROM software_projects
        ORDER BY sort_order ASC, created_at DESC
      `;
      return res.status(200).json({ items });
    } catch (err) {
      console.error('GET projects error:', err);
      return res.status(500).json({ error: 'Failed to load software projects' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseBody(req);

      if (body.action === 'bulk_seed' && Array.isArray(body.items)) {
        const existingRows = await sql`SELECT slug, title_ar FROM software_projects`;
        const existingSlugs = new Set(
          existingRows.map((r) => String(r.slug ?? '').trim().toLowerCase()),
        );
        const existingTitles = new Set(
          existingRows.map((r) => String(r.title_ar ?? '').trim().toLowerCase()),
        );
        const maxRes = await sql`
          SELECT COALESCE(MAX(sort_order), -1)::int AS max_order
          FROM software_projects
        `;
        let nextOrder = Number(maxRes[0]?.max_order ?? -1) + 1;
        let importedCount = 0;
        let skippedCount = 0;

        for (const raw of body.items as Array<Record<string, unknown>>) {
          const titleAr = String(raw.title_ar ?? '').trim();
          const titleEn = String(raw.title_en ?? '').trim();
          const descriptionAr = String(raw.description_ar ?? '').trim();
          const descriptionEn = String(raw.description_en ?? '').trim();
          if (!titleAr || !titleEn || !descriptionAr || !descriptionEn) {
            skippedCount += 1;
            continue;
          }
          const slug = makeSlug(
            typeof raw.slug === 'string' ? raw.slug : '',
            titleEn,
          );
          if (
            existingSlugs.has(slug.toLowerCase()) ||
            existingTitles.has(titleAr.toLowerCase())
          ) {
            skippedCount += 1;
            continue;
          }
          existingSlugs.add(slug.toLowerCase());
          existingTitles.add(titleAr.toLowerCase());

          const techStack = Array.isArray(raw.tech_stack)
            ? raw.tech_stack.map((t) => String(t).trim()).filter(Boolean)
            : [];
          const liveUrl =
            typeof raw.live_url === 'string' && raw.live_url.trim()
              ? raw.live_url.trim()
              : null;
          const githubUrl =
            typeof raw.github_url === 'string' && raw.github_url.trim()
              ? raw.github_url.trim()
              : null;
          const coverUrl =
            typeof raw.cover_url === 'string' && raw.cover_url.trim()
              ? raw.cover_url.trim()
              : null;
          const category =
            typeof raw.category === 'string' ? raw.category.trim().slice(0, 64) : '';

          await sql`
            INSERT INTO software_projects (
              slug, title_ar, title_en, description_ar, description_en,
              tech_stack, live_url, github_url, cover_url, cloudinary_public_id,
              category, is_featured, sort_order, is_published
            )
            VALUES (
              ${slug}, ${titleAr}, ${titleEn}, ${descriptionAr}, ${descriptionEn},
              ${techStack}, ${liveUrl}, ${githubUrl}, ${coverUrl}, ${null},
              ${category}, ${Boolean(raw.is_featured)}, ${nextOrder}, ${raw.is_published !== false}
            )
          `;
          nextOrder += 1;
          importedCount += 1;
        }

        const items = await sql`
          SELECT * FROM software_projects
          ORDER BY is_featured DESC, sort_order ASC, created_at DESC
        `;
        return res.status(201).json({ importedCount, skippedCount, items });
      }

      const titleAr = String(body.title_ar ?? '').trim();
      const titleEn = String(body.title_en ?? '').trim();
      const descriptionAr = String(body.description_ar ?? '').trim();
      const descriptionEn = String(body.description_en ?? '').trim();
      const techStack = Array.isArray(body.tech_stack)
        ? body.tech_stack.map((t) => String(t).trim()).filter(Boolean)
        : [];
      const liveUrl =
        typeof body.live_url === 'string' && body.live_url.trim()
          ? body.live_url.trim()
          : null;
      const githubUrl =
        typeof body.github_url === 'string' && body.github_url.trim()
          ? body.github_url.trim()
          : null;
      const coverUrl =
        typeof body.cover_url === 'string' && body.cover_url.trim()
          ? body.cover_url.trim()
          : null;
      const publicId =
        typeof body.cloudinary_public_id === 'string' &&
        body.cloudinary_public_id.trim()
          ? body.cloudinary_public_id.trim()
          : null;
      const category =
        typeof body.category === 'string' ? body.category.trim().slice(0, 64) : '';
      const isFeatured = Boolean(body.is_featured);
      const isPublished =
        typeof body.is_published === 'boolean' ? body.is_published : true;

      if (!titleAr || !titleEn || !descriptionAr || !descriptionEn) {
        return res
          .status(400)
          .json({ error: 'يرجى تعبئة العنوان والوصف باللغتين' });
      }

      const rawSlug = typeof body.slug === 'string' ? body.slug : '';
      let slug = makeSlug(rawSlug, titleEn);
      const dup = await sql`SELECT id FROM software_projects WHERE slug = ${slug} LIMIT 1`;
      if (dup.length > 0) {
        slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
      }

      const maxRes = await sql`
        SELECT COALESCE(MAX(sort_order), -1)::int AS max_order
        FROM software_projects
      `;
      const nextOrder = Number(maxRes[0]?.max_order ?? -1) + 1;

      const inserted = await sql`
        INSERT INTO software_projects (
          slug, title_ar, title_en, description_ar, description_en,
          tech_stack, live_url, github_url, cover_url, cloudinary_public_id,
          category, is_featured, sort_order, is_published
        )
        VALUES (
          ${slug}, ${titleAr}, ${titleEn}, ${descriptionAr}, ${descriptionEn},
          ${techStack}, ${liveUrl}, ${githubUrl}, ${coverUrl}, ${publicId},
          ${category}, ${isFeatured}, ${nextOrder}, ${isPublished}
        )
        RETURNING *
      `;

      return res.status(201).json({ item: inserted[0] });
    } catch (err) {
      console.error('POST projects error:', err);
      return res.status(500).json({ error: 'Failed to create project' });
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = parseBody(req);
      const id = String(body.id ?? '').trim();
      if (!id) return res.status(400).json({ error: 'Missing id' });

      const existing = await sql`SELECT * FROM software_projects WHERE id = ${id} LIMIT 1`;
      if (!existing[0]) {
        return res.status(404).json({ error: 'Project not found' });
      }
      const cur = existing[0];

      const titleAr =
        typeof body.title_ar === 'string' && body.title_ar.trim()
          ? body.title_ar.trim()
          : String(cur.title_ar);
      const titleEn =
        typeof body.title_en === 'string' && body.title_en.trim()
          ? body.title_en.trim()
          : String(cur.title_en);
      const descriptionAr =
        typeof body.description_ar === 'string' && body.description_ar.trim()
          ? body.description_ar.trim()
          : String(cur.description_ar);
      const descriptionEn =
        typeof body.description_en === 'string' && body.description_en.trim()
          ? body.description_en.trim()
          : String(cur.description_en);
      const techStack = Array.isArray(body.tech_stack)
        ? body.tech_stack.map((t) => String(t).trim()).filter(Boolean)
        : (cur.tech_stack as string[]);
      const liveUrl =
        typeof body.live_url === 'string'
          ? body.live_url.trim() || null
          : (cur.live_url as string | null);
      const githubUrl =
        typeof body.github_url === 'string'
          ? body.github_url.trim() || null
          : (cur.github_url as string | null);
      const coverUrl =
        typeof body.cover_url === 'string'
          ? body.cover_url.trim() || null
          : (cur.cover_url as string | null);
      const publicId =
        typeof body.cloudinary_public_id === 'string'
          ? body.cloudinary_public_id.trim() || null
          : (cur.cloudinary_public_id as string | null);
      const category =
        typeof body.category === 'string'
          ? body.category.trim().slice(0, 64)
          : String(cur.category ?? '');
      const isFeatured =
        typeof body.is_featured === 'boolean'
          ? body.is_featured
          : Boolean(cur.is_featured);
      const isPublished =
        typeof body.is_published === 'boolean'
          ? body.is_published
          : Boolean(cur.is_published);

      const updated = await sql`
        UPDATE software_projects
        SET
          title_ar = ${titleAr},
          title_en = ${titleEn},
          description_ar = ${descriptionAr},
          description_en = ${descriptionEn},
          tech_stack = ${techStack},
          live_url = ${liveUrl},
          github_url = ${githubUrl},
          cover_url = ${coverUrl},
          cloudinary_public_id = ${publicId},
          category = ${category},
          is_featured = ${isFeatured},
          is_published = ${isPublished}
        WHERE id = ${id}
        RETURNING *
      `;

      return res.status(200).json({ item: updated[0] });
    } catch (err) {
      console.error('PUT projects error:', err);
      return res.status(500).json({ error: 'Failed to update project' });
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
          UPDATE software_projects
          SET is_published = ${isPublished}
          WHERE id = ${id}
          RETURNING *
        `;
        return res.status(200).json({ item: updated[0] ?? null });
      }

      if (action === 'toggle_featured') {
        const id = String(body.id ?? '').trim();
        const isFeatured = Boolean(body.is_featured);
        if (!id) return res.status(400).json({ error: 'Missing id' });

        const updated = await sql`
          UPDATE software_projects
          SET is_featured = ${isFeatured}
          WHERE id = ${id}
          RETURNING *
        `;
        return res.status(200).json({ item: updated[0] ?? null });
      }

      if (action === 'reorder' && Array.isArray(body.items)) {
        for (const entry of body.items as Array<{ id?: string; sort_order?: number }>) {
          if (!entry?.id || typeof entry.sort_order !== 'number') continue;
          await sql`
            UPDATE software_projects
            SET sort_order = ${Math.round(entry.sort_order)}
            WHERE id = ${entry.id}
          `;
        }
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Invalid PATCH action' });
    } catch (err) {
      console.error('PATCH projects error:', err);
      return res.status(500).json({ error: 'Failed to update projects' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id =
        typeof req.query.id === 'string' ? req.query.id.trim() : '';
      if (!id) return res.status(400).json({ error: 'Missing id' });

      const deleted = await sql`
        DELETE FROM software_projects
        WHERE id = ${id}
        RETURNING cloudinary_public_id
      `;
      const publicId = deleted[0]?.cloudinary_public_id as string | null | undefined;
      if (publicId) {
        await destroyCloudinaryImage(publicId);
      }

      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error('DELETE projects error:', err);
      return res.status(500).json({ error: 'Failed to delete project' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
