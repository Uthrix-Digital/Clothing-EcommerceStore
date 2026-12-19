import { siteConfig } from '@/config/site';
import Link from 'next/link';
import { Metadata } from 'next';
import { Minus, Plus } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import JsonLd from '@/components/shared/json-ld';
import { faqJsonLd } from '@/lib/structured-data';
import { pageAlternates } from '@/lib/metadata';
import { getFaqs } from '@/features/faq/faqs';
import { linkClass } from '@/features/faq/styles';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'FAQs about orders, delivery, payment and returns',
    description: `Answers to common questions about ordering clothing from ${siteConfig.name}: island-wide delivery in Sri Lanka, shipping fees, payment, order tracking and returns.`,
    alternates: pageAlternates('/faq'),
  };
}

const FaqPage = () => {
  const faqs = getFaqs();

  return (
    <>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageBanner
        title='Frequently asked questions'
        crumbs={[
          { label: 'Home', href: '/' },
          { label: "FAQ's" },
        ]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-24 !pt-10 md:!pt-16'>
        <div className='mx-auto flex w-full max-w-3xl flex-col gap-3 border border-brand-line bg-white p-4 md:gap-4 md:p-8'>
          {faqs.map((item, i) => (
            <details
              key={item.q}
              open={i === 0}
              className='group rounded-2xl border border-brand-line bg-white transition-colors open:border-brand-teal/40 open:bg-brand-teal-soft/40'
            >
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-bold text-brand-navy transition-colors hover:opacity-70 md:text-lg [&::-webkit-details-marker]:hidden'>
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
          Still have a question?{' '}
          <Link href='/contact' className={linkClass}>
            Get in touch
          </Link>
        </p>
      </div>
    </>
  );
};

export default FaqPage;
