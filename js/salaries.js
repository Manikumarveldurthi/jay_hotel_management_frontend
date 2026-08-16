document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Salaries");
  document.getElementById("month").value = currentYearMonth();
  document.getElementById("filter-month").value = currentYearMonth();

  await loadEmployeeOptions();
  document.getElementById("salary-form").addEventListener("submit", handleSubmit);
  document.getElementById("employee").addEventListener("change", prefillSalary);
  document.getElementById("filter-month").addEventListener("change", loadSalaries);
  document.getElementById("filter-search").addEventListener("input", renderFilteredSalaries);
  document.getElementById("filter-status").addEventListener("change", renderFilteredSalaries);
  document.getElementById("clear-filter").addEventListener("click", () => {
    document.getElementById("filter-month").value = "";
    document.getElementById("filter-search").value = "";
    document.getElementById("filter-status").value = "";
    loadSalaries();
  });

  await loadSalaries();
});

async function loadEmployeeOptions() {
  try {
    const employees = await Api.get("/employees?activeOnly=true");
    window.__employees = employees;
    const select = document.getElementById("employee");
    select.innerHTML = employees.map(e => `<option value="${e.id}" data-salary="${e.monthlySalary}">${e.name}</option>`).join("");
    prefillSalary();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function prefillSalary() {
  const select = document.getElementById("employee");
  const selected = select.options[select.selectedIndex];
  if (selected) document.getElementById("amount").value = selected.dataset.salary;
}

async function handleSubmit(e) {
  e.preventDefault();
  const payload = {
    employeeId: Number(document.getElementById("employee").value),
    salaryMonth: document.getElementById("month").value,
    amount: Number(document.getElementById("amount").value),
    paymentDate: document.getElementById("paymentDate").value || null,
    status: document.getElementById("status").value,
    notes: document.getElementById("notes").value
  };
  try {
    await Api.post("/salaries", payload);
    showToast("Salary payment saved", "success");
    document.getElementById("salary-form").reset();
    document.getElementById("month").value = currentYearMonth();
    prefillSalary();
    await loadSalaries();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadSalaries() {
  const month = document.getElementById("filter-month").value;
  const path = month ? `/salaries?month=${month}` : "/salaries";
  try {
    window.__salaryRows = await Api.get(path);
    renderFilteredSalaries();
  } catch (err) {
    showToast(err.message, "error");
    document.getElementById("salary-rows").innerHTML = `<tr><td colspan="5">Could not load salary records.</td></tr>`;
  }
}

function renderFilteredSalaries() {
  const tbody = document.getElementById("salary-rows");
  const search = document.getElementById("filter-search").value.trim().toLowerCase();
  const status = document.getElementById("filter-status").value;
  const rows = (window.__salaryRows || []).filter(r =>
    (!search || (r.employeeName || "").toLowerCase().includes(search)) &&
    (!status || r.status === status)
  );

  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">No salary records found.</div></td></tr>`;
    return;
  }
  let total = 0;
  const bodyRows = rows.map(r => {
    total += Number(r.amount);
    return `
    <tr>
      <td>${r.salaryMonth}</td>
      <td>${r.employeeName}</td>
      <td>${formatCurrency(r.amount)}</td>
      <td><span class="badge ${r.status === "PAID" ? "badge-paid" : "badge-pending"}">${r.status === "PAID" ? "Paid" : "Pending"}</span></td>
      <td class="actions-cell"><button class="btn btn-danger btn-sm" onclick="deleteSalary(${r.id})">Delete</button></td>
    </tr>`;
  }).join("");
  tbody.innerHTML = bodyRows + `<tr><td colspan="2" style="font-weight:700;">Total</td><td style="font-weight:700;">${formatCurrency(total)}</td><td></td><td></td></tr>`;
}

async function deleteSalary(id) {
  if (!confirm("Delete this salary record?")) return;
  try {
    await Api.del(`/salaries/${id}`);
    showToast("Salary record deleted", "success");
    await loadSalaries();
  } catch (err) {
    showToast(err.message, "error");
  }
}
