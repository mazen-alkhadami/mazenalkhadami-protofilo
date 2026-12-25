import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { adminApi, type AdminSiteSettings } from '../../lib/adminApi';

interface AdminSettingsPageProps {
  initialSettings: AdminSiteSettings | null;
  onSaved: (next: AdminSiteSettings) => void;
  onNotify: (message: string) => void;
}

const DEFAULT_FORM: AdminSiteSettings = {
  id: 1,
  is_available: true,
  availability_label_ar: 'متاح لمشاريع جديدة',
  availability_label_en: 'Available for new projects',
  whatsapp_number: '967779628873',
  email: 'Mazenalkhadami123@gmail.com',
  github_url: 'https://github.com/mazen-alkhadami',
  linkedin_url: 'https://www.linkedin.com/in/mazen-alkhadami-10b08828b',
  instagram_url: 'https://www.instagram.com/l.i9iil',
  discount_enabled: true,
  discount_percent: 20,
  discount_hours: 48,
};

export function AdminSettingsPage({
  initialSettings,
  onSaved,
  onNotify,
}: AdminSettingsPageProps) {
  const [form, setForm] = useState<AdminSiteSettings>(
    initialSettings ?? DEFAULT_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSettings) {
      setForm(initialSettings);
    }
  }, [initialSettings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const payload: Partial<AdminSiteSettings> = {
        ...form,
        discount_percent: Math.max(
          0,
          Math.min(90, Math.round(Number(form.discount_percent) || 0)),
        ),
        discount_hours: Math.max(
          1,
          Math.min(720, Math.round(Number(form.discount_hours) || 48)),
        ),
      };
      const res = await adminApi.updateSettings(payload);
      setForm(res.settings);
      onSaved(res.settings);
      onNotify('تم حفظ الإعدادات في قاعدة البيانات بنجاح');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'تعذر حفظ الإعدادات، حاول مجدداً',
      );
    } finally {
      setSaving(false);
    }
  };

  const inputCls =
    'h-11 w-full rounded-xl border border-[#1D3444]/15 bg-[#F1F4F6]/80 px-4 text-sm text-[#101820] focus:border-[#42D6B0] focus:bg-[#FFFFFF] focus:outline-none dark:border-[#82939E]/30 dark:bg-[#101820]/70 dark:text-[#F1F4F6]';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-black sm:text-3xl">الإعدادات والروابط</h1>
        <p className="mt-1 text-xs text-[#82939E] sm:text-sm">
          تحكم في حالة التوفر، روابط التواصل الاجتماعي، وإعدادات عرض الخصم التلقائي
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
        {/* Availability Section */}
        <div className="rounded-3xl border border-[#1D3444]/12 bg-[#FFFFFF] p-6 dark:border-[#82939E]/20 dark:bg-[#1D3444]/55">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#82939E]/15 pb-3">
            <h2 className="text-base font-extrabold">حالة التوفر للمشاريع</h2>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    is_available: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#42D6B0]"
              />
              <span>متاح لاستقبال مشاريع جديدة</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">نص التوفر (عربي)</span>
              <input
                type="text"
                value={form.availability_label_ar}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    availability_label_ar: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </label>

            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">
                نص التوفر (إنجليزي)
              </span>
              <input
                type="text"
                dir="ltr"
                value={form.availability_label_en}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    availability_label_en: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </label>
          </div>
        </div>

        {/* Contact & Social Links */}
        <div className="rounded-3xl border border-[#1D3444]/12 bg-[#FFFFFF] p-6 dark:border-[#82939E]/20 dark:bg-[#1D3444]/55">
          <h2 className="mb-4 border-b border-[#82939E]/15 pb-3 text-base font-extrabold">
            قنوات التواصل والروابط الاجتماعية
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">
                رقم الواتساب (دولي بدون +)
              </span>
              <input
                type="text"
                dir="ltr"
                value={form.whatsapp_number}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    whatsapp_number: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </label>

            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">البريد الإلكتروني</span>
              <input
                type="email"
                dir="ltr"
                value={form.email}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, email: e.target.value }))
                }
                className={inputCls}
              />
            </label>

            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">رابط GitHub</span>
              <input
                type="url"
                dir="ltr"
                value={form.github_url}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, github_url: e.target.value }))
                }
                className={inputCls}
              />
            </label>

            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">رابط LinkedIn</span>
              <input
                type="url"
                dir="ltr"
                value={form.linkedin_url}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, linkedin_url: e.target.value }))
                }
                className={inputCls}
              />
            </label>

            <label className="block space-y-1.5 text-start sm:col-span-2">
              <span className="block text-xs font-bold">رابط Instagram</span>
              <input
                type="url"
                dir="ltr"
                value={form.instagram_url}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    instagram_url: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </label>
          </div>
        </div>

        {/* Discount Offer Controls */}
        <div className="rounded-3xl border border-[#1D3444]/12 bg-[#FFFFFF] p-6 dark:border-[#82939E]/20 dark:bg-[#1D3444]/55">
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#82939E]/15 pb-3">
            <h2 className="text-base font-extrabold">عرض الخصم في الحاسبة</h2>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
              <input
                type="checkbox"
                checked={form.discount_enabled}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    discount_enabled: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#42D6B0]"
              />
              <span>تفعيل العرض التلقائي</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">نسبة الخصم (%)</span>
              <input
                type="number"
                min={0}
                max={90}
                dir="ltr"
                value={form.discount_percent}
                onChange={(e) => {
                  const raw = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    discount_percent:
                      raw === '' ? 0 : Math.max(0, Math.min(90, Number(raw))),
                  }));
                }}
                className={inputCls}
              />
            </label>

            <label className="block space-y-1.5 text-start">
              <span className="block text-xs font-bold">
                مدة المؤقت (بالساعات)
              </span>
              <input
                type="number"
                min={1}
                max={720}
                dir="ltr"
                value={form.discount_hours}
                onChange={(e) => {
                  const raw = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    discount_hours:
                      raw === '' ? 1 : Math.max(1, Math.min(720, Number(raw))),
                  }));
                }}
                className={inputCls}
              />
            </label>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-red-400/40 bg-red-500/15 p-4 text-xs font-bold text-red-300">
            {error}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#42D6B0] px-7 text-sm font-extrabold text-[#101820] shadow-emerald-glow transition-opacity hover:opacity-95 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
