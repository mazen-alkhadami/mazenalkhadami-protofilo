import {
  SERVICES,
  type Lang,
  type LocalizedText,
  type TechCategory,
} from './portfolio';

export type ProcessIconName = 'compass' | 'pen-tool' | 'cpu' | 'rocket';

export type BentoIconName =
  | 'globe'
  | 'smartphone'
  | 'blocks'
  | 'bot'
  | 'cpu'
  | 'palette'
  | 'printer';

export interface ServiceExplainerSlide {
  step: '01' | '02' | '03';
  badge: LocalizedText;
  headline: LocalizedText;
  body: LocalizedText;
}

export interface BentoDomainItem {
  id: string;
  icon: BentoIconName;
  featured?: boolean;
  colSpan: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  details: LocalizedText;
  explainers: readonly [
    ServiceExplainerSlide,
    ServiceExplainerSlide,
    ServiceExplainerSlide,
  ];
}

export interface ProcessStep {
  number: string;
  icon: ProcessIconName;
  title: LocalizedText;
  description: LocalizedText;
}

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export const BRAND_BENTO_DOMAINS: readonly BentoDomainItem[] = [
  {
    id: 'web-development',
    icon: 'globe',
    featured: true,
    colSpan: 'md:col-span-6',
    title: {
      ar: SERVICES[0].ar[0],
      en: SERVICES[0].en[0],
    },
    subtitle: {
      ar: 'مواقع سريعة ومتجاوبة بهوية بصرية متكاملة.',
      en: 'Fast, responsive websites crafted with precision.',
    },
    details: {
      ar: SERVICES[0].ar[1],
      en: SERVICES[0].en[1],
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'واجهتك الرقمية الأولى المصممة بدقة هندسية',
          en: 'Your flagship digital presence built for clarity & speed',
        },
        body: {
          ar: 'تصميم وتطوير مواقع ويب سريعة ومتجاوبة بالكامل تعبّر عن علامتك وتقدّم خدماتك بوضوح عبر كل الشاشات.',
          en: 'Custom responsive websites engineered to present your brand, offerings, and credibility seamlessly on every screen.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'تحوّل الزائر العابر إلى عميل واثق خلال ثوانٍ',
          en: 'Turn first-time visitors into confident clients in seconds',
        },
        body: {
          ar: 'الموقع الاحترافي يمنح مشروعك مصداقية فورية، يرفع ظهورك في محركات البحث، ويفتح قناة استقبال عملاء تعمل على مدار الساعة.',
          en: 'A polished site builds instant trust, strengthens search visibility, and acts as your 24/7 conversion engine.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'موقع متكامل جاهز للإطلاق والنمو',
          en: 'Production-ready website built to scale',
        },
        body: {
          ar: 'أداء فائق، دعم كامل للعربية والإنجليزية، تهيئة SEO، ونشر منظم مع كود نظيف سهل التطوير.',
          en: 'Blazing performance, seamless bilingual RTL/LTR support, SEO foundations, and clean maintainable source code.',
        },
      },
    ],
  },
  {
    id: 'app-development',
    icon: 'smartphone',
    colSpan: 'md:col-span-6',
    title: {
      ar: 'تطوير التطبيقات',
      en: 'App Development',
    },
    subtitle: {
      ar: 'تطبيقات تفاعلية ولوحات تحكم عالية الكفاءة.',
      en: 'Interactive apps and tailored digital dashboards.',
    },
    details: {
      ar: SERVICES[1].ar[1],
      en: SERVICES[1].en[1],
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'تطبيقات ويب تفاعلية ولوحات إدارة مخصصة',
          en: 'Interactive web applications & custom dashboards',
        },
        body: {
          ar: 'بناء تطبيقات ذكية بواجهات سلسة تدعم الحسابات، الصلاحيات، وإدارة البيانات لحظياً.',
          en: 'Feature-rich web applications with smooth workflows, user authentication, and real-time data views.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'حوّل الخدمة اليدوية إلى تجربة استخدام رقمية مرنة',
          en: 'Replace manual processes with an intuitive digital product',
        },
        body: {
          ar: 'تمنح فريقك وعملاءك بيئة موحدة للعمل والمتابعة دون تعقيد، مما يقلل الأخطاء ويرفع الإنتاجية.',
          en: 'Give your team and customers one unified workspace that reduces friction, human error, and delays.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'تطبيق عملي بقاعدة بيانات وصلاحيات محمية',
          en: 'Full-stack app with persistent data & secure auth',
        },
        body: {
          ar: 'لوحة تحكم متجاوبة، قاعدة بيانات موثوقة، تحقق من المدخلات، وتجربة استخدام مستقرة قابلة للتوسع.',
          en: 'Responsive dashboard UI, reliable database persistence, schema validation, and scalable API architecture.',
        },
      },
    ],
  },
  {
    id: 'software-development',
    icon: 'blocks',
    colSpan: 'md:col-span-4',
    title: {
      ar: 'تطوير البرمجيات',
      en: 'Software Development',
    },
    subtitle: {
      ar: 'أنظمة مخصصة لتنظيم سير العمل وحل المشكلات.',
      en: 'Custom software systems built for real workflows.',
    },
    details: {
      ar: SERVICES[2].ar[1],
      en: SERVICES[2].en[1],
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'حلول برمجية مفصّلة على مقاس عملك',
          en: 'Bespoke software tailored to your exact operations',
        },
        body: {
          ar: 'تطوير أنظمة داخلية وأدوات تشغيلية تعالج تحديات محددة في إدارة الحضور، المهام، أو العمليات اليومية.',
          en: 'Custom internal tools and operational platforms built to streamline attendance, tasks, or daily business rules.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'تجاوز محدودية القوالب والحلول الجاهزة',
          en: 'Outgrow rigid off-the-shelf tools and spreadsheets',
        },
        body: {
          ar: 'عندما تتوسع عملياتك لا تكفي الجداول التقليدية؛ النظام المخصص يختصر ساعات العمل ويوحّد تقاريرك.',
          en: 'Eliminate fragmented spreadsheets and manual bottlenecks with software structured around your real workflow.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'نظام موثوق بهيكلية منظمة وقابلة للصيانة',
          en: 'Reliable software with clean modular architecture',
        },
        body: {
          ar: 'بنية برمجية واضحة، تقارير دقيقة، وإمكانية إضافة وحدات وميزات جديدة مستقبلاً بسلاسة.',
          en: 'Type-safe codebase, structured reporting, and modular extensibility ready for future growth.',
        },
      },
    ],
  },
  {
    id: 'ai-automation',
    icon: 'bot',
    colSpan: 'md:col-span-4',
    title: {
      ar: SERVICES[3].ar[0],
      en: SERVICES[3].en[0],
    },
    subtitle: {
      ar: 'حلول ذكية وأتمتة ذكية لتوفير الوقت والجهد.',
      en: 'Smart AI workflows automating repetitive tasks.',
    },
    details: {
      ar: SERVICES[3].ar[1],
      en: SERVICES[3].en[1],
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'دمج الذكاء الاصطناعي وأتمتة المهام اليومية',
          en: 'AI-powered workflows & smart task automation',
        },
        body: {
          ar: 'بناء مساعدات ذكية، تدفقات معالجة تلقائية، وربط النماذج الذكية داخل موقعك أو نظامك.',
          en: 'Integrating intelligent assistants, automated pipelines, and smart content/data processing into your stack.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'وفّر ساعات العمل المتكرر وركّز على النمو',
          en: 'Save hours of repetitive work and focus on growth',
        },
        body: {
          ar: 'الأتمتة الذكية تسرّع الردود، تنظّم البيانات تلقائياً، وتمنح مشروعك ميزة تنافسية واضحة.',
          en: 'Smart automation speeds up customer responses, organizes incoming requests, and boosts operational leverage.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'تدفقات عمل مؤتمتة تعمل بدقة وموثوقية',
          en: 'Seamless automated workflows working around the clock',
        },
        body: {
          ar: 'ربط ذكي مع واجهات برمجية حديثة، إشعارات تلقائية، وتقليل ملحوظ في الجهد التشغيلي اليدوي.',
          en: 'Clean API integrations, instant triggers, and measurable reduction in manual operational overhead.',
        },
      },
    ],
  },
  {
    id: 'technology-solutions',
    icon: 'cpu',
    colSpan: 'md:col-span-4',
    title: {
      ar: 'التقنية والحلول الرقمية',
      en: 'Technology & Systems',
    },
    subtitle: {
      ar: 'بنية تقنية مترابطة تدعم نمو مشروعك بثبات.',
      en: 'Modern technical architecture built to scale smoothly.',
    },
    details: {
      ar: 'ربط الأنظمة، تحسين الأداء، وتهيئة البنية الرقمية بأحدث تقنيات الويب وقواعد البيانات.',
      en: 'System integration, performance engineering, and resilient modern cloud/database setup.',
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'هندسة البنية التقنية وتكامل الأدوات الحديثة',
          en: 'Technical architecture & modern stack integration',
        },
        body: {
          ar: 'ربط الاستضافات، قواعد البيانات، النطاقات، وأدوات القياس والأمان ضمن بيئة رقمية متناغمة.',
          en: 'Connecting hosting, databases, domains, authentication, and analytics into one unified ecosystem.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'بنية صحيحة من البداية تمنع تعثر التوسع لاحقاً',
          en: 'Solid technical foundations prevent costly rewrites later',
        },
        body: {
          ar: 'اختيار التقنية المناسبة وضبط الأداء والأمان منذ اليوم الأول يحمي مشروعك ويوفر تكاليف التطوير المستقبلية.',
          en: 'Choosing the right architecture from day one ensures stability, speed, and lower maintenance cost.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'بيئة إنتاج مستقرة وسريعة الاستجابة',
          en: 'Stable, fast, cloud-ready production environment',
        },
        body: {
          ar: 'إعداد نشر احترافي (Vercel / Cloud)، سرعة تحميل عالية، وحماية محكمة للبيانات والوصول.',
          en: 'Streamlined cloud deployment, optimized Core Web Vitals, and hardened data access controls.',
        },
      },
    ],
  },
  {
    id: 'graphic-design',
    icon: 'palette',
    colSpan: 'md:col-span-6',
    title: {
      ar: 'التصميم الجرافيكي',
      en: 'Graphic Design',
    },
    subtitle: {
      ar: 'هويات بصرية وشعارات ومواد إبداعية متناسقة.',
      en: 'Brand identities, visual systems, and creative assets.',
    },
    details: {
      ar: 'تصميم الشعارات والهويات البصرية المتكاملة والمطبوعات الرقمية بأسلوب عصري متقن يعكس قيمة علامتك.',
      en: 'Logo systems, visual brand guidelines, and high-craft digital visuals tailored to your brand.',
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'تصميم الهوية البصرية والشعارات والمحتوى الإبداعي',
          en: 'Visual brand identities, logos & creative design assets',
        },
        body: {
          ar: 'بناء شخصية بصرية متكاملة تشمل الشعار، الألوان، الخطوط، وتصاميم المنصات الرقمية بأسلوب راقٍ.',
          en: 'Crafting cohesive visual identities covering logos, color systems, typography, and digital brand collateral.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'الهوية القوية تجعل علامتك مألوفة ومميزة في السوق',
          en: 'A memorable visual identity sets your brand apart instantly',
        },
        body: {
          ar: 'التناغم البصري بين موقعك وحساباتك يرسّخ الثقة في ذهن العميل ويرفع القيمة المدركة لمنتجاتك.',
          en: 'Visual consistency across web and social channels builds brand recall and elevates perceived value.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'ملفات مصدرية متكاملة وجاهزة لكل الاستخدامات',
          en: 'Complete source files & ready-to-use brand assets',
        },
        body: {
          ar: 'تسليم الشعار والهوية بصيغ متعددة (SVG, PNG, PDF) مع دليل استخدام واضح للألوان والخطوط.',
          en: 'Vector and web-ready exports (SVG, PNG, PDF) paired with clear palette and typography guidelines.',
        },
      },
    ],
  },
  {
    id: 'printing-services',
    icon: 'printer',
    colSpan: 'md:col-span-6',
    title: {
      ar: 'خدمات الطباعة',
      en: 'Printing Services',
    },
    subtitle: {
      ar: 'تجهيز وتنفيذ المطبوعات التجارية بجودة احترافية.',
      en: 'Print-ready packaging, stationery, and brand collateral.',
    },
    details: {
      ar: 'إعداد ملفات الطباعة الاحترافية، الحقائب، العبوات، والهدايا المؤسسية بدقة ألوان وتنفيذ متقن.',
      en: 'Print-ready production files for packaging, corporate stationery, bags, and branded merchandise.',
    },
    explainers: [
      {
        step: '01',
        badge: { ar: 'التعريف', en: 'What It Is' },
        headline: {
          ar: 'تصميم وتجهيز المطبوعات التجارية والتغليف المؤسسي',
          en: 'Commercial print design, stationery & branded packaging',
        },
        body: {
          ar: 'إعداد البروشورات، البطاقات الشخصية، العبوات، الحقائب، والهدايا الترويجية بمعايير طباعة دقيقة.',
          en: 'Designing business cards, brochures, packaging, tote bags, and corporate gifts to print-house standards.',
        },
      },
      {
        step: '02',
        badge: { ar: 'لماذا تحتاجها؟', en: 'Why You Need It' },
        headline: {
          ar: 'انقل فخامة هويتك الرقمية إلى الواقع الملموس',
          en: 'Extend your digital luxury into tangible brand touchpoints',
        },
        body: {
          ar: 'المطبوعات المتقنة تترك انطباعاً ملموساً يدوم في الاجتماعات، الفعاليات، وعند تسليم الطلبات لعملائك.',
          en: 'High-craft physical collateral leaves a lasting impression in meetings, events, and client deliveries.',
        },
      },
      {
        step: '03',
        badge: { ar: 'النتيجة والمخرجات', en: 'What You Get' },
        headline: {
          ar: 'ملفات طباعة مضبوطة الألوان والمقاسات وجاهزة للتنفيذ',
          en: 'Press-ready CMYK files calibrated for zero print errors',
        },
        body: {
          ar: 'ملفات CMYK عالية الدقة مع هوامش القص (Bleed) والخطوط المحولة لتخرج الطباعة مطابقة للتصميم.',
          en: 'High-resolution CMYK PDFs with proper bleed, crop marks, and outlined typography ready for any press.',
        },
      },
    ],
  },
];

