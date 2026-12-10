/* Rekap & Analisa  +  Kehadiran & Catatan Wali Kelas */
(function (W) {
  'use strict';

  /* cetak tabel sederhana lewat iframe tersembunyi (Simpan sebagai PDF dari dialog cetak) */
  function cetakHtml(judul, isi) {
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
    var d = f.contentWindow.document; d.open(); d.write('<!doctype html><html><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>body{font-family:Arial,sans-serif;font-size:12px;color:#14213D;margin:18px}h1{font-size:18px}table{border-collapse:collapse;width:100%;margin-top:10px}th,td{border:1px solid #cfd9ec;padding:6px 8px;text-align:left}th{background:#eef4ff}td.c,th.c{text-align:center}</style></head><body>' + isi + '</body></html>'); d.close();
    setTimeout(function () { f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function () { f.remove(); }, 2000); }, 250);
  }

  W.Halaman.rekap = {
    render: function (el) {
      var p = App.pay(), UI = { mapel: '', pred: '', cari: '', urut: 'no', arah: 1 }, D = null;
      el.innerHTML = App.judul('Rekap & Analisa', 'Pantau rata-rata kelas, distribusi nilai, dan siswa yang membutuhkan pendampingan.', '<div id="filter-rekap" class="baris wrap"></div>') + '<div id="rk" class="mt-m">' + App.rangka(2) + '</div>';
      var host = $('#rk', el);
      function filtered() {
        var q = UI.cari.toLowerCase(), l = D.tabel.filter(function (t) { return (!q || t.nama.toLowerCase().indexOf(q) >= 0) && (!UI.pred || t.predikat === UI.pred); });
        var kunci = UI.urut; l = l.slice().sort(function (a, b) { var x = kunci === 'nama' ? a.nama.localeCompare(b.nama) : kunci === 'rata' ? (a.rata === null ? -1 : a.rata) - (b.rata === null ? -1 : b.rata) : a.no - b.no; return x * UI.arah; }); return l;
      }
      function gambar() {
        var k = D.kartu, kolMapel = D.mapel.filter(function (m) { return !UI.mapel || m.id_mapel === UI.mapel; });
        $('#filter-rekap', el).innerHTML = '<span class="info-kelas">' + Ikon('calendar', 'sm') + 'Semester ' + (String(D.kelas.semester) === '1' ? 'Ganjil' : 'Genap') + ' ' + esc(D.kelas.tahun_ajaran) + '</span><select class="sel-kelas" id="f-mapel" aria-label="Filter mapel"><option value="">Semua Mapel</option>' + D.mapel.map(function (m) { return '<option value="' + m.id_mapel + '"' + (UI.mapel === m.id_mapel ? ' selected' : '') + '>' + esc(m.nama) + '</option>'; }).join('') + '</select><select class="sel-kelas" id="f-pred" aria-label="Filter predikat"><option value="">Semua Predikat</option>' + D.skala.map(function (s) { return '<option' + (UI.pred === s.predikat ? ' selected' : '') + '>' + esc(s.predikat) + '</option>'; }).join('') + '</select>';
        var h = '<div class="kartu-ringkas">';
        h += '<div class="kartu"><div class="ringkas"><div><small>Rata-rata Kelas</small><b>' + (k.rata_kelas === null ? '–' : angkaId(k.rata_kelas, 1)) + '</b>' + (k.delta === null ? '<span class="muted kecil">belum ada pembanding</span>' : '<span class="' + (k.delta >= 0 ? 'naik' : 'turun') + '">' + (k.delta >= 0 ? '↗ +' : '↘ ') + angkaId(k.delta, 1) + ' dari semester lalu</span>') + '</div><span class="ikon-bulat p-biru">' + Ikon('chart') + '</span></div></div>';
        h += '<div class="kartu"><div class="ringkas"><div><small>Nilai Tertinggi</small><b>' + (k.tertinggi ? k.tertinggi.nilai : '–') + '</b><span class="muted kecil">' + (k.tertinggi ? esc(k.tertinggi.mapel.join(' & ')) : '') + '</span></div><span class="ikon-bulat p-hijau">' + Ikon('trophy') + '</span></div></div>';
        h += '<div class="kartu"><div class="ringkas"><div><small>Perlu Pendampingan</small><b style="color:var(--warn)">' + k.pendampingan.n + ' siswa</b><span style="color:var(--bad)" class="kecil tebal">' + (k.pendampingan.beragam ? 'Di bawah KKM tiap mapel' : 'Di bawah KKM (' + k.pendampingan.kkm + ')') + '</span></div><span class="ikon-bulat p-oranye">' + Ikon('alert') + '</span></div></div>';
        h += '<div class="kartu"><div class="ringkas"><div><small>Mapel Terselesaikan</small><b>' + k.selesai.n + ' / ' + k.selesai.total + '</b><span class="kecil tebal" style="color:var(--pri-d)">' + k.selesai.persen + '% progres input</span></div><span class="ikon-bulat p-ungu">' + Ikon('checkc') + '</span></div></div></div>';
        h += '<div class="rekap-dua mt-m"><div class="kartu"><div class="baris-sp wrap"><div><h2>Rata-rata Nilai per Mata Pelajaran</h2><p class="muted kecil">Perbandingan nilai tugas (formatif + proyek) dan ujian (sumatif)</p></div><div class="legenda"><span><i style="background:#0A6EE6"></i>Nilai Tugas</span><span><i style="background:#4DA8FF"></i>Nilai Ujian</span></div></div><div class="chart-wadah mt-m">' +
          (D.mapel.some(function (m) { return m.rata !== null; }) ? Chart.batang({ labels: D.mapel.map(function (m) { return m.nama; }), seri: [{ nama: 'Nilai Tugas', warna: '#0A6EE6', data: D.mapel.map(function (m) { return m.tugas; }) }, { nama: 'Nilai Ujian', warna: '#4DA8FF', data: D.mapel.map(function (m) { return m.ujian; }) }], aria: 'Rata-rata nilai tugas dan ujian per mata pelajaran' }) : '<div class="kosong">' + Ikon('chart') + '<p>Grafik muncul setelah nilai diisi.</p></div>') + '</div></div>';
        h += '<div class="kartu"><div class="baris-sp"><div class="baris"><span class="ikon-bulat p-oranye">' + Ikon('alert') + '</span><h2>Perlu Pendampingan</h2></div><span class="chip chip-oranye">' + k.pendampingan.n + ' Siswa</span></div><div class="mt-m">';
        if (!D.pendampingan.length) h += '<div class="kosong">' + Ikon('checkc') + '<p>Tidak ada siswa di bawah KKM. 🎉</p></div>';
        D.pendampingan.forEach(function (s, i) { h += '<div class="pend-item"><div class="baris-sp"><a href="#/raport/' + s.id_siswa + '" class="tebal" style="color:var(--ink);text-decoration:none"><span class="titik" style="background:' + (i === 0 ? 'var(--bad)' : 'var(--warn)') + '"></span>' + esc(s.nama) + '</a><span class="kecil tebal" style="color:var(--bad)">Rata-rata: ' + angkaId(s.rata, 1) + '</span></div><div class="mt-s">' + s.mapel.map(function (m) { return '<span class="chip chip-abu" title="KKM ' + (m.kkm === undefined ? D.kkm : m.kkm) + '" style="background:#fff;border:1px solid var(--line);margin:0 4px 4px 0">' + esc(m.nama) + ' (' + m.nilai + ')</span>'; }).join('') + '</div></div>'; });
        h += (D.pendampingan.length ? '<button class="btn btn-block btn-blok" data-aksi="remedial">Salin Daftar Remedial</button>' : '') + '</div></div></div>';
        h += '<div class="kartu mt-m" id="tbl-siswa"></div>' + (D.tren.length > 1 ? '<div class="kartu mt-m"><h2>Tren Rata-rata Kelas</h2><div class="mt-m" style="max-width:480px">' + Chart.garis({ data: D.tren.map(function (t) { return { v: t.rata, l: t.label.replace('Semester ', 'S. ') }; }), aria: 'Tren rata-rata kelas per semester' }) + '</div></div>' : '');
        host.innerHTML = h; $('#f-mapel', el).onchange = function (e) { UI.mapel = e.target.value; gambar(); }; $('#f-pred', el).onchange = function (e) { UI.pred = e.target.value; gambar(); }; gambarTabel(kolMapel);
      }
      function gambarTabel(kolMapel) {
        var l = filtered(), box = $('#tbl-siswa', host), h = '<div class="baris-sp wrap"><div class="baris wrap"><h2>Daftar Nilai Siswa</h2><div class="cari-in">' + Ikon('search', 'sm') + '<input class="in" id="r-cari" placeholder="Cari nama siswa…" value="' + esc(UI.cari) + '"></div></div><div class="baris"><button class="btn btn-garis btn-sm" data-aksi="xlsx">' + Ikon('doc', 'sm') + ' Unduh Excel</button><button class="btn btn-utama btn-sm" data-aksi="pdf">' + Ikon('printer', 'sm') + ' Unduh PDF</button></div></div>' +
          '<div class="tbl-bungkus mt-m"><table class="tbl"><thead><tr><th>No</th><th><button class="btn-teks" style="all:unset;cursor:pointer" data-aksi="urut" data-k="nama">Nama Siswa ⇅</button></th>' + kolMapel.map(function (m) { return '<th class="c">' + esc(m.nama) + '</th>'; }).join('') + '<th class="c"><button class="btn-teks" style="all:unset;cursor:pointer" data-aksi="urut" data-k="rata">Rata-rata ⇅</button></th><th class="c">Predikat</th></tr></thead><tbody>';
        if (!l.length) h += '<tr><td colspan="' + (kolMapel.length + 4) + '"><div class="kosong"><p>Tidak ada data.</p></div></td></tr>';
        l.forEach(function (t) { h += '<tr><td>' + t.no + '</td><td class="tebal"><a href="#/raport/' + t.id_siswa + '" style="color:var(--ink);text-decoration:none">' + esc(t.nama) + '</a></td>' + kolMapel.map(function (m) { var v = t.nilai[m.id_mapel]; return '<td class="c"' + (v !== undefined && v < m.kkm ? ' style="color:var(--bad);font-weight:800"' : '') + '>' + (v === undefined ? '–' : Math.round(v)) + '</td>'; }).join('') + '<td class="c tebal">' + (t.rata === null ? '–' : angkaId(t.rata, 1)) + '</td><td class="c">' + (t.predikat ? '<span class="chip ' + kelasPred(t.predikat) + '">' + esc(t.predikat) + '</span>' : '–') + '</td></tr>'; });
        box.innerHTML = h + '</tbody></table></div>';
        var ci = $('#r-cari', box); ci.oninput = debounce(function () { UI.cari = ci.value; var pos = ci.selectionStart; gambarTabel(kolMapel); var c2 = $('#r-cari', host); c2.focus(); c2.setSelectionRange(pos, pos); }, 150);
      }
      delegasi(el, {
        urut: function (t) { var k = t.dataset.k; if (UI.urut === k) UI.arah = -UI.arah; else { UI.urut = k; UI.arah = 1; } gambarTabel(D.mapel.filter(function (m) { return !UI.mapel || m.id_mapel === UI.mapel; })); },
        remedial: function () { salinTeks('Daftar siswa perlu pendampingan (di bawah KKM mata pelajaran) — Kelas ' + D.kelas.nama_kelas + '\n' + D.pendampingan.map(function (s, i) { return (i + 1) + '. ' + s.nama + ' — ' + s.mapel.map(function (m) { return m.nama + ' (' + m.nilai + ')'; }).join(', '); }).join('\n')); },
        xlsx: function () { var kol = D.mapel.filter(function (m) { return !UI.mapel || m.id_mapel === UI.mapel; }), rows = [['No', 'Nama Siswa'].concat(kol.map(function (m) { return m.nama; }), ['Rata-rata', 'Predikat'])]; filtered().forEach(function (t) { rows.push([t.no, t.nama].concat(kol.map(function (m) { return t.nilai[m.id_mapel] === undefined ? '' : Math.round(t.nilai[m.id_mapel]); }), [t.rata === null ? '' : t.rata, t.predikat])); }); unduhBlob(Xlsx.tulis('Rekap Nilai', rows, [6, 30].concat(kol.map(function () { return 14; }), [12, 10])), 'rekap_nilai_' + D.kelas.nama_kelas + '.xlsx'); toast('Excel diunduh'); },
        pdf: function () { var kol = D.mapel.filter(function (m) { return !UI.mapel || m.id_mapel === UI.mapel; }); cetakHtml('Rekap Nilai', '<h1>Rekap Nilai — Kelas ' + esc(D.kelas.nama_kelas) + ' • ' + esc(D.kelas.tahun_ajaran) + ' Semester ' + esc(D.kelas.semester) + '</h1><table><tr><th>No</th><th>Nama</th>' + kol.map(function (m) { return '<th class="c">' + esc(m.nama) + '</th>'; }).join('') + '<th class="c">Rata-rata</th><th class="c">Predikat</th></tr>' + filtered().map(function (t) { return '<tr><td>' + t.no + '</td><td>' + esc(t.nama) + '</td>' + kol.map(function (m) { return '<td class="c">' + (t.nilai[m.id_mapel] === undefined ? '–' : Math.round(t.nilai[m.id_mapel])) + '</td>'; }).join('') + '<td class="c">' + (t.rata === null ? '–' : angkaId(t.rata, 1)) + '</td><td class="c">' + esc(t.predikat) + '</td></tr>'; }).join('') + '</table>'); }
      });
      App.baca('rekap.data', p, function (d, s, e) { if (!d) { host.innerHTML = App.galatKartu(e); return; } D = d; gambar(); });
    }
  };

  /* ===================== Kehadiran & Catatan ===================== */
  var SIKAP = ['', 'Sangat Baik', 'Baik', 'Cukup', 'Perlu Bimbingan'];
  W.Halaman.kehadiran = {
    render: function (el) {
      var p = App.pay(), D = null, buf = {}, timer = null, saving = false, aktifCatatan = null, panel = true;
      el.innerHTML = App.judul('Kehadiran & Catatan Wali Kelas', 'Kelola rekap absensi, nilai sikap, ekstrakurikuler, dan catatan perkembangan siswa.', '<div class="baris wrap">' + App.infoKelas() + '<span class="status-simpan" id="kc-st">' + Ikon('checkc', 'sm') + 'Tersimpan</span></div>') + '<div id="kc" class="mt-m">' + App.rangka(1) + '</div>';
      var host = $('#kc', el);
      var setSt = function (k, t) { var s = $('#kc-st', el); if (!s) return; s.className = 'status-simpan ' + (k === 'sibuk' ? 'sibuk' : k === 'salah' ? 'salah' : ''); s.innerHTML = (k === 'sibuk' ? '<span class="spin gelap" style="width:14px;height:14px;border-width:2px"></span>' : Ikon(k === 'salah' ? 'alert' : 'checkc', 'sm')) + esc(t); };
      function antri(s, f, v) { var sw = D.siswa.filter(function (x) { return x.id === s; })[0]; if (sw) sw[f] = v; buf[s + '|' + f] = { s: s, f: f, v: v }; setSt('sibuk', 'Menyimpan…'); clearTimeout(timer); timer = setTimeout(kirim, 800); }
      function kirim() {
        clearTimeout(timer); if (saving) return; var cells = Object.keys(buf).map(function (k) { return buf[k]; }); if (!cells.length) return; saving = true; buf = {};
        API.ambil('kc.simpan', App.pay({ cells: cells })).then(function () { Data.basi(); Data.tambal('kc.data', p, function () { }); setSt('ok', 'Tersimpan'); }).catch(function (e) { cells.forEach(function (c) { if (!buf[c.s + '|' + c.f]) buf[c.s + '|' + c.f] = c; }); setSt('salah', e.code === 'NETWORK' ? 'Offline — mencoba lagi' : e.message); timer = setTimeout(kirim, 5000); }).then(function () { saving = false; if (Object.keys(buf).length) timer = setTimeout(kirim, 400); });
      }
      function baris(s) {
        var stp = function (f) { return '<div class="step"><button data-aksi="kurang" data-s="' + s.id + '" data-f="' + f + '" aria-label="Kurangi ' + f + '">−</button><output id="o-' + f + '-' + s.id + '">' + s[f] + '</output><button data-aksi="tambah" data-s="' + s.id + '" data-f="' + f + '" aria-label="Tambah ' + f + '">+</button></div>'; };
        return '<tr data-r="' + s.id + '"><td><div class="baris"><span class="avatar ' + warnaIdx(s.nama) + '">' + esc(inisial(s.nama)) + '</span><div><b>' + esc(s.nama) + '</b><div class="muted kecil">NIS: ' + esc(s.nis) + '</div></div></div></td><td>' + stp('sakit') + '</td><td>' + stp('izin') + '</td><td>' + stp('alpa') + '</td>' +
          '<td><select class="in" data-f="sikap" data-s="' + s.id + '" style="min-width:140px" aria-label="Sikap ' + esc(s.nama) + '">' + SIKAP.map(function (x) { return '<option value="' + x + '"' + (s.sikap === x ? ' selected' : '') + '>' + (x || '— pilih —') + '</option>'; }).join('') + '</select></td>' +
          '<td><input class="in" data-f="ekskul" data-s="' + s.id + '" value="' + esc(s.ekskul) + '" placeholder="Pramuka (A)" style="min-width:150px" aria-label="Ekstrakurikuler ' + esc(s.nama) + '"></td><td><button class="btn btn-sm ' + (s.catatan ? 'btn-garis' : '') + '" data-aksi="catatan" data-s="' + s.id + '">' + Ikon('edit', 'sm') + (s.catatan ? ' Ubah' : ' Tulis') + '</button></td></tr>' +
          '<tr id="cat-' + s.id + '" hidden><td colspan="7" style="background:var(--bg2)"><div class="baris" style="margin-bottom:6px">' + Ikon('edit', 'sm') + '<b>Catatan Wali Kelas untuk ' + esc(s.nama) + '</b></div><textarea class="in" data-f="catatan" data-s="' + s.id + '" maxlength="1000" placeholder="Tulis perkembangan Ananda…">' + esc(s.catatan) + '</textarea><p class="muted kecil mt-s">Klik frasa di panel Bank Kalimat untuk menambahkan otomatis.</p></td></tr>';
      }
      function gambar() {
        var h = '<div class="raport-grid" style="grid-template-columns:minmax(0,1fr)' + (panel ? ' 330px' : '') + '"><div class="kartu kartu-tabel"><div class="baris-sp wrap"><div class="baris wrap"><h2>Daftar Siswa (' + D.siswa.length + ' Siswa)</h2><span class="chip chip-biru">Tahun Ajaran ' + esc(D.kelas.tahun_ajaran) + '</span></div><button class="btn btn-garis" data-aksi="panel">' + Ikon('sparkles', 'sm') + ' Bank Kalimat</button></div><div class="tbl-bungkus mt-m"><table class="tbl kc-tabel"><thead><tr><th>Nama Siswa</th><th>Sakit</th><th>Izin</th><th>Alpa</th><th>Sikap</th><th>Ekstrakurikuler</th><th>Catatan</th></tr></thead><tbody>' + D.siswa.map(baris).join('') + '</tbody></table></div></div>';
        if (panel) { var ap = D.bank.filter(function (b) { return b.kategori === 'apresiasi'; }), sr = D.bank.filter(function (b) { return b.kategori === 'saran'; });
          h += '<aside class="kartu kc-panel"><div class="baris-sp"><div class="baris">' + Ikon('sparkles') + '<h2>Bank Kalimat</h2></div><button class="ikon-btn" data-aksi="panel" aria-label="Tutup panel">' + Ikon('close') + '</button></div><p class="muted kecil mt-s">Pilih frasa di bawah ini untuk langsung dimasukkan ke catatan yang sedang dibuka.</p><div class="mt-m"><b class="kecil" style="color:var(--pri-d)">Apresiasi & Prestasi</b><div class="mt-s">' + ap.map(function (b) { return '<button class="frasa apresiasi" data-aksi="frasa" data-k="apresiasi" data-t="' + esc(b.teks) + '">+ ' + esc(b.teks) + '</button>'; }).join('') + '</div></div><div class="mt-m"><b class="kecil" style="color:var(--warn)">Motivasi & Saran</b><div class="mt-s">' + sr.map(function (b) { return '<button class="frasa saran" data-aksi="frasa" data-k="saran" data-t="' + esc(b.teks) + '">+ ' + esc(b.teks) + '</button>'; }).join('') + '</div></div>' + (App.bisa('pengaturan') ? '<a class="btn btn-teks btn-sm mt-m" href="#/pengaturan/kalimat">Kelola bank kalimat</a>' : '') + '</aside>'; }
        host.innerHTML = h + '</div>';
        $$('select[data-f],input[data-f]', host).forEach(function (i) { i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', function () { antri(i.dataset.s, i.dataset.f, i.value); }); });
        $$('textarea[data-f]', host).forEach(function (t) { t.addEventListener('input', function () { antri(t.dataset.s, 'catatan', t.value); }); t.addEventListener('focus', function () { aktifCatatan = t; }); });
      }
      delegasi(host, {
        kurang: function (t) { ubah(t, -1); }, tambah: function (t) { ubah(t, 1); },
        panel: function () { panel = !panel; gambar(); },
        catatan: function (t) { var r = $('#cat-' + t.dataset.s, host), buka = r.hidden; $$('tr[id^="cat-"]', host).forEach(function (x) { x.hidden = true; }); r.hidden = !buka; if (buka) { var ta = $('textarea', r); ta.focus(); aktifCatatan = ta; } },
        frasa: function (t) {
          var ta = aktifCatatan && document.body.contains(aktifCatatan) ? aktifCatatan : null; if (!ta) return toast('Buka catatan seorang siswa terlebih dahulu (tombol “Tulis”).', 'galat');
          var s = D.siswa.filter(function (x) { return x.id === ta.dataset.s; })[0], tx = t.dataset.t, kal = t.dataset.k === 'apresiasi' ? 'Ananda ' + App.namaDepan(s.nama) + ' ' + tx.charAt(0).toLowerCase() + tx.slice(1) + '.' : 'Ke depan, ' + tx.charAt(0).toLowerCase() + tx.slice(1) + '.';
          ta.value = (ta.value.trim() ? ta.value.trim() + ' ' : '') + kal; ta.dispatchEvent(new Event('input')); ta.focus();
        }
      });
      function ubah(t, d) { var s = D.siswa.filter(function (x) { return x.id === t.dataset.s; })[0], f = t.dataset.f, n = Math.max(0, Math.min(366, (Number(s[f]) || 0) + d)); if (n === s[f]) return; s[f] = n; $('#o-' + f + '-' + s.id, host).textContent = n; antri(s.id, f, n); }
      App.baca('kc.data', p, function (d, src, e) { if (!d) { host.innerHTML = App.galatKartu(e); return; } if (D && src === 'jaringan' && (Object.keys(buf).length || saving)) return; var ada = $('textarea:focus', host); if (ada && src === 'jaringan') return; D = d; gambar(); });
    }
  };
})(window);
