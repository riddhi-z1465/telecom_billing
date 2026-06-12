/**
 * storage.js — Local Storage Management for Telecom Billing System
 * Handles all CRUD operations and data persistence.
 */

const STORAGE_KEYS = {
  CUSTOMERS: 'tbs_customers',
  BILLS:     'tbs_bills',
  SETTINGS:  'tbs_settings',
  USER:      'tbs_user',
};

/* ── Generic helpers ── */
const Storage = {
  get(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch { return false; }
  },
  remove(key) { localStorage.removeItem(key); },
  clear()     { Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k)); },
};

/* ── Customers ── */
const CustomerStore = {
  getAll() {
    return Storage.get(STORAGE_KEYS.CUSTOMERS) || [];
  },
  save(customers) {
    return Storage.set(STORAGE_KEYS.CUSTOMERS, customers);
  },
  add(customer) {
    const list = this.getAll();
    list.push(customer);
    return this.save(list);
  },
  update(id, data) {
    const list = this.getAll();
    const idx  = list.findIndex(c => c.id === id);
    if (idx === -1) return false;
    list[idx] = { ...list[idx], ...data, updatedAt: new Date().toISOString() };
    return this.save(list);
  },
  delete(id) {
    const list = this.getAll().filter(c => c.id !== id);
    return this.save(list);
  },
  getById(id) {
    return this.getAll().find(c => c.id === id) || null;
  },
};

/* ── Bills ── */
const BillStore = {
  getAll() {
    return Storage.get(STORAGE_KEYS.BILLS) || [];
  },
  save(bills) {
    return Storage.set(STORAGE_KEYS.BILLS, bills);
  },
  add(bill) {
    const list = this.getAll();
    list.push(bill);
    return this.save(list);
  },
  update(id, data) {
    const list = this.getAll();
    const idx  = list.findIndex(b => b.id === id);
    if (idx === -1) return false;
    list[idx] = { ...list[idx], ...data };
    return this.save(list);
  },
  delete(id) {
    const list = this.getAll().filter(b => b.id !== id);
    return this.save(list);
  },
  getById(id) {
    return this.getAll().find(b => b.id === id) || null;
  },
};

/* ── Settings ── */
const SettingsStore = {
  defaults: {
    darkMode:       true,
    companyName:    'TelecomBill Pro',
    companyEmail:   'billing@telecombill.com',
    companyPhone:   '+91 98765 43210',
    companyAddress: '123 Tech Park, Mumbai, Maharashtra 400001',
    gstRate:        18,
  },
  get() {
    return { ...this.defaults, ...Storage.get(STORAGE_KEYS.SETTINGS) };
  },
  save(settings) {
    return Storage.set(STORAGE_KEYS.SETTINGS, settings);
  },
  update(patch) {
    const current = this.get();
    return this.save({ ...current, ...patch });
  },
};

/* ── ID Generators ── */
function generateCustomerId() {
  const customers = CustomerStore.getAll();
  const n = customers.length + 1;
  return `CUST-${String(n).padStart(4, '0')}`;
}

function generateBillId() {
  const bills = BillStore.getAll();
  const n     = bills.length + 1;
  const ts    = Date.now().toString(36).toUpperCase();
  return `BILL-${String(n).padStart(4, '0')}-${ts}`;
}

/* ── Seed Demo Data ── */
function seedDemoData() {
  if (CustomerStore.getAll().length > 0) return; // already seeded

  const plans = [
    { name: 'Basic',      cost: 299  },
    { name: 'Standard',   cost: 599  },
    { name: 'Premium',    cost: 999  },
    { name: 'Enterprise', cost: 1999 },
  ];

  const demoCustomers = [
    { id: 'CUST-0001', name: 'Aarav Sharma',    mobile: '9876543210', email: 'aarav@email.com',    address: 'Mumbai, Maharashtra',    plan: 'Premium',    status: 'Active', createdAt: '2024-01-15T10:00:00Z' },
    { id: 'CUST-0002', name: 'Priya Patel',     mobile: '9123456780', email: 'priya@email.com',    address: 'Ahmedabad, Gujarat',     plan: 'Standard',   status: 'Active', createdAt: '2024-02-10T09:30:00Z' },
    { id: 'CUST-0003', name: 'Rohan Mehta',     mobile: '9988776655', email: 'rohan@email.com',    address: 'Pune, Maharashtra',      plan: 'Basic',      status: 'Active', createdAt: '2024-03-01T11:00:00Z' },
    { id: 'CUST-0004', name: 'Sneha Reddy',     mobile: '9001234567', email: 'sneha@email.com',    address: 'Hyderabad, Telangana',   plan: 'Enterprise', status: 'Active', createdAt: '2024-03-20T08:00:00Z' },
    { id: 'CUST-0005', name: 'Vikram Singh',    mobile: '9754321098', email: 'vikram@email.com',   address: 'Delhi, NCR',             plan: 'Standard',   status: 'Active', createdAt: '2024-04-05T14:00:00Z' },
    { id: 'CUST-0006', name: 'Anjali Gupta',    mobile: '9632587410', email: 'anjali@email.com',   address: 'Jaipur, Rajasthan',      plan: 'Basic',      status: 'Inactive', createdAt: '2024-04-18T16:00:00Z' },
    { id: 'CUST-0007', name: 'Karan Joshi',     mobile: '9512345678', email: 'karan@email.com',    address: 'Bangalore, Karnataka',   plan: 'Premium',    status: 'Active', createdAt: '2024-05-02T10:30:00Z' },
    { id: 'CUST-0008', name: 'Meera Nair',      mobile: '9845612370', email: 'meera@email.com',    address: 'Chennai, Tamil Nadu',    plan: 'Standard',   status: 'Active', createdAt: '2024-05-25T09:00:00Z' },
  ];

  demoCustomers.forEach(c => CustomerStore.add(c));

  // Generate bills for demo
  const statuses   = ['Paid', 'Pending', 'Overdue'];
  const months     = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'];
  let   billNum    = 1;

  demoCustomers.slice(0, 6).forEach(c => {
    const planCost  = plans.find(p => p.name === c.plan)?.cost || 299;
    months.slice(0, 4).forEach((month, mi) => {
      const extraCall = Math.floor(Math.random() * 150);
      const extraData = Math.floor(Math.random() * 100);
      const roaming   = Math.random() > .6 ? Math.floor(Math.random() * 200) : 0;
      const sms       = Math.floor(Math.random() * 50);
      const subtotal  = planCost + extraCall + extraData + roaming + sms;
      const gstAmt    = +(subtotal * 0.18).toFixed(2);
      const total     = +(subtotal + gstAmt).toFixed(2);
      const statusIdx = mi === 0 ? 0 : Math.floor(Math.random() * statuses.length);

      BillStore.add({
        id:           `BILL-${String(billNum).padStart(4,'0')}-${Date.now().toString(36).toUpperCase().slice(-4)}`,
        customerId:   c.id,
        customerName: c.name,
        plan:         c.plan,
        planCost,
        extraCall,
        extraData,
        roaming,
        sms,
        subtotal,
        gstRate:      18,
        gstAmt,
        total,
        status:       statuses[statusIdx],
        billingMonth: month,
        date:         `${month}-${String(10 + mi).padStart(2,'0')}`,
        createdAt:    new Date(`${month}-${String(10+mi).padStart(2,'0')}T10:00:00Z`).toISOString(),
      });
      billNum++;
    });
  });
}

