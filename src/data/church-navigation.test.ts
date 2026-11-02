import { describe, expect, it } from 'vitest';
import { aboutNavigation, churchNavigation, navigationChildren, governanceNavigation, officeLeaders, safeLink, type ContentItem } from './church-content';

const nav = (id: string, href: string, title: string, parent = ''): ContentItem => ({ id, kind: 'nav', published: true, position: 0, data: { href, title, parent } });

describe('Ministries navigation', () => {
  it('moves legacy Departments out of About into Ministries', () => {
    const items = [nav('about', '/about', 'About'), nav('directory', '/departments', 'Departments', '/about'), nav('history', '/history', 'History', '/about')];
    expect(churchNavigation(items).map(item => [item.data.title, item.data.href])).toEqual([['About', '/about'], ['Ministries', '/departments']]);
    expect(aboutNavigation(items).map(item => item.data.href)).toEqual(['/history']);
  });
  it('preserves administrator names and avoids duplicate directory menus', () => {
    const items = [nav('old', '/departments', 'Idara', '/about'), nav('new', '/ministries', 'Our ministries')];
    expect(churchNavigation(items).map(item => item.data.title)).toEqual(['Our ministries']);
    expect(aboutNavigation(items).some(item => ['/ministries', '/departments'].includes(item.data.href))).toBe(false);
  });
});

describe('Administrator menu trees and office assignments', () => {
  it('supports custom dropdowns attached to a menu id and nested children', () => {
    const parent = nav('resources', '/p/resources', 'Resources');
    const child = nav('external', 'https://example.org', 'External resource', 'resources');
    const nested = nav('nested', '/contacts', 'Contacts', 'external');
    expect(churchNavigation([parent, child, nested]).map(i => i.id)).toEqual(['resources']);
    expect(navigationChildren(parent, [parent, child, nested], []).map(i => i.id)).toEqual(['external']);
    expect(navigationChildren(child, [parent, child, nested], []).map(i => i.id)).toEqual(['nested']);
    expect(safeLink(child.data.href)).toBe('https://example.org');
  });
  it('keeps Ministries out of About, including legacy children', () => {
    const about = nav('about', '/about', 'About');
    expect(navigationChildren(about, [about, nav('dir', '/departments', 'Departments', '/about')], [])).toEqual([]);
  });
  it('allows all About links to be removed without restoring defaults', () => {
    expect(aboutNavigation([nav('about', '/about', 'About')])).toEqual([]);
  });
  it('links published offices automatically from Governance', () => {
    const office: ContentItem = { ...nav('treasury', '', 'Treasury'), kind: 'governance', data: { slug: 'treasury', title: 'Treasury' } };
    expect(governanceNavigation([], [office])[0].data.href).toBe('/about/leadership/treasury');
  });
  it('only shows leaders assigned to this governance office by id or legacy slug', () => {
    const office: ContentItem = { ...nav('office-id', '', 'Presidential'), kind: 'governance', data: { slug: 'presidential' } };
    const leader = (id: string, assigned: string): ContentItem => ({ ...nav(id, '', id), kind: 'leader', data: { office: assigned } });
    expect(officeLeaders(office, [leader('a', 'office-id'), leader('b', 'presidential'), leader('c', 'treasury'), leader('d', '')]).map(l => l.id)).toEqual(['a', 'b']);
  });
});