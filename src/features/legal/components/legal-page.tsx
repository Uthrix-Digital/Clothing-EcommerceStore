import type { LegalDocument } from '@/features/legal/types';
import { useFormatter, useTranslations } from 'next-intl';
import PageBanner from '@/components/shared/page-banner';

// Shared layout for Privacy Policy and Terms & Conditions
const LegalPage = ({
  document: { title, updated, intro, sections },
}: {
  document: LegalDocument;
}) => {
  const t = useTranslations();
  const format = useFormatter();
  return (
    <>
      <PageBanner
        title={title}
        crumbs={[{ label: t('common.home'), href: '/' }, { label: title }]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-24 !pt-8 md:!pt-14'>
        <p className='w-fit rounded-full bg-brand-teal-soft px-4 py-1.5 text-sm font-semibold text-brand-navy'>
          {t('legal.lastUpdated', {
            // A calendar date: format it as stored, in UTC
            date: format.dateTime(new Date(updated), {
              dateStyle: 'long',
              timeZone: 'UTC',
            }),
          })}
        </p>

        <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[260px_minmax(0,1fr)]'>
          <nav
            aria-label={t('legal.onThisPage')}
            className='rounded-2xl border border-brand-line bg-white p-6 lg:sticky lg:top-6'
          >
            <p className='mb-4 text-lg font-bold text-brand-navy'>
              {t('legal.onThisPage')}
            </p>
            <ol className='flex flex-col gap-2.5 text-sm'>
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className='flex gap-2 font-medium text-brand-body transition-colors hover:text-brand-teal'
                  >
                    <span className='w-5 shrink-0 text-brand-gray'>
                      {i + 1}.
                    </span>
                    {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className='flex max-w-[800px] flex-col gap-10 leading-[1.8] text-brand-body'>
            <div className='flex flex-col gap-4'>{intro}</div>
            {sections.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                className='flex scroll-mt-6 flex-col gap-3 [&_a]:font-semibold [&_a]:text-brand-teal hover:[&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-5'
              >
                <h2 className='text-xl font-bold text-brand-ink'>
                  {i + 1}. {s.title}
                </h2>
                {s.content}
              </section>
            ))}
          </article>
        </div>
      </div>
    </>
  );
};

export default LegalPage;
