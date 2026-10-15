import type { ContentItem } from './church-content';

export type DirectoryEntry = ContentItem & { href: string };
export type DirectoryCategory = { id: string; title: string; entries: DirectoryEntry[] };

export function departmentDirectory(categories: ContentItem[], departments: ContentItem[], ministries: ContentItem[], other: string): DirectoryCategory[] {
  const result: DirectoryCategory[] = categories.map(category => ({ id: category.id, title: category.data.title, entries: [] }));
  for (const item of [...departments, ...ministries]) {
    const category = item.data.category
      ? categories.find(c => c.id === item.data.category || c.data.slug === item.data.category)
      : categories.find(c => [c.data.title, c.data.title_en, c.data.legacyGroup].some(name => name && [item.data.group, item.data.group_en].includes(name)))
        ?? (item.kind === 'ministry' ? categories.find(c => c.data.slug === 'ministries') : undefined);
    // Explicit assignments to unpublished/deleted categories must not leak into the directory.
    if (item.data.category && !category) continue;
    const id = category?.id ?? `legacy-${item.data.group || other}`;
    let group = result.find(c => c.id === id);
    if (!group) { group = { id, title: item.data.group || other, entries: [] }; result.push(group); }
    group.entries.push({ ...item, href: `/${item.kind === 'ministry' ? 'ministries' : 'departments'}/${item.id}` });
  }
  return result;
}

export function directoryRoots(entries: DirectoryEntry[]) {
  const ids = new Set(entries.map(item => item.id));
  return entries.filter(item => !item.data.parent || !ids.has(item.data.parent));
}