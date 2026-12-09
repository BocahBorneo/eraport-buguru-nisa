/* Input Nilai — grid ala spreadsheet: simpan otomatis per sel, deteksi konflik, asesmen, impor/ekspor Excel. */
(function (W) {
  'use strict';
  var JENIS = { formatif: 'Formatif', sumatif: 'Sumatif', proyek: 'Proyek' };
  var S = { filter: 'semua' };

  function fmtAkhir(n) { return n === '' || n === null || n === undefined ? '–' : angkaId(n, 1); }
  function parseSkor(v) {
    v = String(v).trim().replace(',', '.'); if (v === '') return { ok: true, nilai: '' };
    if (!/^\d+(\.\d+)?$/.test(v)) return { ok: false, pesan: 'Bukan angka' }; var n = parseFloat(v); if (n > 100) return { ok: false, pesan: 'Skor > 100' }; return { ok: true, nilai: Math.round(n * 100) / 100 };
  }

  W.Halaman.nilai = {
    render: function (el, args) {
      var idMapel = args[0] || '', p0 = App.pay();
      if (!idMapel) { var ml = Data.dapat('mapel.list', p0); if (ml && ml.mapel.length) idMapel = ml.mapel[0].id_mapel; }
      var payload = idMapel ? App.pay({ id_mapel: idMapel }) : App.pay();
      el.innerHTML = App.judul('Input Nilai Siswa', null, App.infoKelas()) + '<div class="kartu mt-m" id="nl">' + '<div class="sk" style="height:46px"></div><div class="sk mt-m" style="height:300px"></div></div>';
      var G = null, pending = {}, timer = null, menyimpan = false, statusEl = null, gagalBaca = false;
      var host = $('#nl', el);

      function setStatus(k, t) { statusEl = $('#st-simpan', host); if (!statusEl) return; statusEl.className = 'status-simpan ' + (k === 'sibuk' ? 'sibuk' : k === 'salah' ? 'salah' : ''); statusEl.innerHTML = (k === 'sibuk' ? '<span class="spin gelap" style="width:14px;height:14px;border-width:2px"></span>' : Ikon(k === 'salah' ? 'alert' : 'checkc', 'sm')) + esc(t); }
      function kolomTampil() { return G.penilaian.filter(function (x) { return S.filter === 'semua' || x.jenis === S.filter; }); }

      function gambar() {
        var cols = kolomTampil(), h = '';
        h += '<div class="alat-nilai"><select class="in" id="pil-mapel" style="width:auto;font-weight:800;background-color:var(--pri-l);border-color:transparent" aria-label="Mata pelajaran">' + G.mapel.map(function (m) { return '<option value="' + m.id_mapel + '"' + (m.id_mapel === G.id_mapel ? ' selected' : '') + '>' + esc(m.nama_mapel) + '</option>'; }).join('') + '</select>' +
          '<div class="seg" role="group" aria-label="Filter jenis">' + [['semua', 'Semua'], ['formatif', 'Formatif'], ['sumatif', 'Sumatif'], ['proyek', 'Proyek']].map(function (f) { return '<button data-aksi="filter" data-f="' + f[0] + '" class="' + (S.filter === f[0] ? 'aktif' : '') + '">' + f[1] + '</button>'; }).join('') + '</div><div class="tumbuh"></div>' +
          '<button class="btn btn-garis btn-sm" data-aksi="asesmen-baru">' + Ikon('plus', 'sm') + ' Asesmen</button><button class="btn btn-garis btn-sm" data-aksi="impor">' + Ikon('upload', 'sm') + ' Impor Excel</button><button class="btn btn-teks btn-sm" data-aksi="ekspor">' + Ikon('download', 'sm') + ' Ekspor</button><span class="status-simpan" id="st-simpan">' + Ikon('checkc', 'sm') + 'Tersimpan</span></div>';
        if (!G.penilaian.length) {
          h += '<div class="kosong">' + Ikon('edit') + '<p class="tebal">Belum ada asesmen untuk mata pelajaran ini.</p><p class="muted">Tambahkan asesmen (Tugas, Sumatif, Proyek) untuk mulai mengisi nilai.</p><button class="btn btn-utama mt-m" data-aksi="asesmen-baru">' + Ikon('plus', 'sm') + ' Tambah Asesmen</button></div>';
          host.innerHTML = h; ikat(); return;
        }
        h += '<div class="grid-bungkus"><table class="grid-nilai" role="grid" aria-label="Tabel nilai"><thead><tr><th class="siswa">Nama Siswa</th>';
        cols.forEach(function (c) { h += '<th><button class="btn-teks" style="all:unset;cursor:pointer;display:block;width:100%" data-aksi="asesmen-ubah" data-id="' + c.id + '" title="Ubah asesmen">' + esc(c.judul) + '<small>' + angkaId(c.persen, 1) + '% • ' + JENIS[c.jenis] + '</small></button></th>'; });
        h += '<th class="akhir">Nilai Akhir</th></tr></thead><tbody>';
        G.siswa.forEach(function (s, i) {
          h += '<tr data-baris="' + s.id + '"><td class="siswa">' + (i + 1) + '. ' + esc(s.nama) + '</td>';
          cols.forEach(function (c, j) { var n = (G.nilai[s.id] || {})[c.id]; h += '<td><input class="sel" inputmode="decimal" autocomplete="off" data-s="' + s.id + '" data-p="' + c.id + '" data-r="' + i + '" data-c="' + j + '" value="' + (n ? esc(n[0]) : '') + '" aria-label="' + esc(s.nama) + ' — ' + esc(c.judul) + '"></td>'; });
          h += '<td class="akhir" id="ak-' + s.id + '">' + htmlAkhir(s.id) + '</td></tr>';
        });
        h += '</tbody></table></div><div class="kaki-grid"><span>' + Ikon('keyboard', 'sm') + ' Tab / Enter untuk pindah sel • tersimpan otomatis</span><span id="ringkas-isi"></span><span>Total: ' + G.siswa.length + ' Siswa • Kelas ' + esc(G.kelas.nama_kelas) + '</span></div>';
        host.innerHTML = h; ikat(); hitungIsi();
      }
      function htmlAkhir(sid) {
        var r = G.rekap[sid], baris = $('[data-baris="' + sid + '"]', host);
        if (baris && $$('td.salah', baris).length) return '<b style="color:var(--bad)">!</b> <span class="chip chip-merah">Cek</span>';
        if (!r || r.n === '' || r.n === undefined) return '<span class="muted">–</span>';
        return '<b>' + fmtAkhir(r.n) + '</b> <span class="chip ' + kelasPred(r.p) + '">' + esc(r.p) + '</span>';
      }
      function hitungIsi() { var tot = G.siswa.length * G.penilaian.length, isi = 0; Object.keys(G.nilai).forEach(function (s) { isi += Object.keys(G.nilai[s]).length; }); var e = $('#ringkas-isi', host); if (e) e.textContent = isi + ' / ' + tot + ' sel terisi'; }

      function ikat() {
        var pm = $('#pil-mapel', host); if (pm) pm.onchange = function () { App.pergi('#/nilai/' + pm.value); };
        $$('input.sel', host).forEach(function (inp) {
          inp.addEventListener('focus', function () { inp.select(); });
          inp.addEventListener('input', function () { ubahSel(inp); });
          inp.addEventListener('blur', function () { if (Object.keys(pending).length) simpanSekarang(); });
          inp.addEventListener('keydown', function (e) {
            var r = Number(inp.dataset.r), c = Number(inp.dataset.c), t = null;
            if (e.key === 'Enter' || e.key === 'ArrowDown') t = $('input.sel[data-r="' + (r + (e.shiftKey ? -1 : 1)) + '"][data-c="' + c + '"]', host);
            else if (e.key === 'ArrowUp') t = $('input.sel[data-r="' + (r - 1) + '"][data-c="' + c + '"]', host);
            else if (e.key === 'ArrowRight' && inp.selectionStart === inp.value.length) t = $('input.sel[data-r="' + r + '"][data-c="' + (c + 1) + '"]', host);
            else if (e.key === 'ArrowLeft' && inp.selectionStart === 0) t = $('input.sel[data-r="' + r + '"][data-c="' + (c - 1) + '"]', host);
            if (t) { e.preventDefault(); t.focus(); } else if (e.key === 'Enter') { e.preventDefault(); inp.blur(); }
          });
        });
      }
      function ubahSel(inp) {
        var s = inp.dataset.s, pn = inp.dataset.p, v = parseSkor(inp.value), td = inp.parentNode, key = s + '|' + pn;
        td.classList.remove('konflik', 'simpan-ok'); td.title = '';
        if (!v.ok) { td.classList.add('salah'); td.title = v.pesan; delete pending[key]; $('#ak-' + s, host).innerHTML = htmlAkhir(s); setStatus('salah', v.pesan + ' — perbaiki dulu'); return; }
        td.classList.remove('salah'); $('#ak-' + s, host).innerHTML = htmlAkhir(s);
        var ada = (G.nilai[s] || {})[pn]; if ((ada ? String(ada[0]) : '') === String(v.nilai)) { delete pending[key]; if (!Object.keys(pending).length) setStatus('ok', 'Tersimpan'); return; }
        pending[key] = { s: s, p: pn, v: v.nilai, t: ada ? ada[1] : 0 }; setStatus('sibuk', 'Menyimpan…'); clearTimeout(timer); timer = setTimeout(simpanSekarang, 900);
      }
      function simpanSekarang() {
        clearTimeout(timer); if (menyimpan) return; var cells = Object.keys(pending).map(function (k) { return pending[k]; }); if (!cells.length) return;
        menyimpan = true; var kirim = {}; cells.forEach(function (c) { kirim[c.s + '|' + c.p] = c.v; }); cells.forEach(function (c) { delete pending[c.s + '|' + c.p]; });
        setStatus('sibuk', 'Menyimpan…');
        API.ambil('nilai.simpan', App.pay({ id_mapel: G.id_mapel, cells: cells })).then(function (r) {
          r.ok.forEach(function (c) {
            if (c.v === '') { if (G.nilai[c.s]) { delete G.nilai[c.s][c.p]; if (!Object.keys(G.nilai[c.s]).length) delete G.nilai[c.s]; } } else { (G.nilai[c.s] = G.nilai[c.s] || {})[c.p] = [c.v, c.t]; }
            var inp = $('input.sel[data-s="' + c.s + '"][data-p="' + c.p + '"]', host); if (inp) { inp.parentNode.classList.add('simpan-ok'); setTimeout(function () { inp.parentNode.classList.remove('simpan-ok'); }, 900); }
          });
          Object.keys(r.rekap).forEach(function (sid) { G.rekap[sid] = r.rekap[sid]; var a = $('#ak-' + sid, host); if (a) a.innerHTML = htmlAkhir(sid); });
          r.konflik.forEach(function (c) {
            (G.nilai[c.s] = G.nilai[c.s] || {})[c.p] = [c.v, c.t]; var inp = $('input.sel[data-s="' + c.s + '"][data-p="' + c.p + '"]', host);
            if (inp) { inp.value = c.v; inp.parentNode.classList.add('konflik'); inp.parentNode.title = 'Nilai diubah dari perangkat lain; ditampilkan nilai terbaru.'; }
          });
          r.galat.forEach(function (g) { var inp = $('input.sel[data-s="' + g.s + '"][data-p="' + g.p + '"]', host); if (inp) { inp.parentNode.classList.add('salah'); inp.parentNode.title = g.pesan; } });
          Data.basi(); Data.tambal('nilai.grid', payload, function () { }); hitungIsi(); App.segarkanBoot();
          if (r.konflik.length) { setStatus('salah', r.konflik.length + ' sel berubah di perangkat lain'); toast(r.konflik.length + ' nilai sudah diubah di perangkat lain. Nilai terbaru ditampilkan.', 'galat'); }
          else if (r.galat.length) setStatus('salah', 'Ada sel tidak valid'); else setStatus('ok', 'Tersimpan');
        }).catch(function (e) {
          Object.keys(kirim).forEach(function (k) { var pr = k.split('|'); if (!pending[k]) pending[k] = { s: pr[0], p: pr[1], v: kirim[k], t: ((G.nilai[pr[0]] || {})[pr[1]] || [0, 0])[1] }; });
          setStatus('salah', e.code === 'NETWORK' ? 'Offline — akan dicoba lagi' : e.message); clearTimeout(timer); timer = setTimeout(simpanSekarang, 5000);
        }).then(function () { menyimpan = false; if (Object.keys(pending).length) { clearTimeout(timer); timer = setTimeout(simpanSekarang, 400); } });
      }

      /* ----- asesmen ----- */
      function dialogAsesmen(a) {
        var ubah = !!a; a = a || { jenis: 'formatif', bobot: 20, tanggal: new Date().toISOString().slice(0, 10), judul: '' };
        var m = Modal.buka({ judul: ubah ? 'Ubah Asesmen' : 'Tambah Asesmen', sub: 'Bobot dihitung relatif terhadap total bobot semua asesmen.', kelas: 'kecil', isi: '<div id="fa"><div class="f-grup"><label class="lb">Judul *</label><input class="in" name="judul" value="' + esc(a.judul) + '" placeholder="Tugas 1"></div><div class="f-2"><div class="f-grup"><label class="lb">Jenis</label><select class="in" name="jenis">' + Object.keys(JENIS).map(function (k) { return '<option value="' + k + '"' + (a.jenis === k ? ' selected' : '') + '>' + JENIS[k] + '</option>'; }).join('') + '</select></div><div class="f-grup"><label class="lb">Bobot (1–100)</label><input class="in" name="bobot" type="number" min="1" max="100" value="' + esc(a.bobot) + '"></div></div><div class="f-2"><div class="f-grup"><label class="lb">Tanggal</label><input class="in" name="tanggal" type="date" value="' + esc(a.tanggal) + '"></div><div class="f-grup"><label class="lb">Tujuan Pembelajaran</label><select class="in" name="id_tp"><option value="">— tanpa TP —</option>' + G.tp.map(function (t) { return '<option value="' + t.id_tp + '"' + (a.id_tp === t.id_tp ? ' selected' : '') + '>' + esc((t.kode ? t.kode + ' — ' : '') + t.deskripsi.slice(0, 40)) + '</option>'; }).join('') + '</select></div></div></div><p class="galat-teks" id="fa-g"></p>',
          kaki: (ubah ? '<button class="btn btn-garis-bahaya" id="fa-hapus" style="margin-right:auto">' + Ikon('trash', 'sm') + ' Hapus</button>' : '') + '<button class="btn btn-garis" data-tutup>Batal</button><button class="btn btn-utama utama" id="fa-ok">Simpan</button>' });
        $('#fa-ok', m.el).onclick = function () { var f = bacaForm($('#fa', m.el)); f.id_mapel = G.id_mapel; f.id_penilaian = a.id; var b = this; b.disabled = true; tandaiGalat($('#fa', m.el), {});
          API.ambil('penilaian.simpan', App.pay(f)).then(function () { Data.basi(); m.tutup(); toast('Asesmen disimpan'); muat(true); }).catch(function (e) { b.disabled = false; if (e.fields) tandaiGalat($('#fa', m.el), e.fields); $('#fa-g', m.el).textContent = e.message; }); };
        var hp = $('#fa-hapus', m.el); if (hp) hp.onclick = function () { Modal.konfirmasi({ judul: 'Hapus asesmen', html: 'Menghapus <b>' + esc(a.judul) + '</b> juga menghapus seluruh nilai pada kolom ini.', ya: 'Hapus', bahaya: true }).then(function (y) { if (y) API.ambil('penilaian.hapus', App.pay({ id_penilaian: a.id })).then(function () { Data.basi(); m.tutup(); toast('Asesmen dihapus'); muat(true); }).catch(galatUI); }); };
      }

      /* ----- ekspor & impor ----- */
      function ekspor() {
        var cols = G.penilaian, rows = [['NIS', 'Nama'].concat(cols.map(function (c) { return c.judul; }), ['Nilai Akhir', 'Predikat'])];
        G.siswa.forEach(function (s) { var r = G.rekap[s.id] || {}; rows.push([s.nis, s.nama].concat(cols.map(function (c) { var n = (G.nilai[s.id] || {})[c.id]; return n ? Number(n[0]) : ''; }), [r.n === undefined || r.n === '' ? '' : Number(r.n), r.p || ''])); });
        var mp = G.mapel.filter(function (m) { return m.id_mapel === G.id_mapel; })[0].nama_mapel;
        unduhBlob(Xlsx.tulis('Nilai ' + mp, rows, [14, 30].concat(cols.map(function () { return 13; }), [13, 10])), 'nilai_' + mp.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '_' + G.kelas.nama_kelas + '.xlsx'); toast('Berkas Excel diunduh');
      }
      function dialogImpor() {
        if (!G.penilaian.length) return toast('Tambahkan asesmen terlebih dahulu', 'galat');
        var st = { baris: [], hasil: null, ignor: [] }, ttl = G.mapel.filter(function (m) { return m.id_mapel === G.id_mapel; })[0].nama_mapel;
        var m = Modal.buka({ judul: 'Impor Nilai dari Excel / CSV', sub: 'Mata Pelajaran: ' + ttl + ' • Kelas ' + G.kelas.nama_kelas, kelas: 'lebar', isi: '<div id="im"></div>', kunci: true });
        var tpl = function () { var rows = [['NIS', 'Nama'].concat(G.penilaian.map(function (c) { return c.judul; }))]; G.siswa.forEach(function (s) { rows.push([s.nis, s.nama]); }); unduhBlob(Xlsx.tulis('Template Nilai', rows, [14, 30].concat(G.penilaian.map(function () { return 13; }))), 'template_nilai_' + ttl.toLowerCase().replace(/[^a-z0-9]+/g, '_') + '.xlsx'); };
        var judulPn = {}; G.penilaian.forEach(function (c) { judulPn[String(c.judul).toLowerCase().replace(/\s+/g, ' ').trim()] = c; });
        var tampil = function (lk) {
          var im = $('#im', m.el), kaki = '', lkh = '<div class="langkah"><div class="' + (lk > 1 ? 'selesai ' : '') + (lk === 1 ? 'aktif' : '') + '">1. Unggah Berkas</div><div class="' + (lk > 2 ? 'selesai ' : '') + (lk === 2 ? 'aktif' : '') + '">2. Pratinjau & Validasi</div><div class="' + (lk === 3 ? 'aktif' : '') + '">3. Simpan Nilai</div></div>';
          if (lk === 1) im.innerHTML = lkh + '<label class="dropzona" id="dz" tabindex="0">' + Ikon('cloud', 'lg') + '<p class="tebal mt-s">Klik atau seret berkas .xlsx / .csv ke sini</p><p class="muted kecil">Judul kolom harus sama dengan judul asesmen: ' + G.penilaian.map(function (c) { return esc(c.judul); }).join(', ') + '</p><input type="file" id="berkas" accept=".xlsx,.csv,.txt" hidden></label><p class="mt-m"><button class="btn btn-teks btn-sm" id="unduh-tpl">' + Ikon('download', 'sm') + ' Unduh Template Excel (sudah berisi nama siswa)</button></p><p class="galat-teks" id="im-g"></p>';
          if (lk === 2) {
            var r = st.hasil, cols = G.penilaian.filter(function (c) { return st.baris.some(function (b) { return b.skor[c.id] !== undefined; }); });
            im.innerHTML = lkh + '<div class="baris-sp wrap"><b>Pratinjau Data Nilai</b><div class="baris"><span class="chip chip-hijau">' + r.valid + ' baris valid</span>' + (r.salah ? '<span class="chip chip-merah">' + r.salah + ' baris bermasalah</span>' : '') + '</div></div>' + (st.ignor.length ? '<p class="muted kecil mt-s">Kolom diabaikan (tidak cocok dengan asesmen): ' + st.ignor.map(esc).join(', ') + '</p>' : '') +
              '<div class="tbl-bungkus mt-s" style="max-height:320px;overflow:auto"><table class="tbl"><thead><tr><th>Baris</th><th>Nama Siswa</th>' + cols.map(function (c) { return '<th class="c">' + esc(c.judul) + '</th>'; }).join('') + '<th>Status</th></tr></thead><tbody>' +
              r.hasil.map(function (x) { return '<tr class="' + (x.status === 'Valid' ? '' : 'baris-salah') + '"><td>' + x.baris + '</td><td class="tebal">' + esc(x.nama) + '</td>' + cols.map(function (c) { return '<td class="c">' + esc(x.skor[c.id] === undefined ? '' : x.skor[c.id]) + '</td>'; }).join('') + '<td><span class="chip ' + (x.status === 'Valid' ? 'chip-hijau' : 'chip-merah') + '">' + esc(x.status) + '</span></td></tr>'; }).join('') + '</tbody></table></div>';
            kaki = '<span class="muted kecil tumbuh">Baris bermasalah akan dilewati atau dapat diperbaiki lalu diunggah ulang.</span><button class="btn btn-garis" id="ganti">Ganti Berkas</button><button class="btn btn-utama" id="simpan-im"' + (r.valid ? '' : ' disabled') + '>Simpan ' + r.valid + ' Nilai Valid</button>';
          }
          if (lk === 3) { im.innerHTML = lkh + '<div class="kosong">' + Ikon('checkc') + '<h2>' + st.hasil.valid + ' baris nilai tersimpan</h2><p class="muted mt-s">Nilai akhir dan predikat sudah dihitung ulang otomatis.</p></div>'; kaki = '<button class="btn btn-utama" data-tutup>Selesai</button>'; }
          var kk = $('.modal-kaki', m.el); if (!kk) { kk = document.createElement('div'); kk.className = 'modal-kaki'; $('.modal', m.el).appendChild(kk); } kk.innerHTML = kaki; kk.style.display = kaki ? '' : 'none';
          if (lk === 1) { var dz = $('#dz', m.el), inp = $('#berkas', m.el); $('#unduh-tpl', m.el).onclick = tpl; inp.onchange = function () { baca(inp.files[0]); }; dz.addEventListener('dragover', function (e) { e.preventDefault(); dz.classList.add('angkat'); }); dz.addEventListener('dragleave', function () { dz.classList.remove('angkat'); }); dz.addEventListener('drop', function (e) { e.preventDefault(); dz.classList.remove('angkat'); baca(e.dataTransfer.files[0]); }); dz.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.click(); }); }
          if (lk === 2) { $('#ganti', m.el).onclick = function () { tampil(1); }; $('#simpan-im', m.el).onclick = function () { var b = this; b.disabled = true; b.innerHTML = '<span class="spin"></span> Menyimpan…'; kirim(true).then(function (r2) { st.hasil = r2; Data.basi(); tampil(3); }).catch(function (e) { b.disabled = false; galatUI(e); }); }; }
        };
        function kirim(simpan) {
          var potong = []; for (var i = 0; i < st.baris.length; i += 100) potong.push(st.baris.slice(i, i + 100)); var tot = { hasil: [], valid: 0, salah: 0 };
          return potong.reduce(function (pr, c) { return pr.then(function () { return API.ambil('nilai.impor', App.pay({ id_mapel: G.id_mapel, baris: c, simpan: simpan })).then(function (r) { tot.hasil = tot.hasil.concat(r.hasil); tot.valid += r.valid; tot.salah += r.salah; }); }); }, Promise.resolve()).then(function () { return tot; });
        }
        function baca(file) {
          if (!file) return; var g = $('#im-g', m.el); g.textContent = '';
          Xlsx.bacaBerkas(file).then(function (r) {
            var b = r.baris; if (b.length < 2) throw new Error('Berkas kosong atau hanya berisi judul kolom.');
            var ci = { nis: -1, nama: -1 }, kolPn = {}; st.ignor = [];
            b[0].forEach(function (h, i) { var raw = String(h).toLowerCase().replace(/\s+/g, ' ').trim(), k = raw.replace(/[^a-z]/g, ''); if (k === 'nis') ci.nis = i; else if (/^nama/.test(k)) ci.nama = i; else if (judulPn[raw]) kolPn[i] = judulPn[raw]; else if (raw && k !== 'nilaiakhir' && k !== 'predikat' && k !== 'no') st.ignor.push(String(h)); });
            if (ci.nis < 0 && ci.nama < 0) throw new Error('Kolom NIS atau Nama tidak ditemukan.'); if (!Object.keys(kolPn).length) throw new Error('Tidak ada kolom yang cocok dengan judul asesmen. Gunakan template agar judul kolom tepat.');
            st.baris = b.slice(1, 301).map(function (row, i) { var skor = {}; Object.keys(kolPn).forEach(function (j) { var v = row[j]; if (v !== undefined && v !== '') skor[kolPn[j].id] = v; }); return { no: i + 2, nis: ci.nis >= 0 ? String(row[ci.nis] === undefined ? '' : row[ci.nis]).trim() : '', nama: ci.nama >= 0 ? String(row[ci.nama] || '').trim() : '', skor: skor }; }).filter(function (x) { return x.nis || x.nama; });
            return kirim(false);
          }).then(function (r) { st.hasil = r; tampil(2); }).catch(function (e) { g.textContent = e.message; });
        }
        tampil(1);
      }

      delegasi(host, {
        filter: function (t) { S.filter = t.dataset.f; gambar(); }, 'asesmen-baru': function () { dialogAsesmen(); },
        'asesmen-ubah': function (t) { dialogAsesmen(G.penilaian.filter(function (x) { return x.id === t.dataset.id; })[0]); }, ekspor: ekspor, impor: dialogImpor
      });
      function muat(paksa) {
        App.baca('nilai.grid', payload, function (d, src, e) {
          if (!d) { host.innerHTML = App.galatKartu(e, true); gagalBaca = true; return; }
          if (d.kosong) { host.innerHTML = '<div class="kosong">' + Ikon('book') + '<p class="tebal">Belum ada mata pelajaran.</p>' + (App.bisa('master') ? '<a class="btn btn-utama mt-m" href="#/master/mapel">Tambah mata pelajaran</a>' : '') + '</div>'; return; }
          if (G && src === 'jaringan' && (Object.keys(pending).length || menyimpan)) return;     // jangan menimpa ketikan
          var aktif = document.activeElement && document.activeElement.classList.contains('sel') ? { s: document.activeElement.dataset.s, p: document.activeElement.dataset.p } : null;
          G = d; if (!idMapel) idMapel = d.id_mapel; gambar();
          if (aktif) { var f = $('input.sel[data-s="' + aktif.s + '"][data-p="' + aktif.p + '"]', host); if (f) f.focus(); }
        }, paksa ? { paksa: true } : undefined);
      }
      host.addEventListener('click', function (e) { if (e.target.closest('[data-aksi="ulang"]')) { host.innerHTML = '<div class="sk" style="height:300px"></div>'; muat(true); } });
      if (W.__nilaiBU) W.removeEventListener('beforeunload', W.__nilaiBU); W.__nilaiBU = function (e) { if (Object.keys(pending).length) { e.preventDefault(); e.returnValue = ''; } }; W.addEventListener('beforeunload', W.__nilaiBU);
      muat();
    }
  };
})(window);
