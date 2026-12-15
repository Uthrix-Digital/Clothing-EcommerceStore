// An error whose message is a full message key (e.g. 'orders.errors.notFound').
// Customer-facing server code throws it; localizedError() turns it into the
// shopper's language. Anything else reading `.message` sees the key.
export class TranslatableError extends Error {
  constructor(
    readonly key: string,
    readonly values?: Record<string, string | number>
  ) {
    super(key);
    this.name = 'TranslatableError';
  }
}
