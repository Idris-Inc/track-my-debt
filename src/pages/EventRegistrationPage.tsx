import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang } from '@/data/church-content';
import { eventRegistrationSchema, type RegistrationFields } from '@/data/event-registration';
import { supabase } from '@/integrations/supabase/client';

export default function EventRegistrationPage() {
  const { id } = useParams();
  const { byKind, loading } = useChurchContent();
  const { t } = useLang();
  const event = byKind('event').find(e => e.id === id);
  const [fields, setFields] = useState<RegistrationFields>({ full_name: '', email: '', phone: '', church: '', notes: '' });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!event || busy) return;
    const parsed = eventRegistrationSchema.safeParse(fields);
    if (!parsed.success) { setError(t('Weka jina na barua pepe sahihi; hakikisha maelezo hayazidi kikomo.', 'Enter a valid name and email; keep details within the limits.')); return; }
    setBusy(true); setError('');
    const f = parsed.data;
    const result = await supabase.rpc('register_for_event', { _event_id: event.id, _full_name: f.full_name, _email: f.email, _phone: f.phone, _church: f.church, _notes: f.notes });
    setBusy(false);
    if (result.error) setError(result.error.code === '23505' ? t('Barua pepe hii tayari imesajiliwa kwa tukio hili.', 'This email is already registered for this event.') : t('Usajili haukutumwa. Jaribu tena au wasiliana nasi.', 'Registration could not be submitted. Try again or contact us.'));
    else { setDone(true); setFields({ full_name: '', email: '', phone: '', church: '', notes: '' }); }
  }
  const labels: [keyof RegistrationFields, string, number][] = [['full_name', t('Jina kamili', 'Full name'), 120], ['email', t('Barua pepe', 'Email'), 254], ['phone', t('Simu', 'Phone'), 40], ['church', t('Kanisa', 'Church'), 160], ['notes', t('Maelezo ya ziada', 'Additional details'), 1000]];
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main className="max-w-3xl mx-auto px-6 py-14">
    <Link to={`/events/${id}`} className="text-primary text-sm">← {t('Maelezo ya tukio', 'Event details')}</Link>
    <h1 className="mt-6 text-3xl font-semibold">{event?.data.title || t('Usajili wa tukio', 'Event registration')}</h1>
    {loading ? <p className="mt-8">{t('Inapakia…', 'Loading…')}</p> : !event || event.data.registrationMode !== 'internal' ? <p className="mt-8">{t('Usajili haujafunguliwa kwa tukio hili.', 'Registration is not open for this event.')}</p> : done ? <p role="status" className="mt-8 text-xl">{event.data.registrationThanks || t('Asante. Usajili wako umepokelewa.', 'Thank you. Your registration has been received.')}</p> : <form onSubmit={submit} className="mt-8 space-y-5">
      {event.data.registrationText && <p className="story-copy whitespace-pre-line">{event.data.registrationText}</p>}
      {labels.map(([key, label, max]) => <label key={key} className="block text-sm font-semibold">{label}{['full_name', 'email'].includes(key) ? ' *' : ` (${t('si lazima', 'optional')})`}{key === 'notes' ? <textarea maxLength={max} rows={4} value={fields[key]} onChange={e => setFields({ ...fields, [key]: e.target.value })} className="mt-2 w-full border border-border bg-background p-3 rounded-sm" /> : <input required={['full_name','email'].includes(key)} type={key === 'email' ? 'email' : key === 'phone' ? 'tel' : 'text'} maxLength={max} autoComplete={key === 'full_name' ? 'name' : key === 'phone' ? 'tel' : key === 'email' ? 'email' : undefined} value={fields[key]} onChange={e => setFields({ ...fields, [key]: e.target.value })} className="mt-2 w-full border border-border bg-background p-3 rounded-sm" />}</label>)}
      <p className="text-sm text-muted-foreground">{t('Maelezo haya yataonekana kwa wasimamizi wa tovuti pekee.', 'These details are visible only to website administrators.')} <Link to="/privacy-policy" className="underline">{t('Sera ya faragha', 'Privacy policy')}</Link></p>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button disabled={busy} type="submit">{busy ? t('Inatuma…', 'Submitting…') : event.data.registrationLabel || t('Jisajili', 'Register')}</Button>
    </form>}
  </main><SiteFooter /></div>;
}