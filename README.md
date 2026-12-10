# PuffPop Kids Shopify theme

The conversion redesign uses the Shopify Online Store 2.0 theme at the repository root. The storefront reads product media, price, variant, inventory availability, policies and cart data from Shopify. It requires no build step.

## Preview in Shopify

1. In **Online Store → Themes → Add theme → Connect from GitHub**, connect **Saurabhh09/TODO- → puffpop-conversion-v2** to a draft theme.
2. In **Theme settings → Product and branding**, confirm the existing Popcorn Pens listing and logo. Confirm the visible 12-piece CJ variant, its price and availability, and the store's shipping and policy information.
3. Preview the homepage and product page on mobile and desktop. Check image swiping and thumbnails, the quantity and sticky purchase controls, native cart and checkout, newsletter and contact.
4. In **Draw, heat and puff**, add a verified product photo or video for the optional demonstration. The two holiday story sections ship with clearly captioned lifestyle illustrations and accept 4:3 photo replacements through the theme editor. The product gallery comes from **Products → Media**.

[Shopify GitHub integration](https://shopify.dev/docs/storefronts/themes/tools/github)

## Validate locally

Run `shopify theme check --path . --fail-level warning` at the theme root.
