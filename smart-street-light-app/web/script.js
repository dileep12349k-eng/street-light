const STORAGE_KEY = "lightwatch_complaints_v1";
const form = document.getElementById("fault-form");
const photoInput = document.getElementById("photo");
let selectedPhoto = "";

function getReports() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); }
  catch { return []; }
}
function saveReports(reports) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}
function makeId() {
  return "LW-" + Date.now().toString().slice(-7);
}
function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[c]);
}
function statusClass(status) {
  return status.toLowerCase().replaceAll(" ", "-");
}
function updateStats() {
  const reports = getReports();
  const resolved = reports.filter(r => r.status === "Resolved").length;
  const pending = reports.filter(r => r.status !== "Resolved").length;
  document.getElementById("total-count").textContent = reports.length;
  document.getElementById("pending-count").textContent = pending;
  document.getElementById("resolved-count").textContent = resolved;
  document.getElementById("report-count").textContent = `${reports.length} report${reports.length === 1 ? "" : "s"}`;
  document.getElementById("admin-total").textContent = reports.length;
  document.getElementById("admin-open").textContent = pending;
  document.getElementById("admin-resolved").textContent = resolved;
}
function renderCitizenReports() {
  const reports = getReports().slice().reverse();
  const root = document.getElementById("citizen-reports");
  if (!reports.length) {
    root.innerHTML = '<div class="empty-state"><span>☼</span><h4>No reports yet</h4><p>Your submitted complaints will appear here.</p></div>';
    return;
  }
  root.innerHTML = reports.map(r => `
    <article class="report-item">
      <div class="report-top"><span class="report-id">${safe(r.id)}</span><span class="status ${statusClass(r.status)}">${safe(r.status)}</span></div>
      <h4>${safe(r.faultType)}</h4>
      <p>⌖ ${safe(r.location)}</p><p>Submitted by ${safe(r.reporter)} · ${safe(r.date)}</p>
      <p>${safe(r.description)}</p>
      ${r.photo ? `<img class="report-photo" src="${r.photo}" alt="Uploaded fault evidence">` : ""}
    </article>`).join("");
}
function renderAdminRows() {
  const reports = getReports().slice().reverse();
  const root = document.getElementById("admin-rows");
  if (!reports.length) {
    root.innerHTML = '<tr><td colspan="6" class="table-empty">No complaints have been submitted.</td></tr>';
    return;
  }
  root.innerHTML = reports.map(r => `
    <tr>
      <td><strong>${safe(r.id)}</strong><br>${safe(r.reporter)}</td>
      <td>${safe(r.location)}</td><td>${safe(r.faultType)}</td><td>${safe(r.date)}</td>
      <td><span class="status ${statusClass(r.status)}">${safe(r.status)}</span></td>
      <td><select class="status-select" data-id="${safe(r.id)}" aria-label="Update status for ${safe(r.id)}">
        ${["Pending","Assigned","In Progress","Resolved"].map(s => `<option ${r.status===s?"selected":""}>${s}</option>`).join("")}
      </select></td>
    </tr>`).join("");
}
function refresh() { updateStats(); renderCitizenReports(); renderAdminRows(); }

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  selectedPhoto = "";
  if (!file) { document.getElementById("file-note").textContent = "You can attach one image (up to 5 MB)."; return; }
  if (!file.type.startsWith("image/")) {
    photoInput.value = "";
    document.getElementById("file-note").textContent = "Please choose an image file.";
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    photoInput.value = "";
    document.getElementById("file-note").textContent = "Image is larger than 5 MB. Please choose a smaller image.";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => { selectedPhoto = reader.result; };
  reader.readAsDataURL(file);
  document.getElementById("file-note").textContent = `${file.name} selected`;
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(form);
  const report = {
    id: makeId(),
    reporter: data.get("reporter").trim(),
    location: data.get("location").trim(),
    faultType: data.get("faultType"),
    poleId: data.get("poleId").trim(),
    description: data.get("description").trim(),
    photo: selectedPhoto,
    status: "Pending",
    date: new Date().toLocaleDateString("en-IN")
  };
  const reports = getReports();
  reports.push(report);
  try {
    saveReports(reports);
  } catch {
    document.getElementById("form-message").textContent = "Could not save this report. Try removing the photo or using a smaller image.";
    return;
  }
  form.reset();
  selectedPhoto = "";
  document.getElementById("file-note").textContent = "You can attach one image (up to 5 MB).";
  document.getElementById("form-message").textContent = `Complaint ${report.id} submitted successfully.`;
  refresh();
});

document.getElementById("admin-rows").addEventListener("change", event => {
  if (!event.target.matches(".status-select")) return;
  const reports = getReports();
  const report = reports.find(r => r.id === event.target.dataset.id);
  if (report) {
    report.status = event.target.value;
    saveReports(reports);
    refresh();
  }
});

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b === button));
    const admin = button.dataset.view === "admin";
    document.getElementById("citizen-view").hidden = admin;
    document.getElementById("admin-view").hidden = !admin;
    if (admin) renderAdminRows();
  });
});

refresh();
