import { isRichTextEmpty, sanitizeRichText } from '@/lib/rich-text';

// Description tab body (server component). The full description is the
// admin's rich text, sanitized again here; products without one show the
// short description as plain text.
export default function ProductDescription({
  description,
  fullDescription,
}: {
  description: string;
  fullDescription: string;
}) {
  const html = sanitizeRichText(fullDescription);

  if (isRichTextEmpty(html)) {
    return (
      <p className='whitespace-pre-line text-[15px] leading-relaxed text-brand-body'>
        {description}
      </p>
    );
  }

  return (
    <div
      dir='auto'
      className='rich-text text-[15px] leading-relaxed text-brand-body'
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
