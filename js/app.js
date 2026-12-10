/* ============================================================================
 * app.js — Rangka aplikasi staf: login (Google / darurat), router hash, sidebar, topbar,
 * pencarian global, prefetch cache. Halaman didaftarkan di window.Halaman oleh berkas hal-*.js
 * ========================================================================== */
(function (W) {
  'use strict';
  var Halaman = W.Halaman = {};
  var CFG = W.ERAPORT_CONFIG || {};
  var App = W.App = { me: null, menu: [], kelas: [], kid: '', profil: null, app: {}, stat: { streak: 0, gem: 0, hari_ini: 0, minggu: [] }, badge: { pesan: 0 }, backup: 0, rid: 0 };
  var root = function () { return $('#root'); };

  /* ---------- util aplikasi ---------- */
  App.pay = function (extra) { return Object.assign({ id_kelas: App.kid }, extra || {}); };
  App.namaDepan = function (n) { var p = String(n || '').replace(/^(bu|pak|ibu|bapak)\s+/i, '').split(/[\s,]+/)[0]; return p || 'Guru'; };
  App.peranLabel = function (p) { return { superadmin: 'Superadmin', wali_kelas: 'Wali Kelas', guru_mapel: 'Guru Mapel' }[p] || p; };
  App.bisa = function (id) { return App.menu.some(function (m) { return m.id === id; }); };
  App.superadmin = function () { return App.me && App.me.peran === 'superadmin'; };
  /* baca dengan penjaga navigasi: callback diabaikan bila halaman sudah berganti */
  App.baca = function (action, payload, cb, opsi) {
    var rid = App.rid;
    return Data.baca(action, payload, function (d, src) { if (rid === App.rid) cb(d, src); }, opsi).catch(function (e) { if (rid === App.rid) { if (e.code !== 'AUTH_REQUIRED') cb(null, 'galat', e); } });
  };
  App.rangka = function (n) { var s = ''; for (var i = 0; i < (n || 3); i++) s += '<div class="kartu mt-m"><div class="sk" style="height:22px;width:' + (40 + (i * 17) % 40) + '%"></div><div class="sk mt-s" style="height:90px"></div></div>'; return s; };
  App.galatKartu = function (e, ulang) { return '<div class="kartu kosong">' + Ikon('alert') + '<p class="tebal">' + esc(e && e.message || 'Gagal memuat data') + '</p>' + (ulang ? '<button class="btn btn-utama mt-m" data-aksi="ulang">Coba lagi</button>' : '') + '</div>'; };
  App.judul = function (h, sub, kanan) { return '<div class="judul-hal"><div><h1>' + esc(h) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (kanan || '') + '</div>'; };
  App.infoKelas = function (k) { k = k || App.profil; if (!k) return ''; return '<span class="info-kelas">' + Ikon('school', 'sm') + 'Kelas ' + esc(k.nama_kelas) + ' • Semester ' + (String(k.semester) === '1' ? 'Ganjil' : 'Genap') + ' ' + esc(k.tahun_ajaran) + '</span>'; };
  App.segarkanBoot = debounce(function () { Data.baca('auth.boot', App.pay(), function (d) { terapkanBoot(d, true); }, { paksa: true }).catch(function () { }); }, 2500);

  /* ---------- login ---------- */
  /* Bangunkan server Apps Script lebih awal (mengurangi cold start) — tanpa membaca balasan. */
  function hangatkan() { try { var u = localStorage.getItem('eraport_api') || CFG.API_URL; if (u && u.indexOf('GANTI_DENGAN') < 0) fetch(u + '?w=admin', { mode: 'no-cors' }).catch(function () { }); } catch (e) { } }
  function tampilLogin(pesan) {
    hangatkan();
    Sesi.bersih(); Data.bersih(); App.me = null;
    var apiOk = CFG.API_URL && CFG.API_URL.indexOf('GANTI_DENGAN') < 0 || localStorage.getItem('eraport_api');
    root().innerHTML = '<main class="login"><div class="login-kartu">' + Ilustrasi.logo() + '<h1>' + esc(CFG.NAMA || 'e-Raport Buguru Nisa') + '</h1><p class="muted">Nilai + Rapor + Orang Tua</p>' +
      (pesan ? '<p class="galat-teks mt-m" role="alert">' + esc(pesan) + '</p>' : '') +
      (apiOk ? '' : '<p class="galat-teks mt-m" role="alert">API_URL belum diatur di <b>js/config.js</b>. Ikuti panduan instalasi langkah 4.</p>') +
      '<div id="gsi-wadah"><div class="sk" style="width:100%;height:50px;border-radius:999px"></div></div><p class="galat-teks" id="login-galat"></p>' +
      '<div class="atau">atau</div><button class="btn btn-garis btn-blok" data-aksi="ortu">Saya Orang Tua / Wali</button>' +
      '<p class="mt-m"><button class="btn btn-teks btn-sm" data-aksi="darurat">Masuk dengan akses darurat</button></p>' +
      '<div class="login-note">' + Ikon('lock', 'sm') + 'Data siswa dilindungi</div></div></main>';
    delegasi(root(), { ortu: dialogOrtu, darurat: dialogDarurat });
    if (W.Lebah) W.Lebah.mulai();
    if (!apiOk) { $('#gsi-wadah').innerHTML = ''; return; }
    API.ambil('auth.config', {}, { tanpaToken: true }).then(function (c) { siapkanGoogle(c.google_client_id); }).catch(function (e) { $('#gsi-wadah').innerHTML = ''; $('#login-galat').textContent = e.message; });
  }
  function siapkanGoogle(cid) {
    var w = $('#gsi-wadah'); if (!w) return;
    if (!cid) { w.innerHTML = '<p class="muted kecil">Login Google belum dikonfigurasi. Gunakan akses darurat lalu isi Google Client ID di Pengaturan → Keamanan.</p>'; return; }
    var init = function () {
      W.google.accounts.id.initialize({ client_id: cid, callback: function (r) { masukGoogle(r.credential); }, auto_select: false, ux_mode: 'popup' });
      w.innerHTML = ''; W.google.accounts.id.renderButton(w, { theme: 'filled_blue', size: 'large', shape: 'pill', text: 'continue_with', locale: 'id', width: 340 });
    };
    if (W.google && W.google.accounts) return init();
    var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init; s.onerror = function () { w.innerHTML = '<p class="galat-teks">Gagal memuat Google Sign-In. Periksa koneksi atau gunakan akses darurat.</p>'; };
    document.head.appendChild(s);
  }
  function masukGoogle(cred) {
    var g = $('#login-galat'); if (g) g.textContent = ''; var w = $('#gsi-wadah'); if (w) w.style.opacity = '.5';
    API.ambil('auth.login_google', { credential: cred }, { tanpaToken: true }).then(function (d) { Sesi.simpan(d.token, d.me); mulai(); })
      .catch(function (e) { if (w) w.style.opacity = '1'; if (g) g.textContent = e.message; });
  }
  function dialogDarurat() {
    var m = Modal.buka({ judul: 'Akses darurat', sub: 'Hanya untuk Superadmin saat login Google belum siap.', kelas: 'kecil',
      isi: '<div class="f-grup"><label class="lb">Nama pengguna</label><input class="in" id="d-u" value="darurat" autocomplete="username"></div><div class="f-grup"><label class="lb">Kata sandi</label><input class="in" id="d-p" type="password" autocomplete="current-password"></div><p class="galat-teks" id="d-g"></p>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="d-ok">Masuk</button>', tanpaFokus: false });
    var jalan = function () {
      var b = $('#d-ok', m.el); b.disabled = true; $('#d-g', m.el).textContent = '';
      API.ambil('auth.login_darurat', { username: $('#d-u', m.el).value, sandi: $('#d-p', m.el).value }, { tanpaToken: true })
        .then(function (d) { m.tutup(); Sesi.simpan(d.token, d.me); mulai(); }).catch(function (e) { b.disabled = false; $('#d-g', m.el).textContent = e.message; });
    };
    $('#d-ok', m.el).onclick = jalan; $('#d-p', m.el).addEventListener('keydown', function (e) { if (e.key === 'Enter') jalan(); });
  }
  function dialogOrtu() {
    var m = Modal.buka({ judul: 'Portal Orang Tua / Wali', sub: 'Buka tautan yang dikirim wali kelas, lalu masukkan PIN 6 digit.', kelas: 'kecil',
      isi: '<label class="lb">Tempel tautan dari wali kelas</label><input class="in" id="o-t" placeholder="https://…/ortu.html#/…"><p class="galat-teks" id="o-g"></p><p class="muted kecil mt-s">Belum punya tautan? Hubungi wali kelas Ananda.</p>',
      kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="o-ok">Buka</button>' });
    $('#o-ok', m.el).onclick = function () {
      var v = $('#o-t', m.el).value.trim(), tk = (v.match(/#\/([A-Za-z0-9]{16,})/) || v.match(/^([A-Za-z0-9]{20,})$/) || [])[1];
      if (!tk) { $('#o-g', m.el).textContent = 'Tautan tidak dikenali. Salin seluruh tautan dari pesan wali kelas.'; return; }
      location.href = 'ortu.html#/' + tk;
    };
  }

  /* ---------- boot ---------- */
  function terapkanBoot(d, senyap) {
    if (!d) return;
    App.me = d.me; App.menu = d.menu; App.kelas = d.kelas; App.kid = d.kelasAktif || ''; App.profil = d.profil; App.app = d.app; App.stat = d.stat; App.badge = d.badge; App.backup = d.backup_terakhir;
    try { if (App.kid) sessionStorage.setItem('eraport_kelas', App.kid); } catch (e) { }
    if (!senyap || !$('.app')) { gambarRangka(); } else { perbaruiPil(); perbaruiBackup(); perbaruiLencana(); }
  }
  function mulai() {
    if (W.Lebah) W.Lebah.henti();
    var s = Sesi.muat(); if (!s || !s.token) return tampilLogin();
    var kid = ''; try { kid = sessionStorage.getItem('eraport_kelas') || ''; } catch (e) { }
    root().innerHTML = '<div class="app"><aside class="sidebar"><div class="sk" style="height:50px"></div><div class="sk mt-m" style="height:240px"></div></aside><div class="main"><div class="sk" style="height:48px"></div>' + App.rangka(2) + '</div></div>';
    var jalan = function (d) { terapkanBoot(d); if (!App.booted) { App.booted = true; setTimeout(prefetch, 350); } route(); };
    Data.baca('auth.boot', { id_kelas: kid }, function (d) { jalan(d); }).catch(function (e) {
      if (e.code === 'AUTH_REQUIRED') return tampilLogin('Sesi berakhir. Silakan masuk kembali.');
      root().innerHTML = '<div class="login"><div class="login-kartu"><h2>Gagal memuat</h2><p class="muted mt-s">' + esc(e.message) + '</p><button class="btn btn-utama mt-m" data-aksi="muat-ulang">Muat ulang</button><p class="mt-s"><button class="btn btn-teks btn-sm" data-aksi="keluar-gagal">Keluar</button></p></div></div>'; delegasi(root(), { 'muat-ulang': function () { location.reload(); }, 'keluar-gagal': function () { App.keluar(); } });
    });
  }
  App.keluar = function (pesan) { tampilLogin(pesan); App.booted = false; location.hash = ''; };
  API.ekstra.onAuth = function (m) { App.keluar(m || 'Sesi berakhir. Silakan masuk kembali.'); };

  function prefetch() {
    if (!App.kid) return;
    var p = App.pay(), daftar = [['dash.data', p], ['mapel.list', p]];
    if (App.me.peran !== 'guru_mapel') daftar = daftar.concat([['siswa.list', p], ['rekap.data', p], ['raport.daftar', p], ['kc.data', p], ['skala.list', p], ['ortu.list', p]]);
    API.batch(daftar).then(function (hasil) { hasil.forEach(function (r, i) { if (r && r.ok && !Data.dapat(daftar[i][0], daftar[i][1])) Data.set(daftar[i][0], daftar[i][1], r.data); });
      var mp = Data.dapat('mapel.list', p); if (mp && mp.mapel.length) { var q = App.pay({ id_mapel: mp.mapel[0].id_mapel }); API.ambil('nilai.grid', q).then(function (d) { if (!Data.dapat('nilai.grid', q)) Data.set('nilai.grid', q, d); }).catch(function () { }); }
    }).catch(function () { });
  }

  /* ---------- rangka tampilan ---------- */
  function gambarRangka() {
    var nav = App.menu.map(function (m) { return '<a href="#/' + m.id + '" data-nav="' + m.id + '">' + Ikon(m.ikon) + '<span>' + esc(m.label) + '</span>' + (m.id === 'raport' ? '<span class="lencana" id="lenc-raport" hidden></span>' : '') + '</a>'; }).join('');
    var opsiKelas = App.superadmin() && App.kelas.length > 0 ? '<select class="sel-kelas" id="sel-kelas" aria-label="Pilih kelas">' + App.kelas.map(function (k) { return '<option value="' + esc(k.id_kelas) + '"' + (k.id_kelas === App.kid ? ' selected' : '') + '>Kelas ' + esc(k.nama_kelas) + ' • ' + esc(k.tahun_ajaran) + '</option>'; }).join('') + '</select>' : '';
    root().innerHTML = '<div class="app"><aside class="sidebar" id="sb" aria-label="Menu utama"><div class="merek"><div class="logo">' + Ilustrasi.sekolahKecil() + '</div><div style="min-width:0"><b>' + esc(App.app.nama || CFG.NAMA) + '</b><small>Nilai + Rapor + Orang Tua</small></div></div>' +
      '<nav class="nav">' + nav + '</nav>' + (App.me.peran !== 'guru_mapel' ? '<div class="sb-backup"><div class="ikon-bulat">' + Ikon('cloud') + '</div><b>Backup Data</b><small id="sb-bk"></small><button class="btn btn-utama btn-blok btn-sm" data-aksi="backup">Backup Sekarang</button></div>' : '<div style="flex:1"></div>') +
      '<div class="sb-user"><div class="avatar">' + esc(inisial(App.me.nama)) + '</div><div class="tumbuh"><b>' + esc(App.me.nama) + '</b><small>' + esc(App.peranLabel(App.me.peran)) + '</small></div><button class="ikon-btn" data-aksi="keluar" title="Keluar" aria-label="Keluar">' + Ikon('arrow') + '</button></div></aside>' +
      '<div class="main"><header class="topbar"><button class="ikon-btn tombol-menu" data-aksi="menu" aria-label="Buka menu">' + Ikon('menu') + '</button><div class="cari-in"><span class="sr">Cari</span>' + Ikon('search') + '<input class="in" id="cari-global" placeholder="Cari siswa atau mata pelajaran…" autocomplete="off"><div class="hasil-cari" id="hasil-cari" hidden></div></div><div class="tumbuh"></div>' + opsiKelas +
      '<span class="pil" title="Hari berturut-turut menginput nilai"><span class="api">' + Ikon('fire') + '</span><b id="pil-streak">0</b></span><span class="pil" title="Nilai yang diinput bulan ini"><span class="gem">' + Ikon('gem') + '</span><b id="pil-gem">0</b></span></header><main id="konten" tabindex="-1"></main></div></div>';
    perbaruiPil(); perbaruiBackup(); perbaruiLencana();
    delegasi(root(), { menu: function () { $('#sb').classList.toggle('buka'); }, keluar: function () { Modal.konfirmasi({ judul: 'Keluar', pesan: 'Keluar dari aplikasi di perangkat ini?', ya: 'Keluar' }).then(function (y) { if (y) App.keluar(); }); }, backup: backupSekarang });
    var sk = $('#sel-kelas'); if (sk) sk.onchange = function () { App.kid = sk.value; Data.bersih(); sessionStorage.setItem('eraport_kelas', App.kid); Data.baca('auth.boot', { id_kelas: App.kid }, function (d) { terapkanBoot(d, true); route(); }, { paksa: true }); };
    $('#sb').addEventListener('click', function (e) { if (e.target.closest('a')) $('#sb').classList.remove('buka'); });
    siapkanCari();
  }
  function perbaruiPil() { var a = $('#pil-streak'), b = $('#pil-gem'); if (a) a.textContent = angkaId(App.stat.streak); if (b) b.textContent = angkaId(App.stat.gem); }
  function perbaruiBackup() { var e = $('#sb-bk'); if (e) e.textContent = App.backup ? 'Backup terakhir: ' + waktuRel(App.backup) : 'Belum pernah dibackup'; }
  function perbaruiLencana() { var e = $('#lenc-raport'); if (e) { e.hidden = !App.badge.pesan; e.textContent = App.badge.pesan; } }
  function backupSekarang(btn) {
    btn.disabled = true; var t = btn.textContent; btn.innerHTML = '<span class="spin"></span> Membackup…';
    API.ambil('backup.sekarang', {}).then(function (d) { App.backup = d.waktu; perbaruiBackup(); toast('Backup selesai: ' + d.nama); }).catch(galatUI).then(function () { btn.disabled = false; btn.textContent = t; });
  }

  /* ---------- pencarian global ---------- */
  function siapkanCari() {
    var i = $('#cari-global'), h = $('#hasil-cari'); if (!i) return;
    var tutup = function () { h.hidden = true; };
    i.addEventListener('input', function () {
      var q = i.value.trim().toLowerCase(); if (q.length < 2) return tutup();
      var p = App.pay(), sis = (Data.dapat('siswa.list', p) || { siswa: [] }).siswa, mp = (Data.dapat('mapel.list', p) || { mapel: [] }).mapel, out = '';
      sis.filter(function (s) { return (s.nama + ' ' + s.NIS).toLowerCase().indexOf(q) >= 0; }).slice(0, 5).forEach(function (s) { out += '<a href="#/raport/' + s.id_siswa + '"><span class="avatar ' + warnaIdx(s.nama) + '">' + esc(inisial(s.nama)) + '</span><span>' + esc(s.nama) + '<br><small>NIS ' + esc(s.NIS) + ' • buka raport</small></span></a>'; });
      mp.filter(function (m) { return m.nama_mapel.toLowerCase().indexOf(q) >= 0; }).slice(0, 4).forEach(function (m) { out += '<a href="#/nilai/' + m.id_mapel + '"><span class="ikon-bulat p-biru">' + Ikon(IkonMapel(m.nama_mapel, m.ikon), 'sm') + '</span><span>' + esc(m.nama_mapel) + '<br><small>buka input nilai</small></span></a>'; });
      h.innerHTML = out || '<p class="muted kecil" style="padding:12px">Tidak ada hasil untuk “' + esc(i.value) + '”.</p>'; h.hidden = false;
    });
    h.addEventListener('click', function () { setTimeout(function () { tutup(); i.value = ''; }, 0); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.cari-in')) tutup(); });
    i.addEventListener('keydown', function (e) { if (e.key === 'Escape') { tutup(); i.blur(); } });
  }

  /* ---------- router ---------- */
  function route() {
    if (!App.me) return;
    var seg = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean), id = seg[0] || 'beranda';
    if (!App.bisa(id)) { id = 'beranda'; if (location.hash !== '#/beranda') { history.replaceState(null, '', '#/beranda'); } seg = ['beranda']; }
    $$('.nav a').forEach(function (a) { var on = a.getAttribute('data-nav') === id; a.classList.toggle('aktif', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var el0 = $('#konten'); if (!el0) return;
    var el = el0.cloneNode(false); el0.parentNode.replaceChild(el, el0);      // elemen baru → tak ada pendengar ganda antar halaman
    App.rid++; var h = Halaman[id]; if (!h) { el.innerHTML = '<div class="kartu kosong">Halaman tidak ditemukan.</div>'; return; }
    if (!App.kid && id !== 'master' && id !== 'pengaturan' && id !== 'beranda') { el.innerHTML = '<div class="kartu kosong">' + Ikon('school') + '<p class="tebal">Belum ada kelas.</p><p>Buat kelas pertama di Data Master → Profil Kelas.</p></div>'; return; }
    el.scrollTop = 0; window.scrollTo(0, 0); el.innerHTML = ''; h.render(el, seg.slice(1));
    document.title = (App.menu.filter(function (m) { return m.id === id; })[0] || {}).label + ' — ' + (App.app.nama || 'e-Raport');
  }
  App.route = route;
  App.pergi = function (h) { if (location.hash === h) route(); else location.hash = h; };
  W.addEventListener('hashchange', route);
  W.addEventListener('online', function () { var b = $('.bar-offline'); if (b) b.remove(); toast('Kembali online'); });
  W.addEventListener('offline', function () { if (!$('.bar-offline')) { var b = document.createElement('div'); b.className = 'bar-offline'; b.textContent = 'Anda sedang offline — perubahan belum dapat disimpan.'; document.body.appendChild(b); } });
  W.addEventListener('DOMContentLoaded', mulai);
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) W.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})(window);
