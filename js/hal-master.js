/* Data Master — Profil Kelas · Siswa · Orang Tua · Mapel & TP · Skala Predikat */
(function (W) {
  'use strict';
  var TABS = [['kelas', 'Profil Kelas'], ['siswa', 'Siswa'], ['ortu', 'Orang Tua'], ['mapel', 'Mapel & TP'], ['skala', 'Skala Predikat']];
  var UI = { cari: '', status: '', hal: 1, ortuCari: '' };
  var PER_HAL = 10;

  function statusChip(s) { return '<span class="chip ' + (s === 'aktif' ? 'chip-hijau' : s === 'pindah' ? 'chip-oranye' : 'chip-biru') + '">' + esc(s.charAt(0).toUpperCase() + s.slice(1)) + '</span>'; }
  function formDialog(o) {
    var m = Modal.buka({ judul: o.judul, sub: o.sub, kelas: o.kelas, isi: '<div id="fd">' + o.isi + '</div><p class="galat-teks" id="fd-g"></p>', kaki: (o.kakiKiri || '') + '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="fd-ok">' + esc(o.ya || 'Simpan') + '</button>' });
    var jalan = function () {
      var f = $('#fd', m.el), b = $('#fd-ok', m.el); tandaiGalat(f, {}); $('#fd-g', m.el).textContent = ''; b.disabled = true;
      Promise.resolve(o.simpan(bacaForm(f), m)).then(function () { m.tutup(); }).catch(function (e) { b.disabled = false; if (e.fields) tandaiGalat(f, e.fields); $('#fd-g', m.el).textContent = e.message; });
    };
    $('#fd-ok', m.el).onclick = jalan;
    m.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); jalan(); } });
    return m;
  }
  var segarkan = function () { return [['siswa.list', App.pay()], ['ortu.list', App.pay()]]; };

  /* ===== Siswa ===== */
  function tabSiswa(body) {
    var p = App.pay(), data = null;
    var gambar = function () {
      var q = UI.cari.toLowerCase(), l = data.siswa.filter(function (s) { return (!UI.status || s.status === UI.status) && (!q || (s.nama + ' ' + s.NIS + ' ' + s.NISN).toLowerCase().indexOf(q) >= 0); });
      var total = l.length, hal = Math.min(UI.hal, Math.max(1, Math.ceil(total / PER_HAL))), mulai = (hal - 1) * PER_HAL, tampil = l.slice(mulai, mulai + PER_HAL);
      var h = '<div class="kartu kartu-tabel"><div class="baris-sp wrap"><div class="baris"><span class="ikon-bulat p-biru">' + Ikon('users') + '</span><div><h2>Daftar Peserta Didik</h2><div class="muted kecil">Total ' + data.siswa.length + ' siswa terdaftar</div></div></div>' +
        '<div class="alat-tabel"><div class="cari-in">' + Ikon('search', 'sm') + '<input class="in" id="s-cari" placeholder="Cari nama atau NIS…" value="' + esc(UI.cari) + '" style="min-width:200px"></div><select class="in" id="s-status" style="width:auto"><option value="">Semua Status</option><option value="aktif">Aktif</option><option value="pindah">Pindah</option><option value="lulus">Lulus</option></select>' +
        '<button class="btn btn-garis" data-aksi="impor">' + Ikon('upload', 'sm') + ' Impor Excel</button><button class="btn btn-utama" data-aksi="tambah">' + Ikon('userplus', 'sm') + ' Tambah Siswa</button></div></div><div class="tbl-bungkus mt-m"><table class="tbl"><thead><tr><th>NIS</th><th>NISN</th><th>Nama Siswa</th><th class="c">L/P</th><th>Status</th><th class="kanan">Aksi</th></tr></thead><tbody>';
      if (!tampil.length) h += '<tr><td colspan="6"><div class="kosong">' + Ikon('users') + '<p>' + (data.siswa.length ? 'Tidak ada siswa yang cocok.' : 'Belum ada siswa. Tambahkan satu per satu atau impor dari Excel.') + '</p></div></td></tr>';
      tampil.forEach(function (s) { h += '<tr><td>' + esc(s.NIS) + '</td><td>' + esc(s.NISN || '–') + '</td><td class="tebal">' + esc(s.nama) + '</td><td class="c">' + esc(s.jenis_kelamin) + '</td><td>' + statusChip(s.status) + '</td><td class="kanan" style="white-space:nowrap"><button class="ikon-btn pri" data-aksi="ubah" data-id="' + s.id_siswa + '" aria-label="Ubah ' + esc(s.nama) + '">' + Ikon('pencil') + '</button><button class="ikon-btn bad" data-aksi="nonaktif" data-id="' + s.id_siswa + '" aria-label="Nonaktifkan ' + esc(s.nama) + '">' + Ikon('trash') + '</button></td></tr>'; });
      h += '</tbody></table></div><div class="baris-sp mt-m wrap"><span class="muted kecil">Menampilkan ' + (total ? mulai + 1 : 0) + '–' + Math.min(mulai + PER_HAL, total) + ' dari ' + total + ' siswa</span><div class="paging">';
      var n = Math.max(1, Math.ceil(total / PER_HAL)); h += '<button data-aksi="hal" data-h="' + (hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + Ikon('chevl', 'sm') + '</button>';
      for (var i = Math.max(1, hal - 2); i <= Math.min(n, Math.max(hal + 2, 5)); i++) h += '<button class="' + (i === hal ? 'aktif' : '') + '" data-aksi="hal" data-h="' + i + '">' + i + '</button>';
      h += '<button data-aksi="hal" data-h="' + (hal + 1) + '"' + (hal >= n ? ' disabled' : '') + ' aria-label="Berikutnya">' + Ikon('chevr', 'sm') + '</button></div></div></div>';
      body.innerHTML = h; $('#s-status', body).value = UI.status;
      var ci = $('#s-cari', body); ci.oninput = debounce(function () { UI.cari = ci.value; UI.hal = 1; var pos = ci.selectionStart; gambar(); var c2 = $('#s-cari', body); c2.focus(); c2.setSelectionRange(pos, pos); }, 160);
      $('#s-status', body).onchange = function (e) { UI.status = e.target.value; UI.hal = 1; gambar(); };
    };
    delegasi(body, {
      hal: function (t) { UI.hal = Number(t.dataset.h); gambar(); },
      tambah: function () { dialogSiswa(null); },
      ubah: function (t) { dialogSiswa(data.siswa.filter(function (s) { return s.id_siswa === t.dataset.id; })[0]); },
      nonaktif: function (t) {
        var s = data.siswa.filter(function (x) { return x.id_siswa === t.dataset.id; })[0];
        Modal.konfirmasi({ judul: 'Nonaktifkan siswa', html: 'Ubah status <b>' + esc(s.nama) + '</b> menjadi <b>Pindah</b>? Data nilai tetap tersimpan dan dapat diaktifkan kembali lewat tombol ubah.', ya: 'Nonaktifkan', bahaya: true }).then(function (y) {
          if (!y) return; Data.tulis('siswa.status', App.pay({ id_siswa: s.id_siswa, status: 'pindah' }), segarkan()).then(function () { toast('Siswa dinonaktifkan'); App.route(); }).catch(galatUI);
        });
      },
      impor: dialogImporSiswa
    });
    function dialogSiswa(s) {
      var ubah = !!s; s = s || { jenis_kelamin: 'L', status: 'aktif' };
      var kakiKiri = ubah && App.superadmin() ? '<button class="btn btn-garis-bahaya" id="fd-hapus" style="margin-right:auto">' + Ikon('trash', 'sm') + ' Hapus permanen</button>' : '';
      var m = formDialog({ judul: ubah ? 'Ubah Siswa' : 'Tambah Siswa', kakiKiri: kakiKiri, isi: '<div class="f-2"><div class="f-grup"><label class="lb">NIS *</label><input class="in" name="NIS" value="' + esc(s.NIS || '') + '" maxlength="20"></div><div class="f-grup"><label class="lb">NISN (10 digit)</label><input class="in" name="NISN" inputmode="numeric" value="' + esc(s.NISN || '') + '" maxlength="10"></div></div>' +
        '<div class="f-grup"><label class="lb">Nama lengkap *</label><input class="in" name="nama" value="' + esc(s.nama || '') + '" maxlength="100"></div><div class="f-2"><div class="f-grup"><label class="lb">Jenis kelamin</label><select class="in" name="jenis_kelamin"><option value="L"' + (s.jenis_kelamin === 'L' ? ' selected' : '') + '>Laki-laki (L)</option><option value="P"' + (s.jenis_kelamin === 'P' ? ' selected' : '') + '>Perempuan (P)</option></select></div>' +
        '<div class="f-grup"><label class="lb">Status</label><select class="in" name="status">' + ['aktif', 'pindah', 'lulus'].map(function (x) { return '<option value="' + x + '"' + (s.status === x ? ' selected' : '') + '>' + x.charAt(0).toUpperCase() + x.slice(1) + '</option>'; }).join('') + '</select></div></div>',
        simpan: function (f) { f.id_siswa = s.id_siswa; return Data.tulis('siswa.simpan', App.pay(f), segarkan()).then(function () { toast(ubah ? 'Data siswa diperbarui' : 'Siswa ditambahkan'); App.route(); }); } });
      var hp = $('#fd-hapus', m.el); if (hp) hp.onclick = function () {
        Modal.konfirmasi({ judul: 'Hapus permanen', html: 'Menghapus <b>' + esc(s.nama) + '</b> juga menghapus <b>seluruh nilai, kehadiran, dan pesan</b> siswa ini. Tindakan tidak dapat dibatalkan.', ya: 'Lanjut ke PIN', bahaya: true }).then(function (y) {
          if (!y) return; m.tutup(); Modal.pin('Hapus permanen ' + s.nama, function (pin) { return Data.tulis('siswa.hapus', { id_siswa: s.id_siswa, _pin: pin }, segarkan()).then(function () { toast('Siswa dihapus'); App.route(); }); });
        });
      };
    }
    function dialogImporSiswa() {
      var st = { baris: [], hasil: null };
      var m = Modal.buka({ judul: 'Impor Siswa dari Excel / CSV', sub: 'Kolom: NIS, NISN, Nama, L/P', kelas: 'lebar', isi: '<div id="im"></div>', kunci: true });
      var tpl = function () { unduhBlob(Xlsx.tulis('Siswa', [['NIS', 'NISN', 'Nama', 'L/P'], ['20260101', '0123456789', 'Contoh Nama Siswa', 'L']], [14, 16, 32, 8]), 'template_siswa.xlsx'); };
      var tampil = function (langkah) {
        var im = $('#im', m.el), kaki = '';
        var lk = '<div class="langkah"><div class="' + (langkah > 1 ? 'selesai ' : '') + (langkah === 1 ? 'aktif' : '') + '">1. Unggah Berkas</div><div class="' + (langkah > 2 ? 'selesai ' : '') + (langkah === 2 ? 'aktif' : '') + '">2. Pratinjau & Validasi</div><div class="' + (langkah === 3 ? 'aktif' : '') + '">3. Selesai</div></div>';
        if (langkah === 1) im.innerHTML = lk + '<label class="dropzona" id="dz" tabindex="0">' + Ikon('cloud', 'lg') + '<p class="tebal mt-s">Klik atau seret berkas .xlsx / .csv ke sini</p><p class="muted kecil">Maksimal 5 MB, 400 baris</p><input type="file" id="berkas" accept=".xlsx,.csv,.txt" hidden></label><p class="mt-m"><button class="btn btn-teks btn-sm" id="unduh-tpl">' + Ikon('download', 'sm') + ' Unduh template Excel</button></p><p class="galat-teks" id="im-g"></p>';
        if (langkah === 2) {
          var r = st.hasil; im.innerHTML = lk + '<div class="baris-sp wrap"><b>Pratinjau Data Siswa</b><div class="baris"><span class="chip chip-hijau">' + r.valid + ' baris valid</span>' + (r.salah ? '<span class="chip chip-merah">' + r.salah + ' baris bermasalah</span>' : '') + '</div></div><div class="tbl-bungkus mt-s" style="max-height:320px;overflow:auto"><table class="tbl"><thead><tr><th>Baris</th><th>NIS</th><th>Nama</th><th>Status</th></tr></thead><tbody>' +
            r.hasil.map(function (x) { return '<tr class="' + (x.status === 'Valid' ? '' : 'baris-salah') + '"><td>' + x.baris + '</td><td>' + esc(x.NIS) + '</td><td>' + esc(x.nama) + '</td><td><span class="chip ' + (x.status === 'Valid' ? 'chip-hijau' : 'chip-merah') + '">' + esc(x.status) + '</span></td></tr>'; }).join('') + '</tbody></table></div>';
          kaki = '<span class="muted kecil tumbuh">Baris bermasalah akan dilewati.</span><button class="btn btn-garis" id="ganti">Ganti Berkas</button><button class="btn btn-utama" id="simpan-im"' + (r.valid ? '' : ' disabled') + '>Simpan ' + r.valid + ' Siswa Valid</button>';
        }
        if (langkah === 3) { im.innerHTML = lk + '<div class="kosong">' + Ikon('checkc') + '<h2>' + st.hasil.valid + ' siswa berhasil diimpor</h2><p class="muted mt-s">Buka tab Orang Tua untuk melengkapi data wali dan membuat PIN.</p></div>'; kaki = '<button class="btn btn-utama" data-tutup>Selesai</button>'; }
        var kk = $('.modal-kaki', m.el); if (!kk) { kk = document.createElement('div'); kk.className = 'modal-kaki'; $('.modal', m.el).appendChild(kk); } kk.innerHTML = kaki; kk.style.display = kaki ? '' : 'none';
        if (langkah === 1) { var dz = $('#dz', m.el), inp = $('#berkas', m.el); $('#unduh-tpl', m.el).onclick = tpl; inp.onchange = function () { baca(inp.files[0]); }; dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('angkat'); }); dz.addEventListener('dragleave', function () { dz.classList.remove('angkat'); }); dz.addEventListener('drop', function (e) { e.preventDefault(); dz.classList.remove('angkat'); baca(e.dataTransfer.files[0]); }); dz.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.click(); }); }
        if (langkah === 2) { $('#ganti', m.el).onclick = function () { tampil(1); }; $('#simpan-im', m.el).onclick = function () { var b = this; b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyimpan…'; kirim(true).then(function (r) { st.hasil = r; Data.basi(); tampil(3); }).catch(function (e) { b.disabled = false; galatUI(e); }); }; }
      };
      function kirim(simpan) {
        var potong = []; for (var i = 0; i < st.baris.length; i += 200) potong.push(st.baris.slice(i, i + 200));
        var tot = { hasil: [], valid: 0, salah: 0 };
        return potong.reduce(function (pr, c) { return pr.then(function () { return API.ambil('siswa.impor', App.pay({ baris: c, simpan: simpan })).then(function (r) { tot.hasil = tot.hasil.concat(r.hasil); tot.valid += r.valid; tot.salah += r.salah; }); }); }, Promise.resolve()).then(function () { return tot; });
      }
      function baca(file) {
        if (!file) return; var g = $('#im-g', m.el); g.textContent = '';
        Xlsx.bacaBerkas(file).then(function (r) {
          var b = r.baris; if (b.length < 2) throw new Error('Berkas kosong atau hanya berisi judul kolom.');
          var peta = {}; b[0].forEach(function (h, i) { var k = String(h).toLowerCase().replace(/[^a-z]/g, ''); if (k === 'nis') peta.NIS = i; else if (k === 'nisn') peta.NISN = i; else if (/^nama/.test(k)) peta.nama = i; else if (/^(jk|jeniskelamin|kelamin|lp|gender)$/.test(k)) peta.jk = i; });
          if (peta.NIS === undefined || peta.nama === undefined) throw new Error('Kolom NIS dan Nama tidak ditemukan pada baris pertama.');
          st.baris = b.slice(1, 401).map(function (row, i) { return { no: i + 2, NIS: String(row[peta.NIS] === undefined ? '' : row[peta.NIS]).trim(), NISN: peta.NISN === undefined ? '' : String(row[peta.NISN] === undefined ? '' : row[peta.NISN]).trim(), nama: String(row[peta.nama] === undefined ? '' : row[peta.nama]).trim(), jenis_kelamin: peta.jk === undefined ? '' : String(row[peta.jk] || '').trim() }; }).filter(function (x) { return x.NIS || x.nama; });
          return kirim(false);
        }).then(function (r) { st.hasil = r; tampil(2); }).catch(function (e) { g.textContent = e.message; });
      }
      tampil(1);
    }
    App.baca('siswa.list', p, function (d, src, e) { if (!d) { body.innerHTML = App.galatKartu(e); return; } data = d; gambar(); });
  }

  /* ===== Orang Tua ===== */
  function tabOrtu(body) {
    var p = App.pay(), data = null;
    var chip = function (s) { return s === 'aktif' ? '<span class="chip chip-hijau">Aktif</span>' : s === 'nonaktif' ? '<span class="chip chip-merah">Nonaktif</span>' : '<span class="chip chip-abu">Belum ada PIN</span>'; };
    var gambar = function () {
      var q = UI.ortuCari.toLowerCase(), l = data.ortu.filter(function (o) { return o.status_siswa === 'aktif' && (!q || (o.nama + ' ' + o.nama_wali).toLowerCase().indexOf(q) >= 0); });
      var h = '<div class="kartu kartu-tabel"><div class="baris-sp wrap"><div><h2>Orang Tua & Akses Portal</h2><div class="muted kecil">Tautan unik + PIN 6 digit per siswa. PIN hanya tampil sekali saat dibuat.</div></div><div class="alat-tabel"><div class="cari-in">' + Ikon('search', 'sm') + '<input class="in" id="o-cari" placeholder="Cari siswa atau wali…" value="' + esc(UI.ortuCari) + '"></div><button class="btn btn-garis" data-aksi="impor">' + Ikon('upload', 'sm') + ' Impor Excel</button><button class="btn btn-utama" data-aksi="semua">' + Ikon('key', 'sm') + ' Buat PIN untuk yang belum</button></div></div>' +
        '<div class="tbl-bungkus mt-m"><table class="tbl"><thead><tr><th>Siswa</th><th>Orang Tua / Wali</th><th>WhatsApp</th><th>Akses</th><th class="kanan">Aksi</th></tr></thead><tbody>';
      if (!l.length) h += '<tr><td colspan="5"><div class="kosong">' + Ikon('users') + '<p>Belum ada data.</p></div></td></tr>';
      l.forEach(function (o) { h += '<tr><td class="tebal">' + esc(o.nama) + '</td><td>' + (o.nama_wali ? esc(o.nama_wali) + ' <span class="muted kecil">(' + esc(o.hubungan || '-') + ')</span>' : '<span class="muted">–</span>') + '</td><td>' + esc(o.nomor_wa || '–') + (o.kontak_lain && o.kontak_lain.length ? ' <span class="chip chip-biru" title="' + esc(o.kontak_lain.map(function (c) { return (c.nama || c.hubungan || 'Kontak') + ': ' + c.nomor; }).join(' • ')) + '">+' + o.kontak_lain.length + '</span>' : '') + '</td><td>' + chip(o.status_token) + '</td><td class="kanan" style="white-space:nowrap">' +
        '<button class="ikon-btn pri" data-aksi="ubah" data-id="' + o.id_siswa + '" title="Ubah data" aria-label="Ubah data ' + esc(o.nama) + '">' + Ikon('pencil') + '</button><button class="ikon-btn pri" data-aksi="pin" data-id="' + o.id_siswa + '" title="Buat PIN baru" aria-label="Buat PIN ' + esc(o.nama) + '">' + Ikon('key') + '</button><button class="ikon-btn pri" data-aksi="salin" data-id="' + o.id_siswa + '" title="Salin tautan" aria-label="Salin tautan ' + esc(o.nama) + '">' + Ikon('link') + '</button>' +
        (o.status_token !== 'belum' ? '<button class="ikon-btn ' + (o.status_token === 'aktif' ? 'bad' : 'pri') + '" data-aksi="toggle" data-id="' + o.id_siswa + '" title="' + (o.status_token === 'aktif' ? 'Nonaktifkan akses' : 'Aktifkan akses') + '">' + Ikon(o.status_token === 'aktif' ? 'lock' : 'check') + '</button>' : '') + '</td></tr>'; });
      body.innerHTML = h + '</tbody></table></div></div>';
      var ci = $('#o-cari', body); ci.oninput = debounce(function () { UI.ortuCari = ci.value; var pos = ci.selectionStart; gambar(); var c2 = $('#o-cari', body); c2.focus(); c2.setSelectionRange(pos, pos); }, 160);
    };
    var cari = function (id) { return data.ortu.filter(function (o) { return o.id_siswa === id; })[0]; };
    function buatPin(ids, token) {
      var m = Modal.buka({ judul: 'Buat PIN Orang Tua', sub: ids.length + ' siswa', kelas: 'kecil', isi: '<p>PIN lama (jika ada) tidak berlaku lagi dan sesi orang tua akan keluar otomatis.</p><label class="baris mt-m" style="cursor:pointer"><input type="checkbox" id="pn-token"> <span>Buat juga <b>tautan baru</b> (tautan lama mati)</span></label><label class="baris mt-s" style="cursor:pointer"><input type="checkbox" id="pn-wa"> <span>Kirim tautan + PIN lewat WhatsApp <span class="muted kecil">(jika notifikasi aktif)</span></span></label>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="pn-ok">Buat PIN</button>' });
      $('#pn-ok', m.el).onclick = function () {
        var tb = $('#pn-token', m.el).checked, wa = $('#pn-wa', m.el).checked; m.el.querySelector('.modal-isi').innerHTML = '<div class="kosong"><span class="spin gelap"></span><p class="mt-s">Membuat PIN…</p></div>'; $('.modal-kaki', m.el).remove();
        var potong = []; for (var i = 0; i < ids.length; i += 12) potong.push(ids.slice(i, i + 12)); var hasil = [], antre = 0;
        potong.reduce(function (pr, c) { return pr.then(function () { return API.ambil('ortu.buat_pin', App.pay({ ids: c, token_baru: tb, kirim_wa: wa })).then(function (r) { hasil = hasil.concat(r.hasil); antre += r.antre; }); }); }, Promise.resolve())
          .then(function () { Data.basi(); m.tutup(); tampilPin(hasil, antre); App.route(); }).catch(function (e) { m.tutup(); galatUI(e); });
      };
    }
    function tampilPin(hasil, antre) {
      var csv = 'Siswa;Wali;WhatsApp;PIN;Tautan\n' + hasil.map(function (x) { return [x.nama, x.nama_wali, x.nomor_wa, x.pin, x.tautan].join(';'); }).join('\n');
      var m = Modal.buka({ judul: 'PIN berhasil dibuat', sub: 'Catat atau unduh SEKARANG — PIN tidak dapat ditampilkan lagi.', kelas: 'lebar', kunci: true, isi: (antre ? '<p class="chip chip-hijau" style="margin-bottom:12px">' + antre + ' pesan WhatsApp masuk antrean pengiriman</p>' : '') +
        '<div class="tbl-bungkus" style="max-height:50vh;overflow:auto"><table class="tbl"><thead><tr><th>Siswa</th><th>PIN</th><th>Tautan</th></tr></thead><tbody>' + hasil.map(function (x, i) { return '<tr><td class="tebal">' + esc(x.nama) + '<br><span class="muted kecil">' + esc(x.nama_wali || '') + '</span></td><td><span class="kotak-pin" style="font-size:16px;padding:6px 12px">' + esc(x.pin) + '</span></td><td><button class="btn btn-sm btn-garis" data-salin="' + i + '">' + Ikon('link', 'sm') + ' Salin tautan + PIN</button></td></tr>'; }).join('') + '</tbody></table></div>',
        kaki: '<button class="btn btn-garis" id="pn-csv">' + Ikon('download', 'sm') + ' Unduh CSV</button><button class="btn btn-utama utama" data-tutup>Sudah saya catat</button>' });
      $('#pn-csv', m.el).onclick = function () { unduhBlob(new Blob(['\uFEFF' + csv], { type: 'text/csv' }), 'pin_orang_tua.csv'); };
      m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-salin]'); if (!b) return; var x = hasil[Number(b.dataset.salin)]; salinTeks('Portal raport ' + x.nama + '\nTautan: ' + x.tautan + '\nPIN: ' + x.pin); });
    }
    delegasi(body, {
      semua: function () { var ids = data.ortu.filter(function (o) { return o.status_siswa === 'aktif' && o.status_token === 'belum'; }).map(function (o) { return o.id_siswa; }); if (!ids.length) return toast('Semua siswa sudah memiliki PIN'); buatPin(ids); },
      pin: function (t) { buatPin([t.dataset.id]); },
      salin: function (t) { var o = cari(t.dataset.id); salinTeks(o.tautan); },
      toggle: function (t) { var o = cari(t.dataset.id), aktif = o.status_token !== 'aktif'; Data.tulis('ortu.status', App.pay({ id_siswa: o.id_siswa, aktif: aktif }), [['ortu.list', p]]).then(function () { toast(aktif ? 'Akses diaktifkan' : 'Akses dinonaktifkan'); App.route(); }).catch(galatUI); },
      impor: dialogImporOrtu,
      ubah: function (t) {
        var o = cari(t.dataset.id), HUB = ['', 'Ayah', 'Ibu', 'Wali', 'Kakek', 'Nenek', 'Paman', 'Bibi', 'Lainnya'];
        var barisKl = function (c) { c = c || {}; return '<div class="kl-baris"><input class="in kl-nama" placeholder="Nama" value="' + esc(c.nama || '') + '" maxlength="80" aria-label="Nama kontak lain"><select class="in kl-hub" aria-label="Hubungan">' + HUB.map(function (x) { return '<option value="' + x + '"' + ((c.hubungan || '') === x ? ' selected' : '') + '>' + (x || 'Hubungan') + '</option>'; }).join('') + '</select><input class="in kl-nomor" inputmode="tel" placeholder="08xxxxxxxxxx" value="' + esc(c.nomor || '') + '" aria-label="Nomor WhatsApp kontak lain"><button type="button" class="ikon-btn bad" data-hapus-kl aria-label="Hapus kontak">' + Ikon('trash') + '</button></div>'; };
        var m = formDialog({ judul: 'Data Orang Tua', sub: o.nama, isi: '<div class="f-2"><div class="f-grup"><label class="lb">Nama orang tua / wali</label><input class="in" name="nama_wali" value="' + esc(o.nama_wali) + '"></div><div class="f-grup"><label class="lb">Hubungan</label><select class="in" name="hubungan">' + ['', 'Ayah', 'Ibu', 'Wali'].map(function (x) { return '<option' + (o.hubungan === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></div></div>' +
          '<div class="f-grup"><label class="lb">Nomor WhatsApp utama</label><input class="in" name="nomor_wa" inputmode="tel" placeholder="08xxxxxxxxxx" value="' + esc(o.nomor_wa) + '"></div><div class="f-grup"><label class="lb">Email (opsional)</label><input class="in" name="email" type="email" value="' + esc(o.email) + '"></div>' +
          '<div class="f-grup"><label class="lb">Kontak lainnya <span class="muted kecil">(opsional, maksimal 5)</span></label><p class="muted kecil" style="margin:-2px 0 8px">Nomor tambahan (mis. ibu, wali lain) ikut menerima tautan, PIN, dan pesan WhatsApp.</p><div id="kl-daftar">' + (o.kontak_lain || []).map(barisKl).join('') + '</div><input type="hidden" name="kontak_lain"><button type="button" class="btn btn-garis btn-sm" id="kl-tambah">' + Ikon('plus', 'sm') + ' Tambah kontak lain</button></div>',
          simpan: function (f, mm) {
            var lain = $$('.kl-baris', mm.el).map(function (r) { return { nama: $('.kl-nama', r).value, hubungan: $('.kl-hub', r).value, nomor: $('.kl-nomor', r).value }; });
            return Data.tulis('ortu.simpan', App.pay({ id_siswa: o.id_siswa, nama_wali: f.nama_wali, hubungan: f.hubungan, nomor_wa: f.nomor_wa, email: f.email, kontak_lain: lain }), [['ortu.list', p]]).then(function () { toast('Data orang tua disimpan'); App.route(); });
          } });
        var daftar = $('#kl-daftar', m.el), tambah = $('#kl-tambah', m.el);
        var cek = function () { tambah.disabled = $$('.kl-baris', m.el).length >= 5; };
        tambah.onclick = function () { daftar.insertAdjacentHTML('beforeend', barisKl()); cek(); var b = $$('.kl-nama', m.el); b[b.length - 1].focus(); };
        m.el.addEventListener('click', function (e) { var h = e.target.closest('[data-hapus-kl]'); if (h) { h.closest('.kl-baris').remove(); cek(); } }); cek();
      }
    });
    /* ----- impor orang tua dari Excel / CSV ----- */
    function dialogImporOrtu() {
      var st = { baris: [], hasil: null };
      var m = Modal.buka({ judul: 'Impor Orang Tua dari Excel / CSV', sub: 'Cocokkan lewat NIS (atau nama siswa). Sel kosong tidak menghapus data lama.', kelas: 'lebar', isi: '<div id="im"></div>', kunci: true });
      var tpl = function () {
        Data.baca('siswa.list', p, function () { }).then(function (d) {
          var head = ['NIS', 'Nama Siswa', 'Nama Orang Tua/Wali', 'Hubungan', 'No. WhatsApp', 'Email', 'Kontak 2 - Nama', 'Kontak 2 - Hubungan', 'Kontak 2 - No. WA', 'Kontak 3 - Nama', 'Kontak 3 - Hubungan', 'Kontak 3 - No. WA', 'Kontak 4 - Nama', 'Kontak 4 - Hubungan', 'Kontak 4 - No. WA'];
          var rows = [head].concat(d.siswa.filter(function (s) { return s.status === 'aktif'; }).map(function (s) { var o = data ? data.ortu.filter(function (x) { return x.id_siswa === s.id_siswa; })[0] : null; return [s.NIS, s.nama, o ? o.nama_wali : '', o ? o.hubungan : '', o ? o.nomor_wa : '', o ? o.email : '']; }));
          unduhBlob(Xlsx.tulis('Orang Tua', rows, [14, 28, 26, 12, 18, 24, 20, 14, 18, 20, 14, 18, 20, 14, 18]), 'template_orang_tua_' + (App.profil ? App.profil.nama_kelas : 'kelas') + '.xlsx'); toast('Template diunduh (sudah berisi NIS & nama siswa)');
        }).catch(galatUI);
      };
      var tampil = function (lk) {
        var im = $('#im', m.el), kaki = '';
        var lkh = '<div class="langkah"><div class="' + (lk > 1 ? 'selesai ' : '') + (lk === 1 ? 'aktif' : '') + '">1. Unggah Berkas</div><div class="' + (lk > 2 ? 'selesai ' : '') + (lk === 2 ? 'aktif' : '') + '">2. Pratinjau & Validasi</div><div class="' + (lk === 3 ? 'aktif' : '') + '">3. Selesai</div></div>';
        if (lk === 1) im.innerHTML = lkh + '<label class="dropzona" id="dz" tabindex="0">' + Ikon('cloud', 'lg') + '<p class="tebal mt-s">Klik atau seret berkas .xlsx / .csv ke sini</p><p class="muted kecil">Maksimal 5 MB, 300 baris. Kolom kontak lain: “Kontak 2 - Nama / Hubungan / No. WA” (sampai Kontak 6).</p><input type="file" id="berkas" accept=".xlsx,.csv,.txt" hidden></label><p class="mt-m"><button class="btn btn-teks btn-sm" id="unduh-tpl">' + Ikon('download', 'sm') + ' Unduh template Excel</button></p><p class="galat-teks" id="im-g"></p>';
        if (lk === 2) {
          var r = st.hasil; im.innerHTML = lkh + '<div class="baris-sp wrap"><b>Pratinjau Data Orang Tua</b><div class="baris"><span class="chip chip-hijau">' + r.valid + ' baris valid</span>' + (r.salah ? '<span class="chip chip-merah">' + r.salah + ' baris bermasalah</span>' : '') + '</div></div><div class="tbl-bungkus mt-s" style="max-height:320px;overflow:auto"><table class="tbl"><thead><tr><th>Baris</th><th>Siswa</th><th>Orang Tua / Wali</th><th>WhatsApp</th><th class="c">Kontak lain</th><th>Status</th></tr></thead><tbody>' +
            r.hasil.map(function (x) { return '<tr class="' + (x.status === 'Valid' ? '' : 'baris-salah') + '"><td>' + x.baris + '</td><td class="tebal">' + esc(x.siswa) + '</td><td>' + esc(x.wali || '–') + '</td><td>' + esc(x.wa || '–') + '</td><td class="c">' + (x.lain || '–') + '</td><td><span class="chip ' + (x.status === 'Valid' ? 'chip-hijau' : 'chip-merah') + '">' + esc(x.status) + '</span></td></tr>'; }).join('') + '</tbody></table></div>';
          kaki = '<span class="muted kecil tumbuh">Baris bermasalah dilewati. Perbaiki di berkas lalu unggah ulang bila perlu.</span><button class="btn btn-garis" id="ganti">Ganti Berkas</button><button class="btn btn-utama" id="simpan-im"' + (r.valid ? '' : ' disabled') + '>Simpan ' + r.valid + ' Data Valid</button>';
        }
        if (lk === 3) { im.innerHTML = lkh + '<div class="kosong">' + Ikon('checkc') + '<h2>' + st.hasil.valid + ' data orang tua tersimpan</h2><p class="muted mt-s">Lanjutkan dengan “Buat PIN untuk yang belum” agar orang tua bisa masuk.</p></div>'; kaki = '<button class="btn btn-utama" data-tutup>Selesai</button>'; }
        var kk = $('.modal-kaki', m.el); if (!kk) { kk = document.createElement('div'); kk.className = 'modal-kaki'; $('.modal', m.el).appendChild(kk); } kk.innerHTML = kaki; kk.style.display = kaki ? '' : 'none';
        if (lk === 1) { var dz = $('#dz', m.el), inp = $('#berkas', m.el); $('#unduh-tpl', m.el).onclick = tpl; inp.onchange = function () { baca(inp.files[0]); }; dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('angkat'); }); dz.addEventListener('dragleave', function () { dz.classList.remove('angkat'); }); dz.addEventListener('drop', function (e) { e.preventDefault(); dz.classList.remove('angkat'); baca(e.dataTransfer.files[0]); }); dz.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.click(); }); }
        if (lk === 2) { $('#ganti', m.el).onclick = function () { tampil(1); }; $('#simpan-im', m.el).onclick = function () { var b = this; b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyimpan…'; kirim(true).then(function (r2) { st.hasil = r2; Data.basi(); Data.bersih(); tampil(3); }).catch(function (e) { b.disabled = false; galatUI(e); }); }; }
      };
      function kirim(simpan) {
        var potong = []; for (var i = 0; i < st.baris.length; i += 150) potong.push(st.baris.slice(i, i + 150)); var tot = { hasil: [], valid: 0, salah: 0 };
        return potong.reduce(function (pr, c) { return pr.then(function () { return API.ambil('ortu.impor', App.pay({ baris: c, simpan: simpan })).then(function (r) { tot.hasil = tot.hasil.concat(r.hasil); tot.valid += r.valid; tot.salah += r.salah; }); }); }, Promise.resolve()).then(function () { return tot; });
      }
      function baca(file) {
        if (!file) return; var g = $('#im-g', m.el); g.textContent = '';
        Xlsx.bacaBerkas(file).then(function (r) {
          var b = r.baris; if (b.length < 2) throw new Error('Berkas kosong atau hanya berisi judul kolom.');
          var peta = { lain: {}, lainGabung: -1 };
          b[0].forEach(function (h, i) {
            var raw = String(h).toLowerCase(), k = raw.replace(/[^a-z]/g, ''), mk = raw.match(/kontak\s*(\d)/);
            if (mk && Number(mk[1]) >= 2) { var n = Number(mk[1]), jenis = /hubungan/.test(raw) ? 'hubungan' : /nama/.test(raw) ? 'nama' : 'nomor'; (peta.lain[n] = peta.lain[n] || {})[jenis] = i; }
            else if (k === 'nis') peta.nis = i; else if (/^(namasiswa|siswa|namaanak|anak)$/.test(k)) peta.siswa = i;
            else if (/^(nowalain|nomorlain|nowhatsapplain|nomorwhatsapplain|kontaklain|walain|nolain)$/.test(k)) peta.lainGabung = i;
            else if (/^(namaorangtuawali|namaorangtua|namawali|orangtuawali|orangtua|wali|namaortu)$/.test(k)) peta.wali = i; else if (k === 'hubungan') peta.hubungan = i;
            else if (/^(nowhatsapp|nomorwhatsapp|nowa|nomorwa|whatsapp|wa|hp|nohp|nomorhp|telepon|notelepon)$/.test(k)) peta.wa = i; else if (k === 'email' || k === 'surel') peta.email = i;
          });
          if (peta.nis === undefined && peta.siswa === undefined) throw new Error('Kolom NIS atau Nama Siswa tidak ditemukan pada baris pertama. Gunakan template.');
          var val = function (row, i) { return i === undefined || row[i] === undefined ? '' : String(row[i]).trim(); };
          st.baris = b.slice(1, 301).map(function (row, i) {
            var lain = []; Object.keys(peta.lain).forEach(function (n) { var c = peta.lain[n]; lain.push({ nama: val(row, c.nama), hubungan: val(row, c.hubungan), nomor: val(row, c.nomor) }); });
            if (peta.lainGabung >= 0) val(row, peta.lainGabung).split(/[,;\/\n]+/).forEach(function (x) { if (x.trim()) lain.push({ nama: '', hubungan: '', nomor: x.trim() }); });
            return { no: i + 2, nis: val(row, peta.nis), nama_siswa: val(row, peta.siswa), nama_wali: val(row, peta.wali), hubungan: val(row, peta.hubungan), nomor_wa: val(row, peta.wa), email: val(row, peta.email), lain: lain };
          }).filter(function (x) { return x.nis || x.nama_siswa; });
          return kirim(false);
        }).then(function (r) { st.hasil = r; tampil(2); }).catch(function (e) { g.textContent = e.message; });
      }
      tampil(1);
    }
    App.baca('ortu.list', p, function (d, s, e) { if (!d) { body.innerHTML = App.galatKartu(e); return; } data = d; gambar(); });
  }

  /* ===== Mapel & TP ===== */
  function tabMapel(body) {
    var p = App.pay(), data = null, segar = [['mapel.list', p]];
    var gambar = function () {
      var h = '<div class="baris-sp wrap" style="margin-bottom:14px"><div><h2>Mata Pelajaran & Tujuan Pembelajaran</h2><div class="muted kecil">TP dipakai untuk menyusun deskripsi capaian otomatis di raport.</div></div><div class="baris wrap"><button class="btn btn-garis" data-aksi="kkm">' + Ikon('star', 'sm') + ' Atur KKM per Mapel</button><button class="btn btn-utama" data-aksi="tambah">' + Ikon('plus', 'sm') + ' Tambah Mapel</button></div></div><div class="mapel-kartu">';
      if (!data.mapel.length) h += '<div class="kartu kosong" style="grid-column:1/-1">' + Ikon('book') + '<p>Belum ada mata pelajaran.</p></div>';
      data.mapel.forEach(function (m, i) {
        h += '<div class="kartu"><div class="baris-sp"><div class="baris" style="min-width:0"><span class="ikon-bulat ' + PASTEL[i % 5] + '">' + Ikon(IkonMapel(m.nama_mapel, m.ikon)) + '</span><div style="min-width:0"><b style="font-size:16px">' + esc(m.nama_mapel) + '</b><div class="muted kecil">Kelompok ' + esc(m.kelompok) + ' • ' + m.jml_penilaian + ' penilaian</div><div class="mt-s"><span class="chip ' + (m.kkm === null ? 'chip-abu' : 'chip-ungu') + '" title="' + (m.kkm === null ? 'Mengikuti KKM bawaan kelas' : 'KKM khusus mata pelajaran ini') + '">KKM ' + angkaId(m.kkm_efektif, 1) + (m.kkm === null ? ' (ikut kelas)' : '') + '</span></div></div></div><div style="white-space:nowrap"><button class="ikon-btn pri" data-aksi="ubah" data-id="' + m.id_mapel + '" aria-label="Ubah ' + esc(m.nama_mapel) + '">' + Ikon('pencil') + '</button><button class="ikon-btn bad" data-aksi="hapus" data-id="' + m.id_mapel + '" aria-label="Hapus ' + esc(m.nama_mapel) + '">' + Ikon('trash') + '</button></div></div>';
        m.tp.forEach(function (t) { h += '<div class="tp-item"><b class="chip chip-biru">' + esc(t.kode || 'TP') + '</b><span class="tumbuh">' + esc(t.deskripsi) + '</span><button class="ikon-btn" style="width:28px;height:28px" data-aksi="ubah-tp" data-id="' + t.id_tp + '" data-m="' + m.id_mapel + '" aria-label="Ubah TP">' + Ikon('pencil', 'sm') + '</button><button class="ikon-btn bad" style="width:28px;height:28px" data-aksi="hapus-tp" data-id="' + t.id_tp + '" aria-label="Hapus TP">' + Ikon('close', 'sm') + '</button></div>'; });
        h += '<button class="btn btn-teks btn-sm mt-s" data-aksi="tambah-tp" data-m="' + m.id_mapel + '">' + Ikon('plus', 'sm') + ' Tambah TP</button></div>';
      });
      body.innerHTML = h + '</div>';
    };
    var cari = function (id) { return data.mapel.filter(function (m) { return m.id_mapel === id; })[0]; };
    var dlgMapel = function (m) {
      m = m || { kelompok: 'A', urutan: data.mapel.length + 1 };
      formDialog({ judul: m.id_mapel ? 'Ubah Mata Pelajaran' : 'Tambah Mata Pelajaran', kelas: 'kecil', isi: '<div class="f-grup"><label class="lb">Nama mata pelajaran *</label><input class="in" name="nama_mapel" value="' + esc(m.nama_mapel || '') + '"></div><div class="f-2"><div class="f-grup"><label class="lb">Kelompok</label><select class="in" name="kelompok"><option' + (m.kelompok === 'A' ? ' selected' : '') + '>A</option><option' + (m.kelompok === 'B' ? ' selected' : '') + '>B</option></select></div><div class="f-grup"><label class="lb">Urutan di raport</label><input class="in" name="urutan" type="number" min="1" value="' + esc(m.urutan) + '"></div></div><div class="f-grup"><label class="lb">KKM mata pelajaran</label><input class="in" name="kkm" type="number" min="0" max="100" step="0.5" inputmode="decimal" placeholder="Kosong = ikut KKM kelas (' + esc(App.profil ? App.profil.kkm : 75) + ')" value="' + esc(m.kkm === null || m.kkm === undefined ? '' : m.kkm) + '"><p class="muted kecil mt-s">Nilai di bawah KKM ini ditandai “perlu pendampingan” di Rekap & Analisa.</p></div>',
        simpan: function (f) { f.id_mapel = m.id_mapel; f.ikon = m.ikon; return Data.tulis('mapel.simpan', App.pay(f), segar).then(function () { toast('Mata pelajaran disimpan'); App.route(); }); } });
    };
    var dlgTp = function (idMapel, t) {
      t = t || {};
      formDialog({ judul: t.id_tp ? 'Ubah TP' : 'Tambah Tujuan Pembelajaran', kelas: 'kecil', isi: '<div class="f-grup"><label class="lb">Kode</label><input class="in" name="kode" placeholder="TP 1" value="' + esc(t.kode || '') + '"></div><div class="f-grup"><label class="lb">Deskripsi *</label><textarea class="in" name="deskripsi" placeholder="memahami operasi hitung pecahan">' + esc(t.deskripsi || '') + '</textarea><p class="muted kecil mt-s">Tulis tanpa awalan “Peserta didik…” agar kalimat deskripsi di raport mengalir.</p></div>',
        simpan: function (f) { f.id_mapel = idMapel; f.id_tp = t.id_tp; return Data.tulis('tp.simpan', App.pay(f), segar).then(function () { toast('TP disimpan'); App.route(); }); } });
    };
    /* ----- KKM semua mapel dalam satu tabel ----- */
    function dlgKkm() {
      var def = App.profil ? App.profil.kkm : 75;
      var m = Modal.buka({ judul: 'Standar KKM per Mata Pelajaran', sub: 'Kosongkan untuk mengikuti KKM bawaan kelas (' + def + ').', isi: '<div class="baris wrap" style="margin-bottom:12px"><span class="muted kecil">Isi semua dengan:</span><input class="in" id="kk-semua" type="number" min="0" max="100" step="0.5" style="width:110px" placeholder="mis. 75"><button class="btn btn-garis btn-sm" id="kk-terapkan">Terapkan ke semua</button><button class="btn btn-teks btn-sm" id="kk-kosong">Kosongkan semua</button></div><div class="tbl-bungkus"><table class="tbl"><thead><tr><th>Mata Pelajaran</th><th style="width:150px">KKM</th></tr></thead><tbody>' +
        data.mapel.map(function (x) { return '<tr><td><b>' + esc(x.nama_mapel) + '</b></td><td><input class="in kk-in" data-id="' + x.id_mapel + '" type="number" min="0" max="100" step="0.5" inputmode="decimal" placeholder="' + def + '" value="' + (x.kkm === null ? '' : x.kkm) + '" aria-label="KKM ' + esc(x.nama_mapel) + '"></td></tr>'; }).join('') + '</tbody></table></div><p class="galat-teks" id="kk-g"></p>',
        kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="kk-ok">Simpan KKM</button>' });
      $('#kk-terapkan', m.el).onclick = function () { var v = $('#kk-semua', m.el).value; $$('.kk-in', m.el).forEach(function (i) { i.value = v; }); };
      $('#kk-kosong', m.el).onclick = function () { $$('.kk-in', m.el).forEach(function (i) { i.value = ''; }); };
      $('#kk-ok', m.el).onclick = function () { var b = this; b.disabled = true; $('#kk-g', m.el).textContent = ''; Data.tulis('mapel.kkm_simpan', App.pay({ items: $$('.kk-in', m.el).map(function (i) { return { id_mapel: i.dataset.id, kkm: i.value }; }) }), segar).then(function () { m.tutup(); toast('KKM mata pelajaran disimpan'); App.route(); }).catch(function (e) { b.disabled = false; $('#kk-g', m.el).textContent = e.message; }); };
    }
    delegasi(body, {
      tambah: function () { dlgMapel(); }, ubah: function (t) { dlgMapel(cari(t.dataset.id)); }, kkm: dlgKkm,
      hapus: function (t) { var m = cari(t.dataset.id); Modal.konfirmasi({ judul: 'Hapus mata pelajaran', html: 'Menghapus <b>' + esc(m.nama_mapel) + '</b> juga menghapus <b>semua TP, asesmen, dan nilai</b> mapel ini.', ya: 'Hapus', bahaya: true }).then(function (y) { if (y) Data.tulis('mapel.hapus', App.pay({ id_mapel: m.id_mapel }), segar).then(function () { toast('Mata pelajaran dihapus'); App.route(); }).catch(galatUI); }); },
      'tambah-tp': function (t) { dlgTp(t.dataset.m); },
      'ubah-tp': function (t) { var m = cari(t.dataset.m); dlgTp(m.id_mapel, m.tp.filter(function (x) { return x.id_tp === t.dataset.id; })[0]); },
      'hapus-tp': function (t) { Data.tulis('tp.hapus', App.pay({ id_tp: t.dataset.id }), segar).then(function () { toast('TP dihapus'); App.route(); }).catch(galatUI); }
    });
    App.baca('mapel.list', p, function (d, s, e) { if (!d) { body.innerHTML = App.galatKartu(e); return; } data = d; gambar(); });
  }

  /* ===== Skala predikat ===== */
  function tabSkala(body) {
    var p = App.pay(), rows = null, kkm = 75;
    var gambar = function () {
      var h = '<div class="kartu"><div class="baris-sp wrap"><div><h2>Skala Predikat</h2><div class="muted kecil">Predikat ditentukan dari nilai akhir yang dibulatkan. Rentang harus menyambung dari 0 sampai 100. KKM bawaan kelas: <b>' + kkm + '</b> (KKM tiap mapel diatur di tab Mapel & TP).</div></div></div><div class="mt-m"><div class="skala-baris muted kecil tebal"><span>Predikat</span><span>Dari</span><span>Sampai</span><span>Keterangan</span><span></span></div>';
      rows.forEach(function (r, i) { h += '<div class="skala-baris"><input class="in" data-k="predikat" data-i="' + i + '" value="' + esc(r.predikat) + '" maxlength="5" aria-label="Predikat"><input class="in" data-k="bawah" data-i="' + i + '" type="number" min="0" max="100" value="' + r.bawah + '" aria-label="Dari"><input class="in" data-k="atas" data-i="' + i + '" type="number" min="0" max="100" value="' + r.atas + '" aria-label="Sampai"><input class="in" data-k="label" data-i="' + i + '" value="' + esc(r.label) + '" aria-label="Keterangan"><button class="ikon-btn bad" data-aksi="hapus" data-i="' + i + '" aria-label="Hapus baris">' + Ikon('trash') + '</button></div>'; });
      h += '</div><p class="galat-teks" id="sk-g"></p><div class="baris mt-m"><button class="btn btn-garis" data-aksi="tambah">' + Ikon('plus', 'sm') + ' Tambah baris</button><button class="btn btn-utama" data-aksi="simpan">Simpan Skala</button></div></div>';
      body.innerHTML = h;
      $$('input[data-k]', body).forEach(function (i) { i.oninput = function () { rows[Number(i.dataset.i)][i.dataset.k] = i.dataset.k === 'bawah' || i.dataset.k === 'atas' ? Number(i.value) : i.value; }; });
    };
    delegasi(body, {
      tambah: function () { rows.push({ predikat: '', bawah: 0, atas: 0, label: '' }); gambar(); }, hapus: function (t) { rows.splice(Number(t.dataset.i), 1); gambar(); },
      simpan: function (t) { t.disabled = true; Data.tulis('skala.simpan', App.pay({ skala: rows }), [['skala.list', p]]).then(function () { toast('Skala disimpan & nilai dihitung ulang'); App.route(); }).catch(function (e) { t.disabled = false; $('#sk-g', body).textContent = e.message; }); }
    });
    App.baca('skala.list', p, function (d, s, e) { if (!d) { body.innerHTML = App.galatKartu(e); return; } rows = d.skala.slice().sort(function (a, b) { return b.bawah - a.bawah; }).map(function (x) { return { predikat: x.predikat, bawah: x.bawah, atas: x.atas, label: x.label }; }); kkm = d.kkm; gambar(); });
  }

  /* ===== Profil kelas ===== */
  function tabKelas(body) {
    var daftar = null, pilih = App.kid;
    var field = function (n, lb, v, o) { o = o || {}; return '<div class="f-grup"><label class="lb">' + lb + '</label><input class="in" name="' + n + '" value="' + esc(v === undefined ? '' : v) + '" ' + (o.tipe ? 'type="' + o.tipe + '"' : '') + (o.ph ? ' placeholder="' + o.ph + '"' : '') + '></div>'; };
    var gambar = function () {
      var k = daftar.kelas.filter(function (x) { return x.id_kelas === pilih; })[0] || null, baru = !k; k = k || { semester: '1', kkm: 75, kurikulum: 'Kurikulum Merdeka' };
      var h = '<div class="kartu"><div class="baris-sp wrap"><div><h2>' + (baru ? 'Kelas Baru' : 'Profil Kelas') + '</h2><div class="muted kecil">Identitas sekolah ini dicetak di kop raport.</div></div><div class="baris">' +
        (App.superadmin() ? '<select class="in" id="k-pilih" style="width:auto">' + daftar.kelas.map(function (x) { return '<option value="' + x.id_kelas + '"' + (x.id_kelas === pilih ? ' selected' : '') + '>Kelas ' + esc(x.nama_kelas) + ' • ' + esc(x.tahun_ajaran) + '</option>'; }).join('') + '<option value="">+ Kelas baru…</option></select>' : '') + '</div></div><div id="kf" class="mt-m">' +
        '<div class="f-3">' + field('nama_kelas', 'Nama kelas *', k.nama_kelas, { ph: '4A' }) + field('tahun_ajaran', 'Tahun ajaran *', k.tahun_ajaran, { ph: '2026/2027' }) + '<div class="f-grup"><label class="lb">Semester *</label><select class="in" name="semester"><option value="1"' + (String(k.semester) === '1' ? ' selected' : '') + '>1 (Ganjil)</option><option value="2"' + (String(k.semester) === '2' ? ' selected' : '') + '>2 (Genap)</option></select></div></div>' +
        '<div class="f-2">' + field('nama_sekolah', 'Nama sekolah', k.nama_sekolah) + field('npsn', 'NPSN', k.npsn) + '</div>' + field('alamat_sekolah', 'Alamat sekolah', k.alamat_sekolah) + '<div class="f-3">' + field('kota', 'Kota (tempat tanda tangan)', k.kota) + field('kurikulum', 'Kurikulum', k.kurikulum) + field('kkm', 'KKM bawaan (dipakai bila mapel tak punya KKM sendiri)', k.kkm, { tipe: 'number' }) + '</div>' +
        '<div class="f-2">' + field('nama_wali', 'Nama wali kelas', k.nama_wali) + field('nip_wali', 'NIP wali kelas', k.nip_wali) + field('nama_kepala_sekolah', 'Nama kepala sekolah', k.nama_kepala_sekolah) + field('nip_kepala', 'NIP kepala sekolah', k.nip_kepala) + '</div>' + field('tanggal_raport', 'Tanggal raport (kosong = hari cetak)', k.tanggal_raport, { tipe: 'date' }) +
        (baru ? '<label class="baris" style="cursor:pointer"><input type="checkbox" name="mapel_bawaan" checked> <span>Buat daftar mapel bawaan SD (8 mata pelajaran)</span></label>' : '<div class="chip chip-oranye" style="white-space:normal">Mengganti tahun ajaran / semester memulai periode baru dengan nilai kosong. Data periode lama tetap tersimpan.</div>') +
        '</div><p class="galat-teks" id="kf-g"></p><div class="mt-m"><button class="btn btn-utama" data-aksi="simpan">' + (baru ? 'Buat Kelas' : 'Simpan Perubahan') + '</button></div></div>';
      body.innerHTML = h;
      var sel = $('#k-pilih', body); if (sel) sel.onchange = function () { pilih = sel.value; gambar(); };
      body._k = k;
    };
    delegasi(body, { simpan: function (t) {
      var f = bacaForm($('#kf', body)), k = body._k; f.id_kelas = k.id_kelas; if (!f.mapel_bawaan && k.id_kelas === undefined) f.mapel_bawaan = false; t.disabled = true; tandaiGalat($('#kf', body), {});
      Data.tulis('kelas.simpan', f, [['kelas.list', {}]]).then(function (r) { toast('Kelas disimpan'); if (!k.id_kelas || (k.id_kelas === App.kid)) { Data.bersih(); return Data.baca('auth.boot', { id_kelas: r.id_kelas }, function (d) { App.kid = r.id_kelas; App.me = d.me; App.kelas = d.kelas; App.profil = d.profil; App.stat = d.stat; }, { paksa: true }).then(function () { location.reload(); }); } }).catch(function (e) { t.disabled = false; if (e.fields) tandaiGalat($('#kf', body), e.fields); $('#kf-g', body).textContent = e.message; });
    } });
    Data.baca('kelas.list', {}, function (d) { daftar = d; if (!pilih || !daftar.kelas.some(function (x) { return x.id_kelas === pilih; })) pilih = daftar.kelas.length ? daftar.kelas[0].id_kelas : ''; gambar(); }).catch(function (e) { body.innerHTML = App.galatKartu(e); });
  }

  W.Halaman.master = {
    render: function (el, args) {
      var tab = args[0] || (App.kid ? 'siswa' : 'kelas'); if (!TABS.some(function (t) { return t[0] === tab; })) tab = 'siswa'; if (!App.kid) tab = 'kelas';
      el.innerHTML = App.judul('Data Master', 'Kelola data kelas, peserta didik, orang tua, mata pelajaran, dan skala predikat.', App.infoKelas()) +
        '<nav class="tabs mt-m" aria-label="Bagian data master">' + TABS.map(function (t) { return '<a class="tab ' + (t[0] === tab ? 'aktif' : '') + '" style="text-decoration:none;display:inline-flex;align-items:center" href="#/master/' + t[0] + '">' + t[1] + '</a>'; }).join('') + '</nav><div id="mb" class="mt-m"></div>';
      var b = $('#mb', el); b.innerHTML = App.rangka(1);
      ({ siswa: tabSiswa, ortu: tabOrtu, mapel: tabMapel, skala: tabSkala, kelas: tabKelas })[tab](b);
    }
  };
})(window);
