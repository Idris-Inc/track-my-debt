import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Debtor, Activity, DebtorStatus, sampleDebtors } from './debtors';

export interface Payment {
  id: string;
  debtorId: string;
  amount: number;
  date: string;
  method: 'cash' | 'bank' | 'mobile money' | 'cheque';
  reference: string;
}

export interface Settings {
  company: string;
  address: string;
  phone: string;
  email: string;
  signatory: string;
}

export interface TeamMember { id: string; name: string; email: string; role: 'admin' | 'supervisor' | 'collector' }

interface Store {
  debtors: Debtor[];
  payments: Payment[];
  settings: Settings;
  team: TeamMember[];
  addDebtors: (d: Omit<Debtor, 'id' | 'refNumber' | 'activities'>[]) => void;
  addActivity: (debtorId: string, a: Omit<Activity, 'id'>, status?: DebtorStatus) => void;
  addPayment: (p: Omit<Payment, 'id'>) => void;
  updateSettings: (s: Settings) => void;
  updateDebtor: (id: string, patch: Partial<Debtor>) => void;
  deleteDebtor: (id: string) => void;
  addMember: (m: Omit<TeamMember, 'id'>) => void;
  removeMember: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);
const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);

function usePersisted<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)); }, [key, v]);
  return [v, setV] as const;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [debtors, setDebtors] = usePersisted<Debtor[]>('llk-debtors', sampleDebtors);
  const [payments, setPayments] = usePersisted<Payment[]>('llk-payments', [
    { id: 'p1', debtorId: '4', amount: 50000, date: '2025-05-01', method: 'mobile money', reference: 'MPESA-8H2K1' },
  ]);
  const [settings, setSettings] = usePersisted<Settings>('llk-settings', {
    company: 'LLEKTA Recovery Ltd', address: 'P.O. Box 1234, Dar es Salaam', phone: '+255 700 000 000',
    email: 'recovery@llekta.co.tz', signatory: 'Head of Recoveries',
  });
  const [team, setTeam] = usePersisted<TeamMember[]>('llk-team', [
    { id: 't1', name: 'Ally Idris', email: 'ally@llekta.co.tz', role: 'admin' },
    { id: 't2', name: 'Neema Joseph', email: 'neema@llekta.co.tz', role: 'supervisor' },
    { id: 't3', name: 'Baraka Said', email: 'baraka@llekta.co.tz', role: 'collector' },
  ]);

  const addDebtors: Store['addDebtors'] = (list) => setDebtors(prev => {
    const year = new Date().getFullYear();
    return [...prev, ...list.map((d, i) => ({
      ...d, id: uid(), activities: [{ id: uid(), type: 'note' as const, date: today(), description: 'Debtor registered' }],
      refNumber: `LLK-${year}-${String(prev.length + i + 1).padStart(3, '0')}`,
    }))];
  });

  const addActivity: Store['addActivity'] = (debtorId, a, status) => setDebtors(prev => prev.map(d =>
    d.id !== debtorId ? d : { ...d, status: status ?? d.status, lastContact: a.date, activities: [{ ...a, id: uid() }, ...d.activities] }));

  const addPayment: Store['addPayment'] = (p) => {
    setPayments(prev => [{ ...p, id: uid() }, ...prev]);
    setDebtors(prev => prev.map(d => {
      if (d.id !== p.debtorId) return d;
      const balance = Math.max(0, d.balance - p.amount);
      const plan = d.repaymentPlan && { ...d.repaymentPlan, paid: d.repaymentPlan.paid + p.amount, remaining: Math.max(0, d.repaymentPlan.remaining - p.amount) };
      return {
        ...d, balance, repaymentPlan: plan, status: 'paying', lastContact: p.date,
        activities: [{ id: uid(), type: 'payment', date: p.date, description: `Payment received - TZS ${p.amount.toLocaleString()} via ${p.method}`, outcome: p.reference || 'Confirmed' }, ...d.activities],
      };
    }));
  };

  return (
    <Ctx.Provider value={{
      debtors, payments, settings, team, addDebtors, addActivity, addPayment,
      updateSettings: setSettings,
      updateDebtor: (id, patch) => setDebtors(p => p.map(d => d.id === id ? { ...d, ...patch } : d)),
      deleteDebtor: id => setDebtors(p => p.filter(d => d.id !== id)),
      addMember: m => setTeam(t => [...t, { ...m, id: uid() }]),
      removeMember: id => setTeam(t => t.filter(m => m.id !== id)),
    }}>{children}</Ctx.Provider>
  );
}

export const useStore = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error('useStore outside provider');
  return c;
};
export { today };
