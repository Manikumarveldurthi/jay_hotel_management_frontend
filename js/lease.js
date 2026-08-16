document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Lease");
  document.getElementById("month").value = currentYearMonth();
  document.getElementById("lease-form").addEventListener("submit", handleSubmit);
  await loadLeaseHistory();
});

async function handleSubmit(e) {
  e.preventDefault();
  const payload = {
    leaseMonth: document.getElementById("month").value,
    amount: Number(document.getElementById("amount").value),
    paymentDate: document.getElementById("paymentDate").value || null,
    status: document.getElementById("status").value,
    notes: document.getElementById("notes").value
  };
  try {
    await Api.post("/lease", payload);
    showToast("Lease saved", "success");
    document.getElementById("lease-form").reset();
    document.getElementById("month").value = currentYearMonth();
    await loadLeaseHistory();
  } catch (err) {
    showToast(err.message, "error");
  }
}

async function loadLeaseHistory() {
  const tbody = document.getElementById("lease-rows");
  try {
    const rows = await Api.get("/lease");
    if (rows.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4"><div class="empty-state">No lease records yet.</div></td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map(r => `
      <tr>
        <td>${r.leaseMonth}</td>
        <td>${formatCurrency(r.amount)}</td>
        <td><span class="badge ${r.status === "PAID" ? "badge-paid" : "badge-pending"}">${r.status === "PAID" ? "Paid" : "Pending"}</span></td>
        <td class="actions-cell"><button class="btn btn-danger btn-sm" onclick="deleteLease(${r.id})">Delete</button></td>
      </tr>
    `).join("");
  } catch (err) {
    showToast(err.message, "error");
    tbody.innerHTML = `<tr><td colspan="4">Could not load lease history.</td></tr>`;
  }
}

async function deleteLease(id) {
  if (!confirm("Delete this lease record?")) return;
  try {
    await Api.del(`/lease/${id}`);
    showToast("Lease record deleted", "success");
    await loadLeaseHistory();
  } catch (err) {
    showToast(err.message, "error");
  }
}
