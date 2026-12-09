# PuffPop Kids Shopify theme

Step 2 is a Shopify Online Store 2.0 theme for Popcorn Pens. The homepage and default product page share the same Liquid sections. The theme uses Shopify product, variant, price, cart and checkout data and needs no Vite server or build step.

## Open as a draft

1. In Shopify Admin, open **Online Store → Themes → Add theme → Connect from GitHub**, and choose **Saurabhh09/TODO- → puffpop-step-2** once the branch is available in GitHub. You can also upload the supplied theme ZIP to the theme library.
2. Open the new theme’s **Customize** or **Preview** action and leave it unpublished. The draft is browsable before any product selection and purchasing is disabled. Confirm the current live theme in Admin before connecting or updating any branch.
3. In **Theme settings → Product and branding**, choose the confirmed Popcorn Pens listing, add the original horizontal logo or circular badge if available, and set customer support details. The theme includes the horizontal logo recovered from the chat design as a fallback. The homepage and product page both use this same selected product.
4. Manage verified pen photos with alt text in **Products → Media**. For draft review, the **Popcorn Pens** section accepts up to four captioned reference images that appear while the product has no photo media. Label AI mockups and supplier reference images in the caption. Use photos of the verified SKU for the sellable listing. The demonstration section also has three image fields.
5. Set verified pack contents in the product’s `custom.pack_contents` multiline text metafield, or use the **Pack contents** section in each template. Edit the announcement, gifting and FAQs in the theme editor. For a year-round announcement, use “Pop-up creativity for little artists.” Link store policies and support pages through Shopify Admin and the theme footer. The theme surfaces configured shipping and return policies automatically.

## Product setup before trading

Confirm the exact supplier SKU and stock with Dropdash or DeoDap, the pack count and colours, packaging, and manufacturer heat and age instructions. Then import the matched product, configure its INR selling price, variant availability and inventory, fulfilment location, Indian shipping zones and PIN-code coverage, returns and payment methods. Legacy products still available through the Online Store sales channel must be managed in Shopify Admin. Review the draft on mobile and desktop and check native cart and checkout with the configured product under separate authorization for any order. Step 2 itself places no orders.

## Using the main branch later

The existing `main` has a React/Vite project at its root and a theme under `shopify-theme/`. Shopify reads theme directories from the selected branch root. The prior `shopify-theme` branch and the Step 2 branch already have that root layout. Shopify can ignore directories outside the standard theme structure, so using `main` is technically feasible while retaining the Vite project in the repository. Before doing so, preserve local staged work and create a GitHub backup ref for the reviewed `main` tip. After draft approval, put the seven validated theme directories at the root of `main` through a reviewed pull request, decide which copy will be the source for future theme edits, then connect `main` to a new unpublished theme only. Shopify synchronizes Admin edits back to the connected branch. No default-branch change or force push is needed.

[Shopify GitHub integration documentation](https://shopify.dev/docs/storefronts/themes/tools/github)

## Theme validation

Run `shopify theme check --path . --fail-level warning` from the theme branch. Use the Shopify draft preview to compare the hero and purchase states, demonstration, pack contents, gifts, FAQ, footer and cart on mobile and desktop. The downloadable HTML preview uses rendered theme markup with purchasing disabled.
