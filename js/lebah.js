/* Lebah interaktif untuk halaman landing (login).
 * - Kursor bergerak  : lebah mengikuti dengan sedikit tertinggal (seperti terbang malas).
 * - Kursor berhenti  : lebah menghampiri lokasi kursor, lalu mengitarinya sambil melayang.
 * - Belum ada kursor : lebah terbang berkeliling di sekitar kartu login (juga di layar sentuh).
 * Hormati "kurangi gerakan" (prefers-reduced-motion): lebah ditampilkan diam. Berhenti otomatis saat halaman login hilang. */
(function (W) {
  'use strict';
  var el = null, raf = 0, jalan = false, dibersihkan = [];
  var S = { x: -80, y: 160, vx: 0, vy: 0, dir: 1, halus: { x: 0, y: 0 }, kursor: { x: 0, y: 0, ada: false, t: 0 }, t0: 0, last: 0 };
  var UKURAN = 56;

  function gambarSvg() {
    return '<svg viewBox="0 0 64 64" width="' + UKURAN + '" height="' + UKURAN + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="lb-badan"><ellipse cx="29" cy="37" rx="17" ry="12.5"/></clipPath></defs>' +
      '<g class="lb-sayap lb-s1"><ellipse cx="27" cy="21" rx="9" ry="14" fill="#DCEEFF" fill-opacity=".85" stroke="#8DB6E6" stroke-width="1.4" transform="rotate(-18 27 29)"/></g>' +
      '<g class="lb-sayap lb-s2"><ellipse cx="36" cy="20" rx="8" ry="13" fill="#EAF5FF" fill-opacity=".8" stroke="#8DB6E6" stroke-width="1.4" transform="rotate(14 36 29)"/></g>' +
      '<polygon points="14,33.5 4,37 14,40.5" fill="#2B2118"/>' +
      '<ellipse cx="29" cy="37" rx="17" ry="12.5" fill="#FFC93C"/>' +
      '<g clip-path="url(#lb-badan)" fill="#2B2118"><rect x="19" y="20" width="5.5" height="34"/><rect x="29" y="20" width="5.5" height="34"/><rect x="39" y="20" width="5.5" height="34"/></g>' +
      '<ellipse cx="29" cy="37" rx="17" ry="12.5" fill="none" stroke="#2B2118" stroke-width="1.6"/>' +
      '<path d="M22 49l-2 5M30 50l0 6M38 49l2 5" stroke="#2B2118" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M50 28c-1-5 1-9 5-11M46 28c-2-5-1-9 1-12" stroke="#2B2118" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="55.5" cy="16.5" r="2" fill="#2B2118"/><circle cx="47.5" cy="15.5" r="2" fill="#2B2118"/>' +
      '<circle cx="49" cy="36" r="10" fill="#3A2A1E"/><circle cx="52.5" cy="33" r="3.6" fill="#fff"/><circle cx="53.4" cy="33.2" r="1.8" fill="#111"/><circle cx="53.9" cy="32.6" r=".6" fill="#fff"/>' +
      '<path d="M50.5 40.5q3 2.2 5.5 0" stroke="#FFC93C" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="46.5" cy="39" r="2" fill="#FF9F9F" fill-opacity=".8"/></svg>';
  }
  function pasang(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); dibersihkan.push(function () { target.removeEventListener(ev, fn, opt); }); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function geser(x, y) { return 'translate3d(' + (x - UKURAN / 2).toFixed(1) + 'px,' + (y - UKURAN / 2).toFixed(1) + 'px,0)'; }

  function bingkai(now) {
    if (!jalan) return;
    if (!el || !document.body.contains(el)) return Lebah.henti();
    var dt = Math.min(3, (now - (S.last || now)) / 16.67); S.last = now; if (!S.t0) S.t0 = now;
    var k = S.kursor, vw = W.innerWidth, vh = W.innerHeight, tx, ty, kuat, diam = now - k.t > 380;
    if (!k.ada) {                                           // berkeliling di sekitar kartu login
      tx = vw * 0.5 + Math.cos(now / 1900) * vw * 0.26; ty = vh * 0.46 + Math.sin(now / 1350) * vh * 0.24; kuat = 0.012;
    } else if (!diam) {                                     // kursor bergerak → ikuti dengan tertinggal
      S.halus.x += (k.x - S.halus.x) * 0.06 * dt; S.halus.y += (k.y - S.halus.y) * 0.06 * dt;
      tx = S.halus.x + Math.cos(now / 210) * 12; ty = S.halus.y + Math.sin(now / 170) * 9 - 8; kuat = 0.022;
    } else {                                                // kursor berhenti → hampiri lalu kitari
      var jarak = Math.hypot(k.x - S.x, k.y - S.y), r = jarak < 70 ? 17 : 0; S.halus.x = S.x; S.halus.y = S.y;
      tx = k.x + Math.cos(now / 300) * r; ty = k.y - 10 + Math.sin(now / 230) * r * 0.55; kuat = 0.05;
    }
    S.vx = (S.vx + (tx - S.x) * kuat * dt) * Math.pow(0.86, dt); S.vy = (S.vy + (ty - S.y) * kuat * dt) * Math.pow(0.86, dt);
    var v = Math.hypot(S.vx, S.vy), maks = 26; if (v > maks) { S.vx *= maks / v; S.vy *= maks / v; v = maks; }
    S.x += S.vx * dt; S.y += S.vy * dt;
    if (Math.abs(S.vx) > 0.7) S.dir = S.vx > 0 ? 1 : -1;
    var sudut = clamp(Math.abs(S.vx) * 0.7 + S.vy * 0.9, -26, 26), melayang = Math.sin(now / 95) * 1.8;
    el.style.transform = geser(S.x, S.y + melayang) + ' scale(' + S.dir + ',1) rotate(' + sudut.toFixed(1) + 'deg)';
    el.classList.toggle('lb-ngebut', v > 5);
    raf = requestAnimationFrame(bingkai);
  }

  var Lebah = W.Lebah = {
    mulai: function () {
      if (jalan || el) return;
      var diam = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el = document.createElement('div'); el.id = 'lebah'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = gambarSvg(); document.body.appendChild(el);
      if (diam) { el.classList.add('lb-diam'); el.style.transform = geser(W.innerWidth * 0.5 + 250, W.innerHeight * 0.3); return; }
      jalan = true; S.x = -70; S.y = W.innerHeight * 0.3; S.vx = 6; S.vy = 0; S.last = 0; S.t0 = 0; S.kursor = { x: 0, y: 0, ada: false, t: 0 }; S.halus = { x: S.x, y: S.y };
      var gerak = function (e) { if (e.pointerType === 'mouse' && e.buttons === undefined) return; var k = S.kursor; if (!k.ada) { S.halus.x = e.clientX; S.halus.y = e.clientY; } k.x = e.clientX; k.y = e.clientY; k.ada = true; k.t = performance.now(); };
      pasang(document, 'pointermove', gerak, { passive: true }); pasang(document, 'pointerdown', gerak, { passive: true });
      pasang(document.documentElement, 'mouseleave', function () { S.kursor.ada = false; });
      raf = requestAnimationFrame(bingkai);
    },
    henti: function () {
      jalan = false; cancelAnimationFrame(raf); dibersihkan.forEach(function (f) { f(); }); dibersihkan = [];
      if (el && el.parentNode) el.parentNode.removeChild(el); el = null;
    }
  };
})(window);
