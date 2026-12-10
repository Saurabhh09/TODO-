function initializeProduct(product) {
  const strip = product.querySelector('[data-gallery-strip]');
  const thumbnails = [...product.querySelectorAll('[data-gallery-link]')];
  const slides = [...product.querySelectorAll('[data-media-id]')];
  let activeMedia = thumbnails.find((thumbnail) => thumbnail.hasAttribute('aria-current'))?.dataset.galleryLink;

  function markPhoto(mediaId) {
    activeMedia = mediaId;
    thumbnails.forEach((thumbnail) => {
      if (thumbnail.dataset.galleryLink === mediaId) {
        thumbnail.setAttribute('aria-current', 'true');
      } else {
        thumbnail.removeAttribute('aria-current');
      }
    });
  }

  function showPhoto(mediaId) {
    const slide = slides.find((item) => item.dataset.mediaId === mediaId);
    if (!slide) return;
    strip.scrollLeft = slide.offsetLeft;
    markPhoto(mediaId);
  }

  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  product.closest('.shopify-section')?.addEventListener('shopify:section:unload', () => {
    lifecycle.abort();
  }, { once: true });

  if (thumbnails.length) {
    thumbnails.forEach((thumbnail) => {
      thumbnail.addEventListener('click', (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showPhoto(thumbnail.dataset.galleryLink);
      }, { signal });
    });

    showPhoto(activeMedia);
    strip.addEventListener('scroll', () => {
      const current = slides[Math.round(strip.scrollLeft / strip.clientWidth)];
      if (current) markPhoto(current.dataset.mediaId);
    }, { passive: true, signal });
    strip.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      const index = slides.findIndex((slide) => slide.dataset.mediaId === activeMedia);
      const next = slides[index + (event.key === 'ArrowRight' ? 1 : -1)];
      if (next) showPhoto(next.dataset.mediaId);
    }, { signal });
  }

  const form = product.querySelector('[data-purchase-form]');
  if (!form) return;

  const purchase = form.querySelector('[data-main-buy]');
  const variant = form.querySelector('[data-variant]');
  const quantity = form.elements.quantity;
  const stepping = [...form.querySelectorAll('[data-quantity-step]')];
  const price = product.querySelector('[data-unit-price]');
  const sticky = product.querySelector('[data-sticky-buy]');
  const stickySubmit = sticky?.querySelector('[data-sticky-submit]');
  const stickyPrice = sticky?.querySelector('[data-sticky-price]');
  const stickyQuantity = sticky?.querySelector('[data-sticky-quantity]');
  const currency = new Intl.NumberFormat(document.documentElement.lang, {
    style: 'currency',
    currency: purchase.dataset.currency,
    currencyDisplay: 'code',
  });
  let available = !purchase.disabled;
  let submitting = false;

  function updatePurchase() {
    const option = variant?.selectedOptions[0] ?? purchase;
    const validQuantity = quantity.validity.valid;
    const count = validQuantity ? quantity.valueAsNumber : Number(quantity.min);
    const total = count === 1
      ? option.dataset.priceLabel
      : currency.format(Number(option.dataset.price) * count / 100);

    purchase.textContent = available
      ? submitting ? 'Adding to cart…' : validQuantity ? `Add to Cart · ${total}` : 'Add to Cart'
      : 'Sold out';
    purchase.disabled = !available;
    if (sticky) {
      stickyPrice.textContent = validQuantity ? total : option.dataset.priceLabel;
      stickyQuantity.textContent = validQuantity ? `${count} ${count === 1 ? 'pack' : 'packs'}` : 'Check quantity';
      stickySubmit.disabled = purchase.disabled || !validQuantity;
      stickySubmit.textContent = submitting ? 'Adding…' : 'Add to Cart';
    }
    for (const button of stepping) {
      const next = count + Number(button.dataset.quantityStep) * Number(quantity.step);
      button.disabled = !available || next < Number(quantity.min) || (quantity.max !== '' && next > Number(quantity.max));
    }
  }

  variant?.addEventListener('change', () => {
    const option = variant.selectedOptions[0];
    available = option.dataset.available === 'true';
    price.textContent = option.dataset.priceLabel;
    quantity.min = option.dataset.min;
    quantity.step = option.dataset.step;
    quantity.max = option.dataset.max;
    if (!quantity.validity.valid) quantity.value = quantity.min;
    showPhoto(option.dataset.media);
    updatePurchase();
  }, { signal });

  for (const button of stepping) {
    button.hidden = false;
    button.addEventListener('click', () => {
      if (!quantity.validity.valid) {
        quantity.value = quantity.min;
      } else if (button.dataset.quantityStep === '1') {
        quantity.stepUp();
      } else {
        quantity.stepDown();
      }
      updatePurchase();
    }, { signal });
  }

  quantity.addEventListener('input', updatePurchase, { signal });
  form.addEventListener('submit', (event) => {
    if (!available || submitting) {
      event.preventDefault();
      return;
    }
    submitting = true;
    updatePurchase();
  }, { signal });
  window.addEventListener('pageshow', () => {
    submitting = false;
    updatePurchase();
  }, { signal });

  if (sticky) {
    const mobile = window.matchMedia('(max-width: 749px)');
    const updateSticky = () => {
      sticky.hidden = !mobile.matches || !available || purchase.getBoundingClientRect().bottom > 0;
    };
    variant?.addEventListener('change', updateSticky, { signal });
    window.addEventListener('scroll', updateSticky, { passive: true, signal });
    window.addEventListener('resize', updateSticky, { passive: true, signal });
    mobile.addEventListener('change', updateSticky, { signal });
    updateSticky();
  }
  updatePurchase();
}

document.querySelectorAll('[data-puff-product]').forEach(initializeProduct);
document.addEventListener('shopify:section:load', (event) => {
  event.target.querySelectorAll('[data-puff-product]').forEach(initializeProduct);
});
