# CLAUDE.md – Fujisaki Textile Vietnam Website

## Tech stack (bắt buộc)
- HTML5, CSS3, Vanilla JavaScript (ES5/ES2015, không module, không TypeScript).
- KHÔNG dùng framework (React/Vue/Angular/Next...), KHÔNG build tool (Vite/Webpack...), KHÔNG npm dependency.
- Thư viện ngoài duy nhất được phép: GSAP (qua CDN hoặc file local), khi cần animation.

## Nguồn thiết kế
- Figma file `aunqUdeHKBcr0AV5lTbOSu`, tab **"Own Design"** (chỉ có bản PC 1920px).
- Component Figma: Header 2029:3479, Footer 2029:3508, CTA 2029:3500, PageHeader 2029:3494,
  Button 2029:3473 / Secondary 2029:3476, Language Select 2035:3740. Trang TOP: 2027:8766.
- Ưu tiên độ chính xác so với Figma. KHÔNG tự sửa nội dung/thiết kế; nội dung placeholder
  (XX, "Văn bản mẫu", 2026.10.01, "XXXX EXPO") giữ nguyên cho tới khi khách hàng cung cấp.
  Cập nhật nội dung 12/2026: Figma đã thay một số placeholder bằng nội dung thật (vd blog "VIATT 2026", gian A-E05,
  hồ sơ công ty, HISTORY 2024–2026); lần sau rà lại thì đối chiếu cả 2 chiều web ↔ Figma (VI + JA).
  "Coming Soon" (Figma 12/2026, chưa có dự án / chuyên mục thật): TOP (CASES + cột Chuyên mục), `cases/`, `columns/` hiện khối
  `.coming-soon` (components.css; `--panel` = khung xám ở TOP, icon `assets/icons/clock.svg`); nội dung cũ (thẻ, bộ lọc, phân trang,
  nút "Xem tất cả") TẠM ẨN bằng `hidden` – hiện lại = xoá `hidden` + xoá khối Coming Soon. Mục CASES trang `solutions/` và 6 LP `solutions/<slug>/` cũng đang `hidden`
  (theo Figma; ITEMS và FLOW nền xám nằm liền nhau là đúng thiết kế).
  Blog hiện chỉ có 1 bài "Thông báo ra mắt website chính thức" (2026.12.25; ảnh = logo, `.card-media--logo` / `.article-logo`):
  TOP cột Blog + `blogs/` (bài cũ `hidden`) + `blogs/sample-post/` (bài VIATT cũ + bài trước – sau `hidden`).
- Responsive tablet/mobile là thiết kế tự chuyển đổi (Figma chưa có bản SP).
  Vd SERVICE (TOP): PC = stepper 6 cột (cuộn ngang khi hẹp); ≤1024 = timeline dọc (trục 01–06 trái, PHASE làm tiêu đề nhóm,
  3 danh sách xếp chung lưới 9 hàng bằng `subgrid`), 768–1024 thẻ nằm ngang; CSS ở cuối `responsive.css`.

## Chạy local
```bash
python3 -m http.server 5500   # http://localhost:5500
```
Bắt buộc dùng server vì `js/includes.js` dùng `fetch()` (không chạy với `file://`).

## Kiến trúc
- URL theo sitemap Figma, dạng thư mục: `about/index.html`, `solutions/apparel-brands/index.html`...
  Trang chủ là `index.html` ở gốc. Trong trang dùng **đường dẫn tương đối** (`../css/...`, `../../css/...`).
- `components/*.html`: `header`, `footer`, `cta`, chèn vào `<div data-include="name">`.
  - Mọi đường dẫn trong component phải dùng `{{root}}` (vd: `{{root}}about/`, `{{root}}assets/icons/check.svg`).
  - Floating CTA (Figma 2091:4116 / JA 2091:6833: Gọi điện (tel:) · Messenger · Zalo + lên đầu trang; LINE đã bỏ theo Figma) nằm ở CUỐI `components/footer.html`
    (+ `components/ja/footer.html`) nên có ở mọi trang; CSS `.floating-cta` trong `components.css`, JS `initBackToTop` (`main.js`).
    Nhãn hiện khi hover (chỉ thiết bị có chuột) / focus; link SNS chưa có => `<a>` không `href` như footer.
  - Footer: nút mạng xã hội `.site-footer__social` chỉ còn Facebook + Zalo (LINE đã bỏ theo Figma; CSS `data-social="line"` vẫn giữ).
    Giờ làm việc ở CTA / liên hệ: Thứ 2–6, 8:30–17:30 (ICT) / 平日 8:30–17:30（ICT）.
  - PageHeader (banner đầu trang con) KHÔNG làm component vì tiêu đề/breadcrumb khác nhau: viết trong từng trang
    theo đoạn HTML mẫu ở `terms/index.html` (`.page-header` + `.breadcrumb` + `.page-header__titles`); CSS dùng chung ở `components.css`.
