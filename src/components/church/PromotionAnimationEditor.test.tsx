import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import PromotionAnimationEditor from './PromotionAnimationEditor';

afterEach(cleanup);
it('allows administrators to set seconds and add different effects', () => {
  const onChange = vi.fn();
  render(<PromotionAnimationEditor data={{ animationSteps: '[{"effect":"zoom","seconds":4}]' }} onChange={onChange} />);
  fireEvent.change(screen.getByLabelText('Seconds for effect 1'), { target: { value: '9' } });
  expect(JSON.parse(onChange.mock.calls[0][0])).toEqual([{ effect: 'zoom', seconds: 9 }]);
  fireEvent.change(screen.getByLabelText('Effect 1'), { target: { value: 'tilt' } });
  expect(JSON.parse(onChange.mock.calls[1][0])[0].effect).toBe('tilt');
  fireEvent.click(screen.getByRole('button', { name: 'Add effect' }));
  expect(JSON.parse(onChange.mock.calls[2][0])).toHaveLength(2);
});