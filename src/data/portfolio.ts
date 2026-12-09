export type Lang = 'ar' | 'en';
export type Theme = 'light' | 'dark';
export type NavLinkId = 'home' | 'works' | 'dev-projects' | 'about' | 'contact';
export type PageRouteId =
  | 'home'
  | 'works'
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'refund';
export type NavRouteId = PageRouteId;
export type ServiceIconName = 'globe' | 'laptop' | 'blocks' | 'bot';

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface StatItem {
  n: string;
  ar: string;
  en: string;
}

export interface ProjectItem {
  name: string;
  ar: string;
  en: string;
  tags: string[];
  demo?: string;
  code?: string;
  status: LocalizedText;
  c1: string;
  c2: string;
  img?: string;
}

export interface ServiceItem {
  id: string;
  icon: ServiceIconName;
  ar: [title: string, description: string];
  en: [title: string, description: string];
  images: string[];
}

export interface ReviewItem {
  n: LocalizedText;
  r: LocalizedText;
  ar: string;
  en: string;
}

export type TechTuple = [name: string, slug: string];

export interface TechCategory {
  g: LocalizedText;
  items: TechTuple[];
}

export interface PortfolioConfig {
  email: string;
  phone: string;
  whatsapp: string;
  location: LocalizedText;
  instagram: string;
  instagramName: string;
  github: string;
  linkedin: string;
  photo: string;
  stats: StatItem[];
  projects: ProjectItem[];
}

export interface TranslationStrings {
  ftAbout: string;
  ftLinks: string;
  ftContact: string;
  rights: string;
  visT: string;
  visP: string;
  revT: string;
  revS: string;
  coreT: string;
  expT: string;
  expS: string;
  exploreBtn: string;
  contactMe: string;
  aboutPrevT: string;
  q1: string;
  a1: string;
  q2: string;
  a2: string;
  q3: string;
  a3: string;
  readMore: string;
  featT: string;
  featS: string;
  details: string;
  techT: string;
  techS: string;
  ctaT: string;
  ctaS: string;
  wa: string;
  reqBtn: string;
  reqTitle: string;
  type_service: string;
  type_work: string;
  type_inquiry: string;
  email: string;
  bandT: string;
  bandS: string;
  phoneP: string;
  emailP: string;
  detP: string;
  pickSvc: string;
  svc: string;
  det: string;
  home: string;
  works: string;
  devProjects: string;
  projects: string;
  services: string;
  about: string;
  skills: string;
  contact: string;
  privacy: string;
  terms: string;
  refund: string;
  role: string;
  tagline: string;
  viewWork: string;
  hire: string;
  projectsT: string;
  projectsS: string;
  demo: string;
  codeBtn: string;
  servicesT: string;
  servicesS: string;
  aboutT: string;
  aboutP: string;
  yrs: string;
  prj: string;
  cli: string;
  skillsT: string;
  skillsS: string;
  contactT: string;
  contactS: string;
  send: string;
  name: string;
  msg: string;
  mail: string;
  tel: string;
  ig: string;
  lang: string;
  waMsg: string;
}

export interface PrimaryNavItem {
  id: NavLinkId;
  route: 'home' | 'works' | 'about' | 'contact';
  hash: string;
  focusSection?: 'design' | 'dev';
  labelKey: 'home' | 'works' | 'devProjects' | 'about' | 'contact';
}

export const PRIMARY_NAV_ITEMS: readonly PrimaryNavItem[] = [
  { id: 'home', route: 'home', hash: '#/home', labelKey: 'home' },
  {
    id: 'works',
    route: 'works',
    hash: '#/works',
    focusSection: 'design',
    labelKey: 'works',
  },
  {
    id: 'dev-projects',
    route: 'works',
    hash: '#/works#dev',
    focusSection: 'dev',
    labelKey: 'devProjects',
  },
  { id: 'about', route: 'about', hash: '#/about', labelKey: 'about' },
  { id: 'contact', route: 'contact', hash: '#/contact', labelKey: 'contact' },
];

export const NAV_ROUTES: readonly PageRouteId[] = [
  'home',
  'works',
  'about',
  'contact',
];

export const CONFIG: PortfolioConfig = {
  email: 'Mazenalkhadami123@gmail.com',
  phone: '+967 779 628 873',
  whatsapp: '967779628873',
  location: {
    ar: 'اليمن - صنعاء، والسعودية - الرياض',
    en: "Sana'a, Yemen & Riyadh, Saudi Arabia",
  },
  instagram: 'https://www.instagram.com/l.i9iil',
  instagramName: '@l.i9iil',
  stats: [
    { n: '12+', ar: 'مشروعًا', en: 'Projects' },
    { n: '4', ar: 'سنوات خبرة', en: 'Years of experience' },
    { n: '14+', ar: 'عميلًا', en: 'Clients' },
    { n: '17', ar: 'تقنية وأداة', en: 'Technologies & tools' },
    { n: '124+', ar: 'زيارة للموقع', en: 'Site visits' },
  ],
  github: 'https://github.com/mazen-alkhadami',
  linkedin: 'https://www.linkedin.com/in/mazen-alkhadami-10b08828b',
  photo: '',
  projects: [
    {
      name: 'OSOS — أسس للمقاولات والديكور',
      ar: 'موقع إلكتروني تعريفي لشركة أسس للمقاولات والديكور، يعرض هوية الشركة ومجالات عملها وخدماتها بطريقة منظمة تساعد العملاء على التعرف على أعمالها والتواصل معها.',
      en: 'A company website for OSOS, presenting its contracting and interior design work, services, and company information in a clear format for prospective clients.',
      tags: ['Website Development', 'Construction', 'Interior Design', 'Arabic'],
      demo: 'https://osos-website.vercel.app/',
      code: 'https://github.com/mazen-alkhadami/osos-website',
      status: {
        ar: 'منشور — متاح للزيارة',
        en: 'Live — available to visit',
      },
      c1: '#1D3444',
      c2: '#42D6B0',
    },
    {
      name: 'YAWMI — نظام يومي للحضور',
      ar: 'نظام ويب لإدارة الحضور اليومي، يهدف إلى تنظيم تسجيل ومتابعة الحضور ضمن واجهة رقمية مخصصة.',
      en: 'A web-based daily attendance system designed to organize and track attendance through a dedicated digital interface.',
      tags: ['Web Application', 'Attendance System'],
      demo: 'https://yawmi-hri.vercel.app/',
      code: 'https://github.com/mazen-alkhadami/yawmi',
      status: {
        ar: 'منشور — متاح للزيارة',
        en: 'Live — available to visit',
      },
      c1: '#42D6B0',
      c2: '#1D3444',
    },
    {
      name: 'Trend Ad — ترنداد',
      ar: 'منصة ترنداد للدعاية والإعلان وتصميم المواقع الإلكترونية، تعرض خدمات المنصة ومجالات عملها عبر موقع إلكتروني مبني باستخدام Blogger.',
      en: 'Trend Ad, an advertising and website-design platform presenting its services and areas of work through a Blogger-powered website.',
      tags: ['Blogger', 'Advertising', 'Website Design'],
      demo: 'https://trend-ad.blogspot.com/',
      status: { ar: 'متاح للزيارة', en: 'Available to visit' },
      c1: '#1D3444',
      c2: '#42D6B0',
    },
    {
      name: 'Multi Creatives',
      ar: 'موقع ويب احترافي ثنائي اللغة لشركة Multi Creatives، يقدّم الشركة وخدماتها السبعة ويعرض أعمالها ومشاريعها، مع مدونة ونماذج تفاعلية لطلبات الخدمات وعروض الأسعار، وأدوات مخصصة للطباعة وتجربة استخدام قابلة للتثبيت كتطبيق PWA.',
      en: 'A professional bilingual website for Multi Creatives, showcasing the company, its seven service categories, portfolio, and projects. It includes a blog, interactive service and quotation request flows, print-focused tools, and an installable PWA experience.',
      tags: [
        'Next.js',
        'TypeScript',
        'React',
        'Tailwind CSS',
        'PWA',
        'Arabic & English',
        'Vercel',
      ],
      demo: 'https://multi-creative.vercel.app/',
      code: 'https://github.com/mazen-alkhadami/multi-creative',
      status: {
        ar: 'منشور — متاح للزيارة',
        en: 'Live — available to visit',
      },
      c1: '#42D6B0',
      c2: '#1D3444',
    },
    {
      name: 'BOOST POINT CO.',
      ar: 'موقع ويب احترافي ثنائي اللغة لشركة بوست بوينت، يعرّف بالشركة وخدماتها ويتيح للعملاء التواصل وطلب عروض الأسعار.',
      en: 'A professional bilingual website for Boost Point Co., presenting the company and its services with a work gallery and customer inquiry and quotation options.',
      tags: [
        'Next.js',
        'TypeScript',
        'Responsive Web',
        'Arabic & English',
        'Vercel',
      ],
      demo: 'https://boostpoint1.vercel.app/ar/',
      code: 'https://github.com/mazen-alkhadami/boostpoint1',
      status: {
        ar: 'منشور — متاح للزيارة',
        en: 'Live — available to visit',
      },
      c1: '#42D6B0',
      c2: '#1D3444',
    },
    {
      name: 'NEXORA DevHub',
      ar: 'تطبيق ويب متكامل لإدارة المشاريع والمهام للمطورين والمستقلين وصنّاع المنتجات الرقمية. يتضمن لوحة تحكم، مشاريع ومهام، لوحة Kanban بالسحب والإفلات، تقويماً، وملاحظات غنية، مع حسابات مستخدمين وحفظ للبيانات وصلاحيات وصول.',
      en: 'A full-stack project and task management app for developers, freelancers, and independent creators. Includes a dashboard, projects and tasks, drag-and-drop Kanban board, calendar, rich-text notes, authenticated accounts, persistent data, and server-side ownership checks.',
      tags: [
        'Next.js',
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Auth.js',
        'Prisma',
        'Neon PostgreSQL',
        'Vercel',
      ],
      demo: 'https://noxora-dev.vercel.app/login',
      code: 'https://github.com/mazen-alkhadami/nexora-dev',
      status: {
        ar: 'منشور — متاح للتجربة',
        en: 'Live — available to try',
      },
      c1: '#1D3444',
      c2: '#42D6B0',
    },
  ],
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'website-development',
    icon: 'globe',
    ar: [
      'تطوير المواقع الإلكترونية',
      'مواقع سريعة ومتجاوبة تقدّم خدماتك وتعرّف بعملك بوضوح.',
    ],
    en: [
      'Website Development',
      'Fast, responsive websites that present your work and services clearly.',
    ],
    images: [
      '/images/services/service-1-1.webp',
      '/images/services/service-1-2.webp',
      '/images/services/service-1-3.webp',
    ],
  },
  {
    id: 'web-app-development',
    icon: 'laptop',
    ar: [
      'تطوير تطبيقات الويب',
      'تطبيقات ويب تفاعلية بخصائص مخصصة ولوحات تحكم حسب الحاجة.',
    ],
    en: [
      'Web App Development',
      'Interactive web applications with custom features and dashboards.',
    ],
    images: [
      '/images/services/service-2-1.webp',
      '/images/services/service-2-2.webp',
      '/images/services/service-2-3.webp',
    ],
  },
  {
    id: 'software-systems',
    icon: 'blocks',
    ar: [
      'تطوير البرمجيات والأنظمة',
      'حلول برمجية مخصصة تساعد على تنظيم العمل وحل المشكلات.',
    ],
    en: [
      'Software & Systems Development',
      'Custom software solutions that organize workflows and solve real problems.',
    ],
    images: [
      '/images/services/service-3-1.webp',
      '/images/services/service-3-2.webp',
      '/images/services/service-3-3.webp',
    ],
  },
  {
    id: 'ai-automation',
    icon: 'bot',
    ar: [
      'الذكاء الاصطناعي والأتمتة',
      'حلول ذكية وأتمتة للمهام المتكررة وتوفير الوقت.',
    ],
    en: [
      'AI & Automation',
      'Smart solutions and automation for repetitive tasks and time savings.',
    ],
    images: [
      '/images/services/service-4-1.webp',
      '/images/services/service-4-2.webp',
      '/images/services/service-4-3.webp',
    ],
  },
];

