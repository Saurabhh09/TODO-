/* TODO Shopify Theme — Deferred Storefront JS
   Uses native Shopify AJAX Cart endpoints (/cart.js, /cart/add.js, /cart/change.js, /cart/update.js).
   Zero external libraries. Uses Shopify cart routes. */

(function () {
  'use strict';

  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

  function formatINR(paise) {
    var rupees = Number(paise || 0) / 100;
    return rupees.toLocaleString('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2 });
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

      var buybox = form.closest('.hero-buybox');
      var priceEl = buybox && buybox.querySelector('[data-product-price]');
      var compareEl = buybox && buybox.querySelector('[data-compare-price]');
      var variantMedia = form.closest('.hero-product').querySelector('[data-gallery-stage] img');
      var stickyPriceEl = document.querySelector('[data-sticky-price]');

      radios.forEach(function (radio) {
        radio.addEventListener('change', function () {
          if (!radio.checked) return;
          hiddenInput.value = radio.value;
          var nextPrice = radio.getAttribute('data-variant-price');
          if (nextPrice && priceEl) priceEl.textContent = nextPrice;
          var comparePrice = radio.getAttribute('data-variant-compare');
          if (compareEl) {
            compareEl.textContent = comparePrice || '';
            compareEl.hidden = !comparePrice;
          }
          if (variantMedia && radio.dataset.variantImage) {
            variantMedia.removeAttribute('srcset');
            variantMedia.src = radio.dataset.variantImage;
            variantMedia.alt = radio.dataset.variantImageAlt || '';
          }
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
    var updatingLine = false;
    var feedbackEl = drawer.querySelector('[data-cart-drawer-feedback]');

    function showCartFeedback(message) {
      feedbackEl.textContent = message || '';
      feedbackEl.hidden = !message;
    }

    function updateCart(values) {
      return fetch((window.routes.cart_update_url || '/cart/update') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values)
      }).then(function (response) {
        if (!response.ok) throw new Error('Could not update your cart.');
        return response.json();
      });
    }

    function updateCartBadges(count) {
      document.querySelectorAll('[data-cart-count]').forEach(function (el) {
        el.textContent = String(count || 0);
      });
    }

    function changeCartLine(lineKey, quantity) {
      if (updatingLine) return;
      updatingLine = true;
      showCartFeedback('');
      if (bodyEl) bodyEl.setAttribute('aria-busy', 'true');
      var activeControl = document.activeElement;
      return fetch((window.routes.cart_change_url || '/cart/change') + '.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ id: lineKey, quantity: quantity })
      })
        .then(function (r) {
          return r.json().then(function (data) {
            if (!r.ok) throw new Error(data.description || 'Could not update this quantity.');
            return data;
          });
        })
        .then(function (cart) {
          renderCart(cart);
          if (!drawer.hidden && !activeControl.isConnected) {
            var matchingControl = Array.from(bodyEl.querySelectorAll('button')).find(function (button) {
              return button.dataset.lineKey === lineKey && button.dataset.action === activeControl.dataset.action;
            });
            (matchingControl || drawer.querySelector('.cart-drawer__close')).focus();
          }
        })
        .catch(function (error) {
          showCartFeedback(error.message || 'Could not update your cart. Please try again.');
        })
        .finally(function () {
          updatingLine = false;
          if (bodyEl) bodyEl.removeAttribute('aria-busy');
        });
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
        linePrice.textContent = formatINR(item.final_line_price);
        details.appendChild(linePrice);

        var controls = document.createElement('div');
        controls.className = 'cart-item__controls';

        var qtyWrap = document.createElement('div');
        qtyWrap.className = 'cart-item__qty';

        var decBtn = document.createElement('button');
        decBtn.type = 'button';
        decBtn.dataset.lineKey = item.key;
        decBtn.dataset.action = 'decrease';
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
        incBtn.dataset.lineKey = item.key;
        incBtn.dataset.action = 'increase';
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
        removeBtn.dataset.lineKey = item.key;
        removeBtn.dataset.action = 'remove';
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
        subtotalEl.textContent = formatINR(cart.total_price);
      }
      if (noteInput && !noteInput.dataset.edited && typeof cart.note === 'string') {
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
      btn.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showCartFeedback('');
        refreshCart().then(function () {
          openDrawer(btn);
        }).catch(function () {
          window.location.assign(btn.href);
        });
      });
    });

    closeBtns.forEach(function (btn) {
      btn.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (event) {
      if (drawer.hidden) return;
      if (event.key === 'Escape') {
        closeDrawer();
        return;
      }
      if (event.key !== 'Tab') return;
      var controls = Array.from(drawer.querySelectorAll('button, input, a[href]')).filter(function (control) {
        return !control.disabled && !control.closest('[hidden]');
      });
      if (!controls.length) return;
      var first = controls[0];
      var last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    });

    if (noteInput) {
      var noteForm = noteInput.form;
      var proceedToCheckout = false;
      noteInput.addEventListener('input', function () {
        noteInput.dataset.edited = 'true';
      });
      noteForm.addEventListener('submit', function (event) {
        if (proceedToCheckout || !noteInput.dataset.edited) return;
        event.preventDefault();
        var checkout = event.submitter || noteForm.querySelector('[name="checkout"]');
        if (checkout.disabled) return;
        checkout.disabled = true;
        showCartFeedback('');
        updateCart({ note: noteInput.value }).then(function () {
          proceedToCheckout = true;
          checkout.disabled = false;
          noteForm.requestSubmit(checkout);
          proceedToCheckout = false;
        }).catch(function () {
          checkout.disabled = false;
          showCartFeedback('Your gift note could not be saved. Please try checkout again.');
        });
      });
    }

    function refreshCart() {
      return fetch((window.routes.cart_url || '/cart') + '.js', {
        headers: { Accept: 'application/json' }
      })
        .then(function (response) {
          if (!response.ok) throw new Error('Could not load your cart.');
          return response.json();
        })
        .then(renderCart);
    }

    document.querySelectorAll('[data-product-form]').forEach(function (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var submitBtn = form.querySelector('[data-atc-button]');
        var feedback = form.querySelector('[data-form-feedback]');
        var idField = form.querySelector('[name="id"]');
        var qtyField = form.querySelector('[name="quantity"]');
        if (!idField || !idField.value || (submitBtn && submitBtn.disabled)) return;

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
              id: idField.value,
              quantity: Math.max(1, parseInt(qtyField ? qtyField.value : '1', 10) || 1)
            }
          ]
        };
        fetch((window.routes.cart_add_url || '/cart/add') + '.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (response) {
            return response.json().then(function (data) {
              if (!response.ok) throw new Error(data.description || data.message || 'Could not add to cart.');
            });
          })
          .then(function () {
            if (Object.keys(utms).length > 0) {
              updateCart({ attributes: utms }).catch(function () {});
            }
            return refreshCart().then(function () {
              showCartFeedback('');
              openDrawer(submitBtn);
            }).catch(function () {
              window.location.assign(window.routes.cart_url || '/cart');
            });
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

  }

  document.addEventListener('DOMContentLoaded', function () {
    captureUTMs();
    initGallery();
    initCardOpening();
    initSteppers();
    initVariants();
    initStickyBar();
    initCartDrawer();
  });
})();
