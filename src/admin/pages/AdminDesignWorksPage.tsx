import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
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
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Download,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import { DEFAULT_DESIGN_CATEGORY_DEFS } from '../../context/PortfolioDataContext';
import { DESIGN_CAROUSEL_CATEGORIES, type DesignCategoryId } from '../../data/phase3Data';
import {
  adminApi,
  type AdminDesignWork,
  type CategoryDef,
  type DesignWorkCategory,
} from '../../lib/adminApi';
import { CategoryManagerDrawer } from '../components/CategoryManagerDrawer';
import { SlideOverDrawer } from '../components/ui/SlideOverDrawer';
import { SmartDropzone } from '../components/ui/SmartDropzone';

interface AdminDesignWorksPageProps {
  onNotify: (message: string, onUndo?: () => void) => void;
  onCountsChanged: () => void;
}

const CAROUSEL_TO_DB_CATEGORY: Record<DesignCategoryId, DesignWorkCategory> = {
  'social-media': 'social',
  'print-designs': 'print',
  'promo-gifts': 'gifts',
  'visual-identities': 'identity',
};

function SortableDesignCard({
  item,
  categoryLabel,
  onTogglePublish,
  onEdit,
  onDelete,
}: {
  item: AdminDesignWork;
  categoryLabel: string;
  onTogglePublish: (item: AdminDesignWork) => void;
  onEdit: (item: AdminDesignWork) => void;
  onDelete: (item: AdminDesignWork) => void;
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
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-[#FFFFFF] transition-shadow dark:bg-[#1D3444]/60 ${
        isDragging
          ? 'z-20 border-[#42D6B0] ring-2 ring-[#42D6B0] shadow-emerald-glow'
          : 'border-[#1D3444]/12 hover:border-[#42D6B0]/60 dark:border-[#82939E]/20'
      }`}
    >
      {/* Natural Aspect-Ratio Stage */}
      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-[#F1F4F6] p-3 dark:bg-[#101820]">
        <img
          src={item.image_url}
          alt={item.title_ar}
          className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
        />

        {/* Drag Handle */}
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="سحب لإعادة الترتيب"
          className="absolute start-2.5 top-2.5 inline-flex h-8 w-8 cursor-grab items-center justify-center rounded-lg border border-[#82939E]/25 bg-[#101820]/80 text-[#F1F4F6] active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <span className="absolute end-2.5 top-2.5 rounded-full bg-[#101820]/85 px-2.5 py-0.5 text-[10px] font-bold text-[#42D6B0]">
          {categoryLabel}
        </span>
      </div>

      {/* Info & Actions */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <div className="line-clamp-1 text-sm font-extrabold">
            {item.title_ar}
          </div>
          <div dir="ltr" className="line-clamp-1 text-xs text-[#82939E]">
            {item.title_en}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#82939E]/15 pt-3">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePublish(item);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
              item.is_published
                ? 'bg-[#42D6B0]/15 text-[#1D3444] dark:text-[#42D6B0]'
                : 'bg-[#82939E]/15 text-[#82939E]'
            }`}
          >
            {item.is_published ? (
              <Eye className="h-3.5 w-3.5" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" />
            )}
            <span>{item.is_published ? 'منشور' : 'مخفي'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onEdit(item);
              }}
              aria-label="تعديل"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#82939E]/25 text-[#82939E] hover:border-[#42D6B0] hover:text-[#42D6B0]"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(item);
              }}
              aria-label="حذف"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#82939E]/25 text-[#82939E] hover:border-red-400/60 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminDesignWorksPage({
  onNotify,
  onCountsChanged,
}: AdminDesignWorksPageProps) {
  const [items, setItems] = useState<AdminDesignWork[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>([
    ...DEFAULT_DESIGN_CATEGORY_DEFS,
  ]);
  const [catManagerOpen, setCatManagerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | DesignWorkCategory>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminDesignWork | null>(null);
  const [category, setCategory] = useState<DesignWorkCategory>('social');
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [publicId, setPublicId] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const [worksRes, settingsRes] = await Promise.all([
        adminApi.getDesignWorks(),
        adminApi.getSettings().catch(() => ({ settings: null })),
      ]);
      setItems(worksRes.items);
      const savedCats = settingsRes.settings?.design_categories;
      if (Array.isArray(savedCats) && savedCats.length > 0) {
        const defaultById = new Map(
          DEFAULT_DESIGN_CATEGORY_DEFS.map((d) => [d.id, d]),
        );
        setCategories(
          savedCats.map((cat) => {
            const def = defaultById.get(cat.id);
            if (!def) return cat;
            return {
              ...cat,
              heading_ar:
                cat.heading_ar !== undefined ? cat.heading_ar : def.heading_ar,
              heading_en:
                cat.heading_en !== undefined ? cat.heading_en : def.heading_en,
              description_ar:
                cat.description_ar !== undefined
                  ? cat.description_ar
                  : def.description_ar,
              description_en:
                cat.description_en !== undefined
                  ? cat.description_en
                  : def.description_en,
            };
          }),
        );
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل تحميل أعمال التصميم');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const countsByCategory = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const c of categories) {
      map[c.id] = 0;
    }
    for (const item of items) {
      map[item.category] = (map[item.category] ?? 0) + 1;
    }
    return map;
  }, [items, categories]);

  const categoryLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) {
      map[c.id] = c.label_ar;
    }
    return map;
  }, [categories]);

  const handleSaveCategories = async (nextCategories: CategoryDef[]) => {
    try {
      await adminApi.updateSettings({ design_categories: nextCategories });
      setCategories(nextCategories);
      if (filter !== 'all' && !nextCategories.some((c) => c.id === filter)) {
        setFilter('all');
      }
      onNotify('تم حفظ تصنيفات التصميم بنجاح');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل حفظ التصنيفات');
      throw err;
    }
  };

  const filteredItems = useMemo(
    () =>
      filter === 'all' ? items : items.filter((i) => i.category === filter),
    [filter, items],
  );

  const openCreate = () => {
    setEditingItem(null);
    setCategory(filter === 'all' ? (categories[0]?.id ?? 'social') : filter);
    setTitleAr('');
    setTitleEn('');
    setImageUrl('');
    setPublicId(null);
    setIsPublished(true);
    setDrawerOpen(true);
  };

  const openEdit = (item: AdminDesignWork) => {
    setEditingItem(item);
    setCategory(item.category);
    setTitleAr(item.title_ar);
    setTitleEn(item.title_en);
    setImageUrl(item.image_url);
    setPublicId(item.cloudinary_public_id);
    setIsPublished(item.is_published);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!imageUrl) {
      onNotify('يرجى رفع صورة التصميم أولاً');
      return;
    }
    setSaving(true);
    try {
      if (editingItem) {
        const res = await adminApi.updateDesignWork({
          id: editingItem.id,
          category,
          title_ar: titleAr,
          title_en: titleEn,
          image_url: imageUrl,
          cloudinary_public_id: publicId,
          is_published: isPublished,
        });
        setItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? res.item : i)),
        );
        onNotify('تم تحديث العمل التصميمي بنجاح');
      } else {
        const res = await adminApi.createDesignWork({
          category,
          title_ar: titleAr,
          title_en: titleEn,
          image_url: imageUrl,
          cloudinary_public_id: publicId,
          is_published: isPublished,
        });
        setItems((prev) => [...prev, res.item]);
        onNotify('تمت إضافة العمل التصميمي بنجاح');
        onCountsChanged();
      }
      setDrawerOpen(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ العمل التصميمي');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: AdminDesignWork) => {
    const nextVal = !item.is_published;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_published: nextVal } : i)),
    );
    try {
      await adminApi.toggleDesignPublish(item.id, nextVal);
      onNotify(nextVal ? 'تم نشر التصميم في الموقع' : 'تم إخفاء التصميم');
    } catch {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_published: item.is_published } : i,
        ),
      );
      onNotify('تعذر تغيير حالة النشر');
    }
  };

  const handleDelete = async (item: AdminDesignWork) => {
    const snapshot = [...items];
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    try {
      await adminApi.deleteDesignWork(item.id);
      onCountsChanged();
      onNotify(`تم حذف "${item.title_ar}"`, () => {
        void adminApi
          .createDesignWork({
            category: item.category,
            title_ar: item.title_ar,
            title_en: item.title_en,
            image_url: item.image_url,
            cloudinary_public_id: item.cloudinary_public_id,
            is_published: item.is_published,
          })
          .then((res) => {
            setItems((prev) => [...prev, res.item]);
            onCountsChanged();
            onNotify('تمت استعادة التصميم');
          })
          .catch(() => onNotify('تعذر التراجع عن الحذف'));
      });
    } catch {
      setItems(snapshot);
      onNotify('تعذر حذف التصميم من قاعدة البيانات');
    }
  };

  const handleBulkImport = async () => {
    setImporting(true);
    try {
      const payload: Array<Partial<AdminDesignWork>> = [];
      for (const cat of DESIGN_CAROUSEL_CATEGORIES) {
        const dbCat = CAROUSEL_TO_DB_CATEGORY[cat.id];
        for (const slide of cat.slides) {
          payload.push({
            category: dbCat,
            title_ar: slide.title.ar,
            title_en: slide.title.en,
            image_url: slide.image,
            is_published: true,
          });
        }
      }
      const res = await adminApi.bulkSeedDesignWorks(payload);
      setItems(res.items);
      onCountsChanged();
      onNotify(`تم استيراد ${res.importedCount} عنصر بنجاح`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل استيراد التصاميم');
    } finally {
      setImporting(false);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = filteredItems.findIndex((i) => i.id === active.id);
    const newIndex = filteredItems.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reorderedFiltered = arrayMove(filteredItems, oldIndex, newIndex);
    const orderUpdates = reorderedFiltered.map((it, idx) => ({
      id: it.id,
      sort_order: idx,
    }));

    setItems((prev) => {
      const updatedMap = new Map(orderUpdates.map((u) => [u.id, u.sort_order]));
      const next = prev.map((it) =>
        updatedMap.has(it.id)
          ? { ...it, sort_order: updatedMap.get(it.id)! }
          : it,
      );
      return [...next].sort((a, b) => a.sort_order - b.sort_order);
    });

    try {
      await adminApi.reorderDesignWorks(orderUpdates);
    } catch {
      onNotify('تعذر حفظ الترتيب الجديد');
    }
  };

  const inputCls =
    'h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 px-4 text-sm text-[#101820] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">أعمال التصميم</h1>
          <p className="mt-1 text-xs text-[#82939E] sm:text-sm">
            اسحب البطاقات لإعادة ترتيبها داخل المعرض، أو أضف تصاميم جديدة بضغط WebP
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCatManagerOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#82939E]/30 bg-[#FFFFFF] px-4 text-xs font-bold text-[#101820] transition-colors hover:border-[#42D6B0] dark:bg-[#1D3444]/60 dark:text-[#F1F4F6] sm:text-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#42D6B0]" />
            <span>إدارة التصنيفات / الفلاتر</span>
          </button>

          <button
            type="button"
            disabled={importing}
            onClick={() => void handleBulkImport()}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#42D6B0]/35 bg-[#1D3444]/60 px-4 text-xs font-bold text-[#42D6B0] transition-colors hover:bg-[#1D3444] disabled:opacity-50 sm:text-sm"
          >
            {importing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>استيراد البيانات الحالية</span>
          </button>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#42D6B0] px-5 text-xs font-extrabold text-[#101820] shadow-emerald-glow transition-opacity hover:opacity-95 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة تصميم جديد</span>
          </button>
        </div>
      </div>

      {/* Category Filter Pills with Live Counts */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'الكل' },
          ...categories.map((c) => ({ id: c.id, label: c.label_ar })),
        ].map((cat) => {
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-[#42D6B0] bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]'
                  : 'border-[#82939E]/25 bg-[#FFFFFF] text-[#82939E] hover:border-[#42D6B0] dark:bg-[#1D3444]/55'
              }`}
            >
              <span>{cat.label}</span>
              <span dir="ltr" className="font-mono text-[11px] opacity-80">
                ({countsByCategory[cat.id] ?? 0})
              </span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl border border-[#82939E]/20 bg-[#FFFFFF]/50 dark:bg-[#1D3444]/40"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#82939E]/35 py-16 text-center text-sm text-[#82939E]">
          لا توجد تصاميم مضافة في هذا التصنيف بعد.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={(e) => void handleDragEnd(e)}
        >
          <SortableContext
            items={filteredItems.map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <SortableDesignCard
                  key={item.id}
                  item={item}
                  categoryLabel={categoryLabelMap[item.category] ?? item.category}
                  onTogglePublish={(it) => void handleTogglePublish(it)}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <SlideOverDrawer
        isOpen={drawerOpen}
        title={editingItem ? 'تعديل العمل التصميمي' : 'إضافة عمل تصميمي جديد'}
        subtitle="ارفع الصورة بالصيغة الأصلية وسيتم ضغطها تلقائياً إلى WebP"
        onClose={() => setDrawerOpen(false)}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <SmartDropzone
            valueUrl={imageUrl}
            folder="mazen-portfolio/design"
            onUploaded={(res) => {
              setImageUrl(res.secureUrl);
              setPublicId(res.publicId);
            }}
            onClear={() => {
              setImageUrl('');
              setPublicId(null);
            }}
          />

          <label className="block space-y-1.5 text-start">
            <span className="block text-xs font-bold">الفئة</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label_ar} ({cat.label_en})
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-start">
            <span className="block text-xs font-bold">العنوان (عربي) *</span>
            <input
              type="text"
              required
              value={titleAr}
              onChange={(e) => setTitleAr(e.target.value)}
              placeholder="مثال: حملة إطلاق منتج رقمي"
              className={inputCls}
            />
          </label>

          <label className="block space-y-1.5 text-start">
            <span className="block text-xs font-bold">
              العنوان (إنجليزي) *
            </span>
            <input
              type="text"
              dir="ltr"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g. Digital Product Launch"
              className={inputCls}
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-bold">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#42D6B0]"
            />
            <span>نشر التصميم مباشرة في الموقع</span>
          </label>

          <div className="flex justify-end gap-2.5 border-t border-[#82939E]/20 pt-4">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="h-11 rounded-xl border border-[#82939E]/30 px-5 text-xs font-bold text-[#82939E]"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-xl bg-[#42D6B0] px-6 text-xs font-extrabold text-[#101820] disabled:opacity-50"
            >
              {saving ? 'جاري الحفظ...' : editingItem ? 'حفظ التعديلات' : 'إضافة'}
            </button>
          </div>
        </form>
      </SlideOverDrawer>

      <CategoryManagerDrawer
        isOpen={catManagerOpen}
        onClose={() => setCatManagerOpen(false)}
        title="إدارة تصنيفات التصميم"
        subtitle="عدّل اسم الفلتر وعنوان وفقرة كل سلايدر، أو أضف تصنيفات جديدة"
        categories={categories}
        allowDelete={true}
        showIntroFields={true}
        usageCounts={countsByCategory}
        onSave={handleSaveCategories}
      />
    </div>
  );
}
