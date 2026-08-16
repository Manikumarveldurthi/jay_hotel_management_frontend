document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Owner Withdrawals");
  document.getElementById("date").value = todayIso();
  document.getElementById("withdrawal-form").addEventListener("submit", handleSubmit);
  await loadWithdrawals();
});

async function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("withdrawal-id").value;
  const payload = {
    date: document.getElementById("date").value,
    amount: Number(document.getElementById("amount").value),
    purpose: document.getElementById("purpose").value,
    notes: document.getElementById("notes").value,
    allowOverdraft: document.getElementById("allowOverdraft").checked
  };
  try {
    if (id) {
      await Api.put(`/withdrawals/${id}`, payload);
      showToast("Withdrawal updated", "success");
    } else {
      await Api.post("/withdrawals", payload);
      showToast("Withdrawal recorded", "success");
    }
    resetForm();
    await loadWithdrawals();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function resetForm() {
  document.getElementById("withdrawal-id").value = "";
  document.getElementById("withdrawal-form").reset();
  document.getElementById("date").value = todayIso();
  document.getElementById("save-btn").textContent = "Save Withdrawal";
}

async function loadWithdrawals() {
  const tbody = document.getElementById("withdrawal-rows");
  try {
    const rows = await Api.get("/withdrawals");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">No withdrawals recorded yet.</div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${formatDate(r.date)}</td>
        <td>${formatCurrency(r.amount)}</td>
        <td>${r.purpose}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editWithdrawal(${r.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteWithdrawal(${r.id})">Delete</button>
        </td>
      </tr>
    `).join("");
    window.__withdrawalRows = rows;
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="4">Could not load withdrawals.</td></tr>`;
  }
}

function editWithdrawal(id) {
  const row = (window.__withdrawalRows || []).find(r => r.id === id);
  if (!row) return;
  document.getElementById("withdrawal-id").value = row.id;
  document.getElementById("date").value = row.date;
  document.getElementById("amount").value = row.amount;
  document.getElementById("purpose").value = row.purpose;
  document.getElementById("notes").value = row.notes || "";
  document.getElementById("save-btn").textContent = "Update Withdrawal";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteWithdrawal(id) {
  if (!confirm("Delete this withdrawal record?")) return;
  try {
    await Api.del(`/withdrawals/${id}`);
    showToast("Withdrawal deleted", "success");
    await loadWithdrawals();
  } catch (err) {
    showToast(err.message, "error");
  }
}
