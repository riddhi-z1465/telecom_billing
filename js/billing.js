/**
 * billing.js — Bill Generation, History, and Invoice Logic
 */

const PLAN_COSTS = {
  Basic:      299,
  Standard:   599,
  Premium:    999,
  Enterprise: 1999,
};
const GST_RATE = 18;

/* ═══════════════════════════════════════
   BILLING MODULE (billing.html)
═══════════════════════════════════════ */

let selectedCustomer = null;

function initBillingPage() {
  initPage();
  seedDemoData();
  populateCustomerDropdown();
  attachBillingListeners();
  updateBillSummary();
  updateBillingPageStats();
}

function populateCustomerDropdown() {
  const sel = document.getElementById('field-customer');
  if (!sel) return;
  const customers = CustomerStore.getAll().filter(c => c.status === 'Active');
  sel.innerHTML = '<option value="">— Select Customer —</option>' +
    customers.map(c =>
      `<option value="${c.id}" data-plan="${c.plan}">${c.id} | ${escHtml(c.name)} (${c.plan})</option>`
    ).join('');
}

function attachBillingListeners() {
  const customerSel = document.getElementById('field-customer');
  customerSel?.addEventListener('change', function() {
    const opt = this.options[this.selectedIndex];
    const plan = opt?.dataset?.plan;
    selectedCustomer = CustomerStore.getById(this.value);
    if (plan && PLAN_COSTS[plan] !== undefined) {
      document.getElementById('field-plan-cost').value = PLAN_COSTS[plan];
    } else {
      document.getElementById('field-plan-cost').value = '';
    }
    updateBillSummary();
  });

  ['field-plan-cost','field-extra-call','field-extra-data','field-roaming','field-sms']
    .forEach(id => document.getElementById(id)?.addEventListener('input', updateBillSummary));

  document.getElementById('billing-form')?.addEventListener('submit', generateBill);
}

function getNum(id) {
  return parseFloat(document.getElementById(id)?.value || '0') || 0;
}

function updateBillSummary() {
  const planCost  = getNum('field-plan-cost');
  const extraCall = getNum('field-extra-call');
  const extraData = getNum('field-extra-data');
  const roaming   = getNum('field-roaming');
  const sms       = getNum('field-sms');

  const subtotal  = planCost + extraCall + extraData + roaming + sms;
  const gstAmt    = +(subtotal * GST_RATE / 100).toFixed(2);
  const total     = +(subtotal + gstAmt).toFixed(2);

  setText('summary-plan-cost',  formatCurrency(planCost));
  setText('summary-extra-call', formatCurrency(extraCall));
  setText('summary-extra-data', formatCurrency(extraData));
  setText('summary-roaming',    formatCurrency(roaming));
  setText('summary-sms',        formatCurrency(sms));
  setText('summary-subtotal',   formatCurrency(subtotal));
  setText('summary-gst',        `${formatCurrency(gstAmt)} (${GST_RATE}%)`);
  setText('summary-total',      formatCurrency(total));

  // Auto-fill bill ID preview
  const idPreview = document.getElementById('bill-id-preview');
  if (idPreview) idPreview.textContent = `Auto-generated on save`;
}

function generateBill(e) {
  e.preventDefault();
  const customerId = document.getElementById('field-customer').value;
  if (!customerId) return showToast('Please select a customer.', 'error');

  const customer  = CustomerStore.getById(customerId);
  if (!customer)  return showToast('Customer not found.', 'error');

  const planCost  = getNum('field-plan-cost');
  if (planCost <= 0) return showToast('Plan cost must be greater than 0.', 'error');

  const extraCall = getNum('field-extra-call');
  const extraData = getNum('field-extra-data');
  const roaming   = getNum('field-roaming');
  const sms       = getNum('field-sms');

  const subtotal  = planCost + extraCall + extraData + roaming + sms;
  const gstAmt    = +(subtotal * GST_RATE / 100).toFixed(2);
  const total     = +(subtotal + gstAmt).toFixed(2);
  const now       = new Date();

  const bill = {
    id:           generateBillId(),
    customerId,
    customerName: customer.name,
    plan:         customer.plan,
    planCost,
    extraCall,
    extraData,
    roaming,
    sms,
    subtotal,
    gstRate:      GST_RATE,
    gstAmt,
    total,
    status:       'Pending',
    date:         now.toISOString().slice(0,10),
    billingMonth: now.toISOString().slice(0,7),
    createdAt:    now.toISOString(),
  };

  BillStore.add(bill);
  showToast(`Bill ${bill.id} generated for ₹${total.toLocaleString('en-IN')}!`, 'success');

  // Reset form
  document.getElementById('billing-form').reset();
  selectedCustomer = null;
  updateBillSummary();
  updateBillingPageStats();

  // Prompt to view invoice
  setTimeout(() => {
    if (confirm('Bill generated! View the invoice?')) {
      window.location.href = `history.html`;
    }
  }, 400);
}

