/* Raport — pratinjau (sama dengan PDF), cetak satu siswa / satu kelas, tautan orang tua, pesan orang tua. */
(function (W) {
  'use strict';
  var ST = { siap: ['Siap Cetak', 'chip-hijau'], belum_lengkap: ['Belum Lengkap', 'chip-oranye'], belum_dibaca: ['Belum Dibaca', 'chip-biru'], diterima: ['Diterima ✓', 'chip-hijau'] };
  var Q = { cari: '' };

  W.Halaman.raport = {
    render: function (el, args) {
      var p = App.pay(), L = null, id = args[0] || '', aset = Data.dapat('kelas.aset', p) || null;
      el.innerHTML = '<div id="rp-kepala"></div><div class="raport-grid mt-m"><aside class="kartu daftar-siswa" id="rp-daftar">' + '<div class="sk" style="height:300px"></div></aside><section id="rp-kertas">' + '<div class="kartu"><div class="sk" style="height:420px"></div></div></section></div>';
      var kepala = $('#rp-kepala', el), daftar = $('#rp-daftar', el), kertas = $('#rp-kertas', el);

      function gambarKepala(d) {
        var k = L ? L.kelas : App.profil || {}; kepala.innerHTML = '<div class="kartu baris-sp wrap"><div><div class="baris wrap"><h1>Raport Siswa</h1><span class="chip chip-biru">Kelas ' + esc(k.nama_kelas || '') + ' • Semester ' + (String(k.semester) === '1' ? 'Ganjil' : 'Genap') + '</span></div><p class="muted mt-s">Pratinjau, cetak PDF, dan bagikan tautan raport digital kepada orang tua siswa.</p></div>' +
          '<div class="baris wrap"><button class="btn btn-teks" data-aksi="tautan">' + Ikon('link', 'sm') + ' Salin Tautan Orang Tua</button><button class="btn btn-garis" data-aksi="kelas">' + Ikon('printer', 'sm') + ' Cetak Seluruh Kelas</button><button class="btn btn-utama" data-aksi="pdf" id="btn-pdf">' + Ikon('doc', 'sm') + ' Cetak PDF</button></div></div>';
      }
      function gambarDaftar() {
        var q = Q.cari.toLowerCase(), l = L.siswa.filter(function (s) { return !q || (s.nama + ' ' + s.nisn).toLowerCase().indexOf(q) >= 0; });
        daftar.innerHTML = '<div class="baris-sp"><h2>Daftar Siswa</h2><span class="chip chip-biru">' + L.siswa.length + ' Siswa</span></div><div class="cari-in mt-m">' + Ikon('search', 'sm') + '<input class="in" id="rp-cari" placeholder="Cari nama atau NISN…" value="' + esc(Q.cari) + '"></div><div class="mt-s">' +
          (l.length ? l.map(function (s) { var st = ST[s.status] || ST.siap; return '<button class="sis-item ' + (s.id_siswa === id ? 'aktif' : '') + '" data-aksi="pilih" data-id="' + s.id_siswa + '"><span class="avatar ' + warnaIdx(s.nama) + '">' + esc(inisial(s.nama)) + '</span><span class="tumbuh"><b>' + esc(s.nama) + '</b><small>NISN: ' + esc(s.nisn || '–') + '</small></span><span class="chip ' + st[1] + '">' + st[0] + '</span>' + (s.pesan_baru ? '<span class="lencana" style="background:var(--bad);color:#fff;border-radius:999px;font-size:11px;padding:1px 7px;font-weight:800" title="Pesan baru">' + s.pesan_baru + '</span>' : '') + '</button>'; }).join('') : '<p class="muted kecil" style="padding:12px">Tidak ada siswa.</p>') + '</div>';
        var ci = $('#rp-cari', daftar); ci.oninput = debounce(function () { Q.cari = ci.value; var pos = ci.selectionStart; gambarDaftar(); var c2 = $('#rp-cari', daftar); c2.focus(); c2.setSelectionRange(pos, pos); }, 150);
      }
      function gambarKertas(d) {
        var tg = aset && aset.ttd ? '<img src="' + aset.ttd + '" alt="Tanda tangan" style="max-height:56px;max-width:100%">' : '', cp = aset && aset.cap ? '<img src="' + aset.cap + '" alt="Cap sekolah" style="max-height:56px;max-width:100%">' : '';
        var h = '<article class="kertas" id="kertas-isi" aria-label="Pratinjau raport ' + esc(d.siswa.nama) + '">';
        h += '<div class="rp-judul"><div class="baris" style="align-items:flex-start;gap:14px"><span class="ikon-bulat p-biru" style="width:52px;height:52px">' + Ikon('school', 'lg') + '</span><div><div class="kecil-atas">LAPORAN HASIL BELAJAR PESERTA DIDIK</div><h2>' + esc(d.sekolah.nama) + '</h2><div class="muted kecil">' + esc(d.sekolah.alamat) + (d.sekolah.npsn ? ' • NPSN: ' + esc(d.sekolah.npsn) : '') + '</div></div></div><div class="kanan"><span class="chip chip-biru">' + esc(d.sekolah.kurikulum) + '</span><div class="muted kecil mt-s">Tahun Ajaran<br><b style="color:var(--ink)">' + esc(d.siswa.tahun_ajaran) + '</b></div></div></div><hr class="garis-gelap">';
        h += '<div class="rp-info"><span>Nama Peserta Didik</span><b>: ' + esc(d.siswa.nama) + '</b><span>Kelas</span><b>: ' + esc(d.siswa.kelas) + '</b><span>NIS / NISN</span><b>: ' + esc(d.siswa.NIS) + (d.siswa.NISN ? ' / ' + esc(d.siswa.NISN) : '') + '</b><span>Semester</span><b>: ' + esc(d.siswa.semester_label) + '</b></div>';
        h += '<h3 class="mt-l">A. Capaian Kompetensi Akademik</h3>' + (d.lengkap ? '' : '<p class="chip chip-oranye mt-s" style="white-space:normal">Raport belum lengkap: masih ada nilai yang belum diisi.</p>') + '<div style="overflow-x:auto"><table class="rp-tbl"><thead><tr><th>No</th><th>Mata Pelajaran</th><th class="c">Nilai Akhir</th><th class="c">Predikat</th><th>Deskripsi Capaian <span class="muted kecil">(klik untuk ubah)</span></th></tr></thead><tbody>';
        d.nilai.forEach(function (x) { h += '<tr><td>' + x.no + '</td><td class="tebal">' + esc(x.mapel) + '</td><td class="c tebal" style="color:var(--pri-d);font-size:17px">' + (x.nilai === null ? '–' : x.nilai) + '</td><td class="c">' + (x.predikat ? '<span class="chip ' + kelasPred(x.predikat) + '">' + esc(x.predikat) + '</span>' : '–') + '</td><td class="desk" data-aksi="desk" data-m="' + x.id_mapel + '" title="Klik untuk mengubah deskripsi">' + (esc(x.deskripsi) || '<span class="muted">—</span>') + (x.manual ? ' <span class="chip chip-ungu" style="font-size:11px">diedit</span>' : '') + '</td></tr>'; });
        h += '<tr style="background:var(--soft)"><td></td><td class="tebal">Rata-rata</td><td class="c tebal">' + (d.rata === null ? '–' : angkaId(d.rata, 1)) + '</td><td class="c">' + (d.predikat_rata ? '<span class="chip ' + kelasPred(d.predikat_rata) + '">' + esc(d.predikat_rata) + '</span>' : '') + '</td><td></td></tr></tbody></table></div>';
        h += '<div class="rp-dua"><div class="rp-kotak"><b>B. Ketidakhadiran</b><table class="mt-s" style="width:100%;font-size:14.5px"><tr><td>Sakit</td><td class="kanan tebal">' + d.kehadiran.sakit + ' hari</td></tr><tr><td>Izin</td><td class="kanan tebal">' + d.kehadiran.izin + ' hari</td></tr><tr><td>Tanpa Keterangan (Alpa)</td><td class="kanan tebal">' + d.kehadiran.alpa + ' hari</td></tr></table>' + (d.catatan.sikap ? '<p class="kecil mt-s">Sikap: <b>' + esc(d.catatan.sikap) + '</b></p>' : '') + (d.catatan.ekskul ? '<p class="kecil">Ekstrakurikuler: <b>' + esc(d.catatan.ekskul) + '</b></p>' : '') + '</div><div class="rp-kotak"><b>C. Catatan Wali Kelas</b><p class="mt-s">' + (esc(d.catatan.wali) || '<span class="muted">Belum ada catatan. Isi di menu Kehadiran & Catatan.</span>') + '</p></div></div>';
        h += '<div class="rp-ttd"><div>Mengetahui,<br><b>Orang Tua / Wali Murid</b><div class="garis"></div>______________________</div><div>Mengetahui,<br><b>Kepala Sekolah</b><div class="garis">' + cp + '</div><u><b>' + esc(d.ttd.kepala) + '</b></u><div class="muted kecil">' + (d.ttd.nip_kepala ? 'NIP. ' + esc(d.ttd.nip_kepala) : '') + '</div></div><div>' + esc(d.ttd.kota) + (d.ttd.kota ? ', ' : '') + esc(d.ttd.tanggal) + '<br><b>Wali Kelas ' + esc(d.siswa.kelas) + '</b><div class="garis">' + tg + '</div><u><b>' + esc(d.ttd.wali) + '</b></u><div class="muted kecil">' + (d.ttd.nip_wali ? 'NIP. ' + esc(d.ttd.nip_wali) : '') + '</div></div></div>';
        h += '<div class="rp-foot">' + qrSvg(d.qr, 64) + '<div class="tumbuh"><b style="color:var(--ink)">Verifikasi Keaslian Dokumen</b><br>Pindai kode QR untuk memeriksa keaslian raport.</div><div class="kanan">ID Dokumen:<br><b style="color:var(--ink)">' + (d.kode ? esc(d.kode) : 'dibuat saat cetak') + '</b></div></div></article>';
        kertas.innerHTML = '<div class="baris wrap no-print" style="margin-bottom:10px"><button class="btn btn-garis btn-sm" data-aksi="pesan">' + Ikon('chat', 'sm') + ' Pesan Orang Tua' + ((L.siswa.filter(function (s) { return s.id_siswa === id; })[0] || {}).pesan_baru ? ' (baru)' : '') + '</button></div>' + h;
        kertas._d = d;
      }
      function muatSiswa() {
        if (!id) { kertas.innerHTML = '<div class="kartu kosong">' + Ikon('doc') + '<p class="tebal">Pilih siswa di sebelah kiri untuk melihat raport.</p></div>'; return; }
        var q = App.pay({ id_siswa: id });
        kertas.innerHTML = Data.dapat('raport.data', q) ? kertas.innerHTML : '<div class="kartu"><div class="sk" style="height:420px"></div></div>';
        App.baca('raport.data', q, function (d, s, e) { if (!d) { kertas.innerHTML = App.galatKartu(e); return; } gambarKertas(d); });
        var idx = L.siswa.findIndex(function (s) { return s.id_siswa === id; }), tetangga = [L.siswa[idx + 1], L.siswa[idx - 1]].filter(Boolean).map(function (s) { return ['raport.data', App.pay({ id_siswa: s.id_siswa })]; });
        setTimeout(function () { Data.prefetch(tetangga); }, 600);
      }
      function ortuSiswa(cb) { Data.baca('ortu.list', p, function () { }).then(function (d) { cb(d.ortu.filter(function (o) { return o.id_siswa === id; })[0]); }).catch(galatUI); }

      delegasi(el, {
        pilih: function (t) { id = t.dataset.id; history.replaceState(null, '', '#/raport/' + id); App.rid++; $$('.sis-item', daftar).forEach(function (b) { b.classList.toggle('aktif', b.dataset.id === id); }); muatSiswa(); },
        tautan: function () { if (!id) return toast('Pilih siswa terlebih dahulu', 'galat'); ortuSiswa(function (o) { if (!o || o.status_token === 'belum') { Modal.konfirmasi({ judul: 'Akses belum dibuat', pesan: 'Siswa ini belum memiliki PIN. Buat PIN di Data Master → Orang Tua terlebih dahulu.', ya: 'Buka Data Master' }).then(function (y) { if (y) App.pergi('#/master/ortu'); }); return; } salinTeks(o.tautan); }); },
        pdf: function (t) {
          if (!id) return toast('Pilih siswa terlebih dahulu', 'galat'); var d = kertas._d;
          var jalan = function () { var b = $('#btn-pdf', el), t0 = b.innerHTML; b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyiapkan PDF…'; API.ambil('raport.pdf', App.pay({ id_siswa: id })).then(function (r) { unduhBase64(r.base64, r.nama_file); toast('PDF diunduh • ' + r.kode); Data.basi(); App.baca('raport.data', App.pay({ id_siswa: id }), function (x) { if (x) gambarKertas(x); }, { paksa: true }); }).catch(galatUI).then(function () { b.disabled = false; b.innerHTML = t0; }); };
          if (d && !d.lengkap) Modal.konfirmasi({ judul: 'Raport belum lengkap', pesan: 'Masih ada nilai yang belum diisi. Tetap cetak PDF?', ya: 'Tetap cetak' }).then(function (y) { if (y) jalan(); }); else jalan();
        },
        kelas: cetakKelas,
        desk: function (t) { dialogDesk(t.dataset.m); },
        pesan: dialogPesan
      });

      function dialogDesk(idMapel) {
        var d = kertas._d, x = d.nilai.filter(function (n) { return n.id_mapel === idMapel; })[0], bank = d.bank.filter(function (b) { return b.predikat === x.predikat && (b.id_mapel === idMapel || b.id_mapel === '*'); });
        var m = Modal.buka({ judul: 'Deskripsi Capaian', sub: x.mapel + ' • ' + d.siswa.nama, isi: '<textarea class="in" id="ds" maxlength="300" style="min-height:110px">' + esc(x.deskripsi) + '</textarea><p class="muted kecil mt-s">Dikosongkan = kembali ke deskripsi otomatis.</p>' + (bank.length ? '<b class="kecil">Frasa dari Bank Kalimat (predikat ' + esc(x.predikat) + ')</b><div class="mt-s">' + bank.map(function (b) { return '<button class="frasa apresiasi" data-f="' + esc(b.teks) + '">+ ' + esc(b.teks.replace(/\{[a-z_]+\}/g, '…')) + '</button>'; }).join('') + '</div>' : ''), kaki: '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="ds-ok">Simpan</button>' });
        m.el.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { var ta = $('#ds', m.el); ta.value = b.dataset.f.replace(/\{tp_unggul\}/g, 'materi pembelajaran').replace(/\{tp_bimbingan\}/g, 'beberapa materi').replace(/\{nama\}/g, d.siswa.nama.split(' ')[0]); } });
        $('#ds-ok', m.el).onclick = function () { var b = this; b.disabled = true; API.ambil('raport.deskripsi', App.pay({ id_siswa: id, id_mapel: idMapel, teks: $('#ds', m.el).value })).then(function () { Data.basi(); m.tutup(); toast('Deskripsi disimpan'); App.baca('raport.data', App.pay({ id_siswa: id }), function (n) { if (n) gambarKertas(n); }, { paksa: true }); }).catch(function (e) { b.disabled = false; galatUI(e); }); };
      }
      function dialogPesan() {
        if (!id) return; var s = L.siswa.filter(function (x) { return x.id_siswa === id; })[0];
        var m = Modal.buka({ judul: 'Pesan Orang Tua', sub: s.nama, isi: '<div class="chat" id="chat"><div class="sk" style="height:60px"></div></div>', kaki: '<input class="in" id="msg" placeholder="Tulis balasan…" maxlength="500" style="flex:1"><button class="btn btn-utama" id="msg-kirim">' + Ikon('send', 'sm') + ' Kirim</button>' });
        var muat = function () { API.ambil('pesan.thread', App.pay({ id_siswa: id })).then(function (r) { var c = $('#chat', m.el); c.innerHTML = r.pesan.length ? r.pesan.map(function (x) { return '<div class="gelembung ' + (x.arah === 'ortu' ? 'gel-ortu' : 'gel-wali') + '">' + esc(x.isi) + '<small>' + (x.arah === 'ortu' ? 'Orang tua' : 'Anda') + ' • ' + jam(x.waktu) + '</small></div>'; }).join('') : '<div class="kosong">' + Ikon('chat') + '<p>Belum ada pesan.</p></div>'; c.scrollTop = c.scrollHeight; if (s.pesan_baru) { API.ambil('pesan.baca', App.pay({ id_siswa: id })).then(function () { s.pesan_baru = 0; Data.basi(); App.badge.pesan = Math.max(0, App.badge.pesan - 1); App.segarkanBoot(); gambarDaftar(); }); } }).catch(galatUI); };
        var kirim = function () { var i = $('#msg', m.el), v = i.value.trim(); if (!v) return; var b = $('#msg-kirim', m.el); b.disabled = true; API.ambil('pesan.kirim', App.pay({ id_siswa: id, isi: v })).then(function () { i.value = ''; Data.basi(); muat(); }).catch(galatUI).then(function () { b.disabled = false; }); };
        $('#msg-kirim', m.el).onclick = kirim; $('#msg', m.el).addEventListener('keydown', function (e) { if (e.key === 'Enter') kirim(); }); muat();
      }
      function cetakKelas() {
        var siap = L.siswa, per = L.per_berkas, bagian = []; for (var i = 0; i < siap.length; i += per) bagian.push(siap.slice(i, i + per));
        var m = Modal.buka({ judul: 'Cetak Seluruh Kelas', sub: siap.length + ' raport dibagi ' + bagian.length + ' berkas PDF (maks. ' + per + ' raport per berkas)', kelas: 'kecil', kunci: true, isi: '<div id="cb">' + bagian.map(function (b, i) { return '<div class="baris-sp" style="padding:10px 0;border-bottom:1px solid var(--line)"><span>Bagian ' + (i + 1) + ' <span class="muted kecil">(' + b.length + ' raport)</span></span><span id="cb-' + i + '"><span class="chip chip-abu">Menunggu</span></span></div>'; }).join('') + '</div>', kaki: '<button class="btn btn-garis" data-tutup>Tutup</button>' });
        var tak = siap.filter(function (s) { return s.status === 'belum_lengkap'; }).length; if (tak) $('#cb', m.el).insertAdjacentHTML('afterbegin', '<p class="chip chip-oranye" style="white-space:normal;margin-bottom:8px">' + tak + ' raport belum lengkap tetap ikut dicetak.</p>');
        bagian.reduce(function (pr, b, i) { return pr.then(function () { if (!document.body.contains(m.el)) return; var c = $('#cb-' + i, m.el); if (c) c.innerHTML = '<span class="spin gelap" style="width:16px;height:16px;border-width:2px"></span>'; return API.ambil('raport.pdf_kelas', App.pay({ ids: b.map(function (s) { return s.id_siswa; }), bagian: i + 1 })).then(function (r) { var c2 = $('#cb-' + i, m.el); if (c2) { c2.innerHTML = '<button class="btn btn-utama btn-sm">' + Ikon('download', 'sm') + ' Unduh</button>'; c2.firstChild.onclick = function () { unduhBase64(r.base64, r.nama_file); }; } }).catch(function (e) { var c3 = $('#cb-' + i, m.el); if (c3) c3.innerHTML = '<span class="chip chip-merah" title="' + esc(e.message) + '">Gagal</span>'; }); }); }, Promise.resolve()).then(function () { Data.basi(); });
      }

      App.baca('raport.daftar', p, function (d, s, e) {
        if (!d) { daftar.innerHTML = App.galatKartu(e); return; } L = d; if (!id && L.siswa.length && window.innerWidth > 1180) { id = L.siswa[0].id_siswa; history.replaceState(null, '', '#/raport/' + id); }
        gambarKepala(); gambarDaftar(); if (s === 'cache' || !kertas._d || kertas._id !== id) { kertas._id = id; muatSiswa(); }
      });
      if (!aset) Data.baca('kelas.aset', p, function (d) { aset = d; if (kertas._d) gambarKertas(kertas._d); }).catch(function () { });
    }
  };
})(window);
