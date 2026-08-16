document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Employees");
  document.getElementById("employee-form").addEventListener("submit", handleSubmit);
  document.getElementById("employee-search").addEventListener("input", (e) => {
    renderEmployeeRows(filterEmployees(window.__employeeRows || [], e.target.value));
  });
  await loadEmployees();
});

function filterEmployees(rows, query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return rows;
  return rows.filter(r =>
    (r.name || "").toLowerCase().includes(q) ||
    (r.phoneNumber || "").toLowerCase().includes(q)
  );
}

async function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("employee-id").value;
  const payload = {
    name: document.getElementById("name").value,
    phoneNumber: document.getElementById("phone").value,
    monthlySalary: Number(document.getElementById("salary").value),
    joiningDate: document.getElementById("joiningDate").value || null,
    active: document.getElementById("active").value === "true"
  };
  try {
    if (id) {
      await Api.put(`/employees/${id}`, payload);
      showToast("Employee updated", "success");
    } else {
      await Api.post("/employees", payload);
      showToast("Employee added", "success");
    }
    resetForm();
    await loadEmployees();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function resetForm() {
  document.getElementById("employee-id").value = "";
  document.getElementById("employee-form").reset();
  document.getElementById("active").value = "true";
  document.getElementById("save-btn").textContent = "Save Employee";
}

async function loadEmployees() {
  const tbody = document.getElementById("employee-rows");
  try {
    const rows = await Api.get("/employees");
    window.__employeeRows = rows;
    const query = document.getElementById("employee-search").value;
    renderEmployeeRows(filterEmployees(rows, query));
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="5">Could not load employees.</td></tr>`;
  }
}

function renderEmployeeRows(rows) {
  const tbody = document.getElementById("employee-rows");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">No employees found.</div></td></tr>`;
    return;
  }
  tbody.innerHTML = rows.map(r => `
    <tr>
      <td>${r.name}</td>
      <td>${r.phoneNumber || "-"}</td>
      <td>${formatCurrency(r.monthlySalary)}</td>
      <td><span class="badge ${r.active ? "badge-paid" : "badge-pending"}">${r.active ? "Active" : "Inactive"}</span></td>
      <td class="actions-cell">
        <button class="btn btn-secondary btn-sm" onclick="editEmployee(${r.id})">Edit</button>
        <button class="btn btn-danger btn-sm" onclick="deleteEmployee(${r.id})">Delete</button>
      </td>
    </tr>
  `).join("");
}

function editEmployee(id) {
  const row = (window.__employeeRows || []).find(r => r.id === id);
  if (!row) return;
  document.getElementById("employee-id").value = row.id;
  document.getElementById("name").value = row.name;
  document.getElementById("phone").value = row.phoneNumber || "";
  document.getElementById("salary").value = row.monthlySalary;
  document.getElementById("joiningDate").value = row.joiningDate || "";
  document.getElementById("active").value = String(row.active);
  document.getElementById("save-btn").textContent = "Update Employee";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteEmployee(id) {
  if (!confirm("Remove this employee?")) return;
  try {
    await Api.del(`/employees/${id}`);
    showToast("Employee removed", "success");
    await loadEmployees();
  } catch (err) {
    showToast(err.message, "error");
  }
}