/* ── Export / Import ── */
function exportAllData() {
  const data = {
    exportedAt: new Date().toISOString(),
    customers:  CustomerStore.getAll(),
    bills:      BillStore.getAll(),
    settings:   SettingsStore.get(),
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `telecom_billing_export_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importAllData(jsonStr) {
  try {
    const data = JSON.parse(jsonStr);
    if (data.customers) Storage.set(STORAGE_KEYS.CUSTOMERS, data.customers);
    if (data.bills)     Storage.set(STORAGE_KEYS.BILLS, data.bills);
    if (data.settings)  Storage.set(STORAGE_KEYS.SETTINGS, data.settings);
    return { success: true, customers: (data.customers||[]).length, bills: (data.bills||[]).length };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/* ── Dashboard Statistics ── */
function getDashboardStats() {
  const customers = CustomerStore.getAll();
  const bills     = BillStore.getAll();
  const active    = customers.filter(c => c.status === 'Active').length;
  const revenue   = bills.filter(b => b.status === 'Paid').reduce((s, b) => s + b.total, 0);
  const pending   = bills.filter(b => b.status === 'Pending').reduce((s, b) => s + b.total, 0);

  return {
    totalCustomers: customers.length,
    activeCustomers: active,
    totalBills:      bills.length,
    totalRevenue:    revenue,
    pendingAmount:   pending,
    overdueCount:    bills.filter(b => b.status === 'Overdue').length,
  };
}

/* ── Monthly Revenue (for charts) ── */
function getMonthlyRevenue() {
  const bills = BillStore.getAll();
  const map   = {};
  bills.forEach(b => {
    const month = b.date ? b.date.slice(0,7) : b.createdAt.slice(0,7);
    if (!map[month]) map[month] = 0;
    if (b.status === 'Paid') map[month] += b.total;
  });
  const sorted = Object.keys(map).sort();
  return {
    labels: sorted.map(m => {
      const [y, mo] = m.split('-');
      return new Date(+y, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
    }),
    values: sorted.map(m => +map[m].toFixed(2)),
  };
}

function getCustomerGrowth() {
  const customers = CustomerStore.getAll();
  const map       = {};
  customers.forEach(c => {
    const m = c.createdAt?.slice(0,7) || '2024-01';
    if (!map[m]) map[m] = 0;
    map[m]++;
  });
  const sorted    = Object.keys(map).sort();
  let   cumulative = 0;
  return {
    labels: sorted.map(m => {
      const [y, mo] = m.split('-');
      return new Date(+y, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
    }),
    values: sorted.map(m => { cumulative += map[m]; return cumulative; }),
  };
}

function getRevenueDistribution() {
  const bills   = BillStore.getAll();
  const planMap = {};
  bills.filter(b => b.status === 'Paid').forEach(b => {
    if (!planMap[b.plan]) planMap[b.plan] = 0;
    planMap[b.plan] += b.total;
  });
  return {
    labels: Object.keys(planMap),
    values: Object.values(planMap).map(v => +v.toFixed(2)),
  };
}

function getBillsPerMonth() {
  const bills = BillStore.getAll();
  const map   = {};
  bills.forEach(b => {
    const month = b.date ? b.date.slice(0,7) : b.createdAt.slice(0,7);
    if (!map[month]) map[month] = 0;
    map[month]++;
  });
  const sorted = Object.keys(map).sort();
  return {
    labels: sorted.map(m => {
      const [y, mo] = m.split('-');
      return new Date(+y, +mo - 1).toLocaleString('default', { month: 'short', year: '2-digit' });
    }),
    values: sorted.map(m => map[m]),
  };
}
