import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import ChurchHeader from '@/components/church/ChurchHeader';
import SiteFooter from '@/components/church/SiteFooter';
import { Button } from '@/components/ui/button';
import { useChurchContent, useLang } from '@/data/church-content';
import { parseRegistrationFields, registrationSchemaFor, splitRegistrationValues, type RegistrationField } from '@/data/event-registration';
import { supabase } from '@/integrations/supabase/client';

export default function EventRegistrationPage() {
  const { id } = useParams();
  const { byKind, loading } = useChurchContent();
  const { t, lang } = useLang();
  const event = byKind('event').find(e => e.id === id);
  const fieldDefs = parseRegistrationFields(byKind('registrationfield'));
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!event || busy) return;
    const parsed = registrationSchemaFor(fieldDefs).safeParse(values);
    if (!parsed.success) { setError(t('Jaza sehemu zote zinazohitajika kwa usahihi.', 'Fill in every required field correctly.')); return; }
    const f = splitRegistrationValues(fieldDefs, parsed.data as Record<string, string>);
    if (!f.full_name || !f.email) { setError(t('Jina na barua pepe ni lazima.', 'Name and email are required.')); return; }
    setBusy(true); setError('');
    const result = await supabase.rpc('register_for_event', { _event_id: event.id, _full_name: f.full_name, _email: f.email, _phone: f.phone, _church: f.church, _notes: f.notes });
    setBusy(false);
    if (result.error) setError(result.error.code === '23505' ? t('Barua pepe hii tayari imesajiliwa kwa tukio hili.', 'This email is already registered for this event.') : t('Usajili haukutumwa. Jaribu tena au wasiliana nasi.', 'Registration could not be submitted. Try again or contact us.'));
    else { setDone(true); setValues({}); }
  }
  const inputClass = 'mt-2 w-full border border-border bg-background p-3 rounded-sm';
  const renderField = (field: RegistrationField) => {
    const label = lang === 'en' ? field.label : field.label;
    const value = values[field.key] || '';
    const set = (v: string) => setValues({ ...values, [field.key]: v });
    return <label key={field.key} className="block text-sm font-semibold">{label}{field.required ? ' *' : ` (${t('si lazima', 'optional')})`}
      {field.type === 'textarea' ? <textarea maxLength={field.maxLength} rows={4} placeholder={field.placeholder} value={value} onChange={e => set(e.target.value)} className={inputClass} />
        : field.type === 'list' ? <select required={field.required} value={value} onChange={e => set(e.target.value)} className={inputClass}><option value="">{field.placeholder || t('— Chagua —', '— Choose —')}</option>{field.options.map(o => <option key={o} value={o}>{o}</option>)}</select>
        : <input required={field.required} type={field.type === 'email' ? 'email' : field.type === 'tel' ? 'tel' : 'text'} maxLength={field.maxLength} placeholder={field.placeholder} autoComplete={field.key === 'full_name' ? 'name' : field.key === 'email' ? 'email' : field.key === 'phone' ? 'tel' : undefined} value={value} onChange={e => set(e.target.value)} className={inputClass} />}
    </label>;
  };
  return <div className="ectf resource-page min-h-screen bg-background"><ChurchHeader /><main className="max-w-3xl mx-auto px-6 py-14">
    <Link to={`/events/${id}`} className="text-primary text-sm">← {t('Maelezo ya tukio', 'Event details')}</Link>
    <h1 className="mt-6 text-3xl font-semibold">{event?.data.title || t('Usajili wa tukio', 'Event registration')}</h1>
    {loading ? <p className="mt-8">{t('Inapakia…', 'Loading…')}</p> : !event || event.data.registrationMode !== 'internal' ? <p className="mt-8">{t('Usajili haujafunguliwa kwa tukio hili.', 'Registration is not open for this event.')}</p> : done ? <p role="status" className="mt-8 text-xl">{event.data.registrationThanks || t('Asante. Usajili wako umepokelewa.', 'Thank you. Your registration has been received.')}</p> : <form onSubmit={submit} className="mt-8 space-y-5">
      {event.data.registrationText && <p className="story-copy whitespace-pre-line">{event.data.registrationText}</p>}
      {fieldDefs.map(renderField)}
      <p className="text-sm text-muted-foreground">{t('Maelezo haya yataonekana kwa wasimamizi wa tovuti pekee.', 'These details are visible only to website administrators.')} <Link to="/privacy-policy" className="underline">{t('Sera ya faragha', 'Privacy policy')}</Link></p>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button disabled={busy} type="submit">{busy ? t('Inatuma…', 'Submitting…') : event.data.registrationLabel || t('Jisajili', 'Register')}</Button>
    </form>}
  </main><SiteFooter /></div>;
}
