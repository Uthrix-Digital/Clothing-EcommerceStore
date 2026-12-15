import { LOCALE_TAGS } from '@/i18n/locales';
import { getLocale, getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { MapPinIcon, Trash2Icon, UserIcon } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import { isGoogleEnabled } from '@/lib/auth';
import { canSendSms } from '@/lib/sms';
import { getMyAccount } from '@/features/users/queries';
import { getMyOrderStats, getMyOrders } from '@/features/orders/queries';
import AccountCard from '@/features/users/components/account/account-card';
import AccountSidebar, {
  isAccountTab,
  type AccountTab,
} from '@/features/users/components/account/account-sidebar';
import OrdersSection from '@/features/users/components/account/orders-section';
import AddressForm from '@/features/users/components/account/address-form';
import SecuritySection from '@/features/users/components/account/security-section';
import DeleteAccount from '@/features/users/components/account/delete-account';
import ProfileForm from '@/features/users/components/profile-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('account.page');
  return { title: t('metaTitle') };
}

const ORDERS_PER_PAGE = 5;

type Account = Awaited<ReturnType<typeof getMyAccount>>;

// The section the selected tab shows. Each tab only loads its own data.
const TabContent = async ({
  tab,
  page,
  account,
}: {
  tab: AccountTab;
  page: number;
  account: Account;
}) => {
  const t = await getTranslations('account.page');
  switch (tab) {
    case 'orders': {
      const [orders, stats] = await Promise.all([
        getMyOrders({ page, limit: ORDERS_PER_PAGE }),
        getMyOrderStats(),
      ]);
      return (
        <OrdersSection
          orders={orders.data}
          page={page}
          totalPages={orders.totalPages}
          stats={stats}
        />
      );
    }

    case 'details':
      return (
        <AccountCard
          id='details'
          icon={UserIcon}
          title={t('detailsTitle')}
          description={t('detailsDescription')}
        >
          <ProfileForm
            name={account.name}
            email={account.email}
            emailVerified={account.emailVerified}
            phoneNumber={account.phoneNumber}
            phoneNumberVerified={account.phoneNumberVerified}
            canVerifyPhone={canSendSms}
          />
        </AccountCard>
      );

    case 'address':
      return (
        <AccountCard
          id='address'
          icon={MapPinIcon}
          title={t('addressTitle')}
          description={
            account.address ? t('addressSaved') : t('addressEmpty')
          }
        >
          <AddressForm address={account.address} />
        </AccountCard>
      );

    case 'security':
      return (
        <SecuritySection
          hasPassword={account.hasPassword}
          hasGoogle={account.hasGoogle}
          googleAvailable={isGoogleEnabled}
        />
      );

    case 'delete': {
      const stats = await getMyOrderStats();
      return (
        <AccountCard
          id='delete'
          icon={Trash2Icon}
          title={t('deleteTitle')}
          tone='danger'
        >
          <DeleteAccount email={account.email} openOrders={stats.inProgress} />
        </AccountCard>
      );
    }
  }
};

// The signed-in customer's account: the sidebar picks a section
// (?tab=orders|details|address|security|delete) and the right side shows
// only that section. The proxy and getMyAccount() (requireUser) keep it
// private.
const AccountPage = async (props: {
  searchParams: Promise<{ tab?: string; page?: string }>;
}) => {
  const { tab, page } = await props.searchParams;
  const activeTab: AccountTab = isAccountTab(tab) ? tab : 'orders';
  const currentPage = Math.max(1, Number(page) || 1);

  const [account, locale, t, tCommon] = await Promise.all([
    getMyAccount(),
    getLocale(),
    getTranslations('account.page'),
    getTranslations('common'),
  ]);

  const memberSince = new Date(account.createdAt).toLocaleDateString(
    LOCALE_TAGS[locale], {
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <PageBanner
        title={t('hi', { name: account.name.split(' ')[0] })}
        crumbs={[
          { label: tCommon('home'), href: '/' },
          { label: tCommon('myAccount') },
        ]}
      />
      <div className='wrapper flex flex-col gap-6 !pb-16 !pt-8 md:gap-8 md:!pb-20 md:!pt-12'>
        <p className='text-brand-body'>
          {t('intro')}
        </p>

        {/* grid-cols-1 (minmax(0,1fr)) keeps the column at screen width on
            phones; without it the column grows to its widest content. */}
        <div className='grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-8'>
          <AccountSidebar
            active={activeTab}
            name={account.name}
            email={account.email}
            image={account.image}
            memberSince={memberSince}
            isAdmin={account.isAdmin}
          />

          {/* key: switching tabs remounts the section, so forms start fresh */}
          <div key={activeTab} className='min-w-0'>
            <TabContent tab={activeTab} page={currentPage} account={account} />
          </div>
        </div>
      </div>
    </>
  );
};

export default AccountPage;
