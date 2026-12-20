'use client';

import {
  RAIL_IMAGE_HEIGHT,
  RAIL_IMAGE_WIDTH,
  RailAdjust,
  alphaBounds,
  hasClearBorder,
  placeRailGarment,
} from '@/features/products/rail-image-spec';
import { removeBackground } from '@/features/products/components/admin/hanger-photo/remove-background';

// Longest side a source photo is worked on at (bigger photos are scaled
// down first: the rail never shows more than 1000 px)
const MAX_SOURCE = 2000;

function canvas2d(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('This browser cannot edit images');
  return { canvas, ctx };
}

// Reads a picked file or a stored image URL into a canvas
export async function loadPhoto(
  source: File | string
): Promise<HTMLCanvasElement> {
  let blob: Blob;
  if (typeof source === 'string') {
    const res = await fetch(source);
    if (!res.ok) throw new Error('Could not load that photo');
    blob = await res.blob();
  } else {
    blob = source;
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch {
    throw new Error('That file is not an image we can read');
  }
  const fit = Math.min(1, MAX_SOURCE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * fit));
  const height = Math.max(1, Math.round(bitmap.height * fit));
  const { canvas, ctx } = canvas2d(width, height);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas;
}

// The garment alone: background removed (unless the photo is already a
// cut-out) and cropped to its edges
export async function cutOutGarment(
  photo: HTMLCanvasElement
): Promise<{ garment: HTMLCanvasElement; removed: boolean }> {
  const ctx = photo.getContext('2d', { willReadFrequently: true })!;
  const pixels = ctx.getImageData(0, 0, photo.width, photo.height).data;
  const removed = !hasClearBorder(pixels, photo.width, photo.height);
  const cut = removed ? await removeBackground(photo) : photo;

  const cutPixels = cut
    .getContext('2d', { willReadFrequently: true })!
    .getImageData(0, 0, cut.width, cut.height).data;
  const box = alphaBounds(cutPixels, cut.width, cut.height);
  if (!box) throw new Error('No garment found in that photo');

  const { canvas, ctx: out } = canvas2d(box.width, box.height);
  out.drawImage(cut, -box.x, -box.y);
  return { garment: canvas, removed };
}

// The finished hanger photo: the garment placed in the 1000 × 1250 frame,
// as WebP where the browser can write it (else PNG)
export async function renderHangerPhoto(
  garment: HTMLCanvasElement,
  adjust: RailAdjust
): Promise<Blob> {
  const { canvas, ctx } = canvas2d(RAIL_IMAGE_WIDTH, RAIL_IMAGE_HEIGHT);
  const place = placeRailGarment(garment.width, garment.height, adjust);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(garment, place.left, place.top, place.width, place.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/webp', 0.92)
  );
  if (!blob) throw new Error('Could not save the hanger photo');
  return blob;
}
