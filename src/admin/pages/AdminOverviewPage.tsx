import {
  ArrowUpLeft,
  Code2,
  Inbox,
  Palette,
  Quote,
  Settings,
  Sparkles,
} from 'lucide-react';
import type { AdminOverviewData } from '../../lib/adminApi';
import type { AdminTabId } from '../layout/AdminLayout';

interface AdminOverviewPageProps {
  data: AdminOverviewData | null;
  loading: boolean;
  error: string | null;
  onNavigateTab: (tab: AdminTabId) => void;
  onRefresh: () => void;
}

const STATUS_BADGE: Record<string, string> = {
  new: 'bg-[#42D6B0]/20 text-[#42D6B0] border-[#42D6B0]/40',
  contacted: 'bg-[#1D3444] text-[#F1F4F6] border-[#82939E]/40',
  in_progress: 'bg-[#42D6B0] text-[#101820] border-[#42D6B0]',
  closed: 'bg-[#82939E]/20 text-[#82939E] border-[#82939E]/30',
};

const STATUS_LABEL: Record<string, string> = {
  new: 'جديد',
  contacted: 'تم التواصل',
  in_progress: 'قيد التنفيذ',
  closed: 'مغلق',
};

export function AdminOverviewPage({
  data,
  loading,
  error,
  onNavigateTab,
  onRefresh,
}: AdminOverviewPageProps) {
  const kpis = [
    {
      label: 'أعمال التصميم',
      value: data?.counts.design_works ?? 0,
      icon: Palette,
      tab: 'design' as AdminTabId,
    },
    {
      label: 'المشاريع البرمجية',
      value: data?.counts.software_projects ?? 0,
      icon: Code2,
      tab: 'projects' as AdminTabId,
    },
    {
      label: 'آراء العملاء',
      value: data?.counts.testimonials ?? 0,
      icon: Quote,
      tab: 'testimonials' as AdminTabId,
    },
    {
      label: 'طلبات جديدة',
      value: data?.counts.new_leads ?? 0,
      icon: Inbox,
      tab: 'leads' as AdminTabId,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black sm:text-3xl">النظرة العامة</h1>
          <p className="mt-1 text-xs text-[#82939E] sm:text-sm">
            ملخص مباشر لبيانات البورتفوليو من قاعدة بيانات Neon Postgres
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="rounded-xl border border-[#42D6B0]/40 bg-[#1D3444]/20 px-4 py-2 text-xs font-bold text-[#1D3444] transition-colors hover:bg-[#42D6B0] hover:text-[#101820] disabled:opacity-50 dark:text-[#42D6B0]"
        >
          {loading ? 'جاري التحديث...' : 'تحديث البيانات'}
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-400/40 bg-red-500/15 p-4 text-xs font-bold text-red-300">
          {error}
        </div>
      )}

      {(data?.counts.pending_testimonials ?? 0) > 0 && (
        <button
          type="button"
          onClick={() => onNavigateTab('testimonials')}
          className="flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#42D6B0]/45 bg-[#42D6B0]/12 px-5 py-3.5 text-start transition hover:bg-[#42D6B0]/18"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#101820] text-[#42D6B0]">
              <Quote className="h-4 w-4" />
            </span>
            <div>
              <div className="text-sm font-black text-[#101820] dark:text-[#F1F4F6]">
                توجد {data?.counts.pending_testimonials} تقييمات بانتظار الاعتماد
              </div>
              <div className="text-xs text-[#82939E]">
                اضغط هنا لمراجعتها ونشرها على الموقع
              </div>
            </div>
          </div>
          <span className="rounded-full bg-[#42D6B0] px-3.5 py-1 text-xs font-black text-[#101820]">
            مراجعة الآن
          </span>
        </button>
      )}

      {/* Bento KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigateTab(kpi.tab)}
              className="group flex flex-col justify-between rounded-2xl border border-[#1D3444]/12 bg-[#FFFFFF] p-5 text-start transition-all hover:-translate-y-0.5 hover:border-[#42D6B0]/60 dark:border-[#82939E]/20 dark:bg-[#1D3444]/55"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#101820] text-[#42D6B0]">
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowUpLeft className="h-4 w-4 text-[#82939E] transition-transform group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#42D6B0]" />
              </div>

              <div className="mt-4">
                <div dir="ltr" className="text-3xl font-black tabular-nums">
                  {loading ? '—' : kpi.value}
                </div>
                <div className="mt-1 text-xs font-bold text-[#82939E]">
                  {kpi.label}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bento Bottom Row: Quick Actions + Recent Leads */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Quick Actions */}
        <div className="rounded-3xl border border-[#1D3444]/12 bg-[#FFFFFF] p-6 dark:border-[#82939E]/20 dark:bg-[#1D3444]/55 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2 text-sm font-extrabold">
            <Sparkles className="h-4 w-4 text-[#42D6B0]" />
            <span>إجراءات سريعة</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNavigateTab('settings')}
              className="flex items-center justify-between rounded-2xl border border-[#82939E]/20 bg-[#F1F4F6]/80 p-4 text-start text-xs font-bold transition-colors hover:border-[#42D6B0] dark:bg-[#101820]/60"
            >
              <span>تعديل الإعدادات والروابط</span>
              <Settings className="h-4 w-4 text-[#42D6B0]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('design')}
              className="flex items-center justify-between rounded-2xl border border-[#82939E]/20 bg-[#F1F4F6]/80 p-4 text-start text-xs font-bold transition-colors hover:border-[#42D6B0] dark:bg-[#101820]/60"
            >
              <span>إدارة أعمال التصميم</span>
              <Palette className="h-4 w-4 text-[#42D6B0]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="flex items-center justify-between rounded-2xl border border-[#82939E]/20 bg-[#F1F4F6]/80 p-4 text-start text-xs font-bold transition-colors hover:border-[#42D6B0] dark:bg-[#101820]/60"
            >
              <span>إدارة المشاريع البرمجية</span>
              <Code2 className="h-4 w-4 text-[#42D6B0]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('leads')}
              className="flex items-center justify-between rounded-2xl border border-[#82939E]/20 bg-[#F1F4F6]/80 p-4 text-start text-xs font-bold transition-colors hover:border-[#42D6B0] dark:bg-[#101820]/60"
            >
              <span>متابعة طلبات العملاء</span>
              <Inbox className="h-4 w-4 text-[#42D6B0]" />
            </button>
          </div>
        </div>

        {/* Recent Leads */}
        <div className="rounded-3xl border border-[#1D3444]/12 bg-[#FFFFFF] p-6 dark:border-[#82939E]/20 dark:bg-[#1D3444]/55 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-extrabold">
              <Inbox className="h-4 w-4 text-[#42D6B0]" />
              <span>أحدث طلبات العملاء</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('leads')}
              className="text-xs font-bold text-[#42D6B0] hover:underline"
            >
              عرض الكل
            </button>
          </div>

          {!data || data.recent_leads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#82939E]/30 py-10 text-center text-xs text-[#82939E]">
              لا توجد طلبات واردة مسجلة في قاعدة البيانات بعد.
            </div>
          ) : (
            <div className="space-y-2.5">
              {data.recent_leads.map((lead) => (
                <div
                  key={lead.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#82939E]/15 bg-[#F1F4F6]/70 px-4 py-3 dark:bg-[#101820]/55"
                >
                  <div>
                    <div className="text-sm font-extrabold">
                      {lead.client_name}
                    </div>
                    <div className="text-xs text-[#82939E]">
                      {lead.project_type || lead.contact_info}
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                      STATUS_BADGE[lead.status] ?? STATUS_BADGE.new
                    }`}
                  >
                    {STATUS_LABEL[lead.status] ?? lead.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
