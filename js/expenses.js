document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Expenses");
  document.getElementById("date").value = todayIso();
  populateCategorySelect(document.getElementById("category"));
  populateCategorySelect(document.getElementById("filter-category"), true);

  document.getElementById("expense-form").addEventListener("submit", handleSubmit);
  document.getElementById("filter-month").addEventListener("change", loadExpenses);
  document.getElementById("filter-category").addEventListener("change", loadExpenses);
  document.getElementById("clear-filters").addEventListener("click", () => {
    document.getElementById("filter-month").value = "";
    document.getElementById("filter-category").value = "";
    loadExpenses();
  });

  await loadExpenses();
});

function populateCategorySelect(select, withPlaceholder) {
  const options = EXPENSE_CATEGORIES.map(c => `<option value="${c}">${categoryLabel(c)}</option>`).join("");
  select.innerHTML = (withPlaceholder ? '<option value="">All categories</option>' : "") + options;
}

async function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("expense-id").value;
  const payload = {
    date: document.getElementById("date").value,
    category: document.getElementById("category").value,
    amount: Number(document.getElementById("amount").value),
    description: document.getElementById("description").value,
    billReferenceNumber: document.getElementById("billRef").value,
    remarks: document.getElementById("remarks").value
  };
  try {
    if (id) {
      await Api.put(`/expenses/${id}`, payload);
      showToast("Expense updated", "success");
    } else {
      await Api.post("/expenses", payload);
      showToast("Expense saved", "success");
    }
    resetForm();
    await loadExpenses();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function resetForm() {
  document.getElementById("expense-id").value = "";
  document.getElementById("expense-form").reset();
  document.getElementById("date").value = todayIso();
  document.getElementById("save-btn").textContent = "Save Expense";
}

async function loadExpenses() {
  const tbody = document.getElementById("expense-rows");
  const month = document.getElementById("filter-month").value;
  const category = document.getElementById("filter-category").value;

  let path = "/expenses";
  const params = [];
  if (month) params.push(`month=${month}`);
  if (category) params.push(`category=${category}`);
  if (params.length) path += "?" + params.join("&");

  try {
    const rows = await Api.get(path);
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">No expenses found.</div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${formatDate(r.date)}</td>
        <td>${categoryLabel(r.category)}</td>
        <td>${r.description || "-"}</td>
        <td>${formatCurrency(r.amount)}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editExpense(${r.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteExpense(${r.id})">Delete</button>
        </td>
      </tr>
    `).join("");
    window.__expenseRows = rows;
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="5">Could not load expenses.</td></tr>`;
  }
}

function editExpense(id) {
  const row = (window.__expenseRows || []).find(r => r.id === id);
  if (!row) return;
  document.getElementById("expense-id").value = row.id;
  document.getElementById("date").value = row.date;
  document.getElementById("category").value = row.category;
  document.getElementById("amount").value = row.amount;
  document.getElementById("description").value = row.description || "";
  document.getElementById("billRef").value = row.billReferenceNumber || "";
  document.getElementById("remarks").value = row.remarks || "";
  document.getElementById("save-btn").textContent = "Update Expense";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteExpense(id) {
  if (!confirm("Delete this expense?")) return;
  try {
    await Api.del(`/expenses/${id}`);
    showToast("Expense deleted", "success");
    await loadExpenses();
  } catch (err) {
    showToast(err.message, "error");
  }
}
