export type DebtorStatus = 'unreached' | 'contacted' | 'negotiated' | 'paying' | 'defaulted';

export interface Activity {
  id: string;
  type: 'call' | 'visit' | 'letter' | 'payment' | 'note';
  date: string;
  description: string;
  outcome?: string;
}

export interface RepaymentPlan {
  frequency: 'daily' | 'weekly' | 'monthly';
  amount: number;
  startDate: string;
  endDate: string;
  paid: number;
  remaining: number;
}

export interface Debtor {
  id: string;
  refNumber: string;
  name: string;
  contact: string;
  balance: number;
  currency: string;
  reason: string;
  status: DebtorStatus;
  employer?: string;
  address?: string;
  idNumber?: string;
  registeredDate: string;
  lastContact?: string;
  activities: Activity[];
  repaymentPlan?: RepaymentPlan;
}

export const sampleDebtors: Debtor[] = [
  {
    id: '1', refNumber: 'LLK-2025-001', name: 'Dr Joseph Salum Kiani',
    contact: '0784280299', balance: 1800000, currency: 'TZS',
    reason: 'Student approved payment', status: 'contacted',
    employer: 'Regional Hospital', address: 'Dar es Salaam',
    registeredDate: '2025-01-15', lastContact: '2025-04-28',
    activities: [
      { id: 'a1', type: 'call', date: '2025-04-28', description: 'Called debtor regarding outstanding balance', outcome: 'Promised to pay by May 15' },
      { id: 'a2', type: 'letter', date: '2025-03-10', description: 'First demand letter sent', outcome: 'Delivered' },
      { id: 'a3', type: 'note', date: '2025-01-15', description: 'Debtor registered from Excel import' },
    ],
  },
  {
    id: '2', refNumber: 'LLK-2025-002', name: 'Uless Mbiise',
    contact: '0769900002', balance: 901363, currency: 'TZS',
    reason: 'Left the Job', status: 'unreached',
    registeredDate: '2025-01-15',
    activities: [
      { id: 'a4', type: 'call', date: '2025-04-20', description: 'Attempted call - no answer', outcome: 'Unreachable' },
    ],
  },
  {
    id: '3', refNumber: 'LLK-2025-003', name: 'Dr. Muganyizi Elias',
    contact: '0732155409', balance: 250000, currency: 'TZS',
    reason: 'Left the Job', status: 'negotiated',
    registeredDate: '2025-01-15', lastContact: '2025-04-25',
    activities: [
      { id: 'a5', type: 'call', date: '2025-04-25', description: 'Negotiated repayment plan', outcome: 'Agreed to monthly installments' },
    ],
    repaymentPlan: { frequency: 'monthly', amount: 50000, startDate: '2025-05-01', endDate: '2025-09-01', paid: 0, remaining: 250000 },
  },
  {
    id: '4', refNumber: 'LLK-2025-004', name: 'Theresia Kavishe',
    contact: '0715799387', balance: 287620, currency: 'TZS',
    reason: 'Left the Job', status: 'paying',
    registeredDate: '2025-01-15', lastContact: '2025-05-01',
    activities: [
      { id: 'a6', type: 'payment', date: '2025-05-01', description: 'Payment received - TZS 50,000', outcome: 'Confirmed' },
      { id: 'a7', type: 'call', date: '2025-04-10', description: 'Agreed to repayment schedule', outcome: 'Cooperative' },
    ],
    repaymentPlan: { frequency: 'monthly', amount: 57524, startDate: '2025-04-01', endDate: '2025-09-01', paid: 50000, remaining: 237620 },
  },
  {
    id: '5', refNumber: 'LLK-2025-005', name: 'Issa Mramba',
    contact: '0757604361', balance: 798621, currency: 'TZS',
    reason: 'Left the Job', status: 'defaulted',
    registeredDate: '2025-01-15', lastContact: '2025-03-01',
    activities: [
      { id: 'a8', type: 'visit', date: '2025-03-01', description: 'Physical visit to last known address', outcome: 'Relocated - no forwarding address' },
      { id: 'a9', type: 'letter', date: '2025-02-15', description: 'Second demand letter sent', outcome: 'Returned undelivered' },
    ],
  },
  {
    id: '6', refNumber: 'LLK-2025-006', name: 'Dr Salvatory Mlaga',
    contact: '0717515520', balance: 7225837, currency: 'TZS',
    reason: 'Left the Job', status: 'contacted',
    employer: 'University Hospital', address: 'Mwanza',
    registeredDate: '2025-01-15', lastContact: '2025-04-30',
    activities: [
      { id: 'a10', type: 'call', date: '2025-04-30', description: 'Discussed repayment options', outcome: 'Requested more time' },
      { id: 'a11', type: 'letter', date: '2025-04-01', description: 'Formal demand letter with legal notice', outcome: 'Acknowledged' },
    ],
  },
];

export const formatCurrency = (amount: number, currency = 'TZS') => {
  return `${currency} ${amount.toLocaleString()}`;
};

export const getStatusColor = (status: DebtorStatus) => {
  const map: Record<DebtorStatus, string> = {
    unreached: 'bg-muted text-muted-foreground',
    contacted: 'bg-info/20 text-info',
    negotiated: 'bg-warning/20 text-warning',
    paying: 'bg-success/20 text-success',
    defaulted: 'bg-destructive/20 text-destructive',
  };
  return map[status];
};