export const CREATIVE_DESIGN_TECH: TechCategory = {
  g: {
    ar: 'التصميم الجرافيكي والإبداعي',
    en: 'Graphic Design & Creative',
  },
  items: [
    ['Figma', 'figma'],
    ['Adobe Photoshop', 'photoshop'],
    ['Adobe Illustrator', 'illustrator'],
    ['Adobe After Effects', 'aftereffects'],
    ['Adobe XD', 'xd'],
    ['Canva', 'canva'],
  ],
};

export const PROCESS_STEPS: readonly ProcessStep[] = [
  {
    number: '01',
    icon: 'compass',
    title: {
      ar: 'الاستكشاف والتخطيط',
      en: 'Discovery & Strategy',
    },
    description: {
      ar: 'نفهم أهداف المشروع، الجمهور المستهدف، والمتطلبات التقنية بدقة قبل كتابة أي سطر برمجي.',
      en: 'Aligning on product goals, user flows, and technical scope before writing a single line of code.',
    },
  },
  {
    number: '02',
    icon: 'pen-tool',
    title: {
      ar: 'الهيكلة وتجربة المستخدم',
      en: 'Architecture & UI/UX',
    },
    description: {
      ar: 'تصميم واجهات واضحة وسريعة الاستجابة باللغتين العربية والإنجليزية مع بنية بيانات قابلة للتوسع.',
      en: 'Crafting clean bilingual interfaces and scalable system architecture tailored to your brand.',
    },
  },
  {
    number: '03',
    icon: 'cpu',
    title: {
      ar: 'التطوير والاختبار',
      en: 'Engineering & QA',
    },
    description: {
      ar: 'كتابة كود نظيف وحديث مع مراجعة الأداء، الأمان، والتوافق الكامل عبر الجوال وسطح المكتب.',
      en: 'Building with modern, type-safe tooling while validating performance, security, and responsiveness.',
    },
  },
  {
    number: '04',
    icon: 'rocket',
    title: {
      ar: 'الإطلاق والمتابعة',
      en: 'Launch & Support',
    },
    description: {
      ar: 'نشر المشروع على بيئة الإنتاج مع تسليم منظم ودعم فني يضمن استقرار التجربة بعد الإطلاق.',
      en: 'Deploying smoothly to production with clean handover and post-launch technical support.',
    },
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'timeline',
    question: {
      ar: 'كم يستغرق تنفيذ الموقع أو تطبيق الويب؟',
      en: 'How long does it take to build a website or web app?',
    },
    answer: {
      ar: 'تستغرق المواقع التعريفية عادةً من 7 إلى 14 يوم عمل، بينما تستغرق تطبيقات الويب ولوحات التحكم المخصصة من 3 إلى 6 أسابيع حسب حجم المزايا والتكاملات.',
      en: 'Company websites typically take 7–14 business days, while custom web apps and dashboards take 3–6 weeks depending on feature scope and integrations.',
    },
  },
  {
    id: 'ownership',
    question: {
      ar: 'هل أحصل على الكود المصدري وملكية المشروع كاملة؟',
      en: 'Do I receive the full source code and project ownership?',
    },
    answer: {
      ar: 'نعم بالتأكيد. بعد إتمام المشروع يتم تسليم الكود المصدري كاملاً عبر GitHub مع إعداد النشر على الاستضافة أو النطاق الخاص بك.',
      en: 'Yes. Upon completion, you receive full ownership of the source code via GitHub along with deployment setup on your hosting or custom domain.',
    },
  },
  {
    id: 'revisions',
    question: {
      ar: 'كيف تتم التعديلات والمراجعات أثناء التنفيذ؟',
      en: 'How are revisions and feedback handled during development?',
    },
    answer: {
      ar: 'أشاركك روابط معاينة مباشرة في كل مرحلة رئيسية، مع جولات مراجعة منظمة لضمان مطابقة النتيجة النهائية لتوقعاتك بالكامل.',
      en: 'You receive live preview links at each milestone with structured feedback rounds so the final product matches your expectations.',
    },
  },
  {
    id: 'payment',
    question: {
      ar: 'ما هي آلية البدء والدفعات المتبعة؟',
      en: 'What is the kickoff and payment process?',
    },
    answer: {
      ar: 'نبدأ باجتماع أو محادثة سريعة لتحديد النطاق والمدة والتكلفة، ثم تُقسّم الدفعات بوضوح على مراحل التنفيذ: دفعة بدء ودفعة عند التسليم النهائي.',
      en: 'We start with a quick scoping chat to lock timeline and pricing, then split payments transparently into kickoff and final delivery milestones.',
    },
  },
];

