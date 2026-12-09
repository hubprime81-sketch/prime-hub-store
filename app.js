/* برايم هب — متجر: منطق الصفحات والسلة والطلب على واتساب */
(function () {
  'use strict';

  var CART_KEY = 'ph_cart_v1';
  var PAGE = document.body.getAttribute('data-page') || '';
  var STORE = null;
  var WA_FALLBACK = '201026823510';

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) { return Number(n).toLocaleString('en-US') + ' ج.م'; }

  /* ---------- السلة ---------- */
  function readCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var c = raw ? JSON.parse(raw) : {};
      return (c && typeof c === 'object') ? c : {};
    } catch (e) { return {}; }
  }
  function writeCart(c) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {}
    updateBadge(c);
  }
  function cartCount(c) {
    var cart = c || readCart();
    return Object.keys(cart).reduce(function (a, k) { return a + (Number(cart[k]) || 0); }, 0);
  }
  function addItem(id, qty) {
    var c = readCart();
    c[id] = (Number(c[id]) || 0) + (qty || 1);
    writeCart(c);
  }
  function setItem(id, qty) {
    var c = readCart();
    if (qty <= 0) { delete c[id]; } else { c[id] = qty; }
    writeCart(c);
  }
  function clearCart() { writeCart({}); }
  function updateBadge(c) {
    var el = $('#cartCount');
    if (!el) { return; }
    var n = cartCount(c);
    el.textContent = n;
    el.hidden = n === 0;
  }

  /* ---------- البيانات ---------- */
  function loadStore() {
    return fetch('products.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) { throw new Error('HTTP ' + r.status); }
      return r.json();
    });
  }
  function products() { return (STORE && STORE.products) || []; }
  function byId(id) {
    var list = products();
    for (var i = 0; i < list.length; i++) { if (list[i].id === id) { return list[i]; } }
    return null;
  }
  function waNumber() { return (STORE && STORE.store && STORE.store.whatsapp) || WA_FALLBACK; }
  function waLink(text) {
    return 'https://wa.me/' + waNumber() + '?text=' + encodeURIComponent(text);
  }
  function waGeneral() {
    return waLink('السلام عليكم، عايز أستفسر عن منتجات متجر برايم هب.');
  }

  /* ---------- أيقونات ---------- */
  var ICONS = {
    helmet: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 30a13 13 0 0 1 26 0"/><path d="M6 30h36"/><path d="M8 35h9"/><path d="M31 35h9"/><path d="M24 17v-5"/><path d="M19.5 17h9"/></svg>',
    jacket: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 9l7 4 7-4 7 6-4.5 5V39H14.5V20L10 15z"/><path d="M24 13v26"/><path d="M18.5 24h3"/><path d="M26.5 24h3"/></svg>',
    gloves: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 27V15a2.6 2.6 0 0 1 5.2 0v9"/><path d="M21.2 23V13a2.6 2.6 0 0 1 5.2 0v10"/><path d="M26.4 23v-8a2.6 2.6 0 0 1 5.2 0v12"/><path d="M31.6 27v-3a2.6 2.6 0 0 1 5.2 0v9c0 6.6-4.4 11-10.6 11s-10.6-4.4-10.6-11v-6"/></svg>',
    tape: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="18" width="23" height="19" rx="3"/><path d="M5 26h23"/><path d="M13 18v19"/><circle cx="34" cy="17" r="7.5"/><circle cx="34" cy="17" r="2.6"/></svg>',
    extinguisher: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="18" y="16" width="12" height="24" rx="5"/><path d="M24 16v-4"/><path d="M20.5 12h7"/><path d="M24 12l7-4"/><path d="M18 25h12"/><path d="M30 20h4"/></svg>',
    bag: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 17h32v21a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z"/><path d="M18 17v-3.5a6 6 0 0 1 12 0V17"/><path d="M8 26h32"/><path d="M20 26v4h8v-4"/></svg>',
    vest: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 10l6 3 6-3 6 5-3 5v19H15V20l-3-5z"/><path d="M18 24h12"/><path d="M18 30h12"/><path d="M24 13v25"/></svg>',
    aid: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="14" width="32" height="24" rx="5"/><path d="M18 14v-3a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3"/><path d="M24 21v10"/><path d="M19 26h10"/></svg>',
    box: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M24 7l16 8v18l-16 8-16-8V15z"/><path d="M8 15l16 8 16-8"/><path d="M24 23v18"/></svg>'
  };
  function iconFor(name) { return ICONS[name] || ICONS.box; }
  function thumbHTML(p) {
    if (p.image) { return '<div class="thumb"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" loading="lazy"></div>'; }
    return '<div class="thumb">' + iconFor(p.icon) + '</div>';
  }

  /* ---------- تنبيه ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------- الرئيسية ---------- */
  function renderHome() {
    var grid = $('#productGrid');
    var chips = $('#chips');
    if (!grid) { return; }
    var cats = ['الكل'];
    products().forEach(function (p) {
      if (p.category && cats.indexOf(p.category) === -1) { cats.push(p.category); }
    });
    if (chips) {
      chips.innerHTML = cats.map(function (c, i) {
        return '<button class="chip" type="button" data-cat="' + esc(c) + '" aria-pressed="' + (i === 0) + '">' + esc(c) + '</button>';
      }).join('');
      chips.addEventListener('click', function (e) {
        var b = e.target.closest('.chip');
        if (!b) { return; }
        $$('.chip', chips).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        paintGrid(b.getAttribute('data-cat'));
      });
    }
    paintGrid('الكل');
    grid.removeAttribute('aria-busy');

    function paintGrid(cat) {
      var list = products().filter(function (p) { return cat === 'الكل' || p.category === cat; });
      grid.innerHTML = list.map(function (p) {
        var href = 'product.html?id=' + encodeURIComponent(p.id);
        return '' +
          '<div class="card p-card">' +
            '<a class="thumb-link" href="' + href + '" aria-label="' + esc(p.name) + '">' + thumbHTML(p) + '</a>' +
            '<div class="p-body">' +
              '<span class="p-cat">' + esc(p.category || '') + '</span>' +
              '<h3 class="p-name"><a href="' + href + '">' + esc(p.name) + '</a></h3>' +
              '<p class="p-short">' + esc(p.short || '') + '</p>' +
              '<div class="p-foot">' +
                '<span class="price">' + money(p.price) + ' <small>/ ' + esc(p.unit || 'القطعة') + '</small></span>' +
                '<button class="icon-btn" type="button" data-add="' + esc(p.id) + '" aria-label="أضف ' + esc(p.name) + ' للسلة">' +
                  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      }).join('');
    }

    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-add]');
      if (!btn) { return; }
      e.preventDefault();
      e.stopPropagation();
      addItem(btn.getAttribute('data-add'), 1);
      toast('تمت الإضافة للسلة');
    });
  }

  /* ---------- صفحة المنتج ---------- */
  function renderProduct() {
    var host = $('#productView');
    if (!host) { return; }
    var id = new URLSearchParams(location.search).get('id');
    var p = id ? byId(id) : null;
    if (!p) {
      host.innerHTML = '';
      var nf = $('#notFound');
      if (nf) { nf.hidden = false; }
      return;
    }
    var demo = isDemo();
    document.title = p.name + ' | متجر برايم هب';
    var qty = 1;
    var orderCta = demo
      ? '<span class="btn btn-line is-demo" role="note">الطلب مش مفعّل — معاينة</span>'
      : '<a class="btn btn-gold" id="waBtn" href="#" target="_blank" rel="noopener">اطلب على واتساب</a>';
    var noteText = demo
      ? 'دي نسخة معاينة للمتجر: تقدر تجرّب السلة وإتمام الطلب، بس مفيش أي طلب بيتبعت ولا بيتم تنفيذه.'
      : 'الطلب بيتبعت على واتساب للتأكيد. السعر النهائي والتوصيل بيتفق عليهم معاك قبل التنفيذ.';
    host.innerHTML = '' +
      '<div class="pd-thumb">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" style="width:100%;height:100%;object-fit:cover">' : '<div class="thumb" style="height:100%">' + iconFor(p.icon) + '</div>') + '</div>' +
      '<div class="pd-info">' +
        '<span class="pd-cat">' + esc(p.category || '') + '</span>' +
        '<h1 class="pd-name">' + esc(p.name) + '</h1>' +
        '<p class="pd-price">' + money(p.price) + ' <small>/ ' + esc(p.unit || 'القطعة') + '</small></p>' +
        '<p class="pd-desc">' + esc(p.desc || p.short || '') + '</p>' +
        (p.bullets && p.bullets.length ? '<ul class="pd-bullets">' + p.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="qty" role="group" aria-label="الكمية">' +
          '<button type="button" id="qtyMinus" aria-label="قلل الكمية">−</button>' +
          '<output id="qtyOut" aria-live="polite">1</output>' +
          '<button type="button" id="qtyPlus" aria-label="زود الكمية">+</button>' +
        '</div>' +
        '<div class="buy-row">' +
          '<button class="btn btn-navy" type="button" id="addBtn">أضف للسلة</button>' +
          orderCta +
        '</div>' +
        '<p class="pd-note"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="flex:0 0 auto;margin-top:3px"><circle cx="12" cy="12" r="9"/><path d="M12 8v.01M11 12h1v5h1"/></svg>' +
        noteText + '</p>' +
      '</div>';

    var out = $('#qtyOut');
    var minus = $('#qtyMinus');
    var plus = $('#qtyPlus');
    var wa = $('#waBtn');

    function refresh() {
      out.textContent = qty;
      minus.disabled = qty <= 1;
      if (wa) {
        wa.setAttribute('href', waLink(
          'السلام عليكم، عايز أطلب من متجر برايم هب:\n' +
          '• ' + p.name + ' × ' + qty + ' = ' + money(p.price * qty) + '\n' +
          'ياريت تأكدولي السعر والتوصيل.'
        ));
      }
    }
    minus.addEventListener('click', function () { if (qty > 1) { qty--; refresh(); } });
    plus.addEventListener('click', function () { if (qty < 99) { qty++; refresh(); } });
    $('#addBtn').addEventListener('click', function () {
      addItem(p.id, qty);
      toast('تمت إضافة ' + qty + ' للسلة');
    });
    refresh();
  }

  /* ---------- السلة ---------- */
  function cartItems() {
    var c = readCart();
    return Object.keys(c).map(function (id) {
      var p = byId(id);
      return p ? { p: p, qty: Number(c[id]) || 0 } : null;
    }).filter(Boolean);
  }
  function cartTotal(items) {
    return items.reduce(function (a, it) { return a + it.p.price * it.qty; }, 0);
  }

  function renderCart() {
    var host = $('#cartView');
    if (!host) { return; }
    var items = cartItems();
    if (!items.length) {
      host.innerHTML = '' +
        '<div class="empty">' +
          '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9h5l5 24h22l4-16H14"/><circle cx="19" cy="40" r="2.5"/><circle cx="34" cy="40" r="2.5"/></svg>' +
          '<p>السلة فاضية لسه. اختار اللي محتاجه من المنتجات.</p>' +
          '<a class="btn btn-navy" href="index.html#products">اتفرج على المنتجات</a>' +
        '</div>';
      return;
    }
    host.innerHTML = '' +
      '<div class="cart-list">' + items.map(function (it) {
        return '' +
          '<div class="cart-row" data-id="' + esc(it.p.id) + '">' +
            thumbHTML(it.p).replace('class="thumb"', 'class="thumb"') +
            '<div>' +
              '<div class="cr-name">' + esc(it.p.name) + '</div>' +
              '<div class="cr-meta">' + money(it.p.price) + ' × ' + it.qty + ' = ' + money(it.p.price * it.qty) + '</div>' +
              '<div class="qty" style="margin-top:6px">' +
                '<button type="button" data-step="-1" aria-label="قلل">−</button>' +
                '<output>' + it.qty + '</output>' +
                '<button type="button" data-step="1" aria-label="زود">+</button>' +
              '</div>' +
            '</div>' +
            '<div class="cr-side">' +
              '<span class="price">' + money(it.p.price * it.qty) + '</span>' +
              '<button class="rm" type="button" data-rm="' + esc(it.p.id) + '">امسح</button>' +
            '</div>' +
          '</div>';
      }).join('') + '</div>' +
      '<div class="card summary">' +
        '<div class="sum-row"><span>عدد القطع</span><span>' + items.reduce(function (a, it) { return a + it.qty; }, 0) + '</span></div>' +
        '<div class="sum-row"><span>التوصيل</span><span>بيتفق عليه على واتساب</span></div>' +
        '<div class="sum-row total"><span>الإجمالي</span><span>' + money(cartTotal(items)) + '</span></div>' +
        '<a class="btn btn-gold btn-block" href="checkout.html">إتمام الطلب</a>' +
        '<a class="btn btn-line btn-block" href="index.html#products">كمّل تسوق</a>' +
      '</div>';

  }

  /* ---------- إتمام الطلب ---------- */
  var AR_DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9', '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };
  function normDigits(s) {
    return String(s || '').replace(/[٠-٩۰-۹]/g, function (d) { return AR_DIGITS[d] || d; }).replace(/[\s\-().]/g, '');
  }

  function renderCheckout() {
    var form = $('#checkoutForm');
    var sum = $('#orderSummary');
    if (!form || !sum) { return; }
    var demo = isDemo();
    var items = cartItems();
    if (!items.length) {
      form.hidden = true;
      sum.innerHTML = '<p class="pd-desc">السلة فاضية. اختار منتج الأول وبعدها ارجع لإتمام الطلب.</p><a class="btn btn-navy btn-block" href="index.html#products">اتفرج على المنتجات</a>';
      return;
    }
    sum.innerHTML = '' +
      '<h2 style="font-size:16px;font-weight:800">ملخص الطلب</h2>' +
      items.map(function (it) {
        return '<div class="sum-row"><span>' + esc(it.p.name) + ' × ' + it.qty + '</span><span>' + money(it.p.price * it.qty) + '</span></div>';
      }).join('') +
      '<div class="sum-row"><span>التوصيل</span><span>بيتفق عليه على واتساب</span></div>' +
      '<div class="sum-row total"><span>الإجمالي</span><span>' + money(cartTotal(items)) + '</span></div>';

    var submitBtn = form.querySelector('button[type=submit]');
    var hint = form.querySelector('.form-hint');
    if (demo) {
      if (submitBtn) { submitBtn.textContent = 'معاينة الطلب (مش بيتبعت)'; }
      if (hint) { hint.textContent = 'دي نسخة معاينة: الزرار بيعرض شكل الرسالة اللي كانت هتتبعت على واتساب برايم هب، ومش بيبعت أي حاجة لأي حد.'; }
    }

    var fields = {
      name: { el: $('#cName'), test: function (v) { return v.trim().length >= 3; }, msg: 'اكتب الاسم بالكامل (٣ حروف على الأقل).' },
      phone: { el: $('#cPhone'), test: function (v) { return /^01[0125]\d{8}$/.test(normDigits(v)); }, msg: 'اكتب رقم موبايل مصري صحيح: ١١ رقم بيبدأ بـ 01.' },
      address: { el: $('#cAddress'), test: function (v) { return v.trim().length >= 10; }, msg: 'اكتب العنوان بالتفصيل: المحافظة، المدينة، الشارع، رقم العقار.' }
    };

    function showErr(key, on) {
      var box = $('.err[data-for="' + key + '"]');
      fields[key].el.setAttribute('aria-invalid', on ? 'true' : 'false');
      if (box) { box.hidden = !on; box.textContent = on ? fields[key].msg : ''; }
    }
    Object.keys(fields).forEach(function (k) {
      fields[k].el.addEventListener('input', function () {
        if (fields[k].test(fields[k].el.value)) { showErr(k, false); }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = null;
      Object.keys(fields).forEach(function (k) {
        var ok = fields[k].test(fields[k].el.value);
        showErr(k, !ok);
        if (!ok && !bad) { bad = fields[k].el; }
      });
      if (bad) { bad.focus(); return; }

      var name = fields.name.el.value.trim();
      var phone = normDigits(fields.phone.el.value);
      var address = fields.address.el.value.trim();
      var notes = ($('#cNotes').value || '').trim();
      var ref = 'PH-' + Date.now().toString(36).toUpperCase().slice(-6);

      var lines = [
        'طلب جديد — متجر برايم هب',
        'رقم الطلب: ' + ref,
        '',
        'الاسم: ' + name,
        'الموبايل: ' + phone,
        'العنوان: ' + address
      ];
      if (notes) { lines.push('ملاحظات: ' + notes); }
      lines.push('', 'الطلب:');
      items.forEach(function (it) {
        lines.push('• ' + it.p.name + ' × ' + it.qty + ' = ' + money(it.p.price * it.qty));
      });
      lines.push('', 'الإجمالي: ' + money(cartTotal(items)));
      var text = lines.join('\n');
      var link = waLink(text);

      if (!demo) {
        var a = document.createElement('a');
        a.href = link;
        a.target = '_blank';
        a.rel = 'noopener';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () { a.remove(); }, 1000);
      }

      clearCart();
      form.hidden = true;
      var grid = document.querySelector('.checkout-grid');
      if (grid) { grid.hidden = true; }
      var panel = $('#sentPanel');
      if (panel) {
        panel.hidden = false;
        if (demo) {
          panel.innerHTML = '' +
            '<h2>معاينة الطلب — مفيش أي رسالة اتبعتت</h2>' +
            '<p class="ref">دي معاينة لشكل الرسالة اللي كانت هتتبعت على واتساب برايم هب. رقم المعاينة: <strong>' + esc(ref) + '</strong> · الإجمالي: <strong>' + money(cartTotal(items)) + '</strong></p>' +
            '<p class="pd-desc">الطلب مش مفعّل في النسخة دي، ومفيش أي حاجة وصلت لحد. لما المتجر الحقيقي ينشر، نفس الزرار هيبعت الطلب على واتساب برايم هب.</p>' +
            '<pre id="sentText">' + esc(text) + '</pre>' +
            '<a class="btn btn-line btn-block" href="index.html#products">ارجع للمنتجات</a>';
        } else {
          panel.innerHTML = '' +
            '<h2>الطلب اتجهز — كمّل على واتساب</h2>' +
            '<p class="ref">رقم الطلب: <strong>' + esc(ref) + '</strong> · الإجمالي: <strong>' + money(cartTotal(items)) + '</strong></p>' +
            '<p class="pd-desc">لو واتساب مفتحش لوحده، اضغط الزرار ده وابعت الرسالة اللي تحت زي ما هي.</p>' +
            '<a class="btn btn-gold btn-block" href="' + esc(link) + '" target="_blank" rel="noopener">افتح واتساب وابعت الطلب</a>' +
            '<pre id="sentText">' + esc(text) + '</pre>' +
            '<a class="btn btn-line btn-block" href="index.html#products">اطلب حاجة تانية</a>';
        }
        panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      toast(demo ? 'دي معاينة — مفيش رسالة اتبعتت' : 'الطلب اتجهز للواتساب');
    });
  }

  /* ---------- تشغيل ---------- */
  function isDemo() { return !!(STORE && STORE.store && STORE.store.demo); }

  function setGeneralWaLinks() {
    var demo = isDemo();
    $$('.js-wa').forEach(function (a) {
      if (demo) {
        a.removeAttribute('href');
        a.removeAttribute('target');
        a.setAttribute('aria-disabled', 'true');
        a.classList.add('is-demo');
        a.setAttribute('title', 'نسخة معاينة — الطلب مش مفعّل');
        if (a.textContent.indexOf('(معاينة)') === -1) {
          a.textContent = a.textContent.trim() + ' (معاينة)';
        }
      } else {
        a.setAttribute('href', waGeneral());
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });
  }

  function fail(err) {
    var msg = 'مش قادرين نحمّل المنتجات دلوقتي. جرّب تحدّث الصفحة، أو كلّمنا على واتساب.';
    $$('#productGrid,#cartView,#productView').forEach(function (el) {
      el.innerHTML = '';
      el.removeAttribute('aria-busy');
    });
    var le = $('#loadError');
    if (le) { le.hidden = false; le.textContent = msg; }
    else { toast(msg); }
    console.error(err);
  }

  function bindCartActions() {
    document.addEventListener('click', function (e) {
      var stepBtn = e.target.closest('[data-step]');
      if (stepBtn) {
        var row = stepBtn.closest('.cart-row');
        var id = row.getAttribute('data-id');
        var cur = readCart()[id] || 0;
        setItem(id, cur + Number(stepBtn.getAttribute('data-step')));
        renderCart();
        return;
      }
      var rm = e.target.closest('[data-rm]');
      if (rm) {
        setItem(rm.getAttribute('data-rm'), 0);
        toast('اتمسح من السلة');
        renderCart();
      }
    });
  }

  function init() {
    updateBadge();
    if (PAGE === 'cart') { bindCartActions(); }
    loadStore().then(function (data) {
      STORE = data;
      setGeneralWaLinks();
      if (PAGE === 'home') { renderHome(); }
      if (PAGE === 'product') { renderProduct(); }
      if (PAGE === 'cart') { renderCart(); }
      if (PAGE === 'checkout') { renderCheckout(); }
    }).catch(fail);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