function updateBillingPageStats() {
  const bills   = BillStore.getAll();
  const today   = new Date().toISOString().slice(0,10);
  const todayBills = bills.filter(b => b.date === today);
  const todayRev   = todayBills.filter(b => b.status === 'Paid').reduce((s,b) => s + b.total, 0);
  const monthBills = bills.filter(b => b.date?.startsWith(new Date().toISOString().slice(0,7)));

  setText('stat-today-bills',  todayBills.length);
  setText('stat-month-bills',  monthBills.length);
  setText('stat-today-rev',    formatCurrency(todayRev));
  setText('stat-total-bills',  bills.length);
}

/* ═══════════════════════════════════════
   BILLING HISTORY (history.html)
═══════════════════════════════════════ */

let allBills = [];
let filteredBills = [];
let sortCol = 'date';
let sortAsc = false;

function initHistoryPage() {
  initPage();
  seedDemoData();
  loadBills();
  attachHistoryListeners();

  // Pre-filter by customer if URL param
  const params     = new URLSearchParams(window.location.search);
  const custFilter = params.get('customer');
  if (custFilter) {
    const sel = document.getElementById('filter-customer');
    if (sel) sel.value = custFilter;
    applyBillFilters();
  }
}

function loadBills() {
  allBills      = BillStore.getAll().sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
  filteredBills = [...allBills];

  // Populate customer filter dropdown
  const custSel = document.getElementById('filter-customer');
  if (custSel) {
    const names = [...new Set(allBills.map(b => b.customerName))].sort();
    custSel.innerHTML = '<option value="">All Customers</option>' +
      names.map(n => `<option value="${n}">${escHtml(n)}</option>`).join('');
  }

  renderBillsTable(filteredBills);
  updateHistoryStats();
}

function attachHistoryListeners() {
  document.getElementById('bill-search')?.addEventListener('input', applyBillFilters);
  document.getElementById('filter-customer')?.addEventListener('change', applyBillFilters);
  document.getElementById('filter-status')?.addEventListener('change', applyBillFilters);
  document.getElementById('filter-month')?.addEventListener('change', applyBillFilters);

  document.querySelectorAll('th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      sortAsc = (sortCol === col) ? !sortAsc : false;
      sortCol = col;
      applyBillFilters();
      updateSortIcons(th, sortAsc);
    });
  });
}

function updateSortIcons(activeTh, asc) {
  document.querySelectorAll('th[data-sort] .sort-icon').forEach(el => el.textContent = '↕');
  let icon = activeTh.querySelector('.sort-icon');
  if (!icon) { icon = document.createElement('span'); icon.className = 'sort-icon'; activeTh.appendChild(icon); }
  icon.textContent = asc ? '↑' : '↓';
}

function applyBillFilters() {
  const search = document.getElementById('bill-search')?.value?.toLowerCase() || '';
  const cust   = document.getElementById('filter-customer')?.value || '';
  const status = document.getElementById('filter-status')?.value || '';
  const month  = document.getElementById('filter-month')?.value || '';

  filteredBills = allBills.filter(b => {
    const matchSearch = !search || b.id.toLowerCase().includes(search) ||
      b.customerName.toLowerCase().includes(search);
    const matchCust   = !cust   || b.customerName === cust;
    const matchStatus = !status || b.status === status;
    const matchMonth  = !month  || b.billingMonth === month;
    return matchSearch && matchCust && matchStatus && matchMonth;
  });

  // Sort
  filteredBills.sort((a, b) => {
    let av = a[sortCol] ?? '', bv = b[sortCol] ?? '';
    const an = parseFloat(av), bn = parseFloat(bv);
    if (!isNaN(an) && !isNaN(bn)) return sortAsc ? an - bn : bn - an;
    return sortAsc ? String(av).localeCompare(String(bv)) : String(bv).localeCompare(String(av));
  });

  renderBillsTable(filteredBills);
  updateHistoryStats();
}

