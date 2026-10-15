export const promotionEffects = ['slide', 'fade', 'zoom', 'float', 'pulse', 'tilt', 'none'] as const;
export type PromotionEffect = typeof promotionEffects[number];
export type PromotionStep = { effect: PromotionEffect; seconds: number };

export function promotionSteps(data: Record<string, string>): PromotionStep[] {
  try {
    const parsed: unknown = JSON.parse(data.animationSteps || '[]');
    if (Array.isArray(parsed)) {
      const steps = parsed.slice(0, 12).flatMap((step): PromotionStep[] => {
        if (!step || typeof step !== 'object' || !promotionEffects.includes(step.effect)) return [];
        const seconds = Number(step.seconds);
        return [{ effect: step.effect, seconds: Number.isFinite(seconds) ? Math.min(120, Math.max(1, seconds)) : 6 }];
      });
      if (steps.length) return steps;
    }
  } catch { /* Old content still uses the single animation field. */ }
  if (data.animation === 'none') return [{ effect: 'none', seconds: 6 }];
  return [{ effect: 'slide', seconds: 6 }, { effect: 'float', seconds: 8 }, { effect: 'pulse', seconds: 6 }];
}