export const EXTRA_SERVICE_IMAGES: readonly string[][] = [
  [
    '/images/services/service-5-1.webp',
    '/images/services/service-5-2.webp',
    '/images/services/service-5-3.webp',
  ],
  [
    '/images/services/service-6-1.webp',
    '/images/services/service-6-2.webp',
    '/images/services/service-6-3.webp',
  ],
];

export const REVIEWS: ReviewItem[] = [
  {
    n: { ar: 'رمزي عادل', en: 'Ramzi Adel' },
    r: { ar: 'عميل موثق', en: 'Verified Client' },
    ar: 'احترافية فخمة ما شاء الله',
    en: 'Remarkable professionalism, truly impressive work.',
  },
  {
    n: { ar: 'شركة بوست بوينت', en: 'Boost Point Co.' },
    r: { ar: 'عميل موثق', en: 'Verified Client' },
    ar: 'شغل نظيف بالموعد وشغل من القلب',
    en: 'Clean work delivered right on schedule and crafted with real care.',
  },
  {
    n: {
      ar: 'أسس للمقاولات العامة والديكور',
      en: 'Osos General Contracting & Decor',
    },
    r: { ar: 'عميل موثق', en: 'Verified Client' },
    ar: 'شغل ما كان متوقع شيء يبهر العقل، الشغل أحسن من اللي طلبت بألف مرة',
    en: 'Beyond all expectations—truly mind-blowing quality, a thousand times better than what we asked for.',
  },
];

export const TECH: TechCategory[] = [
  {
    g: { ar: 'تقنيات الويب', en: 'Web Technologies' },
    items: [
      ['HTML', 'html5'],
      ['CSS', 'css3'],
      ['JavaScript', 'javascript'],
      ['TypeScript', 'typescript'],
      ['React', 'react'],
      ['Next.js', 'nextjs'],
      ['Tailwind CSS', 'tailwindcss'],
    ],
  },
  {
    g: { ar: 'الخلفية وقواعد البيانات', en: 'Backend & Database' },
    items: [
      ['Node.js', 'nodejs'],
      ['Prisma ORM', 'prisma'],
      ['PostgreSQL', 'postgresql'],
      ['Auth.js', 'authjs'],
      ['Server Actions', 'nextjs'],
      ['Zod', 'zod'],
    ],
  },
  {
    g: { ar: 'الأدوات والمنصات', en: 'Tools & Platforms' },
    items: [
      ['Git', 'git'],
      ['GitHub', 'github'],
      ['npm', 'npm'],
      ['WordPress', 'wordpress'],
    ],
  },
];

export const TRANSLATIONS: Record<Lang, TranslationStrings> = {
  ar: {
    ftAbout:
      'مطور مواقع وبرمجيات، أركز على بناء حلول رقمية عملية وعالية الجودة.',
    ftLinks: 'روابط سريعة',
    ftContact: 'التواصل',
    rights: 'جميع الحقوق محفوظة',
    visT: 'رؤيتي',
    visP: 'أن أبني حلولًا رقمية عملية وعالية الجودة، تساعد على تحويل الأفكار إلى منتجات وتجارب تقنية واضحة وفعّالة.',
    revT: 'آراء العملاء',
    revS: 'آراء حقيقية لعملاء تشرفت بالعمل معهم.',
    coreT: 'المهارات الأساسية',
    expT: 'ماذا أقدم؟',
    expS: 'الخدمات اللي أنفذها لك من الفكرة إلى الإطلاق.',
    exploreBtn: 'استكشف مشاريعي',
    contactMe: 'تواصل معي',
    aboutPrevT: 'نبذة مختصرة',
    q1: 'من أنا؟',
    a1: 'مطور مواقع وبرمجيات، أركز على بناء حلول رقمية عملية وعالية الجودة.',
    q2: 'ماذا أعمل؟',
    a2: 'أطوّر مواقع إلكترونية وتطبيقات ويب وبرمجيات مخصصة تلبي احتياجات المشاريع.',
    q3: 'ما الذي أهتم بتطويره؟',
    a3: 'أهتم بتقنيات الويب والبرمجيات والذكاء الاصطناعي وأتمتة المهام.',
    readMore: 'اقرأ المزيد',
    featT: 'أبرز المشاريع',
    featS: 'مشاريعي الحالية في تطوير الويب والبرمجيات.',
    details: 'تفاصيل المشروع',
    techT: 'التقنيات',
    techS: 'اللغات والأدوات اللي أستخدمها في شغلي.',
    ctaT: 'جاهز نبدأ مشروعك؟',
    ctaS: 'ابدأ مشروعك أو راسلني مباشرة وأرد عليك بأسرع وقت.',
    wa: 'واتساب',
    reqBtn: 'ابدأ مشروعك',
    reqTitle: 'ابدأ مشروعك',
    type_service: 'ابدأ مشروعك',
    type_work: 'طلب عمل',
    type_inquiry: 'استفسار',
    email: 'أرسل بالإيميل',
    bandT: 'عندك مشروع؟',
    bandS: 'قدّم طلبك وأرد عليك بأسرع وقت.',
    phoneP: 'رقم جوالك',
    emailP: 'بريدك الإلكتروني',
    detP: 'تفاصيل الطلب',
    pickSvc: 'اختر الخدمة',
    svc: 'الخدمة',
    det: 'التفاصيل',
    home: 'الرئيسية',
    works: 'أعمالي',
    devProjects: 'مشاريعي البرمجية',
    projects: 'مشاريعي',
    services: 'خدماتي',
    about: 'من أنا',
    skills: 'المهارات',
    contact: 'تواصل معي',
    privacy: 'سياسة الخصوصية',
    terms: 'الشروط والأحكام',
    refund: 'سياسة الاسترجاع',
    role: 'مطور مواقع وبرمجيات 💻',
    tagline: 'أركز على بناء حلول رقمية عملية وعالية الجودة.',
    viewWork: 'شاهد أعمالي',
    hire: 'ابدأ مشروعك',
    projectsT: 'أعمالي',
    projectsS: 'مشاريع أعمل عليها وأطوّرها، مع توضيح حالة كل مشروع.',
    demo: 'عرض المشروع',
    codeBtn: 'عرض الكود',
    servicesT: 'خدماتي',
    servicesS:
      'حلول تطوير ويب وبرمجيات وذكاء اصطناعي تناسب احتياجات مشروعك.',
    aboutT: 'من أنا',
    aboutP:
      'مطور مواقع وبرمجيات، أركز على بناء حلول رقمية عملية وعالية الجودة.',
    yrs: 'سنوات خبرة',
    prj: 'مشروع',
    cli: 'عميل',
    skillsT: 'المهارات',
    skillsS: 'الأدوات والمجالات التي أعمل بها.',
    contactT: 'تواصل معي',
    contactS: 'لديك فكرة أو مشروع؟ تواصل معي لنناقش كيف يمكن تنفيذه.',
    send: 'أرسل عبر واتساب',
    name: 'اسمك',
    msg: 'رسالتك',
    mail: 'البريد الإلكتروني',
    tel: 'الجوال',
    ig: 'انستجرام',
    lang: 'EN',
    waMsg: 'مرحباً مازن، أنا ',
  },
  en: {
    ftAbout:
      'Web & Software Developer focused on building practical, high-quality digital solutions.',
    ftLinks: 'Quick links',
    ftContact: 'Contact',
    rights: 'All rights reserved',
    visT: 'My vision',
    visP: 'To build practical, high-quality digital solutions that turn ideas into clear, effective technology products and experiences.',
    revT: 'Client reviews',
    revS: 'Real feedback from clients I’ve had the pleasure of working with.',
    coreT: 'Core skills',
    expT: 'What I do',
    expS: 'What I deliver for you, from idea to launch.',
    exploreBtn: 'Explore my projects',
    contactMe: 'Contact me',
    aboutPrevT: 'A quick intro',
    q1: 'Who am I?',
    a1: 'A Web & Software Developer focused on building practical, high-quality digital solutions.',
    q2: 'What do I do?',
    a2: 'I develop websites, web applications, and custom software that meet project needs.',
    q3: 'What do I care about building?',
    a3: 'I’m interested in web technologies, software development, artificial intelligence, and task automation.',
    readMore: 'Read more',
    featT: 'Featured projects',
    featS: 'My current work in web and software development.',
    details: 'Project details',
    techT: 'Technologies',
    techS: 'The languages and tools I use in my work.',
    ctaT: 'Ready to start your project?',
    ctaS: 'Start a project or message me directly, and I’ll reply quickly.',
    wa: 'WhatsApp',
    reqBtn: 'Start a project',
    reqTitle: 'Start a project',
    type_service: 'Start a project',
    type_work: 'Work request',
    type_inquiry: 'Inquiry',
    email: 'Send by email',
    bandT: 'Got a project in mind?',
    bandS: 'Send your request and I’ll get back to you quickly.',
    phoneP: 'Your phone number',
    emailP: 'Your email',
    detP: 'Request details',
    pickSvc: 'Choose a service',
    svc: 'Service',
    det: 'Details',
    home: 'Home',
    works: 'Works',
    devProjects: 'Software Projects',
    projects: 'Projects',
    services: 'My services',
    about: 'About me',
    skills: 'Skills',
    contact: 'Contact me',
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    refund: 'Refund Policy',
    role: 'Web & Software Developer 💻',
    tagline: 'Building practical, high-quality digital solutions.',
    viewWork: 'View my work',
    hire: 'Start a project',
    projectsT: 'Projects',
    projectsS:
      'Projects I’m building and developing, with each project’s current status.',
    demo: 'View project',
    codeBtn: 'View code',
    servicesT: 'My services',
    servicesS:
      'Web development, software, and AI solutions shaped around your project needs.',
    aboutT: 'About me',
    aboutP:
      'A Web & Software Developer focused on building practical, high-quality digital solutions.',
    yrs: 'Years of experience',
    prj: 'Projects',
    cli: 'Clients',
    skillsT: 'Skills',
    skillsS: 'The tools and fields I work in.',
    contactT: 'Contact me',
    contactS:
      'Have an idea or a project? Get in touch and let’s discuss how to build it.',
    send: 'Send via WhatsApp',
    name: 'Your name',
    msg: 'Your message',
    mail: 'Email',
    tel: 'Phone',
    ig: 'Instagram',
    lang: 'عربي',
    waMsg: 'Hi Mazen, I’m ',
  },
};
