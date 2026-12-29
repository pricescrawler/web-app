/**
 * Module dependencies.
 */

import {
  convertToFloat,
  escapeHtml,
  getAveragePrice,
  getFormattedPrice,
  getLastPrice,
  getPricedEntries,
  getUnitPrice,
  renderCatalogName,
  sortByPrice,
  tryParsePrice
} from './index';
import { describe, expect, it } from 'vitest';

/**
 * Tests for `convertToFloat`.
 */

describe('convertToFloat', () => {
  it('converts a comma-separated price string', () => {
    expect(convertToFloat('1,99 €')).toBe('1.99');
  });

  it('converts a dot-separated price string', () => {
    expect(convertToFloat('10.50')).toBe('10.50');
  });

  it('returns 0 for null, undefined or empty values', () => {
    expect(convertToFloat(null)).toBe(0);
    expect(convertToFloat(undefined)).toBe(0);
    expect(convertToFloat('')).toBe(0);
  });

  it('returns 0 for unparseable values', () => {
    expect(convertToFloat('abc')).toBe(0);
  });
});

/**
 * Tests for `tryParsePrice`.
 */

describe('tryParsePrice', () => {
  it('parses a comma-separated price string to a number', () => {
    expect(tryParsePrice('1,99 €')).toBe(1.99);
  });

  it('reads thousands separators', () => {
    expect(tryParsePrice('1.449,99 €')).toBe(1449.99);
    expect(tryParsePrice('2,056,67€/lt')).toBe(2056.67);
    expect(tryParsePrice('1 299,00€')).toBe(1299);
  });

  it('ignores what comes after the price', () => {
    expect(tryParsePrice('2,49 € -38% sobre 3,99 €')).toBe(2.49);
  });

  it('returns null for null, undefined or empty values', () => {
    expect(tryParsePrice(null)).toBeNull();
    expect(tryParsePrice(undefined)).toBeNull();
    expect(tryParsePrice('')).toBeNull();
  });

  it('returns null for unparseable values', () => {
    expect(tryParsePrice('abc')).toBeNull();
  });
});

/**
 * Tests for `getFormattedPrice`.
 */

describe('getFormattedPrice', () => {
  it('prefers the campaign price when present', () => {
    expect(getFormattedPrice({ campaignPrice: '2,50 €', regularPrice: '3,00 €' })).toBe('2.50');
  });

  it('falls back to the regular price', () => {
    expect(getFormattedPrice({ regularPrice: '3,00 €' })).toBe('3.00');
  });

  it('returns 0 when no price is available', () => {
    expect(getFormattedPrice({})).toBe(0);
  });
});

/**
 * Tests for `getPricedEntries`.
 */

describe('getPricedEntries', () => {
  it('drops entries without a price', () => {
    const regular = { regularPrice: '1,00 €' };
    const campaign = { campaignPrice: '0,90 €', regularPrice: '' };
    const prices = [regular, { regularPrice: '' }, {}, { regularPrice: '0,00 €' }, campaign];

    expect(getPricedEntries(prices)).toEqual([regular, campaign]);
  });

  it('returns an empty list without a history', () => {
    expect(getPricedEntries(undefined)).toEqual([]);
  });
});

/**
 * Tests for `getLastPrice`.
 */

describe('getLastPrice', () => {
  it('returns the formatted price of the last entry', () => {
    const product = {
      prices: [{ regularPrice: '1,00 €' }, { regularPrice: '2,00 €' }]
    };

    expect(getLastPrice(product)).toBe('2.00');
  });

  it('returns 0 when the product has no prices', () => {
    expect(getLastPrice({ prices: [] })).toBe(0);
  });
});

/**
 * Tests for `getAveragePrice`.
 */

