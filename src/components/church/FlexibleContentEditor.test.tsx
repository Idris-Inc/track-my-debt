import { useState } from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { GivingAccountsEditor, SocialLinksEditor } from './FlexibleContentEditor';
import { givingAccounts } from '@/data/flexible-content';

afterEach(cleanup);
it('adds two bank and two mobile accounts before submitting once', () => {
  const saved = vi.fn();
  function Editor() {
    const [data, setData] = useState<Record<string,string>>({});
    return <form onSubmit={e=>{e.preventDefault();saved(data);}}><GivingAccountsEditor data={data} onChange={setData} upload={vi.fn()} busy={false} /><button>Save</button></form>;
  }
  render(<Editor />);
  for (const type of ['bank','mobile']) {
    fireEvent.click(screen.getByRole('button',{name:`Add ${type} account`}));
    fireEvent.click(screen.getByRole('button',{name:`Add ${type} account`}));
    fireEvent.change(screen.getByLabelText(`${type} account name 1`),{target:{value:`${type} One`}});
    fireEvent.change(screen.getByLabelText(`${type} account name 2`),{target:{value:`${type} Two`}});
  }
  fireEvent.click(screen.getByRole('button',{name:'Save'}));
  expect(saved).toHaveBeenCalledTimes(1);
  expect(givingAccounts(saved.mock.calls[0][0],'bank')).toHaveLength(2);
  expect(givingAccounts(saved.mock.calls[0][0],'mobile')).toHaveLength(2);
});
it('keeps added social links in the editor payload', () => {
  const change=vi.fn();
  render(<SocialLinksEditor data={{}} onChange={change} />);
  fireEvent.click(screen.getByRole('button',{name:'Add social link'}));
  expect(JSON.parse(change.mock.calls[0][0].socialLinks)).toEqual([{label:'',href:'',icon:'website'}]);
});