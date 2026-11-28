/* Royal Glamour — core data layer, utilities and demo seed. No dependencies. */
(function (S) {
  'use strict';

  var STORAGE_KEY = 'royal_glamour_salon_v1';

  S.ui = {};

  S.STATUS = ['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'No Show'];
  S.CATEGORIES = [
    'Hair Care', 'Hair Styling', 'Hair Coloring', 'Skin Care', 'Facial',
    'Bridal Makeup', 'Makeup', 'Manicure', 'Pedicure', 'Spa', 'Waxing', 'Threading'
  ];
  S.TIMES = (function () {
    var out = [];
    for (var h = 9; h <= 19; h++) {
      out.push(String(h).padStart(2, '0') + ':00');
      if (h < 19) out.push(String(h).padStart(2, '0') + ':30');
    }
    return out;
  })();

  S.CATEGORY_ART = {
    'Hair Care': { icon: 'droplet', tone: 'rose' },
    'Hair Styling': { icon: 'scissors', tone: 'gold' },
    'Hair Coloring': { icon: 'palette', tone: 'plum' },
    'Skin Care': { icon: 'leaf', tone: 'sage' },
    'Facial': { icon: 'sparkles', tone: 'rose' },
    'Bridal Makeup': { icon: 'crown', tone: 'gold' },
    'Makeup': { icon: 'brush', tone: 'plum' },
    'Manicure': { icon: 'heart', tone: 'rose' },
    'Pedicure': { icon: 'flower', tone: 'sage' },
    'Spa': { icon: 'sun', tone: 'gold' },
    'Waxing': { icon: 'zap', tone: 'plum' },
    'Threading': { icon: 'star', tone: 'sage' }
  };

  S.AVATAR_COLORS = ['#641C32', '#C5A46D', '#368568', '#8C6A9C', '#B06A5C', '#4E7185', '#A87C3F', '#6E6175'];

  /* ---------- date & number helpers ---------- */
  S.isoDate = function (d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  S.parseDate = function (iso) {
    if (!iso) return new Date();
    var p = String(iso).slice(0, 10).split('-').map(Number);
    return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  };
  S.addDays = function (n, base) {
    var d = S.parseDate(base || S.isoDate());
    d.setDate(d.getDate() + n);
    return S.isoDate(d);
  };
  S.addMonths = function (n, base) {
    var d = S.parseDate(base || S.isoDate());
    d.setMonth(d.getMonth() + n);
    return S.isoDate(d);
  };
  S.fmtDate = function (iso, opts) {
    if (!iso) return '—';
    return S.parseDate(iso).toLocaleDateString('en-US', opts || { month: 'short', day: 'numeric', year: 'numeric' });
  };
  S.fmtTime = function (t) {
    if (!t) return '—';
    var p = t.split(':').map(Number), h = p[0], m = p[1] || 0;
    return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + ' ' + (h < 12 ? 'AM' : 'PM');
  };
  S.fmtMoney = function (n, opts) {
    var v = Number(n) || 0;
    var sym = (S.data && S.data.settings && S.data.settings.currency) || '$';
    return sym + v.toLocaleString('en-US', (opts || {}).compact
      ? { minimumFractionDigits: 0, maximumFractionDigits: 1, notation: 'compact' }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  S.num = function (n) { return (Number(n) || 0).toLocaleString('en-US'); };
  S.esc = function (v) {
    return String(v === null || v === undefined ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  S.uid = function (prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  };
  S.initials = function (name) {
    return String(name || '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();
  };
  S.clamp = function (n, lo, hi) { return Math.max(lo, Math.min(hi, n)); };
  S.sum = function (arr, fn) { return (arr || []).reduce(function (a, b) { return a + (fn ? fn(b) : Number(b) || 0); }, 0); };
  S.groupBy = function (arr, fn) {
    return (arr || []).reduce(function (o, item) {
      var k = fn(item); (o[k] = o[k] || []).push(item); return o;
    }, {});
  };

  /* ---------- lookups & derived values ---------- */
  S.get = function (collection, id) {
    return (S.data[collection] || []).find(function (x) { return x.id === id; }) || null;
  };
  S.customerName = function (a) { return a && (a.customerName || (S.get('customers', a.customerId) || {}).name) || 'Former client'; };
  S.staffName = function (a) { return a && (a.staffName || (S.get('staff', a.staffId) || {}).name) || 'Unassigned'; };
  S.serviceNames = function (a) {
    if (!a) return [];
    if (a.serviceNames && a.serviceNames.length) return a.serviceNames;
    return (a.serviceIds || []).map(function (id) { return (S.get('services', id) || {}).name; }).filter(Boolean);
  };
  S.appointmentTotal = function (a) {
    return S.sum(S.serviceNames(a).map(function (name) {
      var s = (S.data.services || []).find(function (x) { return x.name === name; });
      if (!s) return 0;
      return Math.max(0, Number(s.price) * (1 - (Number(s.discount) || 0) / 100));
    }));
  };
  S.appointmentDuration = function (a) {
    return S.sum(S.serviceNames(a).map(function (name) {
      var s = (S.data.services || []).find(function (x) { return x.name === name; });
      return s ? Number(s.duration) || 0 : 0;
    }));
  };
  S.isPaid = function (appointmentId) {
    return (S.data.transactions || []).some(function (t) { return t.appointmentId === appointmentId; });
  };
  S.revenue = function (list) { return S.sum(list || S.data.transactions, function (t) { return Number(t.total) || 0; }); };

  /* ---------- persistence ---------- */
  S.store = {
    load: function () {
      var raw = null;
      try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { /* private mode */ }
      if (raw) {
        try {
          S.data = JSON.parse(raw);
          this.normalize();
          return S.data;
        } catch (e) { /* fall through to seed */ }
      }
      S.data = S.seed();
      this.save();
      return S.data;
    },
    normalize: function () {
      var defaults = {
        salon: { name: 'Royal Glamour', tagline: 'Salon & Spa Suite', phone: '+1 (555) 018-8822', email: 'hello@royalglamour.com', address: '128 Avenue of Elegance, Suite 4' },
        settings: { currency: '$', taxRate: 0, reminderDays: 2 }
      };
      S.data.salon = Object.assign({}, defaults.salon, S.data.salon || {});
      S.data.settings = Object.assign({}, defaults.settings, S.data.settings || {});
      ['customers', 'services', 'staff', 'appointments', 'transactions', 'expenses', 'products'].forEach(function (k) {
        if (!Array.isArray(S.data[k])) S.data[k] = [];
      });
    },
    save: function () {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S.data)); }
      catch (e) { if (S.toast) S.toast('Storage is full — try removing large service images.', 'danger'); }
    },
    reset: function () {
      S.data = S.seed(); this.save();
      if (S.refresh) S.refresh();
    }
  };

  /* ---------- demo seed ---------- */
  S.seed = function () {
    var T = S.isoDate();
    var services = [
      ['Signature Haircut & Style', 'Hair Styling', 75, 45, 0, 'A precision cut finished with a flawless blow-dry.'],
      ['Luxury Hair Spa', 'Hair Care', 110, 75, 10, 'Deep conditioning ritual with warm oil therapy.'],
      ['Balayage Highlights', 'Hair Coloring', 240, 120, 0, 'Sun-kissed, hand-painted dimension for natural movement.'],
      ['Classic Root Touch-Up', 'Hair Coloring', 120, 75, 0, 'Seamless root coverage with professional colour.'],
      ['Rose Radiance Facial', 'Facial', 140, 60, 15, 'Brightening facial with rose extract and jade massage.'],
      ['Hydrating Skin Ritual', 'Skin Care', 95, 50, 0, 'Restores moisture and calm to tired skin.'],
      ['Bridal Glamour Package', 'Bridal Makeup', 380, 150, 0, 'Trial + wedding day makeup with luxury lashes.'],
      ['Event Makeup', 'Makeup', 130, 60, 0, 'Camera-ready makeup for every special occasion.'],
      ['Gel Manicure', 'Manicure', 65, 45, 5, 'Long-lasting gel polish with cuticle care.'],
      ['Spa Pedicure Deluxe', 'Pedicure', 85, 60, 0, 'Soaking, scrub, mask and polish in one indulgent ritual.'],
      ['Aromatherapy Massage', 'Spa', 160, 90, 0, 'Full-body massage with a custom essential oil blend.'],
      ['Precision Threading', 'Threading', 35, 20, 0, 'Clean, defined brows with minimal irritation.'],
      ['Full Leg Waxing', 'Waxing', 90, 45, 0, 'Smooth, long-lasting results with premium wax.']
    ].map(function (r, i) {
      return { id: 'svc_' + (i + 1), name: r[0], category: r[1], price: r[2], duration: r[3], discount: r[4], description: r[5], image: '', active: true, createdAt: S.addDays(-180 + i) };
    });

    var customerSeed = [
      ['Olivia Bennett', '+1 (555) 201-0147', 'olivia.bennett@example.com', 'Female', '1990-04-18', '22 Rosewood Lane', 'Prefers warm blonde tones.'],
      ['Sophia Martinez', '+1 (555) 201-0192', 'sophia.m@example.com', 'Female', '1988-11-02', '9 Lavender Court', 'Sensitive skin — use fragrance-free products.'],
      ['Ava Thompson', '+1 (555) 201-0233', 'ava.t@example.com', 'Female', '1995-07-25', '41 Pearl Street', 'Regular gel manicure every 3 weeks.'],
      ['Isabella Reed', '+1 (555) 201-0318', 'isabella.reed@example.com', 'Female', '1984-02-14', '18 Velvet Row', 'Bridal client — September booking.'],
      ['Mia Chen', '+1 (555) 201-0402', 'mia.chen@example.com', 'Female', '1993-09-30', '7 Orchid Drive', 'Loves rose facials.'],
      ['Emma Wilson', '+1 (555) 201-0477', 'emma.w@example.com', 'Female', '1991-05-11', '33 Camellia Blvd', ''],
      ['Charlotte Davis', '+1 (555) 201-0560', 'charlotte.d@example.com', 'Female', '1987-12-08', '5 Magnolia Place', 'Prefers evening appointments.'],
      ['Amelia Foster', '+1 (555) 201-0611', 'amelia.foster@example.com', 'Female', '1996-03-22', '61 Ivy Lane', ''],
      ['Harper Hughes', '+1 (555) 201-0734', 'harper.h@example.com', 'Female', '1989-08-05', '14 Jasmine Way', 'Allergic to almond oil.'],
      ['Evelyn Brooks', '+1 (555) 201-0809', 'evelyn.b@example.com', 'Female', '1982-01-27', '28 Marble Arch', 'VIP client.'],
      ['Lily Carter', '+1 (555) 201-0891', 'lily.carter@example.com', 'Female', '1998-06-19', '3 Garden Walk', ''],
      ['Nora Hayes', '+1 (555) 201-0945', 'nora.hayes@example.com', 'Female', '1992-10-13', '77 Amber Street', 'Interested in balayage.'],
      ['Zoe Mitchell', '+1 (555) 201-1002', 'zoe.m@example.com', 'Female', '1997-02-28', '12 Lilac Close', ''],
      ['Grace Palmer', '+1 (555) 201-1120', 'grace.palmer@example.com', 'Female', '1986-07-17', '49 Sable Road', 'Monthly facial membership.']
    ];
    var customers = customerSeed.map(function (r, i) {
      return { id: 'cus_' + (i + 1), name: r[0], phone: r[1], email: r[2], gender: r[3], dob: r[4], address: r[5], notes: r[6], createdAt: S.addDays(-260 + i * 9) };
    });

    var staffSeed = [
      ['Amelia Grace', 'Senior Stylist', 'Haircut, Balayage, Bridal', '+1 (555) 310-0112', 'amelia@royalglamour.com', '2019-03-11', 5200, '#641C32'],
      ['Sofia Laurent', 'Colour Specialist', 'Hair Coloring, Highlights', '+1 (555) 310-0178', 'sofia@royalglamour.com', '2020-06-01', 4800, '#C5A46D'],
      ['Isla Montgomery', 'Esthetician', 'Facial, Skin Care, Waxing', '+1 (555) 310-0245', 'isla@royalglamour.com', '2021-01-18', 4200, '#368568'],
      ['Chloe Parker', 'Makeup Artist', 'Bridal Makeup, Event Makeup', '+1 (555) 310-0330', 'chloe@royalglamour.com', '2021-09-07', 4400, '#8C6A9C'],
      ['Maya Roberts', 'Nail Technician', 'Manicure, Pedicure', '+1 (555) 310-0411', 'maya@royalglamour.com', '2022-04-25', 3600, '#B06A5C'],
      ['Elena Rossi', 'Spa Therapist', 'Massage, Spa, Threading', '+1 (555) 310-0567', 'elena@royalglamour.com', '2020-11-15', 4000, '#4E7185']
    ];
    var staff = staffSeed.map(function (r, i) {
      return { id: 'stf_' + (i + 1), name: r[0], designation: r[1], specialization: r[2], phone: r[3], email: r[4], joiningDate: r[5], salary: r[6], color: r[7], active: i !== 5, createdAt: S.addDays(-400 + i * 20) };
    });

    function netPrice(s) { return Math.max(0, Number(s.price) * (1 - (Number(s.discount) || 0) / 100)); }

    var appointments = [], transactions = [];
    var statusesPast = ['Completed', 'Completed', 'Completed', 'Completed', 'Cancelled', 'Completed', 'No Show', 'Completed'];
    for (var i = 0; i < 42; i++) {
      var offset = -24 + i;
      var date = S.addDays(offset);
      var c = customers[i % customers.length];
      var s1 = services[i % services.length];
      var s2 = (i % 5 === 0) ? services[(i + 3) % services.length] : null;
      var st = staff[i % staff.length];
      var time = S.TIMES[(i * 3) % S.TIMES.length];
      var status;
      if (offset < 0) status = statusesPast[i % statusesPast.length];
      else if (offset === 0) status = ['Confirmed', 'Pending', 'In Progress', 'Completed', 'Confirmed', 'Pending'][i % 6];
      else status = (i % 3 === 0) ? 'Pending' : 'Confirmed';
      var svcIds = [s1.id]; if (s2) svcIds.push(s2.id);
      var a = {
        id: 'apt_' + (i + 1), customerId: c.id, customerName: c.name,
        serviceIds: svcIds, serviceNames: [s1.name].concat(s2 ? [s2.name] : []),
        staffId: st.id, staffName: st.name, date: date, time: time, status: status,
        notes: i % 7 === 0 ? 'Please arrive 10 minutes early.' : '',
        createdAt: S.addDays(offset - 3), completedAt: status === 'Completed' ? date : null
      };
      appointments.push(a);
      if (status === 'Completed') {
        var gross = netPrice(s1) + (s2 ? netPrice(s2) : 0);
        var tax = Math.round(gross * 0.08 * 100) / 100;
        transactions.push({
          id: 'txn_' + (i + 1), appointmentId: a.id, customerId: c.id, customerName: c.name,
          subtotal: gross, discount: 0, tax: tax, total: gross + tax,
          method: ['Card', 'Cash', 'Card', 'UPI'][i % 4], date: date, createdAt: date + 'T' + time + ':00'
        });
      }
    }
    appointments.push({
      id: 'apt_today_1', customerId: customers[3].id, customerName: customers[3].name,
      serviceIds: [services[6].id], serviceNames: [services[6].name], staffId: staff[3].id, staffName: staff[3].name,
      date: T, time: '11:30', status: 'Confirmed', notes: 'Final fitting after trial.', createdAt: S.addDays(-12)
    });
    appointments.push({
      id: 'apt_today_2', customerId: customers[9].id, customerName: customers[9].name,
      serviceIds: [services[2].id, services[4].id], serviceNames: [services[2].name, services[4].name],
      staffId: staff[1].id, staffName: staff[1].name, date: T, time: '15:00', status: 'Pending', notes: '', createdAt: S.addDays(-2)
    });
    [
      [customers[4], services[4], staff[2], '10:00', 'Card'],
      [customers[7], services[8], staff[4], '12:30', 'Cash'],
      [customers[11], services[11], staff[5], '16:30', 'Card']
    ].forEach(function (r, i) {
      var a = {
        id: 'apt_today_done_' + (i + 1), customerId: r[0].id, customerName: r[0].name,
        serviceIds: [r[1].id], serviceNames: [r[1].name], staffId: r[2].id, staffName: r[2].name,
        date: T, time: r[3], status: 'Completed', notes: '', createdAt: S.addDays(-4), completedAt: T
      };
      appointments.push(a);
      var gross = netPrice(r[1]);
      var tax = Math.round(gross * 0.08 * 100) / 100;
      transactions.push({
        id: 'txn_today_' + (i + 1), appointmentId: a.id, customerId: r[0].id, customerName: r[0].name,
        subtotal: gross, discount: 0, tax: tax, total: gross + tax,
        method: r[4], date: T, createdAt: T + 'T' + r[3] + ':00'
      });
    });

    var expenses = [
      ['Professional product restock', 'Supplies', 420, -3], ['Monthly studio rent', 'Rent', 1800, -12],
      ['Social media campaign', 'Marketing', 260, -6], ['Equipment maintenance', 'Equipment', 145, -18],
      ['Staff training workshop', 'Training', 300, -9]
    ].map(function (r, i) {
      return { id: 'exp_' + (i + 1), title: r[0], category: r[1], amount: r[2], date: S.addDays(r[3]), notes: '', createdAt: S.addDays(r[3]) };
    });

    var products = [
      ['Rose Hydrating Serum', 'SK-104', 'Skin Care', 18, 6, 14, 38, 'Lumière Cosmetics'],
      ['Argan Repair Oil', 'HC-220', 'Hair Care', 24, 8, 17, 46, 'Botanica Pro'],
      ['Gel Polish — Ruby', 'NA-318', 'Manicure', 32, 10, 6, 18, 'Velvet Nails'],
      ['Balayage Lightener', 'CL-091', 'Hair Coloring', 11, 4, 22, 58, 'Chroma Labs'],
      ['Luxury Massage Candle', 'SP-076', 'Spa', 15, 5, 12, 34, 'Aroma Heritage'],
      ['Facial Mask — Charcoal', 'SK-141', 'Skin Care', 7, 8, 9, 26, 'Lumière Cosmetics'],
      ['Wax Strips — Premium', 'WX-055', 'Waxing', 41, 12, 5, 16, 'Silk Smooth'],
      ['Lash Adhesive', 'MK-204', 'Makeup', 9, 6, 8, 24, 'Glamour Lab']
    ].map(function (r, i) {
      return { id: 'prd_' + (i + 1), name: r[0], sku: r[1], category: r[2], stock: r[3], reorderLevel: r[4], cost: r[5], price: r[6], supplier: r[7] };
    });

    return {
      version: 1,
      salon: { name: 'Royal Glamour', tagline: 'Salon & Spa Suite', phone: '+1 (555) 018-8822', email: 'hello@royalglamour.com', address: '128 Avenue of Elegance, Suite 4' },
      settings: { currency: '$', taxRate: 8, reminderDays: 2 },
      customers: customers, services: services, staff: staff, appointments: appointments,
      transactions: transactions, expenses: expenses, products: products
    };
  };

  /* ---------- tiny event helper ---------- */
  S.on = function (evt, fn) { (S._events = S._events || {})[evt] = (S._events[evt] || []).concat(fn); };
  S.emit = function (evt, payload) { ((S._events || {})[evt] || []).forEach(function (fn) { fn(payload); }); };

})(window.Salon = window.Salon || {});
