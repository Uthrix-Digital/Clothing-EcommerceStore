import { localizedRedirect } from '@/i18n/server';

// The thank-you page moved to the fixed /thank-you URL; older links to this
// one go to the order's details page (which checks the owner).
const OldThankYouPage = async (props: { params: Promise<{ id: string }> }) => {
  const { id } = await props.params;
  return localizedRedirect(`/order/${id}`);
};

export default OldThankYouPage;
