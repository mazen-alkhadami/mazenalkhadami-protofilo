-- Mazen Alkhadami Portfolio & Studio — Neon Postgres Schema
-- Idempotent SQL ready to paste into Neon SQL Editor.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Global Site Settings (singleton row id = 1)
CREATE TABLE IF NOT EXISTS site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  is_available boolean NOT NULL DEFAULT true,
  availability_label_ar text NOT NULL DEFAULT 'متاح لمشاريع جديدة',
  availability_label_en text NOT NULL DEFAULT 'Available for new projects',
  whatsapp_number text NOT NULL DEFAULT '967779628873',
  email text NOT NULL DEFAULT 'Mazenalkhadami123@gmail.com',
  github_url text NOT NULL DEFAULT 'https://github.com/mazen-alkhadami',
  linkedin_url text NOT NULL DEFAULT 'https://www.linkedin.com/in/mazen-alkhadami-10b08828b',
  instagram_url text NOT NULL DEFAULT 'https://www.instagram.com/l.i9iil',
  discount_enabled boolean NOT NULL DEFAULT true,
  discount_percent integer NOT NULL DEFAULT 20,
  discount_hours integer NOT NULL DEFAULT 48,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO site_settings (
  id,
  is_available,
  availability_label_ar,
  availability_label_en,
  whatsapp_number,
  email,
  github_url,
  linkedin_url,
  instagram_url,
  discount_enabled,
  discount_percent,
  discount_hours
)
VALUES (
  1,
  true,
  'متاح لمشاريع جديدة',
  'Available for new projects',
  '967779628873',
  'Mazenalkhadami123@gmail.com',
  'https://github.com/mazen-alkhadami',
  'https://www.linkedin.com/in/mazen-alkhadami-10b08828b',
  'https://www.instagram.com/l.i9iil',
  true,
  20,
  48
)
ON CONFLICT (id) DO NOTHING;

-- 2. Design Works
CREATE TABLE IF NOT EXISTS design_works (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('social', 'print', 'gifts', 'identity')),
  title_ar text NOT NULL,
  title_en text NOT NULL,
  image_url text NOT NULL,
  cloudinary_public_id text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_design_works_category_order
  ON design_works (category, sort_order, created_at DESC);

-- 3. Software Projects
CREATE TABLE IF NOT EXISTS software_projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title_ar text NOT NULL,
  title_en text NOT NULL,
  description_ar text NOT NULL,
  description_en text NOT NULL,
  tech_stack text[] NOT NULL DEFAULT '{}',
  live_url text,
  github_url text,
  cover_url text,
  cloudinary_public_id text,
  is_featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  views_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_software_projects_order
  ON software_projects (is_featured DESC, sort_order, created_at DESC);

-- 4. Client Testimonials
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name_ar text NOT NULL,
  client_name_en text NOT NULL,
  client_role_ar text,
  client_role_en text,
  company_ar text,
  company_en text,
  quote_ar text NOT NULL,
  quote_en text NOT NULL,
  rating integer NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  avatar_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Client Leads (Estimator & Contact Form)
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source text NOT NULL CHECK (source IN ('estimator', 'contact')),
  client_name text NOT NULL,
  contact_info text NOT NULL,
  project_type text,
  estimated_min integer,
  estimated_max integer,
  timeline text,
  brief_json jsonb,
  message text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_progress', 'closed')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_status_created
  ON leads (status, created_at DESC);

-- 6. Estimator Pricing & Offer Items
CREATE TABLE IF NOT EXISTS pricing_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_key text NOT NULL,
  item_key text NOT NULL,
  label_ar text NOT NULL,
  label_en text NOT NULL,
  price_min integer NOT NULL DEFAULT 0,
  price_max integer NOT NULL DEFAULT 0,
  days_min integer NOT NULL DEFAULT 1,
  days_max integer NOT NULL DEFAULT 3,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  UNIQUE (group_key, item_key)
);
