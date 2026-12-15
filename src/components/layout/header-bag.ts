import 'server-only';

import { cache } from 'react';
import { getMyBagForDisplay } from '@/features/bag/queries';

// The visitor's bag for the site chrome (header bag drawer and the mobile tab
// bar badge), with names in the shopper's language. Cached per request so both share one query, and undefined on a
// first visit, before the proxy has set the bag cookie.
export const getHeaderBag = cache(async () => {
  try {
    return await getMyBagForDisplay();
  } catch {
    return undefined;
  }
});
