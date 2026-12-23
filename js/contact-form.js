/* ==========================================================================
   contact-form.js – Luồng form liên hệ: Nhập → Xác nhận → Hoàn tất
   --------------------------------------------------------------------------
   BẢN GIAO DIỆN: CHƯA gửi dữ liệu đi đâu cả.
   - contact/          [data-contact-flow]   kiểm tra nhập, lưu tạm vào sessionStorage, sang confirm/
   - contact/confirm/  [data-contact-confirm] đổ dữ liệu vào [data-confirm="<name>"];
                       "Gửi" [data-contact-send] xoá dữ liệu tạm rồi sang thanks/
   - "Sửa lại" là link về contact/: form tự điền lại dữ liệu đã nhập (trừ tệp đính kèm –
     trình duyệt không cho điền sẵn input file).
   - Mở thẳng confirm/ khi chưa nhập: giữ bảng dữ liệu mẫu theo Figma (để xem giao diện).
   - Dữ liệu tạm chỉ nằm trong sessionStorage của tab, mất khi đóng tab.

   TODO (khi có backend / dịch vụ form): ở bước "Gửi", POST dữ liệu (kèm tệp) lên server,
   chỉ chuyển sang thanks/ khi server trả về thành công; kiểm tra lại dữ liệu phía server.
   ========================================================================== */
