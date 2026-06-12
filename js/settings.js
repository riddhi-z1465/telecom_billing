/**
 * settings.js — Settings, Theme, Data Management
 */

function initSettingsPage() {
  initPage();
  seedDemoData();
  loadSettings();
  attachSettingsListeners();
  updateStorageStats();
}

function loadSettings() {
  const s = SettingsStore.get();

  // Dark mode toggle
  const toggle = document.getElementById('theme-toggle');
  if (toggle) toggle.checked = s.darkMode;

  // Company fields
  setVal('setting-company-name',    s.companyName);
  setVal('setting-company-email',   s.companyEmail);
  setVal('setting-company-phone',   s.companyPhone);
  setVal('setting-company-address', s.companyAddress);
  setVal('setting-gst-rate',        s.gstRate);
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val ?? '';
}

function attachSettingsListeners() {
  // Theme toggle
  document.getElementById('theme-toggle')?.addEventListener('change', function() {
    SettingsStore.update({ darkMode: this.checked });
    applyTheme();
    showToast(this.checked ? 'Dark mode enabled' : 'Light mode enabled', 'info');
  });

  // Save company settings
  document.getElementById('btn-save-company')?.addEventListener('click', () => {
    SettingsStore.update({
      companyName:    document.getElementById('setting-company-name')?.value?.trim(),
      companyEmail:   document.getElementById('setting-company-email')?.value?.trim(),
      companyPhone:   document.getElementById('setting-company-phone')?.value?.trim(),
      companyAddress: document.getElementById('setting-company-address')?.value?.trim(),
      gstRate:        parseFloat(document.getElementById('setting-gst-rate')?.value) || 18,
    });
    showToast('Company settings saved!', 'success');
  });

  // Export
  document.getElementById('btn-export')?.addEventListener('click', () => {
    exportAllData();
    showToast('Data exported successfully!', 'success');
  });

  // Import
  document.getElementById('btn-import')?.addEventListener('click', () => {
    document.getElementById('import-file-input')?.click();
  });
  document.getElementById('import-file-input')?.addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = importAllData(ev.target.result);
      if (result.success) {
        showToast(`Imported ${result.customers} customers, ${result.bills} bills.`, 'success');
        setTimeout(() => window.location.reload(), 1200);
      } else {
        showToast(`Import failed: ${result.error}`, 'error');
      }
    };
    reader.readAsText(file);
    this.value = '';
  });

  // Clear data
  document.getElementById('btn-clear-data')?.addEventListener('click', () => {
    if (confirm('⚠️ This will delete ALL customers and bills. This cannot be undone.\n\nAre you absolutely sure?')) {
      if (confirm('Final confirmation: Delete all data?')) {
        Storage.clear();
        showToast('All data cleared. Reloading...', 'warning');
        setTimeout(() => window.location.href = 'index.html', 1500);
      }
    }
  });

  // Seed demo data
  document.getElementById('btn-seed-demo')?.addEventListener('click', () => {
    Storage.remove('tbs_customers');
    Storage.remove('tbs_bills');
    seedDemoData();
    showToast('Demo data loaded successfully!', 'success');
    updateStorageStats();
    setTimeout(() => window.location.reload(), 1000);
  });
}

function updateStorageStats() {
  const customers = CustomerStore.getAll();
  const bills     = BillStore.getAll();
  const settings  = SettingsStore.get();
  const revenue   = bills.filter(b => b.status === 'Paid').reduce((s,b) => s+b.total, 0);
  const pending   = bills.filter(b => b.status === 'Pending').length;

  setText('setting-stat-customers', customers.length);
  setText('setting-stat-bills',     bills.length);
  setText('setting-stat-revenue',   formatCurrency(revenue));
  setText('setting-stat-pending',   pending);
  setText('setting-stat-storage',   getStorageSize());
}

function getStorageSize() {
  let total = 0;
  Object.values(STORAGE_KEYS).forEach(key => {
    const val = localStorage.getItem(key) || '';
    total += val.length * 2; // UTF-16 bytes approx
  });
  if (total < 1024)       return `${total} B`;
  if (total < 1024*1024)  return `${(total/1024).toFixed(1)} KB`;
  return `${(total/1024/1024).toFixed(2)} MB`;
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
