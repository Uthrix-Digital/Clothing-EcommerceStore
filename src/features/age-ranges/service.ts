import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { files, keyFromFileUrl } from '@/lib/storage';

// Deletes stored age range photos that no age range uses any more. Cleanup
// never fails the caller: a leftover file only costs storage.
export async function deleteUnusedAgeRangeImages(urls: (string | null)[]) {
  const candidates = [
    ...new Set(urls.filter((url): url is string => Boolean(url))),
  ].filter((url) => keyFromFileUrl(url)?.startsWith('age-ranges/'));
  if (candidates.length === 0) return;

  try {
    const inUse = new Set(
      (
        await prisma.ageRange.findMany({
          where: { image: { in: candidates } },
          select: { image: true },
        })
      ).map((range) => range.image)
    );
    const keys = candidates
      .filter((url) => !inUse.has(url))
      .map((url) => keyFromFileUrl(url)!);

    if (keys.length > 0) await files.delete(keys);
  } catch (error) {
    console.error('Failed to delete unused age range images', error);
  }
}
