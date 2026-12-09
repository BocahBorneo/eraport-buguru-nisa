/* Grafik SVG ringan: batang berkelompok & garis tren (tanpa pustaka). */
window.Chart = {
  batang: function (o) {
    var W = Math.max(520, o.labels.length * 96), H = 300, pl = 34, pb = 44, pt = 14, maks = o.maks || 100, tinggi = H - pb - pt, n = o.labels.length, k = o.seri.length;
    var lebarGrup = (W - pl) / Math.max(1, n), lb = Math.min(22, lebarGrup / (k + 1.2)), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="min-width:' + Math.min(W, 520) + 'px" role="img" aria-label="' + (o.aria || 'Grafik batang') + '">';
    [0, 25, 50, 75, 100].forEach(function (v) { var y = pt + tinggi - v / maks * tinggi; s += '<line x1="' + pl + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#E3EBF8" stroke-dasharray="' + (v ? '4 4' : '0') + '"/><text x="' + (pl - 8) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#8A97B1">' + v + '</text>'; });
    o.labels.forEach(function (lab, i) {
      var cx = pl + lebarGrup * i + lebarGrup / 2, x0 = cx - (k * lb + (k - 1) * 4) / 2;
      o.seri.forEach(function (se, j) {
        var v = se.data[i]; if (v === null || v === undefined) return; var h = Math.max(2, v / maks * tinggi), x = x0 + j * (lb + 4), y = pt + tinggi - h, r = Math.min(lb / 2, 8);
        s += '<path d="M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + lb - r) + 'Q' + (x + lb) + ' ' + y + ' ' + (x + lb) + ' ' + (y + r) + 'V' + (y + h) + 'z" fill="' + se.warna + '"><title>' + esc(lab) + ' — ' + esc(se.nama) + ': ' + v + '</title></path>';
      });
      s += '<text x="' + cx + '" y="' + (H - 18) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#14213D">' + esc(lab.length > 14 ? lab.slice(0, 13) + '…' : lab) + '</text>';
    });
    return s + '</svg>';
  },
  garis: function (o) {
    var W = 320, H = 170, pl = 16, pr = 16, pt = 28, pb = 34, n = o.data.length, vals = o.data.map(function (d) { return d.v; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), lo = Math.max(0, Math.floor((mn - 5) / 5) * 5), hi = Math.min(100, Math.ceil((mx + 3) / 5) * 5); if (hi - lo < 10) { hi = lo + 10; }
    var X = function (i) { return n === 1 ? W / 2 : pl + (W - pl - pr) * i / (n - 1); }, Y = function (v) { return pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)); };
    var pts = o.data.map(function (d, i) { return X(i) + ',' + Y(d.v); }), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + (o.aria || 'Tren nilai') + '">';
    s += '<defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A6EE6" stop-opacity=".25"/><stop offset="1" stop-color="#0A6EE6" stop-opacity="0"/></linearGradient></defs>';
    if (n > 1) s += '<path d="M' + pts.join('L') + 'L' + X(n - 1) + ',' + (H - pb) + 'L' + X(0) + ',' + (H - pb) + 'z" fill="url(#gA)"/><polyline points="' + pts.join(' ') + '" fill="none" stroke="#0A6EE6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    o.data.forEach(function (d, i) { s += '<circle cx="' + X(i) + '" cy="' + Y(d.v) + '" r="5" fill="#fff" stroke="#0A6EE6" stroke-width="3"/><text x="' + X(i) + '" y="' + (Y(d.v) - 11) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#14213D">' + d.v + '</text><text x="' + X(i) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="#53627F">' + esc(d.l) + '</text>'; });
    return s + '</svg>';
  },
  cincin: function (nilai, total, ukuran) {
    var r = 58, c = 2 * Math.PI * r, p = total ? Math.min(1, nilai / total) : 0, u = ukuran || 140;
    return '<svg viewBox="0 0 140 140" width="' + u + '" height="' + u + '" role="img" aria-label="' + nilai + ' dari ' + total + '"><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#DDEBFF" stroke-width="13"/><circle cx="70" cy="70" r="' + r + '" fill="none" stroke="#0A6EE6" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + (c * p) + ' ' + c + '" transform="rotate(-90 70 70)"/></svg>';
  }
};
