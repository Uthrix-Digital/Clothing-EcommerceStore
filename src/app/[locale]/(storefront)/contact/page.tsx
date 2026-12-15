import Image from 'next/image';
import { Metadata } from 'next';
import { Clock, Mail, PhoneCall } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import ContactForm from '@/features/contact/components/contact-form';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { pageAlternates } from '@/lib/metadata';

export const metadata: Metadata = {
  title: 'Contact us about orders, delivery and toys',
  description: `Questions about an order, delivery or a toy? Call, WhatsApp or email the ${siteConfig.name} team, ${siteConfig.contact.hours.days}, ${siteConfig.contact.hours.time}, anywhere in ${siteConfig.country.name}.`,
  alternates: pageAlternates('/contact'),
};

const CARDS = [
  {
    icon: PhoneCall,
    title: 'Phone number',
    lines: [siteConfig.contact.phone],
    href: phoneHref,
  },
  {
    icon: Mail,
    title: 'Email',
    lines: [siteConfig.contact.email],
    href: emailHref,
  },
  {
    icon: Clock,
    title: 'Support hours',
    lines: [siteConfig.contact.hours.days, siteConfig.contact.hours.time],
  },
];

const ContactPage = () => {
  return (
    <>
      <PageBanner
        title='Contact us'
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />
      <div className='wrapper flex flex-col gap-10 !pb-24 !pt-10 md:gap-16 md:!pt-16'>
        <div className='grid grid-cols-1 gap-8 rounded-[24px] border border-brand-line bg-white p-5 md:rounded-[32px] md:p-8 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10 lg:p-10'>
          <ul className='flex flex-col gap-6 lg:py-4'>
            {CARDS.map((card) => {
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

          <section className='flex flex-col gap-6 rounded-2xl bg-muted p-5 md:p-8'>
            <h2 className='text-2xl font-bold text-brand-navy md:text-[28px]'>
              Get in touch
            </h2>
            <ContactForm />
          </section>
        </div>

        {/* Illustration in place of a map: the store is online-only */}
        <div className='relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-[24px] md:min-h-[360px] md:rounded-[32px]'>
          <Image
            src='/images/home/banner-joy.jpg'
            alt='Illustrated toys: a rocket, teddy bear, kite, rubber duck and rainbow'
            fill
            sizes='(min-width: 1280px) 1200px, 100vw'
            className='object-cover'
          />
          {/* The cloud is decoration: a CSS background, not an <img> */}
          <div className='relative flex h-[190px] w-[340px] items-center justify-center bg-[url(/images/home/banner-joy-cloud.svg)] bg-[length:100%_100%] bg-no-repeat md:h-[230px] md:w-[420px]'>
            <div className='relative flex w-[240px] flex-col items-center gap-2 text-center md:w-[290px]'>
              <p className='text-[26px] font-bold leading-tight text-brand-navy md:text-[30px]'>
                We&apos;re here to help
              </p>
              <p className='text-sm font-medium text-brand-body'>
                We&apos;re an online-only store. Send us a message and
                we&apos;ll get back to you soon.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactPage;
