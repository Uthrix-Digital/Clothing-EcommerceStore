import { readdirSync, readFileSync } from 'fs';
import path from 'path';
import { LOCALES } from '@/i18n/locales';

// Every locale has the same namespaces and the same keys, and placeholders
// match, so no screen falls back to a raw key in one language.
const dir = path.join(__dirname, '..', 'messages');

type Tree = { [key: string]: string | Tree };

function flatten(tree: Tree, prefix = ''): Record<string, string> {
  return Object.entries(tree).reduce<Record<string, string>>(
    (acc, [key, value]) => {
      const name = prefix ? `${prefix}.${key}` : key;
      if (typeof value === 'string') acc[name] = value;
      else Object.assign(acc, flatten(value, name));
      return acc;
    },
    {}
  );
}

function load(locale: string) {
  const files = readdirSync(path.join(dir, locale)).filter((f) =>
    f.endsWith('.json')
  );
  return Object.fromEntries(
    files.map((file) => [
      file.replace('.json', ''),
      flatten(
        JSON.parse(readFileSync(path.join(dir, locale, file), 'utf8')) as Tree
      ),
    ])
  );
}

// ICU arguments ({name}, {count, plural, …}) and rich tags (<link>)
function placeholders(message: string) {
  const args = [...message.matchAll(/\{\s*(\w+)\s*[,}]/g)].map((m) => m[1]);
  const tags = [...message.matchAll(/<(\w+)>/g)].map((m) => `<${m[1]}>`);
  return [...new Set([...args, ...tags])].sort();
}

const [base, ...others] = LOCALES;
const baseMessages = load(base);

describe.each(others)('%s messages', (locale) => {
  const messages = load(locale);

  it('has the same namespaces as English', () => {
    expect(Object.keys(messages).sort()).toEqual(
      Object.keys(baseMessages).sort()
    );
  });

  it.each(Object.keys(baseMessages))('%s has every key', (namespace) => {
    expect(Object.keys(messages[namespace] ?? {}).sort()).toEqual(
      Object.keys(baseMessages[namespace]).sort()
    );
  });

  // A translation may leave a value out (e.g. it names the country in its
  // own words) but must never use one the code doesn't pass
  it('only uses placeholders the English message has', () => {
    const mismatched = Object.entries(baseMessages).flatMap(
      ([namespace, keys]) =>
        Object.entries(keys)
          .filter(([key, message]) => {
            const known = placeholders(message);
            return placeholders(messages[namespace]?.[key] ?? message).some(
              (name) => !known.includes(name)
            );
          })
          .map(([key]) => `${namespace}.${key}`)
    );
    expect(mismatched).toEqual([]);
  });

  it('leaves no message empty', () => {
    const empty = Object.entries(messages).flatMap(([namespace, keys]) =>
      Object.entries(keys)
        .filter(([, message]) => message.trim() === '')
        .map(([key]) => `${namespace}.${key}`)
    );
    expect(empty).toEqual([]);
  });
});
