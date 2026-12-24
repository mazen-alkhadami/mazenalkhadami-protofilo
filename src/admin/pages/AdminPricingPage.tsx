import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Clock,
  Edit3,
  Eye,
  EyeOff,
  Flame,
  GripVertical,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  ESTIMATOR_ADDONS,
  ESTIMATOR_REVISIONS,
  ESTIMATOR_SERVICES,
} from '../../data/estimatorConfig';
import {
  adminApi,
  type AdminPricingItem,
  type AdminSiteSettings,
} from '../../lib/adminApi';
import { SlideOverDrawer } from '../components/ui/SlideOverDrawer';

interface AdminPricingPageProps {
  initialSettings: AdminSiteSettings | null;
  onSettingsSaved: (next: AdminSiteSettings) => void;
  onNotify: (msg: string, undoAction?: () => void) => void;
}

const GROUP_LABELS: Record<string, string> = {
  service: 'الخدمات الأساسية',
  addon: 'الإضافات الاختيارية',
  revision: 'باقات التعديلات',
};

function buildDefaultSeedItems(): Array<Omit<AdminPricingItem, 'id'>> {
  const items: Array<Omit<AdminPricingItem, 'id'>> = [];

  ESTIMATOR_SERVICES.forEach((s, idx) => {
    items.push({
      group_key: 'service',
      item_key: s.id,
      label_ar: s.title.ar,
      label_en: s.title.en,
      price_min: s.minSar,
      price_max: s.maxSar,
      days_min: s.minDays,
      days_max: s.maxDays,
      sort_order: idx,
      is_active: true,
    });
  });

  ESTIMATOR_ADDONS.forEach((a, idx) => {
    items.push({
      group_key: 'addon',
      item_key: a.id,
      label_ar: a.label.ar,
      label_en: a.label.en,
      price_min: a.addSarMin,
      price_max: a.addSarMax,
      days_min: a.addDays,
      days_max: a.addDays,
      sort_order: idx,
      is_active: true,
    });
  });

  ESTIMATOR_REVISIONS.forEach((r, idx) => {
    items.push({
      group_key: 'revision',
      item_key: r.id,
      label_ar: r.label.ar,
      label_en: r.label.en,
      price_min: r.addSarMin,
      price_max: r.addSarMax,
      days_min: r.addDays,
      days_max: r.addDays,
      sort_order: idx,
      is_active: true,
    });
  });

  return items;
}

