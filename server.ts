import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  addItemsToCart,
  changeCartLineQuantity,
  type StoreCart,
} from './src/theme/storeLogic.ts';
import {
  buildPreviewCatalogAndProducts,
  ShopifyLiquidPreviewRenderer,
} from './src/theme/shopifyLiquidPreview.ts';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const THEME_ROOT = path.resolve(process.cwd(), 'shopify-theme');
const ZIP_PATH = path.resolve(process.cwd(), 'shopify-theme.zip');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const cartSessions = new Map<string, StoreCart>();

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function getOrCreateCart(req: express.Request, res: express.Response): StoreCart {
  const cookies = parseCookies(req.headers.cookie);
  let sid = cookies['preview_cart_sid'];
  if (!sid || !cartSessions.has(sid)) {
    sid = crypto.randomUUID();
    cartSessions.set(sid, {
      items: [],
      item_count: 0,
      total_price: 0,
      note: '',
      attributes: {},
    });
    res.setHeader(
      'Set-Cookie',
      `preview_cart_sid=${encodeURIComponent(sid)}; Path=/; HttpOnly; SameSite=Lax`
    );
  }
  return cartSessions.get(sid)!;
}

function saveCart(req: express.Request, cart: StoreCart): void {
  const cookies = parseCookies(req.headers.cookie);
  const sid = cookies['preview_cart_sid'];
  if (sid) {
    cartSessions.set(sid, cart);
  }
}

const renderer = new ShopifyLiquidPreviewRenderer();
const { heroProduct, sideProducts, variantCatalog } = buildPreviewCatalogAndProducts();

app.use('/assets', express.static(path.join(THEME_ROOT, 'assets'), { maxAge: '1h' }));

app.get('/download-theme.zip', (_req, res) => {
  if (!fs.existsSync(ZIP_PATH)) {
    res.status(404).send('Theme archive not packaged yet.');
    return;
  }
  res.download(ZIP_PATH, 'shopify-theme.zip');
});

app.get('/cart.js', (req, res) => {
  const cart = getOrCreateCart(req, res);
  res.json(cart);
});

app.post('/cart/add.js', (req, res) => {
  try {
    const cart = getOrCreateCart(req, res);
    const items = Array.isArray(req.body?.items)
      ? req.body.items
      : [{ id: Number(req.body?.id), quantity: Number(req.body?.quantity || 1) }];
    const attributes =
      req.body?.attributes && typeof req.body.attributes === 'object'
        ? (req.body.attributes as Record<string, string>)
        : undefined;
    const nextCart = addItemsToCart(cart, items, variantCatalog, attributes);
    saveCart(req, nextCart);
    res.json({ items: nextCart.items });
  } catch (err: any) {
    res.status(422).json({ status: 422, message: err?.message || 'Unable to add item' });
  }
});

app.post('/cart/change.js', (req, res) => {
  const cart = getOrCreateCart(req, res);
  const id = req.body?.id ?? req.body?.line;
  const quantity = Number(req.body?.quantity ?? 0);
  const nextCart = changeCartLineQuantity(cart, id, quantity);
  saveCart(req, nextCart);
  res.json(nextCart);
});

app.post('/cart/update.js', (req, res) => {
  const cart = getOrCreateCart(req, res);
  const nextCart: StoreCart = {
    ...cart,
    note: typeof req.body?.note === 'string' ? req.body.note : cart.note,
  };
  saveCart(req, nextCart);
  res.json(nextCart);
});

