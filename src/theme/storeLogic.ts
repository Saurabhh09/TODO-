export interface StoreCartItem {
  key: string;
  id: number;
  product_title: string;
  variant_title: string;
  title: string;
  quantity: number;
  price: number;
  final_line_price: number;
  image: string | null;
}

export interface StoreCart {
  items: StoreCartItem[];
  item_count: number;
  total_price: number;
  note: string;
  attributes: Record<string, string>;
}

export interface ProductVariantCatalogItem {
  id: number;
  productTitle: string;
  variantTitle: string;
  pricePaise: number;
  available: boolean;
  image: string | null;
}

export function formatINRFromPaise(paise: number): string {
  const rupees = Math.round(Number(paise || 0) / 100);
  return `₹${rupees.toLocaleString('en-IN')}`;
}

export function getIstDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function resolveSeasonMode(params: {
  cutoffDate: string;
  forceNewYear: boolean;
  previewSeason?: string | null;
  now?: Date;
}): 'christmas' | 'new_year' {
  if (params.forceNewYear || params.previewSeason === 'new-year') {
    return 'new_year';
  }
  if (params.previewSeason === 'christmas') {
    return 'christmas';
  }
  const istToday = getIstDateString(params.now);
  if (params.cutoffDate && istToday > params.cutoffDate) {
    return 'new_year';
  }
  return 'christmas';
}

export function recalculateCart(cart: StoreCart): StoreCart {
  let itemCount = 0;
  let totalPrice = 0;
  const normalizedItems = cart.items
    .filter((item) => item.quantity > 0)
    .map((item) => {
      const linePrice = item.price * item.quantity;
      itemCount += item.quantity;
      totalPrice += linePrice;
      return {
        ...item,
        final_line_price: linePrice,
      };
    });

  return {
    ...cart,
    items: normalizedItems,
    item_count: itemCount,
    total_price: totalPrice,
  };
}

export function addItemsToCart(
  cart: StoreCart,
  incoming: Array<{ id: number; quantity: number }>,
  catalog: Map<number, ProductVariantCatalogItem>,
  attributes?: Record<string, string>
): StoreCart {
  const nextItems = [...cart.items];

  for (const reqItem of incoming) {
    const qty = Math.max(1, Math.floor(Number(reqItem.quantity) || 1));
    const variant = catalog.get(Number(reqItem.id));
    if (!variant || !variant.available) {
      throw new Error(`Variant ${reqItem.id} is unavailable.`);
    }

    const existingIdx = nextItems.findIndex((item) => item.id === variant.id);
    if (existingIdx >= 0) {
      nextItems[existingIdx] = {
        ...nextItems[existingIdx],
        quantity: nextItems[existingIdx].quantity + qty,
      };
    } else {
      nextItems.push({
        key: `${variant.id}:1`,
        id: variant.id,
        product_title: variant.productTitle,
        variant_title: variant.variantTitle,
        title:
          variant.variantTitle === 'Default Title'
            ? variant.productTitle
            : `${variant.productTitle} - ${variant.variantTitle}`,
        quantity: qty,
        price: variant.pricePaise,
        final_line_price: variant.pricePaise * qty,
        image: variant.image,
      });
    }
  }

  return recalculateCart({
    ...cart,
    items: nextItems,
    attributes: attributes ? { ...cart.attributes, ...attributes } : cart.attributes,
  });
}

export function changeCartLineQuantity(
  cart: StoreCart,
  keyOrId: string | number,
  quantity: number
): StoreCart {
  const nextQty = Math.max(0, Math.floor(Number(quantity) || 0));
  const nextItems = cart.items.map((item) => {
    if (item.key === String(keyOrId) || String(item.id) === String(keyOrId)) {
      return { ...item, quantity: nextQty };
    }
    return item;
  });
  return recalculateCart({ ...cart, items: nextItems });
}
