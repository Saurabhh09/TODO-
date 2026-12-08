import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemsToCart,
  changeCartLineQuantity,
  formatINRFromPaise,
  resolveSeasonMode,
  type ProductVariantCatalogItem,
  type StoreCart,
} from './storeLogic.ts';

function createEmptyCart(): StoreCart {
  return {
    items: [],
    item_count: 0,
    total_price: 0,
    note: '',
    attributes: {},
  };
}

const sampleCatalog = new Map<number, ProductVariantCatalogItem>([
  [
    1001,
    {
      id: 1001,
      productTitle: '3D pop-up Christmas cards (Pack of 4)',
      variantTitle: 'Default Title',
      pricePaise: 49900,
      available: true,
      image: null,
    },
  ],
  [
    2001,
    {
      id: 2001,
      productTitle: 'TODO: Side product 1',
      variantTitle: 'Default Title',
      pricePaise: 14900,
      available: true,
      image: null,
    },
  ],
]);

test('formatINRFromPaise formats Indian Rupees cleanly without trailing paise', () => {
  assert.equal(formatINRFromPaise(49900), '₹499');
  assert.equal(formatINRFromPaise(125000), '₹1,250');
  assert.equal(formatINRFromPaise(0), '₹0');
});

test('resolveSeasonMode switches from christmas to new_year after IST cutoff date or toggle', () => {
  const beforeCutoff = new Date('2026-12-18T12:00:00Z');
  const afterCutoff = new Date('2026-12-20T12:00:00Z');

  assert.equal(
    resolveSeasonMode({ cutoffDate: '2026-12-19', forceNewYear: false, now: beforeCutoff }),
    'christmas'
  );
  assert.equal(
    resolveSeasonMode({ cutoffDate: '2026-12-19', forceNewYear: false, now: afterCutoff }),
    'new_year'
  );
  assert.equal(
    resolveSeasonMode({ cutoffDate: '2026-12-19', forceNewYear: true, now: beforeCutoff }),
    'new_year'
  );
  assert.equal(
    resolveSeasonMode({
      cutoffDate: '2026-12-19',
      forceNewYear: false,
      previewSeason: 'new-year',
      now: beforeCutoff,
    }),
    'new_year'
  );
});

test('addItemsToCart and changeCartLineQuantity compute line totals and preserve UTMs', () => {
  let cart = createEmptyCart();
  cart = addItemsToCart(cart, [{ id: 1001, quantity: 2 }], sampleCatalog, {
    utm_source: 'instagram',
    utm_medium: 'reels',
  });
  assert.equal(cart.item_count, 2);
  assert.equal(cart.total_price, 99800);
  assert.equal(cart.attributes.utm_source, 'instagram');

  cart = addItemsToCart(cart, [{ id: 2001, quantity: 1 }], sampleCatalog);
  assert.equal(cart.item_count, 3);
  assert.equal(cart.total_price, 114700);

  cart = changeCartLineQuantity(cart, '1001:1', 1);
  assert.equal(cart.item_count, 2);
  assert.equal(cart.total_price, 64800);

  cart = changeCartLineQuantity(cart, '1001:1', 0);
  assert.equal(cart.item_count, 1);
  assert.equal(cart.total_price, 14900);
});
