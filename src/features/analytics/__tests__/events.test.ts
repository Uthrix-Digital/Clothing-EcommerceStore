import {
  StoreEvent,
  toDataLayer,
  toGa,
  toPixel,
} from '@/features/analytics/events';

const teddy = {
  id: 'p1',
  name: 'Teddy',
  category: 'Soft toys',
  price: 1500,
  quantity: 2,
};
const ball = { id: 'p2', name: 'Ball', price: 500, quantity: 1 };

describe('toPixel', () => {
  it('maps a product view to ViewContent with its name and category', () => {
    expect(toPixel({ name: 'view_item', items: [teddy], value: 1500 })).toEqual(
      {
        event: 'ViewContent',
        params: {
          content_ids: ['p1'],
          content_type: 'product',
          contents: [{ id: 'p1', quantity: 2 }],
          content_name: 'Teddy',
          content_category: 'Soft toys',
          value: 1500,
        },
      }
    );
  });

  it('counts items on checkout and leaves out a single name', () => {
    const out = toPixel({
      name: 'begin_checkout',
      items: [teddy, ball],
      value: 3500,
    });
    expect(out?.event).toBe('InitiateCheckout');
    expect(out?.params?.num_items).toBe(3);
    expect(out?.params?.content_name).toBeUndefined();
  });

  it('gives a purchase the order id as its eventID', () => {
    const out = toPixel({
      name: 'purchase',
      transactionId: 'order-1',
      items: [ball],
      value: 1075,
    });
    expect(out).toMatchObject({ event: 'Purchase', eventID: 'order-1' });
  });

  it('maps page views, searches and payment info', () => {
    expect(toPixel({ name: 'page_view' })).toEqual({ event: 'PageView' });
    expect(toPixel({ name: 'search', term: 'bear' })).toEqual({
      event: 'Search',
      params: { search_string: 'bear' },
    });
    expect(
      toPixel({ name: 'add_payment_info', paymentType: 'CashOnDelivery' })
    ).toEqual({ event: 'AddPaymentInfo' });
  });

  it('sends no pixel event for a share', () => {
    expect(
      toPixel({ name: 'share', method: 'whatsapp', itemId: 'p1' })
    ).toBeNull();
  });
});

describe('toGa', () => {
  it('leaves page views to GA itself', () => {
    expect(toGa({ name: 'page_view' }, 'LKR')).toBeNull();
  });

  it('sends ecommerce events with currency and GA item fields', () => {
    expect(
      toGa({ name: 'add_to_cart', items: [ball], value: 500 }, 'LKR')
    ).toEqual({
      name: 'add_to_cart',
      params: {
        currency: 'LKR',
        value: 500,
        items: [{ item_id: 'p2', item_name: 'Ball', price: 500, quantity: 1 }],
      },
    });
  });

  it('sends a purchase with transaction id, shipping and tax', () => {
    const event: StoreEvent = {
      name: 'purchase',
      transactionId: 'order-1',
      items: [teddy],
      value: 3950,
      shipping: 500,
      tax: 450,
    };
    expect(toGa(event, 'LKR')).toEqual({
      name: 'purchase',
      params: {
        transaction_id: 'order-1',
        currency: 'LKR',
        value: 3950,
        shipping: 500,
        tax: 450,
        items: [
          {
            item_id: 'p1',
            item_name: 'Teddy',
            item_category: 'Soft toys',
            price: 1500,
            quantity: 2,
          },
        ],
      },
    });
  });

  it('maps search and payment info to GA names', () => {
    expect(toGa({ name: 'search', term: 'bear' }, 'LKR')).toEqual({
      name: 'search',
      params: { search_term: 'bear' },
    });
    expect(
      toGa({ name: 'add_payment_info', paymentType: 'CashOnDelivery' }, 'LKR')
    ).toEqual({
      name: 'add_payment_info',
      params: { payment_type: 'CashOnDelivery' },
    });
  });
});

describe('toDataLayer', () => {
  it('puts ecommerce events under `ecommerce`', () => {
    expect(
      toDataLayer({ name: 'add_to_cart', items: [ball], value: 500 }, 'LKR')
    ).toEqual({
      event: 'add_to_cart',
      ecommerce: {
        currency: 'LKR',
        value: 500,
        items: [{ item_id: 'p2', item_name: 'Ball', price: 500, quantity: 1 }],
      },
    });
  });

  it('keeps search_term at the top level and skips page views', () => {
    expect(toDataLayer({ name: 'search', term: 'bear' }, 'LKR')).toEqual({
      event: 'search',
      search_term: 'bear',
    });
    expect(toDataLayer({ name: 'page_view' }, 'LKR')).toBeNull();
  });

  it('keeps share parameters at the top level', () => {
    expect(
      toDataLayer({ name: 'share', method: 'whatsapp', itemId: 'p1' }, 'LKR')
    ).toEqual({
      event: 'share',
      method: 'whatsapp',
      content_type: 'product',
      item_id: 'p1',
    });
  });
});
