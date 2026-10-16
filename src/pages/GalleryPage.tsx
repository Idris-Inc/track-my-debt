import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, Images, X , ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { useChurchContent, useLang } from '@/data/church-content';

// Repeating mosaic: large feature, tall, wide tiles mixed with squares.
const tile = (i: number) => ['md:col-span-2 md:row-span-2', '', 'md:row-span-2', '', 'md:col-span-2', '', ''][i % 7];

export default function GalleryPage() {
  const { id } = useParams();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const albums = byKind('album');
  const allPhotos = byKind('photo');
  const album = albums.find((a) => a.id === id);
  const photos = allPhotos.filter((p) => p.data.album === id);
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    if (open === null) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') setOpen((v) => v === null ? v : (v + 1) % photos.length); if (e.key === 'ArrowLeft') setOpen((v) => v === null ? v : (v + photos.length - 1) % photos.length); };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  }, [open, photos.length]);

  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader />
    {id && album ? <main className="max-w-7xl mx-auto px-6 py-12">
      <Link to="/gallery" className="text-sm flex items-center gap-2 text-primary"><ArrowLeft className="w-4 h-4" />{t('Albamu zote', 'All albums')}</Link>
      <h1 className="text-4xl font-semibold mt-4">{album.data.title}</h1>
      {album.data.text && <p className="story-copy text-muted-foreground mt-3 max-w-2xl">{album.data.text}</p>}
      {photos.length ? <div className="grid grid-cols-2 md:grid-cols-4 auto-rows-[160px] md:auto-rows-[200px] gap-3 mt-10 grid-flow-dense">
        {photos.map((p, i) => <button key={p.id} type="button" onClick={() => setOpen(i)} className={`group relative overflow-hidden rounded-md ${tile(i)}`} aria-label={p.data.title || `${t('Picha', 'Photo')} ${i + 1}`}>
          <img src={p.data.image} alt={p.data.title || ''} loading="lazy" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
          {p.data.title && <span className="absolute inset-x-0 bottom-0 hero-shade p-3 text-left text-sm text-primary-foreground opacity-0 group-hover:opacity-100 transition-opacity">{p.data.title}</span>}
        </button>)}
      </div> : <p className="mt-10 p-8 border border-dashed border-border rounded-md text-muted-foreground">{t('Picha za albamu hii zitaongezwa hivi karibuni.', 'Photos for this album will be added soon.')}</p>}
    </main> : <main className="max-w-7xl mx-auto px-6 py-12">
      <p className="text-primary text-xs font-semibold">{t('MATUKIO KWA PICHA', 'MOMENTS IN PICTURES')}</p>
      <h1 className="text-4xl font-semibold mt-2">{t('Picha', 'Gallery')}</h1>
      {albums.length ? <div className="resource-card-grid mt-10">{albums.map((a) => {
        const inAlbum = allPhotos.filter((p) => p.data.album === a.id);
        const cover = a.data.image || inAlbum[0]?.data.image;
        const previews = inAlbum.slice(0, 4);
        return <Link key={a.id} to={`/gallery/${a.id}`} className="group block resource-card">
          <div className="aspect-[10/7] overflow-hidden grid grid-cols-2 grid-rows-2 gap-1 bg-secondary">
            {previews.length >= 4 ? previews.map((p) => <img key={p.id} src={p.data.image} alt="" loading="lazy" className="w-full h-full object-cover group-hover:opacity-90" />) : cover ? <img src={cover} alt="" loading="lazy" className="col-span-2 row-span-2 w-full h-full object-cover" /> : <span className="col-span-2 row-span-2 grid place-items-center"><Images className="w-10 h-10 text-muted-foreground" /></span>}
          </div>
          <div className="resource-card-body"><h2 className="font-semibold mt-3 group-hover:underline">{a.data.title}</h2>
          <p className="text-xs text-muted-foreground mt-1">{inAlbum.length} {t('picha', 'photos')}{a.data.date && ` · ${a.data.date}`}</p>{a.data.text && <p className="story-copy text-sm text-muted-foreground mt-3">{a.data.text}</p>}<span className="resource-more">{t('Tazama picha', 'View photos')}<ArrowRight className="w-4 h-4" /></span></div>
        </Link>;
      })}</div> : <p className="mt-10 p-8 border border-dashed border-border rounded-md text-muted-foreground">{loading ? '…' : id ? t('Albamu haikupatikana.', 'Album not found.') : t('Albamu zitaonekana hapa zikiongezwa na msimamizi.', 'Albums will appear here once added by the administrator.')}</p>}
    </main>}
    {open !== null && photos[open] && <div role="dialog" aria-modal="true" aria-label={t('Mtazamo wa picha', 'Photo viewer')} className="fixed inset-0 z-50 bg-ocean/95 grid place-items-center p-4" onClick={() => setOpen(null)}>
      <img src={photos[open].data.image} alt={photos[open].data.title || ''} className="max-h-[85vh] max-w-full object-contain rounded-md" onClick={(e) => e.stopPropagation()} />
      {photos[open].data.title && <p className="absolute bottom-6 inset-x-0 text-center text-primary-foreground">{photos[open].data.title}</p>}
      <Button variant="ghost" size="icon" aria-label={t('Funga', 'Close')} className="absolute top-4 right-4 text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setOpen(null)}><X /></Button>
      <Button variant="ghost" size="icon" aria-label={t('Iliyotangulia', 'Previous')} className="absolute left-4 text-primary-foreground hover:bg-primary-foreground/10" onClick={(e) => { e.stopPropagation(); setOpen((open + photos.length - 1) % photos.length); }}><ChevronLeft /></Button>
      <Button variant="ghost" size="icon" aria-label={t('Inayofuata', 'Next')} className="absolute right-4 text-primary-foreground hover:bg-primary-foreground/10" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % photos.length); }}><ChevronRight /></Button>
    </div>}
    <SiteFooter /></div>;
}
