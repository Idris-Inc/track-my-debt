import { expect, it } from 'vitest';
import { givingAccounts, socialLinksFor } from './flexible-content';

it('keeps multiple bank and mobile accounts independently in a single save payload', () => {
  const data = { givingAccount_a_type: 'bank', givingAccount_a_title: 'Bank A', givingAccount_a_text: '1234', givingAccount_b_type: 'bank', givingAccount_b_title: 'Bank B', givingAccount_b_text: '5678', givingAccount_c_type: 'mobile', givingAccount_c_title: 'Mobile A', givingAccount_c_text: '0700000000', givingAccount_d_type: 'mobile', givingAccount_d_title: 'Mobile B' };
  const saved = JSON.parse(JSON.stringify(data));
  expect(givingAccounts(saved, 'bank').map(a => a.text)).toEqual(['1234', '5678']);
  expect(givingAccounts(saved, 'mobile').map(a => a.title)).toEqual(['Mobile A', 'Mobile B']);
});

it('extends existing social links and rejects unsafe destinations', () => {
  expect(socialLinksFor({ facebook: 'https://facebook.com/ecf', socialLinks: JSON.stringify([{ label: 'Telegram', href: 'https://t.me/ecf', icon: 'telegram' }, { label: 'Unsafe', href: 'javascript:alert(1)', icon: 'website' }]) }).map(r => r.href)).toEqual(['https://facebook.com/ecf', 'https://t.me/ecf']);
});