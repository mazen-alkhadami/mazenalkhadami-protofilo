import type { Lang, LocalizedText } from './portfolio';

export type ProjectTrackId = 'design' | 'programming';

export type EstimatorIconName =
  | 'palette'
  | 'sparkles'
  | 'gift'
  | 'printer'
  | 'bar-chart'
  | 'layout'
  | 'globe'
  | 'shopping-bag'
  | 'layers'
  | 'sliders'
  | 'smartphone'
  | 'bot';

export type QuestionStepGroup = 'details-a' | 'details-b';

export type WizardStepId =
  | 'track'
  | 'service'
  | 'scope'
  | 'details-a'
  | 'details-b'
  | 'style'
  | 'references'
  | 'addons-budget'
  | 'contact';

export interface EstimatorScopeTier {
  id: string;
  label: LocalizedText;
  hint: LocalizedText;
  priceMultiplier: number;
  daysMultiplier: number;
}

export interface EstimatorQuestionOption {
  id: string;
  label: LocalizedText;
  badge?: LocalizedText;
  addSarMin?: number;
  addSarMax?: number;
  addDays?: number;
}

export interface EstimatorQuestion {
  id: string;
  group: QuestionStepGroup;
  multi?: boolean;
  prompt: LocalizedText;
  helperTip?: LocalizedText;
  options: readonly EstimatorQuestionOption[];
}

