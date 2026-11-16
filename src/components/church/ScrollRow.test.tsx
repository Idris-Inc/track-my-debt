import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import ScrollRow from './ScrollRow';

/** jsdom has no layout engine, so fake a row whose content is wider than its box. */
const fakeLayout = () => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 300 });
  Object.defineProperty(HTMLElement.prototype, 'scrollWidth', { configurable: true, value: 900 });
  Object.defineProperty(HTMLElement.prototype, 'scrollLeft', { configurable: true, writable: true, value: 0 });
};

describe('ScrollRow', () => {
  beforeEach(() => {
    fakeLayout();
    Element.prototype.scrollBy = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('keeps the row scrollable but hides the native scrollbar', () => {
    render(<ScrollRow label="Latest news"><div>One</div><div>Two</div></ScrollRow>);
    const row = document.querySelector('.ecf-scroll');
    expect(row).toBeTruthy();
    expect(row?.className).toContain('overflow-x-auto');
  });

  it('offers an arrow and a hint when more items sit off-screen', () => {
    render(<ScrollRow label="Latest news"><div>One</div><div>Two</div></ScrollRow>);
    expect(screen.getByRole('button', { name: 'Onyesha zaidi' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Onyesha hapo awali' })).toBeNull();
    expect(screen.getByText('Sogeza kuona zaidi')).toBeTruthy();
  });

  it('scrolls the row by about one screen when the arrow is pressed', () => {
    render(<ScrollRow label="Latest news"><div>One</div><div>Two</div></ScrollRow>);
    fireEvent.click(screen.getByRole('button', { name: 'Onyesha zaidi' }));
    expect(Element.prototype.scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 240 }));
  });
});
