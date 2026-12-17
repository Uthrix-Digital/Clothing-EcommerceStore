// Store events in one neutral shape, and how each tracker spells them.
// Pure (no window), so the mapping is unit-tested; track.ts sends them.
// Never put personal data (names, emails, phones, addresses) in an event:
// only products, amounts, the search text and the order id.
import type { PixelEvent, PixelParams } from '@/features/analytics/pixel';

export type StoreItem = {
  id: string;
  name?: string;
  category?: string;
  price?: number;
  // The size / colour picked, e.g. "M / Pink"
  variant?: string;
  quantity: number;
};

export type StoreEvent =
  | { name: 'page_view' }
  | { name: 'view_item'; items: StoreItem[]; value: number }
  | { name: 'search'; term: string }
  | { name: 'add_to_cart'; items: StoreItem[]; value: number }
  | { name: 'begin_checkout'; items: StoreItem[]; value: number }
  | { name: 'add_payment_info'; paymentType: string }
  // A product link shared; method is the network (whatsapp, facebook…),
  // copy_link or native (the phone's share sheet)
  | { name: 'share'; method: string; itemId: string }
  | {
      name: 'purchase';
      transactionId: string;
      items: StoreItem[];
      value: number;
      shipping?: number;
      tax?: number;
    };

const sumQty = (items: StoreItem[]) =>
  items.reduce((total, item) => total + item.quantity, 0);

function pixelProducts(items: StoreItem[]): PixelParams {
  const single = items.length === 1 ? items[0] : undefined;
  return {
    content_ids: items.map((item) => item.id),
    content_type: 'product',
    contents: items.map((item) => ({ id: item.id, quantity: item.quantity })),
    ...(single?.name && { content_name: single.name }),
    ...(single?.category && { content_category: single.category }),
  };
}

// Meta's standard events. Currency is added by trackPixel when there's a value.
// null for events Meta has no standard event for (share).
export function toPixel(event: StoreEvent): {
  event: PixelEvent;
  params?: PixelParams;
  eventID?: string;
} | null {
  switch (event.name) {
    case 'share':
      return null;
    case 'page_view':
      return { event: 'PageView' };
    case 'view_item':
      return {
        event: 'ViewContent',
        params: { ...pixelProducts(event.items), value: event.value },
      };
    case 'search':
      return { event: 'Search', params: { search_string: event.term } };
    case 'add_to_cart':
      return {
        event: 'AddToCart',
        params: { ...pixelProducts(event.items), value: event.value },
      };
    case 'begin_checkout':
      return {
        event: 'InitiateCheckout',
        params: {
          ...pixelProducts(event.items),
          num_items: sumQty(event.items),
          value: event.value,
        },
      };
    case 'add_payment_info':
      return { event: 'AddPaymentInfo' };
    case 'purchase':
      return {
        event: 'Purchase',
        params: {
          ...pixelProducts(event.items),
          num_items: sumQty(event.items),
          value: event.value,
        },
        // Lets Meta drop a repeat of the same order
        eventID: event.transactionId,
      };
  }
}

function gaItems(items: StoreItem[]) {
  return items.map((item) => ({
    item_id: item.id,
    ...(item.name && { item_name: item.name }),
    ...(item.category && { item_category: item.category }),
    ...(item.variant && { item_variant: item.variant }),
    ...(item.price !== undefined && { price: item.price }),
    quantity: item.quantity,
  }));
}

// GA4's recommended ecommerce events. null for page_view: GA counts page
// views itself (see ga.ts).
export function toGa(
  event: StoreEvent,
  currency: string
): { name: string; params: Record<string, unknown> } | null {
  switch (event.name) {
    case 'page_view':
      return null;
    case 'search':
      return { name: 'search', params: { search_term: event.term } };
    case 'share':
      return {
        name: 'share',
        params: {
          method: event.method,
          content_type: 'product',
          item_id: event.itemId,
        },
      };
    case 'add_payment_info':
      return {
        name: 'add_payment_info',
        params: { payment_type: event.paymentType },
      };
    case 'purchase':
      return {
        name: 'purchase',
        params: {
          transaction_id: event.transactionId,
          currency,
          value: event.value,
          ...(event.shipping !== undefined && { shipping: event.shipping }),
          ...(event.tax !== undefined && { tax: event.tax }),
          items: gaItems(event.items),
        },
      };
    default:
      return {
        name: event.name,
        params: {
          currency,
          value: event.value,
          items: gaItems(event.items),
        },
      };
  }
}

// Google Tag Manager's dataLayer, in the GA4 ecommerce format: the GA4 event
// name as `event`, its parameters under `ecommerce` (search and share
// parameters stay at the top level). null for page_view: GTM sees App Router page changes with a
// History Change trigger (see gtm.ts).
export function toDataLayer(
  event: StoreEvent,
  currency: string
): Record<string, unknown> | null {
  const ga = toGa(event, currency);
  if (!ga) return null;
  return ga.name === 'search' || ga.name === 'share'
    ? { event: ga.name, ...ga.params }
    : { event: ga.name, ecommerce: ga.params };
}
