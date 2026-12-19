import Link from 'next/link';
import { Minus, Plus } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { getFaqs } from '@/features/faq/faqs';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { formatCurrency } from '@/lib/utils';

const linkClass =
  'text-brand-ink underline underline-offset-4 hover:opacity-70';

// Last section of the home page, just above the footer: who the store is
// and the questions parents ask most. Search engines and AI assistants read
// it to understand the store. The answers are collapsed (still in the HTML)
// so the section stays compact; they match the FAQ page
// (features/faq/faqs.tsx).
const AboutStore = () => {
  const free = formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false });
  const { name } = siteConfig;
  const homeFaqs = getFaqs().filter((item) => item.home);

  return (
    <section
      aria-labelledby='about-store'
      className='wrapper !pb-0 !pt-20 md:!pt-32'
    >
      <div className='grid gap-12 border-t border-brand-line pt-10 md:pt-14 lg:grid-cols-2 lg:gap-16'>
        <div className='flex flex-col gap-4'>
          <h2 id='about-store' className='display-title text-xl md:text-[26px]'>
            Branded clothing for men, women and kids in Sri Lanka
          </h2>
          <p className='text-[15px] leading-relaxed text-brand-body'>
            {name}
            {
              ' is an online clothing store for men, women and kids. We pick branded pieces for their fabric, fit and finish, from everyday T-shirts and jeans to shirts and jackets for going out, with new styles every week.'
            }
          </p>
          <ul className='flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-brand-body marker:text-brand-ink'>
            <li>
              {'Island-wide delivery across Sri Lanka, free on orders over '}
              {free}.
            </li>
            <li>Pay by cash on delivery or bank transfer.</li>
            <li>
              {'Returns within '}
              {RETURN_WINDOW_DAYS}
              {" days of delivery if something isn't right."}
            </li>
            <li>
              {'Friendly help '}
              {'Monday to Sunday'}
              {', '}
              {'8.00am - 6.00pm'}, by phone, WhatsApp or email.
            </li>
          </ul>
          <p className='text-[15px] leading-relaxed text-brand-body'>
            <Link href='/search' className={linkClass}>
              Browse the whole collection
            </Link>
            {' or '}
            <Link href='/contact' className={linkClass}>
              {'contact the '}
              {name}
              {' team'}
            </Link>
            .
          </p>
        </div>

        <div className='flex flex-col gap-4'>
          <h2 className='display-title text-xl md:text-[26px]'>
            Questions customers ask
          </h2>
          <div className='flex flex-col border-t border-brand-line'>
            {homeFaqs.map((item) => (
              <details
                key={item.q}
                className='group border-b border-brand-line'
              >
                <summary className='flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-brand-ink transition-opacity hover:opacity-70 [&::-webkit-details-marker]:hidden'>
                  <h3 className='text-[15px] font-medium md:text-base'>
                    {item.q}
                  </h3>
                  <span className='flex size-7 shrink-0 items-center justify-center border border-brand-line group-open:border-brand-ink group-open:bg-brand-ink group-open:text-white'>
                    <Plus
                      className='size-3.5 group-open:hidden'
                      strokeWidth={1.5}
                      aria-hidden
                    />
                    <Minus
                      className='hidden size-3.5 group-open:block'
                      strokeWidth={1.5}
                      aria-hidden
                    />
                  </span>
                </summary>
                <p className='pb-5 text-[15px] leading-relaxed text-brand-body'>
                  {item.a}
                </p>
              </details>
            ))}
          </div>
          <Link href='/faq' className={`${linkClass} mt-1 w-fit text-[15px]`}>
            Read all frequently asked questions
          </Link>
        </div>
      </div>
    </section>
  );
};

export default AboutStore;
