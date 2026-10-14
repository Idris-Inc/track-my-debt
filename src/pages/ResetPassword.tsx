import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) { setMessage('Use at least 8 characters.'); return; }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setMessage(error.message); else { setDone(true); setMessage('Password updated. You can now manage the website.'); }
  }
  return <div className="ectf min-h-screen bg-secondary"><main className="max-w-md mx-auto px-6 py-16"><h1 className="text-3xl font-semibold mb-8">Set a new password</h1>
    {!done && <form onSubmit={submit} className="space-y-5"><label className="block text-sm font-semibold">New password<input required type="password" autoComplete="new-password" className="w-full rounded-sm border border-border bg-background px-3 py-2 mt-2" value={password} onChange={(e) => setPassword(e.target.value)} /></label><Button className="w-full">Save password</Button></form>}
    <p role="status" className="text-sm mt-5">{message}</p>{done && <Button asChild className="mt-4"><Link to="/admin">Go to admin</Link></Button>}</main></div>;
}
