import type { Locale } from '@/i18n/locales';
import { siteConfig } from '@/config/site';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Metadata } from 'next';
import { Minus, Plus } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import JsonLd from '@/components/shared/json-ld';
import { faqJsonLd } from '@/lib/structured-data';
import { pageAlternates } from '@/i18n/metadata';
import { getFaqs } from '@/features/faq/faqs';
import { linkClass } from '@/features/faq/styles';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('faq');
  return {
    title: t('metaTitle'),
    description: t('metaDescription', { name: siteConfig.name }),
    alternates: await pageAlternates('/faq'),
  };
}

const FaqPage = async () => {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const faqs = getFaqs(locale);

  return (
    <>
      <JsonLd data={faqJsonLd(faqs, locale)} />
      <PageBanner
        title={t('faq.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('faq.crumb') },
        ]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-24 !pt-10 md:!pt-16'>
        <div className='mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-[24px] border border-brand-line bg-white p-4 md:gap-4 md:rounded-[32px] md:p-8'>
          {faqs.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className='group rounded-2xl border border-brand-line bg-white transition-colors open:border-brand-teal/40 open:bg-brand-teal-soft/40'
            >
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-bold text-brand-navy transition-colors hover:text-brand-teal md:text-lg [&::-webkit-details-marker]:hidden'>
                <span>
                  {i + 1}. {item.q}
                </span>
                <span className='flex size-8 shrink-0 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy group-open:border-brand-teal group-open:bg-brand-teal group-open:text-white'>
                  <Plus
                    className='size-4 group-open:hidden'
                    strokeWidth={2.25}
                    aria-hidden
                  />
                  <Minus
                    className='hidden size-4 group-open:block'
                    strokeWidth={2.25}
                    aria-hidden
                  />
                </span>
              </summary>
              <p className='px-5 pb-5 text-[15px] leading-relaxed text-brand-body'>
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <p className='text-center text-brand-body'>
          {t.rich('faq.stillQuestion', {
            link: (chunks) => (
              <Link href='/contact' className={linkClass}>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    </>
  );
};

export default FaqPage;
