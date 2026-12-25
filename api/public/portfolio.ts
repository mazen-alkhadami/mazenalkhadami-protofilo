import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getDb } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  res.setHeader(
    'Cache-Control',
    's-maxage=30, stale-while-revalidate=120',
  );

  try {
    const sql = getDb();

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
                 tech_stack, live_url, github_url, cover_url, is_featured,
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
