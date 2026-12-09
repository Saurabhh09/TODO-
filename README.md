# TODO Shopify theme

TODO is a Shopify Online Store 2.0 theme for a pop-up card storefront. The Liquid theme lives in this directory. The Express development server renders it with sample data for local preview.

## Local preview

From the project root, run npm run dev and open http://localhost:3000. Set PORT in the shell if 3000 is in use. The preview marks sample products and prices and uses a local cart. Its checkout redirects to a preview page. The Vite build checks the separate React entry point.

## Draft theme setup

1. In Shopify Admin, open **Online Store → Themes** and upload the project’s **shopify-theme.zip** to the theme library. Open **Customize** on the draft theme.
2. Under **Store & Merchant Identity**, set the legal business name, registered address and actual support channels. The storefront brand defaults to **TODO**. Set an HTTPS WhatsApp link or courier tracking portal link where available.
3. Add the verified hero product and its real variants, prices, inventory location, shipping weights, and images in Shopify. Select it in **Hero Product & Add-ons**. Configure only add-ons confirmed for launch. The homepage and purchase controls use the selected Shopify product. Add card specifications through theme settings or the single-line text metafields custom.designs, custom.dimensions, custom.material and custom.weight. Set the included envelope count on the **What is in the pack** section. Add a real opening video or GIF in **How it opens**. Prefer a clip that explains the card opening visually, with text captions if narration adds information.
4. Create the **Contact** page with handle **contact** and template **page.contact**, plus **Track your order** with handle **track-order** and template **page.track-order**. Templates in an unpublished theme may require assignment during the release when available on the published theme. Verify both URLs and the Shopify contact form in the theme before sending customers to them. The optional header menu can link to these pages.
5. In Shopify settings, configure India shipping coverage, INR, the verified prepaid gateway, tax settings, and policies. Enter matching shipping and returns copy in the theme only after checking actual Shopify rates and supplier terms. Configure shipping notifications and add the carrier and tracking number when orders are fulfilled. Verify order status links from an actual test order.
6. Set the confirmed Christmas cutoff under **Christmas Cutoff & New Year Switch** using YYYY-MM-DD. The date includes the full India Standard Time day. Enter the corresponding Christmas announcement and purchase-page copy. Leave the date blank for standard delivery messaging. Add New Year copy only when the actual product and shipping window support it. The manual switch uses New Year copy where provided and standard copy elsewhere.
7. Enable gift notes only once the supplier confirms how notes reach packing staff. Place an order from the cart drawer and verify the note on the Shopify order.
8. Run Shopify Theme Check, and test in the unpublished theme on mobile and desktop. Check variants, cart updates and discounts, address eligibility, payment success and failure, contact form, fulfillment, tracking and refunds. Publish once the checkout and fulfillment run passes. Keep the previous theme available for rollback.

## Packaging

Run Shopify CLI theme check and theme package from this directory when the CLI is available. The supplied ZIP contains the Shopify assets, configuration, layout, locales, sections, snippets, and templates at its root. Application credentials, preview server files and sample order data belong outside the Shopify package.

Use the [Christmas Store Audit and Launch Plan](../../TODO-Christmas-Store-Plan.md) for the supplier, launch and monitoring checklist.
