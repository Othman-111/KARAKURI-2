const STORAGE_KEY = "karakuri_dashboard_entries_v1";

const themeToggle = document.getElementById("theme-toggle");
const lastUpdate = document.getElementById("last-update");
const summarySub = document.getElementById("summary-sub");
const summaryStops = document.getElementById("summary-stops");
const summaryStopsSub = document.getElementById("summary-stops-sub");
const summaryRate = document.getElementById("summary-rate");
const summaryPlanned = document.getElementById("summary-planned");
const kpiStop1 = document.getElementById("kpi-stop1");
const kpiStop1Sub = document.getElementById("kpi-stop1-sub");
const kpiStop2 = document.getElementById("kpi-stop2");
const kpiStop2Sub = document.getElementById("kpi-stop2-sub");
const kpiStop3 = document.getElementById("kpi-stop3");
const kpiStop3Sub = document.getElementById("kpi-stop3-sub");
const maxStopNote = document.getElementById("max-stop-note");
const stopsBody = document.getElementById("stops-body");
const stopsChart = document.getElementById("stops-chart");
const stopsEmpty = document.getElementById("stops-empty");

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeToggle) {
    themeToggle.setAttribute("aria-label", theme === "dark" ? "Mode sombre" : "Mode clair");
    themeToggle.setAttribute("title", theme === "dark" ? "Mode sombre" : "Mode clair");
  }
}

function setTheme(theme) {
  applyTheme(theme);
  localStorage.setItem("karakuri_theme", theme);
}

function initTheme() {
  const saved = localStorage.getItem("karakuri_theme");
  if (saved) {
    applyTheme(saved);
    return;
  }
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    applyTheme("dark");
  } else {
    applyTheme("light");
  }
}

function normalizeEntry(entry) {
  const stops1 = Number(entry.stops1) || 0;
  const stops2 = Number(entry.stops2) || 0;
  const stops3 = Number(entry.stops3) || 0;
  const stopsTotalRaw = Number(entry.stopsTotal);
  const stopsLegacy = Number(entry.stops);
  const stopsTotal = Number.isFinite(stopsTotalRaw)
    ? stopsTotalRaw
    : Number.isFinite(stopsLegacy)
      ? stopsLegacy
      : stops1 + stops2 + stops3;

  return {
    ...entry,
    stops1,
    stops2,
    stops3,
    stopsTotal,
  };
}

function getStopsTotal(entry) {
  return Number(entry.stopsTotal) || 0;
}

function loadEntries() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(normalizeEntry);
    }
  } catch (err) {
    return [];
  }
  return [];
}

function formatPercent(value) {
  if (!Number.isFinite(value)) {
    return "--";
  }
  return `${(value * 100).toFixed(1)}%`;
}

function updateClock() {
  if (lastUpdate) {
    lastUpdate.textContent = `Heure: ${new Date().toLocaleTimeString("fr-FR")}`;
  }
}

function resetDashboard() {
  if (summarySub) {
    summarySub.textContent = "Aucune donnee importee.";
  }
  if (summaryStops) {
    summaryStops.textContent = "--";
  }
  if (summaryStopsSub) {
    summaryStopsSub.textContent = "--";
  }
  if (summaryRate) {
    summaryRate.textContent = "--";
  }
  if (summaryPlanned) {
    summaryPlanned.textContent = "--";
  }
  if (kpiStop1) {
    kpiStop1.textContent = "--";
    kpiStop1Sub.textContent = "--";
  }
  if (kpiStop2) {
    kpiStop2.textContent = "--";
    kpiStop2Sub.textContent = "--";
  }
  if (kpiStop3) {
    kpiStop3.textContent = "--";
    kpiStop3Sub.textContent = "--";
  }
  if (maxStopNote) {
    maxStopNote.textContent = "Aucun arret declare.";
  }
}

function updateDashboard(entry) {
  if (!entry) {
    resetDashboard();
    return;
  }

  const planned = Number(entry.planned) || 0;
  const stopsTotal = getStopsTotal(entry);
  const stopRate = planned > 0 ? stopsTotal / planned : 0;

  if (summarySub) {
    summarySub.textContent = `Equipe ${entry.team} - ${entry.date}`;
  }
  if (summaryStops) {
    summaryStops.textContent = `${stopsTotal} min`;
  }
  if (summaryStopsSub) {
    summaryStopsSub.textContent = `${formatPercent(stopRate)} du planifie`;
  }
  if (summaryRate) {
    summaryRate.textContent = formatPercent(stopRate);
  }
  if (summaryPlanned) {
    summaryPlanned.textContent = `${planned} min`;
  }

  const stop1 = Number(entry.stops1) || 0;
  const stop2 = Number(entry.stops2) || 0;
  const stop3 = Number(entry.stops3) || 0;
  const stopRate1 = planned > 0 ? stop1 / planned : 0;
  const stopRate2 = planned > 0 ? stop2 / planned : 0;
  const stopRate3 = planned > 0 ? stop3 / planned : 0;

  if (kpiStop1) {
    kpiStop1.textContent = `${stop1} min`;
    kpiStop1Sub.textContent = formatPercent(stopRate1);
  }
  if (kpiStop2) {
    kpiStop2.textContent = `${stop2} min`;
    kpiStop2Sub.textContent = formatPercent(stopRate2);
  }
  if (kpiStop3) {
    kpiStop3.textContent = `${stop3} min`;
    kpiStop3Sub.textContent = formatPercent(stopRate3);
  }

  if (maxStopNote) {
    const stops = [
      { label: "Poste <span class=\"poste-num\">1</span>", value: stop1 },
      { label: "Poste <span class=\"poste-num\">2</span>", value: stop2 },
      { label: "Poste <span class=\"poste-num\">3</span>", value: stop3 },
    ];
    const maxStop = stops.reduce((max, current) => (current.value > max.value ? current : max), stops[0]);
    if (maxStop.value === 0) {
      maxStopNote.textContent = "Aucun arret declare.";
    } else {
      maxStopNote.innerHTML = `${maxStop.label} a le temps d'arret le plus long.`;
    }
  }
}

