import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { getDb } from '../_lib/db.js';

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

  if (req.method === 'GET') {
    try {
      const items = await sql`
        SELECT * FROM testimonials
        ORDER BY sort_order ASC, created_at DESC
      `;
      return res.status(200).json({ items });
    } catch (err) {
      console.error('GET testimonials error:', err);
      return res.status(500).json({ error: 'Failed to load testimonials' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseBody(req);

      if (body.action === 'bulk_seed' && Array.isArray(body.items)) {
        const existingRows = await sql`SELECT quote_ar FROM testimonials`;
        const existingQuotes = new Set(
          existingRows.map((r) => String(r.quote_ar ?? '').trim().toLowerCase()),
        );
        const maxRes = await sql`
          SELECT COALESCE(MAX(sort_order), -1)::int AS max_order
          FROM testimonials
        `;
        let nextOrder = Number(maxRes[0]?.max_order ?? -1) + 1;
        let importedCount = 0;
        let skippedCount = 0;

        for (const raw of body.items as Array<Record<string, unknown>>) {
          const clientNameAr = String(raw.client_name_ar ?? '').trim();
          const clientNameEn = String(raw.client_name_en ?? '').trim();
          const quoteAr = String(raw.quote_ar ?? '').trim();
          const quoteEn = String(raw.quote_en ?? '').trim();
          if (!clientNameAr || !clientNameEn || !quoteAr || !quoteEn) {
            skippedCount += 1;
            continue;
          }
          const qKey = quoteAr.toLowerCase();
          if (existingQuotes.has(qKey)) {
            skippedCount += 1;
            continue;
          }
          existingQuotes.add(qKey);

          const clientRoleAr =
            typeof raw.client_role_ar === 'string' && raw.client_role_ar.trim()
              ? raw.client_role_ar.trim()
              : null;
          const clientRoleEn =
            typeof raw.client_role_en === 'string' && raw.client_role_en.trim()
              ? raw.client_role_en.trim()
              : null;
          const companyAr =
            typeof raw.company_ar === 'string' && raw.company_ar.trim()
              ? raw.company_ar.trim()
              : null;
          const companyEn =
            typeof raw.company_en === 'string' && raw.company_en.trim()
              ? raw.company_en.trim()
              : null;
          const rating =
            typeof raw.rating === 'number' && Number.isFinite(raw.rating)
              ? Math.max(1, Math.min(5, Math.round(raw.rating)))
              : 5;
          const avatarUrl =
            typeof raw.avatar_url === 'string' && raw.avatar_url.trim()
              ? raw.avatar_url.trim()
              : null;

          await sql`
            INSERT INTO testimonials (
              client_name_ar, client_name_en, client_role_ar, client_role_en,
              company_ar, company_en, quote_ar, quote_en, rating, avatar_url,
              sort_order, is_published
            )
            VALUES (
              ${clientNameAr}, ${clientNameEn}, ${clientRoleAr}, ${clientRoleEn},
              ${companyAr}, ${companyEn}, ${quoteAr}, ${quoteEn}, ${rating}, ${avatarUrl},
              ${nextOrder}, ${raw.is_published !== false}
            )
          `;
          nextOrder += 1;
          importedCount += 1;
        }

        const items = await sql`
          SELECT * FROM testimonials
          ORDER BY sort_order ASC, created_at DESC
        `;
        return res.status(201).json({ importedCount, skippedCount, items });
      }

      const clientNameAr = String(body.client_name_ar ?? '').trim();
      const clientNameEn = String(body.client_name_en ?? '').trim();
      const clientRoleAr =
        typeof body.client_role_ar === 'string' && body.client_role_ar.trim()
          ? body.client_role_ar.trim()
          : null;
      const clientRoleEn =
        typeof body.client_role_en === 'string' && body.client_role_en.trim()
          ? body.client_role_en.trim()
          : null;
      const companyAr =
        typeof body.company_ar === 'string' && body.company_ar.trim()
          ? body.company_ar.trim()
          : null;
      const companyEn =
        typeof body.company_en === 'string' && body.company_en.trim()
          ? body.company_en.trim()
          : null;
      const quoteAr = String(body.quote_ar ?? '').trim();
      const quoteEn = String(body.quote_en ?? '').trim();
      const rating =
        typeof body.rating === 'number' && Number.isFinite(body.rating)
          ? Math.max(1, Math.min(5, Math.round(body.rating)))
          : 5;
      const avatarUrl =
        typeof body.avatar_url === 'string' && body.avatar_url.trim()
          ? body.avatar_url.trim()
          : null;
      const isPublished =
        typeof body.is_published === 'boolean' ? body.is_published : true;

      if (!clientNameAr || !clientNameEn || !quoteAr || !quoteEn) {
        return res
          .status(400)
          .json({ error: 'يرجى إدخال اسم العميل ونص التقييم باللغتين' });
      }

      const maxRes = await sql`
        SELECT COALESCE(MAX(sort_order), -1)::int AS max_order
        FROM testimonials
      `;
      const nextOrder = Number(maxRes[0]?.max_order ?? -1) + 1;

      const inserted = await sql`
        INSERT INTO testimonials (
          client_name_ar, client_name_en, client_role_ar, client_role_en,
          company_ar, company_en, quote_ar, quote_en, rating, avatar_url,
          sort_order, is_published
        )
        VALUES (
          ${clientNameAr}, ${clientNameEn}, ${clientRoleAr}, ${clientRoleEn},
          ${companyAr}, ${companyEn}, ${quoteAr}, ${quoteEn}, ${rating}, ${avatarUrl},
          ${nextOrder}, ${isPublished}
        )
        RETURNING *
      `;

      return res.status(201).json({ item: inserted[0] });
    } catch (err) {
      console.error('POST testimonials error:', err);
      return res.status(500).json({ error: 'Failed to create testimonial' });
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = parseBody(req);
      const id = String(body.id ?? '').trim();
      if (!id) return res.status(400).json({ error: 'Missing id' });

      const existing = await sql`SELECT * FROM testimonials WHERE id = ${id} LIMIT 1`;
      if (!existing[0]) {
        return res.status(404).json({ error: 'Testimonial not found' });
      }
      const cur = existing[0];

      const clientNameAr =
        typeof body.client_name_ar === 'string' && body.client_name_ar.trim()
          ? body.client_name_ar.trim()
          : String(cur.client_name_ar);
      const clientNameEn =
        typeof body.client_name_en === 'string' && body.client_name_en.trim()
          ? body.client_name_en.trim()
          : String(cur.client_name_en);
      const clientRoleAr =
        typeof body.client_role_ar === 'string'
          ? body.client_role_ar.trim() || null
          : (cur.client_role_ar as string | null);
      const clientRoleEn =
        typeof body.client_role_en === 'string'
          ? body.client_role_en.trim() || null
          : (cur.client_role_en as string | null);
      const companyAr =
        typeof body.company_ar === 'string'
          ? body.company_ar.trim() || null
          : (cur.company_ar as string | null);
      const companyEn =
        typeof body.company_en === 'string'
          ? body.company_en.trim() || null
          : (cur.company_en as string | null);
      const quoteAr =
        typeof body.quote_ar === 'string' && body.quote_ar.trim()
          ? body.quote_ar.trim()
          : String(cur.quote_ar);
      const quoteEn =
        typeof body.quote_en === 'string' && body.quote_en.trim()
          ? body.quote_en.trim()
          : String(cur.quote_en);
      const rating =
        typeof body.rating === 'number' && Number.isFinite(body.rating)
          ? Math.max(1, Math.min(5, Math.round(body.rating)))
          : Number(cur.rating ?? 5);
      const avatarUrl =
        typeof body.avatar_url === 'string'
          ? body.avatar_url.trim() || null
          : (cur.avatar_url as string | null);
      const isPublished =
        typeof body.is_published === 'boolean'
          ? body.is_published
          : Boolean(cur.is_published);

      const updated = await sql`
        UPDATE testimonials
        SET
          client_name_ar = ${clientNameAr},
          client_name_en = ${clientNameEn},
          client_role_ar = ${clientRoleAr},
          client_role_en = ${clientRoleEn},
          company_ar = ${companyAr},
          company_en = ${companyEn},
          quote_ar = ${quoteAr},
          quote_en = ${quoteEn},
          rating = ${rating},
          avatar_url = ${avatarUrl},
          is_published = ${isPublished}
        WHERE id = ${id}
        RETURNING *
      `;

      return res.status(200).json({ item: updated[0] });
    } catch (err) {
      console.error('PUT testimonials error:', err);
      return res.status(500).json({ error: 'Failed to update testimonial' });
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
          UPDATE testimonials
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
            UPDATE testimonials
            SET sort_order = ${Math.round(entry.sort_order)}
            WHERE id = ${entry.id}
          `;
        }
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Invalid PATCH action' });
    } catch (err) {
      console.error('PATCH testimonials error:', err);
      return res.status(500).json({ error: 'Failed to update testimonials' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id =
        typeof req.query.id === 'string' ? req.query.id.trim() : '';
      if (!id) return res.status(400).json({ error: 'Missing id' });

      await sql`DELETE FROM testimonials WHERE id = ${id}`;
      return res.status(200).json({ ok: true });
    } catch (err) {
      console.error('DELETE testimonials error:', err);
      return res.status(500).json({ error: 'Failed to delete testimonial' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
