import { Link } from '@/i18n/navigation';

// Under a translated legal page: the English text is the one that applies.
// Written in Sinhala on purpose (only translations show it).
const EnglishPrevails = ({ href }: { href: string }) => (
  <p className='text-sm text-brand-gray'>
    මෙම පරිවර්තනය ඔබේ පහසුව සඳහා පමණි. ඉංග්‍රීසි පිටපත සහ මෙම පරිවර්තනය අතර
    වෙනසක් ඇත්නම්,{' '}
    <Link href={href} locale='en'>
      ඉංග්‍රීසි පිටපත
    </Link>{' '}
    බලපවත්වයි.
  </p>
);

export default EnglishPrevails;
