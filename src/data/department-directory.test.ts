import { describe, expect, it } from 'vitest';
import { departmentDirectory, directoryRoots } from './department-directory';
import type { ContentItem } from './church-content';

const item = (id: string, kind: string, data: Record<string, string>): ContentItem => ({ id, kind, data, position: 0, published: true });
const categories = [item('cat-admin', 'departmentcategory', { title: 'Utawala', title_en: 'Administration', slug: 'administration' }), item('cat-services', 'departmentcategory', { title: 'Services', slug: 'services' }), item('cat-ministry', 'departmentcategory', { title: 'Huduma', slug: 'ministries' })];

describe('department directory', () => {
  it('shares editable category assignments across departments and ministries', () => {
    const directory = departmentDirectory(categories, [item('treasury', 'department', { title: 'Treasury', category: 'cat-admin' })], [item('health', 'ministry', { title: 'Health', category: 'cat-services' })], 'Other');
    expect(directory[0].entries[0].href).toBe('/departments/treasury');
    expect(directory[1].entries[0].href).toBe('/ministries/health');
  });
  it('preserves legacy bilingual groups and unassigned ministries', () => {
    const directory = departmentDirectory(categories, [item('secretariat', 'department', { group_en: 'Administration' })], [item('youth', 'ministry', {})], 'Other');
    expect(directory[0].entries[0].id).toBe('secretariat');
    expect(directory[2].entries[0].id).toBe('youth');
  });
  it('does not expose entries assigned to unavailable categories', () => {
    expect(departmentDirectory(categories, [item('hidden', 'department', { category: 'private-category' })], [], 'Other').flatMap(c => c.entries)).toHaveLength(0);
  });
  it('keeps children in their tree and makes missing parents roots', () => {
    const directory = departmentDirectory(categories, [item('parent', 'department', { category: 'cat-admin' }), item('child', 'department', { category: 'cat-admin', parent: 'parent' }), item('orphan', 'department', { category: 'cat-admin', parent: 'missing' })], [], 'Other');
    expect(directoryRoots(directory[0].entries).map(e => e.id)).toEqual(['parent', 'orphan']);
  });
});