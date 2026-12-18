/* ==========================================================================
   main.js – Logic giao diện chung
   - Menu mobile (hamburger)                     initNavToggle
   - Dropdown "Giải pháp sản xuất"               initNavDropdowns
   - Language Select + nút ngôn ngữ ở footer     initLangSelect
   - Header khi cuộn                             initHeaderScroll
   - FAQ accordion                               initAccordions
   - Floating CTA: nút lên đầu trang            initBackToTop
   - Validate form liên hệ                       initContactForm
   Phần phụ thuộc header/footer chạy trong window.onIncludesReady().
   ========================================================================== */
(function () {
  'use strict';

  // Phải khớp breakpoint "header-mobile" trong css/responsive.css
  var NAV_MOBILE_QUERY = '(max-width: 1365px)';
  // Desktop có chuột: mở dropdown khi rê chuột
  var HOVER_QUERY = '(hover: hover) and (pointer: fine) and (min-width: 1366px)';

  var navMobileMq = window.matchMedia(NAV_MOBILE_QUERY);
  var hoverMq = window.matchMedia(HOVER_QUERY);

  /** Gọi fn khi click/tap ra ngoài element. */
  function onClickOutside(el, fn) {
    document.addEventListener('click', function (e) {
      if (!el.contains(e.target)) fn();
    });
  }

  /** Lắng nghe thay đổi media query (hỗ trợ Safari cũ). */
  function onMediaChange(mq, fn) {
    if (mq.addEventListener) {
      mq.addEventListener('change', fn);
    } else if (mq.addListener) {
      mq.addListener(fn);
    }
  }

  /* ======================================================================
     Dropdown trong menu ("Giải pháp sản xuất")
     - Desktop: rê chuột hoặc bấm nút mũi tên để mở; Esc / click ngoài để đóng.
     - Mobile: nút mũi tên mở/đóng danh sách con trong panel menu.
     ====================================================================== */
  var navDropdowns = [];

  function initNavDropdowns() {
    var items = document.querySelectorAll('[data-nav-dropdown]');

    Array.prototype.forEach.call(items, function (item) {
      var toggle = item.querySelector('.site-nav__sub-toggle');
      if (!toggle) return;

      var closeTimer = null;
      var openedByHover = false;
      var label = toggle.getAttribute('aria-label') || '';

      function setOpen(open) {
        window.clearTimeout(closeTimer);
        if (!open) openedByHover = false;
        item.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? label.replace('Mở', 'Đóng').replace('開く', '閉じる') : label);
      }

      var api = { close: function () { setOpen(false); } };
      navDropdowns.push(api);

      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        // Đã mở do rê chuột => click không đóng lại (tránh mở rồi đóng ngay)
        if (openedByHover) {
          openedByHover = false;
          return;
        }
        setOpen(!item.classList.contains('is-open'));
      });

      item.addEventListener('mouseenter', function () {
        if (!hoverMq.matches || item.classList.contains('is-open')) return;
        setOpen(true);
        openedByHover = true;
      });

      item.addEventListener('mouseleave', function () {
        if (!hoverMq.matches) return;
        closeTimer = window.setTimeout(function () { setOpen(false); }, 150);
      });

      // Desktop: đóng khi focus bàn phím rời khỏi mục này
      item.addEventListener('focusout', function (e) {
        if (navMobileMq.matches) return;
        if (!item.contains(e.relatedTarget)) setOpen(false);
      });

      item.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && item.classList.contains('is-open')) {
          e.stopPropagation();
          setOpen(false);
          toggle.focus();
        }
      });

      onClickOutside(item, function () {
        if (!navMobileMq.matches) setOpen(false);
      });

      // Đánh dấu trang con đang mở
      var here = window.location.href.split('#')[0].split('?')[0];
      Array.prototype.forEach.call(item.querySelectorAll('.site-nav__sub-link'), function (link) {
        if (link.href === here) {
          link.classList.add('is-active');
          link.setAttribute('aria-current', 'page');
        }
      });
    });
  }

  function closeNavDropdowns() {
    navDropdowns.forEach(function (d) { d.close(); });
  }

  /* ======================================================================
     Menu mobile (hamburger)
     ====================================================================== */
  function initNavToggle() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    function isOpen() {
      return nav.classList.contains('is-open');
    }

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      var ja = document.documentElement.getAttribute('lang') === 'ja';
      toggle.setAttribute('aria-label', open ? (ja ? 'メニューを閉じる' : 'Đóng menu') : (ja ? 'メニューを開く' : 'Mở menu'));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
      if (!open) {
        closeNavDropdowns();
        closeLangSelects();
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    // Đóng khi bấm vào link
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a[href]') && isOpen()) setOpen(false);
    });

    // Đóng khi nhấn Esc
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Chuyển lên layout desktop thì reset
    onMediaChange(navMobileMq, function (e) {
      if (!e.matches && isOpen()) setOpen(false);
      closeNavDropdowns();
    });
  }

  /* ======================================================================
     Language Select (Own) + nút chọn ngôn ngữ ở footer
     Logic chuyển ngôn ngữ nằm trong js/i18n.js (window.SiteI18n).
     ====================================================================== */
  var langSelects = [];

  function closeLangSelects() {
    langSelects.forEach(function (s) { s.close(); });
  }

  function renderLanguage(code) {
    var i18n = window.SiteI18n;
    var lang = i18n && i18n.languages[code];
    if (!lang) return;

    // Tên trên nút: chỉ bật tên đang chọn (các tên khác vẫn giữ chỗ để nút không đổi độ rộng)
    document.querySelectorAll('[data-lang-label]').forEach(function (el) {
      el.classList.toggle('is-current', el.getAttribute('data-lang-label') === code);
    });

    // Quốc kỳ trên nút
    document.querySelectorAll('[data-lang-flag]').forEach(function (el) {
      el.classList.toggle('is-current', el.getAttribute('data-lang-flag') === code);
    });

    document.querySelectorAll('[data-lang], [data-lang-set]').forEach(function (btn) {
      var btnCode = btn.getAttribute('data-lang') || btn.getAttribute('data-lang-set');
      if (btnCode === code) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
  }

  function initLangSelect() {
    var i18n = window.SiteI18n;
    if (!i18n) {
      console.warn('[main] js/i18n.js chưa được load trước main.js');
      return;
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-lang-select]'), function (root) {
      var trigger = root.querySelector('.lang-select__trigger');
      var options = Array.prototype.slice.call(root.querySelectorAll('[data-lang]'));
      if (!trigger) return;

      function isOpen() {
        return root.classList.contains('is-open');
      }

      function setOpen(open, focusTarget) {
        root.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', String(open));
        if (open && focusTarget) focusTarget.focus();
      }

      langSelects.push({ close: function () { setOpen(false); } });

      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!isOpen());
      });

      // Bàn phím: ↓/↑ để mở và di chuyển giữa các lựa chọn, Esc để đóng
      root.addEventListener('keydown', function (e) {
        var index = options.indexOf(document.activeElement);

        if (e.key === 'Escape' && isOpen()) {
          e.stopPropagation();
          setOpen(false);
          trigger.focus();
        } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault();
          var step = e.key === 'ArrowDown' ? 1 : -1;
          if (!isOpen()) {
            var selected = root.querySelector('[data-lang][aria-current="true"]') || options[0];
            setOpen(true, selected);
            return;
          }
          var next = index === -1 ? 0 : (index + step + options.length) % options.length;
          options[next].focus();
        }
      });

      options.forEach(function (option) {
        option.addEventListener('click', function () {
          i18n.setLanguage(option.getAttribute('data-lang'));
          setOpen(false);
          trigger.focus();
        });
      });

      // Đóng khi focus rời khỏi component
      root.addEventListener('focusout', function (e) {
        if (!root.contains(e.relatedTarget)) setOpen(false);
      });

      onClickOutside(root, function () { setOpen(false); });
    });

    // Nút chữ ở footer: "Tiếng Việt / English / 日本語"
    document.querySelectorAll('[data-lang-set]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        i18n.setLanguage(btn.getAttribute('data-lang-set'));
      });
    });

    document.addEventListener('i18n:change', function (e) {
      renderLanguage(e.detail.code);
    });

    renderLanguage(i18n.getCurrent());
  }

  /* ======================================================================
     Header khi cuộn
     ====================================================================== */
  function initHeaderScroll() {
    var header = document.getElementById('site-header');
    if (!header) return;

    var ticking = false;
    function update() {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }

  /* ======================================================================
     Accordion (FAQ)
     Cấu trúc: [data-accordion] > [data-accordion-item] (.is-open = đang mở)
       > button[aria-controls] + panel. Mỗi câu mở/đóng độc lập.
     ====================================================================== */
  function initAccordions() {
    document.querySelectorAll('[data-accordion-item]').forEach(function (item) {
      var trigger = item.querySelector('[aria-controls]');
      if (!trigger) return;

      function setOpen(open) {
        item.classList.toggle('is-open', open);
        trigger.setAttribute('aria-expanded', String(open));
      }

      // Đồng bộ trạng thái ban đầu từ class trong HTML
      setOpen(item.classList.contains('is-open'));

      trigger.addEventListener('click', function () {
        setOpen(!item.classList.contains('is-open'));
      });
    });
  }

  /* ======================================================================
     Năm hiện tại (phần tử [data-year], nếu có)
     ====================================================================== */
  function initYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = year;
    });
  }

  /* ======================================================================
     Floating CTA – nút lên đầu trang ([data-back-to-top], trong components/footer.html)
     Cuộn mượt (tắt khi prefers-reduced-motion), rồi đưa focus về đầu trang
     (link đầu tiên của header) để người dùng bàn phím không bị "lạc" ở cuối trang.
     ====================================================================== */
  function initBackToTop() {
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    document.querySelectorAll('[data-back-to-top]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });

        var first = document.querySelector('.site-header a[href]');
        if (first) {
          try {
            first.focus({ preventScroll: true });
          } catch (e) {
            first.focus();
          }
        }
      });
    });
  }

  /* ======================================================================
     Form liên hệ ([data-contact-form]) – dùng cho trang Liên hệ
     ====================================================================== */
  function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;

    var status = form.querySelector('.form__status');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validateField(field) {
      var group = field.closest('.form__group');
      var errorEl = group ? group.querySelector('.form__error') : null;
      var value = field.value.trim();
      var message = '';

      if (field.required && !value) {
        message = 'Vui lòng nhập trường này.';
      } else if (field.type === 'email' && value && !EMAIL_RE.test(value)) {
        message = 'Email không hợp lệ.';
      }

      if (group) group.classList.toggle('is-invalid', Boolean(message));
      if (errorEl) errorEl.textContent = message;
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
      return !message;
    }

    var fields = form.querySelectorAll('.form__control');

    fields.forEach(function (field) {
      field.addEventListener('blur', function () {
        validateField(field);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstInvalid = null;
      fields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // TODO: Kết nối backend / dịch vụ form (Formspree, EmailJS, API riêng...)
      if (status) {
        status.className = 'form__status form__status--success';
        status.textContent = 'Cảm ơn bạn! Chúng tôi sẽ liên hệ lại sớm nhất. (Demo – chưa gửi dữ liệu thật)';
      }
      form.reset();
    });
  }

  /* ======================================================================
     Khởi tạo
     ====================================================================== */
  // Phần nằm sẵn trong trang
  initAccordions();
  initContactForm();

  // Phần phụ thuộc header/footer/CTA (được chèn bởi includes.js)
  if (typeof window.onIncludesReady === 'function') {
    window.onIncludesReady(function () {
      initNavDropdowns();
      initNavToggle();
      initLangSelect();
      initHeaderScroll();
      initYear();
      initBackToTop();
    });
  } else {
    console.warn('[main] includes.js chưa được load trước main.js');
  }
})();
