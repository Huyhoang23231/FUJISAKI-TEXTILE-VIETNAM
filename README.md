# Fujisaki Textile Vietnam – Website

Website tĩnh viết bằng **HTML5 + CSS3 + Vanilla JavaScript**. Không framework, không build tool.
Thiết kế theo Figma, tab **"Own Design"** (bản PC 1920px; bản tablet/mobile được chuyển đổi trong `css/responsive.css`).

## Chạy website local

Header, footer và CTA được nạp bằng `fetch()`, nên **phải chạy qua local server**. Nếu mở thẳng file `index.html` (đường dẫn `file://`), các phần này sẽ không hiện.

### Cách 1 – VS Code Live Server
1. Cài extension **Live Server** (ritwickdey.LiveServer).
2. Chuột phải vào `index.html` → **Open with Live Server**.

### Cách 2 – Python (có sẵn trên macOS)
```bash
cd "đường/dẫn/tới/Website"
python3 -m http.server 5500
```
Mở trình duyệt: <http://localhost:5500>

### Cách 3 – Node.js
```bash
npx serve .
```

## Cấu trúc thư mục

```
Website/
├── assets/
│   ├── docs/company-profile.pdf  # PDF placeholder cho nút "Tải tài liệu"
│   ├── fonts/                    # (dành cho font self-host sau này)
│   ├── icons/                    # Icon SVG từ Figma
│   └── images/
│       ├── common/               # Ảnh dùng chung (nền CTA)
│       ├── logo/                 # Logo PNG tạm thời (emblem, wordmark)
│       └── top/                  # Ảnh trang TOP
├── components/
│   ├── header.html               # Header (Own) + Language Select + dropdown menu
│   ├── footer.html               # Footer (Own)
│   └── cta.html                  # CTA (Own), dùng cuối mỗi trang
├── css/
│   ├── fonts.css                 # Nguồn font (Google Fonts), nơi duy nhất cần sửa khi self-host
│   ├── global.css                # Design tokens, reset, layout
│   ├── components.css            # Button, chip, card, FAQ, Language Select, CTA, PageHeader, Prose...
│   ├── header.css
│   ├── footer.css
│   ├── pages/home.css            # Phần riêng của trang TOP (trang con: pages/<tên>.css)
│   ├── pages/about.css           # Nhóm trang Giới thiệu công ty (about, capabilities, sustainability)
│   ├── pages/service.css         # Trang Dịch vụ
│   ├── pages/cases.css           # Danh sách dự án + chi tiết dự án
│   ├── pages/solutions.css       # Giải pháp sản xuất + 6 LP theo ngành
│   ├── pages/posts.css           # Chuyên mục + Blog (danh sách, chi tiết)
│   ├── pages/contact.css         # Câu hỏi thường gặp + Liên hệ (nhập, xác nhận, hoàn tất)
│   └── responsive.css            # Media queries, luôn load cuối
├── js/
│   ├── includes.js               # Nạp component, xử lý {{root}}, đánh dấu menu active
│   ├── i18n.js                   # Đa ngôn ngữ: vi (gốc) + ja (ja/)
│   ├── main.js                   # Menu mobile, dropdown, Language Select, FAQ, header khi cuộn
│   ├── filter.js                 # Bộ lọc theo chip (cases/, columns/, blogs/), hỗ trợ ?<nhóm>=<giá trị>
│   ├── share.js                  # Nút chia sẻ / sao chép liên kết (trang chi tiết bài viết)
│   ├── contact-form.js           # Luồng form liên hệ nhập → xác nhận → hoàn tất (chưa gửi dữ liệu)
│   └── animation.js              # Animation GSAP (ScrollTrigger + SplitText), an toàn khi CDN lỗi
├── index.html                    # Trang TOP
├── about/index.html              # Giới thiệu công ty
├── about/capabilities/index.html # Năng lực đáp ứng
├── about/sustainability/index.html # Phát triển bền vững
├── service/index.html            # Dịch vụ
├── cases/index.html              # Dự án tiêu biểu (có bộ lọc)
├── cases/sample-case/index.html  # Chi tiết dự án (trang mẫu tĩnh cho CMS)
├── solutions/index.html          # Giải pháp sản xuất
├── solutions/<slug>/index.html   # 6 LP theo ngành (apparel-brands, lifestyle-goods, functional-wear,
│                                 #   sustainable-fabrics, hotel-uniforms, corporate-merchandise)
├── columns/index.html            # Chuyên mục (tab danh mục + PICK UP)
├── columns/sample-post/index.html # Chi tiết chuyên mục (trang mẫu tĩnh cho CMS, có sidebar)
├── blogs/index.html              # Blog (tab danh mục)
├── blogs/sample-post/index.html  # Chi tiết blog (trang mẫu tĩnh cho CMS)
├── faqs/index.html               # Câu hỏi thường gặp
├── contact/index.html            # Liên hệ (form)
├── contact/confirm/index.html    # Xác nhận nội dung đã nhập
├── contact/thanks/index.html     # Gửi thành công
├── terms/index.html              # Điều khoản sử dụng (trang mẫu cho các trang con)
├── privacy/index.html            # Chính sách bảo mật
├── CLAUDE.md                     # Quy ước dự án
└── README.md
```

