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

function toInt(value: unknown, fallback = 0): number {
  const num = Number(value);
  return Number.isFinite(num) ? Math.max(0, Math.round(num)) : fallback;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const sql = getDb();

  if (req.method === 'GET') {
    try {
      const items = await sql`
        SELECT * FROM pricing_items
        ORDER BY group_key ASC, sort_order ASC, label_ar ASC
      `;
      return res.status(200).json({ items });
    } catch (err) {
      console.error('GET pricing error:', err);
      return res.status(500).json({ error: 'Failed to load pricing items' });
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseBody(req);

      // Batch seed default pricing items
      if (body.action === 'seed' && Array.isArray(body.items)) {
        const seedItems = body.items as Array<Record<string, unknown>>;
        for (let idx = 0; idx < seedItems.length; idx += 1) {
          const item = seedItems[idx];
          const groupKey = String(item.group_key ?? '').trim();
          const itemKey = String(item.item_key ?? '').trim();
          const labelAr = String(item.label_ar ?? '').trim();
          const labelEn = String(item.label_en ?? '').trim();
          if (!groupKey || !itemKey || !labelAr || !labelEn) continue;

          await sql`
            INSERT INTO pricing_items (
              group_key, item_key, label_ar, label_en,
              price_min, price_max, days_min, days_max, sort_order, is_active
            )
            VALUES (
              ${groupKey}, ${itemKey}, ${labelAr}, ${labelEn},
              ${toInt(item.price_min)}, ${toInt(item.price_max)},
              ${toInt(item.days_min, 1)}, ${toInt(item.days_max, 3)},
              ${toInt(item.sort_order, idx)}, ${item.is_active !== false}
            )
            ON CONFLICT (group_key, item_key) DO NOTHING
          `;
        }
        const all = await sql`
          SELECT * FROM pricing_items
          ORDER BY group_key ASC, sort_order ASC, label_ar ASC
        `;
        return res.status(201).json({ items: all });
      }

      const groupKey = String(body.group_key ?? '').trim();
      const itemKey = String(body.item_key ?? '').trim();
      const labelAr = String(body.label_ar ?? '').trim();
      const labelEn = String(body.label_en ?? '').trim();

      if (!groupKey || !itemKey || !labelAr || !labelEn) {
        return res.status(400).json({
          error: 'group_key, item_key, label_ar, and label_en are required',
        });
      }

      const priceMin = toInt(body.price_min);
      const priceMax = Math.max(priceMin, toInt(body.price_max, priceMin));
      const daysMin = toInt(body.days_min, 1);
      const daysMax = Math.max(daysMin, toInt(body.days_max, daysMin));
      const isActive = body.is_active !== false;

      const maxOrderRows = await sql`
        SELECT COALESCE(MAX(sort_order), -1) AS max_order
        FROM pricing_items
        WHERE group_key = ${groupKey}
      `;
      const nextOrder = Number(maxOrderRows[0]?.max_order ?? -1) + 1;

      const rows = await sql`
        INSERT INTO pricing_items (
          group_key, item_key, label_ar, label_en,
          price_min, price_max, days_min, days_max, sort_order, is_active
        )
        VALUES (
          ${groupKey}, ${itemKey}, ${labelAr}, ${labelEn},
          ${priceMin}, ${priceMax}, ${daysMin}, ${daysMax}, ${nextOrder}, ${isActive}
        )
        RETURNING *
      `;

      return res.status(201).json({ item: rows[0] });
    } catch (err) {
      console.error('POST pricing error:', err);
      return res.status(500).json({ error: 'Failed to create pricing item' });
    }
  }

  if (req.method === 'PUT') {
    try {
      const body = parseBody(req);
      const id = String(body.id ?? '').trim();
      const groupKey = String(body.group_key ?? '').trim();
      const itemKey = String(body.item_key ?? '').trim();
      const labelAr = String(body.label_ar ?? '').trim();
      const labelEn = String(body.label_en ?? '').trim();

      if (!id || !groupKey || !itemKey || !labelAr || !labelEn) {
        return res.status(400).json({
          error: 'id, group_key, item_key, label_ar, and label_en are required',
        });
      }

      const priceMin = toInt(body.price_min);
      const priceMax = Math.max(priceMin, toInt(body.price_max, priceMin));
      const daysMin = toInt(body.days_min, 1);
      const daysMax = Math.max(daysMin, toInt(body.days_max, daysMin));
      const isActive = body.is_active !== false;

      const rows = await sql`
        UPDATE pricing_items
        SET
          group_key = ${groupKey},
          item_key = ${itemKey},
          label_ar = ${labelAr},
          label_en = ${labelEn},
          price_min = ${priceMin},
          price_max = ${priceMax},
          days_min = ${daysMin},
          days_max = ${daysMax},
          is_active = ${isActive}
        WHERE id = ${id}
        RETURNING *
      `;

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Pricing item not found' });
      }
      return res.status(200).json({ item: rows[0] });
    } catch (err) {
      console.error('PUT pricing error:', err);
      return res.status(500).json({ error: 'Failed to update pricing item' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const body = parseBody(req);
      const action = String(body.action ?? '');

      if (action === 'toggle_active') {
        const id = String(body.id ?? '').trim();
        const isActive = Boolean(body.is_active);
        const rows = await sql`
          UPDATE pricing_items
          SET is_active = ${isActive}
          WHERE id = ${id}
          RETURNING *
        `;
        if (rows.length === 0) {
          return res.status(404).json({ error: 'Pricing item not found' });
        }
        return res.status(200).json({ item: rows[0] });
      }

      if (action === 'reorder' && Array.isArray(body.items)) {
        const updates = body.items as Array<{ id: string; sort_order: number }>;
        await Promise.all(
          updates.map(
            (u) =>
              sql`
                UPDATE pricing_items
                SET sort_order = ${Number(u.sort_order)}
                WHERE id = ${u.id}
              `,
          ),
        );
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Invalid PATCH action' });
    } catch (err) {
      console.error('PATCH pricing error:', err);
      return res.status(500).json({ error: 'Failed to patch pricing item' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id = String(req.query.id ?? '').trim();
      if (!id) {
        return res.status(400).json({ error: 'id query parameter is required' });
      }

      const deleted = await sql`
        DELETE FROM pricing_items
        WHERE id = ${id}
        RETURNING id
      `;

      if (deleted.length === 0) {
        return res.status(404).json({ error: 'Pricing item not found' });
      }
      return res.status(200).json({ ok: true, id });
    } catch (err) {
      console.error('DELETE pricing error:', err);
      return res.status(500).json({ error: 'Failed to delete pricing item' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PUT, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
