/* Royal Glamour — shared UI primitives: icons, modals, toasts, charts. */
(function (S) {
  'use strict';

  /* ---------- inline SVG icon library (no external assets) ---------- */
  var P = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    'calendar-check': '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18M9 15l2 2 4-4"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    sparkles: '<path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z"/><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7L19 15zM5 14l.6 1.4L7 16l-1.4.6L5 18l-.6-1.4L3 16l1.4-.6L5 14z"/>',
    crown: '<path d="M3 7l4 4 5-7 5 7 4-4-2 12H5L3 7z"/><path d="M5 19h14"/>',
    box: '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
    receipt: '<path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3z"/><path d="M9 8h6M9 12h6"/>',
    wallet: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M16 14h2"/>',
    chart: '<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.01a1.7 1.7 0 0 0 1.55 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4L16.5 3.5z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    'chevron-left': '<path d="M15 18l-6-6 6-6"/>',
    'chevron-right': '<path d="M9 18l6-6-6-6"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    filter: '<path d="M4 5h16l-6 7v6l-4 2v-8L4 5z"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 21h16"/>',
    print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 6l10 7 10-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2z"/>',
    'trending-up': '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    alert: '<path d="M12 3L2 21h20L12 3z"/><path d="M12 9v5M12 18h.01"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9z"/><path d="M10 21h4"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    'arrow-up-right': '<path d="M7 17L17 7M8 7h9v9"/>',
    tag: '<path d="M20.6 13.4L12 22l-9-9V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    percent: '<path d="M19 5L5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>',
    droplet: '<path d="M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13z"/>',
    palette: '<path d="M12 3a9 9 0 0 0 0 18h2a2 2 0 0 0 0-4 2 2 0 0 1 2-2h2a3 3 0 0 0 3-3A9 9 0 0 0 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="6.5" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    leaf: '<path d="M20 4C10 4 4 9 4 16a4 4 0 0 0 4 4c7 0 12-6 12-16z"/><path d="M4 20c3-5 7-8 12-10"/>',
    brush: '<path d="M14 4l6 6-8 8-6-6 8-8z"/><path d="M6 12c-2 1-3 3-3 6 3 0 5-1 6-3"/>',
    heart: '<path d="M20.8 5.6a5.5 5.5 0 0 0-7.8 0L12 6.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 22l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
    flower: '<circle cx="12" cy="12" r="3"/><path d="M12 9c-2-4 1-7 3-5s1 5-3 5zM15 12c4-2 7 1 5 3s-5 1-5-3zM12 15c2 4-1 7-3 5s-1-5 3-5zM9 12c-4 2-7-1-5-3s5-1 5 3z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M2 12h20"/>',
    'file-text': '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S9 3 7 4s0 4 5 4zM12 8s3-5 5-4 0 4-5 4z"/>',
    'circle-check': '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    play: '<path d="M6 4l14 8-14 8V4z"/>',
    banknote: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>'
  };

  S.icon = function (name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.info) + '</svg>';
  };
  S.hydrateIcons = function (root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = S.icon(el.getAttribute('data-icon'));
      el.removeAttribute('data-icon');
    });
  };

  /* ---------- badges, avatars, empty states ---------- */
  S.statusSlug = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, '-'); };
  S.badge = function (status) {
    return '<span class="badge badge-' + S.statusSlug(status) + '"><span class="badge-dot"></span>' + S.esc(status) + '</span>';
  };
  S.avatar = function (name, color, size) {
    return '<span class="avatar ' + (size === 'lg' ? 'avatar-lg' : size === 'sm' ? 'avatar-sm' : '') + '" style="--avatar-color:' + S.esc(color || '#641C32') + '">' + S.esc(S.initials(name)) + '</span>';
  };
  S.empty = function (icon, title, text, action) {
    return '<div class="empty-state"><div class="empty-icon">' + S.icon(icon) + '</div><h3>' + S.esc(title) + '</h3><p>' + S.esc(text) + '</p>' + (action || '') + '</div>';
  };

  /* ---------- toasts ---------- */
  S.toast = function (message, type) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var t = document.createElement('div');
    t.className = 'toast toast-' + (type || 'success');
    t.innerHTML = '<span class="toast-icon">' + S.icon(type === 'danger' ? 'alert' : type === 'warning' ? 'info' : 'circle-check') + '</span><span>' + S.esc(message) + '</span><button class="toast-x" data-action="toast-dismiss" aria-label="Dismiss">' + S.icon('x') + '</button>';
    root.appendChild(t);
    var timer = setTimeout(function () { dismiss(); }, 3800);
    function dismiss() { clearTimeout(timer); t.classList.add('toast-out'); setTimeout(function () { t.remove(); }, 250); }
    t._dismiss = dismiss;
  };

  /* ---------- modals ---------- */
  S._modals = [];
  S.modal = function (cfg) {
    cfg = cfg || {};
    var root = document.getElementById('modal-root');
    var backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML =
      '<div class="modal-dialog modal-' + (cfg.size || 'md') + '" role="dialog" aria-modal="true" aria-label="' + S.esc(cfg.title || 'Dialog') + '">' +
        '<div class="modal-head"><div class="modal-heading"><h3>' + S.esc(cfg.title || '') + '</h3>' + (cfg.subtitle ? '<p>' + S.esc(cfg.subtitle) + '</p>' : '') + '</div>' +
        '<button class="icon-btn" data-action="modal-close" aria-label="Close">' + S.icon('x') + '</button></div>' +
        '<div class="modal-body">' + (cfg.body || '') + '</div>' +
        (cfg.footer ? '<div class="modal-foot">' + cfg.footer + '</div>' : '') +
      '</div>';
    root.appendChild(backdrop);
    document.body.classList.add('modal-open');
    var api = {
      el: backdrop,
      close: function () {
        backdrop.classList.add('modal-closing');
        setTimeout(function () { backdrop.remove(); S._modals = S._modals.filter(function (m) { return m !== api; }); if (!S._modals.length) document.body.classList.remove('modal-open'); }, 180);
      }
    };
    api._backdrop = backdrop;
    S._modals.push(api);
    S.hydrateIcons(backdrop);
    if (cfg.onMount) cfg.onMount(backdrop, api);
    var focus = backdrop.querySelector('input:not([type=hidden]), select, textarea, button');
    if (focus && cfg.autofocus !== false) setTimeout(function () { focus.focus(); }, 60);
    return api;
  };
  S.currentModal = function () { return S._modals[S._modals.length - 1]; };
  S.closeTopModal = function () { if (S._modals.length) S._modals[S._modals.length - 1].close(); };
  S.confirm = function (cfg) {
    cfg = cfg || {};
    return new Promise(function (resolve) {
      var m = S.modal({
        title: cfg.title || 'Are you sure?',
        subtitle: cfg.subtitle || '',
        size: 'sm',
        body: '<div class="confirm-body"><div class="confirm-icon ' + (cfg.danger === false ? '' : 'danger') + '">' + S.icon(cfg.danger === false ? 'info' : 'alert') + '</div><p>' + (cfg.message || '') + '</p></div>',
        footer: '<button class="btn btn-ghost" data-action="confirm-no">' + S.esc(cfg.cancelText || 'Cancel') + '</button><button class="btn ' + (cfg.danger === false ? 'btn-primary' : 'btn-danger') + '" data-action="confirm-yes">' + S.esc(cfg.confirmText || 'Confirm') + '</button>',
        onMount: function (el) {
          el.querySelector('[data-action="confirm-yes"]').addEventListener('click', function () { m.close(); resolve(true); });
          el.querySelector('[data-action="confirm-no"]').addEventListener('click', function () { m.close(); resolve(false); });
        }
      });
      m.el.addEventListener('click', function (e) { if (e.target === m.el) resolve(false); });
    });
  };

  /* ---------- charts ---------- */
  S.chartColors = ['#C5A46D', '#641C32', '#368568', '#8C6A9C', '#D69A43', '#4E7185', '#B06A5C', '#A87C3F'];
  S.statusColors = {
    'Pending': '#D69A43', 'Confirmed': '#C5A46D', 'In Progress': '#4E7185',
    'Completed': '#368568', 'Cancelled': '#C65353', 'No Show': '#8C6A9C'
  };

  S.charts = {
    area: function (values, labels, opts) {
      opts = opts || {};
      var w = 720, h = 260, pad = { l: 46, r: 16, t: 18, b: 30 };
      var max = Math.max.apply(null, values.concat([1]));
      var nice = Math.ceil(max / 100) * 100 || 100;
      var iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
      var pts = values.map(function (v, i) {
        return [pad.l + (values.length === 1 ? iw / 2 : i * iw / (values.length - 1)), pad.t + ih - (v / nice) * ih];
      });
      var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
      var area = line + ' L' + pts[pts.length - 1][0].toFixed(1) + ' ' + (pad.t + ih) + ' L' + pts[0][0].toFixed(1) + ' ' + (pad.t + ih) + ' Z';
      var gid = 'grad' + Math.random().toString(36).slice(2, 8);
      var grid = '';
      for (var g = 0; g <= 4; g++) {
        var y = pad.t + ih - g * ih / 4;
        grid += '<line x1="' + pad.l + '" y1="' + y + '" x2="' + (w - pad.r) + '" y2="' + y + '" class="chart-grid"/><text x="' + (pad.l - 10) + '" y="' + (y + 4) + '" class="chart-label" text-anchor="end">' + (opts.money ? S.fmtMoney(g * nice / 4, { compact: true }) : Math.round(g * nice / 4)) + '</text>';
      }
      var labelStep = Math.ceil(labels.length / 8);
      var xlabels = labels.map(function (l, i) {
        if (i % labelStep !== 0 && i !== labels.length - 1) return '';
        return '<text x="' + pts[i][0] + '" y="' + (h - 6) + '" class="chart-label" text-anchor="middle">' + S.esc(l) + '</text>';
      }).join('');
      var dots = pts.map(function (p, i) {
        return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" class="chart-dot"><title>' + S.esc(labels[i]) + ': ' + (opts.money ? S.fmtMoney(values[i]) : S.num(values[i])) + '</title></circle>';
      }).join('');
      return '<svg class="area-chart" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" aria-label="Revenue chart">' +
        '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#C5A46D" stop-opacity="0.38"/><stop offset="100%" stop-color="#C5A46D" stop-opacity="0"/></linearGradient></defs>' +
        grid + '<path d="' + area + '" fill="url(#' + gid + ')"/><path d="' + line + '" class="chart-line"/>' + dots + xlabels + '</svg>';
    },
    donut: function (segments, centerTop, centerBottom) {
      var total = S.sum(segments, function (s) { return s.value; });
      var acc = 0;
      var stops = segments.map(function (s) {
        var from = acc / (total || 1) * 360; acc += s.value;
        var to = acc / (total || 1) * 360;
        return s.color + ' ' + from.toFixed(2) + 'deg ' + to.toFixed(2) + 'deg';
      }).join(', ');
      if (!stops) stops = '#E8DDCA 0deg 360deg';
      var legend = segments.map(function (s) {
        return '<div class="donut-legend-row"><span class="legend-dot" style="background:' + s.color + '"></span><span class="legend-name">' + S.esc(s.label) + '</span><strong>' + S.num(s.value) + '</strong></div>';
      }).join('');
      return '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + stops + ')"><div class="donut-hole"><strong>' + S.esc(centerTop) + '</strong><span>' + S.esc(centerBottom) + '</span></div></div><div class="donut-legend">' + legend + '</div></div>';
    },
    bars: function (items, max) {
      max = max || Math.max.apply(null, items.map(function (i) { return i.value; }).concat([1]));
      return items.map(function (i) {
        var pct = Math.max(3, Math.round(i.value / max * 100));
        return '<div class="bar-row"><div class="bar-head"><span>' + S.esc(i.label) + '</span><strong>' + S.esc(i.display || S.num(i.value)) + '</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + pct + '%' + (i.color ? ';background:' + i.color : '') + '"></div></div></div>';
      }).join('');
    }
  };

  /* ---------- files ---------- */
  S.readImage = function (file, cb) {
    if (!file) return cb('');
    if (!/^image\//.test(file.type)) { S.toast('Please choose an image file.', 'danger'); return; }
    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        var max = 640, scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = function () { cb(e.target.result); };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };
  S.download = function (filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  };
  S.toCSV = function (rows) {
    return rows.map(function (r) {
      return r.map(function (v) { return '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
  };

})(window.Salon = window.Salon || {});
