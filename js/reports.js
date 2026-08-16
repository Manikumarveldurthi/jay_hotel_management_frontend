let currentSummary = null;

document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Monthly Report");
  const params = new URLSearchParams(window.location.search);
  document.getElementById("report-month").value = params.get("month") || currentYearMonth();
  document.getElementById("load-btn").addEventListener("click", loadReport);
  document.getElementById("download-pdf-btn").addEventListener("click", downloadPdf);
  document.getElementById("download-csv-btn").addEventListener("click", downloadCsv);
  document.getElementById("download-xlsx-btn").addEventListener("click", downloadExcel);
  document.getElementById("yearly-pdf-btn").addEventListener("click", downloadYearlyPdf);
  document.getElementById("close-month-btn").addEventListener("click", closeMonth);
  document.getElementById("reopen-month-btn").addEventListener("click", reopenMonth);
  await loadReport();
});

function getMonth() {
  return document.getElementById("report-month").value;
}

async function loadReport() {
  const month = getMonth();
  if (!month) return;
  const content = document.getElementById("report-content");
  content.innerHTML = `<div class="empty-state">Loading...</div>`;
  try {
    const s = await Api.get(`/reports/monthly?month=${month}`);
    currentSummary = s;
    renderReport(s);
    document.getElementById("closed-banner").style.display = s.monthClosed ? "block" : "none";
    document.getElementById("close-month-btn").style.display = s.monthClosed ? "none" : "block";
    document.getElementById("reopen-month-btn").style.display = s.monthClosed ? "block" : "none";
  } catch (err) {
    showToast(err.message, "error");
    content.innerHTML = `<div class="empty-state">Could not load the report for this month.</div>`;
  }
}

function renderReport(s) {
  const content = document.getElementById("report-content");
  const categoryRows = Object.entries(s.expenseByCategory || {})
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `<div class="summary-line"><span>${categoryLabel(k)}</span><span class="amt">${formatCurrency(v)}</span></div>`)
    .join("") || `<div class="summary-line"><span>No operating expenses this month</span></div>`;

  content.innerHTML = `
    <div class="chip">${s.month}</div>

    <div class="card">
      <h3 style="margin-top:0;">Income</h3>
      <div class="summary-line"><span>Total Bookings</span><span class="amt">${s.totalBookings}</span></div>
      <div class="summary-line total"><span>Total Revenue</span><span class="amt">${formatCurrency(s.totalRevenue)}</span></div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Expenses</h3>
      ${categoryRows}
      <div class="summary-line"><span>Employee Salaries</span><span class="amt">${formatCurrency(s.totalSalaries)}</span></div>
      <div class="summary-line"><span>Lease</span><span class="amt">${formatCurrency(s.totalLease)}</span></div>
      <div class="summary-line total"><span>Total Hotel Expenses</span><span class="amt">${formatCurrency(s.totalHotelExpenses)}</span></div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Profit</h3>
      <div class="summary-line"><span>Total Revenue</span><span class="amt">${formatCurrency(s.totalRevenue)}</span></div>
      <div class="summary-line"><span>Total Hotel Expenses</span><span class="amt">-${formatCurrency(s.totalHotelExpenses)}</span></div>
      <div class="summary-line total"><span>Net Hotel Profit</span><span class="amt">${formatCurrency(s.netHotelProfit)}</span></div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Owner Transactions</h3>
      <div class="summary-line"><span>Owner Funds Added</span><span class="amt">${formatCurrency(s.ownerFundsAdded)}</span></div>
      <div class="summary-line"><span>Owner Withdrawals</span><span class="amt">${formatCurrency(s.ownerWithdrawals)}</span></div>
      <div class="summary-line"><span>Profit After Withdrawals (info only)</span><span class="amt">${formatCurrency(s.profitAfterWithdrawals)}</span></div>
    </div>

    <div class="card">
      <h3 style="margin-top:0;">Cash Position</h3>
      <div class="summary-line"><span>Opening Cash Balance</span><span class="amt">${formatCurrency(s.openingCashBalance)}</span></div>
      <div class="summary-line"><span>+ Net Hotel Profit</span><span class="amt">${formatCurrency(s.netHotelProfit)}</span></div>
      <div class="summary-line"><span>+ Owner Funds Added</span><span class="amt">${formatCurrency(s.ownerFundsAdded)}</span></div>
      <div class="summary-line"><span>- Owner Withdrawals</span><span class="amt">${formatCurrency(s.ownerWithdrawals)}</span></div>
      <div class="summary-line total"><span>Available Cash</span><span class="amt">${formatCurrency(s.availableCash)}</span></div>
    </div>
  `;
}

async function downloadPdf() {
  const month = getMonth();
  try {
    await Api.downloadBlob(`/reports/monthly/pdf?month=${month}`, `Hotel-Report-${month}.pdf`);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function downloadCsv() {
  const month = getMonth();
  try {
    await Api.downloadBlob(`/reports/monthly/csv?month=${month}`, `Hotel-Export-${month}.csv`);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function downloadExcel() {
  const month = getMonth();
  try {
    await Api.downloadBlob(`/reports/monthly/xlsx?month=${month}`, `Hotel-Export-${month}.xlsx`);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function downloadYearlyPdf() {
  const month = getMonth();
  const year = month ? month.split("-")[0] : new Date().getFullYear();
  try {
    await Api.downloadBlob(`/reports/yearly/pdf?year=${year}`, `Hotel-Yearly-Summary-${year}.pdf`);
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function closeMonth() {
  const month = getMonth();
  if (!confirm(`Are you sure you want to close ${month}? You can reopen it later if needed.`)) return;
  try {
    await Api.post(`/month-closing/close?month=${month}`, {});
    showToast(`${month} closed`, "success");
    await loadReport();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function reopenMonth() {
  const month = getMonth();
  try {
    await Api.post(`/month-closing/reopen?month=${month}`, {});
    showToast(`${month} reopened`, "success");
    await loadReport();
  } catch (err) {
    showToast(err.message, "error");
  }
}