function updateStopsHistory(entries) {
  if (!stopsBody || !stopsChart) {
    return;
  }

  const recent = entries.slice(-10);
  if (stopsEmpty) {
    stopsEmpty.classList.toggle("show", recent.length === 0);
  }

  stopsBody.innerHTML = "";
  if (recent.length === 0) {
    stopsBody.innerHTML = "<tr class=\"empty-row\"><td colspan=\"6\">Aucune donnee pour l'instant.</td></tr>";
    drawCountChart(stopsChart, [], []);
    return;
  }

  const reversed = [...recent].reverse();
  reversed.forEach((entry) => {
    const planned = Number(entry.planned) || 0;
    const stopsTotal = getStopsTotal(entry);
    const stop1 = Number(entry.stops1) || 0;
    const stop2 = Number(entry.stops2) || 0;
    const stop3 = Number(entry.stops3) || 0;
    const stopRate = planned > 0 ? stopsTotal / planned : 0;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${entry.team}</td>
      <td>${stopsTotal}</td>
      <td>${stop1}</td>
      <td>${stop2}</td>
      <td>${stop3}</td>
      <td>${formatPercent(stopRate)}</td>
    `;
    stopsBody.appendChild(row);
  });

  const values = recent.map((entry) => getStopsTotal(entry));
  drawCountChart(stopsChart, recent.map((entry) => entry.date.slice(5)), values);
}

function drawCountChart(canvas, labels, values) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const rootStyles = getComputedStyle(document.documentElement);
  const strokeColor = rootStyles.getPropertyValue("--stroke").trim() || "#d9dde2";
  const accentColor = rootStyles.getPropertyValue("--accent").trim() || "#c7352a";
  const mutedColor = rootStyles.getPropertyValue("--muted").trim() || "#5c636a";
  const parentWidth = canvas.parentElement.clientWidth;
  const height = 240;
  const ratio = window.devicePixelRatio || 1;

  canvas.width = parentWidth * ratio;
  canvas.height = height * ratio;
  canvas.style.width = `${parentWidth}px`;
  canvas.style.height = `${height}px`;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, parentWidth, height);

  if (values.length === 0) {
    return;
  }

  const padding = 40;
  const width = parentWidth - padding * 2;
  const chartHeight = height - padding * 2;
  const maxValue = Math.max(...values, 1);

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, padding + chartHeight);
  ctx.stroke();

  for (let i = 0; i <= 4; i += 1) {
    const y = padding + (chartHeight * i) / 4;
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(padding + width, y);
    ctx.stroke();
  }

  ctx.fillStyle = mutedColor;
  ctx.font = "12px IBM Plex Sans, Trebuchet MS, sans-serif";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  for (let i = 0; i <= 4; i += 1) {
    const y = padding + (chartHeight * i) / 4;
    const value = Math.round(maxValue * (1 - i / 4));
    ctx.fillText(`${value}`, padding - 8, y);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const stepX = values.length > 1 ? width / (values.length - 1) : 0;

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  values.forEach((value, index) => {
    const normalized = value / maxValue;
    const x = padding + index * stepX;
    const y = padding + chartHeight * (1 - normalized);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  ctx.fillStyle = accentColor;
  values.forEach((value, index) => {
    const normalized = value / maxValue;
    const x = padding + index * stepX;
    const y = padding + chartHeight * (1 - normalized);
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = mutedColor;
  ctx.font = "12px IBM Plex Sans, Trebuchet MS, sans-serif";
  labels.forEach((label, index) => {
    if (index % 2 === 0 || labels.length <= 6) {
      const x = padding + index * stepX;
      ctx.fillText(label, x - 12, height - 10);
    }
  });
}

const entries = loadEntries();

initTheme();
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
  });
}

updateClock();
setInterval(updateClock, 1000);
updateDashboard(entries[entries.length - 1]);
updateStopsHistory(entries);
window.addEventListener("resize", () => updateStopsHistory(entries));
