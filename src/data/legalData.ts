import type { Lang, LocalizedText } from './portfolio';

export type LegalDocId = 'privacy' | 'terms' | 'refund';

export interface LegalSection {
  title: LocalizedText;
  body: LocalizedText;
}

export interface LegalDocument {
  id: LegalDocId;
  title: LocalizedText;
  subtitle: LocalizedText;
  updatedAt: LocalizedText;
  sections: readonly LegalSection[];
}

export const LEGAL_DOCUMENTS: Record<LegalDocId, LegalDocument> = {
  privacy: {
    id: 'privacy',
    title: { ar: 'سياسة الخصوصية', en: 'Privacy Policy' },
    subtitle: {
      ar: 'كيف نتعامل مع بياناتك التي تشاركها عند التواصل أو إرسال ملخص مشروعك.',
      en: 'How we handle the information you share when reaching out or submitting a project brief.',
    },
    updatedAt: { ar: 'آخر تحديث: ديسمبر 2026', en: 'Last updated: December 2026' },
    sections: [
      {
        title: { ar: '1. المعلومات التي تشاركها طوعاً', en: '1. Information You Voluntarily Share' },
        body: {
          ar: 'لا يجمع هذا الموقع أي بيانات شخصية في الخلفية أو ملفات تعريف تتبع إعلانية. البيانات الوحيدة التي تزودنا بها هي ما تكتبه بنفسك في نموذج التواصل أو أداة تقدير المشروع (الاسم، وسيلة التواصل، وتفاصيل المشروع) لإرساله عبر واتساب أو البريد الإلكتروني.',
          en: 'This portfolio does not collect background tracking analytics or advertising cookies. The only details processed are those you voluntarily type into the contact form or project estimator (name, contact method, and brief details) to send via WhatsApp or email.',
        },
      },
      {
        title: { ar: '2. التفضيلات المحلية في المتصفح', en: '2. Local Browser Preferences' },
        body: {
          ar: 'يتم حفظ تفضيلات اللغة (العربية/الإنجليزية)، المظهر (النهاري/الليلي)، ومؤقت العرض الخاص داخل ذاكرة المتصفح المحلية (localStorage) فقط لتحسين تجربتك دون إرسالها لأي طرف ثالث.',
          en: 'Language preference, Light/Dark theme selection, and the promotional countdown timer are stored solely in your browser’s localStorage to preserve your experience and are never shared with third parties.',
        },
      },
      {
        title: { ar: '3. سرية المشاريع وملفات العملاء', en: '3. Project Confidentiality' },
        body: {
          ar: 'تُعامل جميع أفكار المشاريع، الملفات المرجعية، وبيانات العملاء بسرية تامة ولا تُنشر أو تُشارك مع أي جهة خارجية دون موافقة صريحة مسبقة من العميل.',
          en: 'All project concepts, reference files, and client communications are treated with strict confidentiality and are never disclosed or showcased without explicit client permission.',
        },
      },
    ],
  },
  terms: {
    id: 'terms',
    title: { ar: 'الشروط والأحكام', en: 'Terms & Conditions' },
    subtitle: {
      ar: 'الإطار المهني المنظم لتنفيذ مشاريع التصميم والبرمجة وتسليمها.',
      en: 'Clear professional terms governing design and software development engagements.',
    },
    updatedAt: { ar: 'آخر تحديث: ديسمبر 2026', en: 'Last updated: December 2026' },
    sections: [
      {
        title: { ar: '1. نطاق العمل والتقديرات المبدئية', en: '1. Scope & Initial Estimates' },
        body: {
          ar: 'الأسعار والمدد المعروضة في أداة «ابدأ مشروعك» بالريال السعودي هي تقديرات مبدئية استرشادية. يُعتمد السعر والجدول الزمني النهائي بعد مراجعة المتطلبات الدقيقة والاتفاق المكتوب قبل بدء التنفيذ.',
          en: 'Estimated SAR budgets and timelines shown in the Start Your Project estimator are non-binding initial guidance. Final scope, pricing, and delivery dates are confirmed in writing before project kickoff.',
        },
      },
      {
        title: { ar: '2. المراجعات والتسليم على مراحل', en: '2. Milestones & Revision Rounds' },
        body: {
          ar: 'يُنفّذ كل مشروع عبر مراحل واضحة (التخطيط، التصميم، التطوير، الاختبار، الإطلاق) مع جولات مراجعة متفق عليها. أي متطلبات جديدة خارج النطاق المعتمد تُقيّم وتُضاف بموافقة الطرفين.',
          en: 'Projects proceed through transparent milestones with agreed revision rounds. Feature additions or scope expansions outside the confirmed brief are quoted and scheduled separately upon mutual approval.',
        },
      },
      {
        title: { ar: '3. الملكية الفكرية وتسليم الملفات', en: '3. Intellectual Property & Handover' },
        body: {
          ar: 'تنتقل ملكية الكود المصدري أو الملفات التصميمية النهائية كاملةً للعميل فور سداد كامل الدفعات المستحقة، مع احتفاظ المصمم والمطور بحق عرض المشروع في معرض الأعمال ما لم يُتفق على اتفاقية عدم إفصاح (NDA).',
          en: 'Full ownership of final source code or design deliverables transfers to the client upon final milestone settlement. Completed works may be showcased in the portfolio unless covered by a non-disclosure agreement.',
        },
      },
    ],
  },
  refund: {
    id: 'refund',
    title: { ar: 'سياسة الاسترجاع', en: 'Refund Policy' },
    subtitle: {
      ar: 'ضوابط واضحة وعادلة لحماية حقوق العميل واستمرارية التنفيذ.',
      en: 'Fair, transparent guidelines protecting both client investment and milestone work.',
    },
    updatedAt: { ar: 'آخر تحديث: ديسمبر 2026', en: 'Last updated: December 2026' },
    sections: [
      {
        title: { ar: '1. قبل بدء العمل الفعلي', en: '1. Prior to Work Commencement' },
        body: {
          ar: 'في حال طلب الإلغاء قبل بدء أي عمل تصميمي أو برمجي فعلي، يحق للعميل استرداد الدفعة المقدمة كاملةً خلال مدة أقصاها 7 أيام عمل بعد خصم أي رسوم تحويل بنكية إن وُجدت.',
          en: 'If a project is cancelled before any design or development work begins, the deposit is eligible for a 100% refund within 7 business days, minus any external payment/transfer fees if applicable.',
        },
      },
      {
        title: { ar: '2. أثناء مراحل التنفيذ', en: '2. During Active Milestones' },
        body: {
          ar: 'بعد بدء التنفيذ وتسليم المسودات أو المخرجات الأولية، تُحتسب قيمة المرحلة المنجزة فقط وفق ساعات العمل والمخرجات المسلمة، ويُرد أي رصيد متبقٍ من المبالغ المدفوعة للمراحل غير المنفذة.',
          en: 'Once work is underway and initial concepts or builds have been delivered, completed milestone effort is billed proportionally and any remaining balance for unstarted stages is refunded fairly.',
        },
      },
      {
        title: { ar: '3. بعد التسليم النهائي والاعتماد', en: '3. After Final Delivery & Approval' },
        body: {
          ar: 'بعد اعتماد النسخة النهائية وتسليم الملفات المصدرية أو رفع الموقع للإنتاج، لا تنطبق سياسة الاسترجاع، مع استمرار التزامنا الكامل بإصلاح أي أخطاء برمجية ناتجة عن التنفيذ خلال فترة الدعم المتفق عليها.',
          en: 'Once final deliverables, source code, or production deployments are approved and handed over, fees are non-refundable; however, post-launch bug fixes within the agreed support window remain fully covered.',
        },
      },
    ],
  },
};

export const LEGAL_UI_COPY: Record<
  Lang,
  {
    eyebrow: string;
    backHome: string;
  }
> = {
  ar: {
    eyebrow: 'الشفافية والالتزام المهني',
    backHome: 'العودة للرئيسية',
  },
  en: {
    eyebrow: 'Transparency & Professional Terms',
    backHome: 'Back to Home',
  },
};