- `<body data-page="key">` khớp với `data-nav="key"` trong header để đánh dấu menu active.
- Thứ tự script ở cuối body, đều có `defer`: GSAP 3.15.1 (gsap → ScrollTrigger → SplitText, jsDelivr + SRI) → `includes.js` → `i18n.js` → `main.js` → (JS riêng của trang, vd `filter.js`) → `animation.js`.
- Code phụ thuộc header/footer/CTA phải đặt trong `window.onIncludesReady(fn)`.
- Mỗi JS file bọc trong IIFE + `'use strict'`. Biến global chỉ có: `window.onIncludesReady`, `window.SITE_ROOT`, `window.SiteI18n`.

## Trang con (Giai đoạn 2)
- Trang mẫu tham chiếu: `terms/index.html` (head, thứ tự CSS/JS, PageHeader, include header/footer, GSAP).
  Trang mới: chép khung này, đổi `data-page`, tiêu đề, breadcrumb, ảnh nền PageHeader; trang có CTA thì thêm `<div data-include="cta">`.
- `data-page` = mục menu CHA (`about/capabilities/` => `about`, `solutions/*` => `solutions`) để menu đánh dấu đúng.
- Phần riêng của trang/nhóm trang: `css/pages/<tên>.css` (chỉ trang đó nạp), responsive riêng đặt cuối file đó.
  Thứ dùng từ 2 trang trở lên => `components.css`, chỉ THÊM class/modifier, KHÔNG sửa selector TOP đang dùng.
- Ảnh trang: `assets/images/<nhóm-trang>/` (vd `assets/images/legal/page-header.jpg` cho terms + privacy).
- Thân bài 1 cột 800px: `.prose` (`.prose__lead`, `.prose__block`, `.prose__heading`, `.prose__text`, `.prose__list`, `.prose__meta`).
  Terms / Privacy đã có nội dung thật từ Figma; ghi chú đỏ "【Cần xác nhận: …】" / 「【要確認：…】」 = `span.prose__confirm`, giữ nguyên tới khi khách hàng xác nhận.
- Nhóm "Giới thiệu công ty" (`about/`, `about/capabilities/`, `about/sustainability/`) dùng chung `css/pages/about.css`, ảnh ở `assets/images/about/`.
  Dùng chung (components.css): `.stat-card` (+ `--white`), `.section-heading--center`, `.section-title--lg` (36px), `.eyebrow--sm` (12) / `--md` (14).
  MESSAGE (`about/` + `ja/about/`): ảnh người đại diện `.message__media` TẠM ẨN (`hidden`, theo Figma) => cột chữ rộng hết 1200px; hiện lại = xoá `hidden`.
  Theo Figma 12/2026: `about/capabilities/` chỉ còn Intro + POINT 01–04 (đã bỏ CAPACITY / FACILITIES / QUALITY CONTROL),
  `about/sustainability/` đã bỏ DATA; CSS cũ (`.qc-steps`, `.step-card`, `.stat-grid--4`) còn giữ nhưng hiện không trang nào dùng.
- Nhóm Dịch vụ / Dự án: `service/` dùng `css/pages/service.css`; `cases/` + `cases/sample-case/` dùng `css/pages/cases.css`;
  ảnh ở `assets/images/service/`, `assets/images/cases/`; icon tag `assets/icons/industry.svg`, `service.svg`.
  Dùng chung (components.css): `.info-table` (+ `__highlight`; trước là `.profile-table`), `.stat-grid` (`--3`/`--4`),
  `.solution-link` (+ `--sm`), `.case-tags`/`.case-tag` (+ `--service`), `.case-card__meta`, `.case-card__media--sm`,
  `.lp-flow` (Flow Stepper, xem dưới), `.filter`, `.pagination`, `.breadcrumb-bar` + `.breadcrumb--light`, `.prev-next`.
