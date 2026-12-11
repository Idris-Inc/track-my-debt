export type CropRatio = 'none' | '10:7' | '3:4' | '16:9' | '16:10' | '16:7' | '8:5' | '3:2' | '4:3' | '1:1';

export const cropRatioOptions: { value: CropRatio; label: string }[] = [
  { value: 'none', label: 'Original photo — logos and account details' },
  { value: '10:7', label: 'Wide card — 1000 × 700 px' },
  { value: '3:4', label: 'Portrait card — 900 × 1200 px' },
  { value: '16:9', label: 'Banner / live — 1600 × 900 px' },
  { value: '16:10', label: 'Promotion — 1600 × 1000 px' },
  { value: '16:7', label: 'Office banner — 1600 × 700 px' },
  { value: '8:5', label: 'Spotlight card — 1600 × 1000 px' },
  { value: '3:2', label: 'Article photo — 1500 × 1000 px' },
  { value: '4:3', label: 'Related department — 1200 × 900 px' },
  { value: '1:1', label: 'Square — 1000 × 1000 px' },
];

export function recommendedPhotoRatio(kind: string, key: string): CropRatio {
  if (/logo|bankDetailsImage|mobileDetailsImage|givingAccount_.*_image/i.test(key) || ['partner', 'footerlink', 'quicklink', 'photo', 'contacts'].includes(kind)) return 'none';
  if (['leader', 'governance'].includes(kind)) return 'none';
  if (key === 'pastorImage' || kind === 'shortcut') return '1:1';
  if (kind === 'promotion') return '16:10';
  if (kind === 'about' && /^value\d+Image$/.test(key)) return '10:7';
  if (['slide', 'live', 'event', 'about', 'history', 'contacts', 'privacy', 'cookies', 'careers', 'page'].includes(kind) || kind === 'home' && !/DetailsImage|givingAccount/.test(key) || /worship|background/i.test(key)) return '16:9';
  return '10:7';
}

/** One upload can appear in several frames; list those honestly rather than promising one fixed display size. */
export function photoFrameRatios(kind: string, key: string): CropRatio[] {
  const primary = recommendedPhotoRatio(kind, key);
  if (primary === 'none') return ['none'];
  if (kind === 'story') return ['10:7', '16:9', '8:5', '3:2', '1:1'];
  if (kind === 'event') return ['16:9', '8:5', '3:2'];
  if (kind === 'slide') return ['16:9', '4:3'];
  if (['department', 'ministry'].includes(kind)) return ['10:7', '16:9', '4:3'];
  return [primary];
}

export function photoUploadGuidance(kind: string, key: string, choice: CropRatio | 'auto'): string {
  const recommended = recommendedPhotoRatio(kind, key);
  if (kind === 'governance') return 'Use a wide landscape photo, ideally 1600 × 700 px, for the office hero. Originals are preserved; the responsive banner crops to fill its frame, favouring the upper part of the photo. Keep faces away from the edges.';
  if (kind === 'leader') return 'No fixed width or height required: the card follows the original photo proportions and displays the whole image without cropping. Previously cropped uploads must be replaced with the original photo.';
  if (recommended === 'none') return kind === 'photo' ? 'Keep the original dimensions for the full-photo viewer. Gallery tiles fill their frames with a centred crop; batch uploads preserve the original too.' : 'No fixed dimensions: the frame follows the original image. The original photo, logo or account details are kept whole.';
  const frames = photoFrameRatios(kind, key).map(ratio => photoSizeLabel(ratio)).join('; ');
  const responsive = kind === 'slide' || kind === 'prayer' || kind === 'home' && key !== 'worshipImage';
  const selected = choice === 'auto' ? recommended : choice;
  return `Recommended source: ${photoSizeLabel(recommended)}. ${responsive ? 'The background frame changes with screen size and text; keep important details near the centre.' : `Display frames (proportional reference sizes): ${frames}.`} ${selected === 'none' ? 'Original upload is preserved; the displayed photo still fills its frame.' : `Upload crop: ${photoSizeLabel(selected)}. Cropping is centred; keep faces and important details near the centre.`}`;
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
