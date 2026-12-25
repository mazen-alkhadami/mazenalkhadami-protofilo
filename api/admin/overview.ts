import '../_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../_lib/auth.js';
import { getDb } from '../_lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const sql = getDb();

    const [
      designRes,
      projectsRes,
      testimonialsRes,
      pendingTestimonialsRes,
      newLeadsRes,
      settingsRes,
      recentLeads,
    ] = await Promise.all([
      sql`SELECT COUNT(*)::int AS count FROM design_works`,
      sql`SELECT COUNT(*)::int AS count FROM software_projects`,
      sql`SELECT COUNT(*)::int AS count FROM testimonials`,
      sql`SELECT COUNT(*)::int AS count FROM testimonials WHERE is_published = false`,
      sql`SELECT COUNT(*)::int AS count FROM leads WHERE status = 'new'`,
      sql`SELECT * FROM site_settings WHERE id = 1 LIMIT 1`,
      sql`
        SELECT id, source, client_name, contact_info, project_type,
               estimated_min, estimated_max, status, created_at
        FROM leads
        ORDER BY created_at DESC
        LIMIT 5
      `,
    ]);

    return res.status(200).json({
      counts: {
        design_works: designRes[0]?.count ?? 0,
        software_projects: projectsRes[0]?.count ?? 0,
        testimonials: testimonialsRes[0]?.count ?? 0,
        pending_testimonials: pendingTestimonialsRes[0]?.count ?? 0,
        new_leads: newLeadsRes[0]?.count ?? 0,
      },
      settings: settingsRes[0] ?? null,
      recent_leads: recentLeads,
    });
  } catch (err) {
    console.error('Overview error:', err);
    return res.status(500).json({ error: 'Failed to load overview data' });
  }
}
