'use client';

import { useRef, useTransition } from 'react';
import { ImagePlus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { uploadProductImage } from '@/features/products/actions';

type UploadAction = (
  formData: FormData
) => Promise<{ success: boolean; message: string; url?: string }>;

// Picks an image and uploads it to Neon Object Storage through a server
// action (product images by default). Calls onUploaded with the file's URL.
const ImageUpload = ({
  onUploaded,
  label = 'Upload image',
  upload = uploadProductImage,
  accept = 'image/jpeg,image/png,image/webp,image/gif,image/avif',
  showMessage = false,
}: {
  onUploaded: (url: string) => void;
  label?: string;
  upload?: UploadAction;
  accept?: string;
  // Toast the action's success message too (it may carry a warning)
  showMessage?: boolean;
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    startTransition(async () => {
      const res = await upload(formData);
      if (!res.success || !res.url) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      if (showMessage) toast({ description: res.message });
      onUploaded(res.url);
    });
  };

  return (
    <>
      <input
        ref={inputRef}
        type='file'
        accept={accept}
        className='hidden'
        onChange={handleChange}
      />
      <Button
        type='button'
        variant='outline'
        disabled={isPending}
        onClick={() => inputRef.current?.click()}
      >
        {isPending ? (
          <Loader2 className='w-4 h-4 animate-spin' />
        ) : (
          <ImagePlus className='w-4 h-4' />
        )}
        {isPending ? 'Uploading…' : label}
      </Button>
    </>
  );
};

export default ImageUpload;
