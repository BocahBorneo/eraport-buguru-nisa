/* ============================================================================
 * api.js — Klien REST (POST text/plain → tanpa preflight CORS), sesi, cache
 * stale-while-revalidate, batch, serta util UI (toast, modal, PIN). Dipakai admin & portal orang tua.
 * ========================================================================== */
(function (W) {
  'use strict';
  var CFG = W.ERAPORT_CONFIG || {};
  var API_URL = (function () { try { return localStorage.getItem('eraport_api') || CFG.API_URL; } catch (e) { return CFG.API_URL; } })();

  /* ---------- util ---------- */
  W.esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  W.$ = function (s, el) { return (el || document).querySelector(s); };
  W.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  W.inisial = function (n) { var p = String(n || '?').trim().split(/\s+/); return (p[0][0] + (p[1] ? p[1][0] : '')).toUpperCase(); };
  W.warnaIdx = function (s) { var h = 0; s = String(s); for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return W.PASTEL[Math.abs(h) % W.PASTEL.length]; };
  W.angkaId = function (n, d) { if (n === null || n === undefined || n === '') return '–'; return Number(n).toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d === undefined ? 1 : d }); };
  W.tglPendek = function (ms) { if (!ms) return '–'; var d = new Date(Number(ms)); return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }); };
  W.waktuRel = function (ms) {
    if (!ms) return 'belum pernah'; var s = Math.floor((Date.now() - ms) / 1000);
    if (s < 60) return 'baru saja'; if (s < 3600) return Math.floor(s / 60) + ' menit lalu'; if (s < 86400) return Math.floor(s / 3600) + ' jam lalu';
    var h = Math.floor(s / 86400); return h === 1 ? 'kemarin' : h + ' hari lalu';
  };
  W.jam = function (ms) { var d = new Date(Number(ms)), sk = new Date(); var sama = d.toDateString() === sk.toDateString(); var kem = new Date(Date.now() - 86400000).toDateString() === d.toDateString();
    var j = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':'); return (sama ? 'Hari ini' : kem ? 'Kemarin' : W.tglPendek(ms)) + ', ' + j; };
  W.debounce = function (fn, ms) { var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); }; };
  W.kelasPred = function (p) { p = String(p || ''); return p === 'A' ? 'chip-hijau' : p.charAt(0) === 'B' ? 'chip-biru' : p.charAt(0) === 'C' ? 'chip-oranye' : p ? 'chip-merah' : 'chip-abu'; };

  /* ---------- sesi ---------- */
  var KS = 'eraport_sesi', store = function () { return W.__SESI_STORE || localStorage; };
  var Sesi = W.Sesi = {
    data: null,
    muat: function () { try { var r = store().getItem(KS); Sesi.data = r ? JSON.parse(r) : null; } catch (e) { Sesi.data = null; } return Sesi.data; },
    simpan: function (token, me) { Sesi.data = { token: token, me: me || (Sesi.data && Sesi.data.me) }; try { store().setItem(KS, JSON.stringify(Sesi.data)); } catch (e) { } },
    token: function () { return Sesi.data ? Sesi.data.token : ''; },
    bersih: function () { Sesi.data = null; try { store().removeItem(KS); } catch (e) { } }
  };

  /* ---------- API ---------- */
  var tidur = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var API = W.API = {
    ekstra: { onAuth: null },
    panggil: function (action, payload, opsi) {
      opsi = opsi || {};
      var body = JSON.stringify({ action: action, payload: payload || {}, token: opsi.tanpaToken ? '' : Sesi.token() });
      var coba = function (n) {
        return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow' })
          .then(function (r) { return r.json(); })
          .catch(function () { if (n < 2) return tidur(700 * (n + 1)).then(function () { return coba(n + 1); }); throw API.galat('NETWORK', 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'); })
          .then(function (res) {
            if (res && res.ok === false && res.error && res.error.code === 'SERVER_BUSY' && n < 2) return tidur(800 * (n + 1)).then(function () { return coba(n + 1); });
            return res;
          });
      };
      return coba(0).then(function (res) {
        if (res.tokenBaru) Sesi.simpan(res.tokenBaru);
        if (!res.ok) {
          if (res.error.code === 'AUTH_REQUIRED' && Sesi.token() && !opsi.diam) { if (API.ekstra.onAuth) API.ekstra.onAuth(res.error.message); }
          var e = API.galat(res.error.code, res.error.message); e.fields = res.error.fields; throw e;
        }
        return res;
      });
    },
    galat: function (code, message) { var e = new Error(message); e.code = code; return e; },
    /* Pemanggilan sederhana → data */
    ambil: function (action, payload, opsi) { return API.panggil(action, payload, opsi).then(function (r) { return r.data; }); },
    batch: function (calls) {
      return API.panggil('batch', { calls: calls.map(function (c) { return { action: c[0], payload: c[1] || {} }; }) }).then(function (r) { return r.data; });
    }
  };

  /* ---------- Cache SWR di memori ---------- */
  var mem = {}, TTL = 45000;
  var Data = W.Data = {
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    dapat: function (a, p) { var e = mem[Data.kunci(a, p)]; return e ? e.d : undefined; },
    set: function (a, p, d) { mem[Data.kunci(a, p)] = { d: d, t: Date.now(), stale: false, js: JSON.stringify(d) }; },
    basi: function () { Object.keys(mem).forEach(function (k) { mem[k].stale = true; }); },
    bersih: function () { mem = {}; },
    /* tambal data di cache tanpa memuat ulang (mis. setelah simpan sel) */
    tambal: function (a, p, fn) { var e = mem[Data.kunci(a, p)]; if (!e) return; fn(e.d); e.js = JSON.stringify(e.d); e.stale = false; e.t = Date.now(); },
    /* Stale-while-revalidate: cb dipanggil segera dengan cache (jika ada) lalu dengan data segar bila berbeda. */
    baca: function (a, p, cb, opsi) {
      opsi = opsi || {};
      var k = Data.kunci(a, p), e = mem[k], segar = e && !e.stale && Date.now() - e.t < TTL && !opsi.paksa;
      if (e && cb) cb(e.d, 'cache');
      if (segar) return Promise.resolve(e.d);
      var pay = Object.assign({}, p || {}); if (e && (e.stale || opsi.paksa)) pay._fresh = 1;
      return API.ambil(a, pay).then(function (d) {
        var js = JSON.stringify(d), ada = mem[k];
        mem[k] = { d: d, t: Date.now(), stale: false, js: js };
        if (cb && (!ada || ada.js !== js)) cb(d, 'jaringan');
        return d;
      });
    },
    /* Tulis, tandai cache basi, dan segarkan bacaan terkait dalam SATU permintaan (_sesudah). */
    tulis: function (a, p, sesudah, opsi) {
      var pay = Object.assign({}, p || {}); if (sesudah && sesudah.length) pay._sesudah = sesudah.map(function (s) { var q = Object.assign({}, s[1] || {}); q._fresh = 1; return [s[0], q]; });
      return API.panggil(a, pay, opsi).then(function (res) {
        Data.basi();
        (res.sesudah || []).forEach(function (r, i) { if (r && r.ok) Data.set(sesudah[i][0], sesudah[i][1], r.data); });
        return res.data;
      });
    },
    /* Pra-muat beberapa bacaan sekaligus (1 permintaan) saat idle. */
    prefetch: function (daftar) {
      var perlu = daftar.filter(function (c) { return !mem[Data.kunci(c[0], c[1])]; });
      if (!perlu.length) return Promise.resolve();
      return API.batch(perlu).then(function (hasil) { hasil.forEach(function (r, i) { if (r && r.ok) Data.set(perlu[i][0], perlu[i][1], r.data); }); }).catch(function () { });
    }
  };

  /* ---------- Toast ---------- */
  W.toast = function (pesan, jenis) {
    var w = $('#toast-wadah'); if (!w) { w = document.createElement('div'); w.id = 'toast-wadah'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    var t = document.createElement('div'); t.className = 'toast ' + (jenis || ''); t.innerHTML = (jenis === 'galat' ? Ikon('alert') : Ikon('checkc')) + '<span>' + esc(pesan) + '</span>';
    w.appendChild(t); setTimeout(function () { t.classList.add('keluar'); setTimeout(function () { t.remove(); }, 300); }, jenis === 'galat' ? 5000 : 2600);
  };
  W.galatUI = function (e) { toast(e && e.message ? e.message : 'Terjadi kesalahan.', 'galat'); };

  /* ---------- Modal ---------- */
  W.Modal = {
    tumpuk: [],
    buka: function (o) {
      var ov = document.createElement('div'); ov.className = 'modal-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      ov.innerHTML = '<div class="modal ' + (o.kelas || '') + '"><div class="modal-kepala"><div><h2>' + esc(o.judul || '') + '</h2>' + (o.sub ? '<p class="muted">' + esc(o.sub) + '</p>' : '') + '</div>' +
        '<button class="ikon-btn" data-tutup aria-label="Tutup">' + Ikon('close') + '</button></div><div class="modal-isi">' + (o.isi || '') + '</div>' + (o.kaki ? '<div class="modal-kaki">' + o.kaki + '</div>' : '') + '</div>';
      document.body.appendChild(ov);
      var api = { el: ov, tutup: function () { ov.remove(); Modal.tumpuk = Modal.tumpuk.filter(function (x) { return x !== api; }); document.removeEventListener('keydown', esc_); if (o.saatTutup) o.saatTutup(); } };
      var esc_ = function (e) { if (e.key === 'Escape' && Modal.tumpuk[Modal.tumpuk.length - 1] === api) api.tutup(); };
      ov.addEventListener('mousedown', function (e) { if (e.target === ov && !o.kunci) api.tutup(); });
      ov.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) api.tutup(); });
      document.addEventListener('keydown', esc_); Modal.tumpuk.push(api);
      var f = $('input,select,textarea,button.utama', ov.querySelector('.modal-isi')); if (f && !o.tanpaFokus) setTimeout(function () { f.focus(); }, 30);
      return api;
    },
    konfirmasi: function (o) {
      return new Promise(function (res) {
        var m = Modal.buka({ judul: o.judul || 'Konfirmasi', kelas: 'kecil', isi: '<p>' + (o.html || esc(o.pesan || '')) + '</p>',
          kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn ' + (o.bahaya ? 'btn-bahaya' : 'btn-utama') + ' utama" data-ya>' + esc(o.ya || 'Ya, lanjutkan') + '</button>', saatTutup: function () { res(false); } });
        $('[data-ya]', m.el).onclick = function () { res.call(null, true); m.el.remove(); Modal.tumpuk = Modal.tumpuk.filter(function (x) { return x !== m; }); };
      });
    },
    /* Minta PIN Operator, lalu jalankan fn(pin). Mengulang bila PIN salah. */
    pin: function (judul, fn) {
      var m = Modal.buka({ judul: 'PIN Operator', sub: judul, kelas: 'kecil', isi: '<label class="lb">Masukkan 6 digit PIN Operator</label><input class="in" id="pin-op" type="password" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="••••••"><p class="galat-teks" id="pin-galat"></p>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="pin-ok">Lanjutkan</button>' });
      var jalan = function () {
        var v = $('#pin-op', m.el).value.trim(); if (!/^\d{6}$/.test(v)) { $('#pin-galat', m.el).textContent = 'PIN harus 6 digit angka.'; return; }
        var b = $('#pin-ok', m.el); b.disabled = true;
        Promise.resolve(fn(v)).then(function () { m.tutup(); }).catch(function (e) { b.disabled = false; if (e && (e.code === 'PIN_REQUIRED' || e.code === 'LOCKED')) { $('#pin-galat', m.el).textContent = e.message; $('#pin-op', m.el).value = ''; $('#pin-op', m.el).focus(); } else { m.tutup(); galatUI(e); } });
      };
      $('#pin-ok', m.el).onclick = jalan; $('#pin-op', m.el).addEventListener('keydown', function (e) { if (e.key === 'Enter') jalan(); });
    }
  };

  /* Pendengar delegasi: elemen [data-aksi] → handler terdaftar */
  W.delegasi = function (el, peta) {
    el.addEventListener('click', function (e) {
      var t = e.target.closest('[data-aksi]'); if (!t || !el.contains(t)) return;
      var f = peta[t.getAttribute('data-aksi')]; if (f) { e.preventDefault(); f(t, e); }
    });
  };
  W.bacaForm = function (el) { var o = {}; $$('[name]', el).forEach(function (i) { o[i.name] = i.type === 'checkbox' ? i.checked : i.value; }); return o; };
  W.tandaiGalat = function (el, fields) {
    $$('.in.salah', el).forEach(function (i) { i.classList.remove('salah'); }); $$('.f-galat', el).forEach(function (i) { i.remove(); });
    Object.keys(fields || {}).forEach(function (k) { var i = $('[name="' + k + '"]', el); if (!i) return; i.classList.add('salah'); var s = document.createElement('div'); s.className = 'f-galat'; s.textContent = fields[k]; i.parentNode.appendChild(s); });
  };
  /* unduh blob/base64 */
  W.unduhBase64 = function (b64, nama, mime) {
    var bin = atob(b64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    W.unduhBlob(new Blob([u], { type: mime || 'application/pdf' }), nama);
  };
  W.unduhBlob = function (blob, nama) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nama; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  };
  W.salinTeks = function (t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { toast('Disalin ke papan klip'); }, function () { toast('Gagal menyalin', 'galat'); });
    var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast('Disalin ke papan klip'); } catch (e) { toast('Gagal menyalin', 'galat'); } a.remove(); return Promise.resolve();
  };
  /* SVG QR dari baris '0101…' */
  W.qrSvg = function (baris, px) {
    if (!baris || !baris.length) return ''; var n = baris.length, q = 2, d = '';
    baris.forEach(function (r, y) { var x = 0; while (x < n) { if (r[x] === '1') { var l = 1; while (x + l < n && r[x + l] === '1') l++; d += 'M' + (x + q) + ' ' + (y + q) + 'h' + l + 'v1h-' + l + 'z'; x += l; } else x++; } });
    var u = n + 2 * q; return '<svg viewBox="0 0 ' + u + ' ' + u + '" width="' + (px || 64) + '" height="' + (px || 64) + '" shape-rendering="crispEdges" role="img" aria-label="Kode QR verifikasi"><rect width="' + u + '" height="' + u + '" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  };
})(window);
