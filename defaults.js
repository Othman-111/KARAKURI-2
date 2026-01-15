const STORAGE_KEY = "karakuri_dashboard_entries_v1";

const themeToggle = document.getElementById("theme-toggle");
const lastUpdate = document.getElementById("last-update");
const summarySub = document.getElementById("summary-sub");
const summaryDefects = document.getElementById("summary-defects");
const summaryDefectsSub = document.getElementById("summary-defects-sub");
const summaryRate = document.getElementById("summary-rate");
const summaryPieces = document.getElementById("summary-pieces");
const kpiDefect1 = document.getElementById("kpi-defect1");
const kpiDefect1Sub = document.getElementById("kpi-defect1-sub");
const kpiDefect2 = document.getElementById("kpi-defect2");
const kpiDefect2Sub = document.getElementById("kpi-defect2-sub");
const kpiDefect3 = document.getElementById("kpi-defect3");
const kpiDefect3Sub = document.getElementById("kpi-defect3-sub");
const maxDefectNote = document.getElementById("max-defect-note");
const defectsBody = document.getElementById("defects-body");
const defectsChart = document.getElementById("defects-chart");
const defectsEmpty = document.getElementById("defects-empty");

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
  const defects1 = Number(entry.defects1) || 0;
  const defects2 = Number(entry.defects2) || 0;
  const defects3 = Number(entry.defects3) || 0;
  const defectsTotalRaw = Number(entry.defectsTotal);
  const defectsLegacy = Number(entry.defects);
  const defectsTotal = Number.isFinite(defectsTotalRaw)
    ? defectsTotalRaw
    : Number.isFinite(defectsLegacy)
      ? defectsLegacy
      : defects1 + defects2 + defects3;

  return {
    ...entry,
    defects1,
    defects2,
    defects3,
    defectsTotal,
  };
}

function getDefectsTotal(entry) {
  return Number(entry.defectsTotal) || 0;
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
  if (summaryDefects) {
    summaryDefects.textContent = "--";
  }
  if (summaryDefectsSub) {
    summaryDefectsSub.textContent = "--";
  }
  if (summaryRate) {
    summaryRate.textContent = "--";
  }
  if (summaryPieces) {
    summaryPieces.textContent = "--";
  }
  if (kpiDefect1) {
    kpiDefect1.textContent = "--";
    kpiDefect1Sub.textContent = "--";
  }
  if (kpiDefect2) {
    kpiDefect2.textContent = "--";
    kpiDefect2Sub.textContent = "--";
  }
  if (kpiDefect3) {
    kpiDefect3.textContent = "--";
    kpiDefect3Sub.textContent = "--";
  }
  if (maxDefectNote) {
    maxDefectNote.textContent = "Aucun defaut declare.";
  }
}

function updateDashboard(entry) {
  if (!entry) {
    resetDashboard();
    return;
  }

  const pieces = Number(entry.pieces) || 0;
  const defectsTotal = getDefectsTotal(entry);
  const defectRate = pieces > 0 ? defectsTotal / pieces : 0;

  if (summarySub) {
    summarySub.textContent = `Equipe ${entry.team} - ${entry.date}`;
  }
  if (summaryDefects) {
    summaryDefects.textContent = `${defectsTotal}`;
  }
  if (summaryDefectsSub) {
    summaryDefectsSub.textContent = `${defectsTotal}/${pieces}`;
  }
  if (summaryRate) {
    summaryRate.textContent = formatPercent(defectRate);
  }
  if (summaryPieces) {
    summaryPieces.textContent = `${pieces}`;
  }

  const defect1 = Number(entry.defects1) || 0;
  const defect2 = Number(entry.defects2) || 0;
  const defect3 = Number(entry.defects3) || 0;
  const defectRate1 = pieces > 0 ? defect1 / pieces : 0;
  const defectRate2 = pieces > 0 ? defect2 / pieces : 0;
  const defectRate3 = pieces > 0 ? defect3 / pieces : 0;

  if (kpiDefect1) {
    kpiDefect1.textContent = `${defect1}`;
    kpiDefect1Sub.textContent = formatPercent(defectRate1);
  }
  if (kpiDefect2) {
    kpiDefect2.textContent = `${defect2}`;
    kpiDefect2Sub.textContent = formatPercent(defectRate2);
  }
  if (kpiDefect3) {
    kpiDefect3.textContent = `${defect3}`;
    kpiDefect3Sub.textContent = formatPercent(defectRate3);
  }

  if (maxDefectNote) {
    const defects = [
      { label: "Poste <span class=\"poste-num\">1</span>", value: defect1 },
      { label: "Poste <span class=\"poste-num\">2</span>", value: defect2 },
      { label: "Poste <span class=\"poste-num\">3</span>", value: defect3 },
    ];
    const maxDefect = defects.reduce((max, current) => (current.value > max.value ? current : max), defects[0]);
    if (maxDefect.value === 0) {
      maxDefectNote.textContent = "Aucun defaut declare.";
    } else {
      maxDefectNote.innerHTML = `${maxDefect.label} a le plus de defauts.`;
    }
  }
}

function updateDefectsHistory(entries) {
  if (!defectsBody || !defectsChart) {
    return;
  }

  const recent = entries.slice(-10);
  if (defectsEmpty) {
    defectsEmpty.classList.toggle("show", recent.length === 0);
  }

  defectsBody.innerHTML = "";
  if (recent.length === 0) {
    defectsBody.innerHTML = "<tr class=\"empty-row\"><td colspan=\"6\">Aucune donnee pour l'instant.</td></tr>";
    drawCountChart(defectsChart, [], []);
    return;
  }

  const reversed = [...recent].reverse();
  reversed.forEach((entry) => {
    const pieces = Number(entry.pieces) || 0;
    const defectsTotal = getDefectsTotal(entry);
    const defect1 = Number(entry.defects1) || 0;
    const defect2 = Number(entry.defects2) || 0;
    const defect3 = Number(entry.defects3) || 0;
    const defectRate = pieces > 0 ? defectsTotal / pieces : 0;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${entry.team}</td>
      <td>${defectsTotal}</td>
      <td>${defect1}</td>
      <td>${defect2}</td>
      <td>${defect3}</td>
      <td>${formatPercent(defectRate)}</td>
    `;
    defectsBody.appendChild(row);
  });

  const values = recent.map((entry) => getDefectsTotal(entry));
  drawCountChart(defectsChart, recent.map((entry) => entry.date.slice(5)), values);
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
updateDefectsHistory(entries);
window.addEventListener("resize", () => updateDefectsHistory(entries));
