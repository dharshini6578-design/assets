/* Royal Glamour — appointment management. */
(function (S) {
  'use strict';

  S.ui.apptView = S.ui.apptView || 'list';
  S.ui.apptDate = S.ui.apptDate || S.isoDate();
  S.ui.calMonth = S.ui.calMonth || S.isoDate().slice(0, 7);
  S.ui.apptFilters = S.ui.apptFilters || { q: '', status: '', staff: '', date: '' };

  function fmtDur(mins) {
    if (!mins) return '—';
    var h = Math.floor(mins / 60), m = mins % 60;
    return (h ? h + 'h ' : '') + (m ? m + 'min' : '').trim() || '0min';
  }
  function sortAppts(list) {
    return list.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  }
  function filtered(ignoreDate) {
    var f = S.ui.apptFilters, q = (f.q || '').toLowerCase().trim();
    return sortAppts((S.data.appointments || []).filter(function (a) {
      if (f.status && a.status !== f.status) return false;
      if (f.staff && a.staffId !== f.staff) return false;
      if (!ignoreDate && f.date && a.date !== f.date) return false;
      if (!q) return true;
      return [S.customerName(a), S.staffName(a)].concat(S.serviceNames(a)).join(' ').toLowerCase().indexOf(q) >= 0;
    }));
  }
  function options(list, selected, placeholder) {
    return '<option value="">' + S.esc(placeholder) + '</option>' + list.map(function (o) {
      return '<option value="' + S.esc(o.id) + '"' + (o.id === selected ? ' selected' : '') + '>' + S.esc(o.name) + '</option>';
    }).join('');
  }

  /* A booking is "active" only while it is still awaiting or receiving service. */
  var ACTIVE_STATUSES = ['Pending', 'Confirmed', 'In Progress'];
  function isActive(a) { return ACTIVE_STATUSES.indexOf(a.status) >= 0; }
  function canCancel(a) { return !!a && a.status !== 'Completed' && a.status !== 'Cancelled'; }

  function listTable() {
    var rows = filtered();
    if (!rows.length) return S.empty('calendar', 'No appointments found', 'Try adjusting your filters or create a new appointment.', '<button class="btn btn-primary" data-action="appt-new">' + S.icon('plus') + ' New appointment</button>');
    return '<div class="table-wrap"><table class="data-table"><thead><tr><th>Date &amp; Time</th><th>Client</th><th>Services</th><th>Staff</th><th>Value</th><th>Status</th><th class="text-right">Actions</th></tr></thead><tbody>' +
      rows.map(function (a) {
        return '<tr><td><span class="cell-primary">' + S.fmtDate(a.date, { month: 'short', day: 'numeric', year: 'numeric' }) + '</span><br><span class="cell-sub">' + S.fmtTime(a.time) + '</span></td>' +
          '<td><div class="person-cell">' + S.avatar(S.customerName(a), '#8C6A9C', 'sm') + '<span><span class="cell-primary">' + S.esc(S.customerName(a)) + '</span></span></div></td>' +
          '<td><div class="service-tags">' + S.serviceNames(a).map(function (n) { return '<span class="service-chip">' + S.esc(n) + '</span>'; }).join('') + '</div></td>' +
          '<td>' + S.esc(S.staffName(a)) + '</td>' +
          '<td class="cell-primary">' + S.fmtMoney(S.appointmentTotal(a)) + '</td>' +
          '<td>' + S.badge(a.status) + '</td>' +
          '<td><div class="actions">' +
            '<button class="icon-btn sm" data-action="appt-details" data-id="' + a.id + '" title="View details">' + S.icon('eye') + '</button>' +
            '<button class="icon-btn sm" data-action="appt-edit" data-id="' + a.id + '" title="Edit">' + S.icon('edit') + '</button>' +
            (canCancel(a) ? '<button class="icon-btn sm danger" data-action="appt-cancel" data-id="' + a.id + '" title="Cancel appointment">' + S.icon('x') + '</button>' : '') +
            '<button class="icon-btn sm danger" data-action="appt-delete" data-id="' + a.id + '" title="Delete">' + S.icon('trash') + '</button>' +
          '</div></td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  function calendarGrid() {
    var month = S.ui.calMonth;
    var p = S.parseDate(month + '-01');
    var y = p.getFullYear(), m = p.getMonth();
    var first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay());
    var T = S.isoDate();
    var titles = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var head = '<div class="card-head"><div><h3>' + first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) + '</h3><p>Click a day to view its schedule</p></div>' +
      '<div class="calendar-nav"><button class="icon-btn sm" data-action="appt-cal-prev" title="Previous month">' + S.icon('chevron-left') + '</button>' +
      '<button class="btn btn-outline btn-sm" data-action="appt-cal-today">Today</button>' +
      '<button class="icon-btn sm" data-action="appt-cal-next" title="Next month">' + S.icon('chevron-right') + '</button></div></div>';
    var cells = '';
    for (var i = 0; i < 42; i++) {
      var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      var iso = S.isoDate(d);
      var outside = d.getMonth() !== m;
      var dayAppts = filtered(true).filter(function (a) { return a.date === iso; });
      var evs = dayAppts.slice(0, 2).map(function (a) {
        return '<button class="cal-event ' + S.statusSlug(a.status) + '" data-action="appt-details" data-id="' + a.id + '" ' +
          'title="' + S.esc(S.customerName(a) + ' · ' + S.fmtTime(a.time) + ' · ' + a.status) + '">' +
          S.fmtTime(a.time) + ' · ' + S.esc(S.customerName(a)) + '</button>';
      }).join('');
      if (dayAppts.length > 2) evs += '<div class="cal-more">+' + (dayAppts.length - 2) + ' more</div>';
      cells += '<div class="calendar-cell' + (outside ? ' outside' : '') + (iso === T ? ' today' : '') + '" role="button" tabindex="0" data-action="appt-day" data-date="' + iso + '">' +
        '<span class="day-num">' + d.getDate() + '</span><div class="calendar-events">' + evs + '</div></div>';
    }
    return '<section class="card calendar-card">' + head + '<div class="calendar-grid">' + titles.map(function (t) { return '<div class="calendar-dow">' + t + '</div>'; }).join('') + cells + '</div></section>';
  }

  function dayView() {
    var date = S.ui.apptDate;
    var list = filtered(true).filter(function (a) { return a.date === date; });
    var d = S.parseDate(date);
    return '<section class="card">' +
      '<div class="card-head"><div><h3>' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) + '</h3><p>' + list.filter(isActive).length + ' active appointment' + (list.filter(isActive).length === 1 ? '' : 's') +
        (list.length !== list.filter(isActive).length ? ' · ' + (list.length - list.filter(isActive).length) + ' in history' : '') + '</p></div>' +
      '<div class="calendar-nav"><button class="icon-btn sm" data-action="appt-day-prev">' + S.icon('chevron-left') + '</button>' +
      '<button class="btn btn-outline btn-sm" data-action="appt-day-today">Today</button>' +
      '<button class="icon-btn sm" data-action="appt-day-next">' + S.icon('chevron-right') + '</button>' +
      '<button class="btn btn-primary btn-sm" data-action="appt-new" data-date="' + date + '">' + S.icon('plus') + ' Add</button></div></div>' +
      '<div class="card-body">' + (list.length ? '<div class="day-timeline">' + list.map(function (a) {
        var next = null;
        if (a.status === 'Pending') next = ['Confirm', 'Confirmed'];
        else if (a.status === 'Confirmed') next = ['Start', 'In Progress'];
        else if (a.status === 'In Progress') next = ['Complete', 'Completed'];
        return '<article class="timeline-item"><div class="timeline-time"><strong>' + S.fmtTime(a.time) + '</strong><small>' + fmtDur(S.appointmentDuration(a)) + '</small></div>' +
          '<div class="timeline-body"><div class="row-between wrap"><h4>' + S.esc(S.customerName(a)) + '</h4>' + S.badge(a.status) + '</div>' +
          '<div class="timeline-meta"><span>' + S.icon('scissors') + S.esc(S.serviceNames(a).join(', ') || 'No service') + '</span>' +
          '<span>' + S.icon('user') + S.esc(S.staffName(a)) + '</span><span>' + S.icon('wallet') + S.fmtMoney(S.appointmentTotal(a)) + '</span></div>' +
          '<div class="timeline-actions">' +
            (next ? '<button class="btn btn-sm btn-burgundy" data-action="appt-status" data-id="' + a.id + '" data-status="' + next[1] + '">' + S.icon('check') + ' Mark ' + next[0] + '</button>' : '') +
            (canCancel(a) ? '<button class="btn btn-sm btn-outline" data-action="appt-cancel" data-id="' + a.id + '">' + S.icon('x') + ' Cancel appointment</button>' : '') +
            '<button class="btn btn-sm btn-ghost" data-action="appt-details" data-id="' + a.id + '">' + S.icon('eye') + ' Details</button>' +
          '</div></div></article>';
      }).join('') + '</div>' : S.empty('calendar-check', 'Nothing scheduled', 'This day is free — enjoy the calm, or add a new booking.')) + '</div></section>';
  }

  function resultsHtml() {
    if (S.ui.apptView === 'calendar') return calendarGrid();
    if (S.ui.apptView === 'day') return dayView();
    return '<section class="card"><div class="card-body">' + listTable() + '</div></section>';
  }

  S.modals = S.modals || {};
  S.modals.appointmentForm = function (id, opts) {
    opts = opts || {};
    var a = id ? S.get('appointments', id) : null;
    var editing = !!a;
    var selectedServices = a ? (a.serviceIds || []) : [];
    var activeServices = (S.data.services || []).filter(function (s) { return s.active || selectedServices.indexOf(s.id) >= 0; });
    var customers = (S.data.customers || []).slice().sort(function (x, y) { return x.name.localeCompare(y.name); });
    var staff = (S.data.staff || []).filter(function (s) { return s.active || (a && a.staffId === s.id); });
    var body =
      '<form data-form="appointment-form" id="appointmentForm">' +
      '<input type="hidden" name="id" value="' + (a ? S.esc(a.id) : '') + '">' +
      '<input type="hidden" name="customerName" id="customerNameHidden" value="' + S.esc(a ? S.customerName(a) : '') + '">' +
      '<input type="hidden" name="staffName" id="staffNameHidden" value="' + S.esc(a ? S.staffName(a) : '') + '">' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('users') + ' Client &amp; Team</div>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="apptCustomer">Client *</label><select name="customerId" id="apptCustomer" required>' +
            '<option value="">Select a client</option>' + customers.map(function (c) {
              return '<option value="' + c.id + '"' + (a && a.customerId === c.id ? ' selected' : '') + '>' + S.esc(c.name) + ' · ' + S.esc(c.phone) + '</option>';
            }).join('') + '</select><div class="hint">New client? <button type="button" class="btn btn-ghost btn-sm" data-action="appt-add-customer" style="padding:0;min-height:0">' + S.icon('plus') + ' Add a client</button></div></div>' +
          '<div class="field"><label for="apptStaff">Staff member *</label><select name="staffId" id="apptStaff" required>' +
            '<option value="">Select staff</option>' + staff.map(function (st) {
              return '<option value="' + st.id + '"' + (a && a.staffId === st.id ? ' selected' : '') + '>' + S.esc(st.name) + ' · ' + S.esc(st.designation) + '</option>';
            }).join('') + '</select></div>' +
        '</div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('scissors') + ' Services * <span class="muted" style="font-weight:400;letter-spacing:0;text-transform:none">(select one or more)</span></div>' +
        '<div class="service-picker" id="servicePicker">' + (activeServices.length ? activeServices.map(function (svc) {
          var checked = selectedServices.indexOf(svc.id) >= 0;
          var net = Math.max(0, Number(svc.price) * (1 - (Number(svc.discount) || 0) / 100));
          return '<label class="service-option"><input type="checkbox" name="serviceIds" value="' + svc.id + '" data-input="appt-service"' + (checked ? ' checked' : '') + '>' +
            '<span class="so-copy"><strong>' + S.esc(svc.name) + '</strong><small>' + S.esc(svc.category) + ' · ' + svc.duration + 'min</small></span>' +
            '<span class="so-price">' + S.fmtMoney(net) + '</span></label>';
        }).join('') : S.empty('scissors', 'No active services', 'Add services before creating an appointment.')) + '</div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('calendar') + ' Schedule</div>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="apptDate">Date *</label><input type="date" name="date" id="apptDate" required value="' + S.esc(a ? a.date : (opts.date || S.isoDate())) + '"></div>' +
          '<div class="field"><label for="apptTime">Time *</label><select name="time" id="apptTime" required>' + S.TIMES.map(function (t) {
            return '<option value="' + t + '"' + (a && a.time === t ? ' selected' : (!a && t === '10:00' ? ' selected' : '')) + '>' + S.fmtTime(t) + '</option>';
          }).join('') + '</select></div>' +
          '<div class="field"><label for="apptStatus">Status</label><select name="status" id="apptStatus">' + S.STATUS.map(function (st) {
            return '<option value="' + st + '"' + (a && a.status === st ? ' selected' : (!a && st === 'Confirmed' ? ' selected' : '')) + '>' + st + '</option>';
          }).join('') + '</select></div>' +
          '<div class="field"><label for="apptNotes">Notes</label><input name="notes" id="apptNotes" maxlength="200" placeholder="e.g. Arrive 10 minutes early" value="' + S.esc(a ? a.notes : '') + '"></div>' +
        '</div></div>' +
      '<div class="summary-box" id="apptSummary"></div>' +
      '<div class="modal-foot" style="margin:20px -22px -20px">' +
        '<button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>' +
        '<button type="submit" class="btn btn-primary">' + S.icon(editing ? 'check' : 'plus') + (editing ? 'Save changes' : 'Create appointment') + '</button>' +
      '</div></form>';

    var m = S.modal({
      title: editing ? 'Edit Appointment' : 'New Appointment',
      subtitle: editing ? 'Update the booking details below.' : 'Book a client in with your team.',
      size: 'lg', body: body,
      onMount: function (el) {
        var form = el.querySelector('#appointmentForm');
        form._modal = S.currentModal();
        updateSummary(el);
        var cust = el.querySelector('#apptCustomer'), stf = el.querySelector('#apptStaff');
        function syncNames() {
          el.querySelector('#customerNameHidden').value = String((cust.selectedOptions[0] || {}).textContent || '').split(' · ')[0];
          el.querySelector('#staffNameHidden').value = String((stf.selectedOptions[0] || {}).textContent || '').split(' · ')[0];
        }
        cust.addEventListener('change', syncNames); stf.addEventListener('change', syncNames);
        syncNames();
      }
    });
    return m;
  };

  function updateSummary(root) {
    var box = root.querySelector('#apptSummary');
    if (!box) return;
    var checks = [].slice.call(root.querySelectorAll('input[name="serviceIds"]:checked'));
    var names = checks.map(function (c) {
      var svc = S.get('services', c.value);
      return svc ? svc.name : '';
    }).filter(Boolean);
    var fake = { serviceNames: names };
    var total = S.appointmentTotal(fake), dur = S.appointmentDuration(fake);
    var tax = Math.round(total * (Number(S.data.settings.taxRate) || 0)) / 100;
    box.innerHTML = '<div class="summary-line"><span>Selected services</span><strong>' + names.length + '</strong></div>' +
      '<div class="summary-line"><span>Estimated duration</span><strong>' + fmtDur(dur) + '</strong></div>' +
      '<div class="summary-line"><span>Service subtotal</span><strong>' + S.fmtMoney(total) + '</strong></div>' +
      '<div class="summary-line"><span>Tax (' + (Number(S.data.settings.taxRate) || 0) + '%)</span><strong>' + S.fmtMoney(tax) + '</strong></div>' +
      '<div class="summary-total"><span>Estimated total</span><strong>' + S.fmtMoney(total + tax) + '</strong></div>';
  }

  function addTransaction(a) {
    if (S.isPaid(a.id)) return;
    var sub = S.appointmentTotal(a);
    var tax = Math.round(sub * (Number(S.data.settings.taxRate) || 0)) / 100;
    S.data.transactions.push({
      id: S.uid('txn'), appointmentId: a.id, customerId: a.customerId, customerName: S.customerName(a),
      subtotal: sub, discount: 0, tax: tax, total: sub + tax, method: 'Card',
      date: a.date, createdAt: new Date().toISOString()
    });
  }

  function setStatus(id, status) {
    var a = S.get('appointments', id);
    if (!a) return;
    /* Cancellation always goes through the dedicated confirmed flow. */
    if (status === 'Cancelled') { askCancel(id, null); return; }
    a.status = status;
    if (status === 'Completed') { a.completedAt = S.isoDate(); addTransaction(a); }
    else a.completedAt = null;
    S.store.save(); S.refresh();
    S.toast('Appointment marked ' + status.toLowerCase() + '.', status === 'No Show' ? 'warning' : 'success');
  }

  /* ---------- cancellation workflow ---------- */
  function cancelAppointment(id, detailsModal) {
    var a = S.get('appointments', id);
    if (!a) { S.toast('Appointment not found.', 'danger'); return false; }
    if (!canCancel(a)) {
      S.toast('This appointment cannot be cancelled.', 'warning');
      if (detailsModal) renderDetailsInto(detailsModal, id);
      return false;
    }

    /* Update the existing record in place — never add or delete appointments. */
    a.status = 'Cancelled';
    a.cancelledAt = S.isoDate();
    a.completedAt = null;
    S.store.save();

    /* Refresh every related view: list/calendar/day, sidebar counts, notifications, dashboard. */
    S.refresh();
    if (detailsModal) renderDetailsInto(detailsModal, id);
    S.toast('Appointment cancelled successfully.', 'success');
    return true;
  }

  function askCancel(id, detailsModal) {
    var a = S.get('appointments', id);
    if (!a) { S.toast('Appointment not found.', 'danger'); return; }
    if (!canCancel(a)) {
      S.toast('This appointment cannot be cancelled.', 'warning');
      if (detailsModal) renderDetailsInto(detailsModal, id);
      return;
    }
    S.confirm({
      title: 'Cancel Appointment',
      message: 'Are you sure you want to cancel this appointment?',
      confirmText: 'Confirm Cancellation',
      cancelText: 'Go Back',
      danger: true
    }).then(function (ok) {
      if (ok) cancelAppointment(id, detailsModal);
      else if (detailsModal) renderDetailsInto(detailsModal, id);
    });
  }

  S.views = S.views || {};
  S.views.appointments = {
    title: 'Appointments',
    crumb: 'Scheduling',
    render: function () {
      var f = S.ui.apptFilters;
      var toolbar =
        '<div class="toolbar">' +
          '<div class="segmented">' +
            [['list', 'grid', 'List'], ['calendar', 'calendar', 'Calendar'], ['day', 'calendar-check', 'Daily']].map(function (v) {
              return '<button class="' + (S.ui.apptView === v[0] ? 'active' : '') + '" data-action="appt-view" data-view="' + v[0] + '">' + S.icon(v[1]) + v[2] + '</button>';
            }).join('') +
          '</div>' +
          (S.ui.apptView === 'list' ?
            '<div class="search-box">' + S.icon('search') + '<input type="search" id="apptSearch" data-input="appt-search" placeholder="Search client, service, staff…" value="' + S.esc(f.q) + '"></div>' : '') +
          '<select aria-label="Filter by status" data-change="appt-filter" data-key="status"><option value="">All</option>' + S.STATUS.map(function (s) { return '<option value="' + s + '"' + (f.status === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
          (S.ui.apptView === 'list' ?
            '<select data-change="appt-filter" data-key="staff">' + options(S.data.staff || [], f.staff, 'All staff') + '</select>' +
            '<input type="date" class="inline-input" style="width:150px" data-change="appt-filter" data-key="date" value="' + S.esc(f.date) + '">' :
            '') +
          '<span class="filter-count">' + filtered(S.ui.apptView !== 'list').length + ' appointment(s)</span>' +
        '</div>';
      return '<div class="page-intro"><div><h2>Appointment book</h2><p>Manage bookings, schedules and client visits in one place.</p></div>' +
        '<div class="page-actions"><button class="btn btn-outline" data-action="appt-export">' + S.icon('download') + ' Export CSV</button>' +
        '<button class="btn btn-primary" data-action="appt-new">' + S.icon('plus') + ' New appointment</button></div></div>' +
        toolbar + '<div id="appt-results">' + resultsHtml() + '</div>';
    }
  };

  S.actions = S.actions || {};
  S.changes = S.changes || {};
  S.inputs = S.inputs || {};

  S.actions['appt-new'] = function (el) {
    S.modals.appointmentForm(null, { date: el && el.getAttribute('data-date') });
  };
  S.actions['appt-edit'] = function (el) { S.modals.appointmentForm(el.getAttribute('data-id')); };
  S.actions['appt-view'] = function (el) { S.ui.apptView = el.getAttribute('data-view'); S.refresh(); };
  S.actions['appt-cal-prev'] = function () { S.ui.calMonth = S.addMonths(-1, S.ui.calMonth + '-01').slice(0, 7); S.refresh(); };
  S.actions['appt-cal-next'] = function () { S.ui.calMonth = S.addMonths(1, S.ui.calMonth + '-01').slice(0, 7); S.refresh(); };
  S.actions['appt-cal-today'] = function () { S.ui.calMonth = S.isoDate().slice(0, 7); S.refresh(); };
  S.actions['appt-day'] = function (el) { S.ui.apptDate = el.getAttribute('data-date'); S.ui.apptView = 'day'; S.refresh(); };
  S.actions['appt-day-prev'] = function () { S.ui.apptDate = S.addDays(-1, S.ui.apptDate); S.refresh(); };
  S.actions['appt-day-next'] = function () { S.ui.apptDate = S.addDays(1, S.ui.apptDate); S.refresh(); };
  S.actions['appt-day-today'] = function () { S.ui.apptDate = S.isoDate(); S.refresh(); };
  S.actions['appt-status'] = function (el) { setStatus(el.getAttribute('data-id'), el.getAttribute('data-status')); };
  /* List and daily-timeline cancellation buttons. */
  S.actions['appt-cancel'] = function (el) { askCancel(el.getAttribute('data-id'), null); };
  S.actions['appt-add-customer'] = function () {
    if (!S.modals.customerForm) return;
    S.modals.customerForm(null, function (c) {
      var sel = document.querySelector('#apptCustomer');
      if (sel) {
        var opt = document.createElement('option');
        opt.value = c.id; opt.textContent = c.name + ' · ' + c.phone; sel.appendChild(opt);
        sel.value = c.id; sel.dispatchEvent(new Event('change'));
      }
      S.toast('Client added and selected for this booking.');
    });
  };
  S.actions['appt-export'] = function () {
    var rows = [['ID', 'Date', 'Time', 'Client', 'Services', 'Staff', 'Value', 'Status']].concat(filtered().map(function (a) {
      return [a.id, a.date, S.fmtTime(a.time), S.customerName(a), S.serviceNames(a).join(' | '), S.staffName(a), S.appointmentTotal(a).toFixed(2), a.status];
    }));
    S.download('royal-glamour-appointments-' + S.isoDate() + '.csv', S.toCSV(rows), 'text/csv');
    S.toast('Appointments exported.');
  };
  function detailsMarkup(a) {
    var paid = S.isPaid(a.id);
    var cancellable = canCancel(a);
    var body =
      '<div class="profile-hero">' + S.avatar(S.customerName(a), '#8C6A9C', 'lg') +
        '<div><h3>' + S.esc(S.customerName(a)) + '</h3><p>' + S.esc((S.get('customers', a.customerId) || {}).phone || 'No phone on file') + '</p></div>' +
        '<div style="margin-left:auto" id="apptDetailBadge">' + S.badge(a.status) + '</div></div>' +
      '<div class="profile-stats"><div class="profile-stat"><strong>' + S.fmtDate(a.date, { month: 'short', day: 'numeric' }) + '</strong><span>' + S.fmtTime(a.time) + '</span></div>' +
        '<div class="profile-stat"><strong>' + fmtDur(S.appointmentDuration(a)) + '</strong><span>Est. duration</span></div>' +
        '<div class="profile-stat"><strong>' + S.fmtMoney(S.appointmentTotal(a)) + '</strong><span>Service value</span></div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('scissors') + ' Services</div><div class="stack">' +
        S.serviceNames(a).map(function (n) {
          var svc = (S.data.services || []).find(function (x) { return x.name === n; });
          return '<div class="row-between"><span>' + S.esc(n) + '</span><strong>' + (svc ? S.fmtMoney(Math.max(0, svc.price * (1 - (svc.discount || 0) / 100))) : '—') + '</strong></div>';
        }).join('') + '</div></div>' +
      '<div class="info-list">' +
        '<div class="info-item"><span>Staff member</span><strong>' + S.esc(S.staffName(a)) + '</strong></div>' +
        '<div class="info-item"><span>Payment</span><strong>' + (paid ? '<span class="pos">Paid</span>' : '<span class="muted">Not charged</span>') + '</strong></div>' +
        '<div class="info-item"><span>Created</span><strong>' + S.fmtDate(a.createdAt, { month: 'short', day: 'numeric', year: 'numeric' }) + '</strong></div>' +
        '<div class="info-item"><span>Booking ID</span><strong>' + S.esc(a.id) + '</strong></div>' +
        (a.cancelledAt ? '<div class="info-item"><span>Cancelled on</span><strong>' + S.fmtDate(a.cancelledAt) + '</strong></div>' : '') +
      '</div>' +
      (a.notes ? '<div class="form-section mt-18"><div class="form-section-title">' + S.icon('info') + ' Notes</div><div class="notes-box">' + S.esc(a.notes) + '</div></div>' : '') +
      (cancellable
        ? '<div class="form-section mt-18"><div class="form-section-title">' + S.icon('refresh') + ' Update status</div><div class="row wrap">' +
          S.STATUS.filter(function (st) { return st !== 'Cancelled'; }).map(function (st) {
            return '<button class="btn btn-sm ' + (st === a.status ? 'btn-burgundy' : 'btn-outline') + '" data-action="appt-status-modal" data-id="' + a.id + '" data-status="' + st + '">' + st + '</button>';
          }).join('') + '</div></div>'
        : '<div class="notes-box mt-18">This appointment is ' + S.esc(a.status.toLowerCase()) + ' and can no longer be cancelled.</div>');
    var footer = '<button class="btn btn-ghost" data-action="modal-close">Close</button>' +
      (cancellable
        ? '<button class="btn btn-danger" data-action="appt-cancel-modal" data-id="' + a.id + '">' + S.icon('x') + ' Cancel Appointment</button>'
        : '<button class="btn btn-outline" disabled>' + (a.status === 'Cancelled' ? 'Appointment Cancelled' : 'Completed — cannot cancel') + '</button>') +
      '<button class="btn btn-primary" data-action="appt-edit-from-details" data-id="' + a.id + '">' + S.icon('edit') + ' Edit booking</button>';
    return { body: body, footer: footer };
  }

  function renderDetailsInto(m, id) {
    var a = S.get('appointments', id);
    if (!a || !m || !m.el.isConnected) return;
    var c = detailsMarkup(a);
    m.el.setAttribute('data-appointment-id', id);
    m.el.querySelector('.modal-heading h3').textContent = 'Appointment Details';
    m.el.querySelector('.modal-heading p').textContent = 'Booking ' + a.id + ' · ' + a.status;
    m.el.querySelector('.modal-body').innerHTML = c.body;
    m.el.querySelector('.modal-foot').innerHTML = c.footer;
    S.hydrateIcons(m.el);
  }

  function bindDetailsModal(m, id) {
    m.el.addEventListener('click', function (e) {
      var cancelBtn = e.target.closest('[data-action="appt-cancel-modal"]');
      if (cancelBtn) {
        /* Keep this modal open underneath the confirmation dialog. */
        e.preventDefault(); e.stopPropagation();
        askCancel(id, m);
        return;
      }
      var statusBtn = e.target.closest('[data-action="appt-status-modal"]');
      if (statusBtn) {
        var statusId = statusBtn.getAttribute('data-id');
        var status = statusBtn.getAttribute('data-status');
        m.close();
        setStatus(statusId, status);
        return;
      }
      var editBtn = e.target.closest('[data-action="appt-edit-from-details"]');
      if (editBtn) { m.close(); S.actions['appt-edit'](editBtn); }
    });
  }

  S.actions['appt-details'] = function (el) {
    var id = el.getAttribute('data-id');
    var a = S.get('appointments', id);
    if (!a) return;
    var c = detailsMarkup(a);
    var m = S.modal({
      title: 'Appointment Details', subtitle: 'Booking ' + a.id, size: 'md', body: c.body, footer: c.footer
    });
    m.el.setAttribute('data-appointment-id', id);
    bindDetailsModal(m, id);
  };
  S.actions['appt-delete'] = function (el) {
    var a = S.get('appointments', el.getAttribute('data-id'));
    if (!a) return;
    S.confirm({
      title: 'Delete appointment?',
      message: 'The booking for <strong>' + S.esc(S.customerName(a)) + '</strong> will be removed' + (S.isPaid(a.id) ? ' along with its payment record' : '') + '. This cannot be undone.',
      confirmText: 'Delete appointment'
    }).then(function (ok) {
      if (!ok) return;
      S.data.appointments = S.data.appointments.filter(function (x) { return x.id !== a.id; });
      S.data.transactions = S.data.transactions.filter(function (t) { return t.appointmentId !== a.id; });
      S.store.save(); S.refresh(); S.toast('Appointment deleted.', 'warning');
    });
  };

  S.forms = S.forms || {};
  S.forms['appointment-form'] = function (form) {
    var fd = new FormData(form);
    var ids = fd.getAll('serviceIds');
    if (!fd.get('customerId')) return S.toast('Please select a client.', 'danger');
    if (!fd.get('staffId')) return S.toast('Please select a staff member.', 'danger');
    if (!ids.length) return S.toast('Please select at least one service.', 'danger');
    if (!fd.get('date') || !fd.get('time')) return S.toast('Please choose a date and time.', 'danger');
    var id = fd.get('id');
    var a = id ? S.get('appointments', id) : null;
    if (!a) { a = { id: S.uid('apt'), createdAt: new Date().toISOString() }; S.data.appointments.push(a); }
    a.customerId = fd.get('customerId');
    a.customerName = String(fd.get('customerName') || S.customerName({ customerId: a.customerId }));
    a.staffId = fd.get('staffId');
    a.staffName = String(fd.get('staffName') || S.staffName({ staffId: a.staffId }));
    a.serviceIds = ids;
    a.serviceNames = ids.map(function (sid) { return (S.get('services', sid) || {}).name; }).filter(Boolean);
    a.date = fd.get('date'); a.time = fd.get('time');
    a.notes = String(fd.get('notes') || '');
    var newStatus = fd.get('status') || 'Pending';
    if (a.status === 'Completed' && newStatus !== 'Completed') a.completedAt = null;
    a.status = newStatus;
    if (newStatus === 'Completed') { a.completedAt = S.isoDate(); addTransaction(a); }
    var clash = (S.data.appointments || []).some(function (x) {
      return x.id !== a.id && x.staffId === a.staffId && x.date === a.date && x.time === a.time &&
        ['Cancelled', 'No Show'].indexOf(x.status) === -1;
    });
    S.store.save();
    if (form._modal) form._modal.close();
    S.refresh();
    S.toast(clash ? 'Saved — note: this staff member already has a booking at that time.' : (id ? 'Appointment updated.' : 'Appointment created.'), clash ? 'warning' : 'success');
  };
  S.inputs['appt-service'] = function () { updateSummary(document); };
  S.inputs['appt-search'] = function (el) {
    S.ui.apptFilters.q = el.value;
    var box = document.getElementById('appt-results');
    if (box) box.innerHTML = resultsHtml();
    var count = document.querySelector('.filter-count');
    if (count) count.textContent = filtered().length + ' appointment(s)';
  };
  S.changes['appt-filter'] = function (el) {
    S.ui.apptFilters[el.getAttribute('data-key')] = el.value;
    S.refresh();
  };

  /* Keep calendar day cells keyboard accessible after switching them to divs
     (so appointment chips inside them can be real, clickable buttons). */
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('calendar-cell')) {
      e.preventDefault();
      S.actions['appt-day'](e.target);
    }
  });
})(window.Salon = window.Salon || {});
