/**
 * Converts a text string containing a price to a float number with two decimal places.
 * Returns 0 if the value is null, undefined or unparseable.
 * @param {string} price - The text string containing the price.
 * @returns {number} The converted price as a float number.
 * */

export const convertToFloat = (price) => {
  if (!price) return 0;
  const priceDouble = parseFloat(price.replace(',', '.').replace(/[^0-9.]/g, ''));

  return isNaN(priceDouble) ? 0 : priceDouble.toFixed(2);
};

/**
 * Parses a price string to a numeric value for comparison purposes.
 * Returns null if the value is null, undefined or unparseable.
 * @param {string} str - The price string.
 * @returns {number|null} The numeric price or null.
 * */

export const tryParsePrice = (str) => {
  if (!str) return null;
  const cleaned = str.replace(',', '.').replace(/[^0-9.]/g, '');
  const val = parseFloat(cleaned);

  return isNaN(val) ? null : val;
};

/**
 * Gets the formatted price of a product based on whether it has a campaign price or regular price.
 * @param {object} product - The product object.
 * @returns {number} The formatted price as a float number.
 * */

export const getFormattedPrice = (product) => {
  if (product.campaignPrice) {
    return convertToFloat(product.campaignPrice);
  } else if (product.regularPrice) {
    return convertToFloat(product.regularPrice);
  }

  return 0;
};

/**
 * Keeps only the history entries that have a price. Stores show none when a product is
 * out of stock, and that would count as 0€ in the chart, minimum and average.
 * @param {Array} [prices] - The price history.
 * @returns {Array} The entries with a price.
 * */

export const getPricedEntries = (prices) =>
  (prices ?? []).filter((price) => getFormattedPrice(price) > 0);

/**
 * Gets the last price of a product from its list of prices.
 * @param {object} product - The product object.
 * @returns {number} The last price of the product as a float number.
 * */

export const getLastPrice = (product) => {
  if (product.prices.length > 0) {
    return getFormattedPrice(product.prices[product.prices.length - 1]);
  }

  return 0;
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Get Average Price.
 * The history stores a price when it changes, so each price counts for the days it
 * lasted, until the next entry (the last entry counts as one day). Without dates, every
 * entry counts the same.
 * @param {Array} prices - Array of prices.
 * @returns {string} - Average price rounded to two decimal places.
 * */

export const getAveragePrice = (prices) => {
  const entries = prices.map((price) => ({
    time: price.date ? new Date(price.date).getTime() : NaN,
    value: parseFloat(getFormattedPrice(price))
  }));
  const dated = entries.every((entry) => !Number.isNaN(entry.time));

  if (dated) entries.sort((a, b) => a.time - b.time);

  let sum = 0;
  let weights = 0;

  entries.forEach((entry, index) => {
    const next = entries[index + 1];
    const weight = dated && next ? Math.max(Math.round((next.time - entry.time) / DAY_MS), 1) : 1;

    sum += entry.value * weight;
    weights += weight;
  });

  return (sum / weights).toFixed(2);
};

/**
 * Renders the catalog name of a product.
 * @param {object} product - The product object.
 * @returns {string} The catalog name of the product.
 * */

export const renderCatalogName = (product) => {
  return product.data.catalogName || product.catalog;
};

/**
 * Truncates a string to a maximum length, appending an ellipsis if needed. Used as a
 * safety net for card/table layouts against unexpectedly long values (e.g. a
 * catalog's price field occasionally including extra promo text scraped from the
 * source site) — pair with a `title` attribute on the rendering element so the full
 * value is still available on hover.
 * @param {string} value - The string to truncate.
 * @param {number} [max=40] - The maximum length before truncating.
 * @returns {string} The truncated string, or the original if within the limit.
 * */

export const truncate = (value, max = 40) =>
  value && value.length > max ? `${value.substring(0, max)}…` : value;

/**
 * Escapes a value for safe interpolation into HTML.
 * @param {*} value - The value to escape; null and undefined become an empty string.
 * @returns {string} The escaped text.
 * */

export const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