- Nhóm Giải pháp sản xuất: `solutions/` + 6 LP `solutions/<slug>/` (apparel-brands, lifestyle-goods, functional-wear,
  sustainable-fabrics, hotel-uniforms, corporate-merchandise) dùng chung `css/pages/solutions.css`, ảnh ở `assets/images/solutions/`.
  6 LP cùng 1 khung (Intro · PROBLEMS · SOLUTION · ITEMS · CASES · FLOW · FAQ · OTHER SOLUTIONS): sửa khung thì sửa đủ 6 trang.
  Liên kết dự án trên LP trỏ tới trang mẫu `cases/sample-case/` (chờ CMS).
  FLOW trên LP = Flow Stepper (Figma 2142:7207): `.lp-flow` > `li.lp-flow__step` (`__node` (+ `--done` = bước 1 dấu tích), `__card`, `__icon` `flow-0N.svg`,
  `__label`, `__title`); đường nối = `li::after` (đoạn 01→02 đỏ một nửa). ≤1024 = timeline dọc. Animation: `data-anim="flow"`. Không còn dùng `.step-card` trên LP.
  CSS `.lp-flow` ở `components.css` (dùng chung): FLOW trang Dịch vụ (`service/`, Figma 2149:7879) = biến thể 7 bước `.lp-flow--sm`
  (thẻ viền, thêm `__desc`; icon `flow-01/02/quote/03/order/04/05.svg`).
- Nhóm Bài viết: `columns/` + `columns/sample-post/` (Chuyên mục), `blogs/` + `blogs/sample-post/` (Blog) dùng chung
  `css/pages/posts.css`, ảnh ở `assets/images/posts/`; icon CTA bên cạnh `assets/icons/gift.svg`, `check-sm.svg`, `phone.svg`.
  Lớp chính: `.post-filter` (tab danh mục = `.filter` không khung), `.post-feature` (PICK UP), `.post-grid`/`.post-card` (+ `--related`),
  `.blog-list`/`.post-row`, `.post-date` (+ `--icon` = icon lịch `date-calendar.svg`, trang 15/17/18; trang 16 không có), `.post-layout` (thân bài 816 + sidebar 320), `.article` (`__title`, `__meta` (icon `meta-calendar/update/author.svg`, ≤767 xếp dọc), `__h2` (+ `--sm`), `__h3`, `__figure`),
  `.toc`, `.article-cta`, `.supervisor`, `.share`, `.side-box`, `.side-cta` (bám theo khi cuộn, chỉ desktop ≥1025px),
  `.info-table.article-table`, `.article-gallery`. LƯU Ý: `.post-list` / `.post-item` là của TOP, không dùng lại tên này.
- Bộ lọc `js/filter.js` (`cases/`, `columns/`, `blogs/` nạp, sau `main.js`): `[data-filter="<id danh sách>"]`, nhóm `[data-filter-group]`,
  nút `[data-filter-value]` + `aria-pressed`; item lọc theo `data-<nhóm>` (vd `data-industry`, `data-category`; nhiều nhóm = AND), ẩn bằng `hidden`.
  `data-filter-unit` = đơn vị trong câu thông báo (mặc định "dự án"). URL `?<nhóm>=<giá trị>` chọn sẵn chip
  (vd link "Danh mục" ở trang bài viết: `columns/?category=fabric`).
  Lọc phía client trên dữ liệu tĩnh; phân trang hiện là giao diện tĩnh (chờ CMS).
  Bộ lọc đang `hidden` (thay bằng Coming Soon) thì `filter.js` bỏ qua, để `?category=` không làm hiện lại thẻ đang ẩn.
- Chia sẻ `js/share.js` (trang chi tiết bài viết, sau `main.js`): `[data-share]`; nút LINE đang TẠM ẨN (`hidden`, CSS `.share__btn[hidden]`; hiện lại = xoá `hidden`). Facebook / LINE: JS gắn link trang chia sẻ chính thức
  theo URL hiện tại; "Sao chép liên kết" + thông báo `aria-live`. Zalo cần Zalo SDK + OA ID => chưa gắn link (TODO trong file).
