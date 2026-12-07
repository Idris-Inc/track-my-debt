export type CropRatio = 'none' | '10:7' | '3:4' | '16:9' | '1:1';

export const cropRatioOptions: { value: CropRatio; label: string }[] = [
  { value: 'none', label: 'Original photo — logos and account details' },
  { value: '10:7', label: 'Wide card — 1000 × 700 px' },
  { value: '3:4', label: 'Portrait card — 900 × 1200 px' },
  { value: '16:9', label: 'Banner / live — 1600 × 900 px' },
  { value: '1:1', label: 'Square — 1000 × 1000 px' },
];

export function recommendedPhotoRatio(kind: string, key: string): CropRatio {
  if (/logo|bankDetailsImage|mobileDetailsImage|givingAccount_.*_image/i.test(key) || ['partner', 'footerlink', 'quicklink'].includes(kind)) return 'none';
  if (kind === 'leader') return '3:4';
  if (['slide', 'live', 'promotion'].includes(kind) || /worship|background/i.test(key)) return '16:9';
  return '10:7';
}

export function photoSizeLabel(ratio: CropRatio): string {
  return cropRatioOptions.find(option => option.value === ratio)?.label || '';
}

function ratioValue(ratio: CropRatio): number | null {
  if (ratio === 'none') return null;
  const [w, h] = ratio.split(':').map(Number);
  return w / h;
}

/** Largest centered rectangle of the target ratio that fits inside w x h. */
export function centerCrop(width: number, height: number, ratio: CropRatio): { sx: number; sy: number; sw: number; sh: number } {
  const target = ratioValue(ratio);
  if (!target || width <= 0 || height <= 0) return { sx: 0, sy: 0, sw: width, sh: height };
  const source = width / height;
  let sw = width;
  let sh = height;
  if (source > target) sw = Math.round(height * target);
  else sh = Math.round(width / target);
  return { sx: Math.round((width - sw) / 2), sy: Math.round((height - sh) / 2), sw, sh };
}

const MAX_EDGE = 1600;

/** Center-crops an image file to the chosen card ratio and downsizes very large photos. */
export async function cropImageToRatio(file: File, ratio: CropRatio): Promise<File> {
  if (ratio === 'none') return file;
  const bitmap = await createImageBitmap(file);
  try {
    const { sx, sy, sw, sh } = centerCrop(bitmap.width, bitmap.height, ratio);
    const scale = Math.min(1, MAX_EDGE / Math.max(sw, sh));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(sw * scale);
    canvas.height = Math.round(sh * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.88));
    if (!blob) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + (type === 'image/png' ? '.png' : '.jpg');
    return new File([blob], name, { type, lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}
