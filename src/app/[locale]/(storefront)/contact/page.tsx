import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { Clock, Mail, PhoneCall } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import ContactForm from '@/features/contact/components/contact-form';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { pageAlternates } from '@/i18n/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  return {
    title: t('contact.metaTitle'),
    description: t('contact.metaDescription', {
      name: siteConfig.name,
      days: t('common.hours.days'),
      time: t('common.hours.time'),
    }),
    alternates: await pageAlternates('/contact'),
  };
}

const ContactPage = async () => {
  const t = await getTranslations();
  const cards = [
    {
      icon: PhoneCall,
      title: t('contact.phone'),
      lines: [siteConfig.contact.phone],
      href: phoneHref,
    },
    {
      icon: Mail,
      title: t('contact.email'),
      lines: [siteConfig.contact.email],
      href: emailHref,
    },
    {
      icon: Clock,
      title: t('contact.hours'),
      lines: [t('common.hours.days'), t('common.hours.time')],
    },
  ];

  return (
    <>
      <PageBanner
        title={t('contact.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('contact.crumb') },
        ]}
      />
      <div className='wrapper flex flex-col gap-10 !pb-24 !pt-10 md:gap-16 md:!pt-16'>
        <div className='grid grid-cols-1 gap-8 border border-brand-line bg-white p-5 md:p-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10 lg:p-10'>
          <ul className='flex flex-col gap-6 lg:py-4'>
            {cards.map((card) => {
              const Icon = card.icon;
              const content = (
                <>
                  <span className='flex size-14 shrink-0 items-center justify-center rounded-full border border-brand-line bg-white text-brand-teal transition-colors group-hover:border-brand-teal group-hover:bg-brand-teal group-hover:text-white'>
                    <Icon className='size-6' strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className='flex min-w-0 flex-col gap-1'>
                    <span className='text-lg font-bold text-brand-navy'>
                      {card.title}
                    </span>
                    {card.lines.map((line) => (
                      <span
                        key={line}
                        className='break-words text-sm text-brand-body'
                      >
                        {line}
                      </span>
                    ))}
                  </span>
                </>
              );
              return (
                <li key={card.title}>
                  {card.href ? (
                    <a
                      href={card.href}
                      className='group flex items-center gap-4'
                    >
                      {content}
                    </a>
                  ) : (
                    <div className='group flex items-center gap-4'>
                      {content}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <section className='flex flex-col gap-6 border border-brand-line p-5 md:p-10'>
            <h2 className='display-title text-2xl md:text-[28px]'>
              {t('contact.getInTouch')}
            </h2>
            <ContactForm />
          </section>
        </div>

        {/* In place of a map (the store is online-only): a black band with
            the message in the display face */}
        <div className='flex min-h-[240px] flex-col items-start justify-end gap-3 bg-brand-ink p-8 text-white md:min-h-[320px] md:p-14'>
          <p className='font-display text-[30px] font-black uppercase leading-[0.95] [font-stretch:125%] md:text-5xl'>
            {t('contact.hereToHelp')}
          </p>
          <p className='max-w-md text-sm tracking-[0.04em] text-white/75'>
            {t('contact.onlineOnly')}
          </p>
        </div>
      </div>
    </>
  );
};

export default ContactPage;
