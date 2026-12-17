/* ==========================================================================
   includes.js – Nạp các component HTML dùng chung (header, footer, ...)
   --------------------------------------------------------------------------
   Cách dùng trong trang:
     <div data-include="header"></div>   -> nạp components/header.html
     <div data-include="footer"></div>   -> nạp components/footer.html

   - Trong component, dùng {{root}} cho mọi đường dẫn (link, ảnh). Script sẽ thay
     bằng URL gốc của website => link đúng ở mọi cấp thư mục (/, /about/, /solutions/xxx/).
   - Khi nạp xong, phát sự kiện "includes:loaded" trên document.
     Các script khác dùng: window.onIncludesReady(callback)
   - Cần chạy qua local server (fetch không hoạt động với file://).
   ========================================================================== */
(function () {
  'use strict';

  // Thư mục gốc = thư mục cha của /js/ (nơi chứa file này)
  var scriptEl = document.currentScript;
  var ROOT = new URL('../', scriptEl.src).href;
  var COMPONENT_DIR = ROOT + 'components/';
  // Trang tiếng Nhật (<html lang="ja">, thư mục ja/) dùng component đã dịch trong components/ja/
  var COMPONENT_LANG_DIRS = { ja: 'ja/' };
  var LANG_DIR = COMPONENT_LANG_DIRS[(document.documentElement.getAttribute('lang') || '').slice(0, 2)] || '';

  var isReady = false;
  var readyCallbacks = [];

  /** Đăng ký callback chạy sau khi tất cả component đã được chèn vào DOM. */
  window.onIncludesReady = function (callback) {
    if (isReady) {
      callback();
    } else {
      readyCallbacks.push(callback);
    }
  };

  /** URL gốc của website – dùng được ở các script khác nếu cần. */
  window.SITE_ROOT = ROOT;

  function loadInclude(el) {
    var name = el.getAttribute('data-include');
    var url = COMPONENT_DIR + LANG_DIR + name + '.html';

    // cache: 'no-cache' => luôn hỏi lại server (304 nếu không đổi), tránh hiện component cũ
    // khi server không gửi Cache-Control (vd python http.server) – sửa component là thấy ngay.
    return fetch(url, { cache: 'no-cache' })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('HTTP ' + res.status + ' khi tải ' + url);
        }
        return res.text();
      })
      .then(function (html) {
        el.outerHTML = html.split('{{root}}').join(ROOT);
      });
  }

  /** Đánh dấu menu active dựa trên <body data-page="..."> */
  function setActiveNav() {
    var page = document.body.getAttribute('data-page');
    if (!page) return;

    var links = document.querySelectorAll('[data-nav="' + page + '"]');
    links.forEach(function (link) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    });
  }

  function showFileProtocolNotice() {
    var notice = document.createElement('div');
    notice.className = 'include-error';
    notice.setAttribute('role', 'alert');
    notice.textContent =
      'Header/Footer không tải được vì trang đang mở trực tiếp bằng file://. ' +
      'Hãy chạy local server (xem README.md), ví dụ: python3 -m http.server 5500';
    document.body.insertBefore(notice, document.body.firstChild);
  }

  function markReady() {
    isReady = true;
    setActiveNav();
    readyCallbacks.forEach(function (cb) {
      try {
        cb();
      } catch (err) {
        console.error('[includes] Lỗi trong callback:', err);
      }
    });
    readyCallbacks = [];
    document.dispatchEvent(new CustomEvent('includes:loaded'));
  }

  function init() {
    var targets = Array.prototype.slice.call(document.querySelectorAll('[data-include]'));

    if (window.location.protocol === 'file:') {
      console.warn('[includes] Đang mở bằng file:// – fetch component sẽ thất bại. Hãy dùng local server.');
      showFileProtocolNotice();
      markReady();
      return;
    }

    var jobs = targets.map(function (el) {
      return loadInclude(el).catch(function (err) {
        console.error('[includes]', err);
      });
    });

    Promise.all(jobs).then(markReady);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
