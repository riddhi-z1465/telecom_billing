/**
 * reports.js — Chart.js Reports Dashboard
 */

let revenueChart, growthChart, billsChart, distributionChart;

/* Chart.js default overrides for dark/light mode */
function getChartDefaults() {
  const dark = !document.body.classList.contains('light-mode');
  return {
    textColor:  dark ? '#94A3B8' : '#475569',
    gridColor:  dark ? 'rgba(148,163,184,.08)' : 'rgba(30,41,59,.08)',
    bgCard:     dark ? '#1E293B' : '#FFFFFF',
    tooltipBg:  dark ? '#0F172A' : '#1E293B',
  };
}

function chartDefaults() {
  const d = getChartDefaults();
  Chart.defaults.color = d.textColor;
  Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
  Chart.defaults.font.size   = 12;
}

/* Gradient helper */
function createGradient(ctx, color1, color2) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 300);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  return gradient;
}

/* ── Monthly Revenue Line Chart ── */
function renderRevenueChart() {
  const el  = document.getElementById('chart-revenue');
  if (!el) return;
  const ctx = el.getContext('2d');
  const data = getMonthlyRevenue();
  const d    = getChartDefaults();

  if (revenueChart) revenueChart.destroy();

  revenueChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Revenue (₹)',
        data: data.values,
        borderColor: '#2563EB',
        backgroundColor: createGradient(ctx, 'rgba(37,99,235,.35)', 'rgba(37,99,235,.0)'),
        borderWidth: 2.5,
        pointBackgroundColor: '#2563EB',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: .4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: d.tooltipBg,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: ctx => ` ₹${ctx.parsed.y.toLocaleString('en-IN')}`,
          },
        },
      },
      scales: {
        x: {
          grid: { color: d.gridColor },
          ticks: { color: d.textColor },
        },
        y: {
          grid: { color: d.gridColor },
          ticks: {
            color: d.textColor,
            callback: v => `₹${(v/1000).toFixed(0)}k`,
          },
          beginAtZero: true,
        },
      },
    },
  });
}

/* ── Customer Growth Area Chart ── */
function renderGrowthChart() {
  const el  = document.getElementById('chart-growth');
  if (!el) return;
  const ctx = el.getContext('2d');
  const data = getCustomerGrowth();
  const d    = getChartDefaults();

  if (growthChart) growthChart.destroy();

  growthChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Total Customers',
        data: data.values,
        borderColor: '#10B981',
        backgroundColor: createGradient(ctx, 'rgba(16,185,129,.3)', 'rgba(16,185,129,.0)'),
        borderWidth: 2.5,
        pointBackgroundColor: '#10B981',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: .4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: d.tooltipBg,
          padding: 12,
          cornerRadius: 10,
        },
      },
      scales: {
        x: { grid: { color: d.gridColor }, ticks: { color: d.textColor } },
        y: {
          grid: { color: d.gridColor }, ticks: { color: d.textColor },
          beginAtZero: true,
          ticks: { precision: 0, color: d.textColor },
        },
      },
    },
  });
}

/* ── Bills Per Month Bar Chart ── */
function renderBillsChart() {
  const el  = document.getElementById('chart-bills');
  if (!el) return;
  const ctx = el.getContext('2d');
  const data = getBillsPerMonth();
  const d    = getChartDefaults();

  if (billsChart) billsChart.destroy();

  billsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: data.labels,
      datasets: [{
        label: 'Bills Generated',
        data: data.values,
        backgroundColor: data.values.map(() =>
          `rgba(37,99,235,${0.5 + Math.random() * 0.4})`
        ),
        borderRadius: 8,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: d.tooltipBg,
          padding: 12,
          cornerRadius: 10,
        },
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: d.textColor } },
        y: {
          grid: { color: d.gridColor },
          ticks: { color: d.textColor, precision: 0 },
          beginAtZero: true,
        },
      },
    },
  });
}

/* ── Revenue Distribution Doughnut Chart ── */
function renderDistributionChart() {
  const el  = document.getElementById('chart-distribution');
  if (!el) return;
  const ctx = el.getContext('2d');
  const data = getRevenueDistribution();
  const d    = getChartDefaults();

  if (distributionChart) distributionChart.destroy();

  const COLORS = ['#2563EB', '#10B981', '#7C3AED', '#F59E0B', '#06B6D4', '#EF4444'];

  distributionChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: data.labels,
      datasets: [{
        data: data.values,
        backgroundColor: COLORS.slice(0, data.labels.length),
        borderColor: d.bgCard,
        borderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: d.textColor,
            padding: 16,
            usePointStyle: true,
            pointStyleWidth: 10,
          },
        },
        tooltip: {
          backgroundColor: d.tooltipBg,
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: ctx => ` ₹${ctx.parsed.toLocaleString('en-IN')} (${((ctx.parsed / ctx.dataset.data.reduce((a,b)=>a+b,0))*100).toFixed(1)}%)`,
          },
        },
      },
    },
  });
}

/* ── Summary Stats for Reports ── */
function renderReportStats() {
  const stats = getDashboardStats();
  const bills = BillStore.getAll();
  const revenue = getMonthlyRevenue();

  setText('rstat-customers',   stats.totalCustomers);
  setText('rstat-bills',       stats.totalBills);
  setText('rstat-revenue',     formatCurrency(stats.totalRevenue));
  setText('rstat-pending',     formatCurrency(stats.pendingAmount));
  setText('rstat-avg-bill',    stats.totalBills > 0 ?
    formatCurrency(bills.reduce((s,b)=>s+b.total,0) / bills.length) : '₹0');

  // Peak month
  const maxRev = Math.max(...(revenue.values.length ? revenue.values : [0]));
  const peakIdx = revenue.values.indexOf(maxRev);
  setText('rstat-peak-month',  revenue.labels[peakIdx] || '—');
  setText('rstat-peak-rev',    formatCurrency(maxRev));
}

/* ── Payment Status Pie ── */
function renderPaymentStatusChart() {
  const el  = document.getElementById('chart-payment-status');
  if (!el) return;
  const ctx = el.getContext('2d');
  const bills = BillStore.getAll();
  const d     = getChartDefaults();

  const paid    = bills.filter(b => b.status === 'Paid').length;
  const pending = bills.filter(b => b.status === 'Pending').length;
  const overdue = bills.filter(b => b.status === 'Overdue').length;

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Paid', 'Pending', 'Overdue'],
      datasets: [{
        data: [paid, pending, overdue],
        backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
        borderColor: d.bgCard,
        borderWidth: 3,
        hoverOffset: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: { color: d.textColor, padding: 16, usePointStyle: true },
        },
        tooltip: {
          backgroundColor: d.tooltipBg,
          padding: 12,
          cornerRadius: 10,
        },
      },
    },
  });
}

/* ── Init Reports Page ── */
function initReportsPage() {
  initPage();
  seedDemoData();
  chartDefaults();

  renderRevenueChart();
  renderGrowthChart();
  renderBillsChart();
  renderDistributionChart();
  renderPaymentStatusChart();
  renderReportStats();

  // Re-render charts on theme change
  document.getElementById('theme-toggle')?.addEventListener('change', () => {
    setTimeout(() => {
      chartDefaults();
      renderRevenueChart();
      renderGrowthChart();
      renderBillsChart();
      renderDistributionChart();
      renderPaymentStatusChart();
    }, 300);
  });
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
