/* Pembaca & penulis XLSX/CSV minimal di peramban (tanpa pustaka). Pembaca memakai DecompressionStream bawaan. */
(function (W) {
  'use strict';
  var te = new TextEncoder(), td = new TextDecoder('utf-8');
  var crcT = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = crcT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function kolHuruf(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function huruf2idx(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64); return n - 1; }
  function xmlEsc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }

  /* ---- tulis ---- */
  function zipSimpan(berkas) {
    var bagian = [], pusat = [], offset = 0;
    berkas.forEach(function (f) {
      var nama = te.encode(f.nama), data = typeof f.isi === 'string' ? te.encode(f.isi) : f.isi, crc = crc32(data);
      var lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true);
      lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nama.length, true); lh.setUint16(28, 0, true);
      var ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nama.length, true); ch.setUint32(42, offset, true);
      bagian.push(new Uint8Array(lh.buffer), nama, data); pusat.push(new Uint8Array(ch.buffer), nama); offset += 30 + nama.length + data.length;
    });
    var ukPusat = pusat.reduce(function (a, b) { return a + b.length; }, 0), ek = new DataView(new ArrayBuffer(22));
    ek.setUint32(0, 0x06054b50, true); ek.setUint16(8, berkas.length, true); ek.setUint16(10, berkas.length, true); ek.setUint32(12, ukPusat, true); ek.setUint32(16, offset, true);
    return new Blob(bagian.concat(pusat, [new Uint8Array(ek.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  /* baris: array of array. Angka disimpan numerik, lainnya inlineStr. Baris pertama ditebalkan. */
  function tulis(namaSheet, baris, lebar) {
    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
    if (lebar) x += '<cols>' + lebar.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>';
    x += '<sheetData>';
    baris.forEach(function (r, i) {
      x += '<row r="' + (i + 1) + '">';
      r.forEach(function (v, j) {
        if (v === null || v === undefined || v === '') return; var ref = kolHuruf(j) + (i + 1), st = i === 0 ? ' s="1"' : '';
        if (typeof v === 'number' && isFinite(v)) x += '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>'; else x += '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xmlEsc(v) + '</t></is></c>';
      });
      x += '</row>';
    });
    x += '</sheetData></worksheet>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
    var wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="' + xmlEsc(String(namaSheet).slice(0, 31).replace(/[\\\/\?\*\[\]:]/g, ' ')) + '" sheetId="1" r:id="rId1"/></sheets></workbook>';
    var wrels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    var st = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE3EEFD"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs></styleSheet>';
    return zipSimpan([{ nama: '[Content_Types].xml', isi: ct }, { nama: '_rels/.rels', isi: rels }, { nama: 'xl/workbook.xml', isi: wb }, { nama: 'xl/_rels/workbook.xml.rels', isi: wrels }, { nama: 'xl/styles.xml', isi: st }, { nama: 'xl/worksheets/sheet1.xml', isi: x }]);
  }

  /* ---- baca ---- */
  function inflate(u8) {
    var ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(u8); w.close();
    return new Response(ds.readable).arrayBuffer().then(function (b) { return new Uint8Array(b); });
  }
  function zipBaca(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), i = buf.byteLength - 22;
    while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--;
    if (i < 0) throw new Error('Berkas bukan XLSX yang valid.');
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true), daftar = {};
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var metode = dv.getUint16(p + 10, true), uk = dv.getUint32(p + 20, true), pj = dv.getUint16(p + 28, true), ex = dv.getUint16(p + 30, true), kom = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      var nama = td.decode(u8.subarray(p + 46, p + 46 + pj)); daftar[nama] = { metode: metode, uk: uk, off: off }; p += 46 + pj + ex + kom;
    }
    return { u8: u8, dv: dv, daftar: daftar };
  }
  function zipIsi(z, nama) {
    var e = z.daftar[nama]; if (!e) return Promise.resolve(null);
    var o = e.off, pj = z.dv.getUint16(o + 26, true), ex = z.dv.getUint16(o + 28, true), data = z.u8.subarray(o + 30 + pj + ex, o + 30 + pj + ex + e.uk);
    return (e.metode === 0 ? Promise.resolve(data) : inflate(data)).then(function (u) { return td.decode(u); });
  }
  function xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
  function bacaXlsx(buf) {
    var z = zipBaca(buf);
    return Promise.all([zipIsi(z, 'xl/workbook.xml'), zipIsi(z, 'xl/_rels/workbook.xml.rels'), zipIsi(z, 'xl/sharedStrings.xml')]).then(function (a) {
      var wb = xml(a[0]), rel = xml(a[1] || '<r/>'), ss = [];
      if (a[2]) Array.prototype.forEach.call(xml(a[2]).getElementsByTagName('si'), function (si) { ss.push(Array.prototype.map.call(si.getElementsByTagName('t'), function (t) { return t.textContent; }).join('')); });
      var target = {}; Array.prototype.forEach.call(rel.getElementsByTagName('Relationship'), function (r) { target[r.getAttribute('Id')] = r.getAttribute('Target'); });
      var sheets = Array.prototype.map.call(wb.getElementsByTagName('sheet'), function (s) { var rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'); var t = target[rid] || 'worksheets/sheet1.xml'; return { nama: s.getAttribute('name'), path: 'xl/' + t.replace(/^\/?(xl\/)?/, '') }; });
      if (!sheets.length) sheets = [{ nama: 'Sheet1', path: 'xl/worksheets/sheet1.xml' }];
      return zipIsi(z, sheets[0].path).then(function (sx) {
        var doc = xml(sx), baris = [];
        Array.prototype.forEach.call(doc.getElementsByTagName('row'), function (r) {
          var ri = parseInt(r.getAttribute('r'), 10) - 1, row = baris[ri] = [];
          Array.prototype.forEach.call(r.getElementsByTagName('c'), function (c) {
            var ref = c.getAttribute('r') || '', ci = huruf2idx(ref.replace(/\d+/g, '')), t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = '';
            if (t === 's' && v) val = ss[parseInt(v.textContent, 10)] || ''; else if (t === 'inlineStr') val = Array.prototype.map.call(c.getElementsByTagName('t'), function (x) { return x.textContent; }).join(''); else if (v) val = t === 'str' || t === 'b' || t === 'e' ? v.textContent : (isNaN(Number(v.textContent)) ? v.textContent : Number(v.textContent));
            row[ci] = val;
          });
        });
        for (var i = 0; i < baris.length; i++) { baris[i] = baris[i] || []; for (var j = 0; j < baris[i].length; j++) if (baris[i][j] === undefined) baris[i][j] = ''; }
        return { sheet: sheets[0].nama, baris: baris };
      });
    });
  }
  function bacaCsv(teks) {
    teks = teks.replace(/^\uFEFF/, ''); var baris1 = teks.split(/\r?\n/)[0] || '', delim = [';', ',', '\t'].map(function (d) { return [d, baris1.split(d).length]; }).sort(function (a, b) { return b[1] - a[1]; })[0][0];
    var out = [], r = [], f = '', q = false;
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (q) { if (c === '"') { if (teks[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
      else if (c === '"') q = true; else if (c === delim) { r.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; r.push(f); out.push(r); r = []; f = ''; } else f += c;
    }
    if (f !== '' || r.length) { r.push(f); out.push(r); }
    return out.filter(function (x) { return x.some(function (y) { return String(y).trim() !== ''; }); }).map(function (x) { return x.map(function (y) { var s = String(y).trim(); return s !== '' && /^-?\d+([.,]\d+)?$/.test(s) && !/^0\d/.test(s) ? Number(s.replace(',', '.')) : s; }); });
  }
  function bacaBerkas(file) {
    if (file.size > 5 * 1024 * 1024) return Promise.reject(new Error('Berkas terlalu besar (maks 5 MB).'));
    var nama = file.name.toLowerCase();
    if (/\.csv$|\.txt$/.test(nama)) return file.text().then(function (t) { return { sheet: 'CSV', baris: bacaCsv(t) }; });
    if (/\.xlsx$/.test(nama)) { if (typeof DecompressionStream === 'undefined') return Promise.reject(new Error('Peramban ini belum mendukung baca XLSX. Simpan sebagai CSV lalu coba lagi.')); return file.arrayBuffer().then(bacaXlsx); }
    return Promise.reject(new Error('Format tidak didukung. Gunakan .xlsx atau .csv.'));
  }
  W.Xlsx = { tulis: tulis, bacaBerkas: bacaBerkas, bacaXlsx: bacaXlsx, bacaCsv: bacaCsv };
})(window);
