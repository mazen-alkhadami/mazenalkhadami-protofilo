import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Flame,
  Gift,
  Globe,
  Image,
  Layers,
  Layout,
  Link2,
  Lock,
  MessageCircle,
  Palette,
  Plus,
  Printer,
  RefreshCw,
  ShoppingBag,
  Sliders,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { usePortfolioData } from '../context/PortfolioDataContext';
import {
  ESTIMATOR_ADDONS,
  ESTIMATOR_BUDGET_POSTURES,
  ESTIMATOR_BUDGET_TRADEOFFS,
  ESTIMATOR_REVISIONS,
  ESTIMATOR_SERVICES,
  ESTIMATOR_STYLE_AXES,
  ESTIMATOR_TRACKS,
  ESTIMATOR_UI_COPY,
  ESTIMATOR_URGENCIES,
  OFFER_STORAGE_KEY,
  getStepsForTrack,
  mapLegacyDomainToTrackItem,
  type BudgetPostureId,
  type EstimatorIconName,
  type EstimatorQuestion,
  type EstimatorRevisionOption,
  type EstimatorUrgency,
  type ProjectTrackId,
} from '../data/estimatorConfig';
import { useToast } from './ui/Toast';

interface StartProjectModalProps {
  isOpen: boolean;
  initialDomainId: string | null;
  onClose: () => void;
}

const SERVICE_ICONS: Record<EstimatorIconName, typeof Globe> = {
  palette: Palette,
  sparkles: Sparkles,
  gift: Gift,
  printer: Printer,
  'bar-chart': BarChart3,
  layout: Layout,
  globe: Globe,
  'shopping-bag': ShoppingBag,
  layers: Layers,
  sliders: Sliders,
  smartphone: Smartphone,
  bot: Bot,
};

const DEFAULT_STYLE_VALUES: Record<string, number> = {
  tone: 50,
  era: 50,
  detail: 50,
  energy: 50,
};

const MAX_REFERENCE_LINKS = 5;
function getOrCreateOfferDeadline(hours: number): number {
  const safeHours = Math.max(1, hours);
  const durationMs = safeHours * 60 * 60 * 1000;
  const now = Date.now();
  try {
    const raw = localStorage.getItem(OFFER_STORAGE_KEY);
    if (raw) {
      if (raw.startsWith('{')) {
        const parsed = JSON.parse(raw) as { hours?: number; deadline?: number };
        if (
          parsed.hours === safeHours &&
          typeof parsed.deadline === 'number' &&
          Number.isFinite(parsed.deadline) &&
          parsed.deadline > now
        ) {
          return parsed.deadline;
        }
      }
    }
    const nextDeadline = now + durationMs;
    localStorage.setItem(
      OFFER_STORAGE_KEY,
      JSON.stringify({ hours: safeHours, deadline: nextDeadline }),
    );
    return nextDeadline;
  } catch {
    return now + durationMs;
  }
}

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

