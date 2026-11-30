import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useLang } from '@/data/church-content';
import { applicationSchema, type ApplicationValues } from '@/data/job-application';

const initial: ApplicationValues = { full_name: '', email: '', phone: '', cv_link: '', message: '' };

export default function JobApplicationForm({ jobId, onClose }: { jobId: string; onClose: () => void }) {
  const { t } = useLang();
  const [values, setValues] = useState(initial);
  const [invalid, setInvalid] = useState(false);
  const submission = useMutation({
    mutationFn: async (input: ApplicationValues) => {
      const checked = applicationSchema.parse(input);
      const { error } = await supabase.rpc('apply_for_job', {
        _job_id: jobId, _full_name: checked.full_name, _email: checked.email,
        _phone: checked.phone, _cv_link: checked.cv_link, _message: checked.message,
      });
      if (error) throw error;
    },
    onSuccess: () => setValues(initial),
  });
  function submit(event: FormEvent) {
    event.preventDefault();
    if (submission.isPending || submission.isSuccess) return;
    const result = applicationSchema.safeParse(values);
    setInvalid(!result.success);
    if (result.success) submission.mutate(result.data);
  }
  const input = 'w-full mt-2 rounded-sm border border-border bg-background px-3 py-2 text-foreground';
  if (submission.isSuccess) return <p role="status" className="mt-6 border-t border-border pt-5 text-primary font-semibold">{t('Asante. Maombi yako yamehifadhiwa kwa ukaguzi.', 'Thank you. Your application has been saved for review.')}</p>;
  return <form onSubmit={submit} className="mt-6 border-t border-border pt-5 space-y-4">
    <h4 className="font-semibold">{t('Maombi ya kazi', 'Job application')}</h4>
    <label className="block text-sm font-semibold">{t('Jina kamili', 'Full name')} *<input required minLength={2} maxLength={120} autoComplete="name" className={input} value={values.full_name} onChange={e => setValues({ ...values, full_name: e.target.value })} /></label>
    <label className="block text-sm font-semibold">{t('Barua pepe', 'Email')} *<input required type="email" maxLength={255} autoComplete="email" className={input} value={values.email} onChange={e => setValues({ ...values, email: e.target.value })} /></label>
    <label className="block text-sm font-semibold">{t('Simu', 'Phone')}<input type="tel" maxLength={40} autoComplete="tel" className={input} value={values.phone} onChange={e => setValues({ ...values, phone: e.target.value })} /></label>
    <label className="block text-sm font-semibold">{t('Kiungo cha CV au kazi zako (https://)', 'CV or portfolio link (https://)')}<input type="url" maxLength={500} className={input} value={values.cv_link} onChange={e => setValues({ ...values, cv_link: e.target.value })} /></label>
    <label className="block text-sm font-semibold">{t('Barua ya maombi', 'Cover message')}<textarea rows={5} maxLength={4000} className={input} value={values.message} onChange={e => setValues({ ...values, message: e.target.value })} /></label>
    {invalid && <p role="alert" className="text-destructive text-sm">{t('Weka jina na barua pepe sahihi; tumia https:// kwa kiungo cha CV.', 'Enter a valid name and email; use https:// for the CV link.')}</p>}
    {submission.isError && <p role="alert" className="text-destructive text-sm">{t('Maombi hayajahifadhiwa. Jaribu tena au wasiliana nasi.', 'Your application was not saved. Try again or contact us.')}</p>}
    <div className="flex flex-wrap gap-3"><Button type="submit" disabled={submission.isPending}>{submission.isPending ? t('Inatuma…', 'Submitting…') : t('Tuma maombi', 'Submit application')}</Button><Button type="button" variant="ghost" disabled={submission.isPending} onClick={onClose}>{t('Ghairi', 'Cancel')}</Button></div>
  </form>;
}