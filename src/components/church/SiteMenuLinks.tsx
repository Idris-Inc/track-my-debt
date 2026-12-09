import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { navigationChildren, safeLink, type ContentItem } from '@/data/church-content';

export function SiteMenuLink({ item, className, onNavigate }: { item: ContentItem; className?: string; onNavigate?: () => void }) {
  const href = safeLink(item.data.href || '/');
  return href.startsWith('https://') ? <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onNavigate}>{item.data.title}</a> : <Link to={href} className={className} onClick={onNavigate}>{item.data.title}</Link>;
}

export default function SiteMenuLinks({ entries, items, offices, onNavigate, ancestors = [], expanded = false }: { entries: ContentItem[]; items: ContentItem[]; offices: ContentItem[]; onNavigate?: () => void; ancestors?: string[]; expanded?: boolean }) {
  return <>{entries.filter(item => !ancestors.includes(item.id)).map(item => {
    const path = [...ancestors, item.id];
    const children = navigationChildren(item, items, offices).filter(child => !path.includes(child.id));
    return <div key={item.id}>
      <SiteMenuLink item={item} onNavigate={onNavigate} className="block text-sm p-2 rounded-sm hover:bg-secondary hover:text-primary break-words" />
      {children.length > 0 && (expanded ? <div className="mt-2 border-l border-border pl-3 font-normal"><SiteMenuLinks entries={children} items={items} offices={offices} ancestors={path} onNavigate={onNavigate} expanded /></div> : <details open={item.data.href === '/team' || undefined} className="ml-2 border-l border-border pl-3"><summary aria-label={item.data.title} className="cursor-pointer text-xs text-muted-foreground py-1 flex items-center gap-1"><ChevronDown className="w-3 h-3" />{item.data.title}</summary><SiteMenuLinks entries={children} items={items} offices={offices} ancestors={path} onNavigate={onNavigate} /></details>)}
    </div>;
  })}</>;
}