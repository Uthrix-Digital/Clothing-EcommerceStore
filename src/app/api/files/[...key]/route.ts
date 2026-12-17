import { FilesError } from 'files-sdk';
import { parseByteRange } from '@/lib/http-range';
import { files, IMMUTABLE_CACHE, isPublicKey } from '@/lib/storage';

// Serves public files (product images and videos) from the private Neon
// bucket. Product.images, Product.banner and OrderItem.image hold
// /api/files/<key>. Range requests get a 206 with just those bytes, which
// video players use to start quickly and seek (Safari requires it).
export async function GET(
  request: Request,
  { params }: { params: Promise<{ key: string[] }> }
) {
  const key = (await params).key.join('/');

  if (!isPublicKey(key)) {
    return new Response('Not found', { status: 404 });
  }

  const headers = {
    'Cache-Control': IMMUTABLE_CACHE,
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };

  try {
    const rangeHeader = request.headers.get('range');
    if (rangeHeader) {
      const info = await files.head(key);
      const range = parseByteRange(rangeHeader, info.size);
      if (range === 'unsatisfiable') {
        return new Response(null, {
          status: 416,
          headers: { ...headers, 'Content-Range': `bytes */${info.size}` },
        });
      }
      if (range) {
        const part = await files.download(key, { range });
        return new Response(part.stream(), {
          status: 206,
          headers: {
            ...headers,
            // Browsers may keep the part; the CDN must not store a part
            // under the file's URL (it serves ranges from the full file)
            'Vercel-CDN-Cache-Control': 'no-store',
            'Content-Type': info.contentType,
            'Content-Length': String(range.end - range.start + 1),
            'Content-Range': `bytes ${range.start}-${range.end}/${info.size}`,
            ...(info.etag ? { ETag: info.etag } : {}),
          },
        });
      }
    }

    const file = await files.download(key);

    return new Response(file.stream(), {
      headers: {
        ...headers,
        'Content-Type': file.contentType,
        'Content-Length': String(file.size),
        ...(file.etag ? { ETag: file.etag } : {}),
      },
    });
  } catch (error) {
    if (error instanceof FilesError && error.code === 'NotFound') {
      return new Response('Not found', { status: 404 });
    }
    console.error(`Failed to read ${key} from object storage`, error);
    return new Response('Storage error', { status: 502 });
  }
}
