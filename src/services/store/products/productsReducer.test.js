/**
 * Module dependencies.
 */

import * as actionTypes from './productsActionTypes';
import { describe, expect, it } from 'vitest';
import { isLoadingData, product, productsData } from './productsReducer';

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
  it('stops loading and marks the product as failed when it cannot be opened', () => {
    const action = { type: actionTypes.GET_PRODUCT_FAIL };

    expect(product({ name: 'Arroz' }, action)).toEqual({ failed: true });
    expect(isLoadingData(true, action)).toBe(false);
  });

  it('drops history entries without a price', () => {
    const priced = { regularPrice: '1,00 €' };
    const payload = { name: 'Arroz', prices: [priced, { regularPrice: '' }] };

    expect(product({}, { payload, type: actionTypes.GET_PRODUCT_SUCCESS })).toEqual({
      name: 'Arroz',
      prices: [priced]
    });
  });
});
