import { Landmark, Smartphone } from 'lucide-react';
import { givingAccounts } from '@/data/flexible-content';
import { useLang, type ContentData } from '@/data/church-content';
import ScrollRow from './ScrollRow';

export default function GivingAccounts({ data }: { data: ContentData }) {
  const { t } = useLang();
  const accounts = (['bank', 'mobile'] as const).flatMap(type => {
    const title = data[`${type}DetailsTitle`] || '';
    const text = data[`${type}DetailsText`] || '';
    const image = data[`${type}DetailsImage`] || '';
    const first = text || image ? [{ prefix: type, title, text, image }] : [];
    return [...first, ...givingAccounts(data, type)].filter(account => account.title || account.text || account.image).map(account => ({ ...account, type, category: title }));
  });

  return <div className="mt-9 border-t border-current/25 pt-8 min-w-0">
    {accounts.length ? <ScrollRow autoScroll label={`${data.bankDetailsTitle} / ${data.mobileDetailsTitle}`}>
      {accounts.map(account => {
        const Icon = account.type === 'bank' ? Landmark : Smartphone;
        return <article key={account.prefix} className="snap-start shrink-0 w-[88%] sm:w-[85%] lg:w-[62%] bg-primary text-primary-foreground rounded-lg p-2 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 sm:gap-5 items-center">
          {account.image ? <a href={account.image} target="_blank" rel="noopener noreferrer" className="block min-w-0 rounded-md overflow-hidden"><img src={account.image} alt={account.title || account.category} loading="lazy" className="w-full h-auto max-h-80 object-contain" /></a> : <div className="flex items-center justify-center min-h-32 sm:min-h-56"><Icon className="h-16 w-16 text-accent" aria-hidden="true" /></div>}
          <div className="min-w-0 px-3 pb-4 sm:py-5 sm:pl-0 sm:pr-5">
            <p className="text-xs font-semibold text-primary-foreground/75 break-words">{account.category}</p>
            <h3 className="mt-2 text-xl font-semibold break-words">{account.title}</h3>
            {account.text && <p className="mt-3 text-sm leading-relaxed whitespace-pre-line break-words">{account.text}</p>}
          </div>
        </article>;
      })}
    </ScrollRow> : <p className="leading-relaxed">{t('Maelezo ya akaunti bado hayajawekwa. Wasiliana nasi kabla ya kutuma mchango.', 'Account details have not been published yet. Contact us before sending a contribution.')}</p>}
  </div>;
}