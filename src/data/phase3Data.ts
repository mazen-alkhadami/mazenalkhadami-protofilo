import type { Lang, LocalizedText, ProjectItem } from './portfolio';

export type DesignCategoryId =
  | 'social-media'
  | 'print-designs'
  | 'promo-gifts'
  | 'visual-identities';

export interface DesignSlideItem {
  id: string;
  title: LocalizedText;
  caption: LocalizedText;
  accentColors: readonly [string, string];
  /**
   * Drop a real image path (e.g. "/images/design/social-1.webp") here anytime.
   * When omitted, a branded visual mockup is rendered cleanly.
   */
  image?: string;
}

export interface DesignCarouselCategory {
  id: DesignCategoryId;
  label: LocalizedText;
  intro: { title: LocalizedText; description: LocalizedText };
  slides: readonly DesignSlideItem[];
}

export const DESIGN_CAROUSEL_CATEGORIES: readonly DesignCarouselCategory[] = [
  {
    id: 'social-media',
    label: { ar: 'بوستات سوشيال ميديا', en: 'Social Media Posts' },
    intro: {
      title: { ar: 'محتوى يوقف التمرير ويصنع التفاعل', en: 'Content That Stops the Scroll' },
      description: {
        ar: 'منشورات مصمّمة بعناية بتسلسل بصري واضح وطباعة عربية أنيقة، لتتحول متابعتك السريعة إلى اهتمام حقيقي بعلامتك.',
        en: 'Posts crafted with clear visual hierarchy and refined Arabic typography, turning a quick glance into genuine interest in your brand.',
      },
    },
    slides: [
      {
        id: 'sm-1',
        title: { ar: 'حملة إطلاق منتج رقمي', en: 'Digital Product Launch Carousel' },
        caption: {
          ar: 'تصميم سلسلة منشورات متناسقة لرفع التفاعل والوعي بالمنتج.',
          en: 'Cohesive carousel series crafted to drive engagement and product recall.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
      {
        id: 'sm-2',
        title: { ar: 'منشور تعريفي لخدمات الشركات', en: 'Corporate Service Spotlight' },
        caption: {
          ar: 'تكوين بصري يبرز القيمة التنافسية بوضوح وأناقة عربية.',
          en: 'Editorial visual layout highlighting service value with crisp Arabic typography.',
        },
        accentColors: ['#1D3444', '#42D6B0'],
      },
      {
        id: 'sm-3',
        title: { ar: 'تصميم عرض تسويقي موسمي', en: 'Seasonal Campaign Creative' },
        caption: {
          ar: 'توازن لوني وتباين واضح يوجّه العين مباشرة للعرض.',
          en: 'Balanced contrast and focal hierarchy guiding attention straight to the offer.',
        },
        accentColors: ['#101820', '#1D3444'],
      },
      {
        id: 'sm-4',
        title: { ar: 'قالب محتوى معرفي وتقني', en: 'Educational Tech Tip Grid' },
        caption: {
          ar: 'تنسيق منظم للمحتوى المعرفي يسهل قراءته ومشاركته.',
          en: 'Clean modular layout designed for effortless reading and saves.',
        },
        accentColors: ['#1D3444', '#101820'],
      },
      {
        id: 'sm-5',
        title: { ar: 'هوية متكاملة لحساب انستقرام', en: 'Instagram Brand Feed System' },
        caption: {
          ar: 'نظام شبكي موحد يحفظ اتساق الحساب عبر كل المنشورات.',
          en: 'Unified grid template keeping visual consistency across every post.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
    ],
  },
  {
    id: 'print-designs',
    label: { ar: 'تصاميم المطبوعات', en: 'Print Designs' },
    intro: {
      title: { ar: 'مطبوعات تُلمَس قبل أن تُقرأ', en: 'Print You Can Feel Before You Read' },
      description: {
        ar: 'من الملفات التعريفية إلى التغليف، كل قطعة مضبوطة بمعايير الطباعة لتخرج بنفس الدقة والفخامة التي صُمّمت بها.',
        en: 'From company profiles to packaging, every piece is press-calibrated so it lands with the same precision and polish it was designed with.',
      },
    },
    slides: [
      {
        id: 'pr-1',
        title: { ar: 'ملف تعريفي للشركات (Company Profile)', en: 'Corporate Company Profile' },
        caption: {
          ar: 'تصميم صفحات داخلية منظمة وجاهزة للطباعة الفاخرة.',
          en: 'Structured multi-page corporate profile calibrated for luxury printing.',
        },
        accentColors: ['#1D3444', '#101820'],
      },
      {
        id: 'pr-2',
        title: { ar: 'بروشور وكتالوج خدمات ثلاثي الطي', en: 'Tri-Fold Service Brochure' },
        caption: {
          ar: 'توزيع محتوى متقن بهوامش قص CMYK دقيقة.',
          en: 'Precision layout with calibrated CMYK profiles and clean bleed margins.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
      {
        id: 'pr-3',
        title: { ar: 'مجموعة القرطاسية والمراسلات الرسمية', en: 'Executive Stationery Suite' },
        caption: {
          ar: 'بطاقات أعمال، ورق رسمي، وأظرف بهوية موحدة.',
          en: 'Business cards, letterheads, and envelopes united under one brand system.',
        },
        accentColors: ['#1D3444', '#42D6B0'],
      },
      {
        id: 'pr-4',
        title: { ar: 'تغليف وعبوات منتجات تجارية', en: 'Commercial Product Packaging' },
        caption: {
          ar: 'خطوط قص (Die-line) دقيقة وتصميم يعكس فخامة المنتج.',
          en: 'Accurate die-line packaging artwork built to stand out on shelves.',
        },
        accentColors: ['#101820', '#1D3444'],
      },
      {
        id: 'pr-5',
        title: { ar: 'رول أب ولوحات معارض ومؤتمرات', en: 'Exhibition Roll-Up & Signage' },
        caption: {
          ar: 'تصاميم بمقاسات كبيرة واضحة القراءة عن بُعد.',
          en: 'Large-format exhibition graphics engineered for crisp long-range legibility.',
        },
        accentColors: ['#1D3444', '#42D6B0'],
      },
    ],
  },
  {
    id: 'promo-gifts',
    label: { ar: 'الهدايا الدعائية', en: 'Promotional Gifts' },
    intro: {
      title: { ar: 'هدايا تبقى في الذاكرة طويلاً', en: 'Gifts That Stay Memorable' },
      description: {
        ar: 'تصاميم مدروسة للأكواب والحقائب والعلب المؤسسية، تمنح شعارك حضوراً راقياً في يد عميلك كل يوم.',
        en: 'Considered artwork for mugs, bags, and corporate boxes that gives your logo a refined presence in your client’s hands every day.',
      },
    },
    slides: [
      {
        id: 'gf-1',
        title: { ar: 'أكياس وحقائب ورقية وقماشية فاخرة', en: 'Luxury Branded Tote & Paper Bags' },
        caption: {
          ar: 'تنفيذ بصري أنيق يظهر الشعار بثبات على الخامات المختلفة.',
          en: 'Refined logo placement and finishing tailored for retail and event bags.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
      {
        id: 'gf-2',
        title: { ar: 'أكواب ومجات مؤسسية مطبوعة', en: 'Custom Corporate Mugs & Tumblers' },
        caption: {
          ar: 'تصميم متوازن للطباعة الحرارية والليزر على الأكواب.',
          en: 'Precision wrap artwork balanced for sublimation and laser engraving.',
        },
        accentColors: ['#1D3444', '#101820'],
      },
      {
        id: 'gf-3',
        title: { ar: 'صندوق هدايا وتهنئة مؤسسي متكامل', en: 'Executive Gift Box Set' },
        caption: {
          ar: 'طقم هدايا متكامل يشمل العلبة، المفكرة، والقلم.',
          en: 'Coordinated unboxing kit covering rigid box, notebook, and pen branding.',
        },
        accentColors: ['#101820', '#1D3444'],
      },
      {
        id: 'gf-4',
        title: { ar: 'مفكرات وأقلام مكتب بشعار الشركة', en: 'Branded Notebooks & Desk Gear' },
        caption: {
          ar: 'لمسات هادئة تمنح الهدايا المكتبية حضوراً راقياً.',
          en: 'Minimal, understated branding that elevates everyday executive desk items.',
        },
        accentColors: ['#1D3444', '#42D6B0'],
      },
      {
        id: 'gf-5',
        title: { ar: 'دروع تكريم وبطاقات إهداء خاصة', en: 'Commemorative Shields & Cards' },
        caption: {
          ar: 'تصاميم تكريمية للفعاليات والمناسبات الرسمية للشركات.',
          en: 'Bespoke recognition shields and VIP cards crafted for corporate milestones.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
    ],
  },
  {
    id: 'visual-identities',
    label: { ar: 'الهويات البصرية', en: 'Visual Identities' },
    intro: {
      title: { ar: 'هوية تُعرَف من النظرة الأولى', en: 'An Identity Recognised at First Glance' },
      description: {
        ar: 'شعار وألوان وخطوط ونظام تطبيق متكامل، يمنح علامتك شخصية متّسقة وثقة تدوم عبر كل نقطة تواصل.',
        en: 'A complete logo, palette, typography, and application system that gives your brand a consistent character and lasting trust everywhere it appears.',
      },
    },
    slides: [
      {
        id: 'vi-1',
        title: { ar: 'شعار هندسي ونظام مونوغرام معماري', en: 'Architectural Monogram System' },
        caption: {
          ar: 'بناء الشعار على شبكات هندسية متزنة قابلة للتطبيق بأي مقاس.',
          en: 'Precision geometric monogram built on balanced proportions for any scale.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
      {
        id: 'vi-2',
        title: { ar: 'دليل الألوان والخطوط العربية والإنجليزية', en: 'Color & Bilingual Type Guidelines' },
        caption: {
          ar: 'تحديد لوحة الألوان الرسمية والخطوط لضمان توحيد الهوية.',
          en: 'Formal color palette and Arabic/English font pairing rules in one guide.',
        },
        accentColors: ['#1D3444', '#42D6B0'],
      },
      {
        id: 'vi-3',
        title: { ar: 'هوية متكاملة لشركة مقاولات وديكور', en: 'Contracting & Decor Brand Identity' },
        caption: {
          ar: 'شخصية بصرية رصينة تعكس الفخامة والدقة الهندسية.',
          en: 'Structured brand language conveying architectural trust and craftsmanship.',
        },
        accentColors: ['#101820', '#1D3444'],
      },
      {
        id: 'vi-4',
        title: { ar: 'هوية تقنية لمنتجات الويب والـ SaaS', en: 'Modern Tech & SaaS Visual System' },
        caption: {
          ar: 'رموز وأنماط واجهات حديثة تلائم التطبيقات الرقمية.',
          en: 'Crisp modern iconography and UI visual tokens tailored for digital products.',
        },
        accentColors: ['#1D3444', '#101820'],
      },
      {
        id: 'vi-5',
        title: { ar: 'تطبيقات الهوية الرقمية والمطبوعة', en: 'Digital & Print Brand Applications' },
        caption: {
          ar: 'معاينة حية للهوية عبر الشاشات، التوقيع الإلكتروني، والمطبوعات.',
          en: 'Real-world brand mockups spanning web screens, signatures, and print.',
        },
        accentColors: ['#101820', '#42D6B0'],
      },
    ],
  },
];

export type ProjectFilterId = 'all' | 'websites' | 'apps' | 'bilingual';

export interface ProjectFilterTab {
  id: ProjectFilterId;
  label: LocalizedText;
  matches: (project: ProjectItem) => boolean;
}

export const PROJECT_FILTER_CATEGORIES: readonly ProjectFilterTab[] = [
  {
    id: 'all',
    label: { ar: 'الكل', en: 'All' },
    matches: () => true,
  },
  {
    id: 'websites',
    label: { ar: 'مواقع الشركات والمنصات', en: 'Company Websites' },
    matches: (p) =>
      p.tags.some((tag) =>
        ['Website Development', 'Website Design', 'Responsive Web'].includes(
          tag,
        ),
      ),
  },
  {
    id: 'apps',
    label: { ar: 'تطبيقات الويب والأنظمة', en: 'Web Apps & Systems' },
    matches: (p) =>
      p.tags.some((tag) =>
        ['Web Application', 'Attendance System', 'Prisma', 'Auth.js'].includes(
          tag,
        ),
      ),
  },
  {
    id: 'bilingual',
    label: { ar: 'مشاريع ثنائية اللغة & Next.js', en: 'Bilingual & Next.js' },
    matches: (p) =>
      p.tags.some((tag) => ['Next.js', 'Arabic & English'].includes(tag)),
  },
];

export const PHASE3_UI_COPY: Record<
  Lang,
  {
    copiedToast: string;
    copyBtn: string;
    locationLabel: string;
    contact: {
      eyebrow: string;
      slaBadge: string;
      channelsTitle: string;
      channelsSubtitle: string;
      formTitle: string;
      formSubtitle: string;
      nameLabel: string;
      namePlaceholder: string;
      contactLabel: string;
      contactPlaceholder: string;
      domainLabel: string;
      generalOption: string;
      messageLabel: string;
      messagePlaceholder: string;
      sendWhatsapp: string;
      sendEmail: string;
      sentTitle: string;
      sentSubtitle: string;
      sendAnother: string;
      estimatorShortcutBadge: string;
      estimatorShortcutTitle: string;
      estimatorShortcutSubtitle: string;
      estimatorShortcutBtn: string;
    };
    works: {
      eyebrow: string;
      pageTitle: string;
      pageSubtitle: string;
      jumpDesign: string;
      jumpDev: string;
      designSectionEyebrow: string;
      designSectionTitle: string;
      designSectionSubtitle: string;
      clickToZoom: string;
      allCategoriesLabel: string;
      designsCountUnit: string;
      swipeHint: string;
      prevSlide: string;
      nextSlide: string;
      closeLightbox: string;
      devSectionEyebrow: string;
      devSectionTitle: string;
      devSectionSubtitle: string;
      emptyState: string;
      highlightsTitle: string;
      startSimilar: string;
      consultEyebrow: string;
      consultTitle: string;
      consultSubtitle: string;
      consultStartBtn: string;
      consultWhatsappBtn: string;
    };
    about: {
      eyebrow: string;
      pillarsTitle: string;
      pillarsSubtitle: string;
      techTitle: string;
      techSubtitle: string;
      partnerEyebrow: string;
      partnerTitle: string;
      partnerSubtitle: string;
      partnerPoints: readonly [string, string, string];
      partnerPrimaryBtn: string;
      partnerSecondaryBtn: string;
    };
  }
> = {
  ar: {
    copiedToast: 'تم النسخ إلى الحافظة',
    copyBtn: 'نسخ',
    locationLabel: 'الموقع',
    contact: {
      eyebrow: 'قنوات التواصل المباشر',
      slaBadge: 'متاح للمشاريع • الرد عادةً خلال أقل من 24 ساعة',
      channelsTitle: 'تواصل بالطريقة التي تفضلها',
      channelsSubtitle: 'نسخ سريع للبريد والرقم أو تواصل مباشر بضغطة واحدة.',
      formTitle: 'أرسل تفاصيل مشروعك',
      formSubtitle: 'اكتب رسالتك هنا وأرسلها فوراً عبر واتساب أو البريد الإلكتروني.',
      nameLabel: 'الاسم',
      namePlaceholder: 'اسمك الكريم',
      contactLabel: 'البريد الإلكتروني أو رقم الجوال',
      contactPlaceholder: 'example@email.com / +967...',
      domainLabel: 'مجال المشروع',
      generalOption: 'استفسار عام / تعاون',
      messageLabel: 'تفاصيل الرسالة',
      messagePlaceholder: 'حدثني عن فكرتك أو متطلباتك...',
      sendWhatsapp: 'إرسال عبر واتساب',
      sendEmail: 'إرسال بالإيميل',
      sentTitle: 'تم تجهيز رسالتك بنجاح',
      sentSubtitle:
        'تم فتح نافذة الإرسال بالتفاصيل المنسّقة. يمكنك إرسال رسالة أخرى في أي وقت.',
      sendAnother: 'إرسال رسالة جديدة',
      estimatorShortcutBadge: 'حاسبة التكلفة والمدة • خصم 20% لمدة 48 ساعة',
      estimatorShortcutTitle: 'تريد تقديراً فورياً لتكلفة مشروعك بالريال السعودي؟',
      estimatorShortcutSubtitle:
        'اختر نوع المشروع والمميزات في خطوات بسيطة واحصل على السعر التقديري ومدة التنفيذ فوراً.',
      estimatorShortcutBtn: 'افتح حاسبة المشروع التفاعلية',
    },
    works: {
      eyebrow: 'معرض الأعمال الشامل',
      pageTitle: 'أعمالي',
      pageSubtitle:
        'مختارات تجمع بين التصميم الإبداعي والهويات البصرية، والمشاريع البرمجية وتطبيقات الويب.',
      jumpDesign: 'قسم التصميم',
      jumpDev: 'قسم البرمجة والتطوير',
      designSectionEyebrow: '01 • التصميم والهوية البصرية',
      designSectionTitle: 'قسم التصميم والإبداع',
      designSectionSubtitle:
        'تصفّح أعمال السوشيال ميديا، المطبوعات، الهدايا الدعائية، والهويات البصرية.',
      clickToZoom: 'اضغط للتكبير والمعاينة الكاملة',
      allCategoriesLabel: 'الكل',
      designsCountUnit: 'تصاميم',
      swipeHint: 'اسحب أو استخدم الأسهم للتنقل',
      prevSlide: 'الشريحة السابقة',
      nextSlide: 'الشريحة التالية',
      closeLightbox: 'إغلاق المعاينة',
      devSectionEyebrow: '02 • هندسة الويب والأنظمة',
      devSectionTitle: 'قسم البرمجة والتطوير',
      devSectionSubtitle:
        'مواقع الشركات، تطبيقات الويب، والأنظمة البرمجية المنشورة والمتاحة للتجربة.',
      emptyState: 'لا توجد مشاريع مطابقة لهذا التصنيف حالياً.',
      highlightsTitle: 'مواصفات وتقنيات التنفيذ',
      startSimilar: 'ابدأ مشروعاً مشابهاً',
      consultEyebrow: 'استشارة سريعة مجانية',
      consultTitle: 'محتار من وين تبدأ؟ احجز استشارة سريعة لمشروعك',
      consultSubtitle:
        'نساعدك في تحديد المسار الأنسب، ترتيب الأولويات، واختيار الحل التصميمي أو البرمجي الذي يحقق أعلى عائد لفكرتك.',
      consultStartBtn: 'ابدأ مشروعك',
      consultWhatsappBtn: 'استشارة عبر واتساب',
    },
    about: {
      eyebrow: 'نبذة ورؤية هندسية',
      pillarsTitle: 'رحلتي ومنهجيتي في البناء',
      pillarsSubtitle: 'ثلاث ركائز تلخص كيف أتعامل مع كل منتج رقمي.',
      techTitle: 'الأدوات والتقنيات الإبداعية والبرمجية',
      techSubtitle: 'منظومة متكاملة تجمع هندسة الويب بالتصميم الجرافيكي.',
      partnerEyebrow: 'شراكة تقنية وإبداعية طويلة المدى',
      partnerTitle: 'تبحث عن شريك موثوق ينفّذ رؤيتك من الصفر حتى الإطلاق؟',
      partnerSubtitle:
        'أعمل مع الشركات ورواد الأعمال في اليمن والسعودية كذراع تقني وتصميمي يجمع بين النظرة الجمالية والانضباط الهندسي.',
      partnerPoints: [
        'التزام صارم بالمواعيد والجودة',
        'تواصل مباشر وشفافية كاملة',
        'تصميم وهندسة تحت سقف واحد',
      ],
      partnerPrimaryBtn: 'ابدأ مشروعك',
      partnerSecondaryBtn: 'تواصل معي',
    },
  },
  en: {
    copiedToast: 'Copied to clipboard',
    copyBtn: 'Copy',
    locationLabel: 'Location',
    contact: {
      eyebrow: 'Direct Contact Channels',
      slaBadge: 'Open for projects • Typical reply under 24 hours',
      channelsTitle: 'Reach Out Directly',
      channelsSubtitle: 'One-click copy for email & phone or launch your preferred app.',
      formTitle: 'Send a Direct Message',
      formSubtitle: 'Fill in your details to send immediately via WhatsApp or Email.',
      nameLabel: 'Your Name',
      namePlaceholder: 'Enter your full name',
      contactLabel: 'Email or Phone',
      contactPlaceholder: 'example@email.com / +967...',
      domainLabel: 'Project Domain',
      generalOption: 'General Inquiry / Collaboration',
      messageLabel: 'Your Message',
      messagePlaceholder: 'Tell me about your idea, scope, or timeline...',
      sendWhatsapp: 'Send via WhatsApp',
      sendEmail: 'Send via Email',
      sentTitle: 'Your Message Is Ready',
      sentSubtitle:
        'Your formatted message has been launched. Feel free to send another inquiry anytime.',
      sendAnother: 'Send Another Message',
      estimatorShortcutBadge: 'Live SAR Estimator • 48h 20% OFF Offer',
      estimatorShortcutTitle: 'Want an Instant SAR Cost & Timeline Estimate?',
      estimatorShortcutSubtitle:
        'Select your track and features in quick steps to unlock your discounted SAR range right away.',
      estimatorShortcutBtn: 'Open Interactive Project Estimator',
    },
    works: {
      eyebrow: 'Complete Portfolio',
      pageTitle: 'My Works',
      pageSubtitle:
        'A curated showcase uniting visual brand craft with full-stack web and software engineering.',
      jumpDesign: 'Design Section',
      jumpDev: 'Programming & Development',
      designSectionEyebrow: '01 • Design & Visual Craft',
      designSectionTitle: 'Design & Creative Works',
      designSectionSubtitle:
        'Explore social media posts, print designs, promotional gifts, and visual identities.',
      clickToZoom: 'Click to open full-screen preview',
      allCategoriesLabel: 'All',
      designsCountUnit: 'designs',
      swipeHint: 'Swipe or use arrows to browse',
      prevSlide: 'Previous slide',
      nextSlide: 'Next slide',
      closeLightbox: 'Close preview',
      devSectionEyebrow: '02 • Software & Web Engineering',
      devSectionTitle: 'Programming & Development',
      devSectionSubtitle:
        'Live company websites, web applications, and custom software platforms built for real impact.',
      emptyState: 'No projects match this filter right now.',
      highlightsTitle: 'Project Highlights & Tags',
      startSimilar: 'Start a Similar Project',
      consultEyebrow: 'Quick Free Consultation',
      consultTitle: 'Not Sure Where to Start? Book a Quick Consultation for Your Project',
      consultSubtitle:
        'Let’s map out your priorities and choose the exact design or engineering approach that delivers maximum value.',
      consultStartBtn: 'Start a project',
      consultWhatsappBtn: 'Consult via WhatsApp',
    },
    about: {
      eyebrow: 'Profile & Engineering Vision',
      pillarsTitle: 'Who I Am & How I Build',
      pillarsSubtitle: 'Three principles guiding every digital product I deliver.',
      techTitle: 'Development & Creative Stack',
      techSubtitle: 'A unified toolkit bridging software engineering and visual craft.',
      partnerEyebrow: 'Long-Term Creative & Technical Partnership',
      partnerTitle: 'Looking for a Reliable Partner From Zero to Production?',
      partnerSubtitle:
        'Working with founders and companies across Yemen and Saudi Arabia to unite luxury visual craft with resilient software engineering.',
      partnerPoints: [
        'Strict deadline & quality discipline',
        'Direct transparent communication',
        'Design & engineering under one roof',
      ],
      partnerPrimaryBtn: 'Start a project',
      partnerSecondaryBtn: 'Contact me',
    },
  },
};
