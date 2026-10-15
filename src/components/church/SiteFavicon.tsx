import { useEffect } from 'react';
import { useChurchContent } from '@/data/church-content';

export default function SiteFavicon() {
  const { byKind } = useChurchContent();
  const logo = byKind('brand')[0]?.data.logoImage;
  useEffect(() => {
    if (!logo) return;
    const icon = document.createElement('link');
    icon.rel = 'icon';
    icon.href = logo;
    document.head.appendChild(icon);
    let active = true;
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (!active) return;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 64;
      const context = canvas.getContext('2d');
      if (!context || !image.naturalWidth || !image.naturalHeight) return;
      const scale = Math.min(64 / image.naturalWidth, 64 / image.naturalHeight);
      const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
      context.drawImage(image, (64 - width) / 2, (64 - height) / 2, width, height);
      try { icon.href = canvas.toDataURL('image/png'); icon.type = 'image/png'; } catch { /* The original logo URL remains usable without canvas access. */ }
    };
    image.src = logo;
    return () => { active = false; image.onload = null; icon.remove(); };
  }, [logo]);
  return null;
}