## Cách hoạt động

### Component dùng chung
```html
<div data-include="header"></div>
<div data-include="cta"></div>
<div data-include="footer"></div>
```
`js/includes.js` thay các thẻ trên bằng nội dung trong `components/*.html`. Trong component, mọi đường dẫn đều dùng `{{root}}`. Script sẽ thay `{{root}}` bằng URL gốc của site, nên link đúng ở mọi cấp thư mục.

### URL các trang (theo sitemap Figma)
Mỗi trang là một thư mục có `index.html`, ví dụ `about/index.html` → `/about/`, `solutions/apparel-brands/index.html` → `/solutions/apparel-brands/`.
Menu và footer đã trỏ sẵn tới các URL này. Các trang sẽ được xây ở Giai đoạn 2, nên hiện mở ra sẽ báo 404.

### Menu active
Mỗi trang khai báo `<body data-page="about">`. Link trong header có `data-nav="about"` sẽ được gắn class `is-active`.

### Thêm trang mới
1. Tạo thư mục theo URL, ví dụ `about/`, rồi tạo `about/index.html` từ khung của `index.html`.
2. Sửa đường dẫn CSS/JS cho đúng cấp thư mục (`../css/...`, `../../css/...`).
3. Đổi `<title>`, `meta description` và `data-page`.
4. Thêm file CSS riêng `css/pages/<trang>.css` nếu cần, đặt link trước `responsive.css`.

### Đa ngôn ngữ
Language Select hoạt động: mở/đóng, chọn được, điều khiển được bằng bàn phím.
Tiếng Việt (mặc định) và tiếng Nhật (thư mục `ja/`, component `components/ja/`). Bấm ô ngôn ngữ ở Header hoặc Footer để chuyển sang cùng trang ở ngôn ngữ kia. Tiếng Anh: chưa có bản dịch. Chi tiết: đầu `js/i18n.js` và mục "Đa ngôn ngữ" trong `CLAUDE.md`.

### Font
Đang dùng Google Fonts (Be Vietnam Pro 400/500/600, Noto Sans JP 400/500/700), khai báo trong `css/fonts.css`.
Chuyển sang self-host: làm theo hướng dẫn trong `css/fonts.css`.

### Animation
GSAP 3.15.1 (jsDelivr, version cố định + SRI) đã bật trên trang TOP. Khai báo bằng thuộc tính HTML:
- `data-anim="hero"` (KV), `"text"` (khối chữ – tiêu đề hiện theo dòng), `"stagger"` (nhóm thẻ),
  `"image"` (+ `data-anim-from="left|right"`), `"fade"` (button/link); `data-parallax="4"` cho ảnh (chỉ desktop).
- Component nạp sau (CTA) dùng `data-anim-root`. Cú pháp cũ `data-animate="fade-up"` + `data-delay` vẫn dùng được.
- Không có CSS ẩn nội dung trước: nếu GSAP không tải được hoặc người dùng bật giảm chuyển động, nội dung hiển thị bình thường.
- Trang mới muốn có animation: chép 3 thẻ `<script>` GSAP ở cuối `index.html` (đặt trước `animation.js`).

## Nội dung đang chờ khách hàng cung cấp
- Logo bản SVG/AI. Hiện đang dùng PNG.
- Ảnh chính thức. Hiện dùng ảnh có sẵn trong Figma.
- Số liệu ("XX năm", "XXX công ty"...), các đoạn "Văn bản mẫu", bài viết, ngày đăng.
- Câu trả lời FAQ cho câu 2–4.
- URL Facebook / Zalo / LINE.
- File PDF giới thiệu công ty, để thay `assets/docs/company-profile.pdf`.
- Bản dịch tiếng Anh. Rà soát bản tiếng Nhật bởi người bản ngữ.
