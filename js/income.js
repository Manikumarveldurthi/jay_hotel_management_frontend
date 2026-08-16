document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Daily Income");
  document.getElementById("date").value = todayIso();
  document.getElementById("income-form").addEventListener("submit", handleSubmit);
  await loadIncomes();
});

async function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("income-id").value;
  const payload = {
    date: document.getElementById("date").value,
    numberOfBookings: Number(document.getElementById("bookings").value),
    amount: Number(document.getElementById("amount").value),
    notes: document.getElementById("notes").value
  };
  try {
    if (id) {
      await Api.put(`/income/${id}`, payload);
      showToast("Entry updated", "success");
    } else {
      await Api.post("/income", payload);
      showToast("Entry saved", "success");
    }
    resetForm();
    await loadIncomes();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function resetForm() {
  document.getElementById("income-id").value = "";
  document.getElementById("income-form").reset();
  document.getElementById("date").value = todayIso();
  document.getElementById("save-btn").textContent = "Save Entry";
}

async function loadIncomes() {
  const tbody = document.getElementById("income-rows");
  try {
    const rows = await Api.get("/income");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state">No income entries yet. Add today's booking above.</div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${formatDate(r.date)}</td>
        <td>${r.numberOfBookings}</td>
        <td>${formatCurrency(r.amount)}</td>
        <td>${r.notes || "-"}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editIncome(${r.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteIncome(${r.id})">Delete</button>
        </td>
      </tr>
    `).join("");
    window.__incomeRows = rows;
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="5">Could not load entries.</td></tr>`;
  }
}

function editIncome(id) {
  const row = (window.__incomeRows || []).find(r => r.id === id);
  if (!row) return;
  document.getElementById("income-id").value = row.id;
  document.getElementById("date").value = row.date;
  document.getElementById("bookings").value = row.numberOfBookings;
  document.getElementById("amount").value = row.amount;
  document.getElementById("notes").value = row.notes || "";
  document.getElementById("save-btn").textContent = "Update Entry";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteIncome(id) {
  if (!confirm("Delete this income entry?")) return;
  try {
    await Api.del(`/income/${id}`);
    showToast("Entry deleted", "success");
    await loadIncomes();
  } catch (err) {
    showToast(err.message, "error");
  }
}
