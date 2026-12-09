/* Paperfold India OS 2.0 — Deferred Storefront JS
   Uses native Shopify AJAX Cart endpoints (/cart.js, /cart/add.js, /cart/change.js, /cart/update.js).
   Zero external libraries. Preserves UTM params and never blocks Shopify checkout events. */

(function () {
  'use strict';

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  function formatINR(paise) {
    var rupees = Math.round(Number(paise || 0) / 100);
    return '₹' + rupees.toLocaleString('en-IN');
  }

  function captureUTMs() {
    try {
      var params = new URLSearchParams(window.location.search);
      var stored = JSON.parse(sessionStorage.getItem('store_utms') || '{}');
      var changed = false;
      UTM_KEYS.forEach(function (key) {
        var val = params.get(key);
        if (val) {
          stored[key] = val;
          changed = true;
        }
      });
      if (changed) {
        sessionStorage.setItem('store_utms', JSON.stringify(stored));
      }
      return stored;
    } catch (_err) {
      return {};
    }
  }

  function getIstDateString(date) {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(date || new Date());
    } catch (_err) {
      return new Date().toISOString().slice(0, 10);
    }
  }

  function applyCutoffMode() {
    var cfg = window.themeCutoff;
    if (!cfg) return;
    var params = new URLSearchParams(window.location.search);
    var previewSeason = params.get('season');
    var todayIst = getIstDateString(new Date());
    var isNewYear =
      Boolean(cfg.forceNewYear) ||
      previewSeason === 'new-year' ||
      (Boolean(cfg.cutoffDate) && todayIst > cfg.cutoffDate);

    var ann = document.querySelector('[data-cutoff-text]');
    var buybox = document.querySelector('[data-buybox-cutoff]');
    if (ann) {
      ann.textContent = isNewYear ? cfg.newYearAnnouncement : cfg.christmasAnnouncement;
    }
    if (buybox) {
      buybox.textContent = isNewYear ? cfg.newYearBuybox : cfg.christmasBuybox;
    }
  }

  function initGallery() {
    var stage = document.querySelector('[data-gallery-stage]');
    var thumbs = document.querySelectorAll('[data-gallery-thumb]');
    if (!stage || !thumbs.length) return;

    thumbs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var src = btn.getAttribute('data-src');
        var alt = btn.getAttribute('data-alt') || '';
        var img = stage.querySelector('img');
        if (img && src) {
          img.src = src;
          img.alt = alt;
        }
        thumbs.forEach(function (t) {
          t.setAttribute('aria-current', t === btn ? 'true' : 'false');
        });
      });
    });
  }

  function initCardOpening() {
    var stage = document.querySelector('[data-card-stage]');
    if (!stage) return;
    var toggle = stage.querySelector('[data-card-toggle]');
    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setOpen(open) {
      stage.setAttribute('data-open', open ? 'true' : 'false');
      if (toggle) {
        toggle.setAttribute('aria-pressed', open ? 'true' : 'false');
        toggle.textContent = open ? 'Fold the card' : 'Open the card';
      }
    }

    if (reducedMotion) {
      setOpen(true);
      return;
    }

    if (toggle) {
      toggle.addEventListener('click', function () {
        var isOpen = stage.getAttribute('data-open') === 'true';
        setOpen(!isOpen);
      });
    }

    if ('IntersectionObserver' in window) {
      var autoOpened = false;
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting && !autoOpened) {
              autoOpened = true;
              setOpen(true);
              observer.disconnect();
            }
          });
        },
        { threshold: 0.45 }
      );
      observer.observe(stage);
    }
  }

  function initSteppers() {
    document.querySelectorAll('[data-quantity-stepper]').forEach(function (stepper) {
      var input = stepper.querySelector('[data-qty-input]');
      var minus = stepper.querySelector('[data-qty-minus]');
      var plus = stepper.querySelector('[data-qty-plus]');
      if (!input) return;

      if (minus) {
        minus.addEventListener('click', function () {
          var current = parseInt(input.value, 10) || 1;
          input.value = String(Math.max(1, current - 1));
        });
      }
      if (plus) {
        plus.addEventListener('click', function () {
          var current = parseInt(input.value, 10) || 1;
          var max = parseInt(input.getAttribute('max') || '20', 10);
          input.value = String(Math.min(max, current + 1));
        });
      }
    });
  }

  function initVariants() {
    document.querySelectorAll('[data-product-form]').forEach(function (form) {
      var hiddenInput = form.querySelector('[data-variant-id-input]');
      var radios = form.querySelectorAll('input[name="variant_selector"]');
      if (!hiddenInput || !radios.length) return;

      var priceEl = form.closest('.hero-buybox') && form.closest('.hero-buybox').querySelector('[data-product-price]');
      var stickyPriceEl = document.querySelector('[data-sticky-price]');

      radios.forEach(function (radio) {
        radio.addEventListener('change', function () {
          if (!radio.checked) return;
          hiddenInput.value = radio.value;
          var nextPrice = radio.getAttribute('data-variant-price');
          if (nextPrice && priceEl) priceEl.textContent = nextPrice;
          if (nextPrice && stickyPriceEl) stickyPriceEl.textContent = nextPrice;
        });
      });
    });
  }

  function initStickyBar() {
    var sticky = document.querySelector('[data-sticky-atc]');
    var primaryForm = document.querySelector('[data-primary-atc-form]');
    if (!sticky || !primaryForm) return;

    var trigger = sticky.querySelector('[data-sticky-atc-trigger]');
    if (trigger) {
      trigger.addEventListener('click', function () {
        var submitBtn = primaryForm.querySelector('[data-atc-button]');
        if (submitBtn && !submitBtn.disabled) {
          submitBtn.click();
        }
      });
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            var show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
            sticky.setAttribute('data-visible', show ? 'true' : 'false');
            sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
            if (trigger) {
              trigger.setAttribute('tabindex', show ? '0' : '-1');
            }
          });
        },
        { threshold: 0 }
      );
      observer.observe(primaryForm);
    }
  }

  function initCartDrawer() {
    var drawer = document.querySelector('[data-cart-drawer]');
    if (!drawer) return;

    var bodyEl = drawer.querySelector('[data-cart-drawer-body]');
    var footerEl = drawer.querySelector('[data-cart-drawer-footer]');
    var subtotalEl = drawer.querySelector('[data-cart-subtotal]');
    var noteInput = drawer.querySelector('[data-cart-note]');
    var closeBtns = drawer.querySelectorAll('[data-cart-drawer-close]');
    var openBtns = document.querySelectorAll('[data-cart-drawer-open]');
    var lastTrigger = null;

    function updateCartBadges(count) {
      document.querySelectorAll('[data-cart-count]').forEach(function (el) {
        el.textContent = String(count || 0);
      });
    }

    function changeCartLine(lineKey, quantity) {
      return fetch((window.routes.cart_change_url || '/cart/change') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ id: lineKey, quantity: quantity })
      })
        .then(function (r) {
          if (!r.ok) throw new Error('Cart update failed');
          return r.json();
        })
        .then(renderCart);
    }

    function renderCart(cart) {
      updateCartBadges(cart.item_count);
      if (!bodyEl || !footerEl) return;

      while (bodyEl.firstChild) {
        bodyEl.removeChild(bodyEl.firstChild);
      }

      if (!cart.items || cart.items.length === 0) {
        var emptyP = document.createElement('p');
        emptyP.className = 'cart-drawer__empty';
        emptyP.textContent = 'Your cart is currently empty.';
        bodyEl.appendChild(emptyP);
        footerEl.hidden = true;
        return;
      }

      var list = document.createElement('ul');
      list.className = 'cart-items';

      cart.items.forEach(function (item) {
        var li = document.createElement('li');
        li.className = 'cart-item';

        var thumb = document.createElement('div');
        thumb.className = 'cart-item__thumb';
        if (item.image) {
          var img = document.createElement('img');
          img.src = item.image;
          img.alt = item.title || '';
          img.width = 64;
          img.height = 64;
          thumb.appendChild(img);
        } else {
          var placeholderLabel = document.createElement('span');
          placeholderLabel.textContent = 'Card pack';
          thumb.appendChild(placeholderLabel);
        }

        var details = document.createElement('div');
        var title = document.createElement('div');
        title.className = 'cart-item__title';
        title.textContent = item.product_title || item.title;
        details.appendChild(title);

        if (item.variant_title && item.variant_title !== 'Default Title') {
          var variant = document.createElement('div');
          variant.className = 'cart-item__variant';
          variant.textContent = item.variant_title;
          details.appendChild(variant);
        }

        var linePrice = document.createElement('div');
        linePrice.className = 'tabular-nums';
        linePrice.textContent = item.final_line_price > 0 ? formatINR(item.final_line_price) : 'TODO: ₹ Price';
        details.appendChild(linePrice);

        var controls = document.createElement('div');
        controls.className = 'cart-item__controls';

        var qtyWrap = document.createElement('div');
        qtyWrap.className = 'cart-item__qty';

        var decBtn = document.createElement('button');
        decBtn.type = 'button';
        decBtn.textContent = '−';
        decBtn.setAttribute('aria-label', 'Decrease quantity for ' + (item.title || 'item'));
        decBtn.addEventListener('click', function () {
          changeCartLine(item.key, Math.max(0, item.quantity - 1));
        });

        var qtyVal = document.createElement('span');
        qtyVal.className = 'tabular-nums';
        qtyVal.textContent = String(item.quantity);

        var incBtn = document.createElement('button');
        incBtn.type = 'button';
        incBtn.textContent = '+';
        incBtn.setAttribute('aria-label', 'Increase quantity for ' + (item.title || 'item'));
        incBtn.addEventListener('click', function () {
          changeCartLine(item.key, item.quantity + 1);
        });

        qtyWrap.appendChild(decBtn);
        qtyWrap.appendChild(qtyVal);
        qtyWrap.appendChild(incBtn);

        var removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'cart-item__remove';
        removeBtn.textContent = 'Remove';
        removeBtn.addEventListener('click', function () {
          changeCartLine(item.key, 0);
        });

        controls.appendChild(qtyWrap);
        controls.appendChild(removeBtn);
        details.appendChild(controls);

        li.appendChild(thumb);
        li.appendChild(details);
        list.appendChild(li);
      });

      bodyEl.appendChild(list);
      if (subtotalEl) {
        subtotalEl.textContent = cart.total_price > 0 ? formatINR(cart.total_price) : 'TODO: ₹ Subtotal';
      }
      if (noteInput && typeof cart.note === 'string') {
        noteInput.value = cart.note;
      }
      footerEl.hidden = false;
    }

    function openDrawer(triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      drawer.hidden = false;
      openBtns.forEach(function (b) {
        b.setAttribute('aria-expanded', 'true');
      });
      var closeTarget = drawer.querySelector('.cart-drawer__close');
      if (closeTarget) closeTarget.focus();
    }

    function closeDrawer() {
      drawer.hidden = true;
      openBtns.forEach(function (b) {
        b.setAttribute('aria-expanded', 'false');
      });
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    openBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        refreshCart().then(function () {
          openDrawer(btn);
        });
      });
    });

    closeBtns.forEach(function (btn) {
      btn.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) {
        closeDrawer();
      }
    });

    if (noteInput) {
      var noteTimer;
      noteInput.addEventListener('input', function () {
        clearTimeout(noteTimer);
        noteTimer = setTimeout(function () {
          fetch((window.routes.cart_update_url || '/cart/update') + '.js', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ note: noteInput.value })
          });
        }, 350);
      });
    }

    function refreshCart() {
      return fetch((window.routes.cart_url || '/cart') + '.js', {
        headers: { Accept: 'application/json' }
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (cart) {
          renderCart(cart);
          return cart;
        })
        .catch(function () {
          return null;
        });
    }

    document.querySelectorAll('[data-product-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var submitBtn = form.querySelector('[data-atc-button]');
        var feedback = form.querySelector('[data-form-feedback]');
        var idField = form.querySelector('[name="id"]');
        var qtyField = form.querySelector('[name="quantity"]');
        if (!idField) return;

        if (feedback) feedback.textContent = '';
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.dataset.originalLabel = submitBtn.textContent;
          submitBtn.textContent = 'Adding...';
        }

        var utms = captureUTMs();
        var payload = {
          items: [
            {
              id: Number(idField.value) || idField.value,
              quantity: Math.max(1, parseInt(qtyField ? qtyField.value : '1', 10) || 1)
            }
          ]
        };
        if (Object.keys(utms).length > 0) {
          payload.attributes = utms;
        }

        fetch((window.routes.cart_add_url || '/cart/add') + '.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            if (!res.ok) throw new Error('Could not add to cart');
            return res.json();
          })
          .then(function () {
            return refreshCart();
          })
          .then(function () {
            openDrawer(submitBtn);
          })
          .catch(function (err) {
            if (feedback) {
              feedback.textContent = err.message || 'Could not add item. Please try again.';
            }
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = submitBtn.dataset.originalLabel || 'Add to cart';
            }
          });
      });
    });

    refreshCart();
  }

  function initTrackOrderForm() {
    var form = document.querySelector('[data-track-order-form]');
    var resultBox = document.querySelector('[data-track-order-result]');
    if (!form || !resultBox) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var orderInput = form.querySelector('#track-order-number');
      var contactInput = form.querySelector('#track-order-contact');
      var orderVal = (orderInput ? orderInput.value : '').trim();
      var contactVal = (contactInput ? contactInput.value : '').trim();

      while (resultBox.firstChild) {
        resultBox.removeChild(resultBox.firstChild);
      }

      if (!orderVal || !contactVal) {
        var errP = document.createElement('p');
        errP.textContent = 'Please enter both your order number and checkout email or phone number.';
        resultBox.appendChild(errP);
        resultBox.hidden = false;
        return;
      }

      var portal = resultBox.getAttribute('data-tracking-portal') || '';
      var email = resultBox.getAttribute('data-support-email') || '';
      var wa = resultBox.getAttribute('data-support-whatsapp') || '';

      var heading = document.createElement('p');
      heading.style.fontWeight = '700';
      heading.style.marginBottom = '6px';
      heading.textContent = 'Tracking check for order ' + orderVal;
      resultBox.appendChild(heading);

      var info = document.createElement('p');
      info.style.marginBottom = '8px';
      info.textContent = 'Once your parcel is dispatched, your courier AWB tracking link is emailed and texted to ' + contactVal + '.';
      resultBox.appendChild(info);

      if (portal && portal.indexOf('http') === 0) {
        var linkP = document.createElement('p');
        var link = document.createElement('a');
        link.href = portal;
        link.rel = 'noopener noreferrer';
        link.className = 'btn-secondary';
        link.textContent = 'Open courier tracking portal';
        linkP.appendChild(link);
        resultBox.appendChild(linkP);
      } else {
        var note = document.createElement('p');
        note.style.fontSize = '0.875rem';
        note.style.color = 'var(--color-ink-muted)';
        note.textContent = 'Courier portal: ' + portal + ' · Need help? Reach ' + email + (wa ? ' or WhatsApp ' + wa : '');
        resultBox.appendChild(note);
      }

      resultBox.hidden = false;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    captureUTMs();
    applyCutoffMode();
    initGallery();
    initCardOpening();
    initSteppers();
    initVariants();
    initStickyBar();
    initCartDrawer();
    initTrackOrderForm();
  });
})();
