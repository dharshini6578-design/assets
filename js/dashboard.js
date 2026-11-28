/* Royal Glamour — dashboard. */
(function (S) {
  'use strict';

  function kpi(label, value, meta, iconName, tone, action) {
    return '<article class="card kpi-card">' +
      '<div class="kpi-icon ' + (tone || '') + '">' + S.icon(iconName) + '</div>' +
      '<div><div class="kpi-label">' + S.esc(label) + '</div><div class="kpi-value">' + S.esc(value) + '</div><div class="kpi-meta">' + meta + '</div></div>' +
      (action || '') + '</article>';
  }

  function chartData(range) {
    var txns = S.data.transactions || [], out = { labels: [], values: [] }, i, d, end;
    if (range === '12m') {
      for (i = 11; i >= 0; i--) {
        d = S.addMonths(-i);
        var p = S.parseDate(d), y = p.getFullYear(), m = p.getMonth();
        var start = S.isoDate(new Date(y, m, 1)), stop = S.isoDate(new Date(y, m + 1, 0));
        out.labels.push(p.toLocaleDateString('en-US', { month: 'short' }));
        out.values.push(Math.round(S.revenue(txns.filter(function (t) { return t.date >= start && t.date <= stop; }))));
      }
    } else {
      var days = range === '30d' ? 30 : 7;
      for (i = days - 1; i >= 0; i--) {
        d = S.addDays(-i);
        out.labels.push(S.parseDate(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        out.values.push(Math.round(S.revenue(txns.filter(function (t) { return t.date === d; }))));
      }
    }
    return out;
  }

  S.views = S.views || {};
  S.views.dashboard = {
    title: 'Dashboard',
    crumb: 'Overview',
    render: function () {
      var T = S.isoDate();
      var txns = (S.data.transactions || []).slice().sort(function (a, b) { return (b.date + (b.createdAt || '')).localeCompare(a.date + (a.createdAt || '')); });
      var appts = S.data.appointments || [];
      var active = appts.filter(function (a) { return ['Pending', 'Confirmed', 'In Progress'].indexOf(a.status) >= 0; });
      var todayTx = txns.filter(function (t) { return t.date === T; });
      var todayAppts = active.filter(function (a) { return a.date === T; });
      var yesterday = S.addDays(-1);
      var yestRev = S.revenue(txns.filter(function (t) { return t.date === yesterday; }));
      var todayRev = S.revenue(todayTx);
      var delta = yestRev > 0 ? Math.round((todayRev - yestRev) / yestRev * 100) : null;
      var deltaHtml = delta === null
        ? S.icon('trending-up') + '<span>vs. yesterday</span>'
        : '<span class="' + (delta >= 0 ? 'pos' : 'neg') + '">' + (delta >= 0 ? '+' : '') + delta + '%</span><span>vs. yesterday</span>';

      var kpis =
        '<div class="grid grid-4 mb-18">' +
          kpi('Total Revenue', S.fmtMoney(S.revenue(txns)), S.icon('trending-up') + '<span>All time</span>', 'wallet', '') +
          kpi("Today's Revenue", S.fmtMoney(todayRev), deltaHtml, 'banknote', 'green') +
          kpi('Total Appointments', S.num(appts.length), S.icon('calendar') + '<span>All time</span>', 'calendar', 'burgundy') +
          kpi("Today's Appointments", S.num(todayAppts.length), S.icon('clock') + '<span>Active today</span>', 'calendar-check', 'blue') +
          kpi('Total Customers', S.num((S.data.customers || []).length), S.icon('users') + '<span>Registered clients</span>', 'users', 'orange') +
          kpi('Active Staff', S.num((S.data.staff || []).filter(function (s) { return s.active; }).length), S.icon('briefcase') + '<span>On the team</span>', 'briefcase', '') +
          kpi('Pending', S.num(appts.filter(function (a) { return a.status === 'Pending'; }).length), S.icon('clock') + '<span>Needs confirmation</span>', 'alert', 'orange') +
          kpi('Completed', S.num(appts.filter(function (a) { return a.status === 'Completed'; }).length), S.icon('circle-check') + '<span>Successfully served</span>', 'circle-check', 'green') +
        '</div>';

      var range = S.ui.chartRange || '7d';
      var cd = chartData(range);
      var chart =
        '<section class="card chart-card span-2">' +
          '<div class="card-head"><div><h3>Revenue Overview</h3><p>Income from completed appointments</p></div>' +
          '<div class="chart-toolbar">' +
            ['7d', '30d', '12m'].map(function (r) {
              return '<button class="' + (r === range ? 'active' : '') + '" data-action="chart-range" data-range="' + r + '">' + (r === '12m' ? '12 months' : r === '30d' ? '30 days' : '7 days') + '</button>';
            }).join('') +
          '</div></div>' +
          '<div class="card-body">' + S.charts.area(cd.values, cd.labels, { money: true }) + '</div>' +
        '</section>';

      var statusCounts = S.STATUS.map(function (st) {
        return { label: st, value: appts.filter(function (a) { return a.status === st; }).length, color: S.statusColors[st] };
      });
      var statusCard =
        '<section class="card">' +
          '<div class="card-head"><div><h3>Appointment Status</h3><p>Across all bookings</p></div></div>' +
          '<div class="card-body">' + S.charts.donut(statusCounts, S.num(appts.length), 'Total bookings') + '</div>' +
        '</section>';

      var upcoming = appts.filter(function (a) {
        return a.date >= T && ['Completed', 'Cancelled', 'No Show'].indexOf(a.status) === -1;
      }).sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); }).slice(0, 5);
      var upcomingCard =
        '<section class="card span-2">' +
          '<div class="card-head"><div><h3>Upcoming Appointments</h3><p>Your next clients at a glance</p></div>' +
          '<button class="btn btn-ghost btn-sm" data-action="goto" data-route="appointments">View all ' + S.icon('chevron-right') + '</button></div>' +
          '<div class="card-body">' + (upcoming.length ?
            '<div class="table-wrap"><table class="data-table"><thead><tr><th>Client</th><th>Date &amp; Time</th><th>Service</th><th>Staff</th><th>Status</th><th></th></tr></thead><tbody>' +
            upcoming.map(function (a) {
              return '<tr><td><div class="person-cell">' + S.avatar(S.customerName(a), '#8C6A9C', 'sm') + '<span><span class="cell-primary">' + S.esc(S.customerName(a)) + '</span></span></div></td>' +
                '<td><span class="cell-primary">' + S.fmtDate(a.date, { month: 'short', day: 'numeric' }) + '</span><br><span class="cell-sub">' + S.fmtTime(a.time) + '</span></td>' +
                '<td><div class="service-tags">' + S.serviceNames(a).slice(0, 2).map(function (n) { return '<span class="service-chip">' + S.esc(n) + '</span>'; }).join('') + '</div></td>' +
                '<td>' + S.esc(S.staffName(a)) + '</td><td>' + S.badge(a.status) + '</td>' +
                '<td class="text-right"><button class="icon-btn sm" data-action="appt-details" data-id="' + a.id + '" title="View details">' + S.icon('eye') + '</button></td></tr>';
            }).join('') + '</tbody></table></div>' :
            S.empty('calendar-check', 'No upcoming appointments', 'New bookings will appear here as they are confirmed.')) + '</div>' +
        '</section>';

      var recentCard =
        '<section class="card">' +
          '<div class="card-head"><div><h3>Recent Transactions</h3><p>Latest payments received</p></div>' +
          '<button class="btn btn-ghost btn-sm" data-action="goto" data-route="reports">Reports ' + S.icon('arrow-up-right') + '</button></div>' +
          '<div class="card-body">' + (txns.length ? txns.slice(0, 5).map(function (t) {
            return '<div class="mini-stat">' + S.avatar(t.customerName || 'Client', '#C5A46D', 'sm') +
              '<span class="grow"><strong>' + S.esc(t.customerName || 'Client') + '</strong><small>' + S.fmtDate(t.date, { month: 'short', day: 'numeric' }) + ' · ' + S.esc(t.method) + '</small></span>' +
              '<strong class="pos">' + S.fmtMoney(t.total) + '</strong></div>';
          }).join('') : S.empty('receipt', 'No transactions yet', 'Completed appointments will generate payments here.')) + '</div>' +
        '</section>';

      var serviceCounts = {};
      appts.filter(function (a) { return a.status === 'Completed'; }).forEach(function (a) {
        S.serviceNames(a).forEach(function (n) { serviceCounts[n] = (serviceCounts[n] || 0) + 1; });
      });
      var popular = Object.keys(serviceCounts).map(function (n) { return { label: n, value: serviceCounts[n] }; })
        .sort(function (a, b) { return b.value - a.value; }).slice(0, 5);
      var popularCard =
        '<section class="card">' +
          '<div class="card-head"><div><h3>Popular Services</h3><p>Most booked this period</p></div><span class="badge badge-category">Top 5</span></div>' +
          '<div class="card-body">' + (popular.length ? S.charts.bars(popular.map(function (p) { return Object.assign({}, p, { display: p.value + ' bookings' }); })) :
            S.empty('sparkles', 'No data yet', 'Completed bookings will show your most popular services.')) + '</div>' +
        '</section>';

      var staffStats = (S.data.staff || []).map(function (st) {
        var ids = appts.filter(function (a) { return a.staffId === st.id && a.status === 'Completed'; }).map(function (a) { return a.id; });
        return { label: st.name, value: S.revenue(txns.filter(function (t) { return ids.indexOf(t.appointmentId) >= 0; })), sub: ids.length + ' completed' };
      }).sort(function (a, b) { return b.value - a.value; }).slice(0, 5);
      var staffCard =
        '<section class="card">' +
          '<div class="card-head"><div><h3>Staff Performance</h3><p>Revenue generated by team</p></div>' +
          '<button class="btn btn-ghost btn-sm" data-action="goto" data-route="staff">Manage ' + S.icon('chevron-right') + '</button></div>' +
          '<div class="card-body">' + (staffStats.length ? staffStats.map(function (st, i) {
            return '<div class="mini-stat">' + S.avatar(st.label, S.chartColors[i % S.chartColors.length], 'sm') +
              '<span class="grow"><strong>' + S.esc(st.label) + '</strong><small>' + st.sub + '</small></span>' +
              '<strong>' + S.fmtMoney(st.value, { compact: true }) + '</strong></div>';
          }).join('') : S.empty('users', 'No team members', 'Add staff to track performance.')) + '</div>' +
        '</section>';

      return '<div class="page-intro"><div><h2>' + S.esc(S.data.salon.name) + ' at a glance</h2><p>' +
        S.fmtDate(T, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + ' · Welcome back, here is what is happening today.</p></div>' +
        '<div class="page-actions"><button class="btn btn-outline" data-action="goto" data-route="reports">' + S.icon('chart') + ' View reports</button>' +
        '<button class="btn btn-primary" data-action="appt-new">' + S.icon('plus') + ' New appointment</button></div></div>' +
        kpis + '<div class="grid grid-2 mb-18">' + chart + statusCard + '</div>' +
        '<div class="grid grid-2 mb-18">' + upcomingCard + recentCard + '</div>' +
        '<div class="grid grid-2">' + popularCard + staffCard + '</div>';
    }
  };

  S.actions = S.actions || {};
  S.actions['chart-range'] = function (el) {
    S.ui.chartRange = el.getAttribute('data-range');
    S.refresh();
  };
})(window.Salon = window.Salon || {});
