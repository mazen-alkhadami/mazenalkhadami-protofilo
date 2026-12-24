import { Sparkles } from 'lucide-react';

interface AdminPlaceholderPageProps {
  title: string;
  description: string;
}

export function AdminPlaceholderPage({
  title,
  description,
}: AdminPlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="rounded-3xl border border-[#42D6B0]/30 bg-[#FFFFFF] p-8 text-center dark:bg-[#1D3444]/55 sm:p-12">
        <span className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#101820] text-[#42D6B0]">
          <Sparkles className="h-5 w-5" />
        </span>
        <h1 className="text-2xl font-black">{title}</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#82939E]">
          {description}
        </p>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#42D6B0]/35 bg-[#42D6B0]/12 px-4 py-1.5 text-xs font-bold text-[#1D3444] dark:text-[#42D6B0]">
          جاهز للتفعيل الكامل في المرحلة 2–3
        </div>
      </div>
    </div>
  );
}
