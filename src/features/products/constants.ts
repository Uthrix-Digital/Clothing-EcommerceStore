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
