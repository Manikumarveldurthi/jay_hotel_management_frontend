// Renders the shared header + navigation on every page (except login).
// Mobile/tablet: hamburger button opens an off-canvas drawer with a backdrop.
// Desktop (>=900px): the same markup renders as a permanently visible sidebar.
const NAV_ITEMS = [
  { href: "dashboard.html", icon: "\ud83c\udfe0", label: "Dashboard" },
  { href: "income.html", icon: "\ud83d\udcb0", label: "Income" },
  { href: "calendar.html", icon: "\ud83d\udcc5", label: "Calendar" },
  { href: "expenses.html", icon: "\ud83e\uddfe", label: "Expenses" },
  { href: "employees.html", icon: "\ud83d\udc65", label: "Staff" },
  { href: "salaries.html", icon: "\ud83d\udcb5", label: "Salaries" },
  { href: "lease.html", icon: "\ud83c\udfe2", label: "Lease" },
  { href: "withdrawals.html", icon: "\u2b06\ufe0f", label: "Withdraw" },
  { href: "owner-funds.html", icon: "\u2795", label: "Funds" },
  { href: "reports.html", icon: "\ud83d\udcc4", label: "Reports" },
  { href: "history.html", icon: "\ud83d\udcca", label: "History" },
  { href: "settings.html", icon: "\u2699\ufe0f", label: "Settings" }
];

function renderHeader(title) {
  const header = document.getElementById("app-header");
  if (!header) return;
  const hotelName = localStorage.getItem("hotel_name") || "";
  header.innerHTML = `
    <div class="header-left">
      <button class="hamburger-btn" id="hamburger-btn" aria-label="Open menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
      <div>
        <h1>${title}</h1>
        ${hotelName ? `<div class="hotel-name">${hotelName}</div>` : ""}
      </div>
    </div>
    <button class="logout-btn" id="logout-btn">Log out</button>
  `;
  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("hotel_token");
    localStorage.removeItem("hotel_name");
    window.location.href = "index.html";
  });
  document.getElementById("hamburger-btn").addEventListener("click", toggleDrawer);
}

function renderNav() {
  const nav = document.getElementById("bottom-nav");
  if (!nav) return;
  const current = window.location.pathname.split("/").pop();
  nav.innerHTML = `
    <div class="sidebar-brand">
      <span>${localStorage.getItem("hotel_name") || "Menu"}</span>
      <button class="drawer-close-btn" id="drawer-close-btn" aria-label="Close menu">&times;</button>
    </div>
    <div class="sidebar-links">
      ${NAV_ITEMS.map((item, i) => `
        <a href="${item.href}" class="${current === item.href ? "active" : ""}" style="--i:${i}">
          <span class="icon">${item.icon}</span>
          <span>${item.label}</span>
        </a>
      `).join("")}
    </div>
  `;
  document.getElementById("drawer-close-btn").addEventListener("click", closeDrawer);
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeDrawer));
}

function ensureBackdrop() {
  let backdrop = document.getElementById("nav-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "nav-backdrop";
    backdrop.className = "nav-backdrop";
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", closeDrawer);
  }
  return backdrop;
}

function openDrawer() {
  const nav = document.getElementById("bottom-nav");
  const btn = document.getElementById("hamburger-btn");
  if (!nav) return;
  nav.classList.add("open");
  ensureBackdrop().classList.add("open");
  if (btn) btn.setAttribute("aria-expanded", "true");
  document.body.classList.add("drawer-open");
}

function closeDrawer() {
  const nav = document.getElementById("bottom-nav");
  const btn = document.getElementById("hamburger-btn");
  if (!nav) return;
  nav.classList.remove("open");
  const backdrop = document.getElementById("nav-backdrop");
  if (backdrop) backdrop.classList.remove("open");
  if (btn) btn.setAttribute("aria-expanded", "false");
  document.body.classList.remove("drawer-open");
}

function toggleDrawer() {
  const nav = document.getElementById("bottom-nav");
  if (!nav) return;
  nav.classList.contains("open") ? closeDrawer() : openDrawer();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeDrawer();
});

document.addEventListener("DOMContentLoaded", () => {
  requireAuth();
  renderNav();
  ensureBackdrop();
});
