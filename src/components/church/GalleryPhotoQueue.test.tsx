import { useState } from 'react';
import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GalleryPhotoQueue from './GalleryPhotoQueue';

function Queue() {
  const [files, setFiles] = useState<File[]>([]);
  return <GalleryPhotoQueue files={files} onChange={setFiles} busy={false} />;
}
beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
});
afterEach(cleanup);
describe('gallery photo queue', () => {
  it('queues multiple photos, allows additional selections and removal', () => {
    render(<Queue />);
    const picker = screen.getByLabelText('Photos to save');
    fireEvent.change(picker, { target: { files: [new File(['a'], 'one.jpg', { type: 'image/jpeg' }), new File(['b'], 'two.png', { type: 'image/png' })] } });
    expect(screen.getByText('2 photo(s) ready to save')).toBeInTheDocument();
    fireEvent.change(picker, { target: { files: [new File(['c'], 'three.webp', { type: 'image/webp' })] } });
    expect(screen.getByText('3 photo(s) ready to save')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Remove two.png' }));
    expect(screen.getByText('2 photo(s) ready to save')).toBeInTheDocument();
  });
  it('rejects invalid files without discarding valid photos', () => {
    render(<Queue />);
    fireEvent.change(screen.getByLabelText('Photos to save'), { target: { files: [new File(['a'], 'one.jpg', { type: 'image/jpeg' }), new File(['b'], 'bad.txt', { type: 'text/plain' })] } });
    expect(screen.getByRole('alert')).toHaveTextContent('JPG, PNG or WebP');
    expect(screen.getByText('1 photo(s) ready to save')).toBeInTheDocument();
  });
});