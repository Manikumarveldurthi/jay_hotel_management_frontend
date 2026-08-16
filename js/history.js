document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Monthly History");
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  document.getElementById("from-month").value = from.getFullYear() + "-" + String(from.getMonth() + 1).padStart(2, "0");
  document.getElementById("to-month").value = currentYearMonth();

  document.getElementById("load-btn").addEventListener("click", loadHistory);
  await loadHistory();
});

async function loadHistory() {
  const tbody = document.getElementById("history-rows");
  const from = document.getElementById("from-month").value;
  const to = document.getElementById("to-month").value;
  if (!from || !to) return;

  tbody.innerHTML = `<tr><td colspan="7">Loading...</td></tr>`;
  try {
    const rows = await Api.get(`/reports/history?from=${from}&to=${to}`);
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">No data in this range.</div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows.slice().reverse().map(r => `
      <tr style="cursor:pointer;" onclick="openMonth('${r.month}')">
        <td>${r.month}</td>
        <td>${r.totalBookings}</td>
        <td>${formatCurrency(r.totalRevenue)}</td>
        <td>${formatCurrency(r.totalHotelExpenses)}</td>
        <td>${formatCurrency(r.netHotelProfit)}</td>
        <td>${formatCurrency(r.ownerWithdrawals)}</td>
        <td>${formatCurrency(r.availableCash)}</td>
      </tr>
    `).join("");
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="7">Could not load history.</td></tr>`;
  }
}

function openMonth(month) {
  window.location.href = `reports.html?month=${month}`;
}
