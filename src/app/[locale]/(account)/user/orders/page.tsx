import { localizedRedirect } from '@/i18n/server';

// Orders now live on the account page
export default async function OrdersPage() {
  return localizedRedirect('/user/profile?tab=orders');
}
