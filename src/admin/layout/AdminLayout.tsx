import { useState, type ReactNode } from 'react';
import {
  Calculator,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Palette,
  Quote,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAdminAuth } from '../context/AdminAuthContext';

export type AdminTabId =
  | 'overview'
  | 'design'
  | 'projects'
  | 'testimonials'
  | 'leads'
  | 'pricing'
  | 'settings';

export const ADMIN_NAV_ITEMS: readonly {
  id: AdminTabId;
  label: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'overview', label: 'النظرة العامة', icon: LayoutDashboard },
  { id: 'design', label: 'أعمال التصميم', icon: Palette },
  { id: 'projects', label: 'المشاريع البرمجية', icon: Code2 },
  { id: 'testimonials', label: 'آراء العملاء', icon: Quote },
  { id: 'leads', label: 'طلبات العملاء', icon: Inbox },
  { id: 'pricing', label: 'حاسبة الأسعار والعروض', icon: Calculator },
  { id: 'settings', label: 'الإعدادات والروابط', icon: Settings },
];

interface AdminLayoutProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  isAvailable: boolean | null;
  availabilitySaving: boolean;
  onToggleAvailability: () => void;
  children: ReactNode;
}

export function AdminLayout({
  activeTab,
  onSelectTab,
  isAvailable,
  availabilitySaving,
  onToggleAvailability,
  children,
}: AdminLayoutProps) {
  const { isDark, toggleTheme } = useTheme();
  const { email, logout } = useAdminAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const logoSrc = isDark
    ? '/images/brand/logo-full-dark.png'
    : '/images/brand/logo-full-light.png';

  const markSrc = isDark
    ? '/images/brand/logo-mark-dark.png'
    : '/images/brand/logo-mark-light.png';

  const renderNavItems = (isMobile = false) =>
    ADMIN_NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const active = activeTab === item.id;
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => {
            onSelectTab(item.id);
            if (isMobile) setMobileOpen(false);
          }}
          title={collapsed && !isMobile ? item.label : undefined}
          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${
            active
              ? 'bg-[#42D6B0] text-[#101820] shadow-sm'
              : 'text-[#82939E] hover:bg-[#1D3444]/10 hover:text-[#101820] dark:hover:bg-[#1D3444]/60 dark:hover:text-[#F1F4F6]'
          } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
        >
          <Icon className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && (
            <span className="truncate">{item.label}</span>
          )}
        </button>
      );
    });

  return (
    <div
      dir="rtl"
      lang="ar"
      className="flex min-h-screen bg-[#F1F4F6] text-[#101820] dark:bg-[#101820] dark:text-[#F1F4F6]"
    >
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-e border-[#1D3444]/12 bg-[#FFFFFF] transition-all duration-200 dark:border-[#82939E]/20 dark:bg-[#1D3444]/40 lg:flex ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#1D3444]/10 px-4 dark:border-[#82939E]/20">
          <img
            src={collapsed ? markSrc : logoSrc}
            alt="MAZEN"
            className={
              collapsed
                ? 'mx-auto h-7 w-auto object-contain'
                : 'h-6 w-auto object-contain'
            }
          />
          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="طي القائمة"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#82939E] hover:bg-[#1D3444]/10 hover:text-[#101820] dark:hover:bg-[#101820]/50 dark:hover:text-[#42D6B0]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="توسيع القائمة"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#82939E] hover:bg-[#1D3444]/10 hover:text-[#42D6B0]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav aria-label="أقسام الاستوديو" className="flex-1 space-y-1.5 p-3">
          {renderNavItems(false)}
        </nav>

        {!collapsed && email && (
          <div className="border-t border-[#1D3444]/10 p-4 dark:border-[#82939E]/20">
            <div className="truncate text-[11px] font-semibold text-[#82939E]">
              مسجل الدخول كـ
            </div>
            <div dir="ltr" className="truncate text-xs font-bold">
              {email}
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#101820]/70 backdrop-blur-sm lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="flex h-full w-72 flex-col border-e border-[#42D6B0]/25 bg-[#FFFFFF] p-4 dark:bg-[#101820]">
            <div className="mb-5 flex items-center justify-between border-b border-[#82939E]/20 pb-3">
              <img
                src={logoSrc}
                alt="MAZEN"
                className="h-6 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="إغلاق"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#82939E] hover:text-[#42D6B0]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1.5">{renderNavItems(true)}</nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#1D3444]/10 bg-[#FFFFFF]/90 px-4 backdrop-blur-md dark:border-[#82939E]/20 dark:bg-[#101820]/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="القائمة"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#82939E]/25 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Live Availability Switch wired to /api/admin/settings */}
            <button
              type="button"
              disabled={isAvailable === null || availabilitySaving}
              onClick={onToggleAvailability}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#42D6B0]/35 bg-[#F1F4F6] px-3 py-1.5 text-xs font-bold transition-colors hover:border-[#42D6B0] disabled:opacity-50 dark:bg-[#1D3444]/75"
            >
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  isAvailable ? 'bg-[#42D6B0]' : 'bg-[#82939E]/45'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-[#101820] transition-transform ${
                    isAvailable ? '-translate-x-4' : '-translate-x-1'
                  }`}
                />
              </span>
              <span className="hidden sm:inline">
                {isAvailable === null
                  ? 'جاري التحميل...'
                  : isAvailable
                    ? 'متاح لمشاريع جديدة'
                    : 'مشغول حالياً'}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#82939E]/25 px-3 text-xs font-bold transition-colors hover:border-[#42D6B0] hover:text-[#42D6B0]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#42D6B0]" />
              <span className="hidden sm:inline">زيارة الموقع</span>
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="تبديل المظهر"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#82939E]/25 transition-colors hover:border-[#42D6B0]"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#42D6B0]" />
              ) : (
                <Moon className="h-4 w-4 text-[#1D3444]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void logout()}
              aria-label="تسجيل الخروج"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#82939E]/25 px-3 text-xs font-bold text-[#82939E] transition-colors hover:border-red-400/60 hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">خروج</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
