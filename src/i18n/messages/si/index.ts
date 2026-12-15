import type { Messages } from '..';
import account from './account.json';
import auth from './auth.json';
import bag from './bag.json';
import blog from './blog.json';
import checkout from './checkout.json';
import common from './common.json';
import consent from './consent.json';
import contact from './contact.json';
import email from './email.json';
import faq from './faq.json';
import footer from './footer.json';
import header from './header.json';
import home from './home.json';
import legal from './legal.json';
import meta from './meta.json';
import orders from './orders.json';
import product from './product.json';
import pwa from './pwa.json';
import reviews from './reviews.json';
import search from './search.json';
import validation from './validation.json';
import watchlist from './watchlist.json';

// Sinhala messages. Typed as Messages, so a key missing here (or left over
// from an old English key) fails typecheck.
const messages: Messages = {
  account,
  auth,
  bag,
  blog,
  checkout,
  common,
  consent,
  contact,
  email,
  faq,
  footer,
  header,
  home,
  legal,
  meta,
  orders,
  product,
  pwa,
  reviews,
  search,
  validation,
  watchlist,
};

export default messages;