- Khung giữ chỗ chưa có dữ liệu thật ("Logo chứng nhận"...): giữ placeholder theo Figma, KHÔNG nhúng bản đồ/logo giả.
  ACCESS trang `about/` đã thay khung "Nhúng Google Maps" bằng ảnh cơ sở theo Figma (`.access-card__media`, `access-vietnam.jpg` / `access-japan.jpg`).
  Mỗi thẻ có nút "Xem trên Google Maps" / 「Googleマップで見る」 (Figma 2147:7855 / JA 2147:7880): `.access-card__actions` > `a.map-btn`
  (`target="_blank" rel="noopener"`, icon `map-pin.svg` + `external.svg`), link Google Maps lấy nguyên từ Prototype của Figma.
- Trang CMS (chi tiết dự án / bài viết): làm 1 trang mẫu tĩnh: `cases/sample-case/`, `columns/sample-post/`, `blogs/sample-post/`.
  Liên kết tới bài khác (phổ biến / liên quan / trước – sau) tạm trỏ về chính trang mẫu.
  `cases/sample-case/` + `columns/sample-post/` (vi + ja) TẠM `noindex` (`<meta name="robots" content="noindex">`): xoá thẻ đó khi muốn lập chỉ mục.
- Nhóm Câu hỏi thường gặp & Liên hệ: `faqs/`, `contact/`, `contact/confirm/`, `contact/thanks/` dùng chung `css/pages/contact.css`,
  ảnh ở `assets/images/contact/`, icon ô nhập `assets/icons/form-*.svg`. Chỉ `faqs/` có CTA; confirm/thanks có `noindex`.
  `contact/`: 2 thẻ (Form · Điện thoại, `grid--2`); thẻ Zalo / LINE đang ẩn trong Figma nên đã bỏ.
  `contact/thanks/` WHILE YOU WAIT (Figma 12/2026): Dịch vụ · Giải pháp sản xuất · Giới thiệu công ty (ảnh dùng lại
  `service/page-header.jpg`, `contact/wait-solutions.jpg`, `about/access-vietnam.jpg`).
  Lớp chính: `.faq-nav`, `.faq-group` (dùng `.faq-list` chung), `.contact-card`, `.icon-badge`, `.form-section`, `.form-steps`
  (`aria-current="step"`), `.form`/`.form-field`/`.form-label`/`.form-badge` (+ `--optional`)/`.form-option`/`.form-control`
  (+ `--select`/`--textarea`/`--file`)/`.form-error`/`.form-consent`/`.form-actions`, `.confirm-table`, `.thanks-card`, `.wait-card`.
- Form liên hệ: hiện chỉ làm giao diện + luồng nhập → xác nhận → hoàn tất, CHƯA gửi dữ liệu thật.
  `js/contact-form.js` (chỉ 3 trang contact nạp, sau `main.js`): form `[data-contact-flow]` (mỗi ô `[data-field]`, nhãn `[data-field-label]`)
  kiểm tra nhập bằng tiếng Việt, lưu tạm `sessionStorage` rồi sang `confirm/`; trang xác nhận đổ dữ liệu vào `[data-confirm="<name>"]`
  (textContent, không dùng innerHTML); nút `[data-contact-send]` xoá dữ liệu tạm và sang `thanks/`. Khi có backend: gửi dữ liệu tại TODO trong file.
  LƯU Ý: `main.js` còn `initContactForm()` cũ (bắt `[data-contact-form]` + `form.reset()`) – KHÔNG dùng `data-contact-form` cho form mới.
- Mỗi giai đoạn làm trên nhánh `feature/...`; chỉ push khi người dùng xác nhận. Sau mỗi giai đoạn so ảnh chụp TOP với ảnh mốc.

## Đa ngôn ngữ
- Tiếng Việt (mặc định, ở gốc) + tiếng Nhật (`ja/`, cùng cấu trúc thư mục: `ja/about/`, `ja/solutions/<slug>/`...).
  Tiếng Anh chưa có (`basePath: null`): chọn English chỉ đổi trạng thái giao diện, không chuyển trang.
- Bấm Language Select (header) hoặc chữ ngôn ngữ (footer) => `js/i18n.js` chuyển sang cùng trang ở ngôn ngữ kia
  (`/about/` <-> `/ja/about/`). Trang `ja/` có `<html lang="ja">`.
- Trang `ja/` sâu hơn 1 cấp: tài nguyên dùng thêm 1 `../` (`ja/about/` => `../../css/...`); link giữa các trang
  giữ tương đối nên tự ở trong `ja/`.
