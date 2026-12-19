'use client';
import { useState } from 'react';
import { SendIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// UI only: there is no newsletter backend yet
const Newsletter = () => {
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      description:
        'Newsletter sign-up is coming soon. Thanks for your interest!',
    });
    setEmail('');
  };

  return (
    <section className='wrapper !pb-0 !pt-20 md:!pt-32'>
      <div className='border border-brand-line px-6 py-10 md:px-14 md:py-16'>
        <div className='flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-12'>
          <div className='flex max-w-xl flex-col gap-2'>
            <h2 className='display-title text-[28px] md:text-[40px]'>
              Join the list
            </h2>
            <p className='section-subtitle'>
              Get 15% off your first order, and be the first to hear about new
              drops, sales and exclusive offers.
            </p>
          </div>
          <form
            onSubmit={handleSubmit}
            className='flex w-full max-w-md items-stretch'
          >
            <input
              type='email'
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder='Enter your email address'
              aria-label='Email address'
              className='h-12 w-full min-w-0 border border-r-0 border-brand-ink/40 bg-transparent px-4 text-base text-brand-ink placeholder:text-brand-gray focus:border-brand-ink focus:outline-none md:text-sm'
            />
            <button
              type='submit'
              className='btn-pill-dark h-12 shrink-0 uppercase'
            >
              Join
              <SendIcon className='size-4' aria-hidden='true' />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;
