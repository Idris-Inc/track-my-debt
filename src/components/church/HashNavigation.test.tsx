import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HashNavigation from './HashNavigation';

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

it('follows the Give target after it becomes available', async () => {
  const scroll = vi.fn();
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { callback(0); return 1; });
  render(<MemoryRouter initialEntries={['/#give']}><HashNavigation /></MemoryRouter>);
  const target = document.createElement('section');
  target.id = 'give';
  target.scrollIntoView = scroll;
  await act(async () => { document.body.appendChild(target); });
  expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' });
  target.remove();
});