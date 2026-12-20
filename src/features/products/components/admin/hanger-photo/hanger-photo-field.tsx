'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { ImagePlus, Move } from 'lucide-react';
import { Button } from '@/components/ui/button';
import RailImagePreview from '@/features/products/components/admin/rail-image-preview';
import HangerPhotoEditor from '@/features/products/components/admin/hanger-photo/hanger-photo-editor';

// The product form's "Hanger photo": the garment on its hanger, made from
// one of the product's photos or any uploaded photo (background removed in
// the browser unless already transparent), placed in the editor, and
// adjustable later
const HangerPhotoField = ({
  value,
  productImages,
  onChange,
}: {
  value: string | null;
  productImages: string[];
  onChange: (url: string | null) => void;
}) => {
  const [source, setSource] = useState<File | string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className='flex flex-col gap-5 sm:flex-row sm:items-start'>
      <RailImagePreview src={value} onRemove={() => onChange(null)} />
      <div className='flex min-w-0 flex-col gap-3'>
        <p className='text-sm text-muted-foreground'>
          Use a photo of the garment on its hanger. A transparent PNG is kept as
          it is; other photos get their background removed.
        </p>
        {productImages.length > 0 ? (
          <div className='flex flex-wrap gap-2'>
            {productImages.slice(0, 8).map((src, index) => (
              <button
                key={src}
                type='button'
                onClick={() => setSource(src)}
                aria-label={`Use product photo ${index + 1}`}
                className='relative size-14 overflow-hidden rounded-md border transition hover:ring-2 hover:ring-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900'
              >
                <Image
                  src={src}
                  alt=''
                  fill
                  sizes='56px'
                  className='object-cover'
                />
              </button>
            ))}
          </div>
        ) : null}
        <div className='flex flex-wrap gap-2'>
          <input
            ref={inputRef}
            type='file'
            accept='image/*'
            className='hidden'
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) setSource(file);
            }}
          />
          <Button
            type='button'
            variant='outline'
            onClick={() => inputRef.current?.click()}
          >
            <ImagePlus />
            Upload a photo
          </Button>
          {value ? (
            <Button
              type='button'
              variant='outline'
              onClick={() => setSource(value)}
            >
              <Move />
              Adjust
            </Button>
          ) : null}
        </div>
      </div>
      <HangerPhotoEditor
        source={source}
        onClose={() => setSource(null)}
        onSaved={onChange}
      />
    </div>
  );
};

export default HangerPhotoField;
