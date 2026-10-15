import { act, fireEvent, render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import SitePromotions from './SitePromotions';

const content = vi.hoisted(() => ({ published: true }));
vi.mock('@/data/church-content', () => ({
  safeLink: (value: string) => value,
  useLang: () => ({ t: (_sw: string, en: string) => en }),
  useChurchContent: () => ({ loading: false, byKind: () => content.published ? [{ id: 'light-mode', data: { title: 'Light Mode', href: 'https://lightmode.ecd.adventist.org/', label: 'Explore Light Mode', animation: 'slide' } }] : [] }),
}));

afterEach(() => { cleanup(); vi.useRealTimers(); content.published = true; });
describe('Site promotions', () => {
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