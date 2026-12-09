/* Ikon SVG inline (tanpa CDN). Pakai: Ikon('home') → string <svg>. */
(function () {
  var P = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
    folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z',
    edit: 'M4 7h9M4 12h6M4 17h4M14 20h7M17.5 4.5a2 2 0 013 3L11 17l-4 1 1-4z',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    doc: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6',
    calendar: 'M5 5h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2zM3 10h18M8 3v4M16 3v4M9 15l2 2 4-4',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z',
    search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
    fire: 'M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',
    gem: 'M6 3h12l4 6-10 12L2 9zM2 9h20M12 3l-3 6 3 12 3-12z',
    check: 'M5 12l5 5L20 7',
    checkc: 'M12 22a10 10 0 100-20 10 10 0 000 20zM8 12l3 3 5-6',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    play: 'M7 4l13 8-13 8z',
    upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
    download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    pencil: 'M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19z',
    plus: 'M12 5v14M5 12h14',
    userplus: 'M15 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M8.5 10a4 4 0 100-8 4 4 0 000 8zM19 8v6M22 11h-6',
    users: 'M17 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9.5 10a4 4 0 100-8 4 4 0 000 8zM22 20v-2a4 4 0 00-3-3.9M16 2.1a4 4 0 010 7.8',
    close: 'M6 6l12 12M18 6L6 18',
    chevl: 'M15 6l-6 6 6 6', chevr: 'M9 6l6 6-6 6', chevd: 'M6 9l6 6 6-6',
    lock: 'M6 11h12a1 1 0 011 1v8a1 1 0 01-1 1H6a1 1 0 01-1-1v-8a1 1 0 011-1zM8 11V7a4 4 0 018 0v4',
    cloud: 'M7 18a5 5 0 01-.9-9.9A6 6 0 0117.8 9 4.5 4.5 0 0117 18M12 12v7M9 14l3-3 3 3',
    bell: 'M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 01-3.4 0',
    history: 'M3 12a9 9 0 109-9 9 9 0 00-6.7 3L3 8M3 3v5h5M12 7v5l4 2',
    chat: 'M21 12a8 8 0 01-11.6 7.1L3 21l1.9-5.4A8 8 0 1121 12z',
    send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
    sparkles: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
    warn: 'M12 3l10 18H2zM12 10v5M12 18h.01',
    alert: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 8v5M12 16h.01',
    link: 'M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
    printer: 'M6 9V3h12v6M6 18H4a1 1 0 01-1-1v-6a2 2 0 012-2h14a2 2 0 012 2v6a1 1 0 01-1 1h-2M6 14h12v7H6z',
    trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 01-10 0zM17 5h3v2a3 3 0 01-3 3M7 5H4v2a3 3 0 003 3',
    gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8c-2 0-4-1-4-3a2 2 0 014 0c0-2 4-2 4 0 0 2-2 3-4 3z',
    star: 'M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.8 6.1 21l1.2-6.5L2.5 9.9 9.1 9z',
    book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19a2 2 0 012-2h13M8 7h7',
    calc: 'M6 3h12a1 1 0 011 1v16a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
    leaf: 'M5 19C5 10 11 4 20 4c0 9-6 15-15 15zM5 19l8-8',
    palette: 'M12 3a9 9 0 100 18c1.1 0 1.8-.8 1.5-1.8-.3-1 .4-2.2 1.5-2.2H17a4 4 0 004-4c0-5-4-10-9-10zM7.5 12h.01M9 8h.01M14 7.5h.01',
    ball: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 2c4 4 4 16 0 20M2 12h20',
    map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
    school: 'M12 3L2 8l10 5 10-5zM6 10.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-5.5M22 8v6',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z',
    keyboard: 'M3 6h18a1 1 0 011 1v10a1 1 0 01-1 1H3a1 1 0 01-1-1V7a1 1 0 011-1zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10',
    user: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 12a3 3 0 100-6 3 3 0 000 6zM6 19c1-3 3-4 6-4s5 1 6 4',
    backspace: 'M21 5H9l-7 7 7 7h12a1 1 0 001-1V6a1 1 0 00-1-1zM18 9l-6 6M12 9l6 6',
    menu: 'M4 6h16M4 12h16M4 18h16',
    refresh: 'M21 12a9 9 0 01-15.5 6.2L3 16M3 21v-5h5M3 12A9 9 0 0118.5 5.8L21 8M21 3v5h-5',
    key: 'M15 7a4 4 0 11-3.9 4.9L3 20v-3l2-1v-2l2-1 4.1-4.1A4 4 0 0115 7zM16 9h.01',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    wa: 'M21 12a9 9 0 01-13.4 7.8L3 21l1.3-4.4A9 9 0 1121 12zM9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z',
    mail: 'M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zM3 7l9 6 9-6',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'
  };
  window.Ikon = function (n, kelas) {
    var d = P[n] || P.star;
    return '<svg class="ik ' + (kelas || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  };
  window.IkonGoogle = '<svg class="ik" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  /* Ikon mata pelajaran dari nama / kata kunci ikon */
  window.IkonMapel = function (nama, ikon) {
    var s = (String(ikon || '') + ' ' + String(nama || '')).toLowerCase();
    var m = [['agama', 'star'], ['pancasila', 'flag'], ['bendera', 'flag'], ['indonesia', 'book'], ['buku', 'book'], ['inggris', 'book'], ['matematika', 'calc'], ['hitung', 'calc'], ['ipa', 'leaf'], ['daun', 'leaf'],
      ['seni', 'palette'], ['palet', 'palette'], ['pjok', 'ball'], ['bola', 'ball'], ['muatan', 'map'], ['peta', 'map'], ['daerah', 'map']];
    for (var i = 0; i < m.length; i++) if (s.indexOf(m[i][0]) >= 0) return m[i][1];
    return 'book';
  };
  /* Warna pastel berputar untuk kartu/ikon */
  window.PASTEL = ['p-ungu', 'p-pink', 'p-hijau', 'p-oranye', 'p-biru'];
})();
