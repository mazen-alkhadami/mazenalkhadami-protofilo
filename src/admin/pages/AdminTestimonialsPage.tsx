import { useCallback, useEffect, useState, type FormEvent } from 'react';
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
  Check,
  Clock,
  Download,
  Eye,
  GripVertical,
  Loader2,
  Moon,
  Pencil,
  Plus,
  Quote,
  Star,
  Sun,
  Trash2,
} from 'lucide-react';
import { REVIEWS } from '../../data/portfolio';
import { adminApi, type AdminTestimonial } from '../../lib/adminApi';
import { SlideOverDrawer } from '../components/ui/SlideOverDrawer';
import { SmartDropzone } from '../components/ui/SmartDropzone';

interface AdminTestimonialsPageProps {
  onNotify: (message: string, onUndo?: () => void) => void;
  onCountsChanged: () => void;
}

function SortableTestimonialCard({
  item,
  onTogglePublish,
  onEdit,
  onDelete,
}: {
  item: AdminTestimonial;
  onTogglePublish: (item: AdminTestimonial) => void;
  onEdit: (item: AdminTestimonial) => void;
  onDelete: (item: AdminTestimonial) => void;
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
      className={`flex flex-col justify-between gap-4 rounded-2xl border bg-[#FFFFFF] p-5 transition-shadow dark:bg-[#1D3444]/60 ${
        isDragging
          ? 'z-20 border-[#42D6B0] ring-2 ring-[#42D6B0] shadow-emerald-glow'
          : 'border-[#1D3444]/12 hover:border-[#42D6B0]/60 dark:border-[#82939E]/20'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="سحب لإعادة الترتيب"
            className="inline-flex h-8 w-8 cursor-grab items-center justify-center rounded-lg border border-[#82939E]/25 text-[#82939E] active:cursor-grabbing"
          >
            <GripVertical className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-0.5 text-[#42D6B0]">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className="h-3.5 w-3.5"
                fill={n <= item.rating ? 'currentColor' : 'none'}
              />
            ))}
          </div>
        </div>

        {!item.is_published && (
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#42D6B0]/40 bg-[#42D6B0]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#1D3444] dark:text-[#42D6B0]">
            <Clock className="h-3 w-3" />
            <span>بانتظار الاعتماد</span>
          </div>
        )}

        <p className="line-clamp-3 text-xs leading-relaxed text-[#1D3444] dark:text-[#F1F4F6]/85 sm:text-sm">
          “{item.quote_ar}”
        </p>

        <div className="flex items-center gap-3 pt-1">
          {item.avatar_url ? (
            <img
              src={item.avatar_url}
              alt={item.client_name_ar}
              className="h-9 w-9 rounded-full object-cover"
            />
          ) : (
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#101820] text-xs font-extrabold text-[#42D6B0]">
              {item.client_name_ar.slice(0, 1)}
            </span>
          )}
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold">
              {item.client_name_ar}
            </div>
            <div className="truncate text-[11px] text-[#82939E]">
              {[item.client_role_ar, item.company_ar].filter(Boolean).join(' · ')}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[#82939E]/15 pt-3">
        {!item.is_published ? (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePublish(item);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#42D6B0] px-3 py-1.5 text-[11px] font-black text-[#101820] transition hover:brightness-105"
          >
            <Check className="h-3.5 w-3.5" />
            <span>اعتماد ونشر</span>
          </button>
        ) : (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePublish(item);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#42D6B0]/15 px-2.5 py-1 text-[11px] font-bold text-[#1D3444] dark:text-[#42D6B0]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>منشور</span>
          </button>
        )}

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
  );
}

export function AdminTestimonialsPage({
  onNotify,
  onCountsChanged,
}: AdminTestimonialsPageProps) {
  const [items, setItems] = useState<AdminTestimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'published'>('all');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminTestimonial | null>(null);
  const [clientNameAr, setClientNameAr] = useState('');
  const [clientNameEn, setClientNameEn] = useState('');
  const [clientRoleAr, setClientRoleAr] = useState('');
  const [clientRoleEn, setClientRoleEn] = useState('');
  const [companyAr, setCompanyAr] = useState('');
  const [companyEn, setCompanyEn] = useState('');
  const [quoteAr, setQuoteAr] = useState('');
  const [quoteEn, setQuoteEn] = useState('');
  const [rating, setRating] = useState(5);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [previewDark, setPreviewDark] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.getTestimonials();
      setItems(res.items);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'فشل تحميل آراء العملاء',
      );
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const openCreate = () => {
    setEditingItem(null);
    setClientNameAr('');
    setClientNameEn('');
    setClientRoleAr('');
    setClientRoleEn('');
    setCompanyAr('');
    setCompanyEn('');
    setQuoteAr('');
    setQuoteEn('');
    setRating(5);
    setAvatarUrl('');
    setIsPublished(true);
    setDrawerOpen(true);
  };

  const openEdit = (item: AdminTestimonial) => {
    setEditingItem(item);
    setClientNameAr(item.client_name_ar);
    setClientNameEn(item.client_name_en);
    setClientRoleAr(item.client_role_ar ?? '');
    setClientRoleEn(item.client_role_en ?? '');
    setCompanyAr(item.company_ar ?? '');
    setCompanyEn(item.company_en ?? '');
    setQuoteAr(item.quote_ar);
    setQuoteEn(item.quote_en);
    setRating(item.rating);
    setAvatarUrl(item.avatar_url ?? '');
    setIsPublished(item.is_published);
    setDrawerOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        client_name_ar: clientNameAr,
        client_name_en: clientNameEn,
        client_role_ar: clientRoleAr || null,
        client_role_en: clientRoleEn || null,
        company_ar: companyAr || null,
        company_en: companyEn || null,
        quote_ar: quoteAr,
        quote_en: quoteEn,
        rating,
        avatar_url: avatarUrl || null,
        is_published: isPublished,
      };

      if (editingItem) {
        const res = await adminApi.updateTestimonial({
          id: editingItem.id,
          ...payload,
        });
        setItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? res.item : i)),
        );
        onNotify('تم تحديث رأي العميل بنجاح');
      } else {
        const res = await adminApi.createTestimonial(payload);
        setItems((prev) => [...prev, res.item]);
        onNotify('تمت إضافة رأي العميل بنجاح');
        onCountsChanged();
      }
      setDrawerOpen(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ رأي العميل');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: AdminTestimonial) => {
    const nextVal = !item.is_published;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_published: nextVal } : i)),
    );
    try {
      await adminApi.toggleTestimonialPublish(item.id, nextVal);
      onCountsChanged();
      onNotify(nextVal ? 'تم اعتماد ونشر التقييم بنجاح' : 'تم إخفاء التقييم');
    } catch {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_published: item.is_published } : i,
        ),
      );
      onNotify('تعذر تغيير حالة النشر');
    }
  };

  const handleDelete = async (item: AdminTestimonial) => {
    const snapshot = [...items];
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    try {
      await adminApi.deleteTestimonial(item.id);
      onCountsChanged();
      onNotify(`تم حذف تقييم "${item.client_name_ar}"`, () => {
        void adminApi
          .createTestimonial({
            client_name_ar: item.client_name_ar,
            client_name_en: item.client_name_en,
            client_role_ar: item.client_role_ar,
            client_role_en: item.client_role_en,
            company_ar: item.company_ar,
            company_en: item.company_en,
            quote_ar: item.quote_ar,
            quote_en: item.quote_en,
            rating: item.rating,
            avatar_url: item.avatar_url,
            is_published: item.is_published,
          })
          .then((res) => {
            setItems((prev) => [...prev, res.item]);
            onCountsChanged();
            onNotify('تمت استعادة التقييم');
          })
          .catch(() => onNotify('تعذر التراجع عن الحذف'));
      });
    } catch {
      setItems(snapshot);
      onNotify('تعذر حذف التقييم');
    }
  };

  const handleBulkImport = async () => {
    setImporting(true);
    try {
      const payload: Array<Partial<AdminTestimonial>> = REVIEWS.map((rev) => ({
        client_name_ar: rev.n.ar,
        client_name_en: rev.n.en,
        client_role_ar: rev.r.ar,
        client_role_en: rev.r.en,
        quote_ar: rev.ar,
        quote_en: rev.en,
        rating: rev.rating ?? 5,
        avatar_url: rev.avatarUrl ?? null,
        is_published: true,
      }));
      const res = await adminApi.bulkSeedTestimonials(payload);
      setItems(res.items);
      onCountsChanged();
      onNotify(`تم استيراد ${res.importedCount} عنصر بنجاح`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل استيراد التقييمات');
    } finally {
      setImporting(false);
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;

    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);

    try {
      await adminApi.reorderTestimonials(
        reordered.map((it, idx) => ({ id: it.id, sort_order: idx })),
      );
    } catch {
      onNotify('تعذر حفظ ترتيب التقييمات');
    }
  };

  const inputCls =
    'h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 px-3.5 text-sm text-[#101820] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">آراء العملاء</h1>
          <p className="mt-1 text-xs text-[#82939E] sm:text-sm">
            أضف شهادات العملاء ورتّب ظهورها بالسحب والإفلات
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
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
            <span>إضافة رأي عميل</span>
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      {(() => {
        const pendingCount = items.filter((i) => !i.is_published).length;
        const publishedCount = items.filter((i) => i.is_published).length;
        const pills: Array<{
          id: 'all' | 'pending' | 'published';
          label: string;
          count: number;
          highlight?: boolean;
        }> = [
          { id: 'all', label: 'الكل', count: items.length },
          {
            id: 'pending',
            label: 'بانتظار الاعتماد',
            count: pendingCount,
            highlight: pendingCount > 0,
          },
          { id: 'published', label: 'منشور', count: publishedCount },
        ];

        return (
          <div className="flex flex-wrap gap-2">
            {pills.map((p) => {
              const active = statusFilter === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setStatusFilter(p.id)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'border-[#42D6B0] bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]'
                      : 'border-[#82939E]/25 bg-[#FFFFFF] text-[#82939E] hover:border-[#42D6B0] dark:bg-[#1D3444]/55'
                  }`}
                >
                  <span>{p.label}</span>
                  <span
                    dir="ltr"
                    className={`rounded-full px-1.5 py-0.2 font-mono text-[11px] ${
                      p.highlight && !active
                        ? 'bg-[#42D6B0]/20 text-[#42D6B0]'
                        : 'opacity-80'
                    }`}
                  >
                    {p.count}
                  </span>
                </button>
              );
            })}
          </div>
        );
      })()}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-52 animate-pulse rounded-2xl border border-[#82939E]/20 bg-[#FFFFFF]/50 dark:bg-[#1D3444]/40"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#82939E]/35 py-16 text-center text-sm text-[#82939E]">
          لا توجد شهادات عملاء مضافة في قاعدة البيانات بعد.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={(e) => void handleDragEnd(e)}
        >
          <SortableContext
            items={items
              .filter((i) =>
                statusFilter === 'pending'
                  ? !i.is_published
                  : statusFilter === 'published'
                    ? i.is_published
                    : true,
              )
              .map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {items
                .filter((i) =>
                  statusFilter === 'pending'
                    ? !i.is_published
                    : statusFilter === 'published'
                      ? i.is_published
                      : true,
                )
                .map((item) => (
                <SortableTestimonialCard
                  key={item.id}
                  item={item}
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
        size="xl"
        title={editingItem ? 'تعديل رأي العميل' : 'إضافة رأي عميل جديد'}
        subtitle="معاينة فورية لبطاقة الشهادة في الوضعين الفاتح والداكن"
        onClose={() => setDrawerOpen(false)}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 lg:col-span-7"
          >
            <SmartDropzone
              valueUrl={avatarUrl}
              folder="mazen-portfolio/avatars"
              label="صورة العميل أو شعار الشركة (اختياري)"
              onUploaded={(res) => setAvatarUrl(res.secureUrl)}
              onClear={() => setAvatarUrl('')}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">الاسم (عربي) *</span>
                <input
                  type="text"
                  required
                  value={clientNameAr}
                  onChange={(e) => setClientNameAr(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">
                  الاسم (إنجليزي) *
                </span>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={clientNameEn}
                  onChange={(e) => setClientNameEn(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">المسمى (عربي)</span>
                <input
                  type="text"
                  value={clientRoleAr}
                  onChange={(e) => setClientRoleAr(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">
                  المسمى (إنجليزي)
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={clientRoleEn}
                  onChange={(e) => setClientRoleEn(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">الشركة (عربي)</span>
                <input
                  type="text"
                  value={companyAr}
                  onChange={(e) => setCompanyAr(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">
                  الشركة (إنجليزي)
                </span>
                <input
                  type="text"
                  dir="ltr"
                  value={companyEn}
                  onChange={(e) => setCompanyEn(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>

            <label className="block space-y-1 text-start">
              <span className="block text-xs font-bold">التقييم (عربي) *</span>
              <textarea
                rows={3}
                required
                value={quoteAr}
                onChange={(e) => setQuoteAr(e.target.value)}
                className="w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 p-3 text-sm text-[#101820] focus:border-[#42D6B0] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]"
              />
            </label>

            <label className="block space-y-1 text-start">
              <span className="block text-xs font-bold">
                التقييم (إنجليزي) *
              </span>
              <textarea
                rows={3}
                dir="ltr"
                required
                value={quoteEn}
                onChange={(e) => setQuoteEn(e.target.value)}
                className="w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 p-3 text-sm text-[#101820] focus:border-[#42D6B0] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]"
              />
            </label>

            {/* Star Rating Picker */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold">التقييم بالنجوم:</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="text-[#42D6B0] transition-transform hover:scale-110"
                      aria-label={`${n} نجوم`}
                    >
                      <Star
                        className="h-5 w-5"
                        fill={n <= rating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#42D6B0]"
                />
                <span>منشور للزوار</span>
              </label>
            </div>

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
                {saving
                  ? 'جاري الحفظ...'
                  : editingItem
                    ? 'حفظ التعديلات'
                    : 'إضافة التقييم'}
              </button>
            </div>
          </form>

          {/* Split-Screen Live Preview */}
          <div className="lg:col-span-5">
            <div className="sticky top-0 space-y-3 rounded-2xl border border-[#82939E]/20 bg-[#F1F4F6]/60 p-4 dark:bg-[#1D3444]/35">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#82939E]">
                  معاينة فورية لبطاقة التقييم
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewDark((d) => !d)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#82939E]/30 px-3 py-1 text-[11px] font-bold"
                >
                  {previewDark ? (
                    <>
                      <Sun className="h-3 w-3 text-[#42D6B0]" />
                      <span>فاتح</span>
                    </>
                  ) : (
                    <>
                      <Moon className="h-3 w-3 text-[#1D3444]" />
                      <span>داكن</span>
                    </>
                  )}
                </button>
              </div>

              <div
                className={`rounded-3xl border p-6 text-center transition-colors ${
                  previewDark
                    ? 'border-[#82939E]/25 bg-[#101820] text-[#F1F4F6]'
                    : 'border-[#1D3444]/12 bg-[#FFFFFF] text-[#101820]'
                }`}
              >
                <div className="flex flex-col items-center gap-4">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#42D6B0]/15 text-[#42D6B0]">
                    <Quote className="h-4 w-4" />
                  </span>

                  <div className="flex items-center gap-0.5 text-[#42D6B0]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className="h-3.5 w-3.5"
                        fill={n <= rating ? 'currentColor' : 'none'}
                      />
                    ))}
                  </div>

                  <p className="text-sm leading-relaxed opacity-85">
                    “{quoteAr || 'نص تقييم العميل سيظهر هنا...'}”
                  </p>

                  <div className="w-full border-t border-[#82939E]/20 pt-3.5">
                    <div className="text-sm font-extrabold">
                      {clientNameAr || 'اسم العميل'}
                    </div>
                    <div className="text-xs text-[#82939E]">
                      {[clientRoleAr, companyAr].filter(Boolean).join(' · ') ||
                        'المسمى · الشركة'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SlideOverDrawer>
    </div>
  );
}
