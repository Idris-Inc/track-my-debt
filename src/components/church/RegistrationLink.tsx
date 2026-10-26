import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLang, type ContentItem } from '@/data/church-content';
import { registrationDestination } from '@/data/event-registration';

export default function RegistrationLink({ event }: { event: ContentItem }) {
  const { t } = useLang();
  const href = registrationDestination(event.id, event.data.registrationMode, event.data.registrationLink);
  if (!href) return null;
  const label = event.data.registrationLabel || t('Jisajili', 'Register');
  return <Button asChild className="mt-6">{href.startsWith('https://') ? <a href={href} target="_blank" rel="noopener noreferrer">{label}<ArrowRight /></a> : <Link to={href}>{label}<ArrowRight /></Link>}</Button>;
}