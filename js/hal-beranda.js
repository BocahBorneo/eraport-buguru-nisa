/* Beranda — ringkasan, target harian, lanjutkan input, peringkat mapel. */
(function (W) {
  'use strict';
  var HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  function sapaan() { var j = new Date().getHours(); return j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'; }

  W.Halaman.beranda = {
    render: function (el) {
      if (!App.kid) {
        el.innerHTML = App.judul('Selamat datang!', 'Mari mulai dengan membuat kelas pertama.') + '<div class="kartu kosong mt-m">' + Ikon('school') + '<p class="tebal">Belum ada kelas</p>' +
          (App.superadmin() ? '<a class="btn btn-utama mt-m" href="#/master/kelas">Buat kelas</a>' : '<p>Hubungi Superadmin agar akun Anda ditugaskan ke kelas.</p>') + '</div>';
        return;
      }
      var p = App.pay();
      el.innerHTML = '<div class="dash"><div class="dash-kolom">' + App.rangka(2) + '</div><div class="dash-kolom"><div class="kartu sk" style="height:300px"></div></div></div>';
      delegasi(el, { ulang: function () { W.Halaman.beranda.render(el); } });
      App.baca('dash.data', p, function (d, src, e) {
        if (!d) { el.innerHTML = App.galatKartu(e, true); return; }
        W.Halaman.beranda.gambar(el, d);
      });
    },
    gambar: function (el, d) {
      var lanjut = d.lanjut.slice().sort(function (a, b) { return (a.persen >= 100) - (b.persen >= 100) || a.persen - b.persen; })[0];
      var semuaLanjut = d.lanjut.slice().sort(function (a, b) { return (a.persen >= 100) - (b.persen >= 100) || a.persen - b.persen; });
      var sisaTarget = Math.max(0, d.target - d.stat.hari_ini);
      var minggu = d.stat.minggu.map(function (ya, i) { return '<div><i class="' + (ya ? 'ya' : '') + '">' + (ya ? Ikon('check') : '') + '</i>' + HARI[i] + '</div>'; }).join('');
      var kat = [['formatif', 'Formatif', 'tugas', 'edit', 'p-ungu'], ['sumatif', 'Sumatif', 'tes', 'doc', 'p-pink'], ['proyek', 'Proyek', 'proyek', 'leaf', 'p-hijau'], ['sikap', 'Sikap', 'catatan', 'star', 'p-oranye']];
      var warnaKat = { 'p-ungu': '#EDE7FF', 'p-pink': '#FFE3EE', 'p-hijau': '#DFF7E7', 'p-oranye': '#FFEBD6' };
      var teksKat = { 'p-ungu': '#5B3FC0', 'p-pink': '#B0235E', 'p-hijau': '#127A45', 'p-oranye': '#A84A06' };
      var h = '<div class="dash"><div class="dash-kolom">';
      h += '<section class="hero"><div><h1>Selamat ' + sapaan() + ', ' + esc(App.me.peran === 'wali_kelas' ? 'Bu/Pak ' : '') + esc(App.namaDepan(App.me.nama)) + '! 👋</h1><p>' +
        (d.raport.total && d.raport.siap >= d.raport.total ? 'Semua mata pelajaran sudah lengkap. Raport siap dicetak!' : 'Satu langkah lagi menuju raport yang lengkap.') + '</p>' +
        (lanjut ? '<a class="btn btn-utama" href="#/nilai/' + lanjut.id_mapel + '">Lanjutkan Input ' + Ikon('arrow', 'sm') + '</a>' : '<a class="btn btn-utama" href="#/master/mapel">Tambah mata pelajaran</a>') + '</div><div class="ilus">' + Ilustrasi.sekolah() + '</div></section>';
      h += '<section><div class="bagian-judul"><h2>Lanjutkan Input</h2><a href="#/nilai" class="tebal">Lihat Semua</a></div>';
      if (!semuaLanjut.length) h += '<div class="kartu kosong">' + Ikon('book') + '<p>Belum ada mata pelajaran.</p></div>';
      semuaLanjut.slice(0, 2).forEach(function (m) {
        h += '<div class="lanjut"><div class="gbr">' + Ikon(IkonMapel(m.nama, m.ikon)) + '</div><div class="tumbuh"><b style="font-size:18px">' + esc(m.nama) + '</b><div class="muted">Lingkup Materi ' + m.jml_tp + ' • Penilaian ' + m.jml_penilaian + '</div><div class="baris mt-s"><div class="progres tumbuh"><i style="width:' + m.persen + '%"></i></div><b class="kecil">' + m.persen + '%</b></div></div><a class="btn btn-utama" href="#/nilai/' + m.id_mapel + '">' + Ikon('play', 'sm') + ' Mulai</a></div>';
      });
      h += '</section><section><div class="bagian-judul"><h2>Jenis Penilaian</h2></div><div class="jenis-grid">';
      kat.forEach(function (k) { h += '<a class="jenis" style="background:' + warnaKat[k[4]] + ';color:' + teksKat[k[4]] + ';text-decoration:none" href="#/' + (k[0] === 'sikap' ? 'kehadiran' : 'nilai') + '"><span class="ikon-bulat">' + Ikon(k[3]) + '</span><span>' + k[1] + '<small>' + d.kategori[k[0]] + ' ' + k[2] + '</small></span></a>'; });
      h += '</div></section><section><div class="bagian-judul"><h2>Mata Pelajaran Kelas</h2><a href="#/master/mapel" class="tebal">Lihat Semua</a></div><div class="scroll-x">';
      d.mapel.forEach(function (m, i) { h += '<a class="mapel-mini" href="#/nilai/' + m.id_mapel + '"><span class="ikon-bulat ' + PASTEL[i % 5] + '">' + Ikon(IkonMapel(m.nama, m.ikon)) + '</span><span><b>' + esc(m.nama) + '</b><small>' + (m.rata === null ? 'belum ada nilai' : m.rata + ' ' + Ikon('star', 'sm')) + '</small></span></a>'; });
      h += '</div></section></div><aside class="dash-kolom">';
      h += '<div class="kartu"><h3>Target Hari Ini</h3><div class="baris mt-m gap-l"><div class="target-cincin">' + Chart.cincin(d.stat.hari_ini, d.target) + '<div class="isi"><span style="color:#B8470A">' + Ikon('fire', 'sm') + '</span><b>' + d.stat.hari_ini + ' / ' + d.target + '</b><small>nilai</small></div></div><div><b>' +
        (sisaTarget ? 'Kerja bagus!' : 'Target tercapai! 🎉') + '</b><p class="muted kecil mt-s">' + (sisaTarget ? sisaTarget + ' nilai lagi untuk capai target harian.' : 'Luar biasa, lanjutkan semangatnya.') + '</p></div></div><div class="hari-titik">' + minggu + '</div></div>';
      h += '<div class="kartu"><div class="baris-sp"><h3>Peringkat Mapel</h3><span class="chip">Semester Ini</span></div><div class="peringkat">';
      if (!d.peringkat.length) h += '<p class="muted kecil" style="padding:10px">Belum ada nilai masuk.</p>';
      d.peringkat.forEach(function (m, i) { h += '<div class="' + (i === 1 ? 'top' : '') + '"><span class="no">' + (i + 1) + '</span>' + Ikon(IkonMapel(m.nama, m.ikon), 'sm') + '<span class="tumbuh">' + esc(m.nama) + '</span><b>' + m.rata + '</b></div>'; });
      h += '</div></div>';
      var pers = d.raport.total ? Math.round(d.raport.siap / d.raport.total * 100) : 0;
      h += '<div class="hadiah"><div class="ikon-bulat p-ungu" style="width:58px;height:58px">' + Ikon('gift', 'lg') + '</div><div class="tumbuh"><small class="muted">' + (d.raport.siap >= d.raport.total && d.raport.total ? 'Semua mapel lengkap' : 'Selesaikan ' + (d.raport.total - d.raport.siap) + ' mapel lagi') + '</small><b style="display:block;font-size:17px">Raport Semester</b><div class="progres mt-s"><i style="width:' + pers + '%"></i></div><div class="kanan kecil muted mt-s">' + d.raport.siap + ' / ' + d.raport.total + ' mapel siap cetak</div></div></div>';
      h += '</aside></div>';
      el.innerHTML = h;
    }
  };
})(window);
