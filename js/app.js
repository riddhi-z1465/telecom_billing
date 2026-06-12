/**
 * app.js — Core Application Utilities
 * Shared helpers used across all pages.
 */

/* ── Auth guard ── */
function requireAuth() {
  const user = Storage.get('tbs_user');
  if (!user) {
    window.location.href = 'index.html';
    return false;
  }
  return user;
}

function logout() {
  Storage.remove('tbs_user');
  window.location.href = 'index.html';
}

/* ── Toast notifications ── */
function showToast(message, type = 'info', duration = 3500) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const svgIcons = {
    success: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    error:   '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
    warning: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info:    '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${svgIcons[type] || svgIcons.info}</span>
    <span class="toast-text">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/* ── Currency formatter ── */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2
  }).format(amount);
}

/* ── Date formatter ── */
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/* ── Relative time ── */
function timeAgo(dateStr) {
  const now  = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = Math.floor((now - then) / 1000);
  if (diff < 60)   return 'just now';
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400)return `${Math.floor(diff/3600)}h ago`;
  return `${Math.floor(diff/86400)}d ago`;
}

/* ── Status badge HTML ── */
function statusBadge(status) {
  const map = {
    Paid:     'badge-success',
    Active:   'badge-success',
    Pending:  'badge-warning',
    Overdue:  'badge-danger',
    Inactive: 'badge-danger',
  };
  const cls = map[status] || 'badge-info';
  return `<span class="badge ${cls}">${status}</span>`;
}

/* ── Plan badge HTML ── */
function planBadge(plan) {
  const cls = `plan-${plan?.toLowerCase()}`;
  return `<span class="${cls}">${plan || '—'}</span>`;
}

/* ── Dark mode ── */
function applyTheme() {
  const settings = SettingsStore.get();
  if (settings.darkMode) {
    document.body.classList.remove('light-mode');
  } else {
    document.body.classList.add('light-mode');
  }
}

/* ── Sidebar active link ── */
function setActiveNav() {
  const current = window.location.pathname.split('/').pop() || 'dashboard.html';
  document.querySelectorAll('.nav-item').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href === current || (current === '' && href === 'dashboard.html')) {
      link.classList.add('active');
    }
  });
}

/* ── Mobile sidebar toggle ── */
function initSidebarToggle() {
  const toggle  = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
    overlay?.classList.toggle('active');
  });
  overlay?.addEventListener('click', () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
  });
}

/* ── Modal helpers ── */
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}
function initModals() {
  document.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-overlay');
      if (modal) modal.classList.remove('open');
    });
  });
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) overlay.classList.remove('open');
    });
  });
}

/* ── Table sorting ── */
function makeSortable(tableId) {
  const table = document.getElementById(tableId);
  if (!table) return;
  const headers = table.querySelectorAll('th[data-sort]');
  let lastCol = null, asc = true;

  headers.forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      asc = (col === lastCol) ? !asc : true;
      lastCol = col;

      headers.forEach(h => h.querySelector('.sort-icon') && (h.querySelector('.sort-icon').textContent = '↕'));
      if (!th.querySelector('.sort-icon')) {
        const span = document.createElement('span');
        span.className = 'sort-icon';
        th.appendChild(span);
      }
      th.querySelector('.sort-icon').textContent = asc ? '↑' : '↓';

      const tbody = table.querySelector('tbody');
      const rows  = Array.from(tbody.querySelectorAll('tr'));
      rows.sort((a, b) => {
        const av = a.dataset[col] || a.cells[th.cellIndex]?.textContent || '';
        const bv = b.dataset[col] || b.cells[th.cellIndex]?.textContent || '';
        const an = parseFloat(av.replace(/[^0-9.-]/g, ''));
        const bn = parseFloat(bv.replace(/[^0-9.-]/g, ''));
        if (!isNaN(an) && !isNaN(bn)) return asc ? an - bn : bn - an;
        return asc ? av.localeCompare(bv) : bv.localeCompare(av);
      });
      rows.forEach(r => tbody.appendChild(r));
    });
  });
}

/* ── Initialize shared page elements ── */
function initPage() {
  requireAuth();
  applyTheme();
  setActiveNav();
  initSidebarToggle();
  initModals();

  // Logout button
  document.getElementById('logout-btn')?.addEventListener('click', logout);

  // Topbar user name
  const user = Storage.get('tbs_user');
  if (user) {
    const nameEl = document.querySelectorAll('.user-name');
    nameEl.forEach(el => el.textContent = user.name || 'Admin');
    const avatarEl = document.querySelectorAll('.user-avatar');
    avatarEl.forEach(el => el.textContent = (user.name || 'A')[0].toUpperCase());
  }

  // Update pending badges
  const bills = BillStore.getAll();
  const pendingCount = bills.filter(b => b.status === 'Pending').length;
  document.querySelectorAll('.pending-badge').forEach(el => {
    el.textContent = pendingCount;
    el.style.display = pendingCount > 0 ? '' : 'none';
  });
}
