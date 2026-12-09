# Paperfold India — Shopify Online Store 2.0 Theme

A mobile-first, conversion-focused Shopify Online Store 2.0 theme built for an India-only 3D pop-up Christmas & New Year card gifting store.

> **Important access note:** I do not have access to your Shopify Admin, store credentials, or live product database. Therefore, all unverified store facts (store name, prices, shipping fee, dispatch/delivery days, card designs, dimensions, weights, return terms, and legal business details) are wired as Theme Settings or product metafields showing `TODO` until you fill them in.

---

## 1. Deliverables

- **Theme folder:** `shopify-theme/`
- **Uploadable zip archive:** `shopify-theme.zip` (also served at `/download-theme.zip` in the local preview)

---

## 2. How to upload the theme to Shopify

1. Log in to **Shopify Admin** -> **Online Store** -> **Themes**.
2. Scroll to **Theme library** -> click **Add theme** -> **Upload zip file**.
3. Upload `shopify-theme.zip`.
4. Click **Customize** on the uploaded theme to open the Theme Editor before publishing.

---

## 3. Theme settings & product data you must fill in

Every `TODO` placeholder is visible in the Theme Editor under **Theme settings**:

### A. Store & Merchant Identity (required for Razorpay verification)
- **Store name:** Replace `TODO: Store name`
- **Legal business name:** Replace `TODO: Legal business name`
- **Registered business address:** Replace `TODO: Registered street address, City, State, PIN Code, India`
- **Support email, phone, and WhatsApp link:** Replace all `TODO` values
- **Courier / Shiprocket tracking URL:** Optional link shown on the Track my order page

### B. Christmas Cutoff & New Year Switch
- **Christmas order-by date (`YYYY-MM-DD`):** Default `2026-12-19` — change to your real dispatch cutoff. Once the current date in IST (`Asia/Kolkata`) passes this date, the announcement bar and hero buy box automatically switch to New Year 2027 copy.
- **Order-by date display text:** Replace `TODO: Order-by date`
- **Manual switch (`Switch store copy to New Year mode now`):** Tick this anytime to switch immediately.
- **Announcement bar & Buy box cutoff strings:** Replace `TODO date` / `TODO business days` with your real dates.

### C. Hero Product & Side Add-ons
1. Create your **Hero Product** (3D pop-up Christmas cards, Pack of 4) and up to **3 Side Add-on Products** in **Shopify Admin > Products**.
2. Set real **INR (`₹`) prices**, variants (if any), and upload your **real photos** and **opening video or GIF** (no supplier logos or unverified claims).
3. In **Theme settings > Hero Product & Add-ons**, select:
   - **Hero product**
   - **Side add-on product 1, 2, 3**
   - Fill `Pack size`, `Designs included`, `Card size (folded & open)`, `Paper & envelope details`, and `Pack weight`.
4. *(Optional)* To manage pack specs per-product instead of Theme Settings, create Product Metafields under `custom`:
   - `custom.designs` (Single line text)
   - `custom.dimensions` (Single line text)
   - `custom.material` (Single line text)
   - `custom.weight` (Single line text)
5. In **Sections > How the card opens**, upload your real **opening video (MP4)** or **opening GIF** to replace the interactive paper-fold placeholder.

### D. Shipping, Delivery, Payments & Returns
- **Shipping charge across India:** Replace `TODO: Shipping charge`
- **Dispatch time:** Replace `TODO: Dispatches in X business days`
- **Delivery estimate:** Replace `TODO: Delivered in X–Y days across India`
- **Return & transit-damage policy:** Replace `TODO` with your actual damage replacement window (e.g., unboxing photo within 48 hours of delivery).

---

## 4. Shopify Store & Razorpay Setup Checklist

1. **Currency:** Go to **Settings > Store details > Store currency** and set **Indian Rupee (INR ₹)**.
2. **Payments (Razorpay, UPI first, Prepaid only):**
   - Go to **Settings > Payments** -> connect **Razorpay** (enable UPI, Cards, Netbanking).
   - Do **not** activate Cash on Delivery (COD) in **Manual payment methods**.
3. **Shipping Zones:** Go to **Settings > Shipping and delivery** -> keep only **India** active and configure your prepaid shipping rate to match the shipping charge you enter in Theme Settings.
4. **Pages to create in Shopify Admin > Online Store > Pages:**
   - **Track my order** (URL handle: `track-order`, Template: `page.track-order`)
   - **Contact** (URL handle: `contact`, Template: `page.contact`)
   - **About** (URL handle: `about`, Template: `page`)
5. **Policies for Razorpay approval (Settings > Policies):**
   Create or paste the policy drafts below under **Settings > Policies** (Footer links automatically point to `/policies/shipping-policy`, `/policies/refund-policy`, `/policies/terms-of-service`, `/policies/privacy-policy`):

   - **Shipping Policy Draft:**
     `[TODO: Legal business name] ships prepaid orders within India only from [TODO: City, State, PIN]. Orders placed before [TODO: Cutoff time/date] dispatch within [TODO: X business days]. Standard delivery across India takes [TODO: X–Y business days] depending on serviceable PIN codes. Shipping charges: [TODO: ₹XX / Free above ₹XXX].`
   - **Refund & Returns Policy Draft:**
     `Due to the seasonal and paper-craft nature of greeting cards, opened packs are not eligible for change-of-mind returns unless specified. If your parcel arrives bent, wet, or damaged in transit, email [TODO: support@yourdomain.in] or message [TODO: WhatsApp number] within [TODO: 48 hours] of delivery with your order number and clear photos of the outer parcel and damaged card for a replacement or refund.`
   - **Terms of Service & Privacy Policy Drafts:**
     Include `[TODO: Legal business name]`, `[TODO: Registered business address, India]`, `[TODO: support@yourdomain.in]`, and `[TODO: +91 XXXXXXXXXX]` so Razorpay compliance reviewers can verify merchant identity, grievance officer contact, and Indian jurisdiction.
6. **Meta (Facebook & Instagram) Channel & UTMs:**
   - Install the official **Facebook & Instagram** app from the Shopify App Store and connect your Meta Pixel + Conversions API there. Do **not** paste hardcoded pixel scripts into `theme.liquid`.
   - `assets/theme.js` automatically captures `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, and `utm_term` from Reels/Instagram links and attaches them as cart attributes without blocking Add to Cart or Checkout events.