- Component tiếng Nhật: `components/ja/{header,footer,cta}.html` (`includes.js` chọn theo `<html lang>`);
  link trang trong đó là `{{root}}ja/...`, tài nguyên vẫn `{{root}}assets/...`.
- Chữ do JS tạo (lỗi form, "Hiển thị N dự án", chia sẻ, aria-label menu) có bản `vi`/`ja` ngay trong từng file JS, chọn theo `<html lang>`.
- SỬA NỘI DUNG: sửa trang tiếng Việt thì sửa cả trang tương ứng trong `ja/` (và `components/ja/` khi sửa component).
- Nguồn chữ tiếng Nhật: Figma tab **"Own Design (JA)"** (page `2078:4020`, cùng tên frame với tab "Own Design").
  Mọi chữ hiển thị lấy NGUYÊN VĂN từ Figma JA (vd "Dự án tiêu biểu" = 実績, placeholder = テキストが入ります; địa chỉ Việt Nam ghi bằng tiếng Anh như Figma JA: "No.96 Quoc Huong Street, An Khanh Ward, Ho Chi Minh City, Vietnam";
  công ty mẹ = フジサキテキスタイル株式会社).
  Chỉ phần Figma không có (title, meta description, alt, aria-label, thông báo JS) là bản dịch tự làm, theo thuật ngữ Figma JA.
- Font trang `ja/` theo Figma JA: chữ có tiếng Nhật = Noto Sans JP, SemiBold => Bold 700 (`--fw-semibold: 700`);
  phần tử chỉ có chữ Latin/số (HISTORY, STEP 01, 19XX, ngày, →, Facebook...) gắn `data-latin` => Be Vietnam Pro SemiBold 600.
  Thêm phần tử Latin mới trong trang `ja/` thì nhớ gắn `data-latin`.
- Footer `components/ja/footer.html`: chuyển ngôn ngữ ghi "日本語・英語・ベトナム語" (theo Figma JA).
- Một số thẻ trong Figma JA (Flow, Capacity...) còn giữ chiều cao cũ của bản tiếng Việt: web để thẻ co theo nội dung (không phải lỗi).

## CSS conventions
- Thứ tự load: `fonts.css` → `global.css` → `components.css` → `header.css` → `footer.css`
  → `pages/<trang>.css` → `responsive.css` (luôn cuối).
- **Không hard-code màu/font/spacing**: dùng CSS Variables trong `:root` (`global.css`). Token mới thì thêm vào `:root`.
  Spacing đặt tên theo px của Figma (`--space-24` = 24px). Token "(tự đặt)" = không có trong Figma.
- Font: nguồn font chỉ khai báo trong `css/fonts.css` (hiện là Google Fonts). Đổi sang self-host: sửa file đó + bỏ `preconnect` trong `<head>`.
- Đặt tên class theo BEM-lite: `.block`, `.block__element`, `.block--modifier`; trạng thái dùng `.is-*` (`.is-active`, `.is-open`, `.is-scrolled`).
- Component dùng chung nhiều trang → `components.css`. Phần riêng của 1 trang → `css/pages/<trang>.css`.
- Desktop-first. Breakpoints:
  - header: `max-width: 1599px` / `1439px` (thu gọn), `1365px` (hamburger – phải khớp `NAV_MOBILE_QUERY` trong `main.js`)
  - tablet `max-width: 1024px`, mobile `max-width: 767px`, small `max-width: 479px`.
- KHÔNG đặt `backdrop-filter` / `transform` / `filter` trực tiếp lên `.site-header`: chúng biến header thành containing block của `.site-nav` (position: fixed) làm menu mobile bị co lại.
- `main` có `overflow-x: clip` để animation `fade-left/right` không gây tràn ngang trên mobile.
- Dropdown/menu ẩn bằng `visibility`: khi mở phải dùng `transition: ... visibility 0s` để `focus()` bằng bàn phím hoạt động ngay.

## Assets
- `assets/images/logo/` – logo PNG tạm (emblem + wordmark). Khi có SVG: thay file và sửa `src` ở `components/header.html`, `components/footer.html`.
- `assets/images/top/` – ảnh trang TOP; `assets/images/common/` – ảnh dùng chung (nền CTA).
  `top/why-wave.svg` = sóng trang trí WHY US (Figma Layer_5 2101:6579), đã tối ưu từ SVG Figma 1,5 MB (làm tròn 1 chữ số thập phân, gộp gradient trùng); `.why-us__wave` trong `home.css`.
