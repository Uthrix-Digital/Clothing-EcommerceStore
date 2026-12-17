// Parses a single-range `Range: bytes=…` header against a file of `size`
// bytes. Returns the inclusive byte range to send, 'unsatisfiable' (416), or
// null to send the whole file (no header, several ranges or one we don't
// read, which HTTP allows us to ignore). Video players need this: Safari won't
// play a clip whose server can't answer a range request.
export function parseByteRange(
  header: string | null,
  size: number
): { start: number; end: number } | 'unsatisfiable' | null {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match) return null;
  const [, from, to] = match;
  if (from === '' && to === '') return null;

  if (from === '') {
    // Suffix range: the last N bytes
    const length = Number(to);
    if (length === 0 || size === 0) return 'unsatisfiable';
    return { start: Math.max(size - length, 0), end: size - 1 };
  }

  const start = Number(from);
  if (start >= size) return 'unsatisfiable';
  const end = to === '' ? size - 1 : Math.min(Number(to), size - 1);
  if (end < start) return null;
  return { start, end };
}
