function initializeProduct(product) {
  const gallery = product.querySelector('[data-gallery]');
  const strip = gallery?.querySelector('[data-gallery-strip]');
  const thumbnails = [...(gallery?.querySelectorAll('[data-gallery-link]') ?? [])];
  const slides = [...(strip?.querySelectorAll('[data-media-id]') ?? [])];

  function markThumbnail(mediaId) {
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
    if (!slide || !strip) return;
    strip.scrollTo({ left: slide.offsetLeft });
    markThumbnail(mediaId);
  }

  thumbnails.forEach((thumbnail) => {
    thumbnail.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showPhoto(thumbnail.dataset.galleryLink);
    });
  });

  if (slides.length > 1) {
    const initial = gallery.querySelector('[data-initial-media]');
    showPhoto(initial?.dataset.initialMedia);
    strip.addEventListener('scroll', () => {
      const slide = slides[Math.round(strip.scrollLeft / strip.clientWidth)];
      if (slide) markThumbnail(slide.dataset.mediaId);
    }, { passive: true });
  }

  const variant = product.querySelector('[data-variant]');
  const price = product.querySelector('[data-price]');
  const stickyPrice = product.querySelector('[data-sticky-price]');
  variant?.addEventListener('change', () => {
    const selected = variant.selectedOptions[0];
    if (!selected || selected.disabled) return;
    price.textContent = selected.dataset.price;
    if (stickyPrice) stickyPrice.textContent = selected.dataset.price;
    showPhoto(selected.dataset.media);
  });

  const purchase = product.querySelector('[data-main-buy]');
  const sticky = product.querySelector('[data-sticky-buy]');
  if (!purchase || !sticky) return;
  const mobile = window.matchMedia('(max-width: 749px)');
  const lifecycle = new AbortController();
  const updateSticky = () => {
    sticky.toggleAttribute('data-visible', mobile.matches && purchase.getBoundingClientRect().bottom <= 0);
  };
  window.addEventListener('scroll', updateSticky, { passive: true, signal: lifecycle.signal });
  mobile.addEventListener('change', updateSticky, { signal: lifecycle.signal });
  updateSticky();
  product.closest('.shopify-section')?.addEventListener('shopify:section:unload', () => {
    lifecycle.abort();
  }, { once: true });
}

document.querySelectorAll('[data-puff-product]').forEach(initializeProduct);
document.addEventListener('shopify:section:load', (event) => {
  event.target.querySelectorAll('[data-puff-product]').forEach(initializeProduct);
});
