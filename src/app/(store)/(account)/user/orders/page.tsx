import { redirect } from 'next/navigation';

// Orders now live on the account page
export default async function OrdersPage() {
  return redirect('/user/profile?tab=orders');
}
