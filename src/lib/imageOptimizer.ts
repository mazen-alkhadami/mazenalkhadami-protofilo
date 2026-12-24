import { adminApi } from './adminApi';

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
}

const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 0.86;

export async function compressToWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
    );
    const targetW = Math.max(1, Math.round(bitmap.width * scale));
    const targetH = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to initialize canvas context');
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY);
    });

    if (!blob) {
      throw new Error('Failed to compress image to WebP');
    }
    return blob;
  } finally {
    bitmap.close();
  }
}

export async function uploadOptimizedToCloudinary(
  file: File,
  options?: {
    folder?: string;
    onProgress?: (percent: number) => void;
  },
): Promise<CloudinaryUploadResult> {
  const folder = options?.folder ?? 'mazen-portfolio';
  options?.onProgress?.(10);

  const webpBlob = await compressToWebp(file);
  options?.onProgress?.(30);

  const sig = await adminApi.getUploadSignature(folder);
  options?.onProgress?.(45);

  const formData = new FormData();
  formData.append('file', webpBlob, `${file.name.replace(/\.[^.]+$/, '')}.webp`);
  formData.append('api_key', sig.apiKey);
  formData.append('timestamp', String(sig.timestamp));
  formData.append('signature', sig.signature);
  formData.append('folder', sig.folder);

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      'POST',
      `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
    );

    xhr.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      const uploadPct = 45 + Math.round((event.loaded / event.total) * 52);
      options?.onProgress?.(Math.min(97, uploadPct));
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText) as {
          secure_url?: string;
          public_id?: string;
          width?: number;
          height?: number;
          error?: { message?: string };
        };
        if (xhr.status >= 200 && xhr.status < 300 && json.secure_url && json.public_id) {
          options?.onProgress?.(100);
          resolve({
            secureUrl: json.secure_url,
            publicId: json.public_id,
            width: json.width ?? 0,
            height: json.height ?? 0,
          });
        } else {
          reject(
            new Error(json.error?.message || `Cloudinary error (${xhr.status})`),
          );
        }
      } catch {
        reject(new Error('Invalid response from Cloudinary'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.send(formData);
  });
}
