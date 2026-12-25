/* ==========================================================================
   filter.js – Lọc thẻ theo nhóm chip (Dự án tiêu biểu, Chuyên mục, Blog)
   --------------------------------------------------------------------------
   HTML:
     <div class="filter" data-filter="case-list">                 (id của danh sách thẻ)
       <div class="filter__group" role="group" data-filter-group="industry" ...>
         <button class="filter__chip" type="button" data-filter-value="all" aria-pressed="true">Tất cả</button>
         <button class="filter__chip" type="button" data-filter-value="apparel" aria-pressed="false">...</button>
     <ul id="case-list">
       <li data-industry="apparel" data-service="fabric">...</li>    (nhiều giá trị: cách nhau dấu cách)
     [data-filter-empty]   thông báo khi không có thẻ phù hợp (ẩn sẵn bằng thuộc tính hidden)
     [data-filter-status]  vùng aria-live đọc số kết quả cho trình đọc màn hình
     data-filter-unit="bài viết"  (tùy chọn, trên .filter) đơn vị trong câu thông báo, mặc định "dự án"

   - Mở sẵn 1 nhóm qua URL: ?<tên nhóm>=<giá trị>, vd columns/?category=oem (link "Danh mục" ở trang bài viết).

   - Các nhóm kết hợp theo điều kiện VÀ; "all" = không lọc nhóm đó.
   - Không có JS: mọi thẻ vẫn hiển thị (chip không có tác dụng).
   - BẢN TĨNH: chỉ lọc các thẻ đang có trong trang. Khi nối CMS, chuyển sang lọc
     phía server (vd: ?industry=apparel&service=oem) để lọc trên toàn bộ dự án.
   ========================================================================== */
(function () {
  'use strict';

  // Ngôn ngữ trang (<html lang>): 'vi' mặc định, 'ja' cho trang trong ja/
  var LANG = (document.documentElement.getAttribute('lang') || 'vi').slice(0, 2);

  var toArray = function (list) {
    return Array.prototype.slice.call(list || []);
  };

  function setupFilter(filter) {
    // Bộ lọc đang tạm ẩn (thuộc tính hidden, vd thay bằng Coming Soon): không chạy,
    // để ?category=... trên URL không làm hiện lại các thẻ đang ẩn.
    if (filter.hidden) return;

    var list = document.getElementById(filter.getAttribute('data-filter'));
    if (!list) return;

    var groups = toArray(filter.querySelectorAll('[data-filter-group]'));
    var items = toArray(list.children);
    var empty = document.querySelector('[data-filter-empty]');
    var status = document.querySelector('[data-filter-status]');
    var unit = filter.getAttribute('data-filter-unit') || (LANG === 'ja' ? '件' : 'dự án');

    var selected = {};
    groups.forEach(function (group) {
      selected[group.getAttribute('data-filter-group')] = 'all';
    });

    var matches = function (item) {
      return Object.keys(selected).every(function (key) {
        var value = selected[key];
        if (value === 'all') return true;
        var values = (item.getAttribute('data-' + key) || '').split(/\s+/);
        return values.indexOf(value) !== -1;
      });
    };

    var apply = function () {
      var count = 0;
      items.forEach(function (item) {
        var show = matches(item);
        item.hidden = !show;
        if (show) count += 1;
      });
      if (empty) empty.hidden = count > 0;
      if (status) {
        status.textContent = LANG === 'ja' ? count + unit + 'を表示' : 'Hiển thị ' + count + ' ' + unit;
      }

      // Vị trí các phần tử bên dưới thay đổi => cập nhật ScrollTrigger (animation)
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    };

    groups.forEach(function (group) {
      var key = group.getAttribute('data-filter-group');
      var chips = toArray(group.querySelectorAll('[data-filter-value]'));

      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          if (chip.getAttribute('aria-pressed') === 'true') return;
          chips.forEach(function (c) {
            c.setAttribute('aria-pressed', String(c === chip));
          });
          selected[key] = chip.getAttribute('data-filter-value');
          apply();
        });
      });
    });

    // ?<nhóm>=<giá trị> trên URL => chọn sẵn chip tương ứng
    var params = window.location.search.slice(1).split('&');
    params.forEach(function (pair) {
      var kv = pair.split('=');
      if (kv.length !== 2) return;
      var key, value;
      try {
        key = decodeURIComponent(kv[0]);
        value = decodeURIComponent(kv[1].replace(/\+/g, ' '));
      } catch (err) {
        return; // %-encoding sai => bỏ qua
      }
      // So sánh trực tiếp (không ghép chuỗi URL vào selector)
      var group = groups.filter(function (g) {
        return g.getAttribute('data-filter-group') === key;
      })[0];
      if (!group) return;
      toArray(group.querySelectorAll('[data-filter-value]')).forEach(function (chip) {
        if (chip.getAttribute('data-filter-value') === value) chip.click();
      });
    });
  }

  toArray(document.querySelectorAll('[data-filter]')).forEach(setupFilter);
})();
