'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { SendIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Sparkle } from '@/components/shared/decorations';

// UI only: there is no newsletter backend yet
const Newsletter = () => {
  const t = useTranslations('home.newsletter');
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      description: t('soon'),
    });
    setEmail('');
  };

  return (
    <section className='wrapper !pb-16 !pt-16 md:!pb-24 md:!pt-24'>
      <div className='relative isolate overflow-hidden rounded-[24px] bg-brand-teal-soft px-6 py-10 md:rounded-[32px] md:px-14 md:py-14'>
        <div
          aria-hidden='true'
          className='absolute -right-16 -top-20 -z-10 size-64 rounded-full bg-brand-teal-bright/15'
        />
        <div
          aria-hidden='true'
          className='absolute -bottom-28 right-1/3 -z-10 size-56 rounded-full bg-brand-yellow/15'
        />
        <Sparkle className='right-[12%] top-8 size-5 text-brand-orange' />
        <Sparkle className='bottom-8 left-[46%] size-3.5 text-brand-teal-bright' />
        <div className='flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12'>
          <div className='flex max-w-xl flex-col gap-2'>
            <h2 className='section-title'>{t('title')}</h2>
            <p className='section-subtitle'>
              {t('text')}
            </p>
          </div>
          <form
            onSubmit={handleSubmit}
            className='relative flex w-full max-w-md items-center'
          >
            <input
              type='email'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('placeholder')}
              aria-label={t('email')}
              className='h-14 w-full min-w-0 rounded-full border border-white bg-white pl-6 pr-32 text-base font-medium text-brand-navy shadow-soft placeholder:text-brand-gray focus:border-brand-teal focus:outline-none focus:ring-2 focus:ring-brand-teal/20'
            />
            <button type='submit' className='btn-pill absolute right-1.5 h-11'>
              {t('join')}
              <SendIcon className='size-4' aria-hidden='true' />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
