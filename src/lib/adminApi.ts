export interface CategoryDef {
  id: string;
  label_ar: string;
  label_en: string;
  heading_ar?: string;
  heading_en?: string;
  description_ar?: string;
  description_en?: string;
}

export type DesignCategory = CategoryDef;

export interface AdminSiteSettings {
  id: number;
  is_available: boolean;
  availability_label_ar: string;
  availability_label_en: string;
  whatsapp_number: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  instagram_url: string;
  discount_enabled: boolean;
  discount_percent: number;
  discount_hours: number;
  design_categories?: CategoryDef[] | null;
  project_categories?: CategoryDef[] | null;
  updated_at?: string;
}

export type DesignWorkCategory = string;

export interface AdminDesignWork {
  id: string;
  category: DesignWorkCategory;
  title_ar: string;
  title_en: string;
  image_url: string;
  cloudinary_public_id: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export interface AdminSoftwareProject {
  id: string;
  slug: string;
  title_ar: string;
  title_en: string;
  description_ar: string;
  description_en: string;
  tech_stack: string[];
  live_url: string | null;
  github_url: string | null;
  cover_url: string | null;
  cloudinary_public_id: string | null;
  category?: string | null;
  is_featured: boolean;
  sort_order: number;
  is_published: boolean;
  views_count?: number;
  created_at: string;
}

export interface AdminTestimonial {
  id: string;
  client_name_ar: string;
  client_name_en: string;
  client_role_ar: string | null;
  client_role_en: string | null;
  company_ar: string | null;
  company_en: string | null;
  quote_ar: string;
  quote_en: string;
  rating: number;
  avatar_url: string | null;
  sort_order: number;
  is_published: boolean;
  created_at: string;
}

export type LeadStatus = 'new' | 'contacted' | 'in_progress' | 'closed';

export interface AdminLeadSummary {
  id: string;
  source: 'estimator' | 'contact';
  client_name: string;
  contact_info: string;
  project_type: string | null;
  estimated_min: number | null;
  estimated_max: number | null;
  status: LeadStatus;
  created_at: string;
}

export interface AdminLead extends AdminLeadSummary {
  timeline: string | null;
  brief_json: Record<string, unknown> | null;
  message: string | null;
  notes: string | null;
}

export interface AdminPricingItem {
  id: string;
  group_key: string;
  item_key: string;
  label_ar: string;
  label_en: string;
  price_min: number;
  price_max: number;
  days_min: number;
  days_max: number;
  sort_order: number;
  is_active: boolean;
}

export interface AdminOverviewData {
  counts: {
    design_works: number;
    software_projects: number;
    testimonials: number;
    pending_testimonials?: number;
    new_leads: number;
  };
  settings: AdminSiteSettings | null;
  recent_leads: AdminLeadSummary[];
}

export interface UploadSignatureResponse {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
}

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }

  return data;
}

