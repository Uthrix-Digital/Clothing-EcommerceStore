import fs from 'node:fs';
import path from 'node:path';
import en from '../messages/en';
import { clientMessages, isClientNamespace } from '../client-messages';

const SRC = path.join(__dirname, '..', '..');

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name === '__tests__' ? [] : sourceFiles(full);
    }
    return /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

// 'use client' files plus every file they import through '@/' (those run in
// the browser too).
function resolveImport(spec: string): string | undefined {
  const base = path.join(SRC, spec.slice(2));
  return [`${base}.tsx`, `${base}.ts`, path.join(base, 'index.ts')].find(
    (file) => fs.existsSync(file)
  );
}

function clientGraph(): string[] {
  const queue = sourceFiles(SRC).filter((file) =>
    /^\s*['"]use client['"]/.test(fs.readFileSync(file, 'utf8'))
  );
  const seen = new Set(queue);
  while (queue.length) {
    const code = fs.readFileSync(queue.pop()!, 'utf8');
    for (const match of code.matchAll(/from '(@\/[^']+)'/g)) {
      const file = resolveImport(match[1]);
      if (file && !seen.has(file)) {
        seen.add(file);
        queue.push(file);
      }
    }
  }
  return [...seen];
}

const clientFiles = clientGraph();

describe('client messages', () => {
  it('sends every namespace that browser code reads', () => {
    const missing: string[] = [];
    for (const file of clientFiles) {
      const code = fs.readFileSync(file, 'utf8');
      for (const match of code.matchAll(
        /useTranslations\(\s*'([^']+)'\s*\)/g
      )) {
        if (!isClientNamespace(match[1])) {
          missing.push(`${path.relative(SRC, file)}: ${match[1]}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('picks nested namespaces', () => {
    const picked = clientMessages(en) as Record<
      string,
      Record<string, unknown>
    >;
    expect(picked.home.carousel).toEqual(en.home.carousel);
    expect(picked.home.about).toBeUndefined();
    expect(picked.bag).toEqual(en.bag);
  });
});
