const jobs = [
  { id: "DT-4821", name: "climate-model-v4", owner: "mchen", partition: "GPU", status: "Running", elapsed: "02:14:38" },
  { id: "DT-4820", name: "protein-folding-batch", owner: "rpatel", partition: "GPU", status: "Running", elapsed: "01:48:12" },
  { id: "DT-4819", name: "fluid-dynamics-cfd", owner: "jdavis", partition: "CPU", status: "Running", elapsed: "00:56:04" },
  { id: "DT-4818", name: "llm-pretrain-13b", owner: "akim", partition: "GPU", status: "Queued", elapsed: "—" },
  { id: "DT-4817", name: "seismic-imaging-03", owner: "tnguyen", partition: "CPU", status: "Running", elapsed: "04:22:51" },
  { id: "DT-4816", name: "weather-ensemble-7", owner: "mchen", partition: "CPU", status: "Completed", elapsed: "00:38:09" },
  { id: "DT-4815", name: "molecular-dynamics", owner: "rpatel", partition: "GPU", status: "Running", elapsed: "03:07:26" },
  { id: "DT-4814", name: "image-segmentation", owner: "jlee", partition: "GPU", status: "Queued", elapsed: "—" },
  { id: "DT-4813", name: "genome-assembly-2", owner: "akim", partition: "CPU", status: "Failed", elapsed: "00:12:41" },
  { id: "DT-4812", name: "quantum-chemistry", owner: "jdavis", partition: "CPU", status: "Running", elapsed: "01:11:03" },
  { id: "DT-4811", name: "ocean-current-sim", owner: "tnguyen", partition: "CPU", status: "Queued", elapsed: "—" },
  { id: "DT-4810", name: "vision-transformer-eval", owner: "jlee", partition: "GPU", status: "Queued", elapsed: "—" },
];

const views = ["overview", "compute", "workloads", "storage", "terminal", "settings"];
const nodeData = Array.from({ length: 48 }, (_, index) => {
  const isGpu = index < 16;
  const num = String(isGpu ? index + 1 : index - 15).padStart(2, "0");
  return {
    name: `${isGpu ? "dt-gpu" : "dt-cpu"}-${num}`,
    partition: isGpu ? "GPU" : "CPU",
    processor: isGpu ? "4× NVIDIA H100" : "2× AMD EPYC 9654",
    memory: isGpu ? "512 GB" : "256 GB",
    gpu: isGpu ? "4× H100" : "—",
    utilization: 26 + ((index * 19 + 17) % 70),
    status: index === 14 || index === 33 ? "Draining" : "Healthy",
  };
});

function statusMarkup(status) {
  return `<span class="status-chip ${status.toLowerCase()}">${status}</span>`;
}

function jobMarkup(job) {
  return `<tr><td>${job.id}</td><td class="job-name">${escapeHtml(job.name)}</td><td class="owner">${escapeHtml(job.owner)}</td><td><span class="partition-tag ${job.partition.toLowerCase()}">${job.partition}</span></td><td>${statusMarkup(job.status)}</td><td class="mono">${job.elapsed}</td><td><button class="row-action" aria-label="More actions for ${job.id}" title="Demo action">···</button></td></tr>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function renderJobs() {
  const recent = document.querySelector("#recent-jobs");
  const all = document.querySelector("#all-jobs");
  if (recent) recent.innerHTML = jobs.slice(0, 5).map(jobMarkup).join("");
  const search = (document.querySelector("#job-search")?.value || "").trim().toLowerCase();
  const status = document.querySelector("#job-status-filter")?.value || "all";
  const filtered = jobs.filter((job) => {
    const matchesText = `${job.id} ${job.name} ${job.owner} ${job.partition}`.toLowerCase().includes(search);
    return matchesText && (status === "all" || job.status === status);
  });
  if (all) all.innerHTML = filtered.length ? filtered.map(jobMarkup).join("") : '<tr><td colspan="7" class="empty-row">No workloads match your filters.</td></tr>';
  const resultCount = document.querySelector("#job-result-count");
  if (resultCount) resultCount.textContent = `${filtered.length} jobs`;
  const running = jobs.filter((job) => job.status === "Running").length;
  const activeStat = document.querySelector("#active-job-stat");
  if (activeStat) activeStat.innerHTML = `${jobs.filter((job) => job.status === "Running" || job.status === "Queued").length}<span class="stat-unit">jobs</span>`;
  const navCount = document.querySelector("#nav-job-count");
  if (navCount) navCount.textContent = String(jobs.filter((job) => job.status === "Running" || job.status === "Queued").length);
  const runningLabel = document.querySelector(".stat-card:nth-child(4) .stat-foot .positive");
  if (runningLabel) runningLabel.textContent = `● ${running} running`;
  const queuedLabel = document.querySelector(".stat-card:nth-child(4) .stat-foot span:last-child");
  if (queuedLabel) queuedLabel.textContent = `${jobs.filter((job) => job.status === "Queued").length} queued`;
}

function renderNodes() {
  const table = document.querySelector("#nodes-table");
  if (!table) return;
  const search = (document.querySelector("#node-search")?.value || "").trim().toLowerCase();
  const partition = document.querySelector("#partition-filter")?.value || "all";
  const filtered = nodeData.filter((node) =>
    (partition === "all" || node.partition.toLowerCase() === partition)
    && `${node.name} ${node.processor} ${node.partition} ${node.status}`.toLowerCase().includes(search));
  table.innerHTML = filtered.map((node) => `<tr><td class="mono">${node.name}</td><td><span class="partition-tag ${node.partition.toLowerCase()}">${node.partition}</span></td><td>${node.processor}</td><td>${node.memory}</td><td>${node.gpu}</td><td><div class="table-progress"><span style="width:${node.utilization}%"></span></div>${node.utilization}%</td><td><span class="node-health ${node.status === "Draining" ? "draining" : ""}">${node.status}</span></td></tr>`).join("")
    || '<tr><td colspan="7" class="empty-row">No nodes match your filters.</td></tr>';
  document.querySelector("#node-result-count").textContent = `${filtered.length} nodes`;
}

function showView(name) {
  if (!views.includes(name)) return;
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${name}`));
  document.querySelectorAll(".nav-item[data-view]").forEach((item) => item.classList.toggle("active", item.dataset.view === name));
  document.querySelector("#current-crumb").textContent = name === "compute" ? "Compute nodes" : name === "workloads" ? "Workloads" : name === "terminal" ? "Command line" : name === "settings" ? "System settings" : name.charAt(0).toUpperCase() + name.slice(1);
  if (name === "compute") renderNodes();
  if (name === "workloads") renderJobs();
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => showView(item.dataset.view));
});
document.querySelectorAll("[data-navigate]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.navigate));
});

const dialog = document.querySelector("#job-dialog");
document.querySelectorAll("#new-job-button, #workloads-new-job").forEach((button) => {
  button.addEventListener("click", () => dialog.showModal());
});
document.querySelector("#job-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const form = new FormData(event.currentTarget);
  const name = String(form.get("name")).trim();
  const owner = String(form.get("owner")).trim();
  if (!name || !owner) return;
  const nextId = 4821 + jobs.length - 12 + 1;
  jobs.unshift({ id: `DT-${nextId}`, name, owner, partition: String(form.get("partition")), status: "Queued", elapsed: "—" });
  event.currentTarget.reset();
  document.querySelector("#workload-owner").value = "jdavis";
  dialog.close();
  renderJobs();
  showToast(`${name} added to the simulated queue.`);
});

document.querySelector("#job-search").addEventListener("input", renderJobs);
document.querySelector("#job-status-filter").addEventListener("change", renderJobs);
document.querySelector("#node-search").addEventListener("input", renderNodes);
document.querySelector("#partition-filter").addEventListener("change", renderNodes);
document.querySelector("#refresh-nodes").addEventListener("click", () => {
  renderNodes();
  showToast("Simulated node status refreshed.");
});
document.querySelector("#refresh-storage").addEventListener("click", () => showToast("Simulated storage status refreshed."));

const terminal = document.querySelector("#terminal-output");
const shellCommands = {
  help: () => [
    "Available demo commands:",
    "  status       Show cluster summary",
    "  nodes        List compute nodes",
    "  jobs         List active workloads",
    "  jobs submit  Describe the simulated job submission form",
    "  clear        Clear terminal output",
    "  help         Show this message",
  ],
  status: () => ["Cluster: dark-tower-01", "State: ONLINE (simulated)", "Nodes: 48 total · 46 healthy · 2 draining", `Workloads: ${jobs.filter((job) => job.status === "Running").length} running · ${jobs.filter((job) => job.status === "Queued").length} queued`, "CPU utilization: 72% · Memory allocated: 75%"],
  nodes: () => nodeData.slice(0, 8).map((node) => `${node.name.padEnd(13)} ${node.partition.padEnd(4)} ${String(node.utilization).padStart(2)}%  ${node.status}` ).concat(["... 40 more nodes (use the Compute nodes view to browse all)"]),
  jobs: () => jobs.slice(0, 8).map((job) => `${job.id}  ${job.status.padEnd(9)} ${job.partition.padEnd(4)} ${job.name}`).concat(jobs.length > 8 ? [`... ${jobs.length - 8} more workloads`] : []),
  "jobs submit": () => ["Interactive job submission is available via the “Submit a job” button.", "This demo shell does not execute or submit real commands."],
};

document.querySelector("#terminal-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.querySelector("#terminal-input");
  const command = input.value.trim().toLowerCase().replace(/\s+/g, " ");
  if (!command) return;
  const prompt = document.createElement("p");
  prompt.textContent = `dt-admin@dark-tower-01:~$ ${input.value.trim()}`;
  terminal.append(prompt);
  input.value = "";
  if (command === "clear") {
    terminal.innerHTML = "";
    return;
  }
  const response = shellCommands[command];
  if (!response) {
    const line = document.createElement("p");
    line.className = "terminal-warn";
    line.textContent = `Command not found: ${command}. Try 'help'.`;
    terminal.append(line);
  } else {
    response().forEach((text, index) => {
      const line = document.createElement("p");
      if (command === "help" && index === 0) line.className = "terminal-success";
      line.textContent = text;
      terminal.append(line);
    });
  }
  terminal.scrollTop = terminal.scrollHeight;
});
document.querySelector("#clear-terminal").addEventListener("click", () => { terminal.innerHTML = ""; });
document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  showView("overview");
});

function updateClock() {
  document.querySelector("#clock").textContent = `${new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date())} UTC`;
  document.querySelector("#date-label").textContent = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date()).toUpperCase();
}
updateClock();
window.setInterval(updateClock, 1000);
renderJobs();
