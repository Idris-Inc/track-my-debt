import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, MapPin, Mail, Building, CreditCard, Calendar, FileText, DollarSign, AlertTriangle } from 'lucide-react';
import { formatCurrency, getStatusColor } from '@/data/debtors';
import { useStore } from '@/data/store';
import { useState } from 'react';
import AIRecommendation from '@/components/debtors/AIRecommendation';
import LogActivityDialog, { ActivityPrefill } from '@/components/debtors/LogActivityDialog';
import RecordPaymentDialog from '@/components/debtors/RecordPaymentDialog';

export default function DebtorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { debtors: sampleDebtors } = useStore();
  const [logOpen, setLogOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [prefill, setPrefill] = useState<ActivityPrefill | undefined>();
  const debtor = sampleDebtors.find(d => d.id === id);

  if (!debtor) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
        <p>Debtor not found.</p>
        <button onClick={() => navigate('/debtors')} className="text-primary mt-2 hover:underline">Back to debtors</button>
      </div>
    );
  }

  const activityIcon = (type: string) => {
    switch (type) {
      case 'call': return <Phone className="w-4 h-4" />;
      case 'visit': return <MapPin className="w-4 h-4" />;
      case 'letter': return <FileText className="w-4 h-4" />;
      case 'payment': return <DollarSign className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const activityColor = (type: string) => {
    switch (type) {
      case 'call': return 'bg-info/20 text-info border-info/30';
      case 'visit': return 'bg-warning/20 text-warning border-warning/30';
      case 'letter': return 'bg-muted text-muted-foreground border-border';
      case 'payment': return 'bg-success/20 text-success border-success/30';
      default: return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-4">
        <button onClick={() => navigate('/debtors')} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <ArrowLeft className="w-5 h-5 text-muted-foreground" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">{debtor.name}</h1>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${getStatusColor(debtor.status)}`}>
              {debtor.status}
            </span>
          </div>
          <p className="text-muted-foreground text-sm mt-0.5 font-mono">{debtor.refNumber}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/letters')} className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg text-sm hover:bg-muted/80 transition-colors">
            <FileText className="w-4 h-4" /> Generate Letter
          </button>
          <button onClick={() => setPayOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-muted text-foreground rounded-lg text-sm hover:bg-muted/80 transition-colors">
            <DollarSign className="w-4 h-4" /> Record Payment
          </button>
          <button onClick={() => { setPrefill(undefined); setLogOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Phone className="w-4 h-4" /> Log Activity
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info */}
        <div className="space-y-4">
          <AIRecommendation debtor={debtor} onApply={p => { setPrefill(p); setLogOpen(true); }} />
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Debtor Information</h3>
            <div className="space-y-3">
              {[
                { icon: Phone, label: 'Contact', value: debtor.contact },
                { icon: Building, label: 'Employer', value: debtor.employer || '—' },
                { icon: MapPin, label: 'Address', value: debtor.address || '—' },
                { icon: Calendar, label: 'Registered', value: debtor.registeredDate },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <item.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="text-sm text-foreground">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-foreground mb-4">Financial Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Outstanding</span>
                <span className="text-sm text-foreground font-bold">{formatCurrency(debtor.balance)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Reason</span>
                <span className="text-sm text-foreground">{debtor.reason}</span>
              </div>
              {debtor.repaymentPlan && (
                <>
                  <div className="border-t border-border pt-3 mt-3">
                    <p className="text-xs text-muted-foreground mb-2">Repayment Plan</p>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Installment</span>
                      <span className="text-foreground">{formatCurrency(debtor.repaymentPlan.amount)} / {debtor.repaymentPlan.frequency}</span>
                    </div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-muted-foreground">Paid so far</span>
                      <span className="text-success font-medium">{formatCurrency(debtor.repaymentPlan.paid)}</span>
                    </div>
                    <div className="w-full h-2 bg-muted rounded-full mt-3 overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${(debtor.repaymentPlan.paid / (debtor.repaymentPlan.paid + debtor.repaymentPlan.remaining)) * 100}%` }}
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Activity Timeline */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-6">Activity Timeline</h3>
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-6">
              {[...debtor.activities]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((activity, i) => (
                  <div key={activity.id} className="relative pl-12 animate-slide-in" style={{ animationDelay: `${i * 100}ms` }}>
                    <div className={`absolute left-0 top-0 w-8 h-8 rounded-full flex items-center justify-center border ${activityColor(activity.type)}`}>
                      {activityIcon(activity.type)}
                    </div>
                    <div className="glass-card p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-medium text-primary capitalize">{activity.type}</span>
                        <span className="text-xs text-muted-foreground">{activity.date}</span>
                      </div>
                      <p className="text-sm text-foreground">{activity.description}</p>
                      {activity.outcome && (
                        <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1">
                          <CreditCard className="w-3 h-3" /> Outcome: {activity.outcome}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
      <LogActivityDialog debtor={debtor} open={logOpen} onOpenChange={setLogOpen} prefill={prefill} />
      <RecordPaymentDialog debtor={debtor} open={payOpen} onOpenChange={setPayOpen} />
    </div>
  );
}
