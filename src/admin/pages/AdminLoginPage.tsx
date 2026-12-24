import { useState, type FormEvent } from 'react';
import { ArrowRight, Lock, Mail, Sparkles } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

export function AdminLoginPage() {
  const { login } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'تعذر تسجيل الدخول، يرجى التحقق من البيانات',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir="rtl"
      lang="ar"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#101820] px-4 py-12 text-[#F1F4F6]"
    >
      {/* Ambient radial glow (blur-free) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 50% 18%, rgba(66,214,176,0.18), rgba(29,52,68,0.4) 50%, transparent 78%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl border border-[#42D6B0]/30 bg-[#1D3444]/60 p-7 shadow-2xl backdrop-blur-md sm:p-9">
        <div className="mb-7 flex flex-col items-center text-center">
          <img
            src="/images/brand/logo-full-dark.png"
            alt="MAZEN"
            className="h-9 w-auto object-contain"
          />
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#42D6B0]/35 bg-[#101820]/70 px-3 py-1 text-[11px] font-bold text-[#42D6B0]">
            <Sparkles className="h-3 w-3" />
            <span>استوديو الإدارة والتحكم</span>
          </span>
          <h1 className="mt-3 text-2xl font-black text-[#F1F4F6]">
            تسجيل الدخول للمشرف
          </h1>
          <p className="mt-1 text-xs text-[#82939E]">
            منطقة خاصة لإدارة الأعمال، المشاريع، وطلبات العملاء
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <label className="block space-y-1.5 text-start">
            <span className="block text-xs font-bold text-[#F1F4F6]">
              البريد الإلكتروني
            </span>
            <div className="relative">
              <Mail className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#42D6B0]" />
              <input
                type="email"
                dir="ltr"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="h-12 w-full rounded-xl border border-[#82939E]/30 bg-[#101820]/80 pe-4 ps-10 text-sm text-[#F1F4F6] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
          </label>

          <label className="block space-y-1.5 text-start">
            <span className="block text-xs font-bold text-[#F1F4F6]">
              كلمة المرور
            </span>
            <div className="relative">
              <Lock className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#42D6B0]" />
              <input
                type="password"
                dir="ltr"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="h-12 w-full rounded-xl border border-[#82939E]/30 bg-[#101820]/80 pe-4 ps-10 text-sm text-[#F1F4F6] placeholder:text-[#82939E] focus:border-[#42D6B0] focus:outline-none"
              />
            </div>
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2.5 text-xs font-bold text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#42D6B0] text-sm font-extrabold text-[#101820] shadow-emerald-glow transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-55"
          >
            <span>{submitting ? 'جاري التحقق...' : 'دخول إلى الاستوديو'}</span>
          </button>
        </form>

        <div className="mt-6 border-t border-[#82939E]/20 pt-4 text-center">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#82939E] transition-colors hover:text-[#42D6B0]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>العودة إلى الموقع الرئيسي</span>
          </a>
        </div>
      </div>
    </div>
  );
}
