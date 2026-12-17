/* ==========================================================================
   share.js – Nút "Chia sẻ" trên trang chi tiết bài viết (Chuyên mục, Blog)
   --------------------------------------------------------------------------
   HTML:
     <div class="share" data-share>
       <a class="chip share__btn" data-share-to="facebook">Facebook</a>
       <a class="chip share__btn" data-share-to="line">LINE</a>
       <a class="chip share__btn" data-share-to="zalo">Zalo</a>
       <button class="chip share__btn" type="button" data-share-copy>Sao chép liên kết</button>
       <span class="share__status" data-share-status aria-live="polite"></span>

   - Facebook / LINE: JS gắn href tới trang chia sẻ chính thức, dùng URL hiện tại của trang.
   - Zalo: chia sẻ cần Zalo Social SDK (và OA ID của khách hàng) => CHƯA gắn link.
     TODO: khi có OA ID, nhúng SDK theo hướng dẫn của Zalo rồi gắn vào [data-share-to="zalo"].
   - Không có JS: các nút không có href (không tạo URL giả trong HTML).
   ========================================================================== */
(function () {
  'use strict';

  // Ngôn ngữ trang (<html lang>): 'vi' mặc định, 'ja' cho trang trong ja/
  var LANG = (document.documentElement.getAttribute('lang') || 'vi').slice(0, 2);
  var TEXT = {
    vi: { newTab: ' (mở trong tab mới)', copied: 'Đã sao chép liên kết', failed: 'Không thể sao chép. Vui lòng sao chép từ thanh địa chỉ.' },
    ja: { newTab: '（新しいタブで開く）', copied: 'リンクをコピーしました', failed: 'コピーできませんでした。アドレスバーからコピーしてください。' }
  }[LANG === 'ja' ? 'ja' : 'vi'];

  var SHARE_URLS = {
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=',
    line: 'https://social-plugins.line.me/lineit/share?url='
  };

  var RESET_DELAY = 3000;

  // Cách cũ: chọn textarea ẩn + execCommand('copy')
  function legacyCopy(text) {
    var active = document.activeElement;
    var field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.top = '0';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(field);
    if (active && active.focus) active.focus(); // trả focus về nút (bàn phím)
    return ok;
  }

  // Clipboard API (HTTPS); bị từ chối / không có => dùng cách cũ
  function copyText(text) {
    return new Promise(function (resolve, reject) {
      var fallback = function () {
        if (legacyCopy(text)) resolve();
        else reject(new Error('copy failed'));
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve, fallback);
      } else {
        fallback();
      }
    });
  }

  function setupShare(box) {
    var url = window.location.href.split('#')[0];
    var status = box.querySelector('[data-share-status]');
    var timer = null;

    Array.prototype.forEach.call(box.querySelectorAll('[data-share-to]'), function (link) {
      var base = SHARE_URLS[link.getAttribute('data-share-to')];
      if (!base) return;
      link.href = base + encodeURIComponent(url);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', link.textContent + TEXT.newTab);
    });

    var copyBtn = box.querySelector('[data-share-copy]');
    if (!copyBtn) return;

    copyBtn.addEventListener('click', function () {
      var show = function (message) {
        if (!status) return;
        status.textContent = message;
        window.clearTimeout(timer);
        timer = window.setTimeout(function () {
          status.textContent = '';
        }, RESET_DELAY);
      };
      copyText(url).then(function () {
        show(TEXT.copied);
      }, function () {
        show(TEXT.failed);
      });
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-share]'), setupShare);
})();