describe('getAveragePrice', () => {
  it('returns the average rounded to two decimal places', () => {
    const prices = [{ regularPrice: '1,00 €' }, { regularPrice: '2,00 €' }];

    expect(getAveragePrice(prices)).toBe('1.50');
  });

  it('weighs each price by the days it lasted', () => {
    const prices = [
      { date: '2026-10-01', regularPrice: '1,00 €' },
      { date: '2026-10-04', regularPrice: '2,00 €' },
      { date: '2026-10-05', regularPrice: '2,00 €' }
    ];

    // 3 days at 1,00 €, then 1 day and the last day at 2,00 €.
    expect(getAveragePrice(prices)).toBe('1.40');
  });

  it('matches the plain average for one entry a day', () => {
    const prices = [
      { date: '2026-10-01', regularPrice: '1,00 €' },
      { date: '2026-10-02', regularPrice: '2,00 €' }
    ];

    expect(getAveragePrice(prices)).toBe('1.50');
  });
});

/**
 * Tests for `renderCatalogName`.
 */

describe('renderCatalogName', () => {
  it('returns the catalog name from the product data', () => {
    expect(renderCatalogName({ catalog: 'catalog-id', data: { catalogName: 'My Catalog' } })).toBe(
      'My Catalog'
    );
  });

  it('falls back to the catalog identifier', () => {
    expect(renderCatalogName({ catalog: 'catalog-id', data: {} })).toBe('catalog-id');
  });
});

/**
 * Tests for `escapeHtml`.
 */

describe('escapeHtml', () => {
  it('escapes markup so it is rendered as text', () => {
    expect(escapeHtml('<img src=x onerror="alert(1)">')).toBe(
      '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;'
    );
  });

  it('escapes ampersands and single quotes', () => {
    expect(escapeHtml("Tom & Jerry's")).toBe('Tom &amp; Jerry&#39;s');
  });

  it('turns null and undefined into an empty string and keeps numbers', () => {
    expect(escapeHtml(null)).toBe('');
    expect(escapeHtml(undefined)).toBe('');
    expect(escapeHtml(2)).toBe('2');
  });
});

/**
 * Tests for `getUnitPrice`.
 */

describe('getUnitPrice', () => {
  it('writes the same unit the same way for all stores', () => {
    ['0,85€/lt', '0.85 €/Lt', '0.85 €/L'].forEach((pricePerQuantity) =>
      expect(getUnitPrice({ pricePerQuantity })).toEqual({ unit: 'l', value: 0.85 })
    );
  });

  it('returns null without a price per unit', () => {
    expect(getUnitPrice({})).toBeNull();
    expect(getUnitPrice({ pricePerQuantity: '' })).toBeNull();
    expect(getUnitPrice({ pricePerQuantity: 'Quant. Mínima = 500g 1.50 €' })).toBeNull();
  });
});

/**
 * Tests for `sortByPrice`.
 */

describe('sortByPrice', () => {
  const names = (products) => products.map((product) => product.name).join('');
  const products = [
    { name: 'a', pricePerQuantity: '0,20€/un', regularPrice: '1.449,99 €' },
    { name: 'b', pricePerQuantity: '0.90 €/Lt', regularPrice: '5,40 €' },
    { name: 'c', regularPrice: '' },
    { campaignPrice: '0,80 €', name: 'd', pricePerQuantity: '0,80€/lt', regularPrice: '9 €' }
  ];

  it('sorts by the price to pay, with products without a price last', () => {
    expect(names(sortByPrice(products, 'asc'))).toBe('dbac');
    expect(names(sortByPrice(products, 'desc'))).toBe('abdc');
  });

  it('sorts by price per unit without mixing units', () => {
    expect(names(sortByPrice(products, 'asc-price-per-quantity'))).toBe('dbac');
    expect(names(sortByPrice(products, 'desc-price-per-quantity'))).toBe('bdac');
  });

  it('sorts items that hold a product', () => {
    const items = products.map((product) => ({ product }));

    expect(sortByPrice(items, 'asc', (item) => item.product)[0].product.name).toBe('d');
  });
});
