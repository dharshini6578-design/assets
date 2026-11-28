/* Royal Glamour — application shell, routing and global events. */
(function (S) {
  'use strict';

  var ROUTES = [
    { key: 'dashboard', label: 'Dashboard', icon: 'grid', group: 'Overview' },
    { key: 'appointments', label: 'Appointments', icon: 'calendar', group: 'Scheduling', badge: 'pending' },
    { key: 'customers', label: 'Customers', icon: 'users', group: 'Scheduling' },
    { key: 'services', label: 'Services', icon: 'scissors', group: 'Scheduling' },
    { key: 'staff', label: 'Staff', icon: 'crown', group: 'Scheduling' },
    { key: 'inventory', label: 'Inventory', icon: 'box', group: 'Business' },
    { key: 'expenses', label: 'Expenses', icon: 'receipt', group: 'Business' },
    { key: 'reports', label: 'Reports', icon: 'chart', group: 'Business' },
    { key: 'settings', label: 'Settings', icon: 'settings', group: 'System' }
  ];

  var TIPS = [
    'Confirm tomorrow’s bookings before you close for the day.',
    'A thoughtful follow-up turns a first visit into a loyal client.',
    'Check low-stock items before your next busy weekend.',
    'Completed appointments automatically create a payment record.',
    'Keep your service menu fresh — update prices and durations regularly.'
  ];

  function routeKey() {
    var raw = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    return S.views[raw] ? raw : 'dashboard';
  }
  function routeConfig(key) {
    return ROUTES.find(function (r) { return r.key === key; }) || ROUTES[0];
  }
  function badgeCount(type) {
    if (type === 'pending') return (S.data.appointments || []).filter(function (a) { return a.status === 'Pending'; }).length;
    return 0;
  }

  S.navigate = function (key) {
    if (routeKey() === key) S.refresh();
    else location.hash = '#/' + key;
  };

  function renderNav(active) {
    var nav = document.getElementById('sidebarNav');
    var html = '', lastGroup = '';
    ROUTES.forEach(function (r) {
      if (r.group !== lastGroup) { html += '<div class="nav-label">' + r.group + '</div>'; lastGroup = r.group; }
      var count = r.badge ? badgeCount(r.badge) : 0;
      html += '<button class="nav-item' + (r.key === active ? ' active' : '') + '" data-action="goto" data-route="' + r.key + '">' +
        S.icon(r.icon) + '<span>' + r.label + '</span>' + (count ? '<span class="nav-count">' + count + '</span>' : '') + '</button>';
    });
    nav.innerHTML = html;
  }

  function renderChrome(key) {
    var cfg = routeConfig(key), view = S.views[key];
    document.getElementById('pageTitle').textContent = view.title;
    document.getElementById('breadcrumb').textContent = 'Salon / ' + (view.crumb || view.title);
    document.title = view.title + ' · ' + S.data.salon.name;
    document.getElementById('sidebarSalonName').textContent = S.data.salon.name;
    document.getElementById('brandMark').innerHTML = S.icon('crown');
    document.getElementById('footerYear').textContent = new Date().getFullYear();
    document.getElementById('todayChip').innerHTML = S.icon('calendar') + '<span>' + S.fmtDate(S.isoDate(), { weekday: 'short', month: 'short', day: 'numeric' }) + '</span>';
    document.getElementById('dailyTip').textContent = TIPS[new Date().getDate() % TIPS.length];
    renderNav(key);
    S.hydrateIcons(document);
  }

  function renderNotifications() {
    var T = S.isoDate(), tomorrow = S.addDays(1);
    var pending = (S.data.appointments || []).filter(function (a) { return a.date === T && a.status === 'Pending'; });
    var next = (S.data.appointments || []).filter(function (a) { return a.date === tomorrow && ['Cancelled', 'No Show'].indexOf(a.status) === -1; });
    var low = (S.data.products || []).filter(function (p) { return p.stock <= p.reorderLevel; });
    var items = [];
    if (pending.length) items.push({ icon: 'clock', text: pending.length + ' appointment' + (pending.length === 1 ? '' : 's') + ' awaiting confirmation today.', sub: 'Today · tap to review', route: 'appointments' });
    if (next.length) items.push({ icon: 'calendar', text: next.length + ' booking' + (next.length === 1 ? '' : 's') + ' scheduled for tomorrow.', sub: 'Tomorrow', route: 'appointments' });
    if (low.length) items.push({ icon: 'alert', text: low.length + ' product' + (low.length === 1 ? '' : 's') + ' running low on stock.', sub: low.slice(0, 2).map(function (p) { return p.name; }).join(', '), route: 'inventory' });
    if (!items.length) items.push({ icon: 'circle-check', text: 'All caught up — no alerts right now.', sub: 'Have a glamorous day!', route: '' });
    document.getElementById('notificationsPanel').innerHTML =
      '<div class="notif-head"><strong>Notifications</strong><span class="badge badge-category">' + items.length + '</span></div>' +
      items.map(function (i) {
        return '<button class="notif-item" style="width:100%;text-align:left;background:none;border-left:0;border-right:0;border-top:0" ' + (i.route ? 'data-action="goto" data-route="' + i.route + '"' : '') + '>' +
          '<span class="notif-ico">' + S.icon(i.icon) + '</span><span><p>' + S.esc(i.text) + '</p><small>' + S.esc(i.sub) + '</small></span></button>';
      }).join('');
    document.getElementById('notifDot').hidden = !(pending.length || low.length);
  }

  function renderView() {
    var key = routeKey();
    var root = document.getElementById('view-root');
    root.innerHTML = S.views[key].render();
    renderChrome(key);
    renderNotifications();
    S.hydrateIcons(root);
    root.scrollTop = 0;
  }
  S.refresh = function () { renderView(); };

  function globalSearch(q) {
    q = q.toLowerCase().trim();
    var box = document.getElementById('searchResults');
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    var results = [];
    (S.data.customers || []).filter(function (c) { return c.name.toLowerCase().indexOf(q) >= 0 || (c.phone || '').indexOf(q) >= 0; }).slice(0, 4)
      .forEach(function (c) { results.push({ type: 'customer', id: c.id, icon: 'user', title: c.name, sub: c.phone }); });
    (S.data.services || []).filter(function (s) { return s.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 3)
      .forEach(function (s) { results.push({ type: 'service', id: s.id, icon: 'scissors', title: s.name, sub: s.category }); });
    (S.data.staff || []).filter(function (s) { return s.name.toLowerCase().indexOf(q) >= 0; }).slice(0, 3)
      .forEach(function (s) { results.push({ type: 'staff', id: s.id, icon: 'crown', title: s.name, sub: s.designation }); });
    (S.data.appointments || []).filter(function (a) { return S.customerName(a).toLowerCase().indexOf(q) >= 0; }).slice(-3)
      .forEach(function (a) { results.push({ type: 'appointment', id: a.id, icon: 'calendar', title: S.customerName(a), sub: S.fmtDate(a.date) + ' · ' + S.fmtTime(a.time) }); });
    if (!results.length) { box.innerHTML = '<div class="search-group">No matches found</div>'; box.hidden = false; return; }
    var html = '';
    var last = '';
    results.forEach(function (r) {
      var label = r.type === 'customer' ? 'Clients' : r.type === 'service' ? 'Services' : r.type === 'staff' ? 'Staff' : 'Appointments';
      if (label !== last) { html += '<div class="search-group">' + label + '</div>'; last = label; }
      html += '<button class="search-result" data-action="search-open" data-type="' + r.type + '" data-id="' + r.id + '">' +
        S.icon(r.icon) + '<div><strong>' + S.esc(r.title) + '</strong><span>' + S.esc(r.sub) + '</span></div></button>';
    });
    box.innerHTML = html; box.hidden = false;
  }

  /* ---------- global delegated events ---------- */
  document.addEventListener('click', function (e) {
    var actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      var name = actionEl.getAttribute('data-action');
      if (name === 'modal-backdrop') {
        if (e.target === actionEl) S.closeTopModal();
        e.preventDefault(); return;
      }
      if (name === 'toast-dismiss') { var t = actionEl.closest('.toast'); if (t && t._dismiss) t._dismiss(); return; }
      if (name === 'goto') {
        e.preventDefault(); S.navigate(actionEl.getAttribute('data-route'));
        document.body.classList.remove('sidebar-open');
        document.getElementById('searchResults').hidden = true;
        return;
      }
      if (name === 'toggle-sidebar') {
        document.body.classList.toggle('sidebar-open'); return;
      }
      if (name === 'open-settings') { S.navigate('settings'); return; }
      if (S.actions[name]) { e.preventDefault(); S.actions[name](actionEl, e); return; }
    }
    var toggle = e.target.closest('[data-toggle]');
    if (toggle) {
      var panel = document.getElementById(toggle.getAttribute('data-toggle') + 'Panel');
      if (panel) {
        var wasHidden = panel.hidden;
        document.querySelectorAll('.dropdown-panel').forEach(function (p) { p.hidden = true; });
        panel.hidden = !wasHidden;
        if (toggle.getAttribute('data-toggle') === 'notifications' && !panel.hidden) renderNotifications();
      }
      return;
    }
    if (!e.target.closest('.dropdown-host') && !e.target.closest('.global-search')) {
      document.querySelectorAll('.dropdown-panel').forEach(function (p) { p.hidden = true; });
      var sr = document.getElementById('searchResults'); if (sr) sr.hidden = true;
    }
  });

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    var fn = S.forms[form.getAttribute('data-form')];
    if (fn) fn(form, e);
  });

  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-change]');
    if (!el) return;
    var fn = S.changes[el.getAttribute('data-change')];
    if (fn) fn(el, e);
  });

  document.addEventListener('input', function (e) {
    var el = e.target.closest('[data-input]');
    if (el && S.inputs[el.getAttribute('data-input')]) { S.inputs[el.getAttribute('data-input')](el, e); return; }
    if (e.target.id === 'globalSearch') globalSearch(e.target.value);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (S._modals.length) S.closeTopModal();
      else { document.querySelectorAll('.dropdown-panel').forEach(function (p) { p.hidden = true; }); document.body.classList.remove('sidebar-open'); }
    }
  });

  S.actions = S.actions || {};
  S.actions['search-open'] = function (el) {
    var type = el.getAttribute('data-type'), id = el.getAttribute('data-id');
    document.getElementById('searchResults').hidden = true;
    document.getElementById('globalSearch').value = '';
    if (type === 'customer' && S.actions['customer-profile']) S.actions['customer-profile'](el);
    else if (type === 'service' && S.actions['service-details']) S.actions['service-details'](el);
    else if (type === 'staff' && S.actions['staff-profile']) S.actions['staff-profile'](el);
    else if (type === 'appointment' && S.actions['appt-details']) S.actions['appt-details'](el);
  };

  /* ---------- boot ---------- */
  S.store.load();
  S.ui = S.ui || {};
  window.addEventListener('hashchange', renderView);
  renderView();
})(window.Salon = window.Salon || {});
