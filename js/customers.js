/* Royal Glamour — customer management. */
(function (S) {
  'use strict';

  S.ui.customerView = S.ui.customerView || 'table';
  S.ui.customerQ = S.ui.customerQ || '';

  function filtered() {
    var q = (S.ui.customerQ || '').toLowerCase().trim();
    return (S.data.customers || []).filter(function (c) {
      if (!q) return true;
      return [c.name, c.phone, c.email, c.address, c.notes].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  function customerStats(c) {
    var appts = (S.data.appointments || []).filter(function (a) { return a.customerId === c.id; });
    var paidIds = appts.filter(function (a) { return S.isPaid(a.id); }).map(function (a) { return a.id; });
    var spend = S.revenue((S.data.transactions || []).filter(function (t) { return t.customerId === c.id || paidIds.indexOf(t.appointmentId) >= 0; }));
    var services = {};
    appts.forEach(function (a) { S.serviceNames(a).forEach(function (n) { services[n] = (services[n] || 0) + 1; }); });
    var preferred = Object.keys(services).sort(function (a, b) { return services[b] - services[a]; }).slice(0, 3).map(function (n) { return n; });
    return { appts: appts, visits: appts.filter(function (a) { return a.status === 'Completed'; }).length, spend: spend, preferred: preferred };
  }

  S.modals = S.modals || {};
  S.modals.customerForm = function (id, cb) {
    var c = id ? S.get('customers', id) : null;
    var body = '<form data-form="customer-form" id="customerForm">' +
      '<input type="hidden" name="id" value="' + (c ? S.esc(c.id) : '') + '">' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('user') + ' Personal details</div>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="cusName">Full name *</label><input name="name" id="cusName" required maxlength="80" placeholder="e.g. Olivia Bennett" value="' + S.esc(c ? c.name : '') + '"></div>' +
          '<div class="field"><label for="cusPhone">Phone number *</label><input name="phone" id="cusPhone" required maxlength="30" placeholder="+1 (555) 000-0000" value="' + S.esc(c ? c.phone : '') + '"></div>' +
          '<div class="field"><label for="cusEmail">Email address</label><input type="email" name="email" id="cusEmail" maxlength="100" placeholder="client@example.com" value="' + S.esc(c ? c.email : '') + '"></div>' +
          '<div class="field"><label for="cusGender">Gender</label><select name="gender" id="cusGender">' +
            ['Female', 'Male', 'Non-binary', 'Prefer not to say'].map(function (g) { return '<option' + (c && c.gender === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></div>' +
          '<div class="field"><label for="cusDob">Date of birth</label><input type="date" name="dob" id="cusDob" value="' + S.esc(c ? c.dob : '') + '"></div>' +
          '<div class="field"><label for="cusAddress">Address</label><input name="address" id="cusAddress" maxlength="160" placeholder="Street, city" value="' + S.esc(c ? c.address : '') + '"></div>' +
          '<div class="field full"><label for="cusNotes">Customer notes</label><textarea name="notes" id="cusNotes" maxlength="500" placeholder="Preferences, allergies, membership details…">' + S.esc(c ? c.notes : '') + '</textarea></div>' +
        '</div></div>' +
      '<div class="modal-foot" style="margin:6px -22px -20px">' +
        '<button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>' +
        '<button type="submit" class="btn btn-primary">' + S.icon(c ? 'check' : 'plus') + (c ? 'Save changes' : 'Add customer') + '</button></div></form>';
    var m = S.modal({
      title: c ? 'Edit Customer' : 'Add New Customer',
      subtitle: c ? 'Update client details and preferences.' : 'Build your client book with the essentials.',
      body: body,
      onMount: function (el) { el.querySelector('#customerForm')._modal = S.currentModal(); el.querySelector('#customerForm')._cb = cb; }
    });
    return m;
  };

  S.views = S.views || {};
  S.views.customers = {
    title: 'Customers',
    crumb: 'Client book',
    render: function () {
      var rows = filtered();
      var toolbar = '<div class="toolbar"><div class="search-box">' + S.icon('search') +
        '<input type="search" id="customerSearch" data-input="customer-search" placeholder="Search name, phone, email…" value="' + S.esc(S.ui.customerQ) + '"></div>' +
        '<div class="segmented"><button class="' + (S.ui.customerView === 'table' ? 'active' : '') + '" data-action="customer-view" data-view="table">' + S.icon('grid') + ' Table</button>' +
        '<button class="' + (S.ui.customerView === 'cards' ? 'active' : '') + '" data-action="customer-view" data-view="cards">' + S.icon('users') + ' Cards</button></div>' +
        '<span class="filter-count">' + rows.length + ' client(s)</span></div>';
      var content;
      if (!rows.length) {
        content = S.empty('users', 'No customers found', 'Add your first client or adjust your search.', '<button class="btn btn-primary" data-action="customer-new">' + S.icon('plus') + ' Add customer</button>');
      } else if (S.ui.customerView === 'cards') {
        content = '<div class="grid grid-3">' + rows.map(function (c) {
          var st = customerStats(c);
          return '<article class="card staff-card"><span class="avatar" style="--avatar-color:' + S.esc(S.AVATAR_COLORS[(c.name.charCodeAt(0) || 0) % S.AVATAR_COLORS.length]) + '">' + S.esc(S.initials(c.name)) + '</span>' +
            '<h3>' + S.esc(c.name) + '</h3><div class="designation">' + S.esc(c.phone) + '</div>' +
            '<div class="staff-metrics"><div><strong>' + S.num(st.visits) + '</strong><span>Visits</span></div><div><strong>' + S.fmtMoney(st.spend, { compact: true }) + '</strong><span>Spent</span></div></div>' +
            '<div class="card-actions"><button class="btn btn-sm btn-outline" data-action="customer-profile" data-id="' + c.id + '">' + S.icon('eye') + ' Profile</button>' +
            '<button class="icon-btn sm" data-action="customer-edit" data-id="' + c.id + '" title="Edit">' + S.icon('edit') + '</button>' +
            '<button class="icon-btn sm danger" data-action="customer-delete" data-id="' + c.id + '" title="Delete">' + S.icon('trash') + '</button></div></article>';
        }).join('') + '</div>';
      } else {
        content = '<section class="card"><div class="card-body"><div class="table-wrap"><table class="data-table"><thead><tr><th>Client</th><th>Contact</th><th>Gender</th><th>Visits</th><th>Total spending</th><th>Joined</th><th class="text-right">Actions</th></tr></thead><tbody>' +
          rows.map(function (c) {
            var st = customerStats(c);
            return '<tr><td><div class="person-cell">' + S.avatar(c.name, S.AVATAR_COLORS[(c.name.charCodeAt(0) || 0) % S.AVATAR_COLORS.length], 'sm') +
              '<span><span class="cell-primary">' + S.esc(c.name) + '</span><span class="cell-sub">' + S.esc(c.email || '—') + '</span></span></div></td>' +
              '<td>' + S.esc(c.phone) + '</td><td>' + S.esc(c.gender || '—') + '</td><td>' + S.num(st.visits) + '</td>' +
              '<td class="cell-primary">' + S.fmtMoney(st.spend) + '</td><td>' + S.fmtDate(c.createdAt, { month: 'short', year: 'numeric' }) + '</td>' +
              '<td><div class="actions"><button class="icon-btn sm" data-action="customer-profile" data-id="' + c.id + '" title="Profile">' + S.icon('eye') + '</button>' +
              '<button class="icon-btn sm" data-action="customer-edit" data-id="' + c.id + '" title="Edit">' + S.icon('edit') + '</button>' +
              '<button class="icon-btn sm danger" data-action="customer-delete" data-id="' + c.id + '" title="Delete">' + S.icon('trash') + '</button></div></td></tr>';
          }).join('') + '</tbody></table></div></div></section>';
      }
      return '<div class="page-intro"><div><h2>Customer directory</h2><p>Every client, their history and preferences, all in one place.</p></div>' +
        '<div class="page-actions"><button class="btn btn-outline" data-action="customer-export">' + S.icon('download') + ' Export CSV</button>' +
        '<button class="btn btn-primary" data-action="customer-new">' + S.icon('plus') + ' Add customer</button></div></div>' + toolbar + content;
    }
  };

  S.actions = S.actions || {};
  S.actions['customer-new'] = function () { S.modals.customerForm(); };
  S.actions['customer-edit'] = function (el) { S.modals.customerForm(el.getAttribute('data-id')); };
  S.actions['customer-view'] = function (el) { S.ui.customerView = el.getAttribute('data-view'); S.refresh(); };
  S.actions['customer-profile'] = function (el) {
    var c = S.get('customers', el.getAttribute('data-id'));
    if (!c) return;
    var st = customerStats(c);
    var visits = st.appts.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 6);
    var body = '<div class="profile-hero">' + S.avatar(c.name, S.AVATAR_COLORS[(c.name.charCodeAt(0) || 0) % S.AVATAR_COLORS.length], 'lg') +
      '<div><h3>' + S.esc(c.name) + '</h3><p>' + S.esc(c.phone) + (c.email ? ' · ' + S.esc(c.email) : '') + '</p></div>' +
      '<div style="margin-left:auto">' + (st.visits > 5 ? '<span class="badge badge-category">' + S.icon('star') + ' Loyal client</span>' : '') + '</div></div>' +
      '<div class="profile-stats"><div class="profile-stat"><strong>' + st.visits + '</strong><span>Completed visits</span></div>' +
      '<div class="profile-stat"><strong>' + S.fmtMoney(st.spend, { compact: true }) + '</strong><span>Total spending</span></div>' +
      '<div class="profile-stat"><strong>' + st.appts.length + '</strong><span>Total bookings</span></div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('info') + ' Details</div><div class="info-list">' +
        '<div class="info-item"><span>Phone</span><strong>' + S.esc(c.phone || '—') + '</strong></div>' +
        '<div class="info-item"><span>Email</span><strong>' + S.esc(c.email || '—') + '</strong></div>' +
        '<div class="info-item"><span>Gender</span><strong>' + S.esc(c.gender || '—') + '</strong></div>' +
        '<div class="info-item"><span>Date of birth</span><strong>' + S.fmtDate(c.dob, { month: 'long', day: 'numeric', year: 'numeric' }) + '</strong></div>' +
        '<div class="info-item"><span>Address</span><strong>' + S.esc(c.address || '—') + '</strong></div>' +
        '<div class="info-item"><span>Customer since</span><strong>' + S.fmtDate(c.createdAt, { month: 'short', year: 'numeric' }) + '</strong></div>' +
      '</div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('star') + ' Preferred services</div><div class="row wrap">' +
        (st.preferred.length ? st.preferred.map(function (n) { return '<span class="badge badge-category">' + S.esc(n) + '</span>'; }).join('') : '<span class="muted small">No history yet</span>') +
      '</div></div>' +
      (c.notes ? '<div class="form-section"><div class="form-section-title">' + S.icon('file-text') + ' Notes</div><div class="notes-box">' + S.esc(c.notes) + '</div></div>' : '') +
      '<div class="form-section"><div class="form-section-title">' + S.icon('calendar') + ' Visit history</div>' +
        (visits.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Services</th><th>Status</th><th class="text-right">Value</th></tr></thead><tbody>' +
          visits.map(function (a) { return '<tr><td>' + S.fmtDate(a.date, { month: 'short', day: 'numeric', year: 'numeric' }) + '</td><td>' + S.esc(S.serviceNames(a).join(', ')) + '</td><td>' + S.badge(a.status) + '</td><td class="text-right">' + S.fmtMoney(S.appointmentTotal(a)) + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : '<p class="muted small">No visits recorded yet.</p>') + '</div>';
    S.modal({
      title: 'Customer Profile', subtitle: 'Client history & preferences', size: 'lg', body: body,
      footer: '<button class="btn btn-ghost" data-action="modal-close">Close</button>' +
        '<button class="btn btn-outline" data-action="customer-book" data-id="' + c.id + '">' + S.icon('calendar') + ' Book appointment</button>' +
        '<button class="btn btn-primary" data-action="customer-edit-from-profile" data-id="' + c.id + '">' + S.icon('edit') + ' Edit client</button>'
    });
  };
  S.actions['customer-edit-from-profile'] = function (el) { S.closeTopModal(); S.modals.customerForm(el.getAttribute('data-id')); };
  S.actions['customer-book'] = function (el) {
    S.closeTopModal();
    setTimeout(function () {
      S.modals.appointmentForm(null, {});
      setTimeout(function () {
        var sel = document.querySelector('#apptCustomer');
        if (sel) { sel.value = el.getAttribute('data-id'); sel.dispatchEvent(new Event('change')); }
      }, 80);
    }, 200);
  };
  S.actions['customer-delete'] = function (el) {
    var c = S.get('customers', el.getAttribute('data-id'));
    if (!c) return;
    S.confirm({
      title: 'Delete customer?',
      message: '<strong>' + S.esc(c.name) + '</strong> will be removed from your client book. Past appointment records will be kept with their client name snapshot.',
      confirmText: 'Delete customer'
    }).then(function (ok) {
      if (!ok) return;
      S.data.customers = S.data.customers.filter(function (x) { return x.id !== c.id; });
      S.store.save(); S.refresh(); S.toast('Customer deleted.', 'warning');
    });
  };
  S.actions['customer-export'] = function () {
    var rows = [['Name', 'Phone', 'Email', 'Gender', 'Date of birth', 'Address', 'Visits', 'Total spending', 'Notes']].concat(filtered().map(function (c) {
      var st = customerStats(c);
      return [c.name, c.phone, c.email, c.gender, c.dob, c.address, st.visits, st.spend.toFixed(2), c.notes];
    }));
    S.download('royal-glamour-customers-' + S.isoDate() + '.csv', S.toCSV(rows), 'text/csv');
    S.toast('Customers exported.');
  };

  S.forms = S.forms || {};
  S.forms['customer-form'] = function (form) {
    var fd = new FormData(form), id = fd.get('id');
    if (!String(fd.get('name') || '').trim()) return S.toast('Name is required.', 'danger');
    if (!String(fd.get('phone') || '').trim()) return S.toast('Phone number is required.', 'danger');
    var c = id ? S.get('customers', id) : null;
    if (!c) { c = { id: S.uid('cus'), createdAt: S.isoDate() }; S.data.customers.push(c); }
    ['name', 'phone', 'email', 'gender', 'dob', 'address', 'notes'].forEach(function (k) { c[k] = String(fd.get(k) || '').trim(); });
    S.store.save();
    if (form._modal) form._modal.close();
    S.refresh();
    if (form._cb) form._cb(c); else S.toast(id ? 'Customer updated.' : 'Customer added.');
  };
  S.inputs = S.inputs || {};
  S.inputs['customer-search'] = function (el) {
    S.ui.customerQ = el.value;
    var view = document.getElementById('view-root');
    if (view) { view.innerHTML = S.views.customers.render(); S.hydrateIcons(view); }
    document.getElementById('customerSearch').focus();
    var inp = document.getElementById('customerSearch');
    inp.setSelectionRange(inp.value.length, inp.value.length);
    var count = document.querySelector('.filter-count');
    if (count) count.textContent = filtered().length + ' client(s)';
  };
})(window.Salon = window.Salon || {});
