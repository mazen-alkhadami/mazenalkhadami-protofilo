import { useCallback, useEffect, useState } from 'react';
import {
  adminApi,
  type AdminOverviewData,
  type AdminSiteSettings,
} from '../lib/adminApi';
import {
  UndoToastStack,
  useUndoToast,
} from './components/ui/UndoToast';
import {
  AdminAuthProvider,
  useAdminAuth,
} from './context/AdminAuthContext';
import { AdminLayout, type AdminTabId } from './layout/AdminLayout';
import { AdminDesignWorksPage } from './pages/AdminDesignWorksPage';
import { AdminLeadsPage } from './pages/AdminLeadsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminOverviewPage } from './pages/AdminOverviewPage';
import { AdminPricingPage } from './pages/AdminPricingPage';
import { AdminProjectsPage } from './pages/AdminProjectsPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';
import { AdminTestimonialsPage } from './pages/AdminTestimonialsPage';

function AdminStudioShell() {
  const { authenticated, loading: authLoading } = useAdminAuth();
  const { toasts, pushToast, dismiss } = useUndoToast();

  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [availabilitySaving, setAvailabilitySaving] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!authenticated) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const res = await adminApi.getOverview();
      setOverview(res);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'تعذر تحميل بيانات الاستوديو',
      );
    } finally {
      setDataLoading(false);
    }
  }, [authenticated]);

  useEffect(() => {
    if (authenticated) {
      void loadOverview();
    }
  }, [authenticated, loadOverview]);

  const handleToggleAvailability = async () => {
    if (!overview?.settings) return;
    const nextVal = !overview.settings.is_available;
    setAvailabilitySaving(true);
    try {
      const res = await adminApi.updateSettings({ is_available: nextVal });
      setOverview((prev) =>
        prev ? { ...prev, settings: res.settings } : prev,
      );
      pushToast(
        nextVal
          ? 'تم تحديث الحالة إلى: متاح لمشاريع جديدة'
          : 'تم تحديث الحالة إلى: مشغول حالياً',
      );
    } catch (err) {
      pushToast(
        err instanceof Error ? err.message : 'فشل تحديث حالة التوفر',
      );
    } finally {
      setAvailabilitySaving(false);
    }
  };

  const handleSettingsSaved = (next: AdminSiteSettings) => {
    setOverview((prev) => (prev ? { ...prev, settings: next } : prev));
  };

  if (authLoading) {
    return (
      <div
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#101820] text-sm font-bold text-[#42D6B0]"
      >
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLoginPage />;
  }

  return (
    <>
      <AdminLayout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isAvailable={overview?.settings?.is_available ?? null}
        availabilitySaving={availabilitySaving}
        onToggleAvailability={() => void handleToggleAvailability()}
      >
        {activeTab === 'overview' && (
          <AdminOverviewPage
            data={overview}
            loading={dataLoading}
            error={dataError}
            onNavigateTab={setActiveTab}
            onRefresh={() => void loadOverview()}
          />
        )}

        {activeTab === 'design' && (
          <AdminDesignWorksPage
            onNotify={pushToast}
            onCountsChanged={() => void loadOverview()}
          />
        )}

        {activeTab === 'projects' && (
          <AdminProjectsPage
            onNotify={pushToast}
            onCountsChanged={() => void loadOverview()}
          />
        )}

        {activeTab === 'testimonials' && (
          <AdminTestimonialsPage
            onNotify={pushToast}
            onCountsChanged={() => void loadOverview()}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSettingsPage
            initialSettings={overview?.settings ?? null}
            onSaved={handleSettingsSaved}
            onNotify={(msg) => pushToast(msg)}
          />
        )}

        {activeTab === 'leads' && (
          <AdminLeadsPage
            onNotify={pushToast}
            onCountsChanged={() => void loadOverview()}
          />
        )}

        {activeTab === 'pricing' && (
          <AdminPricingPage
            initialSettings={overview?.settings ?? null}
            onSettingsSaved={handleSettingsSaved}
            onNotify={pushToast}
          />
        )}
      </AdminLayout>

      <UndoToastStack toasts={toasts} onDismiss={dismiss} />
    </>
  );
}

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <AdminStudioShell />
    </AdminAuthProvider>
  );
}
