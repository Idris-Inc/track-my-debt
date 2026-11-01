import { Link } from 'react-router-dom';
import { departmentDirectory, directoryRoots, type DirectoryEntry } from '@/data/department-directory';
import { useChurchContent, useLang } from '@/data/church-content';

function Branches({ entries, all, onNavigate, ancestors = [] }: { entries: DirectoryEntry[]; all: DirectoryEntry[]; onNavigate?: () => void; ancestors?: string[] }) {
  return <ul className={ancestors.length ? 'ml-2 pl-3 border-l border-border' : ''}>{entries.map(entry => {
    const path = [...ancestors, entry.id];
    const children = all.filter(child => child.data.parent === entry.id && !path.includes(child.id));
    return <li key={entry.id}><Link to={entry.href} onClick={onNavigate} className="block text-sm p-2 rounded-sm hover:bg-secondary hover:text-primary">{entry.data.title}</Link>{children.length > 0 && <Branches entries={children} all={all} onNavigate={onNavigate} ancestors={path} />}</li>;
  })}</ul>;
}

export default function MinistryMenuGroups({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const { byKind } = useChurchContent();
  const { t } = useLang();
  const groups = departmentDirectory(byKind('departmentcategory'), byKind('department'), byKind('ministry'), t('Nyingine', 'Other')).filter(group => group.entries.length);
  return <>{groups.map(group => mobile ? <details key={group.id}><summary className="py-2 px-3 text-sm font-semibold cursor-pointer">{group.title}</summary><Branches entries={directoryRoots(group.entries)} all={group.entries} onNavigate={onNavigate} /></details> : <div key={group.id}><p className="text-xs text-muted-foreground font-semibold mb-2">{group.title}</p><Branches entries={directoryRoots(group.entries)} all={group.entries} /></div>)}</>;
}