app.get('/', async (req, res, next) => {
  try {
    const cart = getOrCreateCart(req, res);
    const origin = `${req.protocol}://${req.get('host')}`;
    const html = await renderer.renderTemplate({
      templateName: 'index',
      templateJsonFile: 'index.json',
      pageTitle: '3D pop-up Christmas cards (Pack of 4)',
      pageDescription:
        '3D pop-up Christmas and New Year greeting cards shipped across India. Prepaid UPI and cards via Razorpay.',
      canonicalUrl: `${origin}/`,
      origin,
      cart,
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    next(err);
  }
});

app.get('/products/:handle', async (req, res, next) => {
  try {
    const cart = getOrCreateCart(req, res);
    const origin = `${req.protocol}://${req.get('host')}`;
    const allProducts = [heroProduct, ...sideProducts];
    const matched = allProducts.find((p) => p.handle === req.params.handle) || heroProduct;
    const html = await renderer.renderTemplate({
      templateName: 'product',
      templateJsonFile: 'product.json',
      pageTitle: matched.title,
      pageDescription: matched.title,
      canonicalUrl: `${origin}/products/${matched.handle}`,
      origin,
      cart,
      extraContext: { product: matched },
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    next(err);
  }
});

app.get('/cart', async (req, res, next) => {
  try {
    const cart = getOrCreateCart(req, res);
    const origin = `${req.protocol}://${req.get('host')}`;
    const html = await renderer.renderTemplate({
      templateName: 'cart',
      templateJsonFile: 'cart.json',
      pageTitle: 'Your cart',
      pageDescription: 'Shopping cart',
      canonicalUrl: `${origin}/cart`,
      origin,
      cart,
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    next(err);
  }
});

app.post('/cart', (req, res) => {
  if (typeof req.body?.checkout !== 'undefined') {
    res.redirect('/pages/track-order?checkout_preview=1');
    return;
  }
  res.redirect('/cart');
});

app.get('/pages/track-order', async (req, res, next) => {
  try {
    const cart = getOrCreateCart(req, res);
    const origin = `${req.protocol}://${req.get('host')}`;
    const html = await renderer.renderTemplate({
      templateName: 'page',
      templateJsonFile: 'page.track-order.json',
      pageTitle: 'Track my order',
      pageDescription: 'Check dispatch and courier tracking status for your order.',
      canonicalUrl: `${origin}/pages/track-order`,
      origin,
      cart,
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    next(err);
  }
});

const STATIC_PAGES: Record<string, { title: string; body: string }> = {
  '/pages/contact': {
    title: 'Contact us',
    body: `<p>Need help with an order, bulk Secret Santa pack, or transit damage replacement?</p>
      <p><strong>Email:</strong> TODO: support@yourdomain.in</p>
      <p><strong>Phone / WhatsApp:</strong> TODO: +91 XXXXXXXXXX</p>
      <p><strong>Operated by:</strong> TODO: Legal business name, TODO: Registered street address, City, State, PIN Code, India</p>`,
  },
  '/pages/about': {
    title: 'About',
    body: `<p>TODO: Store name is an India-only gifting storefront focused on 3D pop-up greeting card packs for Christmas and New Year gifting.</p>
      <p>All orders ship prepaid within India via Razorpay (UPI, cards, netbanking).</p>`,
  },
  '/policies/shipping-policy': {
    title: 'Shipping policy',
    body: `<p><strong>Service area:</strong> India only.</p>
      <p><strong>Dispatch &amp; delivery:</strong> TODO: Dispatches in X business days · Delivered in X–Y days across India.</p>
      <p><strong>Shipping fee:</strong> TODO: Shipping charge (update in Shopify Admin &gt; Settings &gt; Shipping and delivery).</p>
      <p><strong>Christmas cutoff:</strong> Orders placed by the cutoff date shown in the top bar dispatch for pre-Christmas arrival; orders placed afterwards ship for New Year gifting.</p>`,
  },
  '/policies/refund-policy': {
    title: 'Refund & returns policy',
    body: `<p><strong>Damaged in transit:</strong> TODO: Specify replacement window (for example, share an unboxing photo within 48 hours of delivery to TODO: support@yourdomain.in).</p>
      <p><strong>Returns:</strong> TODO: Specify whether unopened packs can be returned and how prepaid Razorpay refunds are processed back to original UPI/card.</p>`,
  },
  '/policies/terms-of-service': {
    title: 'Terms of service',
    body: `<p>This storefront is operated by <strong>TODO: Legal business name</strong>, located at <strong>TODO: Registered street address, City, State, PIN Code, India</strong>.</p>
      <p>All prices are listed in Indian Rupees (INR). Orders are accepted on a prepaid basis only via Razorpay.</p>`,
  },
  '/policies/privacy-policy': {
    title: 'Privacy policy',
    body: `<p><strong>TODO: Legal business name</strong> collects shipping address, phone number, and email strictly to fulfil your order and send tracking updates through Shopify and our Indian courier partner.</p>
      <p>Payments are processed securely via Razorpay. For privacy requests, contact <strong>TODO: support@yourdomain.in</strong>.</p>`,
  },
};

for (const [routePath, pageData] of Object.entries(STATIC_PAGES)) {
  app.get(routePath, async (req, res, next) => {
    try {
      const cart = getOrCreateCart(req, res);
      const origin = `${req.protocol}://${req.get('host')}`;
      const html = await renderer.renderTemplate({
        templateName: 'page',
        templateJsonFile: routePath === '/pages/contact' ? 'page.contact.json' : 'page.json',
        pageTitle: pageData.title,
        pageDescription: pageData.title,
        canonicalUrl: `${origin}${routePath}`,
        origin,
        cart,
        extraContext: {
          page: {
            title: pageData.title,
            content: pageData.body,
          },
        },
      });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (err) {
      next(err);
    }
  });
}

app.use(async (req, res, next) => {
  try {
    const cart = getOrCreateCart(req, res);
    const origin = `${req.protocol}://${req.get('host')}`;
    const html = await renderer.renderTemplate({
      templateName: '404',
      templateJsonFile: '404.json',
      pageTitle: 'Page not found',
      pageDescription: 'Page not found',
      canonicalUrl: `${origin}${req.originalUrl}`,
      origin,
      cart,
    });
    res.status(404).setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(html);
  } catch (err) {
    next(err);
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Shopify OS 2.0 theme preview server listening on http://localhost:${PORT}`);
});
