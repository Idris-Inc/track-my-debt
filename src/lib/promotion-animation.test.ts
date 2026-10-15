import { describe, expect, it } from 'vitest';
import { promotionSteps } from './promotion-animation';

describe('promotion sequences', () => {
  it('keeps legacy none and supplies a varied legacy sequence', () => {
    expect(promotionSteps({ animation: 'none' })[0].effect).toBe('none');
    expect(promotionSteps({ animation: 'slide' }).map(s => s.effect)).toEqual(['slide', 'float', 'pulse']);
  });
  it('rejects unknown effects and clamps durations', () => {
    expect(promotionSteps({ animationSteps: JSON.stringify([{ effect: 'bad', seconds: 5 }, { effect: 'zoom', seconds: -3 }, { effect: 'fade', seconds: 900 }]) })).toEqual([{ effect: 'zoom', seconds: 1 }, { effect: 'fade', seconds: 120 }]);
    expect(promotionSteps({ animationSteps: '{' })).toHaveLength(3);
  });
});