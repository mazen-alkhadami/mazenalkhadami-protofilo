import './_lib/env.js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from './_lib/auth.js';
import { getDb } from './_lib/db.js';

const VALID_SOURCES = new Set(['estimator', 'contact']);
const VALID_STATUSES = new Set(['new', 'contacted', 'in_progress', 'closed']);

function parseBody(req: VercelRequest): Record<string, unknown> {
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}') as Record<string, unknown>;
  }
  return (req.body ?? {}) as Record<string, unknown>;
}

function toNullableInt(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? Math.round(num) : null;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const sql = getDb();

  // Public POST: capture lead from Price Estimator or Contact Form
  if (req.method === 'POST') {
    try {
      const body = parseBody(req);
      const sourceRaw = String(body.source ?? '').trim();
      const source = VALID_SOURCES.has(sourceRaw) ? sourceRaw : 'contact';
      const clientName = String(body.client_name ?? '').trim().slice(0, 140);
      const contactInfo = String(body.contact_info ?? '').trim().slice(0, 200);

      if (!clientName || !contactInfo) {
        return res
          .status(400)
          .json({ error: 'client_name and contact_info are required' });
      }

      const projectType =
        typeof body.project_type === 'string' && body.project_type.trim()
          ? body.project_type.trim().slice(0, 180)
          : null;
      const estimatedMin = toNullableInt(body.estimated_min);
      const estimatedMax = toNullableInt(body.estimated_max);
      const timeline =
        typeof body.timeline === 'string' && body.timeline.trim()
          ? body.timeline.trim().slice(0, 120)
          : null;
      const message =
        typeof body.message === 'string' && body.message.trim()
          ? body.message.trim().slice(0, 4000)
          : null;
      const briefJson =
        body.brief_json && typeof body.brief_json === 'object'
          ? JSON.stringify(body.brief_json)
          : null;

      const rows = await sql`
        INSERT INTO leads (
          source, client_name, contact_info, project_type,
          estimated_min, estimated_max, timeline, brief_json, message, status
        )
        VALUES (
          ${source}, ${clientName}, ${contactInfo}, ${projectType},
          ${estimatedMin}, ${estimatedMax}, ${timeline},
          ${briefJson}::jsonb, ${message}, 'new'
        )
        RETURNING id
      `;

      return res.status(201).json({ ok: true, id: rows[0]?.id });
    } catch (err) {
      console.error('POST leads error:', err);
      return res.status(500).json({ error: 'Failed to submit lead' });
    }
  }

  // All other methods require Admin auth
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === 'GET') {
    try {
      const items = await sql`
        SELECT * FROM leads
        ORDER BY created_at DESC
      `;
      return res.status(200).json({ items });
    } catch (err) {
      console.error('GET leads error:', err);
      return res.status(500).json({ error: 'Failed to load leads' });
    }
  }

  if (req.method === 'PATCH') {
    try {
      const body = parseBody(req);
      const id = String(body.id ?? '').trim();
      if (!id) {
        return res.status(400).json({ error: 'id is required' });
      }

      const hasStatus = typeof body.status === 'string';
      const hasNotes = body.notes !== undefined;

      if (!hasStatus && !hasNotes) {
        return res.status(400).json({ error: 'status or notes is required' });
      }

      let nextStatus: string | null = null;
      if (hasStatus) {
        const s = String(body.status).trim();
        if (!VALID_STATUSES.has(s)) {
          return res.status(400).json({ error: 'Invalid status' });
        }
        nextStatus = s;
      }

      const nextNotes =
        hasNotes && typeof body.notes === 'string'
          ? body.notes.slice(0, 4000)
          : hasNotes && body.notes === null
            ? null
            : undefined;

      const rows = await sql`
        UPDATE leads
        SET
          status = COALESCE(${nextStatus}, status),
          notes = CASE WHEN ${hasNotes} THEN ${nextNotes ?? null} ELSE notes END
        WHERE id = ${id}
        RETURNING *
      `;

      if (rows.length === 0) {
        return res.status(404).json({ error: 'Lead not found' });
      }
      return res.status(200).json({ item: rows[0] });
    } catch (err) {
      console.error('PATCH leads error:', err);
      return res.status(500).json({ error: 'Failed to update lead' });
    }
  }

  if (req.method === 'DELETE') {
    try {
      const id = String(req.query.id ?? '').trim();
      if (!id) {
        return res.status(400).json({ error: 'id query parameter is required' });
      }

      const deleted = await sql`
        DELETE FROM leads
        WHERE id = ${id}
        RETURNING id
      `;

      if (deleted.length === 0) {
        return res.status(404).json({ error: 'Lead not found' });
      }
      return res.status(200).json({ ok: true, id });
    } catch (err) {
      console.error('DELETE leads error:', err);
      return res.status(500).json({ error: 'Failed to delete lead' });
    }
  }

  res.setHeader('Allow', 'GET, POST, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed' });
}
