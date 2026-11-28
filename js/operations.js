/* Royal Glamour — inventory, expenses, reports and settings. */
(function (S) {
  'use strict';

  S.ui.productQ = S.ui.productQ || '';
  S.ui.reportRange = S.ui.reportRange || '30d';

  /* ================= INVENTORY ================= */
  function filteredProducts() {
    var q = (S.ui.productQ || '').toLowerCase().trim();
    return (S.data.products || []).filter(function (p) {
      return !q || [p.name, p.sku, p.category, p.supplier].join(' ').toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  S.modals = S.modals || {};
  S.modals.productForm = function (id) {
    var p = id ? S.get('products', id) : null;
    var cats = ['Skin Care', 'Hair Care', 'Manicure', 'Hair Coloring', 'Spa', 'Waxing', 'Makeup', 'Other'];
    var body = '<form data-form="product-form" id="productForm">' +
      '<input type="hidden" name="id" value="' + (p ? S.esc(p.id) : '') + '">' +
      '<div class="form-grid">' +
        '<div class="field"><label for="prdName">Product name *</label><input name="name" id="prdName" required value="' + S.esc(p ? p.name : '') + '"></div>' +
        '<div class="field"><label for="prdSku">SKU</label><input name="sku" id="prdSku" value="' + S.esc(p ? p.sku : '') + '" placeholder="SK-104"></div>' +
        '<div class="field"><label for="prdCat">Category</label><select name="category" id="prdCat">' + cats.map(function (c) { return '<option' + (p && p.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="prdSupplier">Supplier</label><input name="supplier" id="prdSupplier" value="' + S.esc(p ? p.supplier : '') + '"></div>' +
        '<div class="field"><label for="prdStock">Stock quantity</label><input type="number" name="stock" id="prdStock" min="0" value="' + (p ? p.stock : 0) + '"></div>' +
        '<div class="field"><label for="prdReorder">Reorder level</label><input type="number" name="reorderLevel" id="prdReorder" min="0" value="' + (p ? p.reorderLevel : 5) + '"></div>' +
        '<div class="field"><label for="prdCost">Unit cost</label><input type="number" name="cost" id="prdCost" min="0" step="0.01" value="' + (p ? p.cost : 0) + '"></div>' +
        '<div class="field"><label for="prdPrice">Unit price</label><input type="number" name="price" id="prdPrice" min="0" step="0.01" value="' + (p ? p.price : 0) + '"></div>' +
      '</div><div class="modal-foot" style="margin:8px -22px -20px">' +
      '<button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + S.icon(p ? 'check' : 'plus') + (p ? 'Save changes' : 'Add product') + '</button></div></form>';
    var m = S.modal({ title: p ? 'Edit Product' : 'Add Product', subtitle: 'Track retail stock and reorder points.', body: body,
      onMount: function (el) { el.querySelector('#productForm')._modal = S.currentModal(); } });
    return m;
  };
  S.views = S.views || {};
  S.views.inventory = {
    title: 'Inventory', crumb: 'Products',
    render: function () {
      var rows = filteredProducts();
      var low = (S.data.products || []).filter(function (p) { return p.stock <= p.reorderLevel; }).length;
      var stockValue = S.sum(S.data.products, function (p) { return p.stock * p.cost; });
      var retailValue = S.sum(S.data.products, function (p) { return p.stock * p.price; });
      var kpis = '<div class="grid grid-3 mb-18">' +
        '<article class="card kpi-card"><div class="kpi-icon">' + S.icon('box') + '</div><div><div class="kpi-label">Products tracked</div><div class="kpi-value">' + (S.data.products || []).length + '</div><div class="kpi-meta">Across your retail range</div></div></article>' +
        '<article class="card kpi-card"><div class="kpi-icon orange">' + S.icon('alert') + '</div><div><div class="kpi-label">Low stock alerts</div><div class="kpi-value">' + low + '</div><div class="kpi-meta">At or below reorder level</div></div></article>' +
        '<article class="card kpi-card"><div class="kpi-icon green">' + S.icon('wallet') + '</div><div><div class="kpi-label">Stock value</div><div class="kpi-value">' + S.fmtMoney(stockValue, { compact: true }) + '</div><div class="kpi-meta">Retail potential ' + S.fmtMoney(retailValue, { compact: true }) + '</div></div></article></div>';
      var table = rows.length ? '<section class="card"><div class="card-body"><div class="table-wrap"><table class="data-table"><thead><tr><th>Product</th><th>Category</th><th>Stock</th><th>Cost</th><th>Price</th><th>Supplier</th><th class="text-right">Actions</th></tr></thead><tbody>' +
        rows.map(function (p) {
          var isLow = p.stock <= p.reorderLevel;
          return '<tr><td><div class="person-cell"><span class="cell-primary">' + S.esc(p.name) + '</span></div><span class="cell-sub">SKU ' + S.esc(p.sku || '—') + '</span></td>' +
            '<td>' + S.esc(p.category) + '</td>' +
            '<td><span class="stock-num">' + p.stock + (isLow ? ' <span class="badge badge-low">Low</span>' : '') + '</span><div class="stock-bar"><i class="' + (isLow ? 'low' : '') + '" style="width:' + S.clamp(p.stock / Math.max(p.reorderLevel * 2, 1) * 100, 4, 100) + '%"></i></div></td>' +
            '<td>' + S.fmtMoney(p.cost) + '</td><td class="cell-primary">' + S.fmtMoney(p.price) + '</td><td>' + S.esc(p.supplier || '—') + '</td>' +
            '<td><div class="actions"><button class="icon-btn sm" data-action="product-edit" data-id="' + p.id + '" title="Edit">' + S.icon('edit') + '</button>' +
            '<button class="icon-btn sm danger" data-action="product-delete" data-id="' + p.id + '" title="Delete">' + S.icon('trash') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div></div></section>' : S.empty('box', 'No products found', 'Add products to track your retail inventory.');
      return '<div class="page-intro"><div><h2>Inventory</h2><p>Keep your retail shelves stocked and profitable.</p></div>' +
        '<div class="page-actions"><button class="btn btn-primary" data-action="product-new">' + S.icon('plus') + ' Add product</button></div></div>' + kpis +
        '<div class="toolbar"><div class="search-box">' + S.icon('search') + '<input type="search" data-input="product-search" placeholder="Search products…" value="' + S.esc(S.ui.productQ) + '"></div><span class="filter-count">' + rows.length + ' product(s)</span></div>' + table;
    }
  };
  S.actions['product-new'] = function () { S.modals.productForm(); };
  S.actions['product-edit'] = function (el) { S.modals.productForm(el.getAttribute('data-id')); };
  S.actions['product-delete'] = function (el) {
    var p = S.get('products', el.getAttribute('data-id'));
    if (!p) return;
    S.confirm({ title: 'Delete product?', message: '<strong>' + S.esc(p.name) + '</strong> will be removed from inventory.', confirmText: 'Delete product' }).then(function (ok) {
      if (!ok) return;
      S.data.products = S.data.products.filter(function (x) { return x.id !== p.id; });
      S.store.save(); S.refresh(); S.toast('Product deleted.', 'warning');
    });
  };
  S.forms['product-form'] = function (form) {
    var fd = new FormData(form), id = fd.get('id');
    if (!String(fd.get('name') || '').trim()) return S.toast('Product name is required.', 'danger');
    var p = id ? S.get('products', id) : null;
    if (!p) { p = { id: S.uid('prd') }; S.data.products.push(p); }
    ['name', 'sku', 'category', 'supplier'].forEach(function (k) { p[k] = String(fd.get(k) || '').trim(); });
    ['stock', 'reorderLevel', 'cost', 'price'].forEach(function (k) { p[k] = Number(fd.get(k)) || 0; });
    S.store.save(); if (form._modal) form._modal.close(); S.refresh(); S.toast(id ? 'Product updated.' : 'Product added.');
  };
  S.inputs['product-search'] = function (el) { S.ui.productQ = el.value; S.refresh(); setTimeout(function () { var i = document.querySelector('[data-input="product-search"]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); };

  /* ================= EXPENSES ================= */
  S.ui.expenseQ = S.ui.expenseQ || '';
  S.modals.expenseForm = function (id) {
    var e = id ? S.get('expenses', id) : null;
    var cats = ['Supplies', 'Rent', 'Marketing', 'Equipment', 'Training', 'Utilities', 'Other'];
    var body = '<form data-form="expense-form" id="expenseForm">' +
      '<input type="hidden" name="id" value="' + (e ? S.esc(e.id) : '') + '">' +
      '<div class="form-grid">' +
        '<div class="field full"><label for="expTitle">Title *</label><input name="title" id="expTitle" required value="' + S.esc(e ? e.title : '') + '" placeholder="e.g. Product restock"></div>' +
        '<div class="field"><label for="expCat">Category</label><select name="category" id="expCat">' + cats.map(function (c) { return '<option' + (e && e.category === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label for="expAmount">Amount *</label><input type="number" name="amount" id="expAmount" min="0" step="0.01" required value="' + (e ? e.amount : 0) + '"></div>' +
        '<div class="field full"><label for="expDate">Date</label><input type="date" name="date" id="expDate" value="' + S.esc(e ? e.date : S.isoDate()) + '"></div>' +
        '<div class="field full"><label for="expNotes">Notes</label><textarea name="notes" id="expNotes">' + S.esc(e ? e.notes : '') + '</textarea></div>' +
      '</div><div class="modal-foot" style="margin:8px -22px -20px">' +
      '<button type="button" class="btn btn-ghost" data-action="modal-close">Cancel</button>' +
      '<button type="submit" class="btn btn-primary">' + S.icon(e ? 'check' : 'plus') + (e ? 'Save changes' : 'Add expense') + '</button></div></form>';
    var m = S.modal({ title: e ? 'Edit Expense' : 'Add Expense', subtitle: 'Record a business cost.', body: body,
      onMount: function (el) { el.querySelector('#expenseForm')._modal = S.currentModal(); } });
    return m;
  };
  S.views.expenses = {
    title: 'Expenses', crumb: 'Finance',
    render: function () {
      var rows = (S.data.expenses || []).slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
      var month = S.isoDate().slice(0, 7);
      var monthly = S.revenue(rows.filter(function (e) { return e.date.slice(0, 7) === month; }));
      var total = S.revenue(rows);
      var byCat = S.groupBy(rows, function (e) { return e.category; });
      var cats = Object.keys(byCat).map(function (k) {
        return { label: k, value: Math.round(S.revenue(byCat[k])), display: S.fmtMoney(S.revenue(byCat[k]), { compact: true }) };
      }).sort(function (a, b) { return b.value - a.value; });
      var table = rows.length ? '<section class="card"><div class="card-body"><div class="table-wrap"><table class="data-table"><thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Amount</th><th class="text-right">Actions</th></tr></thead><tbody>' +
        rows.map(function (e) {
          return '<tr><td><span class="cell-primary">' + S.esc(e.title) + '</span>' + (e.notes ? '<br><span class="cell-sub">' + S.esc(e.notes) + '</span>' : '') + '</td>' +
            '<td><span class="badge badge-category">' + S.esc(e.category) + '</span></td><td>' + S.fmtDate(e.date) + '</td>' +
            '<td class="neg cell-primary">' + S.fmtMoney(e.amount) + '</td>' +
            '<td><div class="actions"><button class="icon-btn sm" data-action="expense-edit" data-id="' + e.id + '" title="Edit">' + S.icon('edit') + '</button>' +
            '<button class="icon-btn sm danger" data-action="expense-delete" data-id="' + e.id + '" title="Delete">' + S.icon('trash') + '</button></div></td></tr>';
        }).join('') + '</tbody></table></div></div></section>' : S.empty('receipt', 'No expenses recorded', 'Track costs here to see your true profit.');
      return '<div class="page-intro"><div><h2>Expenses</h2><p>Track operating costs and protect your margins.</p></div>' +
        '<div class="page-actions"><button class="btn btn-primary" data-action="expense-new">' + S.icon('plus') + ' Add expense</button></div></div>' +
        '<div class="grid grid-2 mb-18"><div class="grid grid-2">' +
        '<article class="card kpi-card"><div class="kpi-icon orange">' + S.icon('banknote') + '</div><div><div class="kpi-label">This month</div><div class="kpi-value">' + S.fmtMoney(monthly, { compact: true }) + '</div><div class="kpi-meta">Expenses paid</div></div></article>' +
        '<article class="card kpi-card"><div class="kpi-icon burgundy">' + S.icon('receipt') + '</div><div><div class="kpi-label">All-time expenses</div><div class="kpi-value">' + S.fmtMoney(total, { compact: true }) + '</div><div class="kpi-meta">' + rows.length + ' records</div></div></article></div>' +
        '<section class="card"><div class="card-head"><h3>By category</h3></div><div class="card-body">' + (cats.length ? S.charts.bars(cats) : S.empty('chart', 'No data', '')) + '</div></section></div>' + table;
    }
  };
  S.actions['expense-new'] = function () { S.modals.expenseForm(); };
  S.actions['expense-edit'] = function (el) { S.modals.expenseForm(el.getAttribute('data-id')); };
  S.actions['expense-delete'] = function (el) {
    var e = S.get('expenses', el.getAttribute('data-id')); if (!e) return;
    S.confirm({ title: 'Delete expense?', message: '<strong>' + S.esc(e.title) + '</strong> will be removed from your records.', confirmText: 'Delete expense' }).then(function (ok) {
      if (!ok) return;
      S.data.expenses = S.data.expenses.filter(function (x) { return x.id !== e.id; });
      S.store.save(); S.refresh(); S.toast('Expense deleted.', 'warning');
    });
  };
  S.forms['expense-form'] = function (form) {
    var fd = new FormData(form), id = fd.get('id');
    if (!String(fd.get('title') || '').trim()) return S.toast('Title is required.', 'danger');
    var e = id ? S.get('expenses', id) : null;
    if (!e) { e = { id: S.uid('exp') }; S.data.expenses.push(e); }
    e.title = String(fd.get('title')).trim(); e.category = fd.get('category');
    e.amount = Number(fd.get('amount')) || 0; e.date = fd.get('date') || S.isoDate();
    e.notes = String(fd.get('notes') || '').trim();
    S.store.save(); if (form._modal) form._modal.close(); S.refresh(); S.toast(id ? 'Expense updated.' : 'Expense added.');
  };

  /* ================= REPORTS ================= */
  function reportDates() {
    var r = S.ui.reportRange;
    var days = r === '90d' ? 90 : r === '12m' ? 365 : 30;
    return { from: S.addDays(-days + 1), to: S.isoDate(), days: days };
  }
  S.views.reports = {
    title: 'Reports', crumb: 'Insights',
    render: function () {
      var d = reportDates();
      var tx = (S.data.transactions || []).filter(function (t) { return t.date >= d.from && t.date <= d.to; });
      var ex = (S.data.expenses || []).filter(function (e) { return e.date >= d.from && e.date <= d.to; });
      var ap = (S.data.appointments || []).filter(function (a) { return a.date >= d.from && a.date <= d.to; });
      var revenue = S.revenue(tx), expenses = S.revenue(ex), done = ap.filter(function (a) { return a.status === 'Completed'; }).length;
      var labels = [], values = [], i;
      if (S.ui.reportRange === '12m') {
        for (i = 11; i >= 0; i--) {
          var dt = S.parseDate(S.addMonths(-i)); var y = dt.getFullYear(), m = dt.getMonth();
          var start = S.isoDate(new Date(y, m, 1)), stop = S.isoDate(new Date(y, m + 1, 0));
          labels.push(dt.toLocaleDateString('en-US', { month: 'short' }));
          values.push(Math.round(S.revenue(tx.filter(function (t) { return t.date >= start && t.date <= stop; }))));
        }
      } else {
        var groups = S.groupBy(tx, function (t) { return t.date; });
        for (i = d.days - 1; i >= 0; i--) {
          var iso = S.addDays(-i);
          labels.push(S.parseDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
          values.push(Math.round(S.revenue(groups[iso] || [])));
        }
      }
      var byService = {}, byStaff = {}, byCustomer = {};
      ap.filter(function (a) { return a.status === 'Completed'; }).forEach(function (a) {
        var val = S.appointmentTotal(a);
        S.serviceNames(a).forEach(function (n) { byService[n] = (byService[n] || 0) + val / Math.max(1, S.serviceNames(a).length); });
        byStaff[S.staffName(a)] = (byStaff[S.staffName(a)] || 0) + val;
        byCustomer[S.customerName(a)] = (byCustomer[S.customerName(a)] || 0) + val;
      });
      function top(obj, n, money) {
        return Object.keys(obj).map(function (k) {
          return { label: k, value: Math.round(obj[k]), display: money ? S.fmtMoney(obj[k], { compact: true }) : S.num(obj[k]) };
        }).sort(function (a, b) { return b.value - a.value; }).slice(0, n);
      }
      return '<div class="page-intro"><div><h2>Business insights</h2><p>Revenue, costs and performance across your salon.</p></div>' +
        '<div class="page-actions"><div class="segmented">' + [['30d', '30 days'], ['90d', '90 days'], ['12m', '12 months']].map(function (r) {
          return '<button class="' + (S.ui.reportRange === r[0] ? 'active' : '') + '" data-action="report-range" data-range="' + r[0] + '">' + r[1] + '</button>';
        }).join('') + '</div><button class="btn btn-outline" data-action="report-export">' + S.icon('download') + ' Export</button></div></div>' +
        '<div class="grid grid-4 mb-18">' +
          '<article class="card kpi-card"><div class="kpi-icon">' + S.icon('wallet') + '</div><div><div class="kpi-label">Revenue</div><div class="kpi-value">' + S.fmtMoney(revenue, { compact: true }) + '</div><div class="kpi-meta">' + S.fmtDate(d.from) + ' – ' + S.fmtDate(d.to) + '</div></div></article>' +
          '<article class="card kpi-card"><div class="kpi-icon orange">' + S.icon('receipt') + '</div><div><div class="kpi-label">Expenses</div><div class="kpi-value">' + S.fmtMoney(expenses, { compact: true }) + '</div><div class="kpi-meta">Operating costs</div></div></article>' +
          '<article class="card kpi-card"><div class="kpi-icon green">' + S.icon('trending-up') + '</div><div><div class="kpi-label">Net profit</div><div class="kpi-value ' + (revenue - expenses >= 0 ? 'pos' : 'neg') + '">' + S.fmtMoney(revenue - expenses, { compact: true }) + '</div><div class="kpi-meta">Revenue minus expenses</div></div></article>' +
          '<article class="card kpi-card"><div class="kpi-icon burgundy">' + S.icon('calendar-check') + '</div><div><div class="kpi-label">Completed</div><div class="kpi-value">' + S.num(done) + '</div><div class="kpi-meta">Appointments served</div></div></article>' +
        '</div>' +
        '<section class="card mb-18"><div class="card-head"><h3>Revenue trend</h3><span class="badge badge-category">' + d.days + ' days</span></div><div class="card-body">' + S.charts.area(values, labels, { money: true }) + '</div></section>' +
        '<div class="grid grid-3">' +
          '<section class="card"><div class="card-head"><h3>Revenue by service</h3></div><div class="card-body">' + S.charts.bars(top(byService, 6, true)) + '</div></section>' +
          '<section class="card"><div class="card-head"><h3>Revenue by staff</h3></div><div class="card-body">' + S.charts.bars(top(byStaff, 6, true)) + '</div></section>' +
          '<section class="card"><div class="card-head"><h3>Top clients</h3></div><div class="card-body">' + S.charts.bars(top(byCustomer, 6, true)) + '</div></section>' +
        '</div>';
    }
  };
  S.actions['report-range'] = function (el) { S.ui.reportRange = el.getAttribute('data-range'); S.refresh(); };
  S.actions['report-export'] = function () {
    var d = reportDates();
    var rows = [['Type', 'Date', 'Detail', 'Amount']];
    (S.data.transactions || []).filter(function (t) { return t.date >= d.from && t.date <= d.to; }).forEach(function (t) { rows.push(['Income', t.date, t.customerName + ' · ' + t.method, t.total.toFixed(2)]); });
    (S.data.expenses || []).filter(function (e) { return e.date >= d.from && e.date <= d.to; }).forEach(function (e) { rows.push(['Expense', e.date, e.title + ' · ' + e.category, e.amount.toFixed(2)]); });
    S.download('royal-glamour-report-' + S.isoDate() + '.csv', S.toCSV(rows), 'text/csv');
    S.toast('Report exported.');
  };

  /* ================= SETTINGS ================= */
  S.views.settings = {
    title: 'Settings', crumb: 'System',
    render: function () {
      var d = S.data, size = 0;
      try { size = (localStorage.getItem('royal_glamour_salon_v1') || '').length; } catch (e) { }
      return '<div class="page-intro"><div><h2>Salon settings</h2><p>Your business profile, preferences and local data.</p></div></div>' +
        '<div class="grid grid-2">' +
        '<section class="card"><div class="card-head"><div><h3>Business profile</h3><p>Shown across the application</p></div></div><div class="card-body">' +
        '<form data-form="settings-form" id="settingsForm">' +
        '<div class="field"><label>Salon name</label><input name="salonName" value="' + S.esc(d.salon.name) + '" maxlength="60"></div>' +
        '<div class="field"><label>Tagline</label><input name="tagline" value="' + S.esc(d.salon.tagline) + '" maxlength="60"></div>' +
        '<div class="field"><label>Phone</label><input name="phone" value="' + S.esc(d.salon.phone) + '" maxlength="40"></div>' +
        '<div class="field"><label>Email</label><input type="email" name="email" value="' + S.esc(d.salon.email) + '" maxlength="100"></div>' +
        '<div class="field"><label>Address</label><input name="address" value="' + S.esc(d.salon.address) + '" maxlength="160"></div>' +
        '<div class="card-foot text-right"><button type="submit" class="btn btn-primary">' + S.icon('check') + ' Save profile</button></div></form></div></section>' +
        '<div class="stack">' +
        '<section class="card"><div class="card-head"><div><h3>Preferences</h3><p>Currency and billing defaults</p></div></div><div class="card-body">' +
        '<form data-form="preferences-form" id="preferencesForm">' +
        '<div class="form-grid"><div class="field"><label>Currency symbol</label><input name="currency" value="' + S.esc(d.settings.currency) + '" maxlength="4"></div>' +
        '<div class="field"><label>Tax rate (%)</label><input type="number" name="taxRate" min="0" max="50" step="0.5" value="' + S.esc(d.settings.taxRate) + '"></div></div>' +
        '<div class="field"><label>Appointment reminder (days)</label><input type="number" name="reminderDays" min="0" max="30" value="' + S.esc(d.settings.reminderDays) + '"></div>' +
        '<button type="submit" class="btn btn-outline">' + S.icon('check') + ' Save preferences</button></form></div></section>' +
        '<section class="card"><div class="card-head"><div><h3>Local data</h3><p>Stored privately in this browser</p></div></div><div class="card-body">' +
        '<div class="info-list mb-18"><div class="info-item"><span>Customers</span><strong>' + (d.customers || []).length + '</strong></div>' +
        '<div class="info-item"><span>Appointments</span><strong>' + (d.appointments || []).length + '</strong></div>' +
        '<div class="info-item"><span>Services</span><strong>' + (d.services || []).length + '</strong></div>' +
        '<div class="info-item"><span>Data size</span><strong>' + (size / 1024).toFixed(1) + ' KB</strong></div></div>' +
        '<div class="row wrap"><button class="btn btn-outline btn-sm" data-action="data-export">' + S.icon('download') + ' Backup JSON</button>' +
        '<label class="btn btn-outline btn-sm" style="margin:0">' + S.icon('upload') + ' Import JSON<input type="file" accept="application/json,.json" id="importFile" hidden data-change="data-import"></label>' +
        '<button class="btn btn-danger btn-sm" data-action="data-reset">' + S.icon('refresh') + ' Reset demo data</button></div>' +
        '<p class="hint mt-18">Everything stays on this device. Export a backup before clearing your browser data.</p>' +
        '</div></section></div></div></div>';
    }
  };
  S.forms = S.forms || {};
  S.forms['settings-form'] = function (form) {
    var fd = new FormData(form);
    ['name', 'tagline', 'phone', 'email', 'address'].forEach(function (k) { S.data.salon[k] = String(fd.get(k === 'name' ? 'salonName' : k) || '').trim(); });
    S.store.save(); S.refresh(); S.toast('Salon profile saved.');
  };
  S.forms['preferences-form'] = function (form) {
    var fd = new FormData(form);
    S.data.settings.currency = String(fd.get('currency') || '$').slice(0, 4);
    S.data.settings.taxRate = S.clamp(Number(fd.get('taxRate')) || 0, 0, 50);
    S.data.settings.reminderDays = S.clamp(Number(fd.get('reminderDays')) || 0, 0, 30);
    S.store.save(); S.refresh(); S.toast('Preferences saved.');
  };
  S.actions['data-export'] = function () {
    S.download('royal-glamour-backup-' + S.isoDate() + '.json', JSON.stringify(S.data, null, 2), 'application/json');
    S.toast('Backup downloaded.');
  };
  S.changes['data-import'] = function (el) {
    var file = el.files && el.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function (e) {
      try {
        var obj = JSON.parse(e.target.result);
        if (!obj || !Array.isArray(obj.appointments) || !Array.isArray(obj.customers)) throw new Error('Invalid backup');
        S.confirm({ title: 'Import backup?', message: 'This replaces all current data with the contents of the selected file.', confirmText: 'Import data' }).then(function (ok) {
          if (!ok) return;
          S.data = obj; S.store.normalize(); S.store.save(); S.refresh(); S.toast('Backup imported successfully.');
        });
      } catch (err) { S.toast('That file is not a valid Royal Glamour backup.', 'danger'); }
    };
    reader.readAsText(file);
  };
  S.actions['data-reset'] = function () {
    S.confirm({ title: 'Reset to demo data?', message: 'All your current records will be replaced by the original demo data. Export a backup first if you need to keep them.', confirmText: 'Reset everything' }).then(function (ok) {
      if (ok) { S.store.reset(); S.toast('Demo data restored.'); }
    });
  };
})(window.Salon = window.Salon || {});
