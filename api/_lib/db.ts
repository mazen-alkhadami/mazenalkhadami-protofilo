import './env.js';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not configured');
  }
  return neon(url);
}

let schemaPromise: Promise<void> | null = null;

/**
 * Safely ensures dynamic category columns exist without requiring manual SQL migrations.
 */
export async function ensureDynamicCategorySchema(
  sql: NeonQueryFunction<false, false>,
): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS design_categories jsonb`;
      await sql`ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS project_categories jsonb`;
      await sql`ALTER TABLE software_projects ADD COLUMN IF NOT EXISTS category text DEFAULT ''`;
      await sql`ALTER TABLE design_works DROP CONSTRAINT IF EXISTS design_works_category_check`;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  await schemaPromise;
}
