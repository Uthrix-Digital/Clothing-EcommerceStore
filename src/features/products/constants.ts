export const LATEST_PRODUCTS_LIMIT =
  Number(process.env.LATEST_PRODUCTS_LIMIT) || 4;

// "New arrivals" is a listing on /search (?category=new-arrivals), shown
// first in the categories sidebar: the newest products by date added.
export const NEW_ARRIVALS_CATEGORY = 'new-arrivals';
export const NEW_ARRIVALS_LABEL = 'New arrivals';
// How many of the newest products the /search listing covers
export const NEW_ARRIVALS_LIMIT = 50;
// How many the home page's "New arrivals" tab shows
export const HOME_NEW_ARRIVALS_LIMIT = 10;

// The admin overview flags products at or below this many in stock
export const LOW_STOCK_THRESHOLD = 5;

// Home page "The best sellers" hanging rail (getBestSellers): the products
// with the most units sold in paid orders over the last BEST_SELLERS_DAYS,
// topped up with featured then best rated products. Hidden below
// BEST_SELLERS_MIN. Cached under BEST_SELLERS_CACHE_TAG, which product and
// order actions clear.
export const BEST_SELLERS_LIMIT = 10;
export const BEST_SELLERS_MIN = 3;
export const BEST_SELLERS_DAYS = 90;
export const BEST_SELLERS_CACHE_TAG = 'best-sellers';
export const BEST_SELLERS_CACHE_SECONDS = 3600;
