import { TrendingUp, TrendingDown, Users, DollarSign, Phone, AlertTriangle } from 'lucide-react';
import { formatCurrency, getStatusColor } from '@/data/debtors';
import { useStore } from '@/data/store';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const { debtors: sampleDebtors, payments } = useStore();
const totalDebt = sampleDebtors.reduce((sum, d) => sum + d.balance, 0);
  const totalRecovered = payments.reduce((s, p) => s + p.amount, 0);
  const recoveryRate = ((totalRecovered / (totalDebt + totalRecovered)) * 100).toFixed(1);
  
  const stats = [
    { label: 'Total Outstanding', value: formatCurrency(totalDebt), icon: DollarSign, trend: '-2.3%', trendUp: false, color: 'text-destructive' },
    { label: 'Total Recovered', value: formatCurrency(totalRecovered), icon: TrendingUp, trend: '+12.5%', trendUp: true, color: 'text-success' },
    { label: 'Active Cases', value: sampleDebtors.length.toString(), icon: Users, trend: '+3', trendUp: false, color: 'text-info' },
    { label: 'Recovery Rate', value: `${recoveryRate}%`, icon: TrendingUp, trend: '+1.8%', trendUp: true, color: 'text-warning' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of debt recovery operations</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="glass-card p-5 stat-gradient">
            <div className="flex items-center justify-between mb-3">
              <span className="text-muted-foreground text-sm">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold text-foreground">{stat.value}</div>
            <div className={`text-xs mt-1 flex items-center gap-1 ${stat.trendUp ? 'text-success' : 'text-destructive'}`}>
              {stat.trendUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {stat.trend} from last month
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recovery Progress */}
        <div className="lg:col-span-2 glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Recovery by Status</h2>
          <div className="space-y-4">
            {(['unreached', 'contacted', 'negotiated', 'paying', 'defaulted'] as const).map(status => {
              const count = sampleDebtors.filter(d => d.status === status).length;
              const pct = ((count / sampleDebtors.length) * 100).toFixed(0);
              return (
                <div key={status} className="flex items-center gap-4">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${getStatusColor(status)}`}>{status}</span>
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${pct}%`, opacity: status === 'paying' ? 1 : 0.5 + (parseInt(pct) / 200) }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-16 text-right">{count} ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {sampleDebtors.flatMap(d => d.activities.map(a => ({ ...a, debtorName: d.name, debtorId: d.id })))
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .slice(0, 5)
              .map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/debtors/${activity.debtorId}`)}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    activity.type === 'payment' ? 'bg-success/20 text-success' :
                    activity.type === 'call' ? 'bg-info/20 text-info' :
                    activity.type === 'visit' ? 'bg-warning/20 text-warning' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {activity.type === 'call' ? <Phone className="w-3.5 h-3.5" /> :
                     activity.type === 'payment' ? <DollarSign className="w-3.5 h-3.5" /> :
                     <AlertTriangle className="w-3.5 h-3.5" />}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground truncate">{activity.debtorName}</p>
                    <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{activity.date}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Priority Cases */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Priority Cases</h2>
          <button onClick={() => navigate('/debtors')} className="text-sm text-primary hover:underline">View all</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-xs text-muted-foreground font-medium py-3 px-2">Ref</th>
                <th className="text-left text-xs text-muted-foreground font-medium py-3 px-2">Name</th>
                <th className="text-left text-xs text-muted-foreground font-medium py-3 px-2">Balance</th>
                <th className="text-left text-xs text-muted-foreground font-medium py-3 px-2">Status</th>
                <th className="text-left text-xs text-muted-foreground font-medium py-3 px-2">Last Contact</th>
              </tr>
            </thead>
            <tbody>
              {sampleDebtors
                .sort((a, b) => b.balance - a.balance)
                .slice(0, 4)
                .map((debtor) => (
                  <tr key={debtor.id} className="border-b border-border/50 hover:bg-muted/30 cursor-pointer transition-colors"
                    onClick={() => navigate(`/debtors/${debtor.id}`)}>
                    <td className="py-3 px-2 text-sm font-mono text-muted-foreground">{debtor.refNumber}</td>
                    <td className="py-3 px-2 text-sm text-foreground font-medium">{debtor.name}</td>
                    <td className="py-3 px-2 text-sm text-foreground">{formatCurrency(debtor.balance)}</td>
                    <td className="py-3 px-2">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full capitalize ${getStatusColor(debtor.status)}`}>
                        {debtor.status}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-sm text-muted-foreground">{debtor.lastContact || '—'}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