export const adminApi = {
  getMe: () =>
    apiRequest<{ authenticated: boolean; email?: string }>('/api/auth/me'),

  login: (email: string, password: string) =>
    apiRequest<{ authenticated: boolean; email: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiRequest<{ authenticated: boolean }>('/api/auth/logout', {
      method: 'POST',
    }),

  getOverview: () => apiRequest<AdminOverviewData>('/api/admin/overview'),

  getSettings: () =>
    apiRequest<{ settings: AdminSiteSettings | null }>('/api/admin/settings'),

  updateSettings: (payload: Partial<AdminSiteSettings>) =>
    apiRequest<{ settings: AdminSiteSettings }>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getUploadSignature: (folder = 'mazen-portfolio') =>
    apiRequest<UploadSignatureResponse>('/api/admin/upload-signature', {
      method: 'POST',
      body: JSON.stringify({ folder }),
    }),

  // Design Works
  getDesignWorks: () =>
    apiRequest<{ items: AdminDesignWork[] }>('/api/admin/design-works'),

  createDesignWork: (payload: Partial<AdminDesignWork>) =>
    apiRequest<{ item: AdminDesignWork }>('/api/admin/design-works', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateDesignWork: (payload: Partial<AdminDesignWork> & { id: string }) =>
    apiRequest<{ item: AdminDesignWork }>('/api/admin/design-works', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleDesignPublish: (id: string, is_published: boolean) =>
    apiRequest<{ item: AdminDesignWork }>('/api/admin/design-works', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'toggle_publish', id, is_published }),
    }),

  reorderDesignWorks: (items: Array<{ id: string; sort_order: number }>) =>
    apiRequest<{ ok: boolean }>('/api/admin/design-works', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'reorder', items }),
    }),

  deleteDesignWork: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/design-works?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    ),

  bulkSeedDesignWorks: (items: Array<Partial<AdminDesignWork>>) =>
    apiRequest<{
      importedCount: number;
      skippedCount: number;
      items: AdminDesignWork[];
    }>('/api/admin/design-works', {
      method: 'POST',
      body: JSON.stringify({ action: 'bulk_seed', items }),
    }),

  // Software Projects
  getProjects: () =>
    apiRequest<{ items: AdminSoftwareProject[] }>('/api/admin/projects'),

  createProject: (payload: Partial<AdminSoftwareProject>) =>
    apiRequest<{ item: AdminSoftwareProject }>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateProject: (payload: Partial<AdminSoftwareProject> & { id: string }) =>
    apiRequest<{ item: AdminSoftwareProject }>('/api/admin/projects', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleProjectPublish: (id: string, is_published: boolean) =>
    apiRequest<{ item: AdminSoftwareProject }>('/api/admin/projects', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'toggle_publish', id, is_published }),
    }),

  toggleProjectFeatured: (id: string, is_featured: boolean) =>
    apiRequest<{ item: AdminSoftwareProject }>('/api/admin/projects', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'toggle_featured', id, is_featured }),
    }),

  reorderProjects: (items: Array<{ id: string; sort_order: number }>) =>
    apiRequest<{ ok: boolean }>('/api/admin/projects', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'reorder', items }),
    }),

  deleteProject: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/projects?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    ),

  bulkSeedProjects: (items: Array<Partial<AdminSoftwareProject>>) =>
    apiRequest<{
      importedCount: number;
      skippedCount: number;
      items: AdminSoftwareProject[];
    }>('/api/admin/projects', {
      method: 'POST',
      body: JSON.stringify({ action: 'bulk_seed', items }),
    }),

  // Testimonials
  getTestimonials: () =>
    apiRequest<{ items: AdminTestimonial[] }>('/api/admin/testimonials'),

  createTestimonial: (payload: Partial<AdminTestimonial>) =>
    apiRequest<{ item: AdminTestimonial }>('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTestimonial: (payload: Partial<AdminTestimonial> & { id: string }) =>
    apiRequest<{ item: AdminTestimonial }>('/api/admin/testimonials', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleTestimonialPublish: (id: string, is_published: boolean) =>
    apiRequest<{ item: AdminTestimonial }>('/api/admin/testimonials', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'toggle_publish', id, is_published }),
    }),

  reorderTestimonials: (items: Array<{ id: string; sort_order: number }>) =>
    apiRequest<{ ok: boolean }>('/api/admin/testimonials', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'reorder', items }),
    }),

  deleteTestimonial: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/testimonials?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    ),

  bulkSeedTestimonials: (items: Array<Partial<AdminTestimonial>>) =>
    apiRequest<{
      importedCount: number;
      skippedCount: number;
      items: AdminTestimonial[];
    }>('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify({ action: 'bulk_seed', items }),
    }),

  // Leads CRM
  getLeads: () => apiRequest<{ items: AdminLead[] }>('/api/leads'),

  updateLead: (payload: {
    id: string;
    status?: LeadStatus;
    notes?: string | null;
  }) =>
    apiRequest<{ item: AdminLead }>('/api/leads', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  deleteLead: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/leads?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Pricing Items
  getPricingItems: () =>
    apiRequest<{ items: AdminPricingItem[] }>('/api/admin/pricing'),

  createPricingItem: (payload: Partial<AdminPricingItem>) =>
    apiRequest<{ item: AdminPricingItem }>('/api/admin/pricing', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  seedPricingItems: (items: Array<Omit<AdminPricingItem, 'id'>>) =>
    apiRequest<{ items: AdminPricingItem[] }>('/api/admin/pricing', {
      method: 'POST',
      body: JSON.stringify({ action: 'seed', items }),
    }),

  updatePricingItem: (payload: Partial<AdminPricingItem> & { id: string }) =>
    apiRequest<{ item: AdminPricingItem }>('/api/admin/pricing', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  togglePricingActive: (id: string, is_active: boolean) =>
    apiRequest<{ item: AdminPricingItem }>('/api/admin/pricing', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'toggle_active', id, is_active }),
    }),

  reorderPricingItems: (items: Array<{ id: string; sort_order: number }>) =>
    apiRequest<{ ok: boolean }>('/api/admin/pricing', {
      method: 'PATCH',
      body: JSON.stringify({ action: 'reorder', items }),
    }),

  deletePricingItem: (id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/pricing?id=${encodeURIComponent(id)}`,
      { method: 'DELETE' },
    ),
};
