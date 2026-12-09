/* Portal Orang Tua — tanpa akun Google: tautan unik + PIN 6 digit. Mobile-first. */
(function (W) {
  'use strict';
  try { W.__SESI_STORE = sessionStorage; } catch (e) { }
  var root = function () { return $('#root'); };
  var S = { tab: 'raport', D: null, token: '' };
  var NAMA_PORTAL = 'e-Raport Buguru Nisa';

  function kepala(sub) {
    return '<header class="op-kepala"><div class="logo">' + Ikon('school') + '</div><div class="tumbuh"><b>' + NAMA_PORTAL + '</b><small>Portal Orang Tua' + (sub ? ' • ' + esc(sub) : '') + '</small></div>' + (S.D ? '<button class="ikon-btn" data-aksi="bel" aria-label="Pesan">' + Ikon('bell') + (S.D.belum_baca ? '<span class="titik" style="position:absolute;margin:-12px 0 0 12px;width:10px;height:10px;border-radius:50%;background:var(--bad);border:2px solid #fff"></span>' : '') + '</button>' : '') + '</header>';
  }

  /* ---------- PIN ---------- */
  function layarPin(tk) {
    S.token = tk; try { var u = localStorage.getItem('eraport_api') || (W.ERAPORT_CONFIG || {}).API_URL; if (u && u.indexOf('GANTI_DENGAN') < 0) fetch(u + '?w=ortu', { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
    root().innerHTML = '<div class="pin-wadah"><div class="sk" style="width:100%;height:420px;border-radius:32px"></div></div>';
    API.ambil('ortu.cek', { t: tk }, { tanpaToken: true }).then(function (r) {
      if (!r.valid) return pesanTautan('Tautan tidak valid atau sudah dinonaktifkan', 'Minta tautan baru kepada wali kelas Ananda.');
      var pin = '', sibuk = false;
      root().innerHTML = '<div class="pin-wadah"><div class="baris" style="margin-bottom:18px"><div class="logo ikon-bulat" style="background:var(--pri);color:#fff">' + Ikon('school') + '</div><div><b style="font-size:19px">' + NAMA_PORTAL + '</b><div class="muted kecil">Portal Orang Tua' + (r.sekolah ? ' • ' + esc(r.sekolah) : '') + '</div></div></div>' +
        '<div class="pin-kartu"><div class="pin-kunci">' + Ikon('lock', 'lg') + '</div><h1 style="font-size:25px">Halo, Wali dari ' + esc(r.nama_depan) + '!</h1><p class="muted mt-s">Masukkan 6 digit PIN untuk membuka raport anak Anda.</p><div class="pin-titik" id="titik" role="img" aria-label="PIN">' + '<i></i><i></i><i></i><i></i><i></i><i></i></div><p class="galat-teks" id="pin-g" role="alert" style="min-height:20px"></p>' +
        '<div class="keypad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button data-n="' + n + '" aria-label="' + n + '">' + n + '</button>'; }).join('') + '<button class="kosong-tombol" tabindex="-1" aria-hidden="true"></button><button data-n="0" aria-label="0">0</button><button data-hapus aria-label="Hapus">' + Ikon('backspace') + '</button></div><p><b style="color:var(--pri-d)">Lupa PIN? Hubungi wali kelas</b></p></div><p class="muted kecil mt-m" style="display:flex;gap:6px;align-items:center">' + Ikon('lock', 'sm') + ' Akses terlindungi</p></div>';
      var gambar = function () { $$('#titik i').forEach(function (d, i) { d.classList.toggle('isi', i < pin.length); }); };
      var kirim = function () {
        if (sibuk) return; sibuk = true; $('#pin-g').textContent = '';
        API.ambil('ortu.login', { t: tk, pin: pin }, { tanpaToken: true }).then(function (d) { Sesi.simpan(d.token, { t: tk, nama: d.me.nama }); S.D = null; portal(); })
          .catch(function (e) { $('#pin-g').textContent = e.message; var t = $('#titik'); t.classList.add('goyang'); setTimeout(function () { t.classList.remove('goyang'); }, 450); pin = ''; gambar(); sibuk = false; });
      };
      var tekan = function (n) { if (sibuk || pin.length >= 6) return; pin += n; gambar(); if (navigator.vibrate) navigator.vibrate(8); if (pin.length === 6) setTimeout(kirim, 120); };
      root().addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.n !== undefined) tekan(b.dataset.n); else if (b.hasAttribute('data-hapus')) { pin = pin.slice(0, -1); gambar(); } });
      W.onkeydown = function (e) { if (!$('#titik')) return; if (/^\d$/.test(e.key)) tekan(e.key); else if (e.key === 'Backspace') { pin = pin.slice(0, -1); gambar(); } };
    }).catch(function (e) { pesanTautan('Tidak dapat memuat', e.message); });
  }
  function pesanTautan(judul, isi) {
    root().innerHTML = '<div class="pin-wadah"><div class="pin-kartu"><div class="pin-kunci" style="background:var(--bad-l);color:var(--bad)">' + Ikon('alert', 'lg') + '</div><h1 style="font-size:22px">' + esc(judul) + '</h1><p class="muted mt-s">' + esc(isi) + '</p></div></div>';
  }
  function layarAwal() {
    root().innerHTML = '<div class="pin-wadah"><div class="pin-kartu"><div class="pin-kunci">' + Ikon('link', 'lg') + '</div><h1 style="font-size:23px">Portal Orang Tua</h1><p class="muted mt-s">Buka tautan yang dikirim wali kelas melalui WhatsApp, atau tempel tautannya di bawah ini.</p><input class="in mt-m" id="tt" placeholder="https://…/ortu.html#/…"><p class="galat-teks" id="tg"></p><button class="btn btn-utama btn-blok mt-s" id="tb">Buka</button></div></div>';
    $('#tb').onclick = function () { var v = $('#tt').value.trim(), m = v.match(/#\/([A-Za-z0-9]{16,})/) || v.match(/^([A-Za-z0-9]{20,})$/); if (!m) { $('#tg').textContent = 'Tautan tidak dikenali.'; return; } location.hash = '#/' + m[1]; };
  }

  /* ---------- portal ---------- */
  function portal() {
    root().innerHTML = '<div class="op-bungkus">' + kepala() + '<div class="op-isi"><div class="sk" style="height:140px;border-radius:26px"></div><div class="sk" style="height:90px;border-radius:26px"></div><div class="sk" style="height:220px;border-radius:26px"></div></div></div>';
    Data.baca('ortu.boot', {}, function (d) { S.D = d; gambar(); }).catch(function (e) {
      if (e.code === 'AUTH_REQUIRED') { Sesi.bersih(); return layarPin(S.token); }
      root().innerHTML = '<div class="pin-wadah"><div class="pin-kartu"><h2>Gagal memuat</h2><p class="muted mt-s">' + esc(e.message) + '</p><button class="btn btn-utama mt-m" data-aksi="muat-ulang">Coba lagi</button></div></div>';
    });
  }
  API.ekstra.onAuth = function () { Sesi.bersih(); S.D = null; Data.bersih(); if (S.token) layarPin(S.token); else layarAwal(); };

  function tabNav() {
    var t = [['raport', 'Raport', 'doc'], ['riwayat', 'Riwayat', 'history'], ['pesan', 'Pesan', 'chat']];
    return '<nav class="op-nav" aria-label="Menu portal">' + t.map(function (x) { return '<button data-aksi="tab" data-t="' + x[0] + '" class="' + (S.tab === x[0] ? 'aktif' : '') + '"' + (S.tab === x[0] ? ' aria-current="page"' : '') + '>' + Ikon(x[2]) + x[1] + (x[0] === 'pesan' && S.D.belum_baca ? '<span class="titik"></span>' : '') + '</button>'; }).join('') + '</nav>';
  }
  function gambar() {
    var d = S.D, h = '<div class="op-bungkus">' + kepala(d.anak.semester_label);
    h += '<main class="op-isi" id="op-isi">' + (S.tab === 'raport' ? tabRaport(d) : S.tab === 'riwayat' ? tabRiwayat(d) : tabPesan(d)) + '</main>';
    if (S.tab === 'raport') h += '<div class="op-aksi"><button class="btn btn-utama" data-aksi="unduh">' + Ikon('download', 'sm') + ' Unduh PDF</button><button class="btn ' + (d.konfirmasi.diterima ? '' : 'btn-garis') + '" style="background:#fff" data-aksi="terima"' + (d.konfirmasi.diterima ? ' disabled' : '') + '>' + Ikon('checkc', 'sm') + (d.konfirmasi.diterima ? ' Sudah diterima' : ' Raport sudah saya terima') + '</button></div>';
    if (S.tab === 'pesan') h += '<div class="kirim-bar"><div class="cepat">' + ['Terima kasih, Bu', 'Mohon info jadwal', 'Siap, Bu'].map(function (c) { return '<button data-aksi="cepat" data-t="' + esc(c) + '">' + esc(c) + '</button>'; }).join('') + '</div><div class="baris"><input id="pesan-in" placeholder="Tulis pesan untuk ' + esc(d.wali.nama) + '…" maxlength="500" aria-label="Tulis pesan"><button class="btn btn-utama" style="width:46px;height:46px;padding:0;min-height:46px" data-aksi="kirim" aria-label="Kirim">' + Ikon('send') + '</button></div></div>';
    root().innerHTML = h + tabNav() + '</div>';
    var pi = $('#pesan-in'); if (pi) pi.addEventListener('keydown', function (e) { if (e.key === 'Enter') kirimPesan(pi.value); });
    if (S.tab === 'pesan') { var c = $('.chat-ortu'); if (c) { window.scrollTo(0, document.body.scrollHeight); } if (d.belum_baca) { API.ambil('ortu.pesan_baca', {}).then(function () { d.belum_baca = 0; d.pesan.forEach(function (m) { m.dibaca = true; }); Data.basi(); var tt = $('.op-nav .titik'); if (tt) tt.remove(); var bl = $('.op-kepala .titik'); if (bl) bl.remove(); }).catch(function () { }); } }
  }

  function tabRaport(d) {
    var r = d.raport, ringkas = d.ringkas, h = '<section class="op-hero"><div class="baris wrap"><span class="chip">' + esc(d.anak.semester_label) + '</span><span class="chip putih">Kelas ' + esc(d.anak.kelas) + '</span></div><h1>Raport ' + esc(d.anak.nama) + '</h1><p>Laporan Hasil Belajar Siswa</p></section>';
    if (!r.lengkap) h += '<div class="chip chip-oranye" style="white-space:normal;border-radius:16px;padding:10px 14px">Raport semester ini belum lengkap — beberapa nilai masih diproses wali kelas.</div>';
    h += '<section class="kartu"><div class="op-ringkas"><div><small class="muted tebal">Rata-rata Nilai</small><div class="baris" style="align-items:baseline"><b class="besar">' + (ringkas.rata === null ? '–' : angkaId(ringkas.rata, 1)) + '</b>' + (ringkas.delta === null ? '' : '<span class="' + (ringkas.delta >= 0 ? 'naik' : 'turun') + '">' + (ringkas.delta >= 0 ? '↗' : '↘') + ' ' + (ringkas.delta >= 0 ? '+' : '') + angkaId(ringkas.delta, 1) + '</span>') + '</div></div><div class="kanan"><small class="muted tebal">Predikat</small><div class="mt-s"><span class="chip ' + kelasPred(ringkas.predikat) + '" style="font-size:15px;padding:6px 14px">' + Ikon('checkc', 'sm') + ' ' + esc(ringkas.predikat || '–') + (ringkas.label ? ' (' + esc(ringkas.label) + ')' : '') + '</span></div></div></div></section>';
    h += '<section class="op-absen"><div class="p-ungu"><b>' + r.kehadiran.sakit + '</b><small>Sakit</small></div><div class="p-hijau"><b>' + r.kehadiran.izin + '</b><small>Izin</small></div><div class="p-oranye"><b>' + r.kehadiran.alpa + '</b><small>Alpa</small></div></section>';
    h += '<section class="kartu"><div class="baris-sp"><h2>Nilai Mata Pelajaran</h2><span class="chip chip-biru">' + r.nilai.length + ' Mapel</span></div><div class="mt-s">' + r.nilai.map(function (x, i) {
      var pos = x.posisi === 'atas' ? '<span style="color:var(--ok)">↗ di atas rata-rata kelas</span>' : x.posisi === 'bawah' ? '<span style="color:var(--warn)">↘ di bawah rata-rata kelas</span>' : x.posisi === 'sekitar' ? 'sekitar rata-rata kelas' : '';
      return '<div class="op-mapel"><span class="ikon-bulat ' + PASTEL[i % 5] + '">' + Ikon(IkonMapel(x.mapel, x.ikon)) + '</span><div class="tumbuh"><b>' + esc(x.mapel) + '</b><small>' + (x.rata_kelas !== null && x.rata_kelas !== undefined ? 'Rata-rata kelas ' + angkaId(x.rata_kelas, 0) + ' • ' + pos : 'Nilai Akhir') + '</small>' + (x.deskripsi ? '<small style="margin-top:4px;color:var(--ink);font-weight:600">' + esc(x.deskripsi) + '</small>' : '') + '</div><div class="nilai">' + (x.nilai === null ? '–' : x.nilai) + ' ' + (x.predikat ? '<span class="chip ' + kelasPred(x.predikat) + '" style="vertical-align:middle">' + esc(x.predikat) + '</span>' : '') + '</div></div>';
    }).join('') + '</div></section>';
    h += '<section class="kartu"><div class="baris"><span class="ikon-bulat p-biru">' + Ikon('edit') + '</span><h2>Catatan Wali Kelas</h2></div><div class="op-kutip mt-m">' + (esc(r.catatan.wali) || 'Belum ada catatan.') + '<div class="mt-s tebal" style="font-style:normal;color:var(--pri-d)">— ' + esc(d.wali.nama) + ', Wali Kelas ' + esc(d.wali.kelas) + '</div></div>' + (r.catatan.sikap || r.catatan.ekskul ? '<p class="kecil muted mt-s">' + (r.catatan.sikap ? 'Sikap: <b>' + esc(r.catatan.sikap) + '</b>' : '') + (r.catatan.sikap && r.catatan.ekskul ? ' • ' : '') + (r.catatan.ekskul ? 'Ekstrakurikuler: <b>' + esc(r.catatan.ekskul) + '</b>' : '') + '</p>' : '') + '</section><div style="height:70px"></div>';
    return h;
  }
  function tabRiwayat(d) {
    var sem = d.riwayat.semester, h = '<div><h1 style="font-size:26px">Riwayat Nilai</h1><p class="muted mt-s">Perkembangan belajar ' + esc(d.anak.nama_depan) + ' lintas semester</p></div>';
    var selisih = sem.length > 1 ? bulat1(sem[sem.length - 1].rata - sem[sem.length - 2].rata) : null;
    h += '<section class="kartu"><div class="baris-sp"><h2>Tren Rata-rata Nilai</h2>' + (selisih !== null ? '<span class="chip ' + (selisih >= 0 ? 'chip-hijau' : 'chip-merah') + '">' + (selisih >= 0 ? '↗ +' : '↘ ') + angkaId(selisih, 1) + ' poin</span>' : '') + '</div>' + (sem.length ? '<div class="mt-m">' + Chart.garis({ data: sem.map(function (s) { return { v: s.rata, l: (s.kelas ? s.kelas + ' ' : '') + (/-1$/.test(s.periode) ? 'Ganjil' : 'Genap') }; }), aria: 'Tren rata-rata nilai per semester' }) + '</div>' : '<div class="kosong"><p>Belum ada riwayat nilai.</p></div>') + '</section>';
    h += '<section class="kartu"><h2>Ringkasan per Semester</h2>' + sem.slice().reverse().map(function (s, i) { return '<div class="baris-sp" style="padding:12px 0;border-top:' + (i ? '1px solid var(--line)' : '0') + '"><div><b>' + esc(s.label) + '</b><div class="muted kecil">' + (s.kelas ? 'Kelas ' + esc(s.kelas) : '') + '</div><div class="baris mt-s"><b style="font-size:22px;color:var(--pri-d)">' + angkaId(s.rata, 1) + '</b><span class="chip ' + kelasPred(s.predikat) + '">Predikat ' + esc(s.predikat) + '</span></div></div>' + (s.periode === d.anak.periode ? '<button class="btn btn-garis btn-sm" data-aksi="tab" data-t="raport">Lihat Raport</button>' : '') + '</div>'; }).join('') + '</section>';
    h += '<section class="kartu"><h2>Perkembangan per Mata Pelajaran</h2><div class="mt-s">' + (d.riwayat.per_mapel.length ? d.riwayat.per_mapel.map(function (m, i) { return '<div class="baris-sp" style="background:var(--soft);border-radius:16px;padding:12px 14px;margin-bottom:8px"><div class="baris"><span class="ikon-bulat ' + PASTEL[i % 5] + '" style="width:34px;height:34px">' + Ikon(IkonMapel(m.mapel), 'sm') + '</span><b>' + esc(m.mapel) + '</b></div><div class="baris"><b style="font-size:19px">' + m.nilai + '</b>' + (m.delta === null ? '' : '<span class="chip ' + (m.delta > 0 ? 'chip-hijau' : m.delta < 0 ? 'chip-merah' : 'chip-abu') + '">' + (m.delta > 0 ? '↗ +' : m.delta < 0 ? '↘ ' : '') + m.delta + '</span>') + '</div></div>'; }).join('') : '<p class="muted kecil">Belum ada data.</p>') + '</div></section>';
    return h;
  }
  function bulat1(n) { return Math.round(n * 10) / 10; }
  function tabPesan(d) {
    var h = '<div><h1 style="font-size:26px">Pesan Wali Kelas</h1><p class="muted mt-s">Komunikasi langsung dengan ' + esc(d.wali.nama) + ' • Wali Kelas ' + esc(d.wali.kelas) + '</p></div>';
    h += '<section class="kartu baris-sp"><div class="baris"><span class="ikon-bulat p-biru" style="width:48px;height:48px">' + Ikon('checkc') + '</span><div><small class="muted">Status Raport</small><div class="tebal">Raport ' + esc(d.anak.semester_label) + '</div></div></div><span class="chip ' + (d.konfirmasi.diterima ? 'chip-hijau' : 'chip-oranye') + '">' + (d.konfirmasi.diterima ? 'Sudah Diterima' : 'Belum Dikonfirmasi') + '</span></section>';
    h += '<section class="chat-ortu" aria-live="polite">' + (d.pesan.length ? d.pesan.map(function (m) { var saya = m.arah === 'ortu'; return '<div class="baris-bubble ' + (saya ? 'saya' : '') + '">' + (saya ? '' : '<span class="avatar p-biru">' + esc(inisial(d.wali.nama)) + '</span>') + '<div class="gelembung ' + (saya ? 'gel-wali' : 'gel-ortu') + '" style="' + (saya ? 'background:var(--pri-l)' : 'background:#fff') + '">' + esc(m.isi) + '<small>' + jam(m.waktu) + '</small></div></div>'; }).join('') : '<div class="kosong">' + Ikon('chat') + '<p>Belum ada pesan. Tulis pesan pertama Anda di bawah.</p></div>') + '</section><div style="height:130px"></div>';
    return h;
  }

  function kirimPesan(teks) {
    teks = String(teks || '').trim(); if (!teks) return; var d = S.D;
    d.pesan.push({ id: 'tmp' + Date.now(), arah: 'ortu', isi: teks, waktu: Date.now(), dibaca: false }); gambar(); window.scrollTo(0, document.body.scrollHeight);
    Data.tulis('ortu.pesan', { isi: teks }, [['ortu.boot', {}]]).then(function () { var n = Data.dapat('ortu.boot', {}); if (n) S.D = n; }).catch(function (e) { d.pesan.pop(); gambar(); galatUI(e); });
  }
  delegasi(document.body, {
    'muat-ulang': function () { location.reload(); },
    tab: function (t) { S.tab = t.dataset.t; gambar(); window.scrollTo(0, 0); },
    bel: function () { S.tab = 'pesan'; gambar(); },
    cepat: function (t) { kirimPesan(t.dataset.t); },
    kirim: function () { var i = $('#pesan-in'); if (i) kirimPesan(i.value); },
    unduh: function (t) { var t0 = t.innerHTML; t.disabled = true; t.innerHTML = '<span class="spin"></span> Menyiapkan…'; API.ambil('ortu.unduh', {}).then(function (r) { unduhBase64(r.base64, r.nama_file); toast('PDF raport diunduh'); }).catch(galatUI).then(function () { t.disabled = false; t.innerHTML = t0; }); },
    terima: function () { Modal.konfirmasi({ judul: 'Konfirmasi raport', pesan: 'Tandai bahwa raport ' + S.D.anak.nama + ' sudah Anda terima dan baca?', ya: 'Ya, sudah saya terima' }).then(function (y) { if (!y) return; Data.tulis('ortu.konfirmasi', {}, [['ortu.boot', {}]]).then(function () { S.D = Data.dapat('ortu.boot', {}) || S.D; S.D.konfirmasi.diterima = true; gambar(); toast('Terima kasih! Konfirmasi tersimpan.'); }).catch(galatUI); }); }
  });

  /* ---------- verifikasi dokumen (publik) ---------- */
  function verifikasi(kode) {
    root().innerHTML = '<div class="op-bungkus">' + kepala() + '<div class="op-isi"><div class="sk" style="height:260px;border-radius:28px"></div></div></div>';
    API.ambil('raport.verifikasi', { kode: kode || '' }, { tanpaToken: true }).then(function (r) {
      var h = '<div class="op-bungkus">' + kepala() + '<main class="op-isi"><div class="verif-kartu">';
      if (!r.valid) h += '<div class="verif-ikon" style="background:var(--bad-l);color:var(--bad)">' + Ikon('close') + '</div><h1 style="font-size:23px">Dokumen tidak ditemukan</h1><p class="muted mt-s">Kode <b>' + esc(kode || '') + '</b> tidak terdaftar. Dokumen ini mungkin bukan raport resmi.</p>';
      else h += '<div class="verif-ikon" style="background:' + (r.terbaru ? 'var(--ok-l);color:var(--ok)' : 'var(--warn-l);color:var(--warn)') + '">' + Ikon(r.terbaru ? 'checkc' : 'warn') + '</div><h1 style="font-size:23px">' + (r.terbaru ? 'Dokumen Asli' : 'Terdaftar, namun bukan versi terbaru') + '</h1><p class="muted mt-s">' + (r.terbaru ? 'Raport ini diterbitkan oleh ' + esc(r.sekolah || 'sekolah') + ' melalui e-Raport Buguru Nisa.' : 'Isi raport telah diperbarui setelah dokumen ini dicetak. Mintalah versi terbaru kepada wali kelas.') + '</p><div class="mt-m"><div class="verif-baris"><span>Nama peserta didik</span><b>' + esc(r.nama) + '</b></div><div class="verif-baris"><span>Kelas</span><b>' + esc(r.kelas) + '</b></div><div class="verif-baris"><span>Semester</span><b>' + esc(r.semester) + '</b></div><div class="verif-baris"><span>Diterbitkan</span><b>' + tglPendek(r.diterbitkan) + '</b></div><div class="verif-baris"><span>ID Dokumen</span><b>' + esc(r.kode) + '</b></div></div>';
      root().innerHTML = h + '</div><p class="muted kecil tengah mt-m">Demi privasi, nama ditampilkan sebagian dan nilai tidak ditampilkan.</p></main></div>';
    }).catch(function (e) { root().innerHTML = '<div class="pin-wadah"><div class="pin-kartu"><h2>Gagal memeriksa</h2><p class="muted mt-s">' + esc(e.message) + '</p></div></div>'; });
  }

  /* ---------- mulai ---------- */
  function mulai() {
    var seg = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    if (seg[0] === 'verifikasi') return verifikasi(decodeURIComponent(seg[1] || ''));
    var tk = /^[A-Za-z0-9]{16,}$/.test(seg[0] || '') ? seg[0] : '';
    var s = Sesi.muat();
    if (tk) { S.token = tk; if (s && s.token && s.me && s.me.t === tk) return portal(); return layarPin(tk); }
    if (s && s.token && s.me && s.me.t) { S.token = s.me.t; return portal(); }
    layarAwal();
  }
  W.addEventListener('hashchange', function () { S.D = null; mulai(); });
  W.addEventListener('DOMContentLoaded', mulai);
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) W.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
})(window);
