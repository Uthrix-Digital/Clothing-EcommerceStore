'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SendIcon } from 'lucide-react';
import { siteConfig } from '@/config/site';

const inputClass =
  'w-full rounded-[22px] border border-brand-line bg-white px-5 text-base text-brand-navy placeholder:text-brand-gray focus:border-brand-teal focus:outline-none focus:ring-2 focus:ring-brand-teal/15';

// No contact backend yet: "Send" opens the visitor's email app with the
// message pre-filled and addressed to the store's support email.
const ContactForm = () => {
  const t = useTranslations('contact.form');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const comment = String(data.get('comment') ?? '').trim();

    const body = [
      comment,
      '',
      '---',
      `Name: ${name}`,
      phone && `Phone: ${phone}`,
      `Email: ${email}`,
    ]
      .filter((line) => line !== '')
      .join('\n');

    const href = `mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(
      `Message from ${name}`
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = href;
    setSent(true);
  };

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
      <input
        name='name'
        required
        minLength={2}
        placeholder={t('name')}
        aria-label={t('name')}
        autoComplete='name'
        className={`${inputClass} h-12`}
      />
      <input
        name='phone'
        type='tel'
        placeholder={t('phone')}
        aria-label={t('phoneLabel')}
        autoComplete='tel'
        className={`${inputClass} h-12`}
      />
      <input
        name='email'
        type='email'
        required
        placeholder={t('email')}
        aria-label={t('email')}
        autoComplete='email'
        className={`${inputClass} h-12`}
      />
      <textarea
        name='comment'
        required
        minLength={5}
        rows={4}
        placeholder={t('comment')}
        aria-label={t('message')}
        className={`${inputClass} resize-y py-3`}
      />
      <div className='flex flex-wrap items-center gap-4 pt-2'>
        <button type='submit' className='btn-pill h-12 px-7'>
          {t('send')}
          <SendIcon className='size-4' aria-hidden='true' />
        </button>
        {sent && (
          <p role='status' className='text-sm text-brand-body'>
            {t.rich('sent', {
              email: () => (
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className='font-semibold text-brand-teal'
                >
                  {siteConfig.contact.email}
                </a>
              ),
            })}
          </p>
        )}
      </div>
    </form>
  );
};

export default ContactForm;