- `assets/icons/` – icon SVG từ Figma (globe – hiện không dùng, chevron, check, facebook, zalo, line, quốc kỳ `flag-vi/en/ja.svg`).
- `assets/docs/company-profile.pdf` – PDF PLACEHOLDER cho nút "Tải tài liệu".
  Nút này đang TẠM ẨN (thuộc tính `hidden`, CSS `.btn[hidden]`) ở CTA dùng chung + Intro 6 LP (vi + ja): hiện lại = xoá `hidden`.
- Link mạng xã hội chưa có: để `<a>` không có `href` (không tạo URL giả).
- Ảnh tải từ Figma là JPEG → lưu đuôi `.jpg`. Link asset Figma hết hạn sau 7 ngày: luôn tải về project.

## Animation
- GSAP **3.15.1** qua jsDelivr, version cố định + `integrity` (SRI). Nâng version: đổi số VÀ tính lại hash
  (`curl -s URL | openssl dgst -sha384 -binary | openssl base64 -A`). KHÔNG dùng `@3`/latest.
- **Progressive enhancement:** KHÔNG ẩn nội dung bằng CSS. Trạng thái ban đầu chỉ do GSAP đặt khi gsap + ScrollTrigger
  đã tải. CDN lỗi / JS lỗi / `prefers-reduced-motion` => nội dung hiện bình thường, không animation.
- Khai báo bằng thuộc tính (chi tiết đầu `js/animation.js`): `data-anim="hero|text|stagger|image|fade"`,
  `data-anim-from="left|right"` (image), `data-anim-y`, `data-anim-stagger`, `data-parallax="4"` (chỉ desktop ≥1025px),
  `data-anim-root` (gốc component nạp bằng includes.js, vd CTA). Tương thích ngược: `data-animate` + `data-delay`.
- `data-anim-stack` (vd POINT 01–04 trang capabilities): các hàng xếp chồng khi cuộn (CSS `.is-stacked > *` sticky,
  hàng trước thu nhỏ + mờ bằng lớp phủ `--stack-fade`). JS chỉ thêm `.is-stacked` khi mọi hàng vừa chiều cao màn hình.
- `data-anim-timeline` (vd HISTORY trang about, `.history`): JS thêm `.is-timeline`; đoạn kẻ đỏ chạy theo cuộn (biến `--history-fill`
  trên từng `li`), chấm tới mốc thì đặc lại (`.is-passed`), mốc vừa tới phát sáng (`.is-current`). Theo vị trí cuộn (cuộn ngược thì lùi),
  chạy cả desktop + mobile. Không JS / reduced motion => trạng thái tĩnh như Figma (`.history__item--current` = mốc 2026).
- `data-anim="flow"` (FLOW trên 6 LP + trang Dịch vụ, `.lp-flow`): khi cuộn tới, Step 01 → bước cuối lần lượt: vòng tròn chuyển đỏ + số đổi thành dấu tích (`.is-reached`), thẻ trồi lên,
  đoạn nối tô đỏ (`--flow-fill` 0 → 100%, xong `.is-filled`); kết thúc mọi bước đỏ. Không JS / reduced motion = trạng thái tĩnh Figma.
- Chạy 1 lần duy nhất; xong thì xoá style inline và gắn `data-anim-done`. Tablet/mobile: quãng di chuyển ×0.6, tắt parallax.
- Tiêu đề (h1/h2/.section-title/.cta__title) hiện theo dòng bằng SplitText; `<br>` bị ẩn được gỡ tạm khi tách dòng;
  `.split-line-mask` (global.css) nới padding để không cắt dấu tiếng Việt; tách xong `revert()` về HTML gốc.
- KHÔNG animate phần tử có CSS transition transform dùng cho hover (ảnh card, `.card`): animate lớp bọc (`li`).
- Footer và header không có animation.

## Checklist khi sửa
- Kiểm tra link ở `index.html` và các trang trong thư mục con.
- Không có lỗi/cảnh báo trong console. Chạy `node --check js/*.js` để kiểm tra cú pháp.
- Kiểm tra không tràn ngang ở 320 / 375 / 768 / 1024 / 1280 / 1366 / 1440 / 1920px.
- Accessibility: `alt` cho ảnh, `label` cho input, focus state hiển thị rõ, menu/accordion có `aria-expanded`.
