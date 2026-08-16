document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Dashboard");
  setupModals();
  populateCategorySelect(document.getElementById("qe-category"));
  document.getElementById("qi-date").value = todayIso();
  document.getElementById("qe-date").value = todayIso();

  await loadDashboard();
});

function setupModals() {
  document.getElementById("add-income-btn").addEventListener("click", () => toggleModal("income-modal", true));
  document.getElementById("income-cancel").addEventListener("click", () => toggleModal("income-modal", false));
  document.getElementById("add-expense-btn").addEventListener("click", () => toggleModal("expense-modal", true));
  document.getElementById("expense-cancel").addEventListener("click", () => toggleModal("expense-modal", false));

  document.getElementById("income-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await Api.post("/income", {
        date: document.getElementById("qi-date").value,
        numberOfBookings: Number(document.getElementById("qi-bookings").value),
        amount: Number(document.getElementById("qi-amount").value),
        notes: document.getElementById("qi-notes").value
      });
      showToast("Today's income saved", "success");
      toggleModal("income-modal", false);
      e.target.reset();
      document.getElementById("qi-date").value = todayIso();
      await loadDashboard();
    } catch (err) {
      showToast(err.message, "error");
    }
  });

  document.getElementById("expense-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await Api.post("/expenses", {
        date: document.getElementById("qe-date").value,
        category: document.getElementById("qe-category").value,
        amount: Number(document.getElementById("qe-amount").value),
        description: document.getElementById("qe-description").value
      });
      showToast("Expense saved", "success");
      toggleModal("expense-modal", false);
      e.target.reset();
      document.getElementById("qe-date").value = todayIso();
      await loadDashboard();
    } catch (err) {
      showToast(err.message, "error");
    }
  });
}

function toggleModal(id, show) {
  document.getElementById(id).style.display = show ? "flex" : "none";
}

function populateCategorySelect(select) {
  select.innerHTML = EXPENSE_CATEGORIES.map(c => `<option value="${c}">${categoryLabel(c)}</option>`).join("");
}

async function loadDashboard() {
  try {
    const data = await Api.get("/dashboard");
    const hour = new Date().getHours();
    const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
    document.getElementById("greeting-line").textContent = `${greeting} \ud83d\udc4b \u2014 ${data.currentMonth.month}`;

    document.getElementById("today-revenue").textContent = formatCurrency(data.todaysRevenue);
    document.getElementById("today-bookings").textContent = data.todaysBookings;

    const m = data.currentMonth;
    document.getElementById("m-revenue").textContent = formatCurrency(m.totalRevenue);
    document.getElementById("m-bookings").textContent = m.totalBookings;
    document.getElementById("m-expenses").textContent = formatCurrency(m.totalOperatingExpenses);
    document.getElementById("m-salaries").textContent = formatCurrency(m.totalSalaries);
    document.getElementById("m-lease").textContent = formatCurrency(m.totalLease);
    document.getElementById("m-withdrawals").textContent = formatCurrency(m.ownerWithdrawals);
    document.getElementById("m-profit").textContent = formatCurrency(m.netHotelProfit);
    document.getElementById("m-cash").textContent = formatCurrency(m.availableCash);
    document.getElementById("m-owner-funds").textContent = formatCurrency(m.ownerFundsAdded);
  } catch (err) {
    showToast(err.message, "error");
  }
}
