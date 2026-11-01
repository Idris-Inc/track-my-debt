import { describe, expect, it } from 'vitest';
import { aboutNavigation, churchNavigation, type ContentItem } from './church-content';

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