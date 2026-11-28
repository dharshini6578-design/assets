/* Royal Glamour — staff management. */
(function (S) {
  'use strict';

  S.ui.staffQ = S.ui.staffQ || '';
  S.ui.staffActive = S.ui.staffActive || '';

  function filtered() {
    var q = (S.ui.staffQ || '').toLowerCase().trim();
    return (S.data.staff || []).filter(function (st) {
      if (S.ui.staffActive === 'active' && !st.active) return false;
      if (S.ui.staffActive === 'inactive' && st.active) return false;
      if (!q) return true;
      return [st.name, st.designation, st.specialization, st.phone, st.email].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  function stats(st) {
    var appts = (S.data.appointments || []).filter(function (a) { return a.staffId === st.id; });
    var done = appts.filter(function (a) { return a.status === 'Completed'; });
    var revenue = S.revenue((S.data.transactions || []).filter(function (t) {
      return done.some(function (a) { return a.id === t.appointmentId; });
    }));
    return { appts: appts, done: done.length, revenue: revenue };
  }

  S.modals = S.modals || {};
  S.modals.staffForm = function (id) {
    var st = id ? S.get('staff', id) : null;
    var color = st ? st.color : S.AVATAR_COLORS[0];
    var body = '<form data-form="staff-form" id="staffForm">' +
      '<input type="hidden" name="id" value="' + (st ? S.esc(st.id) : '') + '">' +
      '<input type="hidden" name="color" id="staffColor" value="' + S.esc(color) + '">' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('briefcase') + ' Team member</div>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="stfName">Full name *</label><input name="name" id="stfName" required maxlength="80" value="' + S.esc(st ? st.name : '') + '" placeholder="e.g. Amelia Grace"></div>' +
          '<div class="field"><label for="stfDesignation">Job designation *</label><input name="designation" id="stfDesignation" required maxlength="60" value="' + S.esc(st ? st.designation : '') + '" placeholder="e.g. Senior Stylist"></div>' +
          '<div class="field"><label for="stfPhone">Phone number</label><input name="phone" id="stfPhone" maxlength="30" value="' + S.esc(st ? st.phone : '') + '" placeholder="+1 (555) 000-0000"></div>' +
          '<div class="field"><label for="stfEmail">Email address</label><input type="email" name="email" id="stfEmail" maxlength="100" value="' + S.esc(st ? st.email : '') + '" placeholder="name@salon.com"></div>' +
          '<div class="field full"><label for="stfSpec">Specialization</label><input name="specialization" id="stfSpec" maxlength="180" value="' + S.esc(st ? st.specialization : '') + '" placeholder="e.g. Haircut, Balayage, Bridal makeup"></div>' +
          '<div class="field"><label for="stfJoin">Joining date</label><input type="date" name="joiningDate" id="stfJoin" value="' + S.esc(st ? st.joiningDate : S.isoDate()) + '"></div>' +
          '<div class="field"><label for="stfSalary">Monthly salary</label><input type="number" name="salary" id="stfSalary" min="0" step="50" value="' + (st ? st.salary : 0) + '"></div>' +
        '</div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('palette') + ' Avatar colour</div><div class="color-picker" id="colorPicker">' +
        S.AVATAR_COLORS.map(function (c) { return '<button type="button" class="color-swatch' + (c === color ? ' selected' : '') + '" style="background:' + c + '" data-color="' + c + '" aria-label="Colour ' + c + '"></button>'; }).join('') +
        '</div></div>' +
      '<div class="switch-row"><div><strong style="font-size:12px">Active team member</strong><div class="hint">Inactive staff won\'t appear in new bookings.</div></div>' +
        '<label class="switch"><input type="checkbox" name="active" id="stfActive"' + (!st || st.active ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="modal-foot" style="margin:20px -22px -20px">' +
        '<button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>' +
        '<button type="submit" class="btn btn-primary">' + S.icon(st ? 'check' : 'plus') + (st ? 'Save changes' : 'Add staff member') + '</button></div></form>';
    var m = S.modal({
      title: st ? 'Edit Staff Member' : 'Add Staff Member',
      subtitle: st ? 'Update team member details.' : 'Welcome someone to the Royal Glamour team.',
      body: body,
      onMount: function (el) {
        var form = el.querySelector('#staffForm'); form._modal = S.currentModal();
        el.querySelectorAll('.color-swatch').forEach(function (b) {
          b.addEventListener('click', function () {
            el.querySelectorAll('.color-swatch').forEach(function (x) { x.classList.remove('selected'); });
            b.classList.add('selected'); el.querySelector('#staffColor').value = b.getAttribute('data-color');
          });
        });
      }
    });
    return m;
  };

  S.views = S.views || {};
  S.views.staff = {
    title: 'Staff',
    crumb: 'Team',
    render: function () {
      var rows = filtered();
      var toolbar = '<div class="toolbar"><div class="search-box">' + S.icon('search') +
        '<input type="search" id="staffSearch" data-input="staff-search" placeholder="Search team…" value="' + S.esc(S.ui.staffQ) + '"></div>' +
        '<select data-change="staff-filter" data-key="active"><option value="">All statuses</option>' +
        '<option value="active"' + (S.ui.staffActive === 'active' ? ' selected' : '') + '>Active</option>' +
        '<option value="inactive"' + (S.ui.staffActive === 'inactive' ? ' selected' : '') + '>Inactive</option></select>' +
        '<span class="filter-count">' + rows.length + ' team member(s)</span></div>';
      var content = rows.length ? '<div class="grid grid-3">' + rows.map(function (st) {
        var s = stats(st);
        return '<article class="card staff-card">' + S.avatar(st.name, st.color || '#641C32', 'lg') +
          '<h3>' + S.esc(st.name) + '</h3><div class="designation">' + S.esc(st.designation) + '</div>' +
          '<div class="row" style="justify-content:center;margin-top:8px"><span class="badge ' + (st.active ? 'badge-active' : 'badge-inactive') + '">' + (st.active ? 'Active' : 'Inactive') + '</span></div>' +
          '<div class="specialization">' + S.esc(st.specialization || 'General services') + '</div>' +
          '<div class="staff-metrics"><div><strong>' + S.num(s.done) + '</strong><span>Completed</span></div>' +
          '<div><strong>' + S.fmtMoney(s.revenue, { compact: true }) + '</strong><span>Revenue</span></div></div>' +
          '<div class="card-actions"><button class="btn btn-sm btn-outline" data-action="staff-profile" data-id="' + st.id + '">' + S.icon('eye') + ' Profile</button>' +
          '<button class="icon-btn sm" data-action="staff-edit" data-id="' + st.id + '" title="Edit">' + S.icon('edit') + '</button>' +
          '<button class="icon-btn sm danger" data-action="staff-delete" data-id="' + st.id + '" title="Delete">' + S.icon('trash') + '</button></div></article>';
      }).join('') + '</div>' : S.empty('users', 'No team members found', 'Add someone to your team or adjust your filters.', '<button class="btn btn-primary" data-action="staff-new">' + S.icon('plus') + ' Add staff</button>');
      return '<div class="page-intro"><div><h2>Our team</h2><p>Manage your specialists, their details and performance.</p></div>' +
        '<div class="page-actions"><button class="btn btn-outline" data-action="staff-export">' + S.icon('download') + ' Export CSV</button>' +
        '<button class="btn btn-primary" data-action="staff-new">' + S.icon('plus') + ' Add staff member</button></div></div>' + toolbar + content;
    }
  };

  S.actions = S.actions || {};
  S.actions['staff-new'] = function () { S.modals.staffForm(); };
  S.actions['staff-edit'] = function (el) { S.modals.staffForm(el.getAttribute('data-id')); };
  S.actions['staff-profile'] = function (el) {
    var st = S.get('staff', el.getAttribute('data-id'));
    if (!st) return;
    var s = stats(st);
    var recent = s.appts.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 5);
    var body = '<div class="profile-hero">' + S.avatar(st.name, st.color || '#641C32', 'lg') +
      '<div><h3>' + S.esc(st.name) + '</h3><p>' + S.esc(st.designation) + ' · ' + (st.active ? 'Active' : 'Inactive') + '</p></div></div>' +
      '<div class="profile-stats"><div class="profile-stat"><strong>' + s.done + '</strong><span>Completed</span></div>' +
      '<div class="profile-stat"><strong>' + S.fmtMoney(s.revenue, { compact: true }) + '</strong><span>Revenue</span></div>' +
      '<div class="profile-stat"><strong>' + S.fmtMoney(st.salary || 0, { compact: true }) + '</strong><span>Monthly salary</span></div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('info') + ' Details</div><div class="info-list">' +
        '<div class="info-item"><span>Phone</span><strong>' + S.esc(st.phone || '—') + '</strong></div>' +
        '<div class="info-item"><span>Email</span><strong>' + S.esc(st.email || '—') + '</strong></div>' +
        '<div class="info-item"><span>Specialization</span><strong>' + S.esc(st.specialization || '—') + '</strong></div>' +
        '<div class="info-item"><span>Joining date</span><strong>' + S.fmtDate(st.joiningDate, { month: 'long', day: 'numeric', year: 'numeric' }) + '</strong></div>' +
      '</div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('calendar') + ' Recent appointments</div>' +
        (recent.length ? '<div class="table-wrap"><table class="data-table"><thead><tr><th>Date</th><th>Client</th><th>Service</th><th>Status</th></tr></thead><tbody>' +
          recent.map(function (a) { return '<tr><td>' + S.fmtDate(a.date, { month: 'short', day: 'numeric' }) + '</td><td>' + S.esc(S.customerName(a)) + '</td><td>' + S.esc(S.serviceNames(a).join(', ')) + '</td><td>' + S.badge(a.status) + '</td></tr>'; }).join('') +
          '</tbody></table></div>' : '<p class="muted small">No appointments yet.</p>') + '</div>';
    S.modal({
      title: 'Staff Profile', subtitle: st.designation, size: 'lg', body: body,
      footer: '<button class="btn btn-ghost" data-action="modal-close">Close</button>' +
        '<button class="btn btn-primary" data-action="staff-edit-from-profile" data-id="' + st.id + '">' + S.icon('edit') + ' Edit profile</button>'
    });
  };
  S.actions['staff-edit-from-profile'] = function (el) { S.closeTopModal(); S.modals.staffForm(el.getAttribute('data-id')); };
  S.actions['staff-delete'] = function (el) {
    var st = S.get('staff', el.getAttribute('data-id'));
    if (!st) return;
    S.confirm({
      title: 'Remove team member?',
      message: '<strong>' + S.esc(st.name) + '</strong> will be removed. Past appointments keep their staff name snapshot.',
      confirmText: 'Remove member'
    }).then(function (ok) {
      if (!ok) return;
      S.data.staff = S.data.staff.filter(function (x) { return x.id !== st.id; });
      S.store.save(); S.refresh(); S.toast('Staff member removed.', 'warning');
    });
  };
  S.actions['staff-export'] = function () {
    var rows = [['Name', 'Designation', 'Specialization', 'Phone', 'Email', 'Joining date', 'Salary', 'Active']].concat(filtered().map(function (st) {
      return [st.name, st.designation, st.specialization, st.phone, st.email, st.joiningDate, st.salary, st.active ? 'Yes' : 'No'];
    }));
    S.download('royal-glamour-staff-' + S.isoDate() + '.csv', S.toCSV(rows), 'text/csv');
    S.toast('Team exported.');
  };

  S.forms = S.forms || {};
  S.forms['staff-form'] = function (form) {
    var fd = new FormData(form), id = fd.get('id');
    if (!String(fd.get('name') || '').trim()) return S.toast('Name is required.', 'danger');
    if (!String(fd.get('designation') || '').trim()) return S.toast('Designation is required.', 'danger');
    var st = id ? S.get('staff', id) : null;
    if (!st) { st = { id: S.uid('stf'), createdAt: S.isoDate() }; S.data.staff.push(st); }
    ['name', 'designation', 'specialization', 'phone', 'email', 'joiningDate', 'color'].forEach(function (k) { st[k] = String(fd.get(k) || '').trim(); });
    st.salary = Number(fd.get('salary')) || 0; st.active = !!fd.get('active');
    S.store.save();
    if (form._modal) form._modal.close();
    S.refresh(); S.toast(id ? 'Staff member updated.' : 'Staff member added.');
  };
  S.inputs = S.inputs || {};
  S.inputs['staff-search'] = function (el) {
    S.ui.staffQ = el.value;
    var view = document.getElementById('view-root');
    if (view) { view.innerHTML = S.views.staff.render(); S.hydrateIcons(view); }
    var inp = document.getElementById('staffSearch');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    var count = document.querySelector('.filter-count');
    if (count) count.textContent = filtered().length + ' team member(s)';
  };
  S.changes['staff-filter'] = function (el) { S.ui.staffActive = el.value; S.refresh(); };
})(window.Salon = window.Salon || {});
