import { Link } from '@/i18n/navigation';
import { Minus, Plus } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { FAQS } from '@/features/faq/faqs';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { formatCurrency } from '@/lib/utils';

const HOME_FAQS = FAQS.filter((item) => item.home);

const linkClass = 'font-semibold text-brand-teal hover:underline';

// Last section of the home page, just above the footer: who the store is
// and the questions parents ask most. Search engines and AI assistants read
// it to understand the store. The answers are collapsed (still in the HTML)
// so the section stays compact; they match the FAQ page
// (features/faq/faqs.tsx).
const AboutStore = () => {
  const free = formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false });
  const { name, country, contact } = siteConfig;

  return (
    <section
      aria-labelledby='about-store'
      className='wrapper !pb-16 !pt-0 md:!pb-24'
    >
      <div className='grid gap-10 rounded-[24px] border border-brand-line bg-white p-6 md:rounded-[32px] md:p-10 lg:grid-cols-2 lg:gap-14'>
        <div className='flex flex-col gap-4'>
          <h2
            id='about-store'
            className='text-2xl font-bold leading-tight text-brand-navy md:text-[28px]'
          >
            Toys and thoughtful gifts for little ones in {country.name}
          </h2>
          <p className='text-[15px] leading-relaxed text-brand-body'>
            {name} is an online toy and gift shop for babies, toddlers and young
            children. We pick toys that help little ones play, learn and grow,
            from cot mobiles for the nursery to eco-friendly toys for curious
            hands, plus thoughtful gifts for birthdays and new arrivals.
          </p>
          <ul className='flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-brand-body marker:text-brand-teal'>
            <li>
              Island-wide delivery across {country.name}, free on orders over{' '}
              {free}.
            </li>
            <li>Pay by cash on delivery or bank transfer.</li>
            <li>
              Returns within {RETURN_WINDOW_DAYS} days of delivery if something
              isn&apos;t right.
            </li>
            <li>
              Friendly help {contact.hours.days}, {contact.hours.time}, by
              phone, WhatsApp or email.
            </li>
          </ul>
          <p className='text-[15px] leading-relaxed text-brand-body'>
            <Link href='/search' className={linkClass}>
              Browse all toys and gifts
            </Link>{' '}
            or{' '}
            <Link href='/contact' className={linkClass}>
              contact the {name} team
            </Link>
            .
          </p>
        </div>

        <div className='flex flex-col gap-4'>
          <h2 className='text-2xl font-bold leading-tight text-brand-navy md:text-[28px]'>
            Questions parents ask
          </h2>
          <div className='flex flex-col gap-3'>
            {HOME_FAQS.map((item) => (
              <details
                key={item.q}
                className='group rounded-2xl border border-brand-line bg-white transition-colors open:border-brand-teal/40 open:bg-brand-teal-soft/40'
              >
                <summary className='flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-brand-navy transition-colors hover:text-brand-teal md:px-5 [&::-webkit-details-marker]:hidden'>
                  <h3 className='text-[15px] font-bold md:text-base'>
                    {item.q}
                  </h3>
                  <span className='flex size-7 shrink-0 items-center justify-center rounded-full border border-brand-line bg-white group-open:border-brand-teal group-open:bg-brand-teal group-open:text-white'>
                    <Plus
                      className='size-3.5 group-open:hidden'
                      strokeWidth={2.25}
                      aria-hidden
                    />
                    <Minus
                      className='hidden size-3.5 group-open:block'
                      strokeWidth={2.25}
                      aria-hidden
                    />
                  </span>
                </summary>
                <p className='px-4 pb-4 text-[15px] leading-relaxed text-brand-body md:px-5'>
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
