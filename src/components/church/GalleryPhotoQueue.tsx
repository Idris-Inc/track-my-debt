import { useEffect, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function GalleryPhotoQueue({ files, onChange, busy }: { files: File[]; onChange: (files: File[]) => void; busy: boolean }) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [files]);
  return <section className="space-y-3 border border-dashed border-border rounded-md p-4">
    <label className="block text-sm font-semibold"><span className="flex items-center gap-2"><Upload className="w-4 h-4" />Photos to save</span>
      <span className="block mt-2 text-xs font-normal text-muted-foreground">Keep original dimensions for the full-photo viewer. Gallery tiles use centred crops; uploaded originals are preserved.</span>
      <input aria-label="Photos to save" type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={busy} className="block mt-3 max-w-full font-normal" onChange={event => {
        const added = Array.from(event.target.files ?? []);
        const valid = added.filter(file => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && file.size <= 20 * 1024 * 1024);
        setError(valid.length !== added.length ? 'Choose JPG, PNG or WebP photos under 20 MB each.' : '');
        onChange([...files, ...valid.filter(file => !files.some(old => old.name === file.name && old.size === file.size && old.lastModified === file.lastModified))]);
        event.target.value = '';
      }} />
    </label>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    {!!files.length && <><p className="text-sm text-muted-foreground">{files.length} photo(s) ready to save</p><div className="grid grid-cols-2 sm:grid-cols-4 gap-3">{files.map((file, index) => <div key={`${file.name}-${file.lastModified}-${index}`} className="min-w-0 relative">
      <img src={previews[index]} alt={file.name} className="aspect-square w-full object-cover rounded-md" />
      <Button type="button" variant="secondary" size="icon" className="absolute top-1 right-1 h-7 w-7" disabled={busy} aria-label={`Remove ${file.name}`} onClick={() => onChange(files.filter((_, i) => i !== index))}><X className="w-4 h-4" /></Button>
      <p className="truncate text-xs mt-1" title={file.name}>{file.name}</p>
    </div>)}</div></>}
  </section>;
}