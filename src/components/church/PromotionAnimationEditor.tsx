import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { promotionEffects, promotionSteps, type PromotionStep } from '@/lib/promotion-animation';

export default function PromotionAnimationEditor({ data, onChange }: { data: Record<string, string>; onChange: (value: string) => void }) {
  const steps = promotionSteps(data);
  const update = (next: PromotionStep[]) => onChange(JSON.stringify(next));
  return <fieldset className="space-y-3 border-t border-border pt-5"><legend className="text-sm font-semibold">Repeating animation sequence</legend>
    {steps.map((step, index) => <div key={index} className="flex flex-wrap items-end gap-3">
      <label className="flex-1 min-w-32 text-sm">Effect {index + 1}<select aria-label={`Effect ${index + 1}`} className="mt-1 w-full border border-border rounded-sm bg-background px-3 py-2" value={step.effect} onChange={e => update(steps.map((s, i) => i === index ? { ...s, effect: e.target.value as PromotionStep['effect'] } : s))}>{promotionEffects.map(effect => <option key={effect} value={effect}>{effect === 'none' ? 'Still' : effect.charAt(0).toUpperCase() + effect.slice(1)}</option>)}</select></label>
      <label className="text-sm">Seconds<input aria-label={`Seconds for effect ${index + 1}`} type="number" min="1" max="120" className="block mt-1 w-24 border border-border rounded-sm bg-background px-3 py-2" value={step.seconds} onChange={e => update(steps.map((s, i) => i === index ? { ...s, seconds: Math.max(1, Math.min(120, Number(e.target.value) || 1)) } : s))} /></label>
      <Button type="button" variant="ghost" size="icon" aria-label={`Remove effect ${index + 1}`} title="Remove effect" disabled={steps.length === 1} onClick={() => update(steps.filter((_, i) => i !== index))}><Trash2 /></Button>
    </div>)}
    <Button type="button" variant="outline" size="sm" disabled={steps.length >= 12} onClick={() => update([...steps, { effect: 'fade', seconds: 6 }])}><Plus />Add effect</Button>
  </fieldset>;
}