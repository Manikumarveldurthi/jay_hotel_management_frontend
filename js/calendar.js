// Calendar / day-picker view (spec §15). Shows one month at a time, with each day
// colored by whether daily income has been recorded, and tapping a day lets you
// view or add that day's income entry inline, without leaving the calendar.
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

document.addEventListener("DOMContentLoaded", async () => {
  renderHeader("Income Calendar");
  document.getElementById("cal-month").value = currentYearMonth();
  document.getElementById("cal-month").addEventListener("change", renderCalendar);
  document.getElementById("prev-month").addEventListener("click", () => shiftMonth(-1));
  document.getElementById("next-month").addEventListener("click", () => shiftMonth(1));
  document.getElementById("day-cancel").addEventListener("click", () => toggleDayModal(false));
  document.getElementById("day-form").addEventListener("submit", handleDaySubmit);

  renderWeekdayHeader();
  await loadAllIncome();
  renderCalendar();
});

function renderWeekdayHeader() {
  document.getElementById("calendar-weekdays").innerHTML = WEEKDAY_LABELS
    .map(d => `<div class="cal-weekday">${d}</div>`).join("");
}

function shiftMonth(delta) {
  const input = document.getElementById("cal-month");
  const [y, m] = input.value.split("-").map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  input.value = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  renderCalendar();
}

async function loadAllIncome() {
  try {
    const rows = await Api.get("/income");
    window.__calIncomeByDate = {};
    rows.forEach(r => { window.__calIncomeByDate[r.date] = r; });
  } catch (err) {
    showToast(err.message, "error");
    window.__calIncomeByDate = {};
  }
}

function renderCalendar() {
  const [year, month] = document.getElementById("cal-month").value.split("-").map(Number);
  const byDate = window.__calIncomeByDate || {};

  const firstOfMonth = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();
  const leadingBlanks = firstOfMonth.getDay();

  let recordedDays = 0;
  let monthTotal = 0;

  const cells = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(`<div class="cal-day cal-day-empty"></div>`);

  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const entry = byDate[iso];
    const isToday = iso === todayIso();
    if (entry) {
      recordedDays++;
      monthTotal += Number(entry.amount || 0);
    }
    cells.push(`
      <div class="cal-day ${entry ? "cal-day-has-income" : ""} ${isToday ? "cal-day-today" : ""}" onclick="openDay('${iso}')">
        <div class="cal-day-num">${day}</div>
        ${entry ? `<div class="cal-day-amt">${formatCompactCurrency(entry.amount)}</div>` : ""}
      </div>
    `);
  }

  document.getElementById("calendar-days").innerHTML = cells.join("");
  document.getElementById("cal-days-recorded").textContent = `${recordedDays} / ${daysInMonth}`;
  document.getElementById("cal-month-total").textContent = formatCurrency(monthTotal);
}

function formatCompactCurrency(amount) {
  const n = Number(amount || 0);
  if (n >= 1000) return "\u20b9" + (n / 1000).toFixed(1) + "k";
  return "\u20b9" + n.toFixed(0);
}

function openDay(iso) {
  const entry = (window.__calIncomeByDate || {})[iso];
  document.getElementById("day-date").value = iso;
  document.getElementById("day-modal-title").textContent = formatDate(iso);

  const existingBox = document.getElementById("day-existing");
  if (entry) {
    existingBox.style.display = "block";
    document.getElementById("day-existing-bookings").textContent = entry.numberOfBookings;
    document.getElementById("day-existing-amount").textContent = formatCurrency(entry.amount);
    document.getElementById("day-existing-notes").textContent = entry.notes || "";
    document.getElementById("day-income-id").value = entry.id;
    document.getElementById("day-bookings").value = entry.numberOfBookings;
    document.getElementById("day-amount").value = entry.amount;
    document.getElementById("day-notes").value = entry.notes || "";
    document.getElementById("day-save-btn").textContent = "Update Entry";
  } else {
    existingBox.style.display = "none";
    document.getElementById("day-income-id").value = "";
    document.getElementById("day-form").reset();
    document.getElementById("day-save-btn").textContent = "Add Entry";
  }
  toggleDayModal(true);
}

function toggleDayModal(show) {
  document.getElementById("day-modal").style.display = show ? "flex" : "none";
}

async function handleDaySubmit(e) {
  e.preventDefault();
  const id = document.getElementById("day-income-id").value;
  const payload = {
    date: document.getElementById("day-date").value,
    numberOfBookings: Number(document.getElementById("day-bookings").value),
    amount: Number(document.getElementById("day-amount").value),
    notes: document.getElementById("day-notes").value
  };
  try {
    if (id) {
      await Api.put(`/income/${id}`, payload);
      showToast("Entry updated", "success");
    } else {
      await Api.post("/income", payload);
      showToast("Entry saved", "success");
    }
    toggleDayModal(false);
    await loadAllIncome();
    renderCalendar();
  } catch (err) {
    showToast(err.message, "error");
  }
}
