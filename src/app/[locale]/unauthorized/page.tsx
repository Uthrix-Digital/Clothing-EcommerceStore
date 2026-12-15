import { Button } from '@/components/ui/button';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('common.unauthorized');
  return { title: t('title') };
}

export default async function UnauthorizedPage() {
  const t = await getTranslations('common.unauthorized');
  return (
    <div className='container mx-auto flex h-[calc(100vh-200px)] flex-col items-center justify-center space-y-4'>
      <h1 className='h1-bold text-4xl'>{t('title')}</h1>
      <p className='text-muted-foreground'>{t('text')}</p>
      <Button render={<Link href='/' />} nativeButton={false}>
        {t('home')}
      </Button>
    </div>
  );
}
