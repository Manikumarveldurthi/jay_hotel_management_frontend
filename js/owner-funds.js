document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Owner Funds");
  document.getElementById("date").value = todayIso();
  document.getElementById("fund-form").addEventListener("submit", handleSubmit);
  await loadFunds();
});

async function handleSubmit(e) {
  e.preventDefault();
  const id = document.getElementById("fund-id").value;
  const payload = {
    date: document.getElementById("date").value,
    amount: Number(document.getElementById("amount").value),
    purpose: document.getElementById("purpose").value,
    notes: document.getElementById("notes").value
  };
  try {
    if (id) {
      await Api.put(`/owner-funds/${id}`, payload);
      showToast("Entry updated", "success");
    } else {
      await Api.post("/owner-funds", payload);
      showToast("Entry saved", "success");
    }
    resetForm();
    await loadFunds();
  } catch (err) {
    showToast(err.message, "error");
  }
}

function resetForm() {
  document.getElementById("fund-id").value = "";
  document.getElementById("fund-form").reset();
  document.getElementById("date").value = todayIso();
  document.getElementById("save-btn").textContent = "Save Entry";
}

async function loadFunds() {
  const tbody = document.getElementById("fund-rows");
  try {
    const rows = await Api.get("/owner-funds");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">No owner funds recorded yet.</div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${formatDate(r.date)}</td>
        <td>${formatCurrency(r.amount)}</td>
        <td>${r.purpose}</td>
        <td class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editFund(${r.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteFund(${r.id})">Delete</button>
        </td>
      </tr>
    `).join("");
    window.__fundRows = rows;
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="4">Could not load entries.</td></tr>`;
  }
}

function editFund(id) {
  const row = (window.__fundRows || []).find(r => r.id === id);
  if (!row) return;
  document.getElementById("fund-id").value = row.id;
  document.getElementById("date").value = row.date;
  document.getElementById("amount").value = row.amount;
  document.getElementById("purpose").value = row.purpose;
  document.getElementById("notes").value = row.notes || "";
  document.getElementById("save-btn").textContent = "Update Entry";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

async function deleteFund(id) {
  if (!confirm("Delete this entry?")) return;
  try {
    await Api.del(`/owner-funds/${id}`);
    showToast("Entry deleted", "success");
    await loadFunds();
  } catch (err) {
    showToast(err.message, "error");
  }
}
