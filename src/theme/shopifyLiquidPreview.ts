import fs from 'node:fs';
import path from 'node:path';
import { Liquid, Tag } from 'liquidjs';
import type { Context, TagToken, TopLevelToken, Emitter, Template } from 'liquidjs';
import { formatINRFromPaise, type StoreCart } from './storeLogic.ts';

const THEME_ROOT = path.resolve(process.cwd(), 'shopify-theme');

interface SettingsData {
  current: Record<string, any>;
}

function readJson<T>(relativePath: string): T {
  const fullPath = path.join(THEME_ROOT, relativePath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8')) as T;
}

function getNestedLocale(obj: Record<string, any>, keyPath: string): string {
  const parts = keyPath.split('.');
  let cur: any = obj;
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = cur[part];
    } else {
      return keyPath;
    }
  }
  return typeof cur === 'string' ? cur : keyPath;
}

function stripSchemaBlocks(liquidSource: string): string {
  return liquidSource.replace(/\{%-?\s*schema\s*-?%\}[\s\S]*?\{%-?\s*endschema\s*-?%\}/g, '');
}

export function buildPreviewCatalogAndProducts() {
  const heroProduct = {
    id: 9001,
    handle: '3d-popup-christmas-cards-pack-of-4',
    title: '3D pop-up Christmas cards (Pack of 4)',
    url: '/products/3d-popup-christmas-cards-pack-of-4',
    available: true,
    description:
      '<p>Pack of 4 foldable 3D pop-up Christmas greeting cards with festive envelope cutouts. Final card mix and price can be confirmed in Shopify Admin.</p>',
    featured_media: null,
    preview_asset: 'hero-card-1.webp',
    media: [],
    metafields: {
      custom: {
        designs: null,
        dimensions: null,
        material: null,
        weight: null,
      },
    },
    variants: [
      {
        id: 1001,
        title: 'Pack of 4 (TODO: Confirm price)',
        price: 0,
        compare_at_price: 0,
        available: true,
      },
      {
        id: 1002,
        title: 'Pack of 8 — 2 sets (TODO: Confirm price)',
        price: 0,
        compare_at_price: 0,
        available: true,
      },
    ],
    selected_or_first_available_variant: {
      id: 1001,
      title: 'Pack of 4 (TODO: Confirm price)',
      price: 0,
      compare_at_price: 0,
      available: true,
    },
  };

  const sideProducts = [
    {
      id: 9101,
      handle: 'side-product-1',
      title: 'Candy Cane Tree Uplight Ring',
      url: '/products/side-product-1',
      available: true,
      description:
        '<p>Wrap-around tree light ring with red and white spiral illumination. Set selling price and specs in Shopify Admin.</p>',
      featured_media: null,
      preview_asset: 'side-tree-light-1.webp',
      media: [],
      variants: [{ id: 2001, title: 'Default Title', price: 0, compare_at_price: 0, available: true }],
      selected_or_first_available_variant: {
        id: 2001,
        title: 'Default Title',
        price: 0,
        compare_at_price: 0,
        available: true,
      },
    },
    {
      id: 9102,
      handle: 'side-product-2',
      title: 'Winter Snowflake Tree Uplight Ring (IP65)',
      url: '/products/side-product-2',
      available: true,
      description:
        '<p>Weatherproof IP65 tree uplight ring with cool winter snowflake projection. Set selling price and specs in Shopify Admin.</p>',
      featured_media: null,
      preview_asset: 'side-tree-light-2.webp',
      media: [],
      variants: [{ id: 2002, title: 'Default Title', price: 0, compare_at_price: 0, available: true }],
      selected_or_first_available_variant: {
        id: 2002,
        title: 'Default Title',
        price: 0,
        compare_at_price: 0,
        available: true,
      },
    },
  ];

  const variantCatalog = new Map([
    [
      1001,
      {
        id: 1001,
        productTitle: heroProduct.title,
        variantTitle: 'Pack of 4',
        pricePaise: 0,
        available: true,
        image: '/assets/hero-card-1.webp',
      },
    ],
    [
      1002,
      {
        id: 1002,
        productTitle: heroProduct.title,
        variantTitle: 'Pack of 8 — 2 sets',
        pricePaise: 0,
        available: true,
        image: '/assets/hero-card-2.webp',
      },
    ],
    [
      2001,
      {
        id: 2001,
        productTitle: sideProducts[0].title,
        variantTitle: 'Default Title',
        pricePaise: 0,
        available: true,
        image: '/assets/side-tree-light-1.webp',
      },
    ],
    [
      2002,
      {
        id: 2002,
        productTitle: sideProducts[1].title,
        variantTitle: 'Default Title',
        pricePaise: 0,
        available: true,
        image: '/assets/side-tree-light-2.webp',
      },
    ],
  ]);

  return { heroProduct, sideProducts, variantCatalog };
}

export class ShopifyLiquidPreviewRenderer {
  private engine: Liquid;

