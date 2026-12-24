import { useRef, useState } from 'react';
import { Image as ImageIcon, UploadCloud, X } from 'lucide-react';
import {
  uploadOptimizedToCloudinary,
  type CloudinaryUploadResult,
} from '../../../lib/imageOptimizer';

interface SmartDropzoneProps {
  valueUrl?: string;
  folder?: string;
  label?: string;
  onUploaded: (result: CloudinaryUploadResult) => void;
  onClear?: () => void;
}

export function SmartDropzone({
  valueUrl,
  folder = 'mazen-portfolio',
  label = 'اسحب الصورة هنا أو انقر للرفع (ضغط تلقائي WebP)',
  onUploaded,
  onClear,
}: SmartDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('يرجى اختيار ملف صورة صالح (PNG / JPG / WebP)');
      return;
    }

    setError(null);
    setUploading(true);
    setProgress(5);

    try {
      const result = await uploadOptimizedToCloudinary(file, {
        folder,
        onProgress: setProgress,
      });
      onUploaded(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'فشل رفع الصورة إلى Cloudinary',
      );
    } finally {
      setUploading(false);
    }
  };

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {valueUrl ? (
        <div className="relative overflow-hidden rounded-2xl border border-[#42D6B0]/40 bg-[#101820]/60 p-3">
          <img
            src={valueUrl}
            alt="Preview"
            className="mx-auto max-h-52 w-auto rounded-xl object-contain"
          />
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label="حذف الصورة"
              className="absolute end-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#101820]/85 text-[#F1F4F6] hover:bg-[#42D6B0] hover:text-[#101820]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          className={`flex w-full flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-all ${
            dragging
              ? 'border-[#42D6B0] bg-[#42D6B0]/15'
              : 'border-[#42D6B0]/45 bg-[#F1F4F6]/60 hover:border-[#42D6B0] dark:bg-[#1D3444]/40'
          }`}
        >
          {uploading ? (
            <div className="relative flex h-12 w-12 items-center justify-center">
              <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.18"
                  strokeWidth="3"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  fill="none"
                  stroke="#42D6B0"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span dir="ltr" className="absolute font-mono text-[10px] font-bold text-[#42D6B0]">
                {progress}%
              </span>
            </div>
          ) : (
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#101820] text-[#42D6B0]">
              {dragging ? (
                <ImageIcon className="h-5 w-5" />
              ) : (
                <UploadCloud className="h-5 w-5" />
              )}
            </span>
          )}
          <span className="text-xs font-bold sm:text-sm">
            {uploading ? 'جاري الضغط والرفع إلى Cloudinary...' : label}
          </span>
        </button>
      )}

      {error && (
        <p className="text-xs font-semibold text-red-400">{error}</p>
      )}
    </div>
  );
}
