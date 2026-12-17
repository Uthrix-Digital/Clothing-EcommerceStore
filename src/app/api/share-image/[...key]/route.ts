import sharp from 'sharp';
import { FilesError } from 'files-sdk';
import {
  FILES_ROUTE,
  files,
  IMMUTABLE_CACHE,
  isPublicKey,
  SHARE_IMAGE_SIZE,
} from '@/lib/storage';

// A stored public image as a link-preview picture: 1200×630 JPEG, the whole
// image fitted on white, small enough for WhatsApp (it shows no picture
// above ~600 KB, and product photos are often large PNGs). The key never
// changes once written, so the result is cached like the file itself.
// Used for og:image (shareImageUrl in lib/storage.ts).
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const key = (await params).key.join('/');

  if (!isPublicKey(key)) {
    return new Response('Not found', { status: 404 });
  }

  let source: Buffer;
  try {
    const file = await files.download(key);
    source = Buffer.from(await file.arrayBuffer());
  } catch (error) {
    if (error instanceof FilesError && error.code === 'NotFound') {
      return new Response('Not found', { status: 404 });
    }
    console.error(`Failed to read ${key} from object storage`, error);
    return new Response('Storage error', { status: 502 });
  }

  try {
    const image = await sharp(source)
      .rotate()
      .resize(SHARE_IMAGE_SIZE.width, SHARE_IMAGE_SIZE.height, {
        fit: 'contain',
        background: '#ffffff',
      })
      .flatten({ background: '#ffffff' })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();

    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': 'image/jpeg',
        'Content-Length': String(image.length),
        'Cache-Control': IMMUTABLE_CACHE,
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    // Not an image sharp can read: the original still makes some preview
    console.error(`Could not make a share image from ${key}`, error);
    return Response.redirect(
      new URL(`${FILES_ROUTE}/${key}`, request.url),
      307
    );
  }
}