(function () {
  'use strict';

  var STORAGE_KEY = 'fujisaki-contact';
  // Ngôn ngữ trang (<html lang>): 'vi' mặc định, 'ja' cho trang trong ja/
  var LANG = (document.documentElement.getAttribute('lang') || 'vi').slice(0, 2);

  // Thông báo kiểm tra nhập theo ngôn ngữ trang ({label} = nhãn của ô)
  var MESSAGES = {
    vi: {
      choose: 'Vui lòng chọn {label}.',
      enter: 'Vui lòng nhập {label}.',
      consent: 'Vui lòng đồng ý với Chính sách bảo mật.',
      fileSize: 'Tệp đính kèm vượt quá 10MB.',
      email: 'Địa chỉ email không đúng định dạng.',
      tel: 'Số điện thoại chỉ gồm số và các ký tự + - ( ) khoảng trắng.',
      storage: 'Trình duyệt đang chặn lưu dữ liệu tạm. Vui lòng liên hệ qua điện thoại, Zalo hoặc LINE.'
    },
    ja: {
      choose: '{label}を選択してください。',
      enter: '{label}を入力してください。',
      consent: 'プライバシーポリシーへの同意が必要です。',
      fileSize: '添付ファイルは10MB以内にしてください。',
      email: 'メールアドレスの形式が正しくありません。',
      tel: '電話番号は数字と + - ( ) 、スペースのみで入力してください。',
      storage: 'ブラウザが一時データの保存をブロックしています。お電話、Zalo、LINEでお問い合わせください。'
    }
  };
  var MSG = MESSAGES[LANG] || MESSAGES.vi;
  var format = function (text, label) { return text.replace('{label}', label); };
  var MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB (theo Figma)

  var toArray = function (list) {
    return Array.prototype.slice.call(list || []);
  };

  var storage = {
    get: function () {
      try {
        var raw = window.sessionStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (err) {
        return null;
      }
    },
    set: function (data) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
      } catch (err) {
        return false;
      }
    },
    clear: function () {
      try {
        window.sessionStorage.removeItem(STORAGE_KEY);
      } catch (err) { /* bỏ qua */ }
    }
  };

  /* ======================================================================
     Trang nhập
     ====================================================================== */
  function setupForm(form) {
    var fields = toArray(form.querySelectorAll('[data-field]'));
    var fileInput = form.querySelector('input[type="file"]');
    var fileText = form.querySelector('[data-file-text]');
    var fileHint = fileText ? fileText.textContent : '';

    // Có JS => tự kiểm tra và hiện thông báo theo ngôn ngữ trang (MESSAGES)
    form.noValidate = true;

    var labelOf = function (field) {
      var el = field.querySelector('[data-field-label]');
      return el ? el.textContent.trim() : '';
    };

    var showError = function (field, message) {
      var error = field.querySelector('.form-error');
      if (!error) {
        error = document.createElement('p');
        error.className = 'form-error';
        error.id = field.getAttribute('data-field') + '-error';
        field.appendChild(error);
      }
      error.textContent = message;
      field.classList.toggle('is-invalid', !!message);
      error.hidden = !message;
      toArray(field.querySelectorAll('input, select, textarea')).forEach(function (input) {
        if (message) {
          input.setAttribute('aria-invalid', 'true');
          input.setAttribute('aria-describedby', error.id);
        } else {
          input.removeAttribute('aria-invalid');
          input.removeAttribute('aria-describedby');
        }
      });
    };

    var validate = function (field) {
      var inputs = toArray(field.querySelectorAll('input, select, textarea'));
      var first = inputs[0];
      var message = '';
      var label = labelOf(field);
      var lower = label.charAt(0).toLowerCase() + label.slice(1);

      if (first.type === 'radio') {
        if (first.required && !inputs.some(function (i) { return i.checked; })) {
          message = format(MSG.choose, lower);
        }
      } else if (first.type === 'checkbox') {
        if (first.required && !first.checked) message = MSG.consent;
      } else if (first.type === 'file') {
        if (first.files && first.files[0] && first.files[0].size > MAX_FILE_SIZE) {
          message = MSG.fileSize;
        }
      } else {
        var value = first.value.trim();
        if (first.required && !value) {
          message = format(first.tagName === 'SELECT' ? MSG.choose : MSG.enter, lower);
        } else if (value && first.type === 'email' && !first.checkValidity()) {
          message = MSG.email;
        } else if (value && first.type === 'tel' && !first.checkValidity()) {
          message = MSG.tel;
        }
      }
      showError(field, message);
      return !message;
    };

    // Kiểm tra lại khi người dùng sửa ô đang báo lỗi
    fields.forEach(function (field) {
      field.addEventListener('change', function () {
        if (field.classList.contains('is-invalid')) validate(field);
      });
      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid')) validate(field);
      });
    });

    if (fileInput && fileText) {
      fileInput.addEventListener('change', function () {
        var file = fileInput.files && fileInput.files[0];
        fileText.textContent = file ? file.name : fileHint;
        fileText.classList.toggle('is-filled', !!file);
      });
    }

    // Quay lại từ trang xác nhận: điền lại dữ liệu đã nhập
    var saved = storage.get();
    if (saved && saved.values) {
      toArray(form.elements).forEach(function (input) {
        if (!input.name || input.type === 'file' || !(input.name in saved.values)) return;
        var value = saved.values[input.name];
        if (input.type === 'radio') input.checked = input.value === value;
        else if (input.type === 'checkbox') input.checked = !!value;
        else input.value = value;
      });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var invalid = fields.filter(function (field) { return !validate(field); });
      if (invalid.length) {
        var target = invalid[0].querySelector('input, select, textarea');
        if (target) target.focus();
        return;
      }

      // values: để điền lại form · display: chữ hiển thị ở trang xác nhận
      var values = {};
      var display = {};
      toArray(form.elements).forEach(function (input) {
        if (!input.name) return;
        if (input.type === 'radio') {
          if (!input.checked) return;
          values[input.name] = input.value;
          display[input.name] = input.getAttribute('data-label') || input.value;
        } else if (input.type === 'checkbox') {
          values[input.name] = input.checked;
        } else if (input.type === 'file') {
          display[input.name] = input.files && input.files[0] ? input.files[0].name : '';
        } else if (input.tagName === 'SELECT') {
          values[input.name] = input.value;
          display[input.name] = input.value ? input.options[input.selectedIndex].text : '';
        } else {
          values[input.name] = input.value.trim();
          display[input.name] = input.value.trim();
        }
      });

      if (!storage.set({ values: values, display: display })) {
        window.alert(MSG.storage);
        return;
      }
      window.location.href = form.getAttribute('data-next') || 'confirm/';
    });
  }

  /* ======================================================================
     Trang xác nhận
     ====================================================================== */
  function setupConfirm(root) {
    var saved = storage.get();
    if (saved && saved.display) {
      toArray(root.querySelectorAll('[data-confirm]')).forEach(function (cell) {
        var value = saved.display[cell.getAttribute('data-confirm')];
        cell.textContent = value ? value : '—';
      });
    }

    var send = root.querySelector('[data-contact-send]');
    if (send) {
      send.addEventListener('click', function () {
        // TODO: gửi dữ liệu lên server tại đây (xem đầu file)
        storage.clear();
      });
    }
  }

  toArray(document.querySelectorAll('[data-contact-flow]')).forEach(setupForm);
  toArray(document.querySelectorAll('[data-contact-confirm]')).forEach(setupConfirm);
})();