  constructor() {
    this.engine = new Liquid({
      root: [
        path.join(THEME_ROOT, 'snippets'),
        path.join(THEME_ROOT, 'sections'),
        path.join(THEME_ROOT, 'layout'),
      ],
      extname: '.liquid',
      cache: false,
    });

    const locales = readJson<Record<string, any>>('locales/en.default.json');

    this.engine.registerFilter('t', (key: string, vars?: Record<string, any>) => {
      let text = getNestedLocale(locales, String(key || ''));
      if (vars && typeof vars === 'object') {
        for (const [k, v] of Object.entries(vars)) {
          text = text.replace(`{{ ${k} }}`, String(v));
        }
      }
      return text;
    });

    this.engine.registerFilter('asset_url', (filename: string) => `/assets/${filename}`);
    this.engine.registerFilter(
      'stylesheet_tag',
      (href: string) => `<link rel="stylesheet" href="${href}" media="all">`
    );
    this.engine.registerFilter('money', (paise: number) => formatINRFromPaise(paise));
    this.engine.registerFilter('money_without_trailing_zeros', (paise: number) =>
      formatINRFromPaise(paise)
    );
    this.engine.registerFilter('image_url', (val: any) => String(val || ''));
    this.engine.registerFilter('json', (val: any) => JSON.stringify(val ?? null));
    this.engine.registerFilter('default', (val: any, fallback: any) =>
      val === undefined || val === null || val === '' || val === false ? fallback : val
    );

    const renderer = this;
    this.engine.registerTag(
      'section',
      class SectionTag extends Tag {
        private sectionName: string;
        constructor(tagToken: TagToken, remainTokens: TopLevelToken[], liquid: Liquid) {
          super(tagToken, remainTokens, liquid);
          this.sectionName = tagToken.args.trim().replace(/^['"]|['"]$/g, '');
        }
        *render(ctx: Context, emitter: Emitter): Generator<unknown, void, any> {
          const html = yield renderer.renderSectionFile(
            this.sectionName,
            this.sectionName,
            {},
            [],
            ctx.getAll() as Record<string, any>
          );
          emitter.write(html as string);
        }
      }
    );

    this.engine.registerTag(
      'schema',
      class SchemaTag extends Tag {
        constructor(tagToken: TagToken, remainTokens: TopLevelToken[], liquid: Liquid) {
          super(tagToken, remainTokens, liquid);
          while (remainTokens.length) {
            const tok = remainTokens.shift();
            if (tok && 'name' in tok && (tok as TagToken).name === 'endschema') {
              break;
            }
          }
        }
        *render(_ctx: Context, _emitter: Emitter): Generator<unknown, void, any> {
          // Ignore Shopify schema JSON blocks during HTML rendering
        }
      }
    );
  }

  private async renderSectionFile(
    sectionId: string,
    sectionType: string,
    sectionSettings: Record<string, any>,
    blocksArray: Array<{ id: string; type: string; settings: Record<string, any> }>,
    baseContext: Record<string, any>
  ): Promise<string> {
    const filePath = path.join(THEME_ROOT, 'sections', `${sectionType}.liquid`);
    if (!fs.existsSync(filePath)) return '';
    const raw = stripSchemaBlocks(fs.readFileSync(filePath, 'utf8'));
    const sectionCtx = {
      ...baseContext,
      section: {
        id: sectionId,
        type: sectionType,
        settings: sectionSettings || {},
        blocks: blocksArray.map((b) => ({
          ...b,
          shopify_attributes: `data-shopify-editor-block="${b.id}"`,
        })),
      },
    };
    return this.engine.parseAndRender(raw, sectionCtx);
  }

  async renderTemplate(params: {
    templateName: string;
    templateJsonFile: string;
    pageTitle: string;
    pageDescription: string;
    canonicalUrl: string;
    origin: string;
    cart: StoreCart;
    extraContext?: Record<string, any>;
  }): Promise<string> {
    const settingsData = readJson<SettingsData>('config/settings_data.json');
    const { heroProduct, sideProducts } = buildPreviewCatalogAndProducts();

    const settings = {
      ...settingsData.current,
      hero_product: heroProduct,
      side_product_1: sideProducts[0],
      side_product_2: sideProducts[1],
      side_product_3: null,
    };

    const templateJson = readJson<{
      sections: Record<
        string,
        {
          type: string;
          settings?: Record<string, any>;
          blocks?: Record<string, { type: string; settings: Record<string, any> }>;
          block_order?: string[];
        }
      >;
      order: string[];
    }>(path.join('templates', params.templateJsonFile));

    const baseContext: Record<string, any> = {
      settings,
      cart: params.cart,
      request: {
        locale: { iso_code: 'en' },
        origin: params.origin,
      },
      routes: {
        root_url: '/',
        cart_url: '/cart',
        cart_add_url: '/cart/add',
        cart_change_url: '/cart/change',
        cart_update_url: '/cart/update',
      },
      template: {
        name: params.templateName,
      },
      page_title: params.pageTitle,
      page_description: params.pageDescription,
      canonical_url: params.canonicalUrl,
      current_page: 1,
      current_tags: null,
      content_for_header: '',
      ...(params.extraContext || {}),
    };

    const renderedSections: string[] = [];
    for (const secKey of templateJson.order || []) {
      const secDef = templateJson.sections[secKey];
      if (!secDef) continue;
      const blocksList: Array<{ id: string; type: string; settings: Record<string, any> }> = [];
      for (const blockKey of secDef.block_order || []) {
        const blk = secDef.blocks?.[blockKey];
        if (blk) {
          blocksList.push({ id: blockKey, type: blk.type, settings: blk.settings || {} });
        }
      }
      const html = await this.renderSectionFile(
        secKey,
        secDef.type,
        secDef.settings || {},
        blocksList,
        baseContext
      );
      renderedSections.push(html);
    }

    const layoutRaw = fs.readFileSync(path.join(THEME_ROOT, 'layout', 'theme.liquid'), 'utf8');
    return this.engine.parseAndRender(layoutRaw, {
      ...baseContext,
      content_for_layout: renderedSections.join('\n'),
    });
  }
}