export const HOME_UI_COPY: Record<
  Lang,
  {
    availability: string;
    featuredDomain: string;
    expandDetails: string;
    collapseDetails: string;
    viewAllProjects: string;
    processTitle: string;
    processSubtitle: string;
    faqTitle: string;
    faqSubtitle: string;
    serviceOverviewLabel: string;
    close: string;
    hubEyebrow: string;
    hubTitle: string;
    hubSubtitle: string;
    hubActionHints: {
      start: string;
      whatsapp: string;
      instagram: string;
      contact: string;
    };
    waCardEyebrow: string;
    waCardTitle: string;
    waCardSubtitle: string;
    waCardNameLabel: string;
    waCardNamePlaceholder: string;
    waCardFieldLabel: string;
    waCardFieldPlaceholder: string;
    waCardDetailsLabel: string;
    waCardDetailsPlaceholder: string;
    waCardSubmit: string;
  }
> = {
  ar: {
    availability: 'متاح لمشاريع جديدة',
    featuredDomain: 'الركيزة الأساسية',
    expandDetails: 'عرض توضيح الخدمة',
    collapseDetails: 'إخفاء التفاصيل',
    viewAllProjects: 'عرض كل المشاريع',
    processTitle: 'كيف نعمل معاً؟',
    processSubtitle: 'منهجية واضحة تحوّل فكرتك إلى منتج رقمي جاهز للإطلاق.',
    faqTitle: 'الأسئلة الشائعة',
    faqSubtitle: 'إجابات سريعة حول آلية العمل، التسليم، والملكية.',
    serviceOverviewLabel: 'نظرة على الخدمة',
    close: 'إغلاق',
    hubEyebrow: 'بوابة الانطلاق لمشروعك القادم',
    hubTitle: 'لنحوّل فكرتك إلى حضور رقمي لا يُنسى',
    hubSubtitle:
      'سواء كنت تطلق موقعاً تعريفياً، تطبيق ويب متكامل، أو هوية بصرية متماسكة — اختر قناتك المفضلة لنبدأ التنفيذ.',
    hubActionHints: {
      start: 'خطوة سريعة لتفاصيل مشروعك',
      whatsapp: 'تواصل مباشر وسريع',
      instagram: 'تابع أحدث الأعمال والمنشورات',
      contact: 'البريد والروابط الكاملة',
    },
    waCardEyebrow: 'استشارة ومراسلة مباشرة',
    waCardTitle: 'عندك فكرة سريعة؟ أرسلها مباشرة عبر واتساب',
    waCardSubtitle:
      'املأ الحقول الثلاثة التالية ليُفتح معك واتساب برسالة منسّقة وجاهزة فوراً.',
    waCardNameLabel: 'الاسم',
    waCardNamePlaceholder: 'اسمك الكريم',
    waCardFieldLabel: 'مجال المشروع',
    waCardFieldPlaceholder: 'اختر المجال المناسب',
    waCardDetailsLabel: 'تفاصيل مختصرة عن مشروعك',
    waCardDetailsPlaceholder: 'اشرح فكرتك أو هدفك باختصار لنقدّم لك أنسب تصور...',
    waCardSubmit: 'إرسال التفاصيل عبر واتساب',
  },
  en: {
    availability: 'Available for new projects',
    featuredDomain: 'Core Pillar',
    expandDetails: 'View service overview',
    collapseDetails: 'Hide details',
    viewAllProjects: 'View all projects',
    processTitle: 'How I Work',
    processSubtitle:
      'A clear four-step workflow that takes your idea from concept to launch.',
    faqTitle: 'Frequently Asked Questions',
    faqSubtitle: 'Quick answers about timelines, deliverables, and ownership.',
    serviceOverviewLabel: 'Service Overview',
    close: 'Close',
    hubEyebrow: 'Launchpad for your next digital product',
    hubTitle: 'Let’s Turn Your Vision Into a Standout Digital Product',
    hubSubtitle:
      'Whether you need a flagship website, a custom web application, or cohesive brand craft — choose your preferred channel below.',
    hubActionHints: {
      start: 'Launch a tailored project brief',
      whatsapp: 'Fast direct conversation',
      instagram: 'Latest visuals & updates',
      contact: 'Email & full channels',
    },
    waCardEyebrow: 'Direct Project Inquiry',
    waCardTitle: 'Have a Quick Idea? Send a Structured WhatsApp Brief',
    waCardSubtitle:
      'Fill out the three fields below to launch WhatsApp with a cleanly formatted project brief.',
    waCardNameLabel: 'Your Name',
    waCardNamePlaceholder: 'Enter your full name',
    waCardFieldLabel: 'Project Field',
    waCardFieldPlaceholder: 'Choose a field',
    waCardDetailsLabel: 'Brief Idea',
    waCardDetailsPlaceholder:
      'Briefly share your goals, scope, or timeline...',
    waCardSubmit: 'Send Structured Brief on WhatsApp',
  },
};
