/* ==========================================================================
   animation.js – Animation trang bằng GSAP + ScrollTrigger (+ SplitText)
   --------------------------------------------------------------------------
   GSAP 3.15.1 nạp qua CDN jsDelivr (version cố định + SRI) – xem cuối index.html.

   PROGRESSIVE ENHANCEMENT
   - KHÔNG có CSS nào ẩn nội dung từ trước. Trạng thái ban đầu (opacity 0...)
     chỉ được đặt bằng JS khi gsap + ScrollTrigger đã sẵn sàng.
   - CDN lỗi / JS lỗi / prefers-reduced-motion => không ẩn gì, nội dung hiện bình thường.
   - Mỗi phần tử chỉ chạy 1 lần. Chạy xong: xoá toàn bộ style inline mà GSAP đặt
     (trừ scale nền cho parallax trên desktop) và gắn data-anim-done.
   - Dùng opacity (không dùng visibility) => vẫn Tab tới được; phần tử nhận focus
     khi chưa chạy sẽ được hiện ngay.

   KHAI BÁO TRONG HTML
     data-anim="hero"      KV: ảnh nền thu nhỏ dần + eyebrow / tiêu đề theo dòng / lead / button
     data-anim="text"      Khối chữ: các con xuất hiện lần lượt; h1/h2 (.section-title,
                           .cta__title, [data-anim-lines]) hiện theo dòng (SplitText)
     data-anim="stagger"   Nhóm thẻ: các con xuất hiện lần lượt theo hàng (ScrollTrigger.batch)
                           tuỳ chọn: data-anim-y="40" (px) · data-anim-stagger="0.1" (giây)
     data-anim="image"     Khung ảnh mở như tấm màn + ảnh thu nhỏ dần
                           tuỳ chọn: data-anim-from="left|right"
     data-anim="fade"      Một phần tử: mờ dần + trồi lên (button, link...)
     data-parallax="4"     Ảnh trôi nhẹ ±4% theo cuộn – CHỈ desktop (>= 1025px)
     data-anim-stack       Nhóm hàng xếp chồng khi cuộn (vd: POINT 01–04 trang capabilities):
                           mỗi hàng dừng dưới header (CSS .is-stacked > * : position sticky),
                           hàng sau trượt lên che hàng trước; hàng trước thu nhỏ + mờ dần.
                           Chỉ bật khi mọi hàng vừa chiều cao màn hình (không che mất nội dung).
     data-anim-timeline    Timeline dọc (vd: HISTORY trang about): JS thêm .is-timeline, đoạn kẻ đỏ
                           chạy theo cuộn (biến CSS --history-fill trên từng dòng); chấm tới mốc
                           thì sáng lên (.is-passed), mốc vừa tới phát sáng (.is-current).
                           Chạy theo vị trí cuộn (cuộn ngược thì lùi lại), cả desktop và mobile.
     data-anim="flow"      Flow Stepper (.lp-flow: FLOW 6 LP Giải pháp + trang Dịch vụ): khi cuộn tới, từng bước lần lượt
                           Step 01 → bước cuối: vòng tròn chuyển đỏ + số đổi thành dấu tích (.is-reached), thẻ trồi lên, rồi đoạn nối
                           tô đỏ (--flow-fill 0 → 100%, xong gắn .is-filled) sang bước kế. Kết thúc: mọi bước đỏ.
                           Không JS / reduced motion: trạng thái tĩnh như Figma (bước 01 xong, nửa đoạn nối).
     data-anim-root        Gốc của component nạp bằng includes.js (vd: CTA) –
                           được khởi tạo sau khi component đã chèn vào trang
   Tương thích ngược: data-animate="fade-up|fade-in|fade-left|fade-right|zoom-in" (+ data-delay).

   KHÔNG animate trực tiếp phần tử có CSS transition transform đang dùng cho hover
   (ảnh trong card, .card): chỉ animate lớp bọc (li). Riêng .btn: tắt transition
   trong lúc chạy và trả lại ngay khi xong.
   ========================================================================== */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  var SplitText = window.SplitText;

  var DESKTOP_QUERY = '(min-width: 1025px)';
  var COMPACT_QUERY = '(max-width: 1024px)';
  var REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

  var EASE_TEXT = 'power3.out';
  var EASE_LINE = 'expo.out';
  var EASE_IMAGE = 'power4.inOut';

  var START_TEXT = 'top 85%';
  var START_ITEMS = 'top 88%';
  var START_IMAGE = 'top 80%';
  var START_FADE = 'top 90%';

  var COMPACT_FACTOR = 0.6;      // tablet/mobile: giảm quãng di chuyển còn 60%
  var PARALLAX_SCALE = 1.1;      // ảnh phóng sẵn để parallax không lộ mép
  var HERO_PARALLAX_SCALE = 1.12;
  var HERO_PARALLAX_Y = 5;       // % – nền KV trôi xuống khi cuộn qua
  var FONT_WAIT_MS = 1500;       // chờ font tối đa trước khi tách dòng
  var STACK_SCALE = 0.9;         // hàng bị che: thu nhỏ còn 90%
  var STACK_FADE = 0.7;          // ... và mờ dần (độ đậm lớp phủ trắng)
  var TIMELINE_SCAN = 0.6;       // timeline: mốc sáng khi tâm chấm vượt 60% chiều cao màn hình
  var FLOW_STEP = 0.35;           // flow stepper: thời gian mỗi bước (vòng tròn sáng + tô đoạn nối)

  var CLEAR = 'transform,opacity,visibility,transition,clipPath';

  // Thư viện không tải được => không làm gì (nội dung đã hiển thị bình thường)
  if (!gsap || !ScrollTrigger) {
    document.documentElement.setAttribute('data-anim-state', 'off');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  if (SplitText) gsap.registerPlugin(SplitText);

  /* ======================================================================
     Tiện ích
     ====================================================================== */
  var toArray = function (list) {
    return Array.prototype.slice.call(list || []);
  };

  var isDone = function (el) {
    return el.hasAttribute('data-anim-done');
  };

  var markDone = function (el) {
    el.setAttribute('data-anim-done', '');
    finishers.delete(el);
  };

  // Phần tử chưa chạy => hàm "chạy xong ngay" (dùng khi phần tử nhận focus)
  var finishers = new Map();

  var num = function (el, attr, fallback) {
    var v = parseFloat(el.getAttribute(attr));
    return isNaN(v) ? fallback : v;
  };

  var isTitle = function (el) {
    return el.matches('h1, h2, .section-title, .cta__title, [data-anim-lines]');
  };

  /** Chờ font (Be Vietnam Pro) tải xong để tách dòng đúng, tối đa FONT_WAIT_MS. */
  var whenFontsReady = function (cb) {
    if (!document.fonts || document.fonts.status === 'loaded') {
      cb();
      return;
    }
    var called = false;
    var run = function () {
      if (!called) {
        called = true;
        cb();
      }
    };
    document.fonts.ready.then(run);
    window.setTimeout(run, FONT_WAIT_MS);
  };

  /**
   * Tách tiêu đề thành từng dòng có mặt nạ (SplitText).
   * - Gỡ tạm <br> đang bị ẩn (vd: .u-br-pc trên tablet/mobile) vì SplitText luôn
   *   xuống dòng tại <br>. HTML gốc được trả lại nguyên vẹn khi restore().
   * - Mặt nạ được nới rộng bằng CSS (.split-line-mask) để không cắt dấu tiếng Việt.
   * Trả về { lines, restore } hoặc null nếu không có SplitText.
   */
  var splitLines = function (el) {
    if (!SplitText) return null;
    var originalHTML = el.innerHTML;
    toArray(el.querySelectorAll('br')).forEach(function (br) {
      if (window.getComputedStyle(br).display === 'none') br.remove();
    });
    var split;
    try {
      split = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line' });
    } catch (err) {
      el.innerHTML = originalHTML;
      return null;
    }
    return {
      lines: split.lines,
      restore: function () {
        split.revert();
        if (el.innerHTML !== originalHTML) el.innerHTML = originalHTML;
      }
    };
  };

  /** Đặt trạng thái ẩn ban đầu (chỉ gọi khi đã chắc chắn sẽ animate). */
  var hide = function (els, y) {
    if (!els.length) return; // khối chữ không có h1/h2 (vd: POINT dùng h3) => tránh cảnh báo GSAP
    gsap.set(els, { opacity: 0, y: y || 0, transition: 'none' });
  };

  /* ======================================================================
     Hiện phần tử đang ở trong màn hình đầu tiên nếu trình duyệt ĐÃ vẽ trang
     trước khi GSAP sẵn sàng (CDN chậm) – tránh nháy "hiện -> ẩn -> hiện".
     ====================================================================== */
  var pageAlreadyPainted = (function () {
    try {
      return performance.getEntriesByType('paint').some(function (e) {
        return e.name === 'first-contentful-paint';
      });
    } catch (err) {
      return false;
    }
  })();

  var inViewportNow = function (el) {
    var r = el.getBoundingClientRect();
    return r.top < window.innerHeight && r.bottom > 0;
  };

  var skipIfPainted = function (el) {
    if (pageAlreadyPainted && !isDone(el) && inViewportNow(el)) {
      markDone(el);
      return true;
    }
    return false;
  };

  /* ======================================================================
     HERO (KV)
     ====================================================================== */
  function setupHero(hero, ctx) {
    var bg = hero.querySelector('.kv__bg');
    var desktop = ctx.conditions.desktop;
    var k = desktop ? 1 : COMPACT_FACTOR;
    var baseScale = desktop ? HERO_PARALLAX_SCALE : 1;

    if (bg && !desktop) gsap.set(bg, { clearProps: 'transform' });
    if (bg && desktop) {
      gsap.set(bg, { scale: baseScale });
      gsap.to(bg, {
        yPercent: HERO_PARALLAX_Y,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    if (isDone(hero) || skipIfPainted(hero)) return;

    var eyebrow = hero.querySelector('.kv__eyebrow');
    var title = hero.querySelector('.kv__title');
    var lead = hero.querySelector('.kv__lead');
    var actions = hero.querySelector('.btn-group');
    var fades = [eyebrow, lead, actions].filter(Boolean);

    hide(fades, 16 * k);
    if (title) hide(title);
    if (bg) gsap.set(bg, { scale: baseScale + 0.1 });

    var tl = null;
    var split = null;

    var finish = function () {
      if (split) split.restore();
      gsap.set(fades.concat(title || []), { clearProps: CLEAR });
      if (bg && !desktop) gsap.set(bg, { clearProps: 'transform' });
      markDone(hero);
    };

    finishers.set(hero, function () {
      if (tl) tl.progress(1);
      else finish();
    });

    whenFontsReady(ctx.add(null, function () {
      if (isDone(hero)) return;
      tl = gsap.timeline({ onComplete: finish });
      if (bg) tl.to(bg, { scale: baseScale, duration: 1.6, ease: 'expo.out' }, 0);
      if (eyebrow) tl.to(eyebrow, { opacity: 1, y: 0, duration: 0.7, ease: EASE_TEXT }, 0.2);
      if (title) {
        split = splitLines(title);
        if (split) {
          gsap.set(title, { opacity: 1 });
          tl.from(split.lines, { yPercent: 125, opacity: 0, duration: 1.0, ease: EASE_LINE, stagger: 0.12 }, 0.35);
        } else {
          gsap.set(title, { y: 24 * k });
          tl.to(title, { opacity: 1, y: 0, duration: 1.0, ease: EASE_TEXT }, 0.35);
        }
      }
      if (lead) tl.to(lead, { opacity: 1, y: 0, duration: 0.8, ease: EASE_TEXT }, 0.75);
      if (actions) tl.to(actions, { opacity: 1, y: 0, duration: 0.7, ease: EASE_TEXT }, 0.9);
    }));
  }

  /* ======================================================================
     TEXT – các con xuất hiện lần lượt, tiêu đề hiện theo dòng
     ====================================================================== */
  function setupText(block, ctx) {
    if (isDone(block) || skipIfPainted(block)) return;
    var k = ctx.conditions.desktop ? 1 : COMPACT_FACTOR;
    var children = toArray(block.children);
    if (!children.length) return;

    var titles = children.filter(isTitle);
    var others = children.filter(function (c) { return !isTitle(c); });
    hide(others, 20 * k);
    hide(titles);

    var tl = null;
    var splits = [];

    var finish = function () {
      splits.forEach(function (s) { s.restore(); });
      gsap.set(children, { clearProps: CLEAR });
      markDone(block);
    };

    var play = ctx.add(null, function () {
      if (isDone(block) || tl) return;
      whenFontsReady(ctx.add(null, function () {
        if (isDone(block)) return;
        tl = gsap.timeline({ onComplete: finish });
        var at = 0;
        children.forEach(function (child) {
          if (isTitle(child)) {
            var split = splitLines(child);
            if (split) {
              splits.push(split);
              gsap.set(child, { opacity: 1 });
              tl.from(split.lines, { yPercent: 125, opacity: 0, duration: 0.9, ease: EASE_LINE, stagger: 0.1 }, at);
              at += 0.1 * (split.lines.length - 1) + 0.15;
              return;
            }
            gsap.set(child, { y: 24 * k });
          }
          tl.to(child, { opacity: 1, y: 0, duration: 0.8, ease: EASE_TEXT }, at);
          at += 0.12;
        });
      }));
    });

    finishers.set(block, function () {
      if (!tl) {
        finish();
        return;
      }
      tl.progress(1);
    });

    ScrollTrigger.create({ trigger: block, start: START_TEXT, once: true, onEnter: play });
  }

  /* ======================================================================
     STAGGER – nhóm thẻ, xuất hiện theo hàng
     ====================================================================== */
  function setupStagger(group, ctx) {
    var k = ctx.conditions.desktop ? 1 : COMPACT_FACTOR;
    var y = num(group, 'data-anim-y', 32) * k;
    var each = num(group, 'data-anim-stagger', 0.1);
    var items = toArray(group.children).filter(function (item) {
      return !isDone(item) && !skipIfPainted(item);
    });
    if (!items.length) return;

    hide(items, y);

    var done = function (item) {
      gsap.set(item, { clearProps: CLEAR });
      markDone(item);
    };

    items.forEach(function (item) {
      finishers.set(item, function () {
        gsap.killTweensOf(item);
        done(item);
      });
    });

    ScrollTrigger.batch(items, {
      start: START_ITEMS,
      once: true,
      onEnter: ctx.add(null, function (batch) {
        batch = batch.filter(function (item) { return !isDone(item); });
        gsap.to(batch, {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: EASE_TEXT,
          overwrite: true,
          stagger: {
            each: each,
            onComplete: function () { done(this.targets()[0]); }
          }
        });
      })
    });
  }

  /* ======================================================================
     IMAGE – khung mở như tấm màn + ảnh thu nhỏ dần
     ====================================================================== */
  function setupImage(frame, ctx) {
    var img = frame.querySelector('img');
    var fromRight = frame.getAttribute('data-anim-from') === 'right';
    var keepScale = img && img.hasAttribute('data-parallax') && ctx.conditions.desktop;
    var endScale = keepScale ? PARALLAX_SCALE : 1;

    if (isDone(frame) || skipIfPainted(frame)) {
      // Đã chạy (vd: vừa đổi breakpoint): đưa ảnh về trạng thái cuối đúng với kích thước hiện tại
      if (img) gsap.set(img, keepScale ? { scale: endScale } : { clearProps: 'transform' });
      return;
    }
    var hiddenClip = fromRight ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';

    gsap.set(frame, { clipPath: hiddenClip });
    if (img) gsap.set(img, { scale: endScale + 0.15 });

    var tl = null;
    var finish = function () {
      gsap.set(frame, { clearProps: CLEAR });
      if (img && !keepScale) gsap.set(img, { clearProps: 'transform' });
      markDone(frame);
    };

    finishers.set(frame, function () {
      if (tl) tl.progress(1);
      else {
        if (img && keepScale) gsap.set(img, { scale: endScale });
        finish();
      }
    });

    ScrollTrigger.create({
      trigger: frame,
      start: START_IMAGE,
      once: true,
      onEnter: ctx.add(null, function () {
        tl = gsap.timeline({ onComplete: finish });
        tl.to(frame, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE_IMAGE }, 0);
        if (img) tl.to(img, { scale: endScale, duration: 1.4, ease: 'expo.out' }, 0);
      })
    });
  }

  /* ======================================================================
     FADE – một phần tử (button, link)
     ====================================================================== */
  var LEGACY_PRESETS = {
    'fade-up': { y: 32 },
    'fade-in': {},
    'fade-left': { x: -32 },
    'fade-right': { x: 32 },
    'zoom-in': { scale: 0.94 }
  };

  function setupFade(el, ctx) {
    if (isDone(el) || skipIfPainted(el)) return;
    var k = ctx.conditions.desktop ? 1 : COMPACT_FACTOR;
    var legacy = LEGACY_PRESETS[el.getAttribute('data-animate')];
    var from = { opacity: 0, transition: 'none' };

    if (legacy) {
      // Không dịch ngang trên tablet/mobile (tránh tràn ngang)
      if (legacy.x) from[ctx.conditions.desktop ? 'x' : 'y'] = ctx.conditions.desktop ? legacy.x : 20 * k;
      if (legacy.y) from.y = legacy.y * k;
      if (legacy.scale) from.scale = legacy.scale;
    } else {
      from.y = num(el, 'data-anim-y', 16) * k;
    }

    gsap.set(el, from);

    var finish = function () {
      gsap.set(el, { clearProps: CLEAR });
      markDone(el);
    };

    finishers.set(el, function () {
      gsap.killTweensOf(el);
      finish();
    });

    ScrollTrigger.create({
      trigger: el,
      start: START_FADE,
      once: true,
      onEnter: ctx.add(null, function () {
        gsap.to(el, {
          opacity: 1, x: 0, y: 0, scale: 1,
          duration: 0.7,
          delay: num(el, 'data-delay', 0.1),
          ease: EASE_TEXT,
          onComplete: finish
        });
      })
    });
  }

  /* ======================================================================
     FLOW STEPPER – Step 01 → bước cuối lần lượt (data-anim="flow")
     ====================================================================== */
  function setupFlow(list, ctx) {
    if (isDone(list) || skipIfPainted(list)) return null;
    var k = ctx.conditions.desktop ? 1 : COMPACT_FACTOR;
    var steps = toArray(list.children);
    var cards = steps.map(function (step) { return step.querySelector('.lp-flow__card'); })
      .filter(Boolean);
    if (!steps.length) return null;

    var tl = null;
    var start = function () {
      list.classList.add('is-flow');
      gsap.set(cards, { opacity: 0, y: 24 * k, transition: 'none' });
    };
    var finish = function () {
      steps.forEach(function (step, i) {
        step.classList.add('is-reached');
        if (i < steps.length - 1) step.classList.add('is-filled');
      });
      gsap.set(steps, { clearProps: '--flow-fill' });
      gsap.set(cards, { clearProps: CLEAR });
      markDone(list);
    };
    // Đổi breakpoint / reduced motion khi chưa chạy xong => về trạng thái tĩnh (Figma)
    var cleanup = function () {
      if (isDone(list)) return;
      if (tl) tl.kill();
      list.classList.remove('is-flow');
      steps.forEach(function (step) { step.classList.remove('is-reached', 'is-filled'); });
      gsap.set(steps, { clearProps: '--flow-fill' });
      gsap.set(cards, { clearProps: CLEAR });
      finishers.delete(list);
    };

    start();

    finishers.set(list, function () {
      if (tl) tl.kill();
      finish();
    });

    ScrollTrigger.create({
      trigger: list,
      start: START_IMAGE,
      once: true,
      onEnter: ctx.add(null, function () {
        tl = gsap.timeline({ onComplete: finish });
        steps.forEach(function (step, i) {
          var at = i * FLOW_STEP;
          tl.call(function () { step.classList.add('is-reached'); }, null, at);
          tl.fromTo(step.querySelector('.lp-flow__node'), { scale: 0.8 },
            { scale: 1, duration: 0.4, ease: 'back.out(2.5)', clearProps: 'transform' }, at);
          if (cards[i]) {
            tl.to(cards[i], { opacity: 1, y: 0, duration: 0.5, ease: EASE_TEXT }, at);
          }
          if (i < steps.length - 1) {
            tl.fromTo(step, { '--flow-fill': '0%' },
              { '--flow-fill': '100%', duration: FLOW_STEP - 0.05, ease: 'power1.inOut' }, at + 0.05);
          }
        });
      })
    });

    return cleanup;
  }

  /* ======================================================================
     PARALLAX – chỉ desktop
     ====================================================================== */
  function setupParallax(img) {
    var amount = num(img, 'data-parallax', 4);
    var frame = img.parentElement;
    // Ảnh nằm trong khối data-anim="image": scale do setupImage đảm nhận
    if (!img.closest('[data-anim="image"]')) gsap.set(img, { scale: PARALLAX_SCALE });
    gsap.fromTo(img, { yPercent: -amount }, {
      yPercent: amount,
      ease: 'none',
      scrollTrigger: { trigger: frame, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  }

  /* ======================================================================
     STACK – các hàng xếp chồng khi cuộn
     Trả về hàm dọn dẹp (gỡ .is-stacked) khi đổi breakpoint / bật reduced motion.
     ====================================================================== */
  function setupStack(list) {
    var items = toArray(list.children);
    if (items.length < 2) return null;

    list.classList.add('is-stacked');
    var cleanup = function () { list.classList.remove('is-stacked'); };

    // Vị trí dừng (top của sticky) lấy từ CSS => khoảng trống còn lại dưới header
    var top = parseFloat(getComputedStyle(items[0]).top) || 0;
    var room = window.innerHeight - top;
    var fits = items.every(function (item) { return item.offsetHeight <= room; });
    if (!fits) {
      cleanup();
      return null;
    }

    items.slice(0, -1).forEach(function (item, i) {
      var next = items[i + 1];
      gsap.set(item, { transformOrigin: '50% 0%', '--stack-fade': 0 });
      gsap.timeline({
        scrollTrigger: {
          trigger: next,
          // từ lúc hàng sau chạm đáy hàng đang dừng -> tới lúc nó dừng đúng chỗ
          start: function () { return 'top ' + (top + item.offsetHeight) + 'px'; },
          end: 'top ' + top + 'px',
          scrub: true
        }
      })
        // Mờ bằng lớp phủ trắng (::after, biến --stack-fade) thay vì opacity của hàng:
        // nền hàng luôn đục để che kín hàng nằm dưới, và không đụng opacity/clip-path
        // mà animation text/image của các phần tử con đang dùng
        .to(item, { scale: STACK_SCALE, '--stack-fade': STACK_FADE, ease: 'none' }, 0);
    });
    return cleanup;
  }

  /* ======================================================================
     TIMELINE – đoạn kẻ đỏ chạy theo cuộn, chấm sáng khi tới mốc
     Mỗi dòng có đoạn kẻ riêng (dòng đầu từ tâm chấm, dòng cuối tới tâm chấm,
     chiều cao dòng có thể khác nhau khi chữ xuống dòng) => tính theo toạ độ thật.
     Trả về hàm dọn dẹp khi đổi breakpoint / bật reduced motion.
     ====================================================================== */
  function setupTimeline(list) {
    var items = toArray(list.children).filter(function (item) {
      return item.querySelector('.history__dot, [data-timeline-dot]');
    });
    if (!items.length) return null;

    var current = null;
    var update = function () {
      var scan = window.innerHeight * TIMELINE_SCAN;
      var last = items.length - 1;
      var reached = null;
      items.forEach(function (item, i) {
        var rect = item.getBoundingClientRect();
        var mid = rect.top + rect.height / 2;
        var segTop = i === 0 ? mid : rect.top;
        var segBottom = i === last ? mid : rect.bottom;
        var span = segBottom - segTop;
        var fill = span > 0 ? (scan - segTop) / span : (scan >= segTop ? 1 : 0);
        item.style.setProperty('--history-fill', Math.min(1, Math.max(0, fill)).toFixed(4));
        var passed = scan >= mid;
        item.classList.toggle('is-passed', passed);
        if (passed) reached = item;
      });
      if (reached !== current) {
        if (current) current.classList.remove('is-current');
        if (reached) reached.classList.add('is-current');
        current = reached;
      }
    };

    list.classList.add('is-timeline');
    ScrollTrigger.create({
      trigger: list,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: update,
      onRefresh: update
    });
    update();

    return function () {
      list.classList.remove('is-timeline');
      items.forEach(function (item) {
        item.classList.remove('is-passed', 'is-current');
        item.style.removeProperty('--history-fill');
      });
    };
  }

  /* ======================================================================
     Khởi tạo theo phạm vi (trang hoặc component nạp sau)
     ====================================================================== */
  function within(root, selector, inIncludeRoot) {
    var list = toArray(root.querySelectorAll(selector));
    if (root.matches && root.matches(selector)) list.unshift(root);
    return list.filter(function (el) {
      var owner = el.closest('[data-anim-root]');
      return inIncludeRoot ? owner === root : !owner;
    });
  }

  function setupScope(root, isIncludeRoot) {
    var mm = gsap.matchMedia();
    // matchMedia chạy khi BẤT KỲ điều kiện nào khớp => desktop + compact phủ mọi độ rộng
    mm.add({ desktop: DESKTOP_QUERY, compact: COMPACT_QUERY, reduce: REDUCED_QUERY }, function (ctx) {
      if (ctx.conditions.reduce) return;
      var cleanups = [];
      try {
        within(root, '[data-anim="hero"]', isIncludeRoot).forEach(function (el) { setupHero(el, ctx); });
        within(root, '[data-anim="text"]', isIncludeRoot).forEach(function (el) { setupText(el, ctx); });
        within(root, '[data-anim="stagger"]', isIncludeRoot).forEach(function (el) { setupStagger(el, ctx); });
        within(root, '[data-anim="image"]', isIncludeRoot).forEach(function (el) { setupImage(el, ctx); });
        within(root, '[data-anim="fade"], [data-animate]', isIncludeRoot).forEach(function (el) { setupFade(el, ctx); });
        if (ctx.conditions.desktop) {
          within(root, '[data-parallax]', isIncludeRoot).forEach(setupParallax);
        }
        within(root, '[data-anim-stack]', isIncludeRoot).forEach(function (el) {
          var cleanup = setupStack(el);
          if (cleanup) cleanups.push(cleanup);
        });
        within(root, '[data-anim="flow"]', isIncludeRoot).forEach(function (el) {
          var cleanup = setupFlow(el, ctx);
          if (cleanup) cleanups.push(cleanup);
        });
        within(root, '[data-anim-timeline]', isIncludeRoot).forEach(function (el) {
          var cleanup = setupTimeline(el);
          if (cleanup) cleanups.push(cleanup);
        });
      } catch (err) {
        // Lỗi bất ngờ: hiện toàn bộ nội dung, không để trang bị trắng
        console.error('[animation]', err);
        cleanups.forEach(function (fn) { fn(); });
        revealAll();
      }
      // gsap.matchMedia gọi hàm này khi điều kiện đổi (tween đã được tự revert)
      return function () {
        cleanups.forEach(function (fn) { fn(); });
      };
    });
    return mm;
  }

  /** Hiện ngay mọi phần tử chưa chạy (an toàn khi có lỗi). */
  function revealAll() {
    finishers.forEach(function (finishNow) {
      try { finishNow(); } catch (e) { /* bỏ qua */ }
    });
    finishers.clear();
    gsap.set('[data-anim], [data-anim] > *, [data-animate]', { clearProps: CLEAR });
  }

  // Phần tử chưa chạy mà nhận focus (Tab) => hiện ngay
  document.addEventListener('focusin', function (e) {
    var node = e.target;
    while (node && node !== document) {
      var finishNow = finishers.get(node);
      if (finishNow) finishNow();
      node = node.parentNode;
    }
  });

  // In trang: hiện mọi thứ
  window.addEventListener('beforeprint', revealAll);

  /* ---------- Chạy ----------
     1. Nội dung có sẵn trong trang: khởi tạo NGAY (trước khi trình duyệt vẽ nếu kịp).
     2. Component nạp sau (CTA...): khởi tạo trong onIncludesReady, rồi refresh vị trí. */
  setupScope(document, false);
  document.documentElement.setAttribute('data-anim-state', pageAlreadyPainted ? 'ready-late' : 'ready');

  if (typeof window.onIncludesReady === 'function') {
    window.onIncludesReady(function () {
      toArray(document.querySelectorAll('[data-anim-root]')).forEach(function (root) {
        setupScope(root, true);
      });
      ScrollTrigger.refresh();
    });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
})();
