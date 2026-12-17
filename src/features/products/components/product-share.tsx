'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Check, Link2, Share2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { track } from '@/features/analytics/track';
import { socialIcons } from '@/components/shared/social-icons';
import { SHARE_NETWORKS, shareHref } from '@/features/products/share';
import { cn } from '@/lib/utils';

// The product page's share row. Every link carries the page's canonical,
// language-aware URL, so the preview (og:* tags, a light JPEG from
// /api/share-image) is the product's. Phones and other devices with a share
// sheet also get a Share button that opens it (WhatsApp, Messenger,
// Instagram, Viber… whatever the shopper has installed).
const noSubscribe = () => () => {};

const circle =
  'flex-center size-9 shrink-0 rounded-full border border-brand-line text-brand-navy transition-colors hover:border-brand-teal hover:bg-brand-teal hover:text-white focus-visible:border-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal/40';

export default function ProductShare({
  productId,
  url,
  title,
  text,
  image,
}: {
  productId: string;
  // Absolute canonical URL of the page, in its language
  url: string;
  title: string;
  // The message that goes with the link (product, price, store)
  text: string;
  // Absolute image URL, for Pinterest
  image?: string;
}) {
  const t = useTranslations('product');
  const { toast } = useToast();
  // navigator.share exists only in the browser, so the button appears after
  // hydration (the server render has none)
  const canShare = useSyncExternalStore(
    noSubscribe,
    () => typeof navigator.share === 'function',
    () => false
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const sent = (method: string) =>
    track({ name: 'share', method, itemId: productId });

  const shareNative = async () => {
    try {
      await navigator.share({ title, text, url });
      sent('native');
    } catch {
      // Closed without sharing (AbortError), or the sheet failed: nothing
      // to report, the other buttons are still there
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({ description: t('linkCopied') });
      sent('copy_link');
    } catch {
      toast({
        variant: 'destructive',
        description: t('copyFailed', { url }),
      });
    }
  };

  return (
    <div className='flex flex-wrap items-center gap-x-3 gap-y-2'>
      <span className='text-sm font-bold text-brand-navy'>
        {t('shareThis')}
      </span>
      {canShare && (
        <button
          type='button'
          onClick={shareNative}
          className='btn-pill h-9 gap-1.5 px-4 text-sm'
        >
          <Share2 className='size-4' aria-hidden='true' />
          {t('share')}
        </button>
      )}
      <ul className='flex flex-wrap items-center gap-2'>
        {SHARE_NETWORKS.map((network) => {
          const Icon = socialIcons[network];
          return (
            <li key={network}>
              <a
                href={shareHref(network, { url, text, image })}
                target='_blank'
                rel='noopener noreferrer'
                onClick={() => sent(network.toLowerCase())}
                aria-label={t('shareOn', { network })}
                title={t('shareOn', { network })}
                className={cn(
                  circle,
                  network === 'WhatsApp' &&
                    'border-[#25D366] text-[#128C7E] hover:border-[#128C7E] hover:bg-[#128C7E]'
                )}
              >
                <Icon className='size-4' aria-hidden='true' />
              </a>
            </li>
          );
        })}
        <li>
          <button
            type='button'
            onClick={copyLink}
            aria-label={t('copyLink')}
            title={t('copyLink')}
            className={circle}
          >
            {copied ? (
              <Check className='size-4' aria-hidden='true' />
            ) : (
              <Link2 className='size-4' aria-hidden='true' />
            )}
          </button>
        </li>
      </ul>
    </div>
  );
}
