/**
 * customers.js — Customer Management Logic
 */

let allCustomers = [];
let filteredCustomers = [];
let editingId = null;

const PLANS = [
  { name: 'Basic',      cost: 299  },
  { name: 'Standard',   cost: 599  },
  { name: 'Premium',    cost: 999  },
  { name: 'Enterprise', cost: 1999 },
];

/* ── Render customers table ── */
function renderCustomers(list) {
  const tbody = document.getElementById('customers-tbody');
  const empty = document.getElementById('customers-empty');
  const count = document.getElementById('customer-count');

  if (!tbody) return;

  if (count) count.textContent = list.length;

  if (list.length === 0) {
    tbody.innerHTML = '';
    if (empty) empty.classList.remove('hidden');
    return;
  }
  if (empty) empty.classList.add('hidden');

  tbody.innerHTML = list.map(c => `
    <tr data-id="${c.id}">
      <td class="td-mono">${c.id}</td>
      <td>
        <div class="d-flex align-center gap-1">
          <div class="user-avatar" style="width:32px;height:32px;font-size:.75rem">${c.name[0].toUpperCase()}</div>
          <div>
            <div class="td-primary">${escHtml(c.name)}</div>
            <div style="font-size:.75rem;color:var(--text-muted)">${escHtml(c.email)}</div>
          </div>
        </div>
      </td>
      <td>${escHtml(c.mobile)}</td>
      <td>${planBadge(c.plan)}</td>
      <td style="max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(c.address)}</td>
      <td>${statusBadge(c.status)}</td>
      <td>${formatDate(c.createdAt)}</td>
      <td>
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-secondary" onclick="editCustomer('${c.id}')" title="Edit">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteCustomer('${c.id}')" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
          <button class="btn btn-sm btn-info" onclick="viewCustomerBills('${c.id}')" title="Bills">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

/* ── Filter / Search ── */
function applyFilters() {
  const search = document.getElementById('customer-search')?.value?.toLowerCase() || '';
  const plan   = document.getElementById('filter-plan')?.value || '';
  const status = document.getElementById('filter-status')?.value || '';

  filteredCustomers = allCustomers.filter(c => {
    const matchSearch = !search || c.name.toLowerCase().includes(search) ||
      c.email.toLowerCase().includes(search) || c.mobile.includes(search) || c.id.toLowerCase().includes(search);
    const matchPlan   = !plan   || c.plan === plan;
    const matchStatus = !status || c.status === status;
    return matchSearch && matchPlan && matchStatus;
  });

  renderCustomers(filteredCustomers);
  updateDashboardMiniStats();
}

/* ── Mini dashboard stats on customers page ── */
function updateDashboardMiniStats() {
  const total    = allCustomers.length;
  const active   = allCustomers.filter(c => c.status === 'Active').length;
  const inactive = allCustomers.filter(c => c.status === 'Inactive').length;

  setText('stat-total-customers', total);
  setText('stat-active-customers', active);
  setText('stat-inactive-customers', inactive);
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ── Open Add Customer Modal ── */
function openAddCustomer() {
  editingId = null;
  document.getElementById('modal-title').textContent = 'Add New Customer';
  document.getElementById('customer-form').reset();
  document.getElementById('field-id').value = generateCustomerId();
  document.getElementById('field-status').value = 'Active';
  openModal('customer-modal');
}

/* ── Edit Customer ── */
function editCustomer(id) {
  const c = CustomerStore.getById(id);
  if (!c) return;
  editingId = id;
  document.getElementById('modal-title').textContent = 'Edit Customer';
  document.getElementById('field-id').value      = c.id;
  document.getElementById('field-name').value    = c.name;
  document.getElementById('field-mobile').value  = c.mobile;
  document.getElementById('field-email').value   = c.email;
  document.getElementById('field-address').value = c.address;
  document.getElementById('field-plan').value    = c.plan;
  document.getElementById('field-status').value  = c.status;
  openModal('customer-modal');
}

/* ── Delete Customer ── */
function deleteCustomer(id) {
  const c = CustomerStore.getById(id);
  if (!c) return;
  if (!confirm(`Delete customer "${c.name}"? This cannot be undone.`)) return;
  CustomerStore.delete(id);
  showToast(`Customer ${c.name} deleted.`, 'success');
  reload();
}

/* ── View Customer Bills ── */
function viewCustomerBills(id) {
  window.location.href = `history.html?customer=${id}`;
}

/* ── Save Customer (Add/Edit) ── */
function saveCustomer(e) {
  e.preventDefault();
  const name    = document.getElementById('field-name').value.trim();
  const mobile  = document.getElementById('field-mobile').value.trim();
  const email   = document.getElementById('field-email').value.trim();
  const address = document.getElementById('field-address').value.trim();
  const plan    = document.getElementById('field-plan').value;
  const status  = document.getElementById('field-status').value;

  // Validation
  if (!name)   return showToast('Customer name is required.', 'error');
  if (!/^[6-9]\d{9}$/.test(mobile)) return showToast('Enter a valid 10-digit mobile number.', 'error');
  if (!/\S+@\S+\.\S+/.test(email))  return showToast('Enter a valid email address.', 'error');
  if (!address) return showToast('Address is required.', 'error');
  if (!plan)    return showToast('Please select a plan.', 'error');

  if (editingId) {
    CustomerStore.update(editingId, { name, mobile, email, address, plan, status });
    showToast('Customer updated successfully!', 'success');
  } else {
    const id = generateCustomerId();
    CustomerStore.add({ id, name, mobile, email, address, plan, status, createdAt: new Date().toISOString() });
    showToast('Customer added successfully!', 'success');
  }

  closeModal('customer-modal');
  reload();
}

/* ── Reload data ── */
function reload() {
  allCustomers      = CustomerStore.getAll();
  filteredCustomers = [...allCustomers];
  applyFilters();
}

/* ── HTML escape ── */
function escHtml(str) {
  return String(str || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  initPage();
  seedDemoData();
  reload();

  document.getElementById('customer-search')?.addEventListener('input', applyFilters);
  document.getElementById('filter-plan')?.addEventListener('change', applyFilters);
  document.getElementById('filter-status')?.addEventListener('change', applyFilters);
  document.getElementById('btn-add-customer')?.addEventListener('click', openAddCustomer);
  document.getElementById('customer-form')?.addEventListener('submit', saveCustomer);

  makeSortable('customers-table');
});
