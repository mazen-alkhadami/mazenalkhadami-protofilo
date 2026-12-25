import { useEffect, useState } from 'react';
import { FolderPlus, Loader2, Save, Trash2 } from 'lucide-react';
import type { CategoryDef } from '../../lib/adminApi';
import { SlideOverDrawer } from './ui/SlideOverDrawer';

interface CategoryManagerDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  categories: CategoryDef[];
  allowDelete: boolean;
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
  usageCounts = {},
  onSave,
}: CategoryManagerDrawerProps) {
  const [drafts, setDrafts] = useState<CategoryDef[]>(categories);
  const [newLabelAr, setNewLabelAr] = useState('');
  const [newLabelEn, setNewLabelEn] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDrafts(categories);
      setNewLabelAr('');
      setNewLabelEn('');
    }
  }, [isOpen, categories]);

  const handleUpdateLabel = (
    id: string,
    field: 'label_ar' | 'label_en',
    val: string,
  ) => {
    setDrafts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    );
  };

  const handleAdd = () => {
    const ar = newLabelAr.trim();
    const en = newLabelEn.trim();
    if (!ar || !en) return;

    let id = slugifyId(en);
    if (drafts.some((d) => d.id === id)) {
      id = `${id}-${Date.now().toString(36).slice(-3)}`;
    }
    setDrafts((prev) => [...prev, { id, label_ar: ar, label_en: en }]);
    setNewLabelAr('');
    setNewLabelEn('');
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
      .map((c) => ({
        id: c.id.trim(),
        label_ar: c.label_ar.trim(),
        label_en: c.label_en.trim(),
      }))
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

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <div className="space-y-5">
        {/* Existing Categories List */}
        <div className="space-y-2.5">
          {drafts.map((cat) => {
            const used = usageCounts[cat.id] ?? 0;
            return (
              <div
                key={cat.id}
                className="space-y-2 rounded-2xl border border-[#82939E]/20 bg-[#1D3444]/25 p-3.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#82939E]">
                  <span dir="ltr" className="font-mono font-bold text-[#42D6B0]">
                    {cat.id}
                  </span>
                  <div className="flex items-center gap-2">
                    {used > 0 && <span>({used} عنصر)</span>}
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
                  <input
                    type="text"
                    value={cat.label_ar}
                    onChange={(e) =>
                      handleUpdateLabel(cat.id, 'label_ar', e.target.value)
                    }
                    placeholder="الاسم بالعربية"
                    className={inputCls}
                  />
                  <input
                    type="text"
                    dir="ltr"
                    value={cat.label_en}
                    onChange={(e) =>
                      handleUpdateLabel(cat.id, 'label_en', e.target.value)
                    }
                    placeholder="English Label"
                    className={inputCls}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Add New Category */}
        <div className="space-y-2.5 rounded-2xl border border-dashed border-[#42D6B0]/40 bg-[#42D6B0]/5 p-4">
          <div className="text-xs font-black text-[#42D6B0]">
            إضافة تصنيف جديد
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={newLabelAr}
              onChange={(e) => setNewLabelAr(e.target.value)}
              placeholder="الاسم بالعربية (مثال: بوسترات)"
              className={inputCls}
            />
            <input
              type="text"
              dir="ltr"
              value={newLabelEn}
              onChange={(e) => setNewLabelEn(e.target.value)}
              placeholder="English (e.g. Posters)"
              className={inputCls}
            />
          </div>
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
