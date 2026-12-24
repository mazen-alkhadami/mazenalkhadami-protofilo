import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DESIGN_CAROUSEL_CATEGORIES,
  type DesignCarouselCategory,
  type DesignCategoryId,
  type DesignSlideItem,
} from '../data/phase3Data';
import {
  CONFIG,
  REVIEWS,
  type ProjectItem,
  type ReviewItem,
} from '../data/portfolio';
import type {
  AdminDesignWork,
  AdminPricingItem,
  AdminSiteSettings,
  AdminSoftwareProject,
  AdminTestimonial,
  DesignWorkCategory,
} from '../lib/adminApi';

interface PublicPortfolioPayload {
  settings: AdminSiteSettings | null;
  designWorks: AdminDesignWork[];
  projects: AdminSoftwareProject[];
  testimonials: AdminTestimonial[];
  pricingItems?: AdminPricingItem[];
  hasDbDesignWorks?: boolean;
  hasDbProjects?: boolean;
  hasDbTestimonials?: boolean;
}

export interface DiscountSettings {
  enabled: boolean;
  percent: number;
  hours: number;
}

interface PortfolioDataContextValue {
  isAvailable: boolean;
  availabilityLabel: { ar: string; en: string };
  contactConfig: {
    whatsapp: string;
    email: string;
    github: string;
    linkedin: string;
    instagram: string;
  };
  discountSettings: DiscountSettings;
  pricingItems: AdminPricingItem[];
  projects: ProjectItem[];
  designCategories: readonly DesignCarouselCategory[];
  reviews: ReviewItem[];
}

const DB_TO_CAROUSEL_CATEGORY: Record<DesignWorkCategory, DesignCategoryId> = {
  social: 'social-media',
  print: 'print-designs',
  gifts: 'promo-gifts',
  identity: 'visual-identities',
};

const DEFAULT_DISCOUNT_SETTINGS: DiscountSettings = {
  enabled: true,
  percent: 20,
  hours: 48,
};

const PortfolioDataContext = createContext<PortfolioDataContextValue>({
  isAvailable: true,
  availabilityLabel: {
    ar: 'متاح لمشاريع جديدة',
    en: 'Available for new projects',
  },
  contactConfig: {
    whatsapp: CONFIG.whatsapp,
    email: CONFIG.email,
    github: CONFIG.github,
    linkedin: CONFIG.linkedin,
    instagram: CONFIG.instagram,
  },
  discountSettings: DEFAULT_DISCOUNT_SETTINGS,
  pricingItems: [],
  projects: CONFIG.projects,
  designCategories: DESIGN_CAROUSEL_CATEGORIES,
  reviews: REVIEWS,
});

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [live, setLive] = useState<PublicPortfolioPayload | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/public/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicPortfolioPayload | null) => {
        if (active && data) {
          setLive(data);
        }
      })
      .catch(() => {
        // Graceful fallback to static data
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<PortfolioDataContextValue>(() => {
    const s = live?.settings;

    const isAvailable = s ? Boolean(s.is_available) : true;
    const availabilityLabel = {
      ar: s?.availability_label_ar?.trim() || 'متاح لمشاريع جديدة',
      en: s?.availability_label_en?.trim() || 'Available for new projects',
    };

    const contactConfig = {
      whatsapp: s?.whatsapp_number?.trim() || CONFIG.whatsapp,
      email: s?.email?.trim() || CONFIG.email,
      github: s?.github_url?.trim() || CONFIG.github,
      linkedin: s?.linkedin_url?.trim() || CONFIG.linkedin,
      instagram: s?.instagram_url?.trim() || CONFIG.instagram,
    };

    const discountSettings: DiscountSettings = {
      enabled: s ? Boolean(s.discount_enabled) : true,
      percent:
        s && Number.isFinite(Number(s.discount_percent))
          ? Math.max(0, Math.min(90, Number(s.discount_percent)))
          : 20,
      hours:
        s && Number.isFinite(Number(s.discount_hours))
          ? Math.max(1, Number(s.discount_hours))
          : 48,
    };

    // Software projects: use Neon as single source of truth whenever DB table has >= 1 row
    const liveProjects = live?.projects ?? [];
    const hasDbProjects =
      live?.hasDbProjects ?? liveProjects.length > 0;
    const mappedLiveProjects: ProjectItem[] = liveProjects.map((p, idx) => ({
      name: p.title_en || p.title_ar,
      ar: p.description_ar,
      en: p.description_en,
      tags: p.tech_stack,
      demo: p.live_url ?? undefined,
      code: p.github_url ?? undefined,
      img: p.cover_url ?? undefined,
      status: {
        ar: p.live_url ? 'منشور — متاح للزيارة' : 'مشروع مكتمل',
        en: p.live_url ? 'Live — available to visit' : 'Completed project',
      },
      c1: idx % 2 === 0 ? '#1D3444' : '#42D6B0',
      c2: idx % 2 === 0 ? '#42D6B0' : '#1D3444',
    }));

    const projects: ProjectItem[] = hasDbProjects
      ? mappedLiveProjects
      : CONFIG.projects;

    // Design works: use Neon as single source of truth whenever DB table has >= 1 row
    const liveDesigns = live?.designWorks ?? [];
    const hasDbDesignWorks =
      live?.hasDbDesignWorks ?? liveDesigns.length > 0;
    const groupedDesigns = new Map<DesignCategoryId, DesignSlideItem[]>();
    for (const item of liveDesigns) {
      const catId = DB_TO_CAROUSEL_CATEGORY[item.category];
      if (!catId) continue;
      const list = groupedDesigns.get(catId) ?? [];
      list.push({
        id: item.id,
        title: { ar: item.title_ar, en: item.title_en },
        caption: { ar: item.title_ar, en: item.title_en },
        accentColors: ['#101820', '#42D6B0'],
        image: item.image_url,
      });
      groupedDesigns.set(catId, list);
    }

    const designCategories: readonly DesignCarouselCategory[] = hasDbDesignWorks
      ? DESIGN_CAROUSEL_CATEGORIES.map((cat) => ({
          ...cat,
          slides: groupedDesigns.get(cat.id) ?? [],
        }))
      : DESIGN_CAROUSEL_CATEGORIES;

    // Testimonials: use Neon as single source of truth whenever DB table has >= 1 row
    const liveTestimonials = live?.testimonials ?? [];
    const hasDbTestimonials =
      live?.hasDbTestimonials ?? liveTestimonials.length > 0;
    const mappedLiveReviews: ReviewItem[] = liveTestimonials.map((item) => ({
      n: { ar: item.client_name_ar, en: item.client_name_en },
      r: {
        ar:
          [item.client_role_ar, item.company_ar]
            .filter(Boolean)
            .join(' · ') || 'عميل',
        en:
          [item.client_role_en, item.company_en]
            .filter(Boolean)
            .join(' · ') || 'Client',
      },
      ar: item.quote_ar,
      en: item.quote_en,
      avatarUrl: item.avatar_url ?? undefined,
      rating: item.rating ?? 5,
    }));

    const reviews: ReviewItem[] = hasDbTestimonials
      ? mappedLiveReviews
      : REVIEWS;

    return {
      isAvailable,
      availabilityLabel,
      contactConfig,
      discountSettings,
      pricingItems: live?.pricingItems ?? [],
      projects,
      designCategories,
      reviews,
    };
  }, [live]);

  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData(): PortfolioDataContextValue {
  return useContext(PortfolioDataContext);
}
