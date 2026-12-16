import TrackEvent from '@/features/analytics/components/track-event';
import { PURCHASE_WINDOW_MS } from '@/features/analytics/constants';

type PurchaseOrder = {
  id: string;
  createdAt: Date | string;
  totalPrice: string;
  shippingPrice: string;
  taxPrice: string;
  orderitems: { productId: string; name: string; price: string; qty: number }[];
};

// Counts a just-placed order as a purchase, once per order (TrackEvent
// `once`), on the pages checkout lands on: the thank-you page, and the order
// page for anyone who opens it first. Cash on delivery: this is the order,
// not the payment.
const PurchaseEvent = ({ order }: { order: PurchaseOrder }) => {
  const justPlaced =
    Date.now() - new Date(order.createdAt).getTime() < PURCHASE_WINDOW_MS;
  if (!justPlaced) return null;

  return (
    <TrackEvent
      once={order.id}
      event={{
        name: 'purchase',
        transactionId: order.id,
        value: Number(order.totalPrice),
        shipping: Number(order.shippingPrice),
        tax: Number(order.taxPrice),
        items: order.orderitems.map((x) => ({
          id: x.productId,
          name: x.name,
          price: Number(x.price),
          quantity: x.qty,
        })),
      }}
    />
  );
};

export default PurchaseEvent;
