import { redirect } from 'next/navigation';

// The thank-you page moved to the fixed /thank-you URL; older links to this
// one go to the order's details page (which checks the owner).
const OldThankYouPage = async (props: { params: Promise<{ id: string }> }) => {
  const { id } = await props.params;
  return redirect(`/order/${id}`);
};

export default OldThankYouPage;