export interface EstimatorTrackMeta {
  id: ProjectTrackId;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export interface EstimatorServiceOption {
  id: string;
  track: ProjectTrackId;
  icon: EstimatorIconName;
  title: LocalizedText;
  subtitle: LocalizedText;
  included: readonly [LocalizedText, LocalizedText, LocalizedText];
  scopes: readonly [EstimatorScopeTier, EstimatorScopeTier, EstimatorScopeTier];
  questions: readonly EstimatorQuestion[];
  minSar: number;
  maxSar: number;
  minDays: number;
  maxDays: number;
}

export interface EstimatorAddon {
  id: string;
  track: ProjectTrackId | 'both';
  label: LocalizedText;
  hint: LocalizedText;
  addSarMin: number;
  addSarMax: number;
  addDays: number;
}

export interface EstimatorRevisionOption {
  id: 'two' | 'four' | 'open';
  label: LocalizedText;
  hint: LocalizedText;
  addSarMin: number;
  addSarMax: number;
  addDays: number;
}

export interface EstimatorUrgency {
  id: 'relaxed' | 'standard' | 'urgent';
  label: LocalizedText;
  subtitle: LocalizedText;
  priceMultiplier: number;
  daysMultiplier: number;
}

export interface EstimatorStyleAxis {
  id: 'tone' | 'era' | 'detail' | 'energy';
  startLabel: LocalizedText;
  endLabel: LocalizedText;
}

export type BudgetPostureId = 'fits' | 'flexible' | 'lower';

export interface EstimatorBudgetPosture {
  id: BudgetPostureId;
  label: LocalizedText;
  hint: LocalizedText;
}

export interface EstimatorBudgetTradeoff {
  id: string;
  label: LocalizedText;
}

/**
 * 20% limited-time promotional discount applied automatically in the bottom estimator bar.
 */
export const DISCOUNT_RATE = 0.2;
export const OFFER_DURATION_MS = 48 * 60 * 60 * 1000;
export const OFFER_STORAGE_KEY = 'mazen_offer_48h_end_v1';

const DESIGN_STEPS: readonly WizardStepId[] = [
  'track',
  'service',
  'scope',
  'details-a',
  'details-b',
  'style',
  'references',
  'addons-budget',
  'contact',
];

const PROGRAMMING_STEPS: readonly WizardStepId[] = [
  'track',
  'service',
  'scope',
  'details-a',
  'details-b',
  'references',
  'addons-budget',
  'contact',
];

export function getStepsForTrack(
  track: ProjectTrackId,
): readonly WizardStepId[] {
  return track === 'design' ? DESIGN_STEPS : PROGRAMMING_STEPS;
}

export const ESTIMATOR_TRACKS: readonly EstimatorTrackMeta[] = [
  {
    id: 'design',
    title: { ar: 'التصميم والإبداع', en: 'Design & Creative' },
    subtitle: {
      ar: 'هويات بصرية، بوستات سوشيال، مطبوعات، هدايا، إنفوجرافيك، وواجهات UI/UX.',
      en: 'Identities, social posts, print, gifts, infographics, and UI/UX.',
    },
  },
  {
    id: 'programming',
    title: { ar: 'البرمجة والتطوير', en: 'Programming & Development' },
    subtitle: {
      ar: 'مواقع، متاجر إلكترونية، منصات ويب، لوحات تحكم، تطبيقات جوال، وأتمتة ذكية.',
      en: 'Websites, online stores, custom platforms, dashboards, mobile apps, and AI tools.',
    },
  },
];

// Reusable shared clarifying questions composed cleanly across services
const Q_DESIGN_IDENTITY_B: EstimatorQuestion = {
  id: 'has-identity',
  group: 'details-b',
  prompt: {
    ar: 'هل لديك هوية بصرية أو شعار جاهز حالياً؟',
    en: 'Do you already have a brand identity or logo?',
  },
  options: [
    { id: 'yes', label: { ar: 'نعم، جاهزة عندي', en: 'Yes, already ready' } },
    {
      id: 'logo-only',
      label: {
        ar: 'شعار فقط بدون دليل ألوان',
        en: 'Logo only, no guidelines',
      },
      addSarMin: 100,
      addSarMax: 200,
      addDays: 1,
    },
    {
      id: 'no',
      label: { ar: 'لا، نبدأ من الصفر', en: 'No, starting fresh' },
      addSarMin: 250,
      addSarMax: 500,
      addDays: 2,
    },
  ],
};

const Q_DESIGN_COPY_B: EstimatorQuestion = {
  id: 'copy-ready',
  group: 'details-b',
  prompt: {
    ar: 'ما حالة النصوص والمحتوى؟',
    en: 'What is the status of your copy and content?',
  },
  options: [
    {
      id: 'ready',
      label: { ar: 'البيانات والنصوص جاهزة عندي', en: 'Copy & data are ready' },
    },
    {
      id: 'raw-notes',
      label: {
        ar: 'لدي مادة خام تحتاج تلخيصاً وترتيباً',
        en: 'Have rough notes needing structure',
      },
      addSarMin: 100,
      addSarMax: 250,
      addDays: 1,
    },
    {
      id: 'from-scratch',
      label: {
        ar: 'أحتاج كتابة وصياغة من الصفر',
        en: 'Need copywriting from scratch',
      },
      addSarMin: 200,
      addSarMax: 450,
      addDays: 2,
    },
  ],
};

const Q_DEV_UI_B: EstimatorQuestion = {
  id: 'has-ui',
  group: 'details-b',
  prompt: {
    ar: 'هل لديك تصميم واجهات (UI/UX) جاهز أم نصمم من البداية؟',
    en: 'Do you have an existing UI/UX design or need it designed from scratch?',
  },
  options: [
    {
      id: 'has-figma',
      label: { ar: 'لدي تصميم Figma جاهز', en: 'I have a Figma design ready' },
    },
    {
      id: 'from-scratch',
      label: {
        ar: 'أحتاج تصميم الواجهات والبرمجة معاً',
        en: 'Design & build from scratch',
      },
      addSarMin: 350,
      addSarMax: 750,
      addDays: 3,
    },
  ],
};

const Q_DEV_READINESS_B: EstimatorQuestion = {
  id: 'content-hosting-ready',
  group: 'details-b',
  prompt: {
    ar: 'ما مدى جاهزية المحتوى والنطاق (الدومين) والاستضافة؟',
    en: 'How ready are your content, domain, and hosting?',
  },
  options: [
    {
      id: 'all-ready',
      label: {
        ar: 'المحتوى والنطاق جاهزان للانطلاق',
        en: 'Content & domain are ready',
      },
    },
    {
      id: 'partial',
      label: {
        ar: 'لدي جزء منهما وسنرتبه معاً',
        en: 'Partially ready — we’ll organize together',
      },
      addSarMin: 150,
      addSarMax: 300,
      addDays: 2,
    },
    {
      id: 'full-setup',
      label: {
        ar: 'أحتاج تجهيز النطاق والاستضافة بالكامل',
        en: 'Need full domain & hosting setup',
      },
      addSarMin: 250,
      addSarMax: 500,
      addDays: 2,
    },
  ],
};

export const ESTIMATOR_SERVICES: readonly EstimatorServiceOption[] = [
  // ================= TRACK 1: DESIGN & CREATIVE (6 SERVICES) =================
  {
    id: 'brand-identity',
    track: 'design',
    icon: 'sparkles',
    title: { ar: 'الهوية البصرية والشعارات', en: 'Visual Identity & Logo' },
    subtitle: {
      ar: 'شعار هندسي متقن ونظام ألوان وخطوط متكامل لعلامتك',
      en: 'Signature monogram/logo, color palette, and typography rules',
    },
    included: [
      {
        ar: 'مقترحات شعار احترافية قابلة للتطوير',
        en: 'Tailored logo concepts & refinements',
      },
      {
        ar: 'تحديد لوحة الألوان والخطوط الرسمية',
        en: 'Official palette & bilingual font rules',
      },
      {
        ar: 'نسخ الشعار بصيغ SVG و PNG و PDF',
        en: 'Vector & web exports (SVG, PNG, PDF)',
      },
    ],
    scopes: [
      {
        id: 'logo-only',
        label: { ar: 'شعار احترافي أساسي', en: 'Core Logo Package' },
        hint: {
          ar: 'تصميم الشعار + نسخ الألوان والملفات',
          en: 'Primary logo + color variations',
        },
        priceMultiplier: 0.75,
        daysMultiplier: 0.85,
      },
      {
        id: 'standard-identity',
        label: { ar: 'هوية بصرية متكاملة', en: 'Complete Visual Identity' },
        hint: {
          ar: 'الشعار + الألوان + الخطوط + القرطاسية',
          en: 'Logo, palette, fonts & stationery',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'enterprise-brand',
        label: {
          ar: 'نظام علامة تجارية شامل',
          en: 'Full Brand System + Guidebook',
        },
        hint: {
          ar: 'دليل هوية شامل + قوالب سوشيال + موك أب',
          en: 'Full brand book, social kit & mockups',
        },
        priceMultiplier: 1.55,
        daysMultiplier: 1.45,
      },
    ],
    questions: [
      {
        id: 'brand-stage',
        group: 'details-a',
        prompt: {
          ar: 'ما وضع علامتك حالياً؟',
          en: 'What is your brand’s current stage?',
        },
        options: [
          {
            id: 'new-brand',
            label: { ar: 'علامة جديدة تماماً', en: 'Brand new identity' },
          },
          {
            id: 'rebrand',
            label: {
              ar: 'إعادة بناء هوية قائمة',
              en: 'Full rebrand of an existing business',
            },
            addSarMin: 150,
            addSarMax: 350,
            addDays: 2,
          },
          {
            id: 'refresh',
            label: {
              ar: 'تحديث خفيف للهوية الحالية',
              en: 'Subtle refresh of current look',
            },
          },
        ],
      },
      {
        id: 'logo-type',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'أي نوع شعار تميل إليه؟',
          en: 'Which logo directions appeal to you?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من نوع',
          en: 'You can select more than one style',
        },
        options: [
          {
            id: 'wordmark',
            label: { ar: 'اسم مكتوب (Wordmark)', en: 'Wordmark' },
          },
          {
            id: 'monogram',
            label: { ar: 'حرف أو مونوغرام هندسي', en: 'Lettermark / Monogram' },
          },
          {
            id: 'abstract',
            label: { ar: 'رمز مجرد', en: 'Abstract Symbol' },
          },
          {
            id: 'combined',
            label: { ar: 'رمز + اسم متكامل', en: 'Symbol + Wordmark' },
          },
          {
            id: 'arabic-calligraphy',
            label: { ar: 'شعار بالخط العربي', en: 'Arabic Calligraphy Logo' },
            badge: { ar: 'مميز', en: 'Signature' },
            addSarMin: 200,
            addSarMax: 450,
            addDays: 2,
          },
        ],
      },
      {
        id: 'identity-deliverables',
        group: 'details-b',
        multi: true,
        prompt: {
          ar: 'ما العناصر المطلوبة ضمن الهوية؟',
          en: 'Which brand deliverables do you need?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من عنصر',
          en: 'Select all deliverables you need',
        },
        options: [
          {
            id: 'logo-versions',
            label: {
              ar: 'نسخ الشعار (أفقي، عمودي، أيقونة)',
              en: 'Logo lockups (horizontal, stacked, icon)',
            },
          },
          {
            id: 'color-fonts',
            label: {
              ar: 'نظام الألوان والخطوط',
              en: 'Color palette & typography system',
            },
          },
          {
            id: 'stationery',
            label: {
              ar: 'قرطاسية (بطاقة، ورق رسمي)',
              en: 'Stationery (card, letterhead)',
            },
            addSarMin: 150,
            addSarMax: 350,
            addDays: 2,
          },
          {
            id: 'social-templates',
            label: {
              ar: 'قوالب سوشيال ميديا',
              en: 'Social media templates',
            },
            addSarMin: 200,
            addSarMax: 450,
            addDays: 2,
          },
          {
            id: 'packaging',
            label: { ar: 'تغليف المنتجات', en: 'Product packaging' },
            addSarMin: 350,
            addSarMax: 750,
            addDays: 3,
          },
        ],
      },
    ],
    minSar: 1200,
    maxSar: 2800,
    minDays: 6,
    maxDays: 14,
  },
  {
    id: 'social-media',
    track: 'design',
    icon: 'palette',
    title: { ar: 'تصاميم سوشيال ميديا', en: 'Social Media Designs' },
    subtitle: {
      ar: 'باقات بصرية جذابة لحسابات التواصل الاجتماعي والحملات',
      en: 'Scroll-stopping feed and campaign visuals for social platforms',
    },
    included: [
      {
        ar: 'تنسيق مقاسات المنصات المطلوبة (بوست / ستوري)',
        en: 'Platform-sized exports (Feed / Story)',
      },
      {
        ar: 'تناغم كامل مع ألوان وهوية علامتك',
        en: 'Aligned with your brand colors & fonts',
      },
      {
        ar: 'نسخ عالية الدقة جاهزة للنشر الفوري',
        en: 'High-resolution publish-ready files',
      },
    ],
    scopes: [
      {
        id: 'starter-pack',
        label: {
          ar: 'باقة مصغّرة (حتى 5 تصاميم)',
          en: 'Starter Pack (Up to 5 Designs)',
        },
        hint: {
          ar: 'مثالية لتنشيط الحساب أو إعلان سريع',
          en: 'Great for quick promos or feed refresh',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'growth-pack',
        label: {
          ar: 'باقة نمو (10–12 تصميماً)',
          en: 'Growth Pack (10–12 Designs)',
        },
        hint: {
          ar: 'تغطية متوازنة لحملات الشهر',
          en: 'Balanced monthly campaign coverage',
        },
        priceMultiplier: 1.75,
        daysMultiplier: 1.5,
      },
      {
        id: 'monthly-retainer',
        label: {
          ar: 'باقة شهرية مستمرة (20+)',
          en: 'Full Monthly Campaign (20+)',
        },
        hint: {
          ar: 'إدارة بصرية شاملة + أولوية تنفيذ',
          en: 'Full campaign suite + priority turnaround',
        },
        priceMultiplier: 2.5,
        daysMultiplier: 2.0,
      },
    ],
    questions: [
      {
        id: 'social-platforms',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'لأي منصات ستُصمّم المنشورات؟',
          en: 'Which social platforms are we designing for?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من منصة',
          en: 'You can select multiple platforms',
        },
        options: [
          { id: 'instagram', label: { ar: 'إنستغرام', en: 'Instagram' } },
          { id: 'x-twitter', label: { ar: 'X (تويتر)', en: 'X (Twitter)' } },
          {
            id: 'linkedin',
            label: { ar: 'لينكدإن (أعمال)', en: 'LinkedIn' },
          },
          {
            id: 'tiktok',
            label: { ar: 'تيك توك', en: 'TikTok' },
            addSarMin: 50,
            addSarMax: 150,
          },
          {
            id: 'snapchat',
            label: { ar: 'سناب شات', en: 'Snapchat' },
            addSarMin: 50,
            addSarMax: 150,
          },
        ],
      },
      {
        id: 'social-copy',
        group: 'details-a',
        prompt: {
          ar: 'هل تحتاج كتابة النصوص الإعلانية أيضاً؟',
          en: 'Do you also need social copywriting?',
        },
        options: [
          {
            id: 'ready',
            label: { ar: 'لا، النصوص جاهزة عندي', en: 'No, copy is ready' },
          },
          {
            id: 'write-copy',
            label: {
              ar: 'نعم، صغها لي باحترافية',
              en: 'Yes, write the copy for me',
            },
            addSarMin: 150,
            addSarMax: 350,
            addDays: 2,
          },
        ],
      },
      Q_DESIGN_IDENTITY_B,
    ],
    minSar: 450,
    maxSar: 900,
    minDays: 3,
    maxDays: 6,
  },
  {
    id: 'print-materials',
    track: 'design',
    icon: 'printer',
    title: { ar: 'تصاميم المطبوعات', en: 'Print Design' },
    subtitle: {
      ar: 'بروشورات، بطاقات، وعبوات جاهزة للطباعة بمعايير CMYK',
      en: 'Cards, brochures, and packaging prepared to CMYK press specs',
    },
    included: [
      {
        ar: 'ضبط ألوان CMYK وهوامش القص (Bleed)',
        en: 'CMYK color calibration & bleed setup',
      },
      {
        ar: 'ملفات PDF طباعية عالية الدقة',
        en: 'Press-ready high-resolution PDF',
      },
      {
        ar: 'نموذج عرض واقعي (Mockup) للمعاينة',
        en: 'Realistic 3D mockup preview',
      },
    ],
    scopes: [
      {
        id: 'single-item',
        label: {
          ar: 'عنصر مطبوع واحد (كرت / فلاير)',
          en: 'Single Print Item (Card / Flyer)',
        },
        hint: {
          ar: 'مطبوعة واحدة بوجه أو وجهين',
          en: 'Single 1–2 sided print piece',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'stationery-kit',
        label: {
          ar: 'طقم مطبوعات رسمية (4 قطع)',
          en: 'Stationery Suite (4 Pieces)',
        },
        hint: {
          ar: 'كرت، ورق رسمي، ظرف، وفولدر',
          en: 'Card, letterhead, envelope & folder',
        },
        priceMultiplier: 1.65,
        daysMultiplier: 1.4,
      },
      {
        id: 'company-profile',
        label: {
          ar: 'كتالوج / ملف تعريفي (12+ صفحة)',
          en: 'Catalog / Company Profile (12+ pp)',
        },
        hint: {
          ar: 'تصميم صفحات داخلية متكاملة',
          en: 'Full multi-page editorial print layout',
        },
        priceMultiplier: 2.6,
        daysMultiplier: 2.1,
      },
    ],
    questions: [
      {
        id: 'print-items',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما العناصر المطلوب طباعتها؟',
          en: 'Which print items do you need designed?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من نوع',
          en: 'Select all items that apply',
        },
        options: [
          {
            id: 'stationery',
            label: {
              ar: 'كرت عمل أو قرطاسية رسمية',
              en: 'Business card or stationery',
            },
          },
          {
            id: 'brochure',
            label: { ar: 'بروشور أو كتالوج', en: 'Brochure or catalog' },
            addSarMin: 150,
            addSarMax: 350,
            addDays: 2,
          },
          {
            id: 'banner',
            label: { ar: 'بوستر أو بنر / رول أب', en: 'Poster or roll-up banner' },
          },
          {
            id: 'packaging',
            label: { ar: 'تغليف منتج أو علبة', en: 'Product packaging' },
            addSarMin: 250,
            addSarMax: 550,
            addDays: 2,
          },
          {
            id: 'menu-report',
            label: { ar: 'منيو أو تقرير سنوي', en: 'Menu or annual report' },
            addSarMin: 200,
            addSarMax: 450,
            addDays: 2,
          },
        ],
      },
      {
        id: 'press-ready',
        group: 'details-a',
        prompt: {
          ar: 'هل تحتاج ملفات جاهزة للمطبعة؟',
          en: 'Do you need press-ready CMYK files?',
        },
        options: [
          {
            id: 'cmyk-press',
            label: {
              ar: 'نعم، بمواصفات المطبعة (CMYK + Bleed)',
              en: 'Yes, full press-ready CMYK specs',
            },
          },
          {
            id: 'digital-only',
            label: {
              ar: 'لا، ملفات رقمية تكفي',
              en: 'No, digital files are enough',
            },
          },
        ],
      },
      Q_DESIGN_COPY_B,
      Q_DESIGN_IDENTITY_B,
    ],
    minSar: 300,
    maxSar: 700,
    minDays: 3,
    maxDays: 6,
  },
  {
    id: 'promo-gifts',
    track: 'design',
    icon: 'gift',
    title: { ar: 'تصميم الهدايا الدعائية', en: 'Promotional Gifts Design' },
    subtitle: {
      ar: 'تصاميم مخصصة للأكياس، الأكواب، العلب، والهدايا المؤسسية',
      en: 'Custom artwork for bags, mugs, gift boxes, and corporate giveaways',
    },
    included: [
      {
        ar: 'توزيع الشعار والهوية على مقاسات الخامة',
        en: 'Precision logo layout per item surface',
      },
      {
        ar: 'ملفات فيكتور جاهزة للطباعة أو الليزر',
        en: 'Vector files ready for print or engraving',
      },
      {
        ar: 'معاينة موك أب قبل الاعتماد النهائي',
        en: 'Pre-production realistic mockup',
      },
    ],
    scopes: [
      {
        id: 'single-gift',
        label: {
          ar: 'قطعة هدية واحدة (كوب / كيس)',
          en: 'Single Gift Item (Mug / Bag)',
        },
        hint: {
          ar: 'تجهيز تصميم لمنتج دعائي واحد',
          en: 'Artwork for one promotional item',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'gift-bundle',
        label: {
          ar: 'باقة هدايا (3–4 قطع)',
          en: 'Corporate Gift Bundle (3–4 Items)',
        },
        hint: {
          ar: 'حقيبة + كوب + مفكرة + قلم',
          en: 'Bag, mug, notebook & pen set',
        },
        priceMultiplier: 1.75,
        daysMultiplier: 1.5,
      },
      {
        id: 'event-kit',
        label: {
          ar: 'طقم فعاليات ومؤتمرات متكامل',
          en: 'Full Event & VIP Kit (6+ Items)',
        },
        hint: {
          ar: 'تغليف كامل + دروع + هدايا VIP',
          en: 'Full packaging, shields & VIP items',
        },
        priceMultiplier: 2.5,
        daysMultiplier: 2.0,
      },
    ],
    questions: [
      {
        id: 'gift-items',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما الهدايا الدعائية المستهدفة؟',
          en: 'Which promotional items will carry your artwork?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من قطعة',
          en: 'Select all gift items you need',
        },
        options: [
          { id: 'mugs', label: { ar: 'أكواب أو ترمس', en: 'Mugs or flasks' } },
          {
            id: 'bags',
            label: { ar: 'أكياس ورقية أو قماشية', en: 'Paper or tote bags' },
          },
          {
            id: 'notebooks',
            label: { ar: 'دفاتر وأقلام مؤسسية', en: 'Notebooks & pens' },
          },
          {
            id: 'vip-boxes',
            label: { ar: 'علب هدايا وتغليف VIP', en: 'VIP gift boxes' },
            addSarMin: 150,
            addSarMax: 350,
            addDays: 2,
          },
          {
            id: 'shields',
            label: {
              ar: 'دروع وهدايا فعاليات',
              en: 'Trophies & event giveaways',
            },
            addSarMin: 150,
            addSarMax: 300,
            addDays: 1,
          },
        ],
      },
      {
        id: 'gift-print-method',
        group: 'details-a',
        prompt: {
          ar: 'هل المطبعة تطلب ملفات ليزر أم طباعة ألوان كاملة؟',
          en: 'Is production using laser engraving or full-color print?',
        },
        options: [
          {
            id: 'full-color',
            label: { ar: 'طباعة ألوان كاملة', en: 'Full-color CMYK print' },
          },
          {
            id: 'laser-foil',
            label: {
              ar: 'حفر ليزر / ختم حراري',
              en: 'Laser / Foil stamping',
            },
          },
          {
            id: 'unsure',
            label: {
              ar: 'غير متأكد — جهّز الاثنين',
              en: 'Unsure — prepare both',
            },
          },
        ],
      },
      Q_DESIGN_IDENTITY_B,
    ],
    minSar: 350,
    maxSar: 800,
    minDays: 3,
    maxDays: 7,
  },
  {
    id: 'infographics',
    track: 'design',
    icon: 'bar-chart',
    title: { ar: 'تصميم الإنفوجرافيك', en: 'Infographics' },
    subtitle: {
      ar: 'معلومات تُرى قبل أن تُقرأ — تبسيط البيانات والإحصاءات بذكاء',
      en: 'Visualizing data, timelines, and insights before they are read',
    },
    included: [
      {
        ar: 'هيكلة المعلومات بأسلوب بصري واضح',
        en: 'Structured visual hierarchy & flow',
      },
      {
        ar: 'أيقونات ورسوم مخصصة متناسقة',
        en: 'Custom matching icons & charts',
      },
      {
        ar: 'نسخ للويب والطباعة بجودة فائقة',
        en: 'Web & print-ready exports',
      },
    ],
    scopes: [
      {
        id: 'single-chart',
        label: {
          ar: 'إنفوجرافيك واحد مختصر',
          en: 'Single Compact Infographic',
        },
        hint: {
          ar: 'حتى 6 نقاط أو خطوات رئيسية',
          en: 'Up to 6 key points or steps',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'detailed-poster',
        label: {
          ar: 'إنفوجرافيك تفصيلي طويل',
          en: 'Detailed Long-Form Infographic',
        },
        hint: {
          ar: 'بيانات شاملة ومخططات متعددة',
          en: 'Multi-section stats & charts',
        },
        priceMultiplier: 1.65,
        daysMultiplier: 1.4,
      },
      {
        id: 'series-five',
        label: {
          ar: 'سلسلة تقارير (5 تصاميم أو أكثر)',
          en: 'Report Series (5+ Infographics)',
        },
        hint: {
          ar: 'مجموعة مترابطة لعرض أو تقرير',
          en: 'Cohesive series for reports or decks',
        },
        priceMultiplier: 2.4,
        daysMultiplier: 2.0,
      },
    ],
    questions: [
      {
        id: 'infographic-channels',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'أين سيُستخدم الإنفوجرافيك؟',
          en: 'Where will the infographic be published?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من قناة',
          en: 'Select all intended destinations',
        },
        options: [
          { id: 'social', label: { ar: 'السوشيال ميديا', en: 'Social Media' } },
          { id: 'print', label: { ar: 'الطباعة والبوسترات', en: 'Print' } },
          {
            id: 'deck',
            label: {
              ar: 'تقرير أو عرض تقديمي',
              en: 'Report or presentation deck',
            },
          },
          { id: 'web', label: { ar: 'الموقع الإلكتروني', en: 'Website' } },
        ],
      },
      Q_DESIGN_COPY_B,
      Q_DESIGN_IDENTITY_B,
    ],
    minSar: 350,
    maxSar: 750,
    minDays: 3,
    maxDays: 7,
  },
  {
    id: 'ui-ux-design',
    track: 'design',
    icon: 'layout',
    title: { ar: 'تصميم واجهات UI/UX', en: 'UI/UX Design' },
    subtitle: {
      ar: 'تصميم تجربة مستخدم وواجهات مواقع وتطبيقات في Figma',
      en: 'Interactive web & mobile UI prototypes built in Figma',
    },
    included: [
      {
        ar: 'هيكلة تدفق المستخدم (User Flow)',
        en: 'User flow & wireframe structuring',
      },
      {
        ar: 'تصميم متجاوب للديسكتوب والجوال',
        en: 'Desktop & mobile responsive screens',
      },
      {
        ar: 'ملف Figma منظم بمكونات قابلة للتكويد',
        en: 'Developer-ready component system',
      },
    ],
    scopes: [
      {
        id: 'landing-ui',
        label: {
          ar: 'صفحة هبوط / واجهة (1–3 شاشات)',
          en: 'Landing UI (1–3 Screens)',
        },
        hint: {
          ar: 'تصميم واجهة رئيسية متكاملة',
          en: 'Hero-to-footer landing UI design',
        },
        priceMultiplier: 0.85,
        daysMultiplier: 0.8,
      },
      {
        id: 'web-ui',
        label: {
          ar: 'موقع كامل (5–10 شاشات)',
          en: 'Multi-Page Web UI (5–10 Screens)',
        },
        hint: {
          ar: 'تصميم كامل الصفحات المتجاوبة',
          en: 'Full website UI across viewports',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'app-ui',
        label: {
          ar: 'واجهة تطبيق أو نظام (15+ شاشة)',
          en: 'App / SaaS System (15+ Screens)',
        },
        hint: {
          ar: 'بروتوتايب تفاعلي + نظام تصميم',
          en: 'Interactive prototype + design tokens',
        },
        priceMultiplier: 1.75,
        daysMultiplier: 1.5,
      },
    ],
    questions: [
      {
        id: 'ui-targets',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'لأي منصات نصمّم الواجهة؟',
          en: 'Which platforms are we designing the UI for?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من منصة',
          en: 'Select all target viewports',
        },
        options: [
          {
            id: 'web-responsive',
            label: {
              ar: 'موقع ويب (ديسكتوب + جوال)',
              en: 'Web (Desktop + Mobile)',
            },
          },
          {
            id: 'mobile-native',
            label: {
              ar: 'تطبيق جوال (iOS / Android)',
              en: 'Mobile App (iOS / Android)',
            },
            addSarMin: 200,
            addSarMax: 450,
            addDays: 2,
          },
          {
            id: 'dashboard-saas',
            label: {
              ar: 'لوحة تحكم / نظام SaaS',
              en: 'Admin Dashboard / SaaS',
            },
            addSarMin: 250,
            addSarMax: 550,
            addDays: 2,
          },
        ],
      },
      {
        id: 'ui-theme',
        group: 'details-a',
        prompt: {
          ar: 'هل يحتاج التصميم لوضع نهاري وليلي معاً؟',
          en: 'Should the UI include both Light & Dark modes?',
        },
        options: [
          {
            id: 'single-theme',
            label: { ar: 'وضع واحد فقط', en: 'Single mode only' },
          },
          {
            id: 'both-themes',
            label: { ar: 'نهاري + ليلي معاً', en: 'Both Light & Dark' },
            addSarMin: 200,
            addSarMax: 450,
            addDays: 2,
          },
        ],
      },
      Q_DESIGN_IDENTITY_B,
    ],
    minSar: 1000,
    maxSar: 2600,
    minDays: 6,
    maxDays: 14,
  },

  // ================= TRACK 2: PROGRAMMING & DEVELOPMENT (6 SERVICES) =================
  {
    id: 'company-website',
    track: 'programming',
    icon: 'globe',
    title: {
      ar: 'صفحة هبوط / موقع تعريفي',
      en: 'Landing Page / Company Website',
    },
    subtitle: {
      ar: 'موقع سريع ومتجاوب يعرّف بشركتك أو منتجك ويحوّل الزوار لعملاء',
      en: 'Fast, responsive website engineered to present your brand and convert',
    },
    included: [
      {
        ar: 'تصميم متجاوب لجميع الشاشات (جوال/حاسوب)',
        en: 'Fully responsive across all devices',
      },
      {
        ar: 'سرعة تحميل فائقة وتهيئة SEO أساسية',
        en: 'Fast performance & core SEO setup',
      },
      {
        ar: 'ربط نماذج التواصل المباشر وواتساب',
        en: 'Direct WhatsApp & inquiry integration',
      },
    ],
    scopes: [
      {
        id: 'one-page',
        label: {
          ar: 'صفحة هبوط مركّزة (صفحة واحدة)',
          en: 'Focused Landing Page (1 Page)',
        },
        hint: {
          ar: 'مثالية لحملة أو منتج أو بورتفوليو',
          en: 'Ideal for a product, offer, or profile',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'multi-page',
        label: {
          ar: 'موقع متكامل (حتى 5–6 صفحات)',
          en: 'Company Site (4–6 Pages)',
        },
        hint: {
          ar: 'الرئيسية، الأعمال، عن الشركة، التواصل',
          en: 'Home, Works, About, Contact & more',
        },
        priceMultiplier: 1.45,
        daysMultiplier: 1.35,
      },
      {
        id: 'cms-site',
        label: {
          ar: 'موقع ديناميكي موسّع (+10 صفحات / CMS)',
          en: 'Expanded Dynamic Site (10+ pp / CMS)',
        },
        hint: {
          ar: 'إدارة مشاريع ومقالات وتكاملات',
          en: 'Manage articles, portfolio & workflows',
        },
        priceMultiplier: 1.95,
        daysMultiplier: 1.7,
      },
    ],
    questions: [
      {
        id: 'site-goal',
        group: 'details-a',
        prompt: {
          ar: 'ما الهدف الأساسي من الصفحة أو الموقع؟',
          en: 'What is the primary goal of your website?',
        },
        options: [
          {
            id: 'brand-presence',
            label: {
              ar: 'التعريف بالشركة أو الهوية',
              en: 'Company / Brand showcase',
            },
          },
          {
            id: 'lead-gen',
            label: { ar: 'جمع عملاء محتملين', en: 'Lead generation' },
          },
          {
            id: 'sell-service',
            label: { ar: 'بيع منتج أو خدمة', en: 'Sell a product or service' },
          },
          {
            id: 'event-waitlist',
            label: {
              ar: 'التسجيل في فعالية / قائمة انتظار',
              en: 'Event signup or product waitlist',
            },
          },
        ],
      },
      {
        id: 'site-features',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما المزايا الأساسية المطلوبة؟',
          en: 'Which core features do you need included?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من ميزة',
          en: 'Select all features you need',
        },
        options: [
          {
            id: 'cms',
            label: {
              ar: 'لوحة تحكم لإدارة المحتوى',
              en: 'CMS content management',
            },
            addSarMin: 350,
            addSarMax: 700,
            addDays: 3,
          },
          {
            id: 'blog',
            label: { ar: 'مدونة أو مقالات', en: 'Blog / Articles' },
            addSarMin: 200,
            addSarMax: 450,
            addDays: 2,
          },
          {
            id: 'booking',
            label: {
              ar: 'حجز مواعيد ونماذج ذكية',
              en: 'Appointment booking & forms',
            },
            addSarMin: 250,
            addSarMax: 500,
            addDays: 2,
          },
          {
            id: 'analytics',
            label: {
              ar: 'تحليلات الزوار وتتبع التحويل',
              en: 'Visitor analytics & conversion tracking',
            },
          },
          {
            id: 'email-wa',
            label: {
              ar: 'ربط بريد إلكتروني وواتساب',
              en: 'Email & WhatsApp lead routing',
            },
          },
        ],
      },
      Q_DEV_UI_B,
      Q_DEV_READINESS_B,
    ],
    minSar: 1200,
    maxSar: 2500,
    minDays: 6,
    maxDays: 12,
  },
  {
    id: 'e-commerce',
    track: 'programming',
    icon: 'shopping-bag',
    title: { ar: 'متجر إلكتروني', en: 'Online Store' },
    subtitle: {
      ar: 'بيع منتجاتك أو خدماتك أونلاين بتجربة شراء سلسة ودفع إلكتروني',
      en: 'Sell products online with seamless checkout, shipping & inventory',
    },
    included: [
      {
        ar: 'عرض المنتجات والأنواع وسلة شراء سريعة',
        en: 'Fast product catalog, variants & cart UX',
      },
      {
        ar: 'ربط بوابات الدفع الإلكتروني وتأكيد الطلبات',
        en: 'Integrated payment checkout & confirmations',
      },
      {
        ar: 'لوحة لإدارة المخزون والطلبات والكوبونات',
        en: 'Dashboard for orders, stock & promo codes',
      },
    ],
    scopes: [
      {
        id: 'starter-store',
        label: {
          ar: 'متجر مصغّر (حتى 15 منتجاً)',
          en: 'Starter Store (Up to 15 Products)',
        },
        hint: {
          ar: 'مناسب لمنتجات محددة أو علامة ناشئة',
          en: 'Ideal for a focused catalog launch',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'growth-store',
        label: {
          ar: 'متجر متكامل (حتى 50 منتجاً)',
          en: 'Growth Store (Up to 50 Products)',
        },
        hint: {
          ar: 'تصنيفات متعددة + كوبونات + تتبع شحن',
          en: 'Categories, coupons & shipment tracking',
        },
        priceMultiplier: 1.4,
        daysMultiplier: 1.35,
      },
      {
        id: 'scale-store',
        label: {
          ar: 'متجر موسّع (+50 منتجاً وتقارير)',
          en: 'Expanded Store (50+ Products & Reports)',
        },
        hint: {
          ar: 'تكاملات مستودع متقدمة + تقارير مبيعات',
          en: 'Advanced inventory sync & sales analytics',
        },
        priceMultiplier: 1.85,
        daysMultiplier: 1.7,
      },
    ],
    questions: [
      {
        id: 'store-product-type',
        group: 'details-a',
        prompt: {
          ar: 'ما نوع المنتجات التي ستبيعها؟',
          en: 'What types of products will you sell?',
        },
        options: [
          {
            id: 'physical',
            label: {
              ar: 'منتجات ملموسة مع شحن',
              en: 'Physical goods with shipping',
            },
          },
          {
            id: 'digital',
            label: {
              ar: 'منتجات رقمية وتسليم تلقائي',
              en: 'Digital products & instant delivery',
            },
          },
          {
            id: 'services',
            label: { ar: 'خدمات وحجوزات', en: 'Services & bookings' },
          },
          {
            id: 'hybrid',
            label: { ar: 'مزيج من الاثنين', en: 'Mix of physical & digital' },
            addSarMin: 300,
            addSarMax: 650,
            addDays: 2,
          },
        ],
      },
      {
        id: 'store-features',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما المزايا الأساسية لمتجرك؟',
          en: 'Which e-commerce features are required?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من ميزة',
          en: 'Select all features your store needs',
        },
        options: [
          {
            id: 'payment-gateway',
            label: {
              ar: 'بوابة دفع إلكتروني (مدى / فيزا / Apple Pay)',
              en: 'Online checkout (Mada / Visa / Apple Pay)',
            },
            addSarMin: 450,
            addSarMax: 950,
            addDays: 3,
          },
          {
            id: 'shipping-tracking',
            label: {
              ar: 'شحن وتتبع الطلبات',
              en: 'Shipping & order tracking',
            },
            addSarMin: 300,
            addSarMax: 650,
            addDays: 2,
          },
          {
            id: 'coupons',
            label: {
              ar: 'كوبونات وعروض ترويجية',
              en: 'Coupons & promotional discounts',
            },
          },
          {
            id: 'customer-accounts',
            label: {
              ar: 'حسابات عملاء ومفضلة',
              en: 'Customer accounts & wishlists',
            },
          },
          {
            id: 'sales-reports',
            label: {
              ar: 'لوحة تحكم وتقارير مبيعات',
              en: 'Sales dashboard & reports',
            },
            addSarMin: 350,
            addSarMax: 700,
            addDays: 2,
          },
        ],
      },
      Q_DEV_UI_B,
      Q_DEV_READINESS_B,
    ],
    minSar: 3500,
    maxSar: 9500,
    minDays: 16,
    maxDays: 32,
  },
  {
    id: 'web-platform',
    track: 'programming',
    icon: 'layers',
    title: { ar: 'منصة ويب مخصصة', en: 'Custom Web Platform' },
    subtitle: {
      ar: 'منصات تفاعلية متكاملة بخصائص مخصصة وقاعدة بيانات حديثة',
      en: 'Full-stack interactive web platforms with custom workflows & database',
    },
    included: [
      {
        ar: 'بنية Next.js / React + TypeScript حديثة',
        en: 'Modern Next.js / React + TypeScript stack',
      },
      {
        ar: 'قاعدة بيانات PostgreSQL وحفظ آمن',
        en: 'Persistent PostgreSQL database layer',
      },
      {
        ar: 'حماية الحسابات وصلاحيات الوصول',
        en: 'Authenticated user flows & ownership checks',
      },
    ],
    scopes: [
      {
        id: 'mvp-platform',
        label: { ar: 'إصدار أولي MVP متكامل', en: 'Core MVP Platform' },
        hint: {
          ar: 'المزايا الأساسية لإطلاق سريع في السوق',
          en: 'Essential workflows for rapid launch',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'full-platform',
        label: {
          ar: 'منصة متكاملة متعددة الأدوار',
          en: 'Multi-Role Full Platform',
        },
        hint: {
          ar: 'مستخدمون + مشرفون + تقارير مخصصة',
          en: 'Users, admins & custom workflows',
        },
        priceMultiplier: 1.5,
        daysMultiplier: 1.4,
      },
      {
        id: 'scale-platform',
        label: {
          ar: 'منصة SaaS متوسعة باشتراكات',
          en: 'Scalable SaaS / Multi-Tenant',
        },
        hint: {
          ar: 'بوابات دفع + تحليلات + تكاملات API',
          en: 'Billing, analytics & external APIs',
        },
        priceMultiplier: 2.1,
        daysMultiplier: 1.85,
      },
    ],
    questions: [
      {
        id: 'platform-auth',
        group: 'details-a',
        prompt: {
          ar: 'هل يحتاج المشروع حسابات مستخدمين وصلاحيات؟',
          en: 'Does the platform require user accounts and permissions?',
        },
        options: [
          {
            id: 'open-tool',
            label: { ar: 'لا، أداة مفتوحة', en: 'No, open web tool' },
          },
          {
            id: 'single-owner',
            label: {
              ar: 'مستخدم واحد (الإدارة فقط)',
              en: 'Single admin / owner only',
            },
            addSarMin: 300,
            addSarMax: 650,
            addDays: 2,
          },
          {
            id: 'multi-role',
            label: {
              ar: 'عدة مستخدمين بصلاحيات وأدوار',
              en: 'Multi-user roles & permissions',
            },
            addSarMin: 650,
            addSarMax: 1400,
            addDays: 4,
          },
        ],
      },
      {
        id: 'platform-features',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما القدرات الأساسية في المنصة؟',
          en: 'Which core capabilities should the platform have?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من ميزة',
          en: 'Select all required capabilities',
        },
        options: [
          {
            id: 'data-crud',
            label: {
              ar: 'إدخال وإدارة بيانات',
              en: 'Data entry & management workflows',
            },
          },
          {
            id: 'charts-reports',
            label: {
              ar: 'تقارير ورسوم بيانية',
              en: 'Analytics & interactive charts',
            },
            addSarMin: 350,
            addSarMax: 750,
            addDays: 3,
          },
          {
            id: 'ai-features',
            label: {
              ar: 'مزايا ذكاء اصطناعي',
              en: 'Embedded AI capabilities',
            },
            addSarMin: 500,
            addSarMax: 1100,
            addDays: 3,
          },
          {
            id: 'external-apis',
            label: {
              ar: 'ربط بأنظمة خارجية (API)',
              en: 'Third-party API integrations',
            },
            addSarMin: 500,
            addSarMax: 1200,
            addDays: 4,
          },
          {
            id: 'notifications',
            label: {
              ar: 'إشعارات وبريد إلكتروني',
              en: 'Email & in-app notifications',
            },
            addSarMin: 250,
            addSarMax: 500,
            addDays: 2,
          },
        ],
      },
      Q_DEV_UI_B,
      Q_DEV_READINESS_B,
    ],
    minSar: 3200,
    maxSar: 8500,
    minDays: 14,
    maxDays: 28,
  },
  {
    id: 'admin-systems',
    track: 'programming',
    icon: 'sliders',
    title: {
      ar: 'لوحة تحكم وأنظمة إدارة',
      en: 'Admin Dashboard & Systems',
    },
    subtitle: {
      ar: 'أنظمة إدارة حضور، مهام، أو عمليات داخلية مصممة لعملك',
      en: 'Attendance, task, and operational management systems tailored to you',
    },
    included: [
      {
        ar: 'إدارة المستخدمين والأدوار والصلاحيات',
        en: 'Role-based access & permissions',
      },
      {
        ar: 'جداول بيانات، فلاتر، وتقارير واضحة',
        en: 'Clean data tables, filters & summaries',
      },
      {
        ar: 'واجهات عربية/إنجليزية سريعة الاستجابة',
        en: 'Fast responsive RTL/LTR workspace',
      },
    ],
    scopes: [
      {
        id: 'internal-tool',
        label: { ar: 'نظام داخلي لفريق صغير', en: 'Internal Team Tool' },
        hint: {
          ar: 'تتبع مهام أو حضور أو طلبات',
          en: 'Tasks, attendance, or request tracking',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'department-erp',
        label: {
          ar: 'لوحة إدارة شاملة للأقسام',
          en: 'Multi-Module Control Panel',
        },
        hint: {
          ar: 'ربط عدة أقسام مع تقارير وإحصاءات',
          en: 'Connected modules + live KPIs',
        },
        priceMultiplier: 1.45,
        daysMultiplier: 1.35,
      },
      {
        id: 'enterprise-sys',
        label: {
          ar: 'نظام مؤسسي متكامل + سجل تدقيق',
          en: 'Enterprise System + Audit Logs',
        },
        hint: {
          ar: 'صلاحيات دقيقة + أتمتة + تصدير تقارير',
          en: 'Granular RBAC, exports & automation',
        },
        priceMultiplier: 1.95,
        daysMultiplier: 1.75,
      },
    ],
    questions: [
      {
        id: 'team-size',
        group: 'details-a',
        prompt: {
          ar: 'كم عدد المستخدمين المتوقع للنظام؟',
          en: 'How many active users do you expect?',
        },
        options: [
          {
            id: 'small',
            label: { ar: 'فريق صغير (حتى 25)', en: 'Small team (up to 25)' },
          },
          {
            id: 'medium',
            label: { ar: 'شركة متوسطة (25–150)', en: 'Mid-size (25–150)' },
            addSarMin: 300,
            addSarMax: 600,
            addDays: 2,
          },
          {
            id: 'large',
            label: { ar: 'مؤسسة كبيرة (+150)', en: 'Enterprise (150+)' },
            addSarMin: 650,
            addSarMax: 1300,
            addDays: 4,
          },
        ],
      },
      {
        id: 'admin-modules',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما الوحدات الأساسية المطلوبة؟',
          en: 'Which core modules do you need in the system?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من وحدة',
          en: 'Select all required modules',
        },
        options: [
          {
            id: 'hr-attendance',
            label: {
              ar: 'إدارة الموظفين والحضور',
              en: 'Staff & attendance tracking',
            },
          },
          {
            id: 'tasks-requests',
            label: { ar: 'تتبع المهام والطلبات', en: 'Tasks & approvals' },
          },
          {
            id: 'audit-rbac',
            label: {
              ar: 'صلاحيات دقيقة وسجل تدقيق',
              en: 'Granular RBAC & audit logs',
            },
            addSarMin: 400,
            addSarMax: 800,
            addDays: 3,
          },
          {
            id: 'exports',
            label: {
              ar: 'تصدير تقارير PDF / Excel',
              en: 'PDF / Excel report exports',
            },
            addSarMin: 250,
            addSarMax: 500,
            addDays: 2,
          },
          {
            id: 'alerts',
            label: {
              ar: 'إشعارات وتنبيهات آلية',
              en: 'Automated notifications & alerts',
            },
            addSarMin: 250,
            addSarMax: 550,
            addDays: 2,
          },
        ],
      },
      Q_DEV_UI_B,
      Q_DEV_READINESS_B,
    ],
    minSar: 4200,
    maxSar: 11000,
    minDays: 18,
    maxDays: 35,
  },
  {
    id: 'mobile-app',
    track: 'programming',
    icon: 'smartphone',
    title: { ar: 'تطبيق جوال', en: 'Mobile App' },
    subtitle: {
      ar: 'تطبيق عملي وسلس يعمل على أندرويد وآيفون',
      en: 'Polished cross-platform mobile experience for Android & iOS',
    },
    included: [
      {
        ar: 'تجربة استخدام سلسة باللغتين العربية والإنجليزية',
        en: 'Smooth native-feel RTL/LTR UX',
      },
      {
        ar: 'حسابات مستخدمين وإشعارات فورية',
        en: 'User accounts & push notifications',
      },
      {
        ar: 'ربط كامل مع الواجهة البرمجية Backend API',
        en: 'Connected backend API & data sync',
      },
    ],
    scopes: [
      {
        id: 'mvp-app',
        label: {
          ar: 'تطبيق أساسي (5–8 شاشات)',
          en: 'Core MVP App (5–8 Screens)',
        },
        hint: {
          ar: 'وظيفة رئيسية واحدة بإطلاق سريع',
          en: 'Focused core feature set',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'full-app',
        label: {
          ar: 'تطبيق متكامل + لوحة تحكم ويب',
          en: 'Full App + Web Admin Panel',
        },
        hint: {
          ar: 'التطبيق مع لوحة إدارة للمحتوى والطلبات',
          en: 'Mobile app paired with admin dashboard',
        },
        priceMultiplier: 1.5,
        daysMultiplier: 1.35,
      },
      {
        id: 'commerce-app',
        label: {
          ar: 'تطبيق خدمات / متجر متكامل',
          en: 'Service / Commerce App',
        },
        hint: {
          ar: 'دفع إلكتروني + تتبع + إشعارات',
          en: 'Payments, live tracking & alerts',
        },
        priceMultiplier: 2.0,
        daysMultiplier: 1.7,
      },
    ],
    questions: [
      {
        id: 'mobile-os',
        group: 'details-a',
        prompt: {
          ar: 'لأي أنظمة تشغيل يُبنى التطبيق؟',
          en: 'Which mobile platforms do you need?',
        },
        options: [
          {
            id: 'android',
            label: { ar: 'أندرويد فقط', en: 'Android only' },
          },
          {
            id: 'ios',
            label: { ar: 'آيفون (iOS) فقط', en: 'iOS only' },
          },
          {
            id: 'both',
            label: {
              ar: 'أندرويد + آيفون معاً',
              en: 'Both Android & iOS',
            },
            addSarMin: 900,
            addSarMax: 1800,
            addDays: 5,
          },
        ],
      },
      {
        id: 'mobile-features',
        group: 'details-a',
        multi: true,
        prompt: {
          ar: 'ما المزايا المطلوبة في التطبيق؟',
          en: 'Which features are needed inside the mobile app?',
        },
        helperTip: {
          ar: 'يمكنك اختيار أكثر من ميزة',
          en: 'Select all required capabilities',
        },
        options: [
          {
            id: 'auth',
            label: { ar: 'حسابات وتسجيل دخول', en: 'User auth & profiles' },
          },
          {
            id: 'offline',
            label: { ar: 'العمل دون إنترنت', en: 'Offline data sync' },
            addSarMin: 450,
            addSarMax: 950,
            addDays: 3,
          },
          {
            id: 'push',
            label: { ar: 'إشعارات فورية', en: 'Push notifications' },
            addSarMin: 300,
            addSarMax: 650,
            addDays: 2,
          },
          {
            id: 'in-app-pay',
            label: {
              ar: 'مدفوعات داخل التطبيق',
              en: 'In-app checkout / payments',
            },
            addSarMin: 600,
            addSarMax: 1300,
            addDays: 4,
          },
          {
            id: 'store-publish',
            label: {
              ar: 'النشر على المتاجر (App Store / Google Play)',
              en: 'App Store & Google Play publishing',
            },
            addSarMin: 350,
            addSarMax: 750,
            addDays: 3,
          },
        ],
      },
      Q_DEV_UI_B,
      Q_DEV_READINESS_B,
    ],
    minSar: 6000,
    maxSar: 15000,
    minDays: 24,
    maxDays: 48,
  },
  {
    id: 'ai-automation',
    track: 'programming',
    icon: 'bot',
    title: { ar: 'الذكاء الاصطناعي والأتمتة', en: 'AI & Automation Tools' },
    subtitle: {
      ar: 'حلول ذكية لمشاكل محددة وأتمتة للمهام المتكررة بدقة',
      en: 'Smart AI workflows and automation tailored to real bottlenecks',
    },
    included: [
      {
        ar: 'تحليل سير العمل وتحديد نقاط الأتمتة',
        en: 'Workflow audit & automation mapping',
      },
      {
        ar: 'ربط نماذج الذكاء الاصطناعي والـ APIs',
        en: 'AI model & webhook/API integration',
      },
      {
        ar: 'تقليل وقت العمل اليدوي بدقة عالية',
        en: 'Reliable reduction in manual work',
      },
    ],
    scopes: [
      {
        id: 'single-flow',
        label: {
          ar: 'مسار أتمتة ذكي واحد',
          en: 'Single Automation Pipeline',
        },
        hint: {
          ar: 'أتمتة إشعارات أو معالجة بيانات محددة',
          en: 'Targeted workflow or bot integration',
        },
        priceMultiplier: 1.0,
        daysMultiplier: 1.0,
      },
      {
        id: 'ai-assistant',
        label: {
          ar: 'مساعد ذكي مخصص لموقعك/فريقك',
          en: 'Custom AI Assistant / Tool',
        },
        hint: {
          ar: 'واجهة تفاعلية مربوطة ببياناتك',
          en: 'Interactive AI tool connected to your data',
        },
        priceMultiplier: 1.55,
        daysMultiplier: 1.45,
      },
      {
        id: 'multi-system-ai',
        label: {
          ar: 'منظومة أتمتة شاملة لعدة أدوات',
          en: 'Multi-System AI Suite',
        },
        hint: {
          ar: 'ربط CRM + واتساب + تقارير آلية',
          en: 'CRM, WhatsApp & automated reporting',
        },
        priceMultiplier: 2.2,
        daysMultiplier: 1.9,
      },
    ],
    questions: [
      {
        id: 'ai-tool-type',
        group: 'details-a',
        prompt: {
          ar: 'ما نوع الأداة أو الحل الذكي المطلوب؟',
          en: 'What type of AI tool or automation do you need?',
        },
        options: [
          {
            id: 'chat-assistant',
            label: { ar: 'مساعد محادثة ذكي', en: 'AI chat assistant' },
          },
          {
            id: 'content-gen',
            label: {
              ar: 'توليد محتوى أو ملخصات',
              en: 'Content or report generation',
            },
          },
          {
            id: 'doc-analysis',
            label: {
              ar: 'تحليل بيانات أو مستندات',
              en: 'Data or document analysis',
            },
            addSarMin: 350,
            addSarMax: 750,
            addDays: 2,
          },
          {
            id: 'workflow-automation',
            label: {
              ar: 'أتمتة مهام متكررة وربط أدوات',
              en: 'Repetitive task automation',
            },
          },
        ],
      },
      {
        id: 'ai-audience',
        group: 'details-a',
        prompt: {
          ar: 'من سيستخدم الأداة؟',
          en: 'Who will use this AI tool?',
        },
        options: [
          {
            id: 'internal-team',
            label: { ar: 'أنا أو فريقي فقط', en: 'Only me or my team' },
          },
          {
            id: 'clients',
            label: {
              ar: 'عملائي عبر الموقع أو واتساب',
              en: 'My clients via web or WhatsApp',
            },
            addSarMin: 300,
            addSarMax: 650,
            addDays: 2,
          },
          {
            id: 'public-saas',
            label: {
              ar: 'منتج عام للجمهور',
              en: 'Public-facing SaaS product',
            },
            addSarMin: 700,
            addSarMax: 1500,
            addDays: 4,
          },
        ],
      },
      {
        id: 'ai-channel',
        group: 'details-b',
        prompt: {
          ar: 'أين ستعمل الأتمتة أو المساعد الذكي؟',
          en: 'Where will the AI / automation workflow run?',
        },
        options: [
          {
            id: 'web-app',
            label: {
              ar: 'داخل موقع / تطبيق ويب',
              en: 'Inside a website / web app',
            },
          },
          {
            id: 'whatsapp-crm',
            label: {
              ar: 'واتساب / CRM / إيميل',
              en: 'WhatsApp / CRM / Email',
            },
          },
          {
            id: 'both',
            label: {
              ar: 'الاثنين مترابطان معاً',
              en: 'Connected across both',
            },
            addSarMin: 400,
            addSarMax: 900,
            addDays: 3,
          },
        ],
      },
      Q_DEV_READINESS_B,
    ],
    minSar: 1800,
    maxSar: 5500,
    minDays: 8,
    maxDays: 20,
  },
];

export const ESTIMATOR_REVISIONS: readonly EstimatorRevisionOption[] = [
  {
    id: 'two',
    label: { ar: 'جولتان (المعتاد)', en: '2 Rounds (Standard)' },
    hint: {
      ar: 'تغطي التعديلات الدقيقة بعد المسودة الأولى',
      en: 'Balanced polish after initial concept',
    },
    addSarMin: 0,
    addSarMax: 0,
    addDays: 0,
  },
  {
    id: 'four',
    label: { ar: 'أربع جولات', en: '4 Revision Rounds' },
    hint: {
      ar: 'مرونة أوسع لاستكشاف خيارات إضافية',
      en: 'Extra room for deeper iterations',
    },
    addSarMin: 150,
    addSarMax: 350,
    addDays: 2,
  },
  {
    id: 'open',
    label: { ar: 'مفتوحة حتى الرضا التام', en: 'Open Until Full Sign-Off' },
    hint: {
      ar: 'مراجعات مرنة حتى الوصول للنتيجة المثالية',
      en: 'Flexible iterations until 100% satisfied',
    },
    addSarMin: 350,
    addSarMax: 700,
    addDays: 4,
  },
];

export const ESTIMATOR_URGENCIES: readonly EstimatorUrgency[] = [
  {
    id: 'relaxed',
    label: {
      ar: 'لا استعجال — الجودة أولاً',
      en: 'No Rush — Quality First',
    },
    subtitle: {
      ar: 'مساحة هادئة للتفاصيل والابتكار',
      en: 'Extra breathing room for craft & detail',
    },
    priceMultiplier: 0.95,
    daysMultiplier: 1.15,
  },
  {
    id: 'standard',
    label: { ar: 'أحتاجه قريبًا (المعتاد)', en: 'Standard Timeline' },
    subtitle: {
      ar: 'التوازن المثالي بين الجودة وسرعة الإنجاز',
      en: 'Optimal balance of craft and schedule',
    },
    priceMultiplier: 1.0,
    daysMultiplier: 1.0,
  },
  {
    id: 'urgent',
    label: { ar: 'عاجل جداً', en: 'Urgent Priority' },
    subtitle: {
      ar: 'أولوية قصوى على بقية المشاريع',
      en: 'Top priority sprint over other projects',
    },
    priceMultiplier: 1.2,
    daysMultiplier: 0.7,
  },
];

export const ESTIMATOR_STYLE_AXES: readonly EstimatorStyleAxis[] = [
  {
    id: 'tone',
    startLabel: { ar: 'مرح وودود', en: 'Playful & Warm' },
    endLabel: { ar: 'رسمي ومهيب', en: 'Formal & Prestigious' },
  },
  {
    id: 'era',
    startLabel: { ar: 'كلاسيكي وتراثي', en: 'Classic & Heritage' },
    endLabel: { ar: 'عصري وتقني', en: 'Modern & Tech' },
  },
  {
    id: 'detail',
    startLabel: { ar: 'بسيط ومجرّد', en: 'Minimal & Clean' },
    endLabel: { ar: 'تفصيلي وغني', en: 'Rich & Detailed' },
  },
  {
    id: 'energy',
    startLabel: { ar: 'هادئ ورصين', en: 'Calm & Refined' },
    endLabel: { ar: 'جريء ولافت', en: 'Bold & Striking' },
  },
];

export const ESTIMATOR_BUDGET_POSTURES: readonly EstimatorBudgetPosture[] = [
  {
    id: 'fits',
    label: { ar: 'التقدير مناسب لي', en: 'Estimate works for me' },
    hint: {
      ar: 'النطاق والمدة متوافقان مع خطتي',
      en: 'Scope and timeline match my plan',
    },
  },
  {
    id: 'flexible',
    label: {
      ar: 'مرن — أحتاج مناقشة التفاصيل',
      en: 'Flexible — let’s discuss details',
    },
    hint: {
      ar: 'نرتب الأولويات والتكلفة معاً في المحادثة',
      en: 'We can align priorities together on chat',
    },
  },
  {
    id: 'lower',
    label: { ar: 'ميزانيتي أقل من ذلك', en: 'My budget is lower' },
    hint: {
      ar: 'سأقترح عليك نطاقاً ذكياً يناسبها',
      en: 'I’ll tailor a smart phased scope for it',
    },
  },
];

export const ESTIMATOR_BUDGET_TRADEOFFS: readonly EstimatorBudgetTradeoff[] = [
  { id: 'fewer-revisions', label: { ar: 'تعديلات أقل', en: 'Fewer revisions' } },
  {
    id: 'fewer-deliverables',
    label: { ar: 'مخرجات أقل', en: 'Smaller deliverables' },
  },
  {
    id: 'longer-timeline',
    label: { ar: 'مدة تنفيذ أطول', en: 'Longer timeline' },
  },
  {
    id: 'phased-delivery',
    label: { ar: 'تقسيم المشروع لمراحل', en: 'Split into phases' },
  },
];

export const ESTIMATOR_ADDONS: readonly EstimatorAddon[] = [
  // Design Add-ons
  {
    id: 'source-files',
    track: 'design',
    label: { ar: 'الملفات المصدرية المفتوحة', en: 'Editable Source Files' },
    hint: {
      ar: 'AI / PSD / Figma للتعديل المستقبلي',
      en: 'AI / PSD / Figma masters',
    },
    addSarMin: 150,
    addSarMax: 300,
    addDays: 1,
  },
  {
    id: 'brand-guide',
    track: 'design',
    label: { ar: 'دليل الهوية البصرية PDF', en: 'Brand Guidelines PDF' },
    hint: {
      ar: 'شرح قواعد الشعار والألوان والخطوط',
      en: 'Logo rules, colors & typography spec',
    },
    addSarMin: 300,
    addSarMax: 600,
    addDays: 2,
  },
  {
    id: 'bilingual-design',
    track: 'design',
    label: {
      ar: 'نسخ ثنائية اللغة (عربي + إنجليزي)',
      en: 'Bilingual (AR + EN)',
    },
    hint: {
      ar: 'تجهيز التصاميم باللغتين باحترافية',
      en: 'Adapted layouts for both languages',
    },
    addSarMin: 200,
    addSarMax: 450,
    addDays: 2,
  },
  {
    id: 'print-ready-cmyk',
    track: 'design',
    label: { ar: 'تجهيز CMYK احترافي للمطبعة', en: 'Press-Ready CMYK Setup' },
    hint: {
      ar: 'هوامش قص وفصل ألوان جاهز للطباعة',
      en: 'Bleed & color separation for print',
    },
    addSarMin: 150,
    addSarMax: 350,
    addDays: 1,
  },
  {
    id: 'social-templates-addon',
    track: 'design',
    label: {
      ar: 'قوالب Canva / Figma قابلة للتكرار',
      en: 'Reusable Canva / Figma Templates',
    },
    hint: {
      ar: 'قوالب سريعة لتعديل فريقك مستقبلاً',
      en: 'Easy templates for ongoing team use',
    },
    addSarMin: 250,
    addSarMax: 500,
    addDays: 2,
  },

  // Programming Add-ons
  {
    id: 'bilingual-dev',
    track: 'programming',
    label: {
      ar: 'دعم ثنائي اللغة (عربي / إنجليزي)',
      en: 'Bilingual (AR / EN)',
    },
    hint: {
      ar: 'دعم كامل للاتجاهين RTL / LTR',
      en: 'Seamless RTL & LTR language switching',
    },
    addSarMin: 350,
    addSarMax: 750,
    addDays: 3,
  },
  {
    id: 'dashboard-cms',
    track: 'programming',
    label: { ar: 'لوحة تحكم وإدارة محتوى', en: 'Admin Dashboard & CMS' },
    hint: {
      ar: 'إضافة وتعديل البيانات بسهولة',
      en: 'Manage content and users effortlessly',
    },
    addSarMin: 800,
    addSarMax: 1600,
    addDays: 5,
  },
  {
    id: 'api-payments',
    track: 'programming',
    label: { ar: 'بوابة دفع إلكتروني / API', en: 'Payment / API Integration' },
    hint: {
      ar: 'ربط مدى، فيزا، Apple Pay أو خدمات خارجية',
      en: 'Checkout or third-party API hooks',
    },
    addSarMin: 600,
    addSarMax: 1300,
    addDays: 4,
  },
  {
    id: 'seo-perf',
    track: 'programming',
    label: { ar: 'تحسين SEO وسرعة الأداء', en: 'SEO & Speed Optimization' },
    hint: {
      ar: 'تهيئة الميتا تاجز وسرعة الفهرسة',
      en: 'Meta tags, sitemaps & speed tuning',
    },
    addSarMin: 250,
    addSarMax: 550,
    addDays: 2,
  },
  {
    id: 'pwa-offline',
    track: 'programming',
    label: {
      ar: 'تطبيق ويب قابل للتثبيت (PWA)',
      en: 'Installable PWA Experience',
    },
    hint: {
      ar: 'تثبيت الموقع كتطبيق على الجوال',
      en: 'App-like mobile installation & caching',
    },
    addSarMin: 300,
    addSarMax: 650,
    addDays: 2,
  },
  {
    id: 'deploy-domain',
    track: 'programming',
    label: {
      ar: 'رفع الإنتاج وربط النطاق والـ SSL',
      en: 'Production Deploy & Custom Domain',
    },
    hint: {
      ar: 'تهيئة Vercel / الاستضافة وشهادة الأمان',
      en: 'Cloud deploy, DNS & HTTPS setup',
    },
    addSarMin: 200,
    addSarMax: 450,
    addDays: 1,
  },

  // Shared Add-ons
  {
    id: 'wa-automation',
    track: 'both',
    label: { ar: 'ربط وإشعارات واتساب', en: 'WhatsApp Notifications' },
    hint: {
      ar: 'إرسال الطلبات والرسائل المنسقة مباشرة',
      en: 'Structured instant WhatsApp routing',
    },
    addSarMin: 200,
    addSarMax: 450,
    addDays: 1,
  },
];

export function mapLegacyDomainToTrackItem(domainId: string | null): {
  track: ProjectTrackId;
  serviceId: string;
  startAtStep: number;
} {
  switch (domainId) {
    case 'graphic-design':
      return { track: 'design', serviceId: 'brand-identity', startAtStep: 2 };
    case 'printing-services':
      return { track: 'design', serviceId: 'print-materials', startAtStep: 2 };
    case 'app-development':
      return { track: 'programming', serviceId: 'mobile-app', startAtStep: 2 };
    case 'software-development':
      return {
        track: 'programming',
        serviceId: 'admin-systems',
        startAtStep: 2,
      };
    case 'ai-automation':
      return {
        track: 'programming',
        serviceId: 'ai-automation',
        startAtStep: 2,
      };
    case 'technology-solutions':
      return {
        track: 'programming',
        serviceId: 'web-platform',
        startAtStep: 2,
      };
    case 'web-development':
      return {
        track: 'programming',
        serviceId: 'company-website',
        startAtStep: 2,
      };
    default:
      return {
        track: 'programming',
        serviceId: 'company-website',
        startAtStep: 0,
      };
  }
}

export const ESTIMATOR_UI_COPY: Record<
  Lang,
  {
    currencyUnit: string;
    stepCopy: Record<WizardStepId, { title: string; subtitle: string }>;
    quickWhatsappPrompt: string;
    quickWhatsappLink: string;
    includedHeading: string;
    scaleHeading: string;
    revisionsHeading: string;
    urgencyHeading: string;
    precisionTip: string;
    styleBalanced: string;
    styleCloserTo: string;
    referencesLinksHeading: string;
    referencesLinksSub: string;
    referencesPlaceholder: string;
    addLinkButton: string;
    referenceTasteLabel: string;
    referenceTastePlaceholder: string;
    referenceUploadNote: string;
    addonsHeading: string;
    optionalBadge: string;
    budgetHeading: string;
    targetBudgetLabel: string;
    targetBudgetPlaceholder: string;
    targetBudgetTip: string;
    tradeoffsPrompt: string;
    offerHeadline: string;
    endsIn: string;
    originalPriceLabel: string;
    discountedPriceLabel: string;
    savedBadge: string;
    durationLabel: string;
    daysUnit: string;
    disclaimer: string;
    bottomPrompt: string;
    nameLabel: string;
    namePlaceholder: string;
    contactLabel: string;
    contactPlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    briefTitle: string;
    sendWhatsapp: string;
    copyBrief: string;
    back: string;
    next: string;
    trackLabel: string;
    serviceLabel: string;
    scaleLabel: string;
    answersHeading: string;
    revisionsLabel: string;
    styleLabel: string;
    referencesLabel: string;
    referenceTasteHeading: string;
    addonsLabel: string;
    urgencyLabel: string;
    budgetLabel: string;
    targetBudgetBriefLabel: string;
    tradeoffsBriefLabel: string;
    companyBriefLabel: string;
    offerAppliedText: string;
    noneLabel: string;
  }
> = {
  ar: {
    currencyUnit: 'ر.س',
    stepCopy: {
      track: {
        title: 'ما الذي تحتاجه لمشروعك؟',
        subtitle: 'اختر المسار الأنسب لحاجتك لنخصّص الأسئلة والتقدير بدقة.',
      },
      service: {
        title: 'ما نوع المشروع؟',
        subtitle: 'اختر الخدمة الأقرب لفكرتك للمتابعة في خطوات سريعة.',
      },
      scope: {
        title: 'مزايا الخدمة وحجم المشروع',
        subtitle:
          'اطّلع على ما تشمله الخدمة ثم حدّد النطاق الأنسب لمرحلة مشروعك.',
      },
      'details-a': {
        title: 'تفاصيل المشروع وأهدافه',
        subtitle: 'كلما كنت أدق، كان التقدير أصدق — إجابات سريعة بنقرة واحدة.',
      },
      'details-b': {
        title: 'الجاهزية، التعديلات والجدول الزمني',
        subtitle:
          'حدّد مدى جاهزية ملفاتك وسرعة التسليم المطلوبة لمشروعك.',
      },
      style: {
        title: 'بصمة أسلوبك البصري',
        subtitle: 'اسحب كل مؤشر إلى الاتجاه الأقرب لشخصية علامتك التجارية.',
      },
      references: {
        title: 'مراجع تساعدني في فهم ذوقك',
        subtitle:
          'روابط أو أمثلة أعجبتك — خطوة اختيارية لكنها توفّر علينا جولة تعديلات.',
      },
      'addons-budget': {
        title: 'الإضافات، الميزانية والتقدير المباشر',
        subtitle:
          'اختر ما يناسبك وتأكد من توافق التقدير مع ميزانيتك (بعد خصم 20%).',
      },
      contact: {
        title: 'بياناتك وإرسال البريف الكامل',
        subtitle:
          'الخطوة الأخيرة — أين أرد عليك؟ راجع الملخص وأرسله مباشرة عبر واتساب.',
      },
    },
    quickWhatsappPrompt: 'تفضّل محادثة سريعة مباشرة؟',
    quickWhatsappLink: 'راسلني على واتساب',
    includedHeading: 'ما تشمله الخدمة:',
    scaleHeading: 'اختر حجم ونطاق المشروع',
    revisionsHeading: 'كم جولة تعديل تتوقع؟',
    urgencyHeading: 'ما مدى استعجالك في التنفيذ؟',
    precisionTip: 'كلما كنت أدق، كان التقدير أصدق.',
    styleBalanced: 'متوازن بين الاتجاهين',
    styleCloserTo: 'يميل إلى:',
    referencesLinksHeading: 'روابط إلهام أو منافسين',
    referencesLinksSub: 'Behance، Pinterest، Instagram، أو مواقع أعجبتك…',
    referencesPlaceholder: 'https://…',
    addLinkButton: 'إضافة',
    referenceTasteLabel: 'ملاحظة سريعة حول ذوقك أو ما تود تجنبه (اختياري)',
    referenceTastePlaceholder:
      'مثلاً: أحب البساطة والألوان الهادئة، وأتجنب التصاميم المزدحمة…',
    referenceUploadNote:
      'هل لديك لقطات شاشة أو صور محفوظة؟ يمكنك إرفاقها مباشرة في محادثة واتساب بعد إرسال الملخص.',
    addonsHeading: 'إضافات اختيارية تعزّز النتيجة',
    optionalBadge: 'اختياري',
    budgetHeading: 'توافق التقدير مع ميزانيتك',
    targetBudgetLabel: 'ميزانيتك المتاحة (ر.س) — اختياري',
    targetBudgetPlaceholder: 'مثال: 800',
    targetBudgetTip:
      'سأراجعها وأرد عليك بالموافقة أو باقتراح نطاق ذكي يناسبها.',
    tradeoffsPrompt: 'ما الذي يمكن تعديله ليناسب ميزانيتك؟',
    offerHeadline: 'عرض خاص لمدة 48 ساعة • خصم 20%',
    endsIn: 'ينتهي خلال',
    originalPriceLabel: 'قبل الخصم',
    discountedPriceLabel: 'التقدير بعد خصم 20%',
    savedBadge: 'وفّرت 20%',
    durationLabel: 'المدة التقديرية',
    daysUnit: 'يوم',
    disclaimer:
      'تقدير مبدئي غير ملزم بالريال السعودي ويُؤكّد بعد مراجعة التفاصيل.',
    bottomPrompt:
      'اختر الخدمة في الخطوة التالية لعرض التقدير المباشر بالريال السعودي',
    nameLabel: 'الاسم الكامل',
    namePlaceholder: 'أدخل اسمك',
    contactLabel: 'رقم الواتساب أو البريد الإلكتروني',
    contactPlaceholder: '+967... أو name@email.com',
    companyLabel: 'اسم الشركة / المشروع (اختياري)',
    companyPlaceholder: 'اسم علامتك التجارية أو شركتك',
    notesLabel: 'أي شيء آخر تود إخباري به؟ (اختياري)',
    notesPlaceholder: 'سطر سريع عن فكرتك أو هدف الإطلاق…',
    briefTitle: 'معاينة البريف والملخص الكامل',
    sendWhatsapp: 'إرسال عبر واتساب',
    copyBrief: 'نسخ الملخص',
    back: 'السابق',
    next: 'التالي',
    trackLabel: 'المسار',
    serviceLabel: 'الخدمة',
    scaleLabel: 'الحجم والنطاق',
    answersHeading: 'تفاصيل المشروع وإجاباتك',
    revisionsLabel: 'جولات التعديل',
    styleLabel: 'بصمة الأسلوب البصري',
    referencesLabel: 'روابط الإلهام والمراجع',
    referenceTasteHeading: 'ملاحظات الذوق البصري',
    addonsLabel: 'الإضافات الاختيارية',
    urgencyLabel: 'الجدول الزمني',
    budgetLabel: 'موقف الميزانية',
    targetBudgetBriefLabel: 'الميزانية المستهدفة',
    tradeoffsBriefLabel: 'خيارات المرونة المقترحة',
    companyBriefLabel: 'الشركة / العلامة',
    offerAppliedText: 'عرض الـ 48 ساعة مطبق (خصم 20%)',
    noneLabel: 'النطاق الأساسي فقط',
  },
  en: {
    currencyUnit: 'SAR',
    stepCopy: {
      track: {
        title: 'Which Track Does Your Project Need?',
        subtitle:
          'Select Design & Creative or Programming & Development to tailor the wizard.',
      },
      service: {
        title: 'What Type of Project Are We Building?',
        subtitle: 'Pick the service closest to your goal to continue.',
      },
      scope: {
        title: 'Service Features & Project Scale',
        subtitle:
          'Review what is included, then pick the scale that fits your current stage.',
      },
      'details-a': {
        title: 'Project Goals & Core Requirements',
        subtitle:
          'The clearer your choices, the sharper the estimate — one-tap answers.',
      },
      'details-b': {
        title: 'Readiness, Revisions & Timeline',
        subtitle:
          'Share your asset readiness and preferred pace for delivery.',
      },
      style: {
        title: 'Your Visual Style Fingerprint',
        subtitle:
          'Slide each spectrum toward the personality that best represents your brand.',
      },
      references: {
        title: 'References & Inspiration',
        subtitle:
          'Optional links or taste notes — saves us an entire revision round.',
      },
      'addons-budget': {
        title: 'Optional Add-ons, Budget & Live Estimate',
        subtitle:
          'Pick optional extras and confirm budget alignment with your 20% OFF offer.',
      },
      contact: {
        title: 'Your Details & Full Brief Dispatch',
        subtitle:
          'Final step — where should I reply? Review and send directly on WhatsApp.',
      },
    },
    quickWhatsappPrompt: 'Prefer a quick direct chat?',
    quickWhatsappLink: 'Message me on WhatsApp',
    includedHeading: 'What’s Included:',
    scaleHeading: 'Select Project Scale / Tier',
    revisionsHeading: 'How Many Revision Rounds Do You Expect?',
    urgencyHeading: 'How Urgent Is Your Timeline?',
    precisionTip: 'The more specific you are, the more accurate your estimate.',
    styleBalanced: 'Balanced Center',
    styleCloserTo: 'Closer to:',
    referencesLinksHeading: 'Inspiration or Reference Links',
    referencesLinksSub: 'Behance, Pinterest, Instagram, or websites you like…',
    referencesPlaceholder: 'https://…',
    addLinkButton: 'Add',
    referenceTasteLabel:
      'Quick note on what you love or want to avoid (Optional)',
    referenceTastePlaceholder:
      'e.g., Love clean minimal typography, want to avoid cluttered layouts…',
    referenceUploadNote:
      'Have saved screenshots or moodboard images? You can attach them right inside WhatsApp after sending this brief.',
    addonsHeading: 'Optional Add-ons',
    optionalBadge: 'Optional',
    budgetHeading: 'Budget Alignment',
    targetBudgetLabel: 'Your Target Budget (SAR) — Optional',
    targetBudgetPlaceholder: 'e.g. 800',
    targetBudgetTip:
      'I’ll review it and reply with approval or a smart tailored scope that fits.',
    tradeoffsPrompt: 'What could be adjusted to fit your budget?',
    offerHeadline: '48-Hour Flash Offer • 20% OFF Applied',
    endsIn: 'Ends in',
    originalPriceLabel: 'Original',
    discountedPriceLabel: '20% OFF Estimate',
    savedBadge: '20% OFF',
    durationLabel: 'Estimated Delivery',
    daysUnit: 'days',
    disclaimer:
      'Non-binding initial estimate in SAR; confirmed after reviewing scope.',
    bottomPrompt: 'Pick a service next to unlock your live SAR estimate',
    nameLabel: 'Full Name',
    namePlaceholder: 'Enter your name',
    contactLabel: 'WhatsApp Number or Email',
    contactPlaceholder: '+967... or name@email.com',
    companyLabel: 'Company / Brand Name (Optional)',
    companyPlaceholder: 'Your company or brand name',
    notesLabel: 'Anything Else You’d Like to Share? (Optional)',
    notesPlaceholder: 'A quick note on your idea or target launch date…',
    briefTitle: 'Full Structured Brief Preview',
    sendWhatsapp: 'Send via WhatsApp',
    copyBrief: 'Copy Brief',
    back: 'Back',
    next: 'Next',
    trackLabel: 'Track',
    serviceLabel: 'Service',
    scaleLabel: 'Scale / Tier',
    answersHeading: 'Project Specifics',
    revisionsLabel: 'Revision Rounds',
    styleLabel: 'Visual Style Direction',
    referencesLabel: 'Reference Links',
    referenceTasteHeading: 'Visual Taste Notes',
    addonsLabel: 'Add-ons',
    urgencyLabel: 'Delivery Pace',
    budgetLabel: 'Budget Posture',
    targetBudgetBriefLabel: 'Available Budget',
    tradeoffsBriefLabel: 'Flexible Trade-offs',
    companyBriefLabel: 'Company / Brand',
    offerAppliedText: '48-Hour 20% OFF Offer Applied',
    noneLabel: 'Core scope only',
  },
};
