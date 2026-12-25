import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureDynamicCategorySchema, getDb } from '../_lib/db.js';

function parseBody(req: VercelRequest): Record<string, unknown> {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}') as Record<string, unknown>;
  }
  return (req.body ?? {}) as Record<string, unknown>;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = getDb();
  await ensureDynamicCategorySchema(sql);

  if (req.method === 'POST') {
    try {
      const body = parseBody(req);

      // Honeypot check: silently succeed without inserting
      const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
      if (honeypot) {
        return res.status(200).json({ ok: true });
      }

      const clientName = String(body.client_name ?? '').trim();
      const quote = String(body.quote ?? '').trim();
      const clientRole =
        typeof body.client_role === 'string'
          ? body.client_role.trim().slice(0, 80)
          : '';
      const company =
        typeof body.company === 'string'
          ? body.company.trim().slice(0, 80)
          : '';

      if (clientName.length < 2 || clientName.length > 80) {
        return res.status(400).json({
          error: 'يرجى إدخال الاسم (من 2 إلى 80 حرفاً)',
        });
      }

      if (quote.length < 10 || quote.length > 600) {
        return res.status(400).json({
          error: 'يرجى كتابة رأيك (من 10 إلى 600 حرف)',
        });
      }

      const rawRating = Number(body.rating);
      const rating = Number.isFinite(rawRating)
        ? Math.max(1, Math.min(5, Math.round(rawRating)))
        : 5;

      await sql`
        INSERT INTO testimonials (
          client_name_ar, client_name_en,
          client_role_ar, client_role_en,
          company_ar, company_en,
          quote_ar, quote_en,
          rating, sort_order, is_published
        )
        VALUES (
          ${clientName}, ${clientName},
          ${clientRole || null}, ${clientRole || null},
          ${company || null}, ${company || null},
          ${quote}, ${quote},
          ${rating}, 0, false
        )
      `;

      return res.status(201).json({ ok: true, message: 'pending_approval' });
    } catch (err) {
      console.error('Public testimonial submit error:', err);
      return res.status(500).json({ error: 'Failed to submit review' });
    }
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader(
    'Cache-Control',
    's-maxage=5, stale-while-revalidate=30',
  );

  try {
    const [
      settingsRows,
      designWorks,
      projects,
      testimonials,
      pricingItems,
      designCountRows,
      projectCountRows,
      testimonialCountRows,
    ] = await Promise.all([
      sql`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`,
      sql`
        SELECT id, category, title_ar, title_en, image_url, sort_order, created_at
        FROM design_works
        WHERE is_published = true
        ORDER BY sort_order ASC, created_at DESC
      `,
      sql`
        SELECT id, slug, title_ar, title_en, description_ar, description_en,
               tech_stack, live_url, github_url, cover_url, category, is_featured,
               sort_order, created_at
        FROM software_projects
        WHERE is_published = true
        ORDER BY is_featured DESC, sort_order ASC, created_at DESC
      `,
      sql`
        SELECT id, client_name_ar, client_name_en, client_role_ar, client_role_en,
               company_ar, company_en, quote_ar, quote_en, rating, avatar_url,
               sort_order, created_at
        FROM testimonials
        WHERE is_published = true
        ORDER BY sort_order ASC, created_at DESC
      `,
      sql`
        SELECT id, group_key, item_key, label_ar, label_en,
               price_min, price_max, days_min, days_max, sort_order, is_active
        FROM pricing_items
        WHERE is_active = true
        ORDER BY sort_order ASC, label_ar ASC
      `,
      sql`SELECT COUNT(*)::int AS total FROM design_works`,
      sql`SELECT COUNT(*)::int AS total FROM software_projects`,
      sql`SELECT COUNT(*)::int AS total FROM testimonials`,
    ]);

    return res.status(200).json({
      settings: settingsRows[0] ?? null,
      designCategories: settingsRows[0]?.design_categories ?? null,
      projectCategories: settingsRows[0]?.project_categories ?? null,
      designWorks,
      projects,
      testimonials,
      pricingItems,
      hasDbDesignWorks: Number(designCountRows[0]?.total ?? 0) > 0,
      hasDbProjects: Number(projectCountRows[0]?.total ?? 0) > 0,
      hasDbTestimonials: Number(testimonialCountRows[0]?.total ?? 0) > 0,
    });
  } catch (err) {
    console.error('Public portfolio fetch error:', err);
    return res.status(500).json({ error: 'Failed to load portfolio data' });
  }
}
