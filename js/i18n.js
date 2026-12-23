/* ==========================================================================
   i18n.js – Chuyển ngôn ngữ
   --------------------------------------------------------------------------
   Hiện có: tiếng Việt (mặc định, ở gốc) và tiếng Nhật (thư mục ja/, <html lang="ja">).
   Tiếng Anh chưa có bản dịch (basePath: null). Không dùng plugin dịch: mỗi ngôn ngữ
   là một bộ trang HTML tĩnh riêng; component dịch nằm trong components/<lang>/.

   CÁCH BỔ SUNG MỘT NGÔN NGỮ (ví dụ tiếng Anh, theo hướng URL /en/...):
   1. Tạo bản HTML đã dịch theo cùng cấu trúc thư mục, đặt trong /en/
      (vd: en/index.html, en/about/index.html ...), <html lang="en">.
   2. Đặt basePath của ngôn ngữ đó trong LANGUAGES bên dưới: basePath: 'en/'.
   3. Chọn ngôn ngữ trong Language Select sẽ chuyển sang URL tương ứng
      (vd: /about/ -> /en/about/). Nên bổ sung <link rel="alternate" hreflang>.

   API (dùng trong main.js hoặc script khác):
     window.SiteI18n.languages          – cấu hình ngôn ngữ
     window.SiteI18n.getCurrent()       – mã ngôn ngữ đang chọn ('vi' | 'en' | 'ja')
     window.SiteI18n.isAvailable(code)  – ngôn ngữ đã có bản dịch (basePath) chưa
     window.SiteI18n.getUrl(code)       – URL trang hiện tại ở ngôn ngữ đó (hoặc null)
     window.SiteI18n.setLanguage(code)  – chuyển ngôn ngữ
   Sự kiện: document phát "i18n:change" (detail: { code, language, available }).

   Phụ thuộc: js/includes.js (window.SITE_ROOT) phải load trước.
   ========================================================================== */
(function () {
  'use strict';

  var DEFAULT_LANG = 'vi';

  /**
   * basePath: thư mục gốc của ngôn ngữ, tính từ gốc website.
   *   ''   = ngôn ngữ mặc định nằm ở gốc.
   *   null = CHƯA có bản dịch (chỉ đổi trạng thái giao diện, không chuyển trang).
   */
  var LANGUAGES = {
    vi: { code: 'vi', short: 'VI', label: 'Tiếng Việt', basePath: '' },
    en: { code: 'en', short: 'EN', label: 'English', basePath: null },
    ja: { code: 'ja', short: 'JA', label: '日本語', basePath: 'ja/' }
  };

  var root = window.SITE_ROOT || (window.location.origin + '/');
  var htmlLang = (document.documentElement.getAttribute('lang') || '').slice(0, 2);
  var current = LANGUAGES[htmlLang] ? htmlLang : DEFAULT_LANG;

  function isAvailable(code) {
    var lang = LANGUAGES[code];
    return Boolean(lang) && typeof lang.basePath === 'string';
  }

  /** Đường dẫn trang hiện tại, tính từ gốc website và bỏ tiền tố ngôn ngữ. */
  function getPagePath() {
    var href = window.location.href.split('#')[0].split('?')[0];
    var path = href.indexOf(root) === 0 ? href.slice(root.length) : '';
    var currentBase = LANGUAGES[current].basePath;
    if (currentBase && path.indexOf(currentBase) === 0) {
      path = path.slice(currentBase.length);
    }
    return path;
  }

  function getUrl(code) {
    if (!isAvailable(code)) return null;
    return root + LANGUAGES[code].basePath + getPagePath();
  }

  function setLanguage(code) {
    var lang = LANGUAGES[code];
    if (!lang || code === current) return;

    var available = isAvailable(code);
    var url = getUrl(code);
    var here = window.location.href.split('#')[0].split('?')[0];

    // Có bản dịch ở URL khác => chuyển trang
    if (available && url !== here) {
      window.location.href = url;
      return;
    }

    // Chưa có bản dịch (hoặc đang ở đúng trang của ngôn ngữ đó):
    // chỉ cập nhật trạng thái giao diện (không tạo nội dung giả).
    current = code;
    if (!available) {
      console.info('[i18n] Chưa có bản dịch cho "' + code + '". Xem hướng dẫn ở đầu js/i18n.js.');
    }
    document.dispatchEvent(new CustomEvent('i18n:change', {
      detail: { code: code, language: lang, available: available }
    }));
  }

  window.SiteI18n = {
    languages: LANGUAGES,
    getCurrent: function () { return current; },
    isAvailable: isAvailable,
    getUrl: getUrl,
    setLanguage: setLanguage
  };
})();
