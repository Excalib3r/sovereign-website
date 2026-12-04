/* Sovereign · loads the website's properties (max 10).
   1. If SOV_CONFIG.propertiesCsv is set (the Google Sheet's "Publish to web" CSV link), read the Sheet.
   2. Otherwise, or if the Sheet can't be reached, use the built-in list in assets/properties.js.
   Usage: SovereignProperties.load().then(list => …)  — each item has the fields described in properties.js. */
(function () {
  'use strict';
  var MAX = 10;
  var PHOTOS = {
    'skyline': 'assets/skyline-dusk.webp', 'skyline dusk': 'assets/skyline-dusk.webp',
    'residential tower': 'assets/residential-tower.webp', 'residential': 'assets/residential-tower.webp',
    'office floor': 'assets/office-floor.webp', 'office': 'assets/office-floor.webp',
    'boardroom': 'assets/boardroom.webp', 'development plot': 'assets/development-plot.webp', 'plot': 'assets/development-plot.webp',
    'desk': 'assets/desk-folio-keys.webp', 'keys': 'assets/desk-folio-keys.webp',
    'redevelopment before': 'assets/redevelopment-before.webp', 'old building': 'assets/redevelopment-before.webp',
    'redevelopment after': 'assets/redevelopment-after.webp', 'new towers': 'assets/redevelopment-after.webp'
  };
  var TYPES = ['Commercial', 'Residential', 'Plot / land', 'Redevelopment'];

  function csv(text) {
    var rows = [], row = [], cell = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }
  /* accepts "19.1284, 72.8315", a full Google Maps link with @lat,lng / q=lat,lng / !3dlat!4dlng, or DMS like 19°07'42.5"N 72°49'53.5"E */
  function coords(s) {
    s = String(s || '');
    var m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || s.match(/[?&](?:q|query|ll)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i) || s.match(/^\s*(-?\d{1,2}\.\d+)\s*[, ]\s*(-?\d{2,3}\.\d+)\s*$/);
    if (m) return [parseFloat(m[1]), parseFloat(m[2])];
    var d = s.match(/(\d+)°\s*(\d+)'\s*([\d.]+)"?\s*([NS])\D+(\d+)°\s*(\d+)'\s*([\d.]+)"?\s*([EW])/i);
    if (d) {
      var la = +d[1] + d[2] / 60 + d[3] / 3600, lo = +d[5] + d[6] / 60 + d[7] / 3600;
      return [d[4].toUpperCase() === 'S' ? -la : la, d[8].toUpperCase() === 'W' ? -lo : lo];
    }
    return null;
  }
  function inMumbai(c) { return c && c[0] > 18.85 && c[0] < 19.35 && c[1] > 72.74 && c[1] < 73.12; }
  /* ---- photos & videos ----
     Photo  : the cover picture — a photo name above, an assets/… file, any https:// image link, or a Google Drive file link.
     Photos : more pictures — paste several links separated by commas, spaces or new lines (Google Drive file links work).
     Videos : YouTube links (unlisted is fine), Google Drive video links, or direct .mp4 links.
     Google Drive files must be shared as "Anyone with the link". */
  function driveId(u) {
    if (!/^https:\/\/(drive|docs)\.google\.com\//i.test(u)) return '';
    var m = u.match(/\/file\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
    return m ? m[1] : '';
  }
  function ytId(u) {
    var m = u.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
    return m ? m[1] : '';
  }
  function image(u) {
    var id = driveId(u);
    if (id) return { kind: 'img', src: 'https://lh3.googleusercontent.com/d/' + id + '=w2000', thumb: 'https://lh3.googleusercontent.com/d/' + id + '=w480' };
    return { kind: 'img', src: u, thumb: u };
  }
  function video(u) {
    var y = ytId(u);
    if (y) return { kind: 'video', embed: 'https://www.youtube-nocookie.com/embed/' + y + '?autoplay=1&rel=0&playsinline=1', poster: 'https://i.ytimg.com/vi/' + y + '/hqdefault.jpg' };
    var id = driveId(u);
    if (id) return { kind: 'video', embed: 'https://drive.google.com/file/d/' + id + '/preview', poster: 'https://lh3.googleusercontent.com/d/' + id + '=w1200' };
    if (/^https:\/\/[^\s?#]+\.(mp4|webm|mov|m4v)(\?[^\s]*)?$/i.test(u)) return { kind: 'file', src: u };
    return null;
  }
  function links(text) { return String(text || '').split(/[\s,]+/).filter(function (u) { return /^https:\/\/[^\s"'<>]+$/i.test(u); }); }
  function photo(v) {
    v = String(v || '').trim(); if (!v) return '';
    if (/^assets\/[\w.-]+\.(jpe?g|png|webp)$/i.test(v)) return v;
    if (/^https:\/\//i.test(v)) return image(v).src;   /* works on your own domain; blocked inside the claude.ai preview */
    return PHOTOS[v.toLowerCase()] || '';
  }
  /* cover first, then the extra photos, then videos (YouTube links in the Photos column count as videos too) */
  function gallery(cover, photosCell, videosCell) {
    var items = [], seen = {};
    var add = function (it) { var k = it && (it.src || it.embed); if (k && !seen[k]) { seen[k] = 1; items.push(it); } };
    if (cover) add({ kind: 'img', src: cover, thumb: cover.replace(/=w2000$/, '=w480') });
    links(photosCell).forEach(function (u) { add(ytId(u) ? video(u) : image(u)); });
    links(videosCell).forEach(function (u) { add(video(u)); });
    return items;
  }
  function fromSheet(text) {
    var rows = csv(text).filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
    if (rows.length < 2) return [];
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
    var col = function (r, names) { for (var i = 0; i < names.length; i++) { var k = head.indexOf(names[i]); if (k > -1) return String(r[k] || '').trim(); } return ''; };
    var out = [];
    rows.slice(1).forEach(function (r) {
      var show = col(r, ['show on website', 'show']).toLowerCase();
      if (show && show !== 'yes' && show !== 'y' && show !== 'true') return;
      var name = col(r, ['property name', 'name']); if (!name) return;
      var c = coords(col(r, ['coordinates (lat, lng)', 'coordinates', 'lat, lng'])) || coords(col(r, ['google maps link', 'google pin', 'pin']));
      if (!inMumbai(c)) return;                       /* skip rows without a usable Mumbai location */
      var type = col(r, ['type']); if (TYPES.indexOf(type) < 0) type = 'Commercial';
      var facts = ['fact 1', 'fact 2', 'fact 3', 'fact 4'].map(function (f) { return col(r, [f]); }).filter(Boolean);
      var pin = col(r, ['google maps link', 'google pin', 'pin']);
      if (!/^https:\/\//i.test(pin)) pin = 'https://www.google.com/maps/search/?api=1&query=' + c[0] + '%2C' + c[1];
      out.push({
        code: col(r, ['code']) || 'P' + (out.length + 1), name: name, area: col(r, ['area', 'locality']) || '',
        address: col(r, ['address line', 'address']), type: type, deal: col(r, ['deal']) || '', facts: facts,
        price: col(r, ['price']) || 'On request', lat: c[0], lng: c[1], pin: pin,
        desc: col(r, ['description', 'desc'])
      });
      var cover = photo(col(r, ['photo', 'cover photo', 'main photo']));
      var media = gallery(cover, col(r, ['photos', 'more photos', 'gallery']), col(r, ['videos', 'video']));
      var firstImg = media.filter(function (m) { return m.kind === 'img'; })[0];
      out[out.length - 1].photo = cover || (firstImg ? firstImg.src : (media[0] && media[0].poster) || 'assets/skyline-dusk.webp');
      out[out.length - 1].media = media;
    });
    return out.slice(0, MAX);
  }
  function builtIn() { return (window.SOV_PROPERTIES || []).slice(0, MAX); }
  function load() {
    var url = (window.SOV_CONFIG || {}).propertiesCsv;
    if (!url || !window.fetch) return Promise.resolve(builtIn());
    var timer, timeout = new Promise(function (res) { timer = setTimeout(function () { res(null); }, 6000); });
    var req = fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; });
    return Promise.race([req, timeout]).then(function (t) {
      clearTimeout(timer);
      /* Sheet reached: show exactly what it lists (even nothing). Sheet unreachable: built-in copy. */
      return t ? fromSheet(t) : builtIn();
    });
  }
  window.SovereignProperties = { load: load, max: MAX, parseCoords: coords, gallery: gallery, photo: photo };

  /* ---- testimonials (same Google Sheet, "Testimonials" tab) ----
     Shown only when "Show on website" is Yes AND "Client agreed to publish" is Yes, and there is testimonial text. Max 12. */
  function testimonialsFrom(text) {
    var rows = csv(text).filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
    if (rows.length < 2) return [];
    var head = rows[0].map(function (h) { return String(h).trim().toLowerCase(); });
    var col = function (r, names) { for (var i = 0; i < names.length; i++) { var k = head.indexOf(names[i]); if (k > -1) return String(r[k] || '').trim(); } return ''; };
    var yes = function (v) { v = String(v || '').toLowerCase(); return v === 'yes' || v === 'y' || v === 'true'; };
    var out = [];
    rows.slice(1).forEach(function (r) {
      if (!yes(col(r, ['show on website', 'show']))) return;
      if (!yes(col(r, ['client agreed to publish', 'consent', 'agreed to publish']))) return;
      var quote = col(r, ['testimonial', 'quote', 'review']), name = col(r, ['client name', 'name']);
      quote = quote.replace(/^[\s"“”'‘’]+|[\s"“”'‘’]+$/g, '');   /* the site adds its own quote mark */
      if (!quote || !name) return;
      var rating = parseInt(col(r, ['rating (1–5)', 'rating (1-5)', 'rating']), 10);
      out.push({ name: name, role: col(r, ['role / company', 'role', 'company']), service: col(r, ['what we helped with', 'service']),
        area: col(r, ['area', 'locality']), rating: rating >= 1 && rating <= 5 ? rating : 0, quote: quote.slice(0, 900), date: col(r, ['date']) });
    });
    return out.slice(0, 12);
  }
  function loadTestimonials() {
    var url = (window.SOV_CONFIG || {}).testimonialsCsv;
    if (!url || !window.fetch) return Promise.resolve([]);
    var timer, timeout = new Promise(function (res) { timer = setTimeout(function () { res(null); }, 6000); });
    var req = fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; });
    return Promise.race([req, timeout]).then(function (t) { clearTimeout(timer); return t ? testimonialsFrom(t) : []; });
  }
  window.SovereignTestimonials = { load: loadTestimonials, parse: testimonialsFrom };
})();
