import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import AllThingsNew from './AllThingsNew';

vi.mock('@/data/church-content', () => ({
  safeLink: (v: string) => v,
  useLang: () => ({ t: (_sw: string, en: string) => en }),
  useChurchContent: () => ({ byKind: (kind: string) => kind === 'newsection' ? [{ data: { title: 'All Things New', label: 'Discover', heading: 'New life', text: 'Hope', body: 'Static content', image: '/photo.jpg', href: '/about', button: 'Explore', feedTitle: 'Latest stories' } }] : [{ id: 'story-1', data: { title: 'Field story', image: '/story.jpg', text: 'A story' } }] }),
}));

describe('All Things New', () => {
  it('flips to a static panel alongside an independently scrollable news feed', () => {
    render(<MemoryRouter><AllThingsNew /></MemoryRouter>);
    const button = screen.getByRole('button', { name: 'Discover' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    const feed = screen.getByRole('region', { name: 'Latest stories' });
    expect(feed).toHaveClass('overflow-y-auto');
    expect(screen.getByText('Static content')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Field story A story' })).toHaveAttribute('href', '/news/story-1');
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('button', { name: 'Discover' })).toHaveAttribute('aria-expanded', 'false');
  });
});