function formatSar(amount: number): string {
  return amount.toLocaleString('en-US');
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

export function StartProjectModal({
  isOpen,
  initialDomainId,
  onClose,
}: StartProjectModalProps) {
  const { lang, isRtl, t } = useLanguage();
  const { pricingItems, discountSettings, contactConfig } = usePortfolioData();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const ui = ESTIMATOR_UI_COPY[lang];

  const [step, setStep] = useState(0);
  const [activeTrack, setActiveTrack] = useState<ProjectTrackId>('programming');
  const [selectedServiceId, setSelectedServiceId] =
    useState<string>('company-website');
  const [selectedScopeId, setSelectedScopeId] = useState<string>('one-page');
  const [questionAnswers, setQuestionAnswers] = useState<
    Record<string, string[]>
  >({});
  const [revisionsId, setRevisionsId] =
    useState<EstimatorRevisionOption['id']>('two');
  const [urgencyId, setUrgencyId] =
    useState<EstimatorUrgency['id']>('standard');
  const [styleValues, setStyleValues] =
    useState<Record<string, number>>(DEFAULT_STYLE_VALUES);
  const [referenceLinks, setReferenceLinks] = useState<string[]>([]);
  const [referenceInput, setReferenceInput] = useState('');
  const [referenceNote, setReferenceNote] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [budgetPosture, setBudgetPosture] = useState<BudgetPostureId>('fits');
  const [targetBudgetSar, setTargetBudgetSar] = useState('');
  const [budgetTradeoffs, setBudgetTradeoffs] = useState<string[]>([]);
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [notes, setNotes] = useState('');
  const [trackChosen, setTrackChosen] = useState(false);
  const [serviceChosen, setServiceChosen] = useState(false);
  const [scopeChosen, setScopeChosen] = useState(false);
  const [revisionsChosen, setRevisionsChosen] = useState(false);
  const [urgencyChosen, setUrgencyChosen] = useState(false);
  const [budgetChosen, setBudgetChosen] = useState(false);
  const [offerDeadline, setOfferDeadline] = useState<number>(() =>
    getOrCreateOfferDeadline(discountSettings.hours),
  );
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    Math.max(0, offerDeadline - Date.now()),
  );

  // Sync deadline whenever live discount_hours changes from Neon
  useEffect(() => {
    const synced = getOrCreateOfferDeadline(discountSettings.hours);
    setOfferDeadline(synced);
    setRemainingMs(Math.max(0, synced - Date.now()));
  }, [discountSettings.hours]);

  // Live countdown ticker
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      if (offerDeadline <= now) {
        const next = getOrCreateOfferDeadline(discountSettings.hours);
        setOfferDeadline(next);
        setRemainingMs(Math.max(0, next - now));
      } else {
        setRemainingMs(offerDeadline - now);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [offerDeadline, discountSettings.hours]);

  useEffect(() => {
    if (!isOpen) return;
    const mapped = mapLegacyDomainToTrackItem(initialDomainId);
    setStep(mapped.startAtStep);
    setActiveTrack(mapped.track);
    setSelectedServiceId(mapped.serviceId);
    const srv = ESTIMATOR_SERVICES.find((s) => s.id === mapped.serviceId);
    if (srv) setSelectedScopeId(srv.scopes[0].id);
    setQuestionAnswers({});
    setRevisionsId('two');
    setUrgencyId('standard');
    setStyleValues(DEFAULT_STYLE_VALUES);
    setReferenceLinks([]);
    setReferenceInput('');
    setReferenceNote('');
    setSelectedAddons([]);
    setBudgetPosture('fits');
    setTargetBudgetSar('');
    setBudgetTradeoffs([]);
    setTrackChosen(mapped.startAtStep > 0);
    setServiceChosen(mapped.startAtStep > 0);
    setScopeChosen(false);
    setRevisionsChosen(false);
    setUrgencyChosen(false);
    setBudgetChosen(false);
  }, [isOpen, initialDomainId]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const activeSteps = useMemo(
    () => getStepsForTrack(activeTrack),
    [activeTrack],
  );
  const totalSteps = activeSteps.length;
  const safeStep = Math.min(step, totalSteps - 1);
  const currentStepId = activeSteps[safeStep];

  const mergedServices = useMemo(() => {
    if (pricingItems.length === 0) return ESTIMATOR_SERVICES;
    const byKey = new Map(
      pricingItems
        .filter((p) => p.group_key === 'service')
        .map((p) => [p.item_key, p]),
    );
    return ESTIMATOR_SERVICES.map((s) => {
      const liveItem = byKey.get(s.id);
      if (!liveItem) return s;
      return {
        ...s,
        title: {
          ar: liveItem.label_ar || s.title.ar,
          en: liveItem.label_en || s.title.en,
        },
        minSar: liveItem.price_min,
        maxSar: liveItem.price_max,
        minDays: liveItem.days_min,
        maxDays: liveItem.days_max,
      };
    });
  }, [pricingItems]);

  const mergedAddons = useMemo(() => {
    if (pricingItems.length === 0) return ESTIMATOR_ADDONS;
    const byKey = new Map(
      pricingItems
        .filter((p) => p.group_key === 'addon')
        .map((p) => [p.item_key, p]),
    );
    return ESTIMATOR_ADDONS.map((a) => {
      const liveItem = byKey.get(a.id);
      if (!liveItem) return a;
      return {
        ...a,
        label: {
          ar: liveItem.label_ar || a.label.ar,
          en: liveItem.label_en || a.label.en,
        },
        addSarMin: liveItem.price_min,
        addSarMax: liveItem.price_max,
        addDays: liveItem.days_max,
      };
    });
  }, [pricingItems]);

  const mergedRevisions = useMemo(() => {
    if (pricingItems.length === 0) return ESTIMATOR_REVISIONS;
    const byKey = new Map(
      pricingItems
        .filter((p) => p.group_key === 'revision')
        .map((p) => [p.item_key, p]),
    );
    return ESTIMATOR_REVISIONS.map((r) => {
      const liveItem = byKey.get(r.id);
      if (!liveItem) return r;
      return {
        ...r,
        label: {
          ar: liveItem.label_ar || r.label.ar,
          en: liveItem.label_en || r.label.en,
        },
        addSarMin: liveItem.price_min,
        addSarMax: liveItem.price_max,
        addDays: liveItem.days_max,
      };
    });
  }, [pricingItems]);

  const isDiscountActive =
    discountSettings.enabled && discountSettings.percent > 0;
  const effectiveDiscountRate = isDiscountActive
    ? discountSettings.percent / 100
    : 0;

  const trackServices = useMemo(
    () => mergedServices.filter((s) => s.track === activeTrack),
    [mergedServices, activeTrack],
  );

  const trackAddons = useMemo(
    () =>
      mergedAddons.filter(
        (a) => a.track === activeTrack || a.track === 'both',
      ),
    [mergedAddons, activeTrack],
  );

  const activeService =
    mergedServices.find((s) => s.id === selectedServiceId) ??
    trackServices[0];

  const activeScope =
    activeService.scopes.find((sc) => sc.id === selectedScopeId) ??
    activeService.scopes[0];

  const activeTrackMeta =
    ESTIMATOR_TRACKS.find((tr) => tr.id === activeTrack) ?? ESTIMATOR_TRACKS[0];

  const activeRevisions =
    mergedRevisions.find((r) => r.id === revisionsId) ??
    mergedRevisions[0];

  const activeUrgency =
    ESTIMATOR_URGENCIES.find((u) => u.id === urgencyId) ??
    ESTIMATOR_URGENCIES[1];

  const activeBudgetPosture =
    ESTIMATOR_BUDGET_POSTURES.find((b) => b.id === budgetPosture) ??
    ESTIMATOR_BUDGET_POSTURES[0];

  const detailsAQuestions = useMemo(
    () => activeService.questions.filter((q) => q.group === 'details-a'),
    [activeService],
  );

  const detailsBQuestions = useMemo(
    () => activeService.questions.filter((q) => q.group === 'details-b'),
    [activeService],
  );

  const handleSelectTrack = (nextTrack: ProjectTrackId) => {
    setActiveTrack(nextTrack);
    setTrackChosen(true);
    setServiceChosen(false);
    setScopeChosen(false);
    const firstInTrack = ESTIMATOR_SERVICES.find((s) => s.track === nextTrack);
    if (firstInTrack) {
      setSelectedServiceId(firstInTrack.id);
      setSelectedScopeId(firstInTrack.scopes[0].id);
    }
    setQuestionAnswers({});
    setSelectedAddons([]);
  };

  const handleSelectService = (srvId: string) => {
    setSelectedServiceId(srvId);
    setServiceChosen(true);
    setScopeChosen(false);
    const srv = ESTIMATOR_SERVICES.find((s) => s.id === srvId);
    if (srv) setSelectedScopeId(srv.scopes[0].id);
    setQuestionAnswers({});
  };

  const handleSelectAnswer = (question: EstimatorQuestion, optionId: string) => {
    setQuestionAnswers((prev) => {
      const current = prev[question.id] ?? [];
      if (question.multi) {
        const next = current.includes(optionId)
          ? current.filter((item) => item !== optionId)
          : [...current, optionId];
        return { ...prev, [question.id]: next };
      }
      return { ...prev, [question.id]: [optionId] };
    });
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const toggleTradeoff = (id: string) => {
    setBudgetTradeoffs((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleAddReferenceLink = () => {
    if (referenceLinks.length >= MAX_REFERENCE_LINKS) return;
    const normalized = normalizeUrl(referenceInput);
    if (!normalized) return;
    if (!referenceLinks.includes(normalized)) {
      setReferenceLinks((prev) => [...prev, normalized]);
    }
    setReferenceInput('');
  };

  const handleRemoveReferenceLink = (url: string) => {
    setReferenceLinks((prev) => prev.filter((item) => item !== url));
  };

  const describeStyleAxis = (
    axisId: string,
    startLabel: string,
    endLabel: string,
  ): string => {
    const val = styleValues[axisId] ?? 50;
    if (val >= 40 && val <= 60) {
      return `${startLabel} ↔ ${endLabel} (${ui.styleBalanced})`;
    }
    const favored = val < 40 ? startLabel : endLabel;
    const pct = val < 40 ? Math.round(((50 - val) / 50) * 100) : Math.round(((val - 50) / 50) * 100);
    return `${favored} (${pct}%)`;
  };

  const estimate = useMemo(() => {
    const questionTotals = activeService.questions.reduce(
      (acc, q) => {
        const chosenIds = questionAnswers[q.id] ?? [];
        if (chosenIds.length === 0) return acc;
        let qMin = 0;
        let qMax = 0;
        let qDays = 0;
        for (const chosenId of chosenIds) {
          const opt = q.options.find((o) => o.id === chosenId);
          if (!opt) continue;
          qMin += opt.addSarMin ?? 0;
          qMax += opt.addSarMax ?? 0;
          qDays += opt.addDays ?? 0;
        }
        return {
          min: acc.min + qMin,
          max: acc.max + qMax,
          days: acc.days + qDays,
        };
      },
      { min: 0, max: 0, days: 0 },
    );

    const revisionTotals =
      activeTrack === 'design'
        ? {
            min: activeRevisions.addSarMin,
            max: activeRevisions.addSarMax,
            days: activeRevisions.addDays,
          }
        : { min: 0, max: 0, days: 0 };

    const addonTotals = selectedAddons.reduce(
      (acc, id) => {
        const found = mergedAddons.find((a) => a.id === id);
        if (!found) return acc;
        return {
          min: acc.min + found.addSarMin,
          max: acc.max + found.addSarMax,
          days: acc.days + found.addDays,
        };
      },
      { min: 0, max: 0, days: 0 },
    );

    const scopedMin = activeService.minSar * activeScope.priceMultiplier;
    const scopedMax = activeService.maxSar * activeScope.priceMultiplier;

    const origMin =
      Math.round(
        ((scopedMin + questionTotals.min + revisionTotals.min + addonTotals.min) *
          activeUrgency.priceMultiplier) /
          50,
      ) * 50;
    const origMax =
      Math.round(
        ((scopedMax + questionTotals.max + revisionTotals.max + addonTotals.max) *
          activeUrgency.priceMultiplier) /
          50,
      ) * 50;

    const discMin = Math.round((origMin * (1 - effectiveDiscountRate)) / 50) * 50;
    const discMax = Math.round((origMax * (1 - effectiveDiscountRate)) / 50) * 50;

    const scopedMinDays = activeService.minDays * activeScope.daysMultiplier;
    const scopedMaxDays = activeService.maxDays * activeScope.daysMultiplier;
    const extraDays =
      questionTotals.days + revisionTotals.days + addonTotals.days;

    const minDays = Math.max(
      2,
      Math.round((scopedMinDays + extraDays * 0.7) * activeUrgency.daysMultiplier),
    );
    const maxDays = Math.max(
      minDays + 2,
      Math.round((scopedMaxDays + extraDays) * activeUrgency.daysMultiplier),
    );

    return { origMin, origMax, discMin, discMax, minDays, maxDays };
  }, [
    activeService,
    activeScope,
    activeTrack,
    activeRevisions,
    questionAnswers,
    selectedAddons,
    mergedAddons,
    effectiveDiscountRate,
    activeUrgency,
  ]);

  const formattedBrief = useMemo(() => {
    const separator = lang === 'ar' ? '، ' : ', ';
    const answerLines = activeService.questions
      .map((q) => {
        const chosenIds = questionAnswers[q.id] ?? [];
        if (chosenIds.length === 0) return null;
        const labels = chosenIds
          .map((id) => q.options.find((o) => o.id === id)?.label[lang])
          .filter(Boolean);
        if (labels.length === 0) return null;
        return `- ${q.prompt[lang]} ${labels.join(separator)}`;
      })
      .filter(Boolean) as string[];

    const addonNames = selectedAddons
      .map((id) => ESTIMATOR_ADDONS.find((a) => a.id === id)?.label[lang])
      .filter(Boolean)
      .join(' • ');

    const lines = [
      `*${t.hire}*`,
      `${ui.trackLabel}: ${activeTrackMeta.title[lang]}`,
      `${ui.serviceLabel}: ${activeService.title[lang]}`,
      `${ui.scaleLabel}: ${activeScope.label[lang]}`,
    ];

    if (answerLines.length > 0) {
      lines.push(`${ui.answersHeading}:`, ...answerLines);
    }

    if (activeTrack === 'design') {
      lines.push(`${ui.revisionsLabel}: ${activeRevisions.label[lang]}`);
      const styleLines = ESTIMATOR_STYLE_AXES.map(
        (axis) =>
          `- ${describeStyleAxis(
            axis.id,
            axis.startLabel[lang],
            axis.endLabel[lang],
          )}`,
      );
      lines.push(`${ui.styleLabel}:`, ...styleLines);
    }

    if (referenceLinks.length > 0) {
      lines.push(
        `${ui.referencesLabel}:`,
        ...referenceLinks.map((url) => `- ${url}`),
      );
    }

    if (referenceNote.trim()) {
      lines.push(`${ui.referenceTasteHeading}: ${referenceNote.trim()}`);
    }

    lines.push(
      `${ui.addonsLabel}: ${addonNames || ui.noneLabel}`,
      `${ui.urgencyLabel}: ${activeUrgency.label[lang]}`,
      `${ui.budgetLabel}: ${activeBudgetPosture.label[lang]}`,
    );

    if (budgetPosture === 'lower') {
      if (targetBudgetSar.trim()) {
        lines.push(
          `${ui.targetBudgetBriefLabel}: ${targetBudgetSar.trim()} ${ui.currencyUnit}`,
        );
      }
      if (budgetTradeoffs.length > 0) {
        const tradeoffNames = budgetTradeoffs
          .map(
            (id) =>
              ESTIMATOR_BUDGET_TRADEOFFS.find((tr) => tr.id === id)?.label[
                lang
              ],
          )
          .filter(Boolean)
          .join(separator);
        if (tradeoffNames) {
          lines.push(`${ui.tradeoffsBriefLabel}: ${tradeoffNames}`);
        }
      }
    }

    if (isDiscountActive) {
      const offerText =
        lang === 'ar'
          ? `تم تطبيق عرض خصم ${discountSettings.percent}% (${discountSettings.hours} ساعة)`
          : `${discountSettings.percent}% limited-time discount applied (${discountSettings.hours}h)`;
      lines.push(
        `${offerText} (${formatCountdown(remainingMs)})`,
        `${ui.originalPriceLabel}: ${formatSar(estimate.origMin)} – ${formatSar(
          estimate.origMax,
        )} ${ui.currencyUnit}`,
        `${ui.discountedPriceLabel}: ${formatSar(estimate.discMin)} – ${formatSar(
          estimate.discMax,
        )} ${ui.currencyUnit}`,
      );
    } else {
      const estimateLabel =
        lang === 'ar' ? 'التكلفة التقديرية' : 'Estimated Investment';
      lines.push(
        `${estimateLabel}: ${formatSar(estimate.discMin)} – ${formatSar(
          estimate.discMax,
        )} ${ui.currencyUnit}`,
      );
    }
    lines.push(
      `${ui.durationLabel}: ${estimate.minDays} – ${estimate.maxDays} ${ui.daysUnit}`,
    );

    if (clientName.trim()) {
      lines.push(`${ui.nameLabel}: ${clientName.trim()}`);
    }
    if (clientContact.trim()) {
      lines.push(`${ui.contactLabel}: ${clientContact.trim()}`);
    }
    if (clientCompany.trim()) {
      lines.push(`${ui.companyBriefLabel}: ${clientCompany.trim()}`);
    }
    if (notes.trim()) {
      lines.push(`${ui.notesLabel}: ${notes.trim()}`);
    }

    return lines.join('\n');
  }, [
    t.hire,
    ui,
    lang,
    activeTrackMeta,
    activeTrack,
    activeService,
    activeScope,
    activeRevisions,
    questionAnswers,
    styleValues,
    referenceLinks,
    referenceNote,
    selectedAddons,
    activeUrgency,
    activeBudgetPosture,
    budgetPosture,
    targetBudgetSar,
    budgetTradeoffs,
    isDiscountActive,
    discountSettings.percent,
    discountSettings.hours,
    remainingMs,
    estimate,
    clientName,
    clientContact,
    clientCompany,
    notes,
  ]);

  const handleCopyBrief = async () => {
    const ok = await copyText(formattedBrief);
    if (ok) {
      showToast(lang === 'ar' ? 'تم النسخ إلى الحافظة' : 'Copied to clipboard');
    }
  };

  const handleSendWhatsapp = () => {
    // Non-blocking lead capture to Neon CRM
    if (clientName.trim() && clientContact.trim()) {
      void fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({
          source: 'estimator',
          client_name: clientName.trim(),
          contact_info: clientContact.trim(),
          project_type: `${activeTrackMeta.title.ar} — ${activeService.title.ar}`,
          estimated_min: estimate.discMin,
          estimated_max: estimate.discMax,
          timeline: `${estimate.minDays}–${estimate.maxDays} يوم (${activeUrgency.label.ar})`,
          brief_json: {
            track: activeTrackMeta.title.ar,
            service: activeService.title.ar,
            scope: activeScope.label.ar,
            urgency: activeUrgency.label.ar,
            budget_posture: activeBudgetPosture.label.ar,
            company: clientCompany.trim() || undefined,
            references: referenceLinks,
          },
          message: formattedBrief,
        }),
      }).catch(() => {});
    }

    window.open(
      `https://wa.me/${contactConfig.whatsapp}?text=${encodeURIComponent(formattedBrief)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  const answeredAll = (qs: readonly EstimatorQuestion[]) =>
    qs.every((q) => (questionAnswers[q.id] ?? []).length > 0);

  let stepValid = true;
  switch (currentStepId) {
    case 'track':
      stepValid = trackChosen;
      break;
    case 'service':
      stepValid = serviceChosen;
      break;
    case 'scope':
      stepValid = scopeChosen;
      break;
    case 'details-a':
      stepValid = answeredAll(detailsAQuestions);
      break;
    case 'details-b':
      stepValid =
        answeredAll(detailsBQuestions) &&
        urgencyChosen &&
        (activeTrack !== 'design' || revisionsChosen);
      break;
    case 'addons-budget':
      stepValid = budgetChosen;
      break;
    case 'contact':
      stepValid =
        clientName.trim().length > 0 && clientContact.trim().length > 0;
      break;
    default:
      stepValid = true;
  }

  const progressPct = Math.round(((safeStep + 1) / totalSteps) * 100);
  const canSubmit =
    currentStepId !== 'contact' ||
    (clientName.trim().length > 0 && clientContact.trim().length > 0);
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;
  const NextIcon = isRtl ? ArrowLeft : ArrowRight;

  // Brand-polished selected vs unselected classes calibrated for Light & Dark modes
  const selectableCardCls = (active: boolean) =>
    active
      ? 'border-[#42D6B0] bg-[#42D6B0]/12 text-[#101820] ring-2 ring-[#42D6B0] shadow-[0_8px_22px_-8px_rgba(66,214,176,0.2),inset_0_1px_0_rgba(255,255,255,0.55)] dark:bg-[#42D6B0]/15 dark:text-[#F1F4F6]'
      : 'border-[#1D3444]/12 bg-[#F1F4F6]/70 text-[#101820] shadow-sm hover:shadow-lg hover:shadow-[#101820]/10 hover:border-[#42D6B0]/60 hover:bg-[#FFFFFF] dark:border-[#82939E]/25 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6] dark:hover:bg-[#1D3444]/85';

  const renderQuestionCard = (question: EstimatorQuestion, qIdx: number) => {
    const chosenIds = questionAnswers[question.id] ?? [];
    return (
      <div
        key={question.id}
        className="rounded-2xl border border-[#1D3444]/12 bg-[#F1F4F6]/70 p-4 dark:border-[#82939E]/25 dark:bg-[#1D3444]/45 sm:p-5"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#101820] dark:text-[#F1F4F6]">
            <span dir="ltr" className="font-mono text-xs text-[#42D6B0]">
              0{qIdx + 1}
            </span>
            <span>{question.prompt[lang]}</span>
          </div>
          {question.helperTip && (
            <span className="rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#1D3444] dark:text-[#42D6B0]">
              {question.helperTip[lang]}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {question.options.map((opt) => {
            const selected = chosenIds.includes(opt.id);
            return (
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                key={opt.id}
                type="button"
                onClick={() => handleSelectAnswer(question, opt.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all sm:text-sm ${selectableCardCls(
                  selected,
                )}`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center ${
                    question.multi ? 'rounded-md' : 'rounded-full'
                  } border ${
                    selected
                      ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                      : 'border-[#1D3444]/25 dark:border-[#82939E]/35'
                  }`}
                >
                  {selected && <Check className="h-2.5 w-2.5" />}
                </span>
                <span>{opt.label[lang]}</span>
                {opt.badge && (
                  <span className="rounded-full bg-[#101820] px-2 py-0.5 text-[10px] font-bold text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]">
                    {opt.badge[lang]}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={t.hire}
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#101820]/70 p-2.5 backdrop-blur-md sm:p-5"
        >
          <motion.div
            initial={
              reduceMotion ? { opacity: 1 } : { opacity: 0, y: 20, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.97 }
            }
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex max-h-[93vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#42D6B0]/40 bg-[#FFFFFF] text-[#101820] shadow-glass-hover dark:bg-[#101820] dark:text-[#F1F4F6]"
          >
            {/* Header + Top Animated Progress Bar */}
            <div className="border-b border-[#1D3444]/10 bg-[#F1F4F6]/65 px-5 pb-4 pt-5 dark:border-[#82939E]/20 dark:bg-[#1D3444]/40 sm:px-7">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs font-bold text-[#82939E]">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <span className="text-[#1D3444] dark:text-[#F1F4F6]">
                    {t.hire}
                  </span>
                  <span>•</span>
                  <span
                    dir="ltr"
                    className="rounded-md bg-[#42D6B0]/15 px-2 py-0.5 font-mono text-[#1D3444] dark:text-[#42D6B0]"
                  >
                    {safeStep + 1}/{totalSteps} ({progressPct}%)
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#1D3444]/15 bg-[#FFFFFF] text-[#1D3444] transition-colors hover:border-[#42D6B0] hover:text-[#101820] dark:border-[#82939E]/30 dark:bg-[#1D3444]/60 dark:text-[#F1F4F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1D3444]/10 dark:bg-[#82939E]/20">
                <motion.div
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[#1D3444] to-[#42D6B0] dark:from-[#42D6B0] dark:to-[#42D6B0]"
                />
              </div>
            </div>

            {/* Step Body */}
            <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7 sm:py-7">
              <div className="mb-6 text-center">
                <h2 className="text-xl font-black text-[#101820] dark:text-[#F1F4F6] sm:text-2xl">
                  {ui.stepCopy[currentStepId].title}
                </h2>
                <p className="mx-auto mt-1.5 max-w-xl text-xs text-[#82939E] sm:text-sm">
                  {ui.stepCopy[currentStepId].subtitle}
                  {!stepValid && currentStepId !== 'contact' && (
                    <span className="mt-2 flex items-center justify-center gap-1.5 font-semibold text-[#1D3444] dark:text-[#42D6B0]">
                      <Lock className="h-3 w-3" />
                      <span>{lang === 'ar' ? 'اختر خياراً للمتابعة' : 'Select an option to continue'}</span>
                    </span>
                  )}
                </p>
              </div>

              <AnimatePresence mode="wait">
                {/* STEP: TRACK SELECTION ONLY */}
                {currentStepId === 'track' && (
                  <motion.div
                    key="step-track"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {ESTIMATOR_TRACKS.map((tr) => {
                        const active = trackChosen && activeTrack === tr.id;
                        const Icon = tr.id === 'design' ? Palette : Code2;
                        return (
                          <motion.button
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.985 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                            key={tr.id}
                            type="button"
                            onClick={() => handleSelectTrack(tr.id)}
                            className={`flex flex-col items-center justify-center gap-3.5 rounded-3xl border p-7 text-center transition-all duration-200 sm:p-8 ${selectableCardCls(
                              active,
                            )}`}
                          >
                            <span
                              className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                                active
                                  ? 'border-[#42D6B0] bg-[#101820] text-[#42D6B0]'
                                  : 'border-[#1D3444]/15 bg-[#FFFFFF] text-[#1D3444] dark:border-[#82939E]/25 dark:bg-[#101820] dark:text-[#42D6B0]'
                              }`}
                            >
                              <Icon className="h-7 w-7" />
                            </span>
                            <div className="space-y-1.5">
                              <div className="text-lg font-black">
                                {tr.title[lang]}
                              </div>
                              <p className="text-xs leading-relaxed text-[#82939E] sm:text-sm">
                                {tr.subtitle[lang]}
                              </p>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-[#82939E]">
                      <span>{ui.quickWhatsappPrompt}</span>
                      <a
                        href={`https://wa.me/${contactConfig.whatsapp}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#1D3444] underline-offset-4 hover:underline dark:text-[#42D6B0]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#42D6B0]" />
                        <span>{ui.quickWhatsappLink}</span>
                      </a>
                    </div>
                  </motion.div>
                )}

                {/* STEP: CHOOSE SERVICE (ICON + TITLE + 1-LINE SUBTITLE ONLY, ZERO PRICES) */}
                {currentStepId === 'service' && (
                  <motion.div
                    key="step-service"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  >
                    {trackServices.map((srv) => {
                      const Icon = SERVICE_ICONS[srv.icon];
                      const active = serviceChosen && selectedServiceId === srv.id;
                      return (
                        <motion.button
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                          key={srv.id}
                          type="button"
                          onClick={() => handleSelectService(srv.id)}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-4 text-start transition-all ${selectableCardCls(
                            active,
                          )}`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                                active
                                  ? 'border-[#42D6B0] bg-[#101820] text-[#42D6B0]'
                                  : 'border-[#1D3444]/15 bg-[#FFFFFF] text-[#1D3444] dark:border-[#82939E]/25 dark:bg-[#101820] dark:text-[#42D6B0]'
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>
                            <div>
                              <div className="text-sm font-extrabold sm:text-base">
                                {srv.title[lang]}
                              </div>
                              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#82939E]">
                                {srv.subtitle[lang]}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              active
                                ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                : 'border-[#1D3444]/20 dark:border-[#82939E]/35'
                            }`}
                          >
                            {active && <Check className="h-3 w-3" />}
                          </span>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}

                {/* STEP: SERVICE FEATURES & SCOPE OPTIONS (ZERO INLINE PRICES) */}
                {currentStepId === 'scope' && (
                  <motion.div
                    key="step-scope"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    <div className="rounded-2xl border border-[#1D3444]/12 bg-[#F1F4F6]/80 p-5 dark:border-[#82939E]/25 dark:bg-[#1D3444]/55">
                      <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D3444] dark:text-[#42D6B0]">
                        <Sparkles className="h-3.5 w-3.5 text-[#42D6B0]" />
                        <span>
                          {ui.includedHeading} {activeService.title[lang]}
                        </span>
                      </div>
                      <ul className="space-y-2.5">
                        {activeService.included.map((item) => (
                          <li
                            key={item.en}
                            className="flex items-start gap-2.5 text-sm font-medium text-[#101820] dark:text-[#F1F4F6]"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#42D6B0]" />
                            <span>{item[lang]}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h3 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-[#1D3444] dark:text-[#42D6B0]">
                        {ui.scaleHeading}
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {activeService.scopes.map((sc) => {
                          const active = scopeChosen && activeScope.id === sc.id;
                          return (
                            <motion.button
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.985 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              key={sc.id}
                              type="button"
                              onClick={() => {
                                setSelectedScopeId(sc.id);
                                setScopeChosen(true);
                              }}
                              className={`flex flex-col justify-between rounded-2xl border p-4 text-start transition-all ${selectableCardCls(
                                active,
                              )}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-extrabold sm:text-sm">
                                  {sc.label[lang]}
                                </span>
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                    active
                                      ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                      : 'border-[#1D3444]/25 dark:border-[#82939E]/35'
                                  }`}
                                >
                                  {active && <Check className="h-2.5 w-2.5" />}
                                </span>
                              </div>
                              <p className="mt-2 text-[11px] leading-relaxed text-[#82939E]">
                                {sc.hint[lang]}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP: CORE PROJECT DETAILS & GOALS (2 CRISP QUESTIONS, ZERO INLINE PRICES) */}
                {currentStepId === 'details-a' && (
                  <motion.div
                    key="step-details-a"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    {detailsAQuestions.map((question, qIdx) =>
                      renderQuestionCard(question, qIdx),
                    )}
                  </motion.div>
                )}

                {/* STEP: READINESS, REVISIONS (DESIGN) & TIMELINE URGENCY (ZERO INLINE PRICES) */}
                {currentStepId === 'details-b' && (
                  <motion.div
                    key="step-details-b"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    {detailsBQuestions.map((question, qIdx) =>
                      renderQuestionCard(question, qIdx),
                    )}

                    {/* Revision rounds — Design track only */}
                    {activeTrack === 'design' && (
                      <div className="rounded-2xl border border-[#1D3444]/12 bg-[#F1F4F6]/70 p-4 dark:border-[#82939E]/25 dark:bg-[#1D3444]/45 sm:p-5">
                        <div className="mb-3 flex items-center gap-2 text-sm font-extrabold text-[#101820] dark:text-[#F1F4F6]">
                          <RefreshCw className="h-4 w-4 text-[#42D6B0]" />
                          <span>{ui.revisionsHeading}</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                          {ESTIMATOR_REVISIONS.map((rev) => {
                            const active = revisionsChosen && revisionsId === rev.id;
                            return (
                              <motion.button
                                whileHover={{ y: -2 }}
                                whileTap={{ scale: 0.985 }}
                                transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                                key={rev.id}
                                type="button"
                                onClick={() => {
                                  setRevisionsId(rev.id);
                                  setRevisionsChosen(true);
                                }}
                                className={`flex flex-col justify-between rounded-xl border p-3.5 text-start transition-all ${selectableCardCls(
                                  active,
                                )}`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold sm:text-sm">
                                    {rev.label[lang]}
                                  </span>
                                  <span
                                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                      active
                                        ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                        : 'border-[#1D3444]/25 dark:border-[#82939E]/35'
                                    }`}
                                  >
                                    {active && <Check className="h-2.5 w-2.5" />}
                                  </span>
                                </div>
                                <p className="mt-1.5 text-[11px] leading-relaxed text-[#82939E]">
                                  {rev.hint[lang]}
                                </p>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Delivery Timeline Urgency (3 levels, NO inline prices) */}
                    <div>
                      <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D3444] dark:text-[#42D6B0]">
                        <Clock className="h-3.5 w-3.5 text-[#42D6B0]" />
                        <span>{ui.urgencyHeading}</span>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {ESTIMATOR_URGENCIES.map((urg) => {
                          const active = urgencyChosen && urgencyId === urg.id;
                          return (
                            <motion.button
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.985 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              key={urg.id}
                              type="button"
                              onClick={() => {
                                setUrgencyId(urg.id);
                                setUrgencyChosen(true);
                              }}
                              className={`flex flex-col justify-between rounded-2xl border p-4 text-start transition-all ${selectableCardCls(
                                active,
                              )}`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold sm:text-sm">
                                  {urg.label[lang]}
                                </span>
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                    active
                                      ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                      : 'border-[#1D3444]/25 dark:border-[#82939E]/35'
                                  }`}
                                >
                                  {active && <Check className="h-2.5 w-2.5" />}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[11px] leading-relaxed text-[#82939E]">
                                {urg.subtitle[lang]}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP: VISUAL STYLE FINGERPRINT (DESIGN TRACK ONLY) */}
                {currentStepId === 'style' && (
                  <motion.div
                    key="step-style"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    {ESTIMATOR_STYLE_AXES.map((axis) => {
                      const val = styleValues[axis.id] ?? 50;
                      const isBalanced = val >= 40 && val <= 60;
                      const leaningLabel =
                        val < 40
                          ? axis.startLabel[lang]
                          : axis.endLabel[lang];

                      return (
                        <div
                          key={axis.id}
                          className="rounded-2xl border border-[#1D3444]/12 bg-[#F1F4F6]/70 p-4 dark:border-[#82939E]/25 dark:bg-[#1D3444]/45 sm:p-5"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold sm:text-sm">
                            <span
                              className={
                                val < 40
                                  ? 'text-[#1D3444] dark:text-[#42D6B0]'
                                  : 'text-[#101820] dark:text-[#F1F4F6]'
                              }
                            >
                              {axis.startLabel[lang]}
                            </span>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#42D6B0]/35 bg-[#FFFFFF] px-3 py-0.5 text-[11px] font-bold text-[#1D3444] dark:bg-[#101820] dark:text-[#42D6B0]">
                              <SlidersHorizontal className="h-3 w-3 text-[#42D6B0]" />
                              <span>
                                {isBalanced
                                  ? ui.styleBalanced
                                  : `${ui.styleCloserTo} ${leaningLabel}`}
                              </span>
                            </span>

                            <span
                              className={
                                val > 60
                                  ? 'text-[#1D3444] dark:text-[#42D6B0]'
                                  : 'text-[#101820] dark:text-[#F1F4F6]'
                              }
                            >
                              {axis.endLabel[lang]}
                            </span>
                          </div>

                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={val}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value);
                              setStyleValues((prev) => ({
                                ...prev,
                                [axis.id]: nextVal,
                              }));
                            }}
                            aria-label={`${axis.startLabel[lang]} - ${axis.endLabel[lang]}`}
                            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#1D3444]/15 accent-[#42D6B0] dark:bg-[#82939E]/30"
                          />
                        </div>
                      );
                    })}
                  </motion.div>
                )}

                {/* STEP: REFERENCES & INSPIRATION LINKS (OPTIONAL) */}
                {currentStepId === 'references' && (
                  <motion.div
                    key="step-references"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div className="rounded-2xl border border-[#1D3444]/12 bg-[#F1F4F6]/70 p-4 dark:border-[#82939E]/25 dark:bg-[#1D3444]/45 sm:p-5">
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 text-sm font-extrabold text-[#101820] dark:text-[#F1F4F6]">
                            <Link2 className="h-4 w-4 text-[#42D6B0]" />
                            <span>{ui.referencesLinksHeading}</span>
                          </div>
                          <p className="mt-0.5 text-xs text-[#82939E]">
                            {ui.referencesLinksSub}
                          </p>
                        </div>

                        <span
                          dir="ltr"
                          className="rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/12 px-2.5 py-0.5 font-mono text-xs font-bold text-[#1D3444] dark:text-[#42D6B0]"
                        >
                          {referenceLinks.length} / {MAX_REFERENCE_LINKS}
                        </span>
                      </div>

                      <div className="flex w-full flex-col gap-2.5 sm:flex-row sm:items-center">
                        <input
                          type="url"
                          dir="ltr"
                          value={referenceInput}
                          disabled={referenceLinks.length >= MAX_REFERENCE_LINKS}
                          onChange={(e) => setReferenceInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddReferenceLink();
                            }
                          }}
                          placeholder={ui.referencesPlaceholder}
                          className="h-11 w-full min-w-0 rounded-xl border border-[#1D3444]/15 bg-[#FFFFFF] px-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:outline-none disabled:opacity-50 dark:border-[#82939E]/30 dark:bg-[#101820] dark:text-[#F1F4F6] sm:flex-1"
                        />
                        <button
                          type="button"
                          onClick={handleAddReferenceLink}
                          disabled={
                            !referenceInput.trim() ||
                            referenceLinks.length >= MAX_REFERENCE_LINKS
                          }
                          className="inline-flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#101820] px-4 text-xs font-bold text-[#42D6B0] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-[#42D6B0] dark:text-[#101820] sm:w-auto sm:text-sm"
                        >
                          <Plus className="h-4 w-4" />
                          <span>{ui.addLinkButton}</span>
                        </button>
                      </div>

                      {referenceLinks.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {referenceLinks.map((url) => (
                            <span
                              key={url}
                              dir="ltr"
                              className="inline-flex max-w-full items-center gap-2 rounded-xl border border-[#42D6B0]/40 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#101820] dark:bg-[#101820] dark:text-[#F1F4F6]"
                            >
                              <Link2 className="h-3.5 w-3.5 shrink-0 text-[#42D6B0]" />
                              <span className="truncate">{url}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveReferenceLink(url)}
                                aria-label="Remove link"
                                className="rounded-full p-0.5 text-[#82939E] hover:text-[#101820] dark:hover:text-[#F1F4F6]"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <label className="block space-y-2 text-start">
                      <span className="block text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                        {ui.referenceTasteLabel}
                      </span>
                      <textarea
                        rows={3}
                        value={referenceNote}
                        onChange={(e) => setReferenceNote(e.target.value)}
                        placeholder={ui.referenceTastePlaceholder}
                        className="w-full rounded-2xl border border-[#1D3444]/15 bg-[#F1F4F6]/75 p-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/60 dark:text-[#F1F4F6]"
                      />
                    </label>

                    <div className="flex items-start gap-3 rounded-2xl border border-[#42D6B0]/30 bg-[#42D6B0]/10 p-4 text-xs leading-relaxed text-[#1D3444] dark:text-[#F1F4F6]">
                      <Image className="mt-0.5 h-4 w-4 shrink-0 text-[#42D6B0]" />
                      <span>{ui.referenceUploadNote}</span>
                    </div>
                  </motion.div>
                )}

                {/* STEP: OPTIONAL ADD-ONS, BUDGET FIT & 48H 20% SUMMARY CARD */}
                {currentStepId === 'addons-budget' && (
                  <motion.div
                    key="step-addons-budget"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    {/* Optional Add-ons (NO inline prices) */}
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#1D3444] dark:text-[#42D6B0]">
                          {ui.addonsHeading}
                        </h3>
                        <span className="rounded-full border border-[#42D6B0]/40 bg-[#42D6B0]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#1D3444] dark:text-[#42D6B0]">
                          {ui.optionalBadge}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        {trackAddons.map((addon) => {
                          const checked = selectedAddons.includes(addon.id);
                          return (
                            <motion.button
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.985 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              key={addon.id}
                              type="button"
                              onClick={() => toggleAddon(addon.id)}
                              title={addon.hint[lang]}
                              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${selectableCardCls(
                                checked,
                              )}`}
                            >
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                  checked
                                    ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                    : 'border-[#1D3444]/25 bg-[#FFFFFF] dark:border-[#82939E]/35 dark:bg-[#101820]'
                                }`}
                              >
                                {checked && <Check className="h-2.5 w-2.5" />}
                              </span>
                              <span>{addon.label[lang]}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Prominent #101820 SAR Summary Card */}
                    <div className="overflow-hidden rounded-3xl border border-[#42D6B0]/50 bg-[#101820] text-[#F1F4F6] shadow-emerald-glow">
                      {isDiscountActive && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#42D6B0]/25 bg-[#1D3444]/85 px-5 py-3">
                          <div className="flex items-center gap-2 text-xs font-extrabold text-[#42D6B0]">
                            <Flame className="h-4 w-4" />
                            <span>
                              {lang === 'ar'
                                ? `عرض لفترة محدودة — خصم ${discountSettings.percent}% خلال ${discountSettings.hours} ساعة`
                                : `Limited-Time Offer — ${discountSettings.percent}% OFF (${discountSettings.hours}h)`}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-[#F1F4F6]/75">{ui.endsIn}</span>
                            <span
                              dir="ltr"
                              className="rounded-lg border border-[#42D6B0]/35 bg-[#101820] px-2.5 py-0.5 font-mono font-black tabular-nums text-[#42D6B0]"
                            >
                              {formatCountdown(remainingMs)}
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-[#F1F4F6]/75">
                            <span>
                              {isDiscountActive
                                ? ui.discountedPriceLabel
                                : lang === 'ar'
                                  ? 'التكلفة التقديرية'
                                  : 'Estimated Investment'}
                            </span>
                            {isDiscountActive && (
                              <span className="rounded-full bg-[#42D6B0] px-2 py-0.5 text-[10px] font-black text-[#101820]">
                                {lang === 'ar'
                                  ? `وفر ${discountSettings.percent}%`
                                  : `SAVE ${discountSettings.percent}%`}
                              </span>
                            )}
                          </div>
                          <div
                            dir="ltr"
                            className="mt-1.5 text-2xl font-black text-[#42D6B0] sm:text-3xl"
                          >
                            {formatSar(estimate.discMin)} –{' '}
                            {formatSar(estimate.discMax)}{' '}
                            <span className="text-sm font-bold">
                              {ui.currencyUnit}
                            </span>
                          </div>
                          {isDiscountActive && (
                            <div
                              dir="ltr"
                              className="mt-1 text-xs text-[#82939E] line-through"
                            >
                              {ui.originalPriceLabel}:{' '}
                              {formatSar(estimate.origMin)} –{' '}
                              {formatSar(estimate.origMax)} {ui.currencyUnit}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col justify-center sm:border-s sm:border-[#42D6B0]/20 sm:ps-5">
                          <div className="text-xs text-[#F1F4F6]/75">
                            {ui.durationLabel}
                          </div>
                          <div className="mt-1.5 text-2xl font-black text-[#F1F4F6] sm:text-3xl">
                            <span dir="ltr">
                              {estimate.minDays} – {estimate.maxDays}
                            </span>{' '}
                            <span className="text-sm font-bold text-[#42D6B0]">
                              {ui.daysUnit}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="border-t border-[#42D6B0]/20 bg-[#1D3444]/40 px-5 py-2.5 text-center text-[11px] text-[#82939E]">
                        {ui.disclaimer}
                      </p>
                    </div>

                    {/* Budget Alignment Posture + Lower Budget Trade-offs */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#1D3444] dark:text-[#42D6B0]">
                        <Wallet className="h-3.5 w-3.5 text-[#42D6B0]" />
                        <span>{ui.budgetHeading}</span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {ESTIMATOR_BUDGET_POSTURES.map((posture) => {
                          const active = budgetChosen && budgetPosture === posture.id;
                          return (
                            <motion.button
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.985 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                              key={posture.id}
                              type="button"
                              onClick={() => {
                                setBudgetPosture(posture.id);
                                setBudgetChosen(true);
                              }}
                              className={`flex flex-col justify-between rounded-2xl border p-4 text-start transition-all ${selectableCardCls(
                                active,
                              )}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-xs font-extrabold sm:text-sm">
                                  {posture.label[lang]}
                                </span>
                                <span
                                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                    active
                                      ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                      : 'border-[#1D3444]/25 dark:border-[#82939E]/35'
                                  }`}
                                >
                                  {active && <Check className="h-2.5 w-2.5" />}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[11px] leading-relaxed text-[#82939E]">
                                {posture.hint[lang]}
                              </p>
                            </motion.button>
                          );
                        })}
                      </div>

                      <AnimatePresence>
                        {budgetPosture === 'lower' && (
                          <motion.div
                            initial={
                              reduceMotion
                                ? { opacity: 1 }
                                : { opacity: 0, height: 0 }
                            }
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={
                              reduceMotion
                                ? { opacity: 0 }
                                : { opacity: 0, height: 0 }
                            }
                            transition={{ duration: 0.22 }}
                            className="overflow-hidden"
                          >
                            <div className="space-y-4 rounded-2xl border border-[#42D6B0]/35 bg-[#F1F4F6]/80 p-4 dark:bg-[#1D3444]/55 sm:p-5">
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
                                <label className="block space-y-1.5 text-start">
                                  <span className="block text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                                    {ui.targetBudgetLabel}
                                  </span>
                                  <input
                                    type="number"
                                    min={0}
                                    dir="ltr"
                                    value={targetBudgetSar}
                                    onChange={(e) =>
                                      setTargetBudgetSar(e.target.value)
                                    }
                                    placeholder={ui.targetBudgetPlaceholder}
                                    className="h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#FFFFFF] px-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#101820] dark:text-[#F1F4F6]"
                                  />
                                </label>
                                <p className="text-xs leading-relaxed text-[#82939E]">
                                  {ui.targetBudgetTip}
                                </p>
                              </div>

                              <div>
                                <div className="mb-2 text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                                  {ui.tradeoffsPrompt}
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {ESTIMATOR_BUDGET_TRADEOFFS.map((tr) => {
                                    const picked = budgetTradeoffs.includes(
                                      tr.id,
                                    );
                                    return (
                                      <motion.button
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.985 }}
                                        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                                        key={tr.id}
                                        type="button"
                                        onClick={() => toggleTradeoff(tr.id)}
                                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${selectableCardCls(
                                          picked,
                                        )}`}
                                      >
                                        <span
                                          className={`flex h-4 w-4 items-center justify-center rounded-md border ${
                                            picked
                                              ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
                                              : 'border-[#1D3444]/25 dark:border-[#82939E]/35'
                                          }`}
                                        >
                                          {picked && (
                                            <Check className="h-2.5 w-2.5" />
                                          )}
                                        </span>
                                        <span>{tr.label[lang]}</span>
                                      </motion.button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                )}

                {/* STEP: CONTACT DETAILS & STRUCTURED BRIEF DISPATCH */}
                {currentStepId === 'contact' && (
                  <motion.div
                    key="step-contact"
                    initial={
                      reduceMotion ? false : { opacity: 0, x: isRtl ? -12 : 12 }
                    }
                    animate={{ opacity: 1, x: 0 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: isRtl ? 12 : -12 }
                    }
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <label className="block space-y-1.5 text-start">
                        <span className="block text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                          {ui.nameLabel} *
                        </span>
                        <input
                          type="text"
                          required
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          placeholder={ui.namePlaceholder}
                          className="h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/75 px-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/60 dark:text-[#F1F4F6]"
                        />
                      </label>

                      <label className="block space-y-1.5 text-start">
                        <span className="block text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                          {lang === 'ar'
                            ? 'رقم الواتساب / الجوال'
                            : 'WhatsApp / Mobile Number'}{' '}
                          *
                        </span>
                        <input
                          type="tel"
                          dir="ltr"
                          required
                          value={clientContact}
                          onChange={(e) => setClientContact(e.target.value)}
                          placeholder={
                            lang === 'ar'
                              ? '05xxxxxxxx أو +966...'
                              : '+966 5x xxx xxxx'
                          }
                          className="h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/75 px-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/60 dark:text-[#F1F4F6]"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <label className="block space-y-1.5 text-start">
                        <span className="flex items-center gap-1.5 text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                          <Building2 className="h-3.5 w-3.5 text-[#42D6B0]" />
                          <span>{ui.companyLabel}</span>
                        </span>
                        <input
                          type="text"
                          value={clientCompany}
                          onChange={(e) => setClientCompany(e.target.value)}
                          placeholder={ui.companyPlaceholder}
                          className="h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/75 px-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/60 dark:text-[#F1F4F6]"
                        />
                      </label>

                      <label className="block space-y-1.5 text-start">
                        <span className="block text-xs font-bold text-[#101820] dark:text-[#F1F4F6]">
                          {ui.notesLabel}
                        </span>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder={ui.notesPlaceholder}
                          className="h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/75 px-4 text-sm text-[#101820] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/60 dark:text-[#F1F4F6]"
                        />
                      </label>
                    </div>

                    <div className="rounded-2xl border border-[#42D6B0]/35 bg-[#101820] p-4 text-[#F1F4F6]">
                      <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#42D6B0]">
                        <span>{ui.briefTitle}</span>
                        <span dir="ltr">
                          {formatSar(estimate.discMin)}–
                          {formatSar(estimate.discMax)} {ui.currencyUnit}
                        </span>
                      </div>
                      <pre className="max-h-60 overflow-y-auto whitespace-pre-wrap font-sans-ar text-xs leading-relaxed text-[#F1F4F6]/85">
                        {formattedBrief}
                      </pre>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sticky Bottom Bar — Exclusive Live SAR Estimator (from Step 2 onward) + Back / Next */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1D3444]/10 bg-[#F1F4F6]/90 px-5 py-3.5 dark:border-[#82939E]/20 dark:bg-[#1D3444]/65 sm:px-7">
              {safeStep === 0 ? (
                <span className="text-xs font-semibold text-[#82939E]">
                  {ui.bottomPrompt}
                </span>
              ) : (
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  {isDiscountActive && (
                    <span className="rounded-md bg-[#101820] px-2 py-0.5 font-bold text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]">
                      -{discountSettings.percent}%
                    </span>
                  )}
                  <div className="leading-tight">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        dir="ltr"
                        className="font-black text-[#101820] dark:text-[#F1F4F6] sm:text-sm"
                      >
                        {formatSar(estimate.discMin)}–
                        {formatSar(estimate.discMax)} {ui.currencyUnit}
                      </span>
                      {isDiscountActive && (
                        <span
                          dir="ltr"
                          className="text-[11px] text-[#82939E] line-through"
                        >
                          {formatSar(estimate.origMin)}–
                          {formatSar(estimate.origMax)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-[#82939E]">
                      <span dir="ltr">
                        {estimate.minDays}–{estimate.maxDays} {ui.daysUnit}
                      </span>
                      {isDiscountActive && (
                        <>
                          <span>•</span>
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-[#1D3444] dark:text-[#42D6B0]"
                          >
                            {formatCountdown(remainingMs)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={safeStep === 0}
                  className="btn-glass-outline inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold disabled:pointer-events-none disabled:opacity-40 sm:text-sm"
                >
                  <BackIcon className="h-4 w-4" />
                  <span>{ui.back}</span>
                </button>

                {safeStep < totalSteps - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setStep((s) => Math.min(totalSteps - 1, s + 1))
                    }
                    disabled={!stepValid}
                    className="btn-emerald-glow inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-[0.45] disabled:hover:translate-y-0 sm:text-sm"
                  >
                    <span>{ui.next}</span>
                    <NextIcon className="h-4 w-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="btn-glass-outline inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold sm:text-sm"
                    >
                      <Copy className="h-3.5 w-3.5 text-[#42D6B0]" />
                      <span>{ui.copyBrief}</span>
                    </button>

                    <button
                      type="button"
                      disabled={!canSubmit}
                      onClick={handleSendWhatsapp}
                      className="btn-emerald-glow inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4 text-[#42D6B0] dark:text-[#101820]" />
                      <span>{ui.sendWhatsapp}</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
