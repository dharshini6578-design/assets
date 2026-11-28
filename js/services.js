/* Royal Glamour — service catalogue. */
(function (S) {
  'use strict';

  S.ui.serviceQ = S.ui.serviceQ || '';
  S.ui.serviceCategory = S.ui.serviceCategory || '';
  S.ui.serviceActive = S.ui.serviceActive || '';

  function filtered() {
    var q = (S.ui.serviceQ || '').toLowerCase().trim();
    return (S.data.services || []).filter(function (s) {
      if (S.ui.serviceCategory && s.category !== S.ui.serviceCategory) return false;
      if (S.ui.serviceActive === 'active' && !s.active) return false;
      if (S.ui.serviceActive === 'inactive' && s.active) return false;
      if (!q) return true;
      return [s.name, s.category, s.description].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  function netPrice(s) { return Math.max(0, Number(s.price) * (1 - (Number(s.discount) || 0) / 100)); }
  function cover(s, tall) {
    var art = S.CATEGORY_ART[s.category] || { icon: 'sparkles', tone: 'gold' };
    if (s.image) return '<div class="service-cover' + (tall ? ' cover-tall' : '') + '"><img src="' + S.esc(s.image) + '" alt="' + S.esc(s.name) + '"></div>';
    return '<div class="service-cover tone-' + art.tone + (tall ? ' cover-tall' : '') + '"><div class="cover-icon">' + S.icon(art.icon) + '</div></div>';
  }

  S.modals = S.modals || {};
  S.modals.serviceForm = function (id) {
    var s = id ? S.get('services', id) : null;
    var body = '<form data-form="service-form" id="serviceForm">' +
      '<input type="hidden" name="id" value="' + (s ? S.esc(s.id) : '') + '">' +
      '<input type="hidden" name="image" id="serviceImage" value="' + S.esc(s ? s.image : '') + '">' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('scissors') + ' Service details</div>' +
        '<div class="form-grid">' +
          '<div class="field full"><label for="svcName">Service name *</label><input name="name" id="svcName" required maxlength="90" placeholder="e.g. Signature Haircut" value="' + S.esc(s ? s.name : '') + '"></div>' +
          '<div class="field"><label for="svcCategory">Category *</label><select name="category" id="svcCategory" required>' + S.CATEGORIES.map(function (cat) {
            return '<option' + (s && s.category === cat ? ' selected' : (!s && cat === 'Hair Styling' ? ' selected' : '')) + '>' + cat + '</option>';
          }).join('') + '</select></div>' +
          '<div class="field"><label for="svcDuration">Duration (minutes) *</label><input type="number" name="duration" id="svcDuration" min="5" max="480" step="5" required value="' + (s ? s.duration : 60) + '"></div>' +
          '<div class="field"><label for="svcPrice">Price *</label><input type="number" name="price" id="svcPrice" min="0" step="0.01" required value="' + (s ? s.price : 0) + '"></div>' +
          '<div class="field"><label for="svcDiscount">Discount (%)</label><input type="number" name="discount" id="svcDiscount" min="0" max="100" step="1" value="' + (s ? s.discount || 0 : 0) + '"></div>' +
          '<div class="field full"><label for="svcDesc">Description</label><textarea name="description" id="svcDesc" maxlength="300" placeholder="Describe the experience…">' + S.esc(s ? s.description : '') + '</textarea></div>' +
        '</div></div>' +
      '<div class="form-section"><div class="form-section-title">' + S.icon('image') + ' Service image</div>' +
        '<div class="image-drop"><div class="image-preview" id="serviceImagePreview">' + (s && s.image ? '<img src="' + S.esc(s.image) + '" alt="Preview">' : S.icon('image')) + '</div>' +
        '<div class="copy"><strong>Upload an image</strong><span>Optional · resized automatically · JPG, PNG or WEBP</span></div>' +
        '<label class="btn btn-outline btn-sm" style="margin:0">' + S.icon('upload') + ' Choose file<input type="file" accept="image/*" id="serviceFile" hidden></label>' +
        '<button type="button" class="icon-btn sm" data-action="service-clear-image" title="Remove image">' + S.icon('x') + '</button></div></div>' +
      '<div class="switch-row"><div><strong style="font-size:12px">Active status</strong><div class="hint">Inactive services are hidden from new bookings.</div></div>' +
        '<label class="switch"><input type="checkbox" name="active" id="svcActive"' + (!s || s.active ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="modal-foot" style="margin:20px -22px -20px">' +
        '<button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>' +
        '<button type="submit" class="btn btn-primary">' + S.icon(s ? 'check' : 'plus') + (s ? 'Save changes' : 'Add service') + '</button></div></form>';
    var m = S.modal({
      title: s ? 'Edit Service' : 'Add New Service',
      subtitle: s ? 'Refine your service offering.' : 'Create a treatment for your menu.',
      size: 'lg', body: body,
      onMount: function (el) {
        var form = el.querySelector('#serviceForm');
        form._modal = S.currentModal();
        el.querySelector('#serviceFile').addEventListener('change', function (e) {
          S.readImage(e.target.files[0], function (data) {
            el.querySelector('#serviceImage').value = data;
            el.querySelector('#serviceImagePreview').innerHTML = data ? '<img src="' + data + '" alt="Preview">' : S.icon('image');
          });
        });
      }
    });
    return m;
  };

  S.views = S.views || {};
  S.views.services = {
    title: 'Services',
    crumb: 'Treatment menu',
    render: function () {
      var rows = filtered();
      var toolbar = '<div class="toolbar"><div class="search-box">' + S.icon('search') +
        '<input type="search" id="serviceSearch" data-input="service-search" placeholder="Search services…" value="' + S.esc(S.ui.serviceQ) + '"></div>' +
        '<select data-change="service-filter" data-key="category"><option value="">All categories</option>' + S.CATEGORIES.map(function (c) {
          return '<option' + (S.ui.serviceCategory === c ? ' selected' : '') + '>' + c + '</option>';
        }).join('') + '</select>' +
        '<select data-change="service-filter" data-key="active"><option value="">All statuses</option>' +
        '<option value="active"' + (S.ui.serviceActive === 'active' ? ' selected' : '') + '>Active</option>' +
        '<option value="inactive"' + (S.ui.serviceActive === 'inactive' ? ' selected' : '') + '>Inactive</option></select>' +
        '<span class="filter-count">' + rows.length + ' service(s)</span></div>';
      var content = rows.length ? '<div class="grid grid-3">' + rows.map(function (svc) {
        var bookings = (S.data.appointments || []).filter(function (a) { return S.serviceNames(a).indexOf(svc.name) >= 0; }).length;
        return '<article class="card service-card">' + cover(svc) +
          '<div class="card-body service-body"><div class="row-between"><span class="badge badge-category">' + S.esc(svc.category) + '</span>' +
          '<span class="badge ' + (svc.active ? 'badge-active' : 'badge-inactive') + '">' + (svc.active ? 'Active' : 'Inactive') + '</span></div>' +
          '<h3 style="margin-top:10px">' + S.esc(svc.name) + '</h3><p class="desc">' + S.esc(svc.description || 'A signature treatment for your clients.') + '</p>' +
          '<div class="service-meta"><span>' + S.icon('clock') + svc.duration + ' min</span><span>' + S.icon('calendar') + bookings + ' booked</span></div>' +
          '<div class="service-price-row"><span class="service-price">' + S.fmtMoney(netPrice(svc)) + '</span>' +
          (Number(svc.discount) > 0 ? '<span class="old-price">' + S.fmtMoney(svc.price) + '</span><span class="discount-flag">-' + svc.discount + '%</span>' : '') + '</div></div>' +
          '<div class="card-actions"><button class="btn btn-sm btn-outline" data-action="service-details" data-id="' + svc.id + '">' + S.icon('eye') + ' View</button>' +
          '<button class="icon-btn sm" data-action="service-edit" data-id="' + svc.id + '" title="Edit">' + S.icon('edit') + '</button>' +
          '<button class="icon-btn sm" data-action="service-toggle" data-id="' + svc.id + '" title="' + (svc.active ? 'Deactivate' : 'Activate') + '">' + S.icon(svc.active ? 'x' : 'check') + '</button>' +
          '<button class="icon-btn sm danger" data-action="service-delete" data-id="' + svc.id + '" title="Delete">' + S.icon('trash') + '</button></div></article>';
      }).join('') + '</div>' : S.empty('scissors', 'No services found', 'Add a treatment or change your filters.', '<button class="btn btn-primary" data-action="service-new">' + S.icon('plus') + ' Add service</button>');
      return '<div class="page-intro"><div><h2>Service menu</h2><p>Your treatments, pricing and availability at a glance.</p></div>' +
        '<div class="page-actions"><button class="btn btn-outline" data-action="service-export">' + S.icon('download') + ' Export CSV</button>' +
        '<button class="btn btn-primary" data-action="service-new">' + S.icon('plus') + ' Add service</button></div></div>' + toolbar + content;
    }
  };

  S.actions = S.actions || {};
  S.actions['service-new'] = function () { S.modals.serviceForm(); };
  S.actions['service-edit'] = function (el) { S.modals.serviceForm(el.getAttribute('data-id')); };
  S.actions['service-clear-image'] = function (el) {
    var modal = el.closest('.modal-backdrop');
    modal.querySelector('#serviceImage').value = '';
    modal.querySelector('#serviceImagePreview').innerHTML = S.icon('image');
  };
  S.actions['service-toggle'] = function (el) {
    var s = S.get('services', el.getAttribute('data-id'));
    if (!s) return;
    s.active = !s.active;
    S.store.save(); S.refresh();
    S.toast(s.name + ' is now ' + (s.active ? 'active' : 'inactive') + '.');
  };
  S.actions['service-delete'] = function (el) {
    var s = S.get('services', el.getAttribute('data-id'));
    if (!s) return;
    S.confirm({
      title: 'Delete service?',
      message: '<strong>' + S.esc(s.name) + '</strong> will be removed from the menu. Existing appointment records keep their service name snapshot.',
      confirmText: 'Delete service'
    }).then(function (ok) {
      if (!ok) return;
      S.data.services = S.data.services.filter(function (x) { return x.id !== s.id; });
      S.store.save(); S.refresh(); S.toast('Service deleted.', 'warning');
    });
  };
  S.actions['service-details'] = function (el) {
    var s = S.get('services', el.getAttribute('data-id'));
    if (!s) return;
    var appts = (S.data.appointments || []).filter(function (a) { return S.serviceNames(a).indexOf(s.name) >= 0; });
    var revenue = S.revenue((S.data.transactions || []).filter(function (t) {
      return appts.some(function (a) { return a.id === t.appointmentId; });
    }));
    var body = cover(s, true) +
      '<div style="padding:18px"><div class="row-between wrap"><h3 style="font-size:20px">' + S.esc(s.name) + '</h3>' +
      '<span class="badge badge-category">' + S.esc(s.category) + '</span></div>' +
      '<p class="muted" style="margin:8px 0 16px">' + S.esc(s.description || 'No description provided.') + '</p>' +
      '<div class="profile-stats" style="padding:0;border:0"><div class="profile-stat"><strong>' + S.fmtMoney(netPrice(s)) + '</strong><span>Current price</span></div>' +
      '<div class="profile-stat"><strong>' + s.duration + ' min</strong><span>Duration</span></div>' +
      '<div class="profile-stat"><strong>' + S.num(appts.length) + '</strong><span>Times booked</span></div></div>' +
      '<div class="summary-box mt-18"><div class="summary-line"><span>Standard price</span><strong>' + S.fmtMoney(s.price) + '</strong></div>' +
      '<div class="summary-line"><span>Discount</span><strong>' + (s.discount || 0) + '%</strong></div>' +
      '<div class="summary-line"><span>Revenue generated</span><strong>' + S.fmtMoney(revenue) + '</strong></div>' +
      '<div class="summary-total"><span>Status</span><strong>' + (s.active ? 'Active' : 'Inactive') + '</strong></div></div></div>';
    S.modal({
      title: 'Service Details', subtitle: s.category, size: 'md', body: body,
      footer: '<button class="btn btn-ghost" data-action="modal-close">Close</button>' +
        '<button class="btn btn-primary" data-action="service-edit-from-details" data-id="' + s.id + '">' + S.icon('edit') + ' Edit service</button>'
    });
  };
  S.actions['service-edit-from-details'] = function (el) { S.closeTopModal(); S.modals.serviceForm(el.getAttribute('data-id')); };
  S.actions['service-export'] = function () {
    var rows = [['Name', 'Category', 'Description', 'Duration (min)', 'Price', 'Discount %', 'Active']].concat(filtered().map(function (s) {
      return [s.name, s.category, s.description, s.duration, s.price, s.discount || 0, s.active ? 'Yes' : 'No'];
    }));
    S.download('royal-glamour-services-' + S.isoDate() + '.csv', S.toCSV(rows), 'text/csv');
    S.toast('Services exported.');
  };

  S.forms = S.forms || {};
  S.forms['service-form'] = function (form) {
    var fd = new FormData(form), id = fd.get('id');
    var name = String(fd.get('name') || '').trim();
    if (!name) return S.toast('Service name is required.', 'danger');
    if (Number(fd.get('duration')) <= 0) return S.toast('Duration must be greater than zero.', 'danger');
    if (Number(fd.get('price')) < 0) return S.toast('Price cannot be negative.', 'danger');
    var discount = S.clamp(Number(fd.get('discount')) || 0, 0, 100);
    var s = id ? S.get('services', id) : null;
    if (!s) { s = { id: S.uid('svc'), createdAt: S.isoDate() }; S.data.services.push(s); }
    s.name = name; s.category = fd.get('category'); s.description = String(fd.get('description') || '').trim();
    s.duration = Number(fd.get('duration')); s.price = Number(fd.get('price')); s.discount = discount;
    s.image = String(fd.get('image') || ''); s.active = !!fd.get('active');
    S.store.save();
    if (form._modal) form._modal.close();
    S.refresh(); S.toast(id ? 'Service updated.' : 'Service added.');
  };
  S.inputs = S.inputs || {};
  S.inputs['service-search'] = function (el) {
    S.ui.serviceQ = el.value;
    var view = document.getElementById('view-root');
    if (view) { view.innerHTML = S.views.services.render(); S.hydrateIcons(view); }
    var inp = document.getElementById('serviceSearch');
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    var count = document.querySelector('.filter-count');
    if (count) count.textContent = filtered().length + ' service(s)';
  };
  S.changes['service-filter'] = function (el) { S.ui[el.getAttribute('data-key') === 'category' ? 'serviceCategory' : 'serviceActive'] = el.value; S.refresh(); };
})(window.Salon = window.Salon || {});
