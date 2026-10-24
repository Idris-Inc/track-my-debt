import { act, fireEvent, render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SitePromotions from './SitePromotions';

const content = vi.hoisted(() => ({ published: true, animationSteps: '', multiple: false }));
vi.mock('@/data/church-content', () => ({
  safeLink: (value: string) => value,
  useLang: () => ({ t: (_sw: string, en: string) => en }),
  useChurchContent: () => ({ loading: false, byKind: () => content.published ? [{ id: 'light-mode', data: { title: 'Light Mode', href: 'https://lightmode.ecd.adventist.org/', label: 'Explore Light Mode', animation: 'slide', animationSteps: content.animationSteps } }, ...(content.multiple ? [{ id: 'second', data: { title: 'Second promotion', href: 'https://example.org/', label: 'Open second' } }] : [])] : [] }),
}));

afterEach(() => { cleanup(); vi.useRealTimers(); content.published = true; content.animationSteps = ''; content.multiple = false; });
describe('Site promotions', () => {
  it('lets visitors enlarge and shrink the promotion', () => {
    render(<MemoryRouter><SitePromotions /></MemoryRouter>);
    fireEvent.click(screen.getByRole('button', { name: 'Enlarge promotion' }));
    expect(screen.getByRole('button', { name: 'Shrink promotion' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Shrink promotion' }));
    expect(screen.getByRole('button', { name: 'Enlarge promotion' })).toHaveAttribute('aria-pressed', 'false');
  });
  it('rotates published ads automatically and allows manual navigation', () => {
    vi.useFakeTimers();
    content.multiple = true;
    render(<MemoryRouter><SitePromotions /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Light Mode' })).toBeVisible();
    act(() => { vi.advanceTimersByTime(15_000); });
    expect(screen.getByRole('heading', { name: 'Second promotion' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Previous promotion' }));
    expect(screen.getByRole('heading', { name: 'Light Mode' })).toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Next promotion' }));
    expect(screen.getByRole('heading', { name: 'Second promotion' })).toBeVisible();
  });
  it('cycles through admin-timed effects and repeats on the same card', () => {
    vi.useFakeTimers();
    content.animationSteps = JSON.stringify([{ effect: 'zoom', seconds: 2 }, { effect: 'tilt', seconds: 3 }]);
    const { container } = render(<MemoryRouter><SitePromotions /></MemoryRouter>);
    expect(container.querySelector('[data-promotion-effect]')).toHaveAttribute('data-promotion-effect', 'zoom');
    act(() => { vi.advanceTimersByTime(2000); });
    expect(container.querySelector('[data-promotion-effect]')).toHaveAttribute('data-promotion-effect', 'tilt');
    act(() => { vi.advanceTimersByTime(3000); });
    expect(container.querySelector('[data-promotion-effect]')).toHaveAttribute('data-promotion-effect', 'zoom');
    expect(screen.getAllByRole('complementary')).toHaveLength(1);
  });
  it('links to the promotion and returns exactly one minute after dismissal', () => {
    vi.useFakeTimers();
    render(<MemoryRouter initialEntries={['/news']}><SitePromotions /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Explore Light Mode' })).toHaveAttribute('href', 'https://lightmode.ecd.adventist.org/');
    fireEvent.click(screen.getByRole('button', { name: 'Close promotion' }));
    act(() => { vi.advanceTimersByTime(59_999); });
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.getByRole('complementary')).toBeVisible();
  });
  it.each(['/admin', '/app', '/reset-password'])('does not interrupt %s', path => {
    render(<MemoryRouter initialEntries={[path]}><SitePromotions /></MemoryRouter>);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
  it('does not restore an unpublished promotion from defaults', () => {
    content.published = false;
    render(<MemoryRouter><SitePromotions /></MemoryRouter>);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});