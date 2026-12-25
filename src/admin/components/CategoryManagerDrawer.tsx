import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FolderPlus,
  Loader2,
  Save,
  Trash2,
} from 'lucide-react';
import type { CategoryDef } from '../../lib/adminApi';
import { SlideOverDrawer } from './ui/SlideOverDrawer';

interface CategoryManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  categories: CategoryDef[];
  allowDelete: boolean;
  showIntroFields?: boolean;
  usageCounts?: Record<string, number>;
  onSave: (nextCategories: CategoryDef[]) => Promise<void>;
}

function slugifyId(en: string): string {
  const base = en
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return base || `cat-${Date.now().toString(36)}`;
}

export function CategoryManagerDrawer({
  isOpen,
  onClose,
  title,
  subtitle,
  categories,
  allowDelete,
  showIntroFields = false,
  usageCounts = {},
  onSave,
}: CategoryManagerDrawerProps) {
  const [drafts, setDrafts] = useState<CategoryDef[]>(categories);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [newLabelAr, setNewLabelAr] = useState('');
  const [newLabelEn, setNewLabelEn] = useState('');
  const [newHeadingAr, setNewHeadingAr] = useState('');
  const [newHeadingEn, setNewHeadingEn] = useState('');
  const [newDescAr, setNewDescAr] = useState('');
  const [newDescEn, setNewDescEn] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDrafts(categories);
      setExpandedIds({});
      setNewLabelAr('');
      setNewLabelEn('');
      setNewHeadingAr('');
      setNewHeadingEn('');
      setNewDescAr('');
      setNewDescEn('');
    }
  }, [isOpen, categories]);

  const handleUpdateField = (
    id: string,
    field:
      | 'label_ar'
      | 'label_en'
      | 'heading_ar'
      | 'heading_en'
      | 'description_ar'
      | 'description_en',
    val: string,
  ) => {
    setDrafts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAdd = () => {
    const ar = newLabelAr.trim();
    const en = newLabelEn.trim();
    if (!ar || !en) return;

    let id = slugifyId(en);
    if (drafts.some((d) => d.id === id)) {
      id = `${id}-${Date.now().toString(36).slice(-3)}`;
    }
    const nextItem: CategoryDef = { id, label_ar: ar, label_en: en };
    if (showIntroFields) {
      nextItem.heading_ar = newHeadingAr.trim() || ar;
      nextItem.heading_en = newHeadingEn.trim() || en;
      nextItem.description_ar = newDescAr.trim();
      nextItem.description_en = newDescEn.trim();
    }

    setDrafts((prev) => [...prev, nextItem]);
    setNewLabelAr('');
    setNewLabelEn('');
    setNewHeadingAr('');
    setNewHeadingEn('');
    setNewDescAr('');
    setNewDescEn('');
  };

  const handleDelete = (cat: CategoryDef) => {
    if (!allowDelete) return;
    const count = usageCounts[cat.id] ?? 0;
    if (
      count > 0 &&
      !window.confirm(
        `يوجد ${count} عنصر مرتبط بتصنيف "${cat.label_ar}". هل تريد حذف التصنيف من الفلاتر؟`,
      )
    ) {
      return;
    }
    setDrafts((prev) => prev.filter((c) => c.id !== cat.id));
  };

  const handleSaveAll = async () => {
    const cleaned = drafts
      .map((c) => {
        const base: CategoryDef = {
          id: c.id.trim(),
          label_ar: c.label_ar.trim(),
          label_en: c.label_en.trim(),
        };
        if (showIntroFields) {
          if (c.heading_ar !== undefined) base.heading_ar = c.heading_ar.trim();
          if (c.heading_en !== undefined) base.heading_en = c.heading_en.trim();
          if (c.description_ar !== undefined) {
            base.description_ar = c.description_ar.trim();
          }
          if (c.description_en !== undefined) {
            base.description_en = c.description_en.trim();
          }
        }
        return base;
      })
      .filter((c) => c.id && c.label_ar && c.label_en);

    if (cleaned.length === 0) return;
    setSaving(true);
    try {
      await onSave(cleaned);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'h-10 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 px-3 text-xs text-[#101820] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#101820]/70 dark:text-[#F1F4F6]';
  const textareaCls =
    'w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 p-3 text-xs leading-relaxed text-[#101820] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#101820]/70 dark:text-[#F1F4F6]';

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <div className="space-y-5">
        {/* Existing Categories List */}
        <div className="space-y-3">
          {drafts.map((cat) => {
            const used = usageCounts[cat.id] ?? 0;
            const isExpanded = Boolean(expandedIds[cat.id]);
            return (
              <div
                key={cat.id}
                className="space-y-2.5 rounded-2xl border border-[#82939E]/20 bg-[#1D3444]/25 p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#82939E]">
                  <span dir="ltr" className="font-mono font-bold text-[#42D6B0]">
                    {cat.id}
                  </span>
                  <div className="flex items-center gap-2">
                    {used > 0 && <span>({used} عنصر)</span>}
                    {showIntroFields && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(cat.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#82939E]/25 bg-[#101820]/60 px-2.5 py-1 text-[11px] font-bold text-[#F1F4F6] transition hover:border-[#42D6B0] hover:text-[#42D6B0]"
                      >
                        <span>عنوان ووصف السلايدر</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                    {allowDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        aria-label={`حذف ${cat.label_ar}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-400/30 bg-red-500/10 text-red-400 transition hover:bg-red-500/20"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="block space-y-1 text-start">
                    <span className="block text-[11px] font-bold text-[#82939E]">
                      اسم الفلتر (عربي)
                    </span>
                    <input
                      type="text"
                      value={cat.label_ar}
                      onChange={(e) =>
                        handleUpdateField(cat.id, 'label_ar', e.target.value)
                      }
                      placeholder="الاسم بالعربية"
                      className={inputCls}
                    />
                  </label>
                  <label className="block space-y-1 text-start">
                    <span className="block text-[11px] font-bold text-[#82939E]">
                      اسم الفلتر (إنجليزي)
                    </span>
                    <input
                      type="text"
                      dir="ltr"
                      value={cat.label_en}
                      onChange={(e) =>
                        handleUpdateField(cat.id, 'label_en', e.target.value)
                      }
                      placeholder="English Label"
                      className={inputCls}
                    />
                  </label>
                </div>

                {showIntroFields && isExpanded && (
                  <div className="space-y-3 border-t border-[#82939E]/15 pt-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <label className="block space-y-1 text-start">
                        <span className="block text-[11px] font-bold text-[#42D6B0]">
                          عنوان السلايدر (عربي)
                        </span>
                        <input
                          type="text"
                          value={cat.heading_ar ?? ''}
                          onChange={(e) =>
                            handleUpdateField(
                              cat.id,
                              'heading_ar',
                              e.target.value,
                            )
                          }
                          placeholder="عنوان السلايدر بالعربية"
                          className={inputCls}
                        />
                      </label>
                      <label className="block space-y-1 text-start">
                        <span className="block text-[11px] font-bold text-[#42D6B0]">
                          عنوان السلايدر (إنجليزي)
                        </span>
                        <input
                          type="text"
                          dir="ltr"
                          value={cat.heading_en ?? ''}
                          onChange={(e) =>
                            handleUpdateField(
                              cat.id,
                              'heading_en',
                              e.target.value,
                            )
                          }
                          placeholder="Slider Heading (EN)"
                          className={inputCls}
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <label className="block space-y-1 text-start">
                        <span className="block text-[11px] font-bold text-[#42D6B0]">
                          وصف / فقرة السلايدر (عربي)
                        </span>
                        <textarea
                          rows={2}
                          value={cat.description_ar ?? ''}
                          onChange={(e) =>
                            handleUpdateField(
                              cat.id,
                              'description_ar',
                              e.target.value,
                            )
                          }
                          placeholder="فقرة تعريفية تظهر فوق السلايدر (اتركها فارغة لإخفائها)"
                          className={textareaCls}
                        />
                      </label>
                      <label className="block space-y-1 text-start">
                        <span className="block text-[11px] font-bold text-[#42D6B0]">
                          وصف / فقرة السلايدر (إنجليزي)
                        </span>
                        <textarea
                          rows={2}
                          dir="ltr"
                          value={cat.description_en ?? ''}
                          onChange={(e) =>
                            handleUpdateField(
                              cat.id,
                              'description_en',
                              e.target.value,
                            )
                          }
                          placeholder="Intro paragraph shown above slider (leave empty to hide)"
                          className={textareaCls}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add New Category */}
        <div className="space-y-3 rounded-2xl border border-dashed border-[#42D6B0]/40 bg-[#42D6B0]/5 p-4">
          <div className="text-xs font-black text-[#42D6B0]">
            إضافة تصنيف جديد
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={newLabelAr}
              onChange={(e) => setNewLabelAr(e.target.value)}
              placeholder="اسم الفلتر بالعربية (مثال: بوسترات)"
              className={inputCls}
            />
            <input
              type="text"
              dir="ltr"
              value={newLabelEn}
              onChange={(e) => setNewLabelEn(e.target.value)}
              placeholder="Filter Label (e.g. Posters)"
              className={inputCls}
            />
          </div>

          {showIntroFields && (
            <div className="space-y-2 border-t border-[#42D6B0]/20 pt-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={newHeadingAr}
                  onChange={(e) => setNewHeadingAr(e.target.value)}
                  placeholder="عنوان السلايدر (عربي — اختياري)"
                  className={inputCls}
                />
                <input
                  type="text"
                  dir="ltr"
                  value={newHeadingEn}
                  onChange={(e) => setNewHeadingEn(e.target.value)}
                  placeholder="Slider Heading (EN — optional)"
                  className={inputCls}
                />
              </div>
              <textarea
                rows={2}
                value={newDescAr}
                onChange={(e) => setNewDescAr(e.target.value)}
                placeholder="فقرة وصف السلايدر (عربي — اختياري)"
                className={textareaCls}
              />
              <textarea
                rows={2}
                dir="ltr"
                value={newDescEn}
                onChange={(e) => setNewDescEn(e.target.value)}
                placeholder="Slider description paragraph (EN — optional)"
                className={textareaCls}
              />
            </div>
          )}

          <button
            type="button"
            disabled={!newLabelAr.trim() || !newLabelEn.trim()}
            onClick={handleAdd}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1D3444] px-3.5 text-xs font-bold text-[#42D6B0] transition hover:bg-[#1D3444]/80 disabled:opacity-45"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            <span>إضافة للقائمة</span>
          </button>
        </div>

        {/* Save Button */}
        <button
          type="button"
          disabled={saving || drafts.length === 0}
          onClick={() => void handleSaveAll()}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#42D6B0] px-5 text-xs font-black text-[#101820] shadow-emerald-glow transition hover:brightness-105 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? 'جاري الحفظ...' : 'حفظ التصنيفات'}</span>
        </button>
      </div>
    </SlideOverDrawer>
  );
}