function renderBillsTable(bills) {
  const tbody = document.getElementById('bills-tbody');
  const empty = document.getElementById('bills-empty');
  const count = document.getElementById('bills-count');

  if (!tbody) return;
  if (count) count.textContent = bills.length;

  if (bills.length === 0) {
    tbody.innerHTML = '';
    if (empty) empty.classList.remove('hidden');
    return;
  }
  if (empty) empty.classList.add('hidden');

  tbody.innerHTML = bills.map(b => `
    <tr data-id="${b.id}">
      <td class="td-mono" style="font-size:.78rem">${b.id}</td>
      <td class="td-primary">${escHtml(b.customerName)}</td>
      <td>${formatDate(b.date)}</td>
      <td>${planBadge(b.plan)}</td>
      <td class="text-right">${formatCurrency(b.planCost)}</td>
      <td class="text-right" style="color:var(--warning)">${formatCurrency(b.gstAmt)}</td>
      <td class="text-right fw-bold" style="color:var(--primary-light)">${formatCurrency(b.total)}</td>
      <td>${statusBadge(b.status)}</td>
      <td>
        <div class="d-flex gap-1">
          <button class="btn btn-sm btn-primary" onclick="viewInvoice('${b.id}')" title="Invoice">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
          </button>
          <button class="btn btn-sm btn-secondary" onclick="changeStatus('${b.id}')" title="Change Status">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteBill('${b.id}')" title="Delete">
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function updateHistoryStats() {
  const paid    = filteredBills.filter(b => b.status === 'Paid');
  const pending = filteredBills.filter(b => b.status === 'Pending');
  const overdue = filteredBills.filter(b => b.status === 'Overdue');
  const revenue = paid.reduce((s,b) => s + b.total, 0);

  setText('stat-filtered-count', filteredBills.length);
  setText('stat-paid-count',     paid.length);
  setText('stat-pending-count',  pending.length);
  setText('stat-overdue-count',  overdue.length);
  setText('stat-filtered-rev',   formatCurrency(revenue));
}

function deleteBill(id) {
  if (!confirm('Delete this bill? This cannot be undone.')) return;
  BillStore.delete(id);
  showToast('Bill deleted.', 'success');
  loadBills();
}

function changeStatus(id) {
  const bill = BillStore.getById(id);
  if (!bill) return;
  const statuses = ['Pending', 'Paid', 'Overdue'];
  const next = statuses[(statuses.indexOf(bill.status) + 1) % statuses.length];
  BillStore.update(id, { status: next });
  showToast(`Status changed to ${next}.`, 'info');
  loadBills();
}

function viewInvoice(billId) {
  window.location.href = `invoice.html?id=${billId}`;
}

/* ═══════════════════════════════════════
   INVOICE PAGE (invoice.html)
═══════════════════════════════════════ */

function initInvoicePage() {
  initPage();
  const params = new URLSearchParams(window.location.search);
  const billId = params.get('id');
  if (!billId) { showToast('No bill ID provided.', 'error'); return; }

  const bill = BillStore.getById(billId);
  if (!bill)  { showToast('Bill not found.', 'error'); return; }

  const customer = CustomerStore.getById(bill.customerId);
  const settings = SettingsStore.get();
  renderInvoice(bill, customer, settings);

  document.getElementById('btn-print')?.addEventListener('click', () => window.print());
  document.getElementById('btn-download')?.addEventListener('click', () => downloadInvoice(bill, customer, settings));
  document.getElementById('btn-mark-paid')?.addEventListener('click', () => {
    BillStore.update(billId, { status: 'Paid' });
    showToast('Bill marked as Paid!', 'success');
    setTimeout(() => window.location.reload(), 800);
  });
}

function renderInvoice(bill, customer, settings) {
  const wrap = document.getElementById('invoice-wrap');
  if (!wrap) return;

  const isPaid = bill.status === 'Paid';
  const logoSVG = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/></svg>`;

  wrap.innerHTML = `
    <div class="invoice-paper" id="invoice-content">
      <!-- Header -->
      <div class="invoice-header">
        <div>
          <div class="invoice-company-logo">${logoSVG}</div>
          <div class="invoice-company-name">${escHtml(settings.companyName)}</div>
          <div class="invoice-company-sub">Professional Telecom Billing Solutions</div>
          <div class="invoice-company-sub" style="margin-top:.25rem">
            ${escHtml(settings.companyEmail)} | ${escHtml(settings.companyPhone)}
          </div>
          <div class="invoice-company-sub">${escHtml(settings.companyAddress)}</div>
        </div>
        <div class="invoice-meta">
          <div class="invoice-title">INVOICE</div>
          <div class="invoice-num" style="font-weight:700">#${bill.id}</div>
          <div class="invoice-date">Date: ${formatDate(bill.date)}</div>
          <div class="invoice-date">Due: ${formatDate(new Date(new Date(bill.date).getTime() + 15*86400000).toISOString())}</div>
          ${isPaid ? `<div class="invoice-status-stamp" style="margin-top:.75rem">PAID</div>` : ''}
        </div>
      </div>

      <hr class="invoice-divider">

      <!-- Bill To / From -->
      <div class="invoice-parties">
        <div>
          <div class="invoice-party-label">Bill To</div>
          <div class="invoice-party-name">${escHtml(customer?.name || bill.customerName)}</div>
          <div class="invoice-party-info">
            Customer ID: ${bill.customerId}<br>
            ${customer?.mobile ? `Mobile: ${customer.mobile}<br>` : ''}
            ${customer?.email  ? `Email: ${customer.email}<br>` : ''}
            ${customer?.address ? customer.address : ''}
          </div>
        </div>
        <div>
          <div class="invoice-party-label">Billing Period</div>
          <div class="invoice-party-name">${bill.billingMonth || bill.date?.slice(0,7)}</div>
          <div class="invoice-party-info">
            Plan: <strong>${bill.plan}</strong><br>
            Status: <strong style="color:${bill.status==='Paid'?'#10B981':bill.status==='Overdue'?'#EF4444':'#F59E0B'}">${bill.status}</strong><br>
            Generated: ${formatDateTime(bill.createdAt)}
          </div>
        </div>
      </div>

      <hr class="invoice-divider">

      <!-- Charges Table -->
      <table class="invoice-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Description</th>
            <th style="text-align:right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td><strong>${bill.plan} Plan</strong> — Monthly Subscription</td>
            <td style="text-align:right">₹${bill.planCost.toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>
          ${bill.extraCall > 0 ? `
          <tr>
            <td>2</td>
            <td>Extra Call Charges</td>
            <td style="text-align:right">₹${bill.extraCall.toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>` : ''}
          ${bill.extraData > 0 ? `
          <tr>
            <td>${bill.extraCall > 0 ? 3 : 2}</td>
            <td>Extra Data Charges</td>
            <td style="text-align:right">₹${bill.extraData.toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>` : ''}
          ${bill.roaming > 0 ? `
          <tr>
            <td>${2 + (bill.extraCall>0?1:0) + (bill.extraData>0?1:0)}</td>
            <td>Roaming Charges</td>
            <td style="text-align:right">₹${bill.roaming.toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>` : ''}
          ${bill.sms > 0 ? `
          <tr>
            <td>${2 + (bill.extraCall>0?1:0) + (bill.extraData>0?1:0) + (bill.roaming>0?1:0)}</td>
            <td>SMS Charges</td>
            <td style="text-align:right">₹${bill.sms.toLocaleString('en-IN', {minimumFractionDigits:2})}</td>
          </tr>` : ''}
        </tbody>
      </table>

      <!-- Totals -->
      <div class="invoice-totals">
        <div class="invoice-total-row">
          <span class="invoice-total-label">Subtotal</span>
          <span class="invoice-total-value">₹${bill.subtotal.toLocaleString('en-IN', {minimumFractionDigits:2})}</span>
        </div>
        <div class="invoice-total-row gst">
          <span class="invoice-total-label">GST (${bill.gstRate}%)</span>
          <span class="invoice-total-value" style="color:#F59E0B">₹${bill.gstAmt.toLocaleString('en-IN', {minimumFractionDigits:2})}</span>
        </div>
        <div class="invoice-total-row">
          <span class="invoice-total-label">Total Amount</span>
          <span class="invoice-total-value">₹${bill.total.toLocaleString('en-IN', {minimumFractionDigits:2})}</span>
        </div>
      </div>

      <div class="invoice-footer">
        <p>Thank you for choosing ${escHtml(settings.companyName)}. For billing queries, contact us at ${escHtml(settings.companyEmail)}</p>
        <p style="margin-top:.5rem">This is a computer-generated invoice and does not require a signature.</p>
        <p style="margin-top:.5rem;font-size:.72rem;color:#CBD5E1">GSTIN: 27AAPFU0939F1ZV | CIN: L64200MH2024PLC123456</p>
      </div>
    </div>
  `;
}

function downloadInvoice(bill, customer, settings) {
  // Use browser print with styles for PDF save
  const style = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap');
      body { font-family: 'Inter', sans-serif; background:#fff; margin:0; padding:2rem; }
      .invoice-paper { max-width:800px; margin:0 auto; }
      ${document.querySelector('link[href*="style.css"]')?.sheet?.cssText || ''}
    </style>
  `;
  const content = document.getElementById('invoice-content')?.outerHTML || '';
  const win     = window.open('', '_blank', 'width=900,height=700');
  win.document.write(`<!DOCTYPE html><html><head><title>Invoice ${bill.id}</title>${style}</head><body>${content}</body></html>`);
  win.document.close();
  setTimeout(() => { win.print(); }, 800);
}

/* ── Helpers shared ── */
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
function escHtml(str) {
  return String(str || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
