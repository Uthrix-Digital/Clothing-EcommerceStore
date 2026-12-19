import Link from 'next/link';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { socialIcons, type SocialName } from '@/components/shared/social-icons';
import BrandLogo from '@/components/shared/brand-logo';

type FooterLink = { title: string; href: string; prefetch?: false };

const Footer = async () => {
  const currentYear = new Date().getFullYear();

  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: 'Shop',
      links: [
        { title: 'Shop all products', href: '/search' },
        { title: 'New arrivals', href: '/search?category=new-arrivals' },
        { title: 'Shopping bag', href: '/bag' },
        { title: 'Watchlist', href: '/watchlist' },
        // The blog loads only when its link is clicked, not when the footer
        // scrolls into view
        { title: 'Blog', href: '/blog', prefetch: false },
      ],
    },
    {
      title: 'My account',
      links: [
        { title: 'Track my order', href: '/user/profile?tab=orders' },
        { title: 'My profile', href: '/user/profile?tab=details' },
        { title: 'Sign in', href: '/sign-in' },
        { title: 'Create an account', href: '/sign-up' },
      ],
    },
    {
      title: 'Customer care',
      links: [
        { title: 'Contact us', href: '/contact' },
        { title: "FAQ's", href: '/faq' },
        { title: 'Privacy policy', href: '/privacy-policy' },
        { title: 'Terms & conditions', href: '/terms-and-conditions' },
      ],
    },
  ];

  const socials = (
    [
      { name: 'Instagram', href: siteConfig.socials.instagram },
      { name: 'Facebook', href: siteConfig.socials.facebook },
      { name: 'Pinterest', href: siteConfig.socials.pinterest },
    ] satisfies { name: SocialName; href: string }[]
  ).filter((s) => s.href); // networks left empty in config/site.ts are hidden

  const contacts: { label: string; value: string; href?: string }[] = [
    {
      label: 'Call or WhatsApp',
      value: siteConfig.contact.phone,
      href: phoneHref,
    },
    { label: 'Email us', value: siteConfig.contact.email, href: emailHref },
    { label: 'Monday to Sunday', value: '8.00am - 6.00pm' },
    {
      label: 'We deliver',
      value: `Island-wide, ${siteConfig.country.name}`,
    },
  ];

  const labelClass =
    'text-[11px] font-medium uppercase tracking-[0.14em] text-brand-gray';
  const linkClass =
    'text-[13px] uppercase tracking-[0.04em] text-brand-ink/80 transition-colors hover:text-brand-ink';

  // Light grey band from the Figma design: small upper-case columns with
  // slash separators, and the store's name set large in the display face.
  return (
    <footer className='relative mt-20 overflow-hidden bg-[#E6E6E4] text-brand-ink md:mt-28'>
      <div className='wrapper grid grid-cols-2 gap-x-6 gap-y-12 !pb-10 !pt-16 md:grid-cols-4 md:!pt-24 lg:grid-cols-[1fr_1fr_1fr_1.6fr] lg:gap-12'>
        {columns.map((col) => (
          <nav
            key={col.title}
            aria-label={col.title}
            className='flex flex-col gap-6'
          >
            <h2 className={labelClass}>{col.title}</h2>
            <ul className='flex flex-col gap-1.5'>
              {col.links.map((link) => (
                <li key={link.href} className='flex items-center gap-2'>
                  <Link
                    href={link.href}
                    prefetch={link.prefetch}
                    className={linkClass}
                  >
                    {link.title}
                  </Link>
                  <span aria-hidden='true' className='text-brand-gray/50'>
                    /
                  </span>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Brand block: mark + name, tagline, contacts and socials */}
        <div className='col-span-2 flex flex-col gap-6 md:col-span-4 lg:col-span-1'>
          <h2 className={labelClass}>Contact us</h2>
          <Link
            href='/'
            aria-label={`${siteConfig.name} home`}
            className='flex w-fit items-center gap-4'
          >
            <BrandLogo className='h-12' />
            <span className='display-title min-w-0 text-2xl text-[#262626] [overflow-wrap:anywhere] sm:text-4xl lg:text-2xl xl:text-3xl'>
              {siteConfig.name}
            </span>
          </Link>
          <p className='max-w-sm text-sm leading-relaxed text-brand-body'>
            Wear it your way.{' '}
            {'Branded clothing for men, women and kids, delivered across '}
            {siteConfig.country.name}.
          </p>
          <dl className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
            {contacts.map((c) => (
              <div key={c.label} className='flex min-w-0 flex-col gap-1'>
                <dt className={labelClass}>{c.label}</dt>
                <dd className='truncate text-sm text-brand-ink'>
                  {c.href ? (
                    <a href={c.href} className='hover:underline'>
                      {c.value}
                    </a>
                  ) : (
                    c.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {socials.length > 0 && (
            <div className='flex gap-2.5'>
              {socials.map((s) => {
                const Icon = socialIcons[s.name];
                return (
                  <a
                    key={s.name}
                    href={s.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={s.name}
                    className='flex-center size-10 rounded-full bg-brand-ink text-white transition-colors hover:bg-black'
                  >
                    <Icon className='size-4' aria-hidden='true' />
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom line */}
      <div className='wrapper !py-0'>
        <div className='flex flex-col items-start gap-4 border-t border-brand-ink/10 py-6 text-xs text-brand-gray md:flex-row md:items-center md:justify-between'>
          <div className='flex flex-col gap-1'>
            <span>
              {'© '}
              {currentYear} {siteConfig.name}. All rights reserved.
            </span>
            <span>
              Designed and developed by{' '}
              <a
                href='https://uthrix.com/'
                target='_blank'
                rel='noopener noreferrer'
                className='text-brand-ink underline-offset-2 hover:underline'
              >
                Uthrix Digital
              </a>
            </span>
          </div>
          <ul
            aria-label='Ways to pay'
            className='flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.08em]'
          >
            <li className='border border-brand-ink/20 px-2.5 py-1 text-brand-ink'>
              Cash on delivery
            </li>
            <li className='border border-brand-ink/20 px-2.5 py-1 text-brand-ink'>
              Bank transfer
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