function SortablePricingRow({
  item,
  onEdit,
  onToggleActive,
  onDelete,
}: {
  item: AdminPricingItem;
  onEdit: (item: AdminPricingItem) => void;
  onToggleActive: (item: AdminPricingItem) => void;
  onDelete: (item: AdminPricingItem) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#82939E]/20 bg-[#101820]/75 px-4 py-3 transition ${
        isDragging ? 'z-20 opacity-80 ring-2 ring-[#42D6B0]' : ''
      } ${!item.is_active ? 'opacity-55' : ''}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <button
          type="button"
          {...listeners}
          {...attributes}
          title="اسحب للترتيب"
          className="cursor-grab rounded-lg p-1.5 text-[#82939E] hover:bg-[#1D3444] hover:text-[#F1F4F6] active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="truncate text-sm font-bold text-[#F1F4F6]">
            {item.label_ar}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#82939E]">
            <span>{item.label_en}</span>
            <span className="font-mono text-[11px] text-[#42D6B0]">
              {item.item_key}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="text-end">
          <div dir="ltr" className="font-mono text-xs font-black text-[#42D6B0]">
            {item.price_min.toLocaleString('en-US')} –{' '}
            {item.price_max.toLocaleString('en-US')} SAR
          </div>
          <div className="flex items-center justify-end gap-1 text-[11px] text-[#82939E]">
            <Clock className="h-3 w-3" />
            <span>
              {item.days_min}–{item.days_max} أيام
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onToggleActive(item);
            }}
            title={item.is_active ? 'تعطيل' : 'تفعيل'}
            className="rounded-xl border border-[#82939E]/20 p-2 text-[#82939E] transition hover:border-[#42D6B0]/40 hover:text-[#42D6B0]"
          >
            {item.is_active ? (
              <Eye className="h-4 w-4 text-[#42D6B0]" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onEdit(item);
            }}
            title="تعديل"
            className="rounded-xl border border-[#82939E]/20 p-2 text-[#F1F4F6] transition hover:border-[#42D6B0]/40 hover:text-[#42D6B0]"
          >
            <Edit3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(item);
            }}
            title="حذف"
            className="rounded-xl border border-[#82939E]/20 p-2 text-[#82939E] transition hover:border-red-400/40 hover:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminPricingPage({
  initialSettings,
  onSettingsSaved,
  onNotify,
}: AdminPricingPageProps) {
  const [items, setItems] = useState<AdminPricingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  // Discount settings
  const [discountEnabled, setDiscountEnabled] = useState(
    initialSettings?.discount_enabled ?? true,
  );
  const [discountPercent, setDiscountPercent] = useState(
    initialSettings?.discount_percent ?? 20,
  );
  const [discountHours, setDiscountHours] = useState(
    initialSettings?.discount_hours ?? 48,
  );
  const [savingDiscount, setSavingDiscount] = useState(false);

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminPricingItem | null>(null);
  const [savingItem, setSavingItem] = useState(false);

  const [groupKey, setGroupKey] = useState('service');
  const [itemKey, setItemKey] = useState('');
  const [labelAr, setLabelAr] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [priceMin, setPriceMin] = useState(500);
  const [priceMax, setPriceMax] = useState(1200);
  const [daysMin, setDaysMin] = useState(3);
  const [daysMax, setDaysMax] = useState(7);
  const [isActive, setIsActive] = useState(true);

  const pendingDeletes = useRef<Map<string, number>>(new Map());

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  useEffect(() => {
    if (!initialSettings) return;
    setDiscountEnabled(initialSettings.discount_enabled);
    setDiscountPercent(initialSettings.discount_percent);
    setDiscountHours(initialSettings.discount_hours);
  }, [initialSettings]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getPricingItems();
      setItems(res.items);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل تحميل الأسعار');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const timers = pendingDeletes.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const groupedItems = useMemo(() => {
    const map = new Map<string, AdminPricingItem[]>();
    for (const item of items) {
      const list = map.get(item.group_key) ?? [];
      list.push(item);
      map.set(item.group_key, list);
    }
    return Array.from(map.entries());
  }, [items]);

  const handleSaveDiscount = async () => {
    setSavingDiscount(true);
    try {
      const res = await adminApi.updateSettings({
        discount_enabled: discountEnabled,
        discount_percent: Number(discountPercent),
        discount_hours: Number(discountHours),
      });
      onSettingsSaved(res.settings);
      onNotify('تم تحديث إعدادات العرض والخصم المؤقت');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل حفظ إعدادات العرض');
    } finally {
      setSavingDiscount(false);
    }
  };

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const res = await adminApi.seedPricingItems(buildDefaultSeedItems());
      setItems(res.items);
      onNotify('تمت تعبئة الأسعار الافتراضية بنجاح');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل تعبئة الأسعار');
    } finally {
      setSeeding(false);
    }
  };

  const openCreate = () => {
    setEditingItem(null);
    setGroupKey('service');
    setItemKey('');
    setLabelAr('');
    setLabelEn('');
    setPriceMin(500);
    setPriceMax(1200);
    setDaysMin(3);
    setDaysMax(7);
    setIsActive(true);
    setDrawerOpen(true);
  };

  const openEdit = (item: AdminPricingItem) => {
    setEditingItem(item);
    setGroupKey(item.group_key);
    setItemKey(item.item_key);
    setLabelAr(item.label_ar);
    setLabelEn(item.label_en);
    setPriceMin(item.price_min);
    setPriceMax(item.price_max);
    setDaysMin(item.days_min);
    setDaysMax(item.days_max);
    setIsActive(item.is_active);
    setDrawerOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingItem(true);
    try {
      if (editingItem) {
        const res = await adminApi.updatePricingItem({
          id: editingItem.id,
          group_key: groupKey,
          item_key: itemKey,
          label_ar: labelAr,
          label_en: labelEn,
          price_min: Number(priceMin),
          price_max: Number(priceMax),
          days_min: Number(daysMin),
          days_max: Number(daysMax),
          is_active: isActive,
        });
        setItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? res.item : i)),
        );
        onNotify('تم تحديث البند بنجاح');
      } else {
        const res = await adminApi.createPricingItem({
          group_key: groupKey,
          item_key: itemKey,
          label_ar: labelAr,
          label_en: labelEn,
          price_min: Number(priceMin),
          price_max: Number(priceMax),
          days_min: Number(daysMin),
          days_max: Number(daysMax),
          is_active: isActive,
        });
        setItems((prev) => [...prev, res.item]);
        onNotify('تمت إضافة بند التسعير بنجاح');
      }
      setDrawerOpen(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل حفظ البند');
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleActive = async (item: AdminPricingItem) => {
    const next = !item.is_active;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_active: next } : i)),
    );
    try {
      await adminApi.togglePricingActive(item.id, next);
      onNotify(next ? 'تم تفعيل البند' : 'تم إيقاف البند');
    } catch (err) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_active: item.is_active } : i,
        ),
      );
      onNotify(err instanceof Error ? err.message : 'فشل تغيير الحالة');
    }
  };

  const handleDelete = async (item: AdminPricingItem) => {
    const snapshot = [...items];
    setItems((prev) => prev.filter((i) => i.id !== item.id));

    try {
      await adminApi.deletePricingItem(item.id);
      onNotify(`تم حذف "${item.label_ar}"`, () => {
        void adminApi
          .createPricingItem({
            group_key: item.group_key,
            item_key: item.item_key,
            label_ar: item.label_ar,
            label_en: item.label_en,
            price_min: item.price_min,
            price_max: item.price_max,
            days_min: item.days_min,
            days_max: item.days_max,
            is_active: item.is_active,
          })
          .then((res) => {
            setItems((prev) => [...prev, res.item]);
            onNotify('تمت استعادة البند');
          })
          .catch(() => onNotify('تعذر التراجع عن الحذف'));
      });
    } catch (err) {
      setItems(snapshot);
      onNotify(err instanceof Error ? err.message : 'فشل حذف البند');
    }
  };

  const handleGroupDragEnd = async (
    group: string,
    event: DragEndEvent,
  ) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const groupList = items.filter((i) => i.group_key === group);
    const oldIdx = groupList.findIndex((i) => i.id === String(active.id));
    const newIdx = groupList.findIndex((i) => i.id === String(over.id));
    if (oldIdx < 0 || newIdx < 0) return;

    const reorderedGroup = arrayMove(groupList, oldIdx, newIdx).map(
      (item, idx) => ({ ...item, sort_order: idx }),
    );
    const others = items.filter((i) => i.group_key !== group);
    setItems([...others, ...reorderedGroup]);

    try {
      await adminApi.reorderPricingItems(
        reorderedGroup.map((i) => ({ id: i.id, sort_order: i.sort_order })),
      );
      onNotify('تم حفظ الترتيب');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل حفظ الترتيب');
    }
  };

  return (
    <div className="space-y-6">
      {/* Discount Offer Quick Card */}
      <div className="rounded-2xl border border-[#42D6B0]/30 bg-gradient-to-l from-[#1D3444]/80 to-[#101820] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#42D6B0]/15 text-[#42D6B0]">
              <Flame className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-base font-black text-[#F1F4F6]">
                العرض والخصم المؤقت في حاسبة الأسعار
              </h3>
              <p className="text-xs text-[#82939E]">
                يتحكم بالخصم المباشر وعداد الساعات داخل نافذة «ابدأ مشروعك»
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDiscountEnabled((v) => !v)}
            className={`rounded-full px-4 py-1.5 text-xs font-black transition ${
              discountEnabled
                ? 'bg-[#42D6B0] text-[#101820]'
                : 'border border-[#82939E]/30 bg-[#101820] text-[#82939E]'
            }`}
          >
            {discountEnabled ? 'العرض مفعّل' : 'العرض متوقف'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#82939E]">
              نسبة الخصم (%)
            </label>
            <input
              type="number"
              min={0}
              max={90}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value))}
              className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820]/80 px-3.5 py-2 text-sm font-bold text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#82939E]">
              مدة العداد (ساعات)
            </label>
            <input
              type="number"
              min={1}
              max={720}
              value={discountHours}
              onChange={(e) => setDiscountHours(Number(e.target.value))}
              className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820]/80 px-3.5 py-2 text-sm font-bold text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              type="button"
              disabled={savingDiscount}
              onClick={() => void handleSaveDiscount()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#42D6B0] px-4 py-2.5 text-xs font-black text-[#101820] transition hover:brightness-105 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {savingDiscount ? 'جاري الحفظ...' : 'حفظ إعدادات العرض'}
            </button>
          </div>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs font-bold text-[#82939E]">
          إجمالي البنود المسجلة:{' '}
          <span className="text-[#42D6B0]">{items.length}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedDefaults()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#42D6B0]/35 bg-[#1D3444]/60 px-4 py-2 text-xs font-bold text-[#42D6B0] transition hover:bg-[#1D3444] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {seeding ? 'جاري التعبئة...' : 'تعبئة الأسعار الافتراضية'}
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#42D6B0] px-4 py-2 text-xs font-black text-[#101820] transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            إضافة بند تسعير
          </button>
        </div>
      </div>

      {/* Grouped Pricing Lists */}
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-[#82939E]/15 bg-[#1D3444]/30" />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#82939E]/30 bg-[#1D3444]/25 p-10 text-center">
          <p className="mb-4 text-sm text-[#82939E]">
            لا توجد بنود تسعير في قاعدة البيانات بعد. اضغط «تعبئة الأسعار
            الافتراضية» لاستيراد باقات الحاسبة الحالية وتعديلها بسهولة.
          </p>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeedDefaults()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#42D6B0] px-5 py-2.5 text-xs font-black text-[#101820]"
          >
            <Sparkles className="h-4 w-4" />
            {seeding ? 'جاري التعبئة...' : 'تعبئة الأسعار الافتراضية'}
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedItems.map(([group, groupList]) => (
            <div
              key={group}
              className="rounded-2xl border border-[#82939E]/20 bg-[#1D3444]/35 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <h4 className="text-sm font-black text-[#F1F4F6]">
                  {GROUP_LABELS[group] ?? group}
                </h4>
                <span className="rounded-full bg-[#101820] px-2.5 py-0.5 text-xs font-bold text-[#42D6B0]">
                  {groupList.length}
                </span>
              </div>

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(e) => void handleGroupDragEnd(group, e)}
              >
                <SortableContext
                  items={groupList.map((i) => i.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2.5">
                    {groupList.map((item) => (
                      <SortablePricingRow
                        key={item.id}
                        item={item}
                        onEdit={openEdit}
                        onToggleActive={(i) => void handleToggleActive(i)}
                        onDelete={handleDelete}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Drawer */}
      <SlideOverDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingItem ? 'تعديل بند التسعير' : 'إضافة بند تسعير جديد'}
      >
        <form onSubmit={(e) => void handleSaveItem(e)} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                المجموعة (group_key)
              </label>
              <select
                value={groupKey}
                onChange={(e) => setGroupKey(e.target.value)}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              >
                <option value="service">الخدمات الأساسية (service)</option>
                <option value="addon">الإضافات (addon)</option>
                <option value="revision">التعديلات (revision)</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                المعرّف البرمجي (item_key)
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={itemKey}
                onChange={(e) => setItemKey(e.target.value)}
                placeholder="e.g. landing-page"
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 font-mono text-xs text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                الاسم بالعربية
              </label>
              <input
                type="text"
                required
                value={labelAr}
                onChange={(e) => setLabelAr(e.target.value)}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                الاسم بالإنجليزية
              </label>
              <input
                type="text"
                required
                dir="ltr"
                value={labelEn}
                onChange={(e) => setLabelEn(e.target.value)}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                الحد الأدنى (ر.س)
              </label>
              <input
                type="number"
                min={0}
                required
                value={priceMin}
                onChange={(e) => setPriceMin(Number(e.target.value))}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs font-bold text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                الحد الأعلى (ر.س)
              </label>
              <input
                type="number"
                min={0}
                required
                value={priceMax}
                onChange={(e) => setPriceMax(Number(e.target.value))}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs font-bold text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                أقل مدة (أيام)
              </label>
              <input
                type="number"
                min={0}
                required
                value={daysMin}
                onChange={(e) => setDaysMin(Number(e.target.value))}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs font-bold text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#82939E]">
                أقصى مدة (أيام)
              </label>
              <input
                type="number"
                min={0}
                required
                value={daysMax}
                onChange={(e) => setDaysMax(Number(e.target.value))}
                className="w-full rounded-xl border border-[#82939E]/25 bg-[#101820] px-3 py-2.5 text-xs font-bold text-[#F1F4F6] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 pt-1 text-xs font-bold text-[#F1F4F6]">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-[#42D6B0]"
            />
            مفعّل في الحاسبة العامة
          </label>

          <button
            type="submit"
            disabled={savingItem}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#42D6B0] px-4 py-3 text-xs font-black text-[#101820] transition hover:brightness-105 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {savingItem ? 'جاري الحفظ...' : 'حفظ البند'}
          </button>
        </form>
      </SlideOverDrawer>
    </div>
  );
}
