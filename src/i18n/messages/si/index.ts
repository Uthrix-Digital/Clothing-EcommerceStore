import type { Messages } from '..';
import account from './account.json';
import auth from './auth.json';
import bag from './bag.json';
import checkout from './checkout.json';
import common from './common.json';
import consent from './consent.json';
import footer from './footer.json';
import header from './header.json';
import meta from './meta.json';
import orders from './orders.json';
import product from './product.json';
import pwa from './pwa.json';
import search from './search.json';
import validation from './validation.json';

// Sinhala messages. Typed as Messages, so a key missing here (or left over
// from an old English key) fails typecheck.
const messages: Messages = {
  account,
  auth,
  bag,
  checkout,
  common,
  consent,
  footer,
  header,
  meta,
  orders,
  product,
  pwa,
  search,
  validation,
};

export default messages;
