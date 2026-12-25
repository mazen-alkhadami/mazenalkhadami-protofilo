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
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Github,
  GripVertical,
  Loader2,
  Moon,
  Pencil,
  Plus,
  SlidersHorizontal,
  Star,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { DEFAULT_PROJECT_CATEGORY_DEFS } from '../../context/PortfolioDataContext';
import { CONFIG } from '../../data/portfolio';
import {
  adminApi,
  type AdminSoftwareProject,
  type CategoryDef,
} from '../../lib/adminApi';
import { CategoryManagerDrawer } from '../components/CategoryManagerDrawer';
import { SlideOverDrawer } from '../components/ui/SlideOverDrawer';
import { SmartDropzone } from '../components/ui/SmartDropzone';

interface AdminProjectsPageProps {
  onNotify: (message: string, onUndo?: () => void) => void;
  onCountsChanged: () => void;
}

function SortableProjectCard({
  item,
  onToggleFeatured,
  onTogglePublish,
  onEdit,
  onDelete,
}: {
  item: AdminSoftwareProject;
  onToggleFeatured: (item: AdminSoftwareProject) => void;
  onTogglePublish: (item: AdminSoftwareProject) => void;
  onEdit: (item: AdminSoftwareProject) => void;
  onDelete: (item: AdminSoftwareProject) => void;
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
      className={`flex flex-col overflow-hidden rounded-2xl border bg-[#FFFFFF] transition-shadow dark:bg-[#1D3444]/60 ${
        isDragging
          ? 'z-20 border-[#42D6B0] ring-2 ring-[#42D6B0] shadow-emerald-glow'
          : 'border-[#1D3444]/12 hover:border-[#42D6B0]/60 dark:border-[#82939E]/20'
      }`}
    >
      {/* Cover Preview */}
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-[#101820] to-[#1D3444]">
        {item.cover_url ? (
          <img
            src={item.cover_url}
            alt={item.title_ar}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-4 text-center font-sans-en text-sm font-extrabold text-[#F1F4F6]">
            {item.title_en}
          </div>
        )}

        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="سحب لإعادة الترتيب"
          className="absolute start-2.5 top-2.5 inline-flex h-8 w-8 cursor-grab items-center justify-center rounded-lg border border-[#82939E]/25 bg-[#101820]/80 text-[#F1F4F6] active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFeatured(item);
          }}
          title="تثبيت في الرئيسية"
          className={`absolute end-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
            item.is_featured
              ? 'border-[#42D6B0] bg-[#42D6B0] text-[#101820]'
              : 'border-[#82939E]/30 bg-[#101820]/80 text-[#82939E] hover:text-[#42D6B0]'
          }`}
        >
          <Star className="h-4 w-4" fill={item.is_featured ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div>
          <div className="line-clamp-1 text-sm font-extrabold">
            {item.title_ar}
          </div>
          <p className="mt-1 line-clamp-2 text-xs text-[#82939E]">
            {item.description_ar}
          </p>
        </div>

        <div className="flex flex-wrap gap-1">
          {item.tech_stack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              dir="ltr"
              className="rounded-full border border-[#42D6B0]/30 bg-[#42D6B0]/10 px-2 py-0.5 text-[10px] font-bold text-[#1D3444] dark:text-[#42D6B0]"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#82939E]/15 pt-3">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePublish(item);
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold ${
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

export function AdminProjectsPage({
  onNotify,
  onCountsChanged,
}: AdminProjectsPageProps) {
  const [items, setItems] = useState<AdminSoftwareProject[]>([]);
  const [categories, setCategories] = useState<CategoryDef[]>([
    ...DEFAULT_PROJECT_CATEGORY_DEFS,
  ]);
  const [catManagerOpen, setCatManagerOpen] = useState(false);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminSoftwareProject | null>(
    null,
  );
  const [category, setCategory] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [techStack, setTechStack] = useState<string[]>(['React', 'TypeScript']);
  const [techInput, setTechInput] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [publicId, setPublicId] = useState<string | null>(null);
  const [isFeatured, setIsFeatured] = useState(false);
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
      const [projRes, settingsRes] = await Promise.all([
        adminApi.getProjects(),
        adminApi.getSettings().catch(() => ({ settings: null })),
      ]);
      setItems(projRes.items);
      const savedCats = settingsRes.settings?.project_categories;
      if (Array.isArray(savedCats) && savedCats.length > 0) {
        setCategories(savedCats);
      }
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'فشل تحميل المشاريع البرمجية',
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
    setCategory(filterCat !== 'all' ? filterCat : (categories[0]?.id ?? ''));
    setTitleAr('');
    setTitleEn('');
    setDescriptionAr('');
    setDescriptionEn('');
    setTechStack(['React', 'TypeScript']);
    setTechInput('');
    setLiveUrl('');
    setGithubUrl('');
    setCoverUrl('');
    setPublicId(null);
    setIsFeatured(false);
    setIsPublished(true);
    setDrawerOpen(true);
  };

  const openEdit = (item: AdminSoftwareProject) => {
    setEditingItem(item);
    setCategory(item.category ?? '');
    setTitleAr(item.title_ar);
    setTitleEn(item.title_en);
    setDescriptionAr(item.description_ar);
    setDescriptionEn(item.description_en);
    setTechStack(item.tech_stack);
    setTechInput('');
    setLiveUrl(item.live_url ?? '');
    setGithubUrl(item.github_url ?? '');
    setCoverUrl(item.cover_url ?? '');
    setPublicId(item.cloudinary_public_id);
    setIsFeatured(item.is_featured);
    setIsPublished(item.is_published);
    setDrawerOpen(true);
  };

  const addTechTag = () => {
    const clean = techInput.trim();
    if (!clean) return;
    if (!techStack.includes(clean)) {
      setTechStack((prev) => [...prev, clean]);
    }
    setTechInput('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title_ar: titleAr,
        title_en: titleEn,
        description_ar: descriptionAr,
        description_en: descriptionEn,
        tech_stack: techStack,
        live_url: liveUrl || null,
        github_url: githubUrl || null,
        cover_url: coverUrl || null,
        cloudinary_public_id: publicId,
        category,
        is_featured: isFeatured,
        is_published: isPublished,
      };

      if (editingItem) {
        const res = await adminApi.updateProject({
          id: editingItem.id,
          ...payload,
        });
        setItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? res.item : i)),
        );
        onNotify('تم تحديث المشروع بنجاح');
      } else {
        const res = await adminApi.createProject(payload);
        setItems((prev) => [...prev, res.item]);
        onNotify('تمت إضافة المشروع بنجاح');
        onCountsChanged();
      }
      setDrawerOpen(false);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'تعذر حفظ المشروع');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (item: AdminSoftwareProject) => {
    const nextVal = !item.is_featured;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_featured: nextVal } : i)),
    );
    try {
      await adminApi.toggleProjectFeatured(item.id, nextVal);
      onNotify(nextVal ? 'تم تثبيت المشروع في الرئيسية' : 'تم إلغاء التثبيت');
    } catch {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_featured: item.is_featured } : i,
        ),
      );
      onNotify('تعذر تحديث حالة التثبيت');
    }
  };

  const handleTogglePublish = async (item: AdminSoftwareProject) => {
    const nextVal = !item.is_published;
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_published: nextVal } : i)),
    );
    try {
      await adminApi.toggleProjectPublish(item.id, nextVal);
      onNotify(nextVal ? 'تم نشر المشروع' : 'تم إخفاء المشروع');
    } catch {
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, is_published: item.is_published } : i,
        ),
      );
      onNotify('تعذر تغيير حالة النشر');
    }
  };

  const handleDelete = async (item: AdminSoftwareProject) => {
    const snapshot = [...items];
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    try {
      await adminApi.deleteProject(item.id);
      onCountsChanged();
      onNotify(`تم حذف "${item.title_ar}"`, () => {
        void adminApi
          .createProject({
            slug: item.slug,
            title_ar: item.title_ar,
            title_en: item.title_en,
            description_ar: item.description_ar,
            description_en: item.description_en,
            tech_stack: item.tech_stack,
            live_url: item.live_url,
            github_url: item.github_url,
            cover_url: item.cover_url,
            cloudinary_public_id: item.cloudinary_public_id,
            is_featured: item.is_featured,
            is_published: item.is_published,
          })
          .then((res) => {
            setItems((prev) => [...prev, res.item]);
            onCountsChanged();
            onNotify('تمت استعادة المشروع');
          })
          .catch(() => onNotify('تعذر التراجع عن الحذف'));
      });
    } catch {
      setItems(snapshot);
      onNotify('تعذر حذف المشروع');
    }
  };

  const handleBulkImport = async () => {
    setImporting(true);
    try {
      const payload: Array<Partial<AdminSoftwareProject>> = CONFIG.projects.map(
        (p, idx) => ({
          title_ar: p.name,
          title_en: p.name,
          description_ar: p.ar,
          description_en: p.en,
          tech_stack: p.tags,
          live_url: p.demo ?? null,
          github_url: p.code ?? null,
          cover_url: p.img ?? null,
          is_featured: idx < 3,
          is_published: true,
        }),
      );
      const res = await adminApi.bulkSeedProjects(payload);
      setItems(res.items);
      onCountsChanged();
      onNotify(`تم استيراد ${res.importedCount} عنصر بنجاح`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل استيراد المشاريع');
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
      await adminApi.reorderProjects(
        reordered.map((it, idx) => ({ id: it.id, sort_order: idx })),
      );
    } catch {
      onNotify('تعذر حفظ ترتيب المشاريع');
    }
  };

  const handleSaveCategories = async (nextCategories: CategoryDef[]) => {
    try {
      await adminApi.updateSettings({ project_categories: nextCategories });
      setCategories(nextCategories);
      onNotify('تم حفظ فلاتر المشاريع بنجاح');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'فشل حفظ الفلاتر');
      throw err;
    }
  };

  const visibleItems =
    filterCat === 'all'
      ? items
      : items.filter((p) => (p.category ?? '') === filterCat);

  const inputCls =
    'h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 px-3.5 text-sm text-[#101820] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]';

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">
            المشاريع البرمجية
          </h1>
          <p className="mt-1 text-xs text-[#82939E] sm:text-sm">
            رتّب المشاريع بالسحب، ثبّت المميز منها في الرئيسية، وعاين البطاقة فورياً
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCatManagerOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#82939E]/30 bg-[#FFFFFF] px-4 text-xs font-bold text-[#101820] transition-colors hover:border-[#42D6B0] dark:bg-[#1D3444]/60 dark:text-[#F1F4F6] sm:text-sm"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#42D6B0]" />
            <span>إدارة فلاتر المشاريع</span>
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
            <span>إضافة مشروع برمجي</span>
          </button>
        </div>
      </div>

      {/* Project Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'الكل' },
          ...categories.map((c) => ({ id: c.id, label: c.label_ar })),
        ].map((cat) => {
          const active = filterCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCat(cat.id)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-colors ${
                active
                  ? 'border-[#42D6B0] bg-[#101820] text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]'
                  : 'border-[#82939E]/25 bg-[#FFFFFF] text-[#82939E] hover:border-[#42D6B0] dark:bg-[#1D3444]/55'
              }`}
            >
              <span>{cat.label}</span>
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
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#82939E]/35 py-16 text-center text-sm text-[#82939E]">
          لا توجد مشاريع برمجية في قاعدة البيانات بعد.
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={(e) => void handleDragEnd(e)}
        >
          <SortableContext
            items={visibleItems.map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibleItems.map((item) => (
                <SortableProjectCard
                  key={item.id}
                  item={item}
                  onToggleFeatured={(it) => void handleToggleFeatured(it)}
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
        title={editingItem ? 'تعديل المشروع البرمجي' : 'إضافة مشروع برمجي جديد'}
        subtitle="معاينة فورية لبطاقة المشروع أثناء الكتابة"
        onClose={() => setDrawerOpen(false)}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form Side */}
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 lg:col-span-7"
          >
            <SmartDropzone
              valueUrl={coverUrl}
              folder="mazen-portfolio/projects"
              label="رفع صورة غلاف المشروع (اختياري — WebP تلقائي)"
              onUploaded={(res) => {
                setCoverUrl(res.secureUrl);
                setPublicId(res.publicId);
              }}
              onClear={() => {
                setCoverUrl('');
                setPublicId(null);
              }}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">
                  عنوان المشروع (عربي) *
                </span>
                <input
                  type="text"
                  required
                  value={titleAr}
                  onChange={(e) => setTitleAr(e.target.value)}
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">
                  عنوان المشروع (إنجليزي) *
                </span>
                <input
                  type="text"
                  dir="ltr"
                  required
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className={inputCls}
                />
              </label>
            </div>

            <label className="block space-y-1 text-start">
              <span className="block text-xs font-bold">الوصف (عربي) *</span>
              <textarea
                rows={3}
                required
                value={descriptionAr}
                onChange={(e) => setDescriptionAr(e.target.value)}
                className="w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 p-3 text-sm text-[#101820] focus:border-[#42D6B0] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]"
              />
            </label>

            <label className="block space-y-1 text-start">
              <span className="block text-xs font-bold">
                الوصف (إنجليزي) *
              </span>
              <textarea
                rows={3}
                dir="ltr"
                required
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 p-3 text-sm text-[#101820] focus:border-[#42D6B0] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#1D3444]/55 dark:text-[#F1F4F6]"
              />
            </label>

            <label className="block space-y-1 text-start">
              <span className="block text-xs font-bold">تصنيف المشروع</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputCls}
              >
                <option value="">بدون تصنيف محدد</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label_ar} ({cat.label_en})
                  </option>
                ))}
              </select>
            </label>

            {/* Tech Stack Tags */}
            <div className="space-y-2">
              <span className="block text-xs font-bold">التقنيات المستخدمة</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTechTag();
                    }
                  }}
                  placeholder="React, Next.js, Neon..."
                  className={`${inputCls} min-w-0 flex-1`}
                />
                <button
                  type="button"
                  onClick={addTechTag}
                  className="shrink-0 rounded-xl bg-[#101820] px-4 text-xs font-bold text-[#42D6B0] dark:bg-[#42D6B0] dark:text-[#101820]"
                >
                  إضافة
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {techStack.map((tag) => (
                  <span
                    key={tag}
                    dir="ltr"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/12 px-3 py-1 text-xs font-bold text-[#1D3444] dark:text-[#42D6B0]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setTechStack((prev) => prev.filter((t) => t !== tag))
                      }
                      aria-label="إزالة"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">رابط المعاينة</span>
                <input
                  type="url"
                  dir="ltr"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://..."
                  className={inputCls}
                />
              </label>
              <label className="block space-y-1 text-start">
                <span className="block text-xs font-bold">رابط GitHub</span>
                <input
                  type="url"
                  dir="ltr"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/..."
                  className={inputCls}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-5 pt-1">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#42D6B0]"
                />
                <span>تثبيت في الصفحة الرئيسية</span>
              </label>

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
                    : 'إضافة المشروع'}
              </button>
            </div>
          </form>

          {/* Live Split-Screen Preview Side */}
          <div className="lg:col-span-5">
            <div className="sticky top-0 space-y-3 rounded-2xl border border-[#82939E]/20 bg-[#F1F4F6]/60 p-4 dark:bg-[#1D3444]/35">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#82939E]">
                  معاينة فورية للبطاقة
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
                className={`overflow-hidden rounded-3xl border transition-colors ${
                  previewDark
                    ? 'border-[#82939E]/25 bg-[#101820] text-[#F1F4F6]'
                    : 'border-[#1D3444]/12 bg-[#FFFFFF] text-[#101820]'
                }`}
              >
                <div className="flex h-40 items-center justify-center bg-gradient-to-br from-[#1D3444] to-[#42D6B0]">
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="rounded-xl bg-[#101820]/70 px-4 py-2 font-sans-en text-sm font-extrabold text-[#F1F4F6]">
                      {titleEn || 'Project Name'}
                    </span>
                  )}
                </div>

                <div className="space-y-3 p-5">
                  <div className="text-base font-extrabold">
                    {titleAr || 'عنوان المشروع سيظهر هنا'}
                  </div>
                  <p className="line-clamp-3 text-xs leading-relaxed text-[#82939E]">
                    {descriptionAr || 'وصف المشروع المختصر يظهر هنا مباشرة...'}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {techStack.slice(0, 4).map((t) => (
                      <span
                        key={t}
                        dir="ltr"
                        className="rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/12 px-2.5 py-0.5 text-[10px] font-bold text-[#42D6B0]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2 border-t border-[#82939E]/20 pt-3 text-[11px] font-bold">
                    {liveUrl && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#42D6B0] px-3 py-1 text-[#101820]">
                        <span>عرض المشروع</span>
                        <ExternalLink className="h-3 w-3" />
                      </span>
                    )}
                    {githubUrl && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#82939E]/30 px-3 py-1">
                        <Github className="h-3 w-3" />
                        <span>الكود</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </SlideOverDrawer>

      <CategoryManagerDrawer
        isOpen={catManagerOpen}
        onClose={() => setCatManagerOpen(false)}
        title="إدارة فلاتر المشاريع البرمجية"
        subtitle="أضف فلاتر جديدة أو عدّل أسماء الفلاتر الحالية"
        categories={categories}
        allowDelete={false}
        onSave={handleSaveCategories}
      />
    </div>
  );
}
