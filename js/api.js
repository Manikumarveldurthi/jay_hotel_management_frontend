// Thin fetch wrapper: attaches the JWT, points at the backend, and turns
// error responses into readable messages the UI can show directly.
const API_BASE =
    (window.location.hostname === "localhost" ||
     window.location.hostname === "127.0.0.1")
        ? "http://localhost:8080/api"
        : "https://jay-hotel-management-backend.onrender.com/api";

function getToken() {
  return localStorage.getItem("hotel_token");
}

function requireAuth() {
  if (!getToken() && !window.location.pathname.endsWith("index.html") && window.location.pathname !== "/") {
    window.location.href = "index.html";
  }
}

async function api(path, options = {}) {
  const headers = Object.assign(
    { "Content-Type": "application/json" },
    options.headers || {}
  );
  const token = getToken();
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));

  if (res.status === 401) {
    localStorage.removeItem("hotel_token");
    window.location.href = "index.html";
    throw new Error("Session expired. Please log in again.");
  }

  if (res.status === 204) return null;

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : await res.blob();

  if (!res.ok) {
    const message = (isJson && body && body.message) ? body.message : "Something went wrong. Please try again.";
    const err = new Error(message);
    err.fieldErrors = isJson && body ? body.fieldErrors : null;
    throw err;
  }
  return body;
}

const Api = {
  get: (path) => api(path, { method: "GET" }),
  post: (path, data) => api(path, { method: "POST", body: JSON.stringify(data) }),
  put: (path, data) => api(path, { method: "PUT", body: JSON.stringify(data) }),
  del: (path) => api(path, { method: "DELETE" }),
  async downloadBlob(path, filename) {
    const headers = {};
    const token = getToken();
    if (token) headers["Authorization"] = "Bearer " + token;
    const res = await fetch(API_BASE + path, { headers });
    if (!res.ok) throw new Error("Could not generate the file. Please try again.");
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }
};

function showToast(message, type = "") {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = "toast " + type;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function formatCurrency(amount) {
  const n = Number(amount || 0);
  return "\u20b9" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function currentYearMonth() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}

function todayIso() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function categoryLabel(cat) {
  const labels = {
    ELECTRICITY: "Electricity", WATER: "Water", MAINTENANCE: "Maintenance", REPAIRS: "Repairs",
    CLEANING: "Cleaning", INTERNET: "Internet", SUPPLIES: "Supplies", FOOD_OTHER: "Food/Other",
    TRANSPORT: "Transport", OTHER: "Other"
  };
  return labels[cat] || cat;
}

const EXPENSE_CATEGORIES = ["ELECTRICITY", "WATER", "MAINTENANCE", "REPAIRS", "CLEANING", "INTERNET", "SUPPLIES", "FOOD_OTHER", "TRANSPORT", "OTHER"];
