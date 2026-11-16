import { render, screen, fireEvent, act } from '@testing-library/react';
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
    Element.prototype.scrollTo = vi.fn();
    vi.stubGlobal('IntersectionObserver', class {
      constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
      observe() { this.callback([{ isIntersecting: true }]); }
      disconnect() {}
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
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
    expect(screen.getByRole('button', { name: 'Onyesha hapo awali' })).toBeDisabled();
    expect(screen.getByText('Sogeza kuona zaidi')).toBeTruthy();
  });

  it('scrolls the row by about one screen when the arrow is pressed', () => {
    render(<ScrollRow label="Latest news"><div>One</div><div>Two</div></ScrollRow>);
    fireEvent.click(screen.getByRole('button', { name: 'Onyesha zaidi' }));
    expect(Element.prototype.scrollBy).toHaveBeenCalledWith(expect.objectContaining({ left: 240 }));
  });

  it('automatically advances news and events and pauses while the reader interacts', () => {
    vi.useFakeTimers();
    render(<ScrollRow label="Latest news" autoScroll><article>One</article><article>Two</article></ScrollRow>);
    act(() => { vi.advanceTimersByTime(5000); });
    expect(Element.prototype.scrollTo).toHaveBeenCalledWith({ left: 260, behavior: 'smooth' });
    vi.mocked(Element.prototype.scrollTo).mockClear();
    fireEvent.mouseEnter(screen.getByLabelText('Latest news'));
    act(() => { vi.advanceTimersByTime(5000); });
    expect(Element.prototype.scrollTo).not.toHaveBeenCalled();
    fireEvent.mouseLeave(screen.getByLabelText('Latest news'));
    fireEvent.click(screen.getByRole('button', { name: 'Simamisha slaidi' }));
    act(() => { vi.advanceTimersByTime(5000); });
    expect(Element.prototype.scrollTo).not.toHaveBeenCalled();
  });

  it('does not automatically advance when reduced motion is requested', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList);
    render(<ScrollRow label="Latest news" autoScroll><article>One</article><article>Two</article></ScrollRow>);
    act(() => { vi.advanceTimersByTime(10000); });
    expect(Element.prototype.scrollTo).not.toHaveBeenCalled();
  });
});
