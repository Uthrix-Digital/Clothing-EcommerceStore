// Home page "The best sellers" hanging rail. The rail and its settings are
// cached under BEST_SELLERS_CACHE_TAG; the best sellers admin, product and
// order actions clear it.
export const BEST_SELLERS_CACHE_TAG = 'best-sellers';
export const BEST_SELLERS_CACHE_SECONDS = 3600;

// The rail hides when fewer products than this would hang on it
export const BEST_SELLERS_MIN = 3;

// What the admin can set, and the values used until they save
export const BEST_SELLERS_LIMITS = {
  maxProducts: { min: BEST_SELLERS_MIN, max: 20 },
  salesDays: { min: 7, max: 365 },
  autoplaySeconds: { min: 2, max: 15 },
  title: { max: 60 },
} as const;

export const DEFAULT_BEST_SELLERS_SETTINGS = {
  isActive: true,
  title: 'The best sellers',
  autoFill: true,
  maxProducts: 10,
  salesDays: 90,
  autoplaySeconds: 4,
};
