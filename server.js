/* Server statis ringan untuk OTABUMI 3D (port 3000)
   Revisi 26: GZIP untuk aset teks (html/css/js/svg/txt/json) — three.min.js
   603 KB kini ~150 KB saat disajikan lewat server — serta Cache-Control 1
   hari untuk media (png/svg/woff2/mp3) agar muat ulang di kelas cepat.
   index.html tetap no-store agar selalu versi termutakhir. */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = __dirname;
const PORT = 3000;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.txt': 'text/plain; charset=utf-8'
};
/* Aset teks di-GZIP; biner (png/woff2/mp3/zip) sudah terkompresi. */
const GZIP_EXT = new Set(['.html', '.css', '.js', '.svg', '.txt', '.json']);
/* Media besar yang jarang berubah boleh di-cache browser 1 hari. */
const CACHE_EXT = new Set(['.png', '.svg', '.woff2', '.mp3']);

http.createServer((req, res) => {
  let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const file = path.normalize(path.join(ROOT, urlPath));
  if (!file.startsWith(ROOT)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found: ' + urlPath);
      return;
    }
    const ext = path.extname(file).toLowerCase();
    const headers = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*'
    };
    /* Cache: html (pintu masuk) selalu segar; media boleh di-cache 1 hari. */
    headers['Cache-Control'] = ext === '.html'
      ? 'no-store'
      : (CACHE_EXT.has(ext) ? 'public, max-age=86400' : 'no-store');

    /* GZIP bila klien mendukung dan asetnya teks. */
    const accept = req.headers['accept-encoding'] || '';
    if (GZIP_EXT.has(ext) && accept.indexOf('gzip') !== -1) {
      try {
        const gz = zlib.gzipSync(data, { level: 6 });
        if (gz.length < data.length) {
          headers['Content-Encoding'] = 'gzip';
          headers['Content-Length'] = gz.length;
          headers['Vary'] = 'Accept-Encoding';
          res.writeHead(200, headers);
          res.end(gz);
          return;
        }
      } catch (e) { /* jatuh ke tanpa gzip */ }
    }
    headers['Content-Length'] = data.length;
    res.writeHead(200, headers);
    res.end(data);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log('OTABUMI 3D berjalan di http://0.0.0.0:' + PORT);
});
