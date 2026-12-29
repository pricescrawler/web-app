/**
 * Module dependencies.
 */

import * as actionTypes from './productsActionTypes';
import { describe, expect, it } from 'vitest';
import { product, productsData } from './productsReducer';

/**
 * Tests for the `productsData` reducer.
 */

describe('productsData reducer', () => {
  it('resets to an empty list when the search fails', () => {
    const state = productsData([{ catalog: 'continente', products: [] }], {
      type: actionTypes.GET_PRODUCTS_FAIL
    });

    expect(state).toEqual([]);
    expect(() => [...state]).not.toThrow();
  });
});

/**
 * Tests for the `product` reducer.
 */

describe('product reducer', () => {
  it('drops history entries without a price', () => {
    const priced = { regularPrice: '1,00 €' };
    const payload = { name: 'Arroz', prices: [priced, { regularPrice: '' }] };

    expect(product({}, { payload, type: actionTypes.GET_PRODUCT_SUCCESS })).toEqual({
      name: 'Arroz',
      prices: [priced]
    });
  });
});
