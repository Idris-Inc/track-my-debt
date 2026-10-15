import { NavLink } from 'react-router-dom';
import { churchNavigation, useChurchContent, useLang } from '@/data/church-content';

export default function ResourceNavigation() {
  const { byKind } = useChurchContent();
  const { t } = useLang();
  return <nav aria-label={t('Gundua ECF', 'Explore ECF')} className="resource-navigation border-b border-border bg-secondary"><div className="max-w-7xl mx-auto px-6 md:px-8 flex flex-wrap gap-x-7 gap-y-2 py-4">{churchNavigation(byKind('nav')).filter(item => !item.data.href.includes('#')).map(item => <NavLink key={item.id} to={item.data.href} className={({isActive}) => `text-sm py-1 border-b-2 ${isActive ? 'border-accent text-primary font-semibold' : 'border-transparent text-muted-foreground hover:text-primary'}`}>{item.data.title}</NavLink>)}</div></nav>;
}