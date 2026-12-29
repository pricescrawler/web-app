/**
 * Module dependencies.
 */

import * as productsActions from '@services/store/products/productsActions';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import SearchContainer from './index';
import { barcode } from '@components/Scanner';

vi.mock('@components/Scanner', () => ({ barcode: vi.fn(), stop: vi.fn() }));
vi.mock('@services/api', () => ({ default: { get: vi.fn(() => new Promise(() => {})) } }));
vi.mock('@services/store/products/productsActions', () => ({ search: vi.fn() }));
vi.mock('react-redux', () => ({
  useDispatch: () => vi.fn(),
  useSelector: (selector) => selector(store)
}));
vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key) => key }) }));

let store;
const catalog = { categoryId: 'c', categoryName: 'C', kind: 'catalog', label: 'A', value: 'pt.a' };
const Address = () => <output>{useLocation().search}</output>;
const open = (address) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <SearchContainer />
      <Address />
    </MemoryRouter>
  );

beforeEach(() => {
  vi.clearAllMocks();
  store = { searchQuery: {} };
  localStorage.setItem('catalogData', JSON.stringify([{ ...catalog, selected: true }]));
  localStorage.setItem('catalogDataTimestamp', String(Date.now()));
});

/**
 * Tests for the `SearchContainer` component.
 */

describe('SearchContainer', () => {
  it('starts the barcode scanner on the rendered video element', async () => {
    const { container } = open('/');
    const scannerButton = [...container.querySelectorAll('button[type="button"]')].at(-1);

    fireEvent.click(scannerButton);

    await vi.waitFor(() => expect(barcode).toHaveBeenCalled());
    expect(barcode.mock.calls[0][0]).toBeInstanceOf(HTMLVideoElement);
  });

  it('does not search on an empty home page', () => {
    open('/');

    expect(productsActions.search).not.toHaveBeenCalled();
  });

  it('searches once for the query in the address', () => {
    open('/?q=leite');

    expect(productsActions.search).toHaveBeenCalledTimes(1);
    expect(productsActions.search.mock.calls[0][0].stringValue).toBe('leite');
    expect(screen.getByRole('textbox').value).toBe('leite');
  });

  it('puts the search in the address and searches once', () => {
    const { container } = open('/');

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'arroz ' } });
    fireEvent.submit(container.querySelector('form'));

    expect(screen.getByRole('status').textContent).toBe('?q=arroz');
    expect(productsActions.search).toHaveBeenCalledTimes(1);
  });

  it('keeps the results when going back to the search', () => {
    store = { searchQuery: { stringValue: 'leite' } };
    open('/');

    expect(screen.getByRole('textbox').value).toBe('leite');
    expect(screen.getByRole('status').textContent).toBe('?q=leite');
    expect(productsActions.search).not.toHaveBeenCalled();
  });
});
