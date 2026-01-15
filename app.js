const STORAGE_KEY = "karakuri_dashboard_entries_v1";
const WHY_STORAGE_KEY = "karakuri_why_entries_v1";
const DEFAULT_TARGET_TRS = 0.7;

const form = document.getElementById("entry-form");
const historyBody = document.getElementById("history-body");
const chartCanvas = document.getElementById("trs-chart");
const trsEmpty = document.getElementById("trs-empty");
const defectsBody = document.getElementById("defects-body");
const defectsChart = document.getElementById("defects-chart");
const defectsEmpty = document.getElementById("defects-empty");
const stopsBody = document.getElementById("stops-body");
const stopsChart = document.getElementById("stops-chart");
const stopsEmpty = document.getElementById("stops-empty");
const trsRing = document.getElementById("trs-ring");
const trsValue = document.getElementById("trs-value");
const heroTitle = document.getElementById("hero-title");
const heroSub = document.getElementById("hero-sub");
const alertBox = document.getElementById("alert-box");
const alertText = document.getElementById("alert-text");
const lastUpdate = document.getElementById("last-update");
const themeToggle = document.getElementById("theme-toggle");
const targetInput = document.getElementById("target-input");
const targetBadge = document.getElementById("trs-target-badge");
const importBtn = document.getElementById("import-csv");
const exportBtn = document.getElementById("export-excel");
const importFile = document.getElementById("import-file");
const clearBtn = document.getElementById("clear-history");
const stopsTotalEl = document.getElementById("stops-total");
const defectsTotalEl = document.getElementById("defects-total");
const whyForm = document.getElementById("why-form");
const whyBody = document.getElementById("why-body");
const clearWhyBtn = document.getElementById("clear-why");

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


const kpiDispo = document.getElementById("kpi-dispo");
const kpiDispoSub = document.getElementById("kpi-dispo-sub");
const kpiPerf = document.getElementById("kpi-perf");
const kpiPerfSub = document.getElementById("kpi-perf-sub");
const kpiQual = document.getElementById("kpi-qual");
const kpiQualSub = document.getElementById("kpi-qual-sub");
const kpiProd = document.getElementById("kpi-prod");
const kpiProdSub = document.getElementById("kpi-prod-sub");
const kpiDefauts = document.getElementById("kpi-defauts");
const kpiDefautsSub = document.getElementById("kpi-defauts-sub");
const kpiArret = document.getElementById("kpi-arret");
const kpiArretSub = document.getElementById("kpi-arret-sub");
const kpiStop1 = document.getElementById("kpi-stop1");
const kpiStop1Sub = document.getElementById("kpi-stop1-sub");
const kpiStop2 = document.getElementById("kpi-stop2");
const kpiStop2Sub = document.getElementById("kpi-stop2-sub");
const kpiStop3 = document.getElementById("kpi-stop3");
const kpiStop3Sub = document.getElementById("kpi-stop3-sub");
const maxStopNote = document.getElementById("max-stop-note");
const kpiDefect1 = document.getElementById("kpi-defect1");
const kpiDefect1Sub = document.getElementById("kpi-defect1-sub");
const kpiDefect2 = document.getElementById("kpi-defect2");
const kpiDefect2Sub = document.getElementById("kpi-defect2-sub");
const kpiDefect3 = document.getElementById("kpi-defect3");
const kpiDefect3Sub = document.getElementById("kpi-defect3-sub");
const maxDefectNote = document.getElementById("max-defect-note");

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

function saveEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function loadTargetTrs() {
  const raw = localStorage.getItem("karakuri_trs_target");
  const value = Number(raw);
  if (Number.isFinite(value) && value >= 0 && value <= 1) {
    return value;
  }
  return DEFAULT_TARGET_TRS;
}

function setTargetTrs(value) {
  targetTrs = clamp(value, 0, 1);
  localStorage.setItem("karakuri_trs_target", String(targetTrs));
  updateTargetUi();
  refresh();
}

function updateTargetUi() {
  if (targetBadge) {
    targetBadge.textContent = `Cible ${Math.round(targetTrs * 100)}%`;
  }
  if (targetInput) {
    targetInput.value = `${Math.round(targetTrs * 100)}`;
  }
}

function loadWhyEntries() {
  const raw = localStorage.getItem(WHY_STORAGE_KEY);
  if (!raw) {
    return [];
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    return [];
  }
  return [];
}

function saveWhyEntries(entries) {
  localStorage.setItem(WHY_STORAGE_KEY, JSON.stringify(entries));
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
    stops1,
    stops2,
    stops3,
    stopsTotal,
    defects1,
    defects2,
    defects3,
    defectsTotal,
    defects: defectsTotal,
  };
}

function getStopsTotal(entry) {
  return Number(entry.stopsTotal) || 0;
}

function getDefectsTotal(entry) {
  return Number(entry.defectsTotal) || 0;
}

function parseNumber(value) {
  if (value === null || value === undefined) {
    return NaN;
  }
  const normalized = String(value).replace(",", ".").trim();
  return Number(normalized);
}

function parseCSVLine(line, delimiter) {
  const cells = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === "\"") {
      if (inQuotes && line[i + 1] === "\"") {
        current += "\"";
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

function detectDelimiter(line) {
  const commaCount = (line.match(/,/g) || []).length;
  const semiCount = (line.match(/;/g) || []).length;
  return semiCount > commaCount ? ";" : ",";
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    return { entries: [], skipped: 0 };
  }

  let firstLine = lines[0].trim();
  let delimiter = detectDelimiter(firstLine);
  if (firstLine.toLowerCase().startsWith("sep=")) {
    delimiter = firstLine.slice(4, 5) || delimiter;
    lines.shift();
    if (lines.length === 0) {
      return { entries: [], skipped: 0 };
    }
    firstLine = lines[0].trim();
  }

  const header = parseCSVLine(firstLine, delimiter).map((cell) => cell.toLowerCase());
  const indexByKey = {};

  header.forEach((cell, index) => {
    const key = cell.replace(/[^a-z0-9]/gi, "");
    indexByKey[key] = index;
  });

  const getIndex = (name, aliases = []) => {
    const candidates = [name, ...aliases];
    for (const candidate of candidates) {
      const key = candidate.toLowerCase().replace(/[^a-z0-9]/gi, "");
      if (Object.prototype.hasOwnProperty.call(indexByKey, key)) {
        return indexByKey[key];
      }
    }
    return -1;
  };

  const idxDate = getIndex("date");
  const idxTeam = getIndex("team", ["equipe"]);
  const idxPlanned = getIndex("planned", ["tempsplanifie", "plannedmin"]);
  const idxStop1 = getIndex("stops1", ["stop1", "arret1", "poste1", "arretposte1", "stopsposte1"]);
  const idxStop2 = getIndex("stops2", ["stop2", "arret2", "poste2", "arretposte2", "stopsposte2"]);
  const idxStop3 = getIndex("stops3", ["stop3", "arret3", "poste3", "arretposte3", "stopsposte3"]);
  const idxStops = getIndex("stops", ["tempsarret", "arret", "stops_total", "tempsarrettotal", "arrettotal"]);
  const idxPieces = getIndex("pieces", ["piecestotales", "totales"]);
  const idxDefect1 = getIndex("defects1", [
    "defaut1",
    "defauts1",
    "defect1",
    "defauts_poste1",
    "defaut_poste1",
    "defautsposte1",
    "defautposte1",
    "defects_poste1",
    "defectsposte1",
    "defectposte1",
  ]);
  const idxDefect2 = getIndex("defects2", [
    "defaut2",
    "defauts2",
    "defect2",
    "defauts_poste2",
    "defaut_poste2",
    "defautsposte2",
    "defautposte2",
    "defects_poste2",
    "defectsposte2",
    "defectposte2",
  ]);
  const idxDefect3 = getIndex("defects3", [
    "defaut3",
    "defauts3",
    "defect3",
    "defauts_poste3",
    "defaut_poste3",
    "defautsposte3",
    "defautposte3",
    "defects_poste3",
    "defectsposte3",
    "defectposte3",
  ]);
  const idxDefectsTotal = getIndex("defects", [
    "defauts",
    "defauts_total",
    "defautsTotal",
    "defects_total",
    "defectsTotal",
    "defautstotal",
    "defauttotal",
  ]);
  const idxCycle = getIndex("idealcycle", ["cycleideal", "cycle"]);

  const entries = [];
  let skipped = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const row = parseCSVLine(lines[i], delimiter);
    const date = row[idxDate] || "";
    const team = row[idxTeam] || "-";
    const planned = parseNumber(row[idxPlanned]);
    const stop1Value = parseNumber(row[idxStop1]);
    const stop2Value = parseNumber(row[idxStop2]);
    const stop3Value = parseNumber(row[idxStop3]);
    const stopLegacy = parseNumber(row[idxStops]);
    const pieces = parseNumber(row[idxPieces]);
    const defect1Value = parseNumber(row[idxDefect1]);
    const defect2Value = parseNumber(row[idxDefect2]);
    const defect3Value = parseNumber(row[idxDefect3]);
    const defectsLegacy = parseNumber(row[idxDefectsTotal]);
    const idealCycle = parseNumber(row[idxCycle]);

    let stopsTotal = 0;
    let hasStopsParts = false;

    if (!Number.isNaN(stop1Value)) {
      stopsTotal += stop1Value;
      hasStopsParts = true;
    }
    if (!Number.isNaN(stop2Value)) {
      stopsTotal += stop2Value;
      hasStopsParts = true;
    }
    if (!Number.isNaN(stop3Value)) {
      stopsTotal += stop3Value;
      hasStopsParts = true;
    }
    if (!hasStopsParts) {
      stopsTotal = stopLegacy;
    }

    let defectsTotal = 0;
    let hasDefectParts = false;

    if (!Number.isNaN(defect1Value)) {
      defectsTotal += defect1Value;
      hasDefectParts = true;
    }
    if (!Number.isNaN(defect2Value)) {
      defectsTotal += defect2Value;
      hasDefectParts = true;
    }
    if (!Number.isNaN(defect3Value)) {
      defectsTotal += defect3Value;
      hasDefectParts = true;
    }
    if (!hasDefectParts) {
      defectsTotal = defectsLegacy;
    }

    if (!date || Number.isNaN(planned) || Number.isNaN(stopsTotal) || Number.isNaN(pieces) || Number.isNaN(defectsTotal) || Number.isNaN(idealCycle)) {
      skipped += 1;
      continue;
    }

    entries.push({
      date,
      team,
      planned,
      stops1: Number.isNaN(stop1Value) ? 0 : stop1Value,
      stops2: Number.isNaN(stop2Value) ? 0 : stop2Value,
      stops3: Number.isNaN(stop3Value) ? 0 : stop3Value,
      stopsTotal,
      pieces,
      defects1: Number.isNaN(defect1Value) ? 0 : defect1Value,
      defects2: Number.isNaN(defect2Value) ? 0 : defect2Value,
      defects3: Number.isNaN(defect3Value) ? 0 : defect3Value,
      defectsTotal,
      defects: defectsTotal,
      idealCycle,
    });
  }

  return { entries, skipped };
}

function toCSVValue(value, delimiter) {
  const text = String(value ?? "");
  if (text.includes("\"") || text.includes(delimiter) || text.includes("\n")) {
    return `"${text.replace(/\"/g, "\"\"")}"`;
  }
  return text;
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeXML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;")
    .replace(/\r?\n/g, "&#10;");
}

function buildWorksheetXML(name, rows) {
  const safeName = escapeXML(name);
  const rowXml = rows.map((row) => {
    const cells = row.map((cell) => (
      `<Cell><Data ss:Type="String">${escapeXML(cell)}</Data></Cell>`
    )).join("");
    return `<Row>${cells}</Row>`;
  }).join("");
  return `<Worksheet ss:Name="${safeName}"><Table>${rowXml}</Table></Worksheet>`;
}

function buildWorkbookXML(sheets) {
  const worksheets = sheets.map((sheet) => buildWorksheetXML(sheet.name, sheet.rows)).join("");
  return `<?xml version="1.0"?>` +
    `<?mso-application progid="Excel.Sheet"?>` +
    `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ` +
    `xmlns:o="urn:schemas-microsoft-com:office:office" ` +
    `xmlns:x="urn:schemas-microsoft-com:office:excel" ` +
    `xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet" ` +
    `xmlns:html="http://www.w3.org/TR/REC-html40">` +
    `${worksheets}</Workbook>`;
}

function exportCSV() {
  const header = [
    "date",
    "equipe",
    "planned",
    "stops_poste1",
    "stops_poste2",
    "stops_poste3",
    "stops_total",
    "pieces",
    "defects_poste1",
    "defects_poste2",
    "defects_poste3",
    "defects_total",
    "idealCycle",
    "TRS_%",
    "disponibilite_%",
    "performance_%",
    "qualite_%",
    "productivite/h",
    "taux_defauts_%",
  ];
  const rows = entries.map((entry) => {
    const metrics = computeMetrics(entry);
    const stopsTotal = getStopsTotal(entry);
    const defectsTotal = getDefectsTotal(entry);
    return [
      entry.date,
      entry.team,
      entry.planned,
      entry.stops1 ?? 0,
      entry.stops2 ?? 0,
      entry.stops3 ?? 0,
      stopsTotal,
      entry.pieces,
      entry.defects1 ?? 0,
      entry.defects2 ?? 0,
      entry.defects3 ?? 0,
      defectsTotal,
      entry.idealCycle,
      (clamp(metrics.trs, 0, 1) * 100).toFixed(1),
      (clamp(metrics.availability, 0, 1) * 100).toFixed(1),
      (clamp(metrics.performance, 0, 1) * 100).toFixed(1),
      (clamp(metrics.quality, 0, 1) * 100).toFixed(1),
      Number.isFinite(metrics.productivity) ? metrics.productivity.toFixed(1) : "",
      (metrics.defectRate * 100).toFixed(1),
    ];
  });
  const whyHeader = [
    "date",
    "equipe",
    "probleme",
    "pourquoi1",
    "pourquoi2",
    "pourquoi3",
    "pourquoi4",
    "pourquoi5",
    "cause_racine",
    "amelioration",
    "resultat",
    "note",
  ];
  const whyRows = whyEntries.map((entry) => ([
    entry.date,
    entry.team,
    entry.problem,
    entry.why1,
    entry.why2,
    entry.why3,
    entry.why4,
    entry.why5,
    entry.rootCause,
    entry.improvement,
    entry.result,
    entry.resultNote,
  ]));
  const workbookXml = buildWorkbookXML([
    { name: "Production", rows: [header, ...rows] },
    { name: "Analyses", rows: [whyHeader, ...whyRows] },
  ]);
  downloadFile(workbookXml, "karakuri-dashboard.xls", "application/vnd.ms-excel");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatPercent(value) {
  return `${(value * 100).toFixed(1)}%`;
}

function formatNumber(value, decimals = 0) {
  if (!Number.isFinite(value)) {
    return "--";
  }
  return value.toFixed(decimals);
}

function computeMetrics(entry) {
  const planned = Number(entry.planned) || 0;
  const stops = getStopsTotal(entry);
  const pieces = Number(entry.pieces) || 0;
  const defects = getDefectsTotal(entry);
  const idealCycle = Number(entry.idealCycle) || 0;
  const runTime = Math.max(planned - stops, 0);
  const availability = planned > 0 ? runTime / planned : 0;
  const theoretical = idealCycle > 0 ? (runTime * 60) / idealCycle : 0;
  const performance = theoretical > 0 ? pieces / theoretical : 0;
  const quality = pieces > 0 ? (pieces - defects) / pieces : 0;
  const trs = availability * performance * quality;
  const defectRate = pieces > 0 ? defects / pieces : 0;
  const productivity = runTime > 0 ? pieces / (runTime / 60) : 0;

  return {
    runTime,
    availability: clamp(availability, 0, 1.2),
    performance: clamp(performance, 0, 1.2),
    quality: clamp(quality, 0, 1.2),
    trs: clamp(trs, 0, 1.2),
    defectRate,
    productivity,
    theoretical,
  };
}

function resetKpis() {
  kpiDispo.textContent = "--";
  kpiDispoSub.textContent = "Temps planifie --";
  kpiPerf.textContent = "--";
  kpiPerfSub.textContent = "Theorique --";
  kpiQual.textContent = "--";
  kpiQualSub.textContent = "Pieces --";
  kpiProd.textContent = "--";
  kpiProdSub.textContent = "Pieces / heure --";
  kpiDefauts.textContent = "--";
  kpiDefautsSub.textContent = "Taux de defauts --";
  kpiArret.textContent = "--";
  kpiArretSub.textContent = "Temps arret --";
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

function updateDashboard(entry, metrics) {
  if (!entry) {
    trsRing.style.setProperty("--trs", "0%");
    trsValue.textContent = "0%";
    heroTitle.textContent = "Aucune donnee";
    heroSub.textContent = "Ajoute une saisie pour lancer le suivi.";
    alertBox.classList.remove("ok", "warn", "critical");
    alertText.textContent = `TRS cible ${Math.round(targetTrs * 100)}%.`;
    resetKpis();
    return;
  }

  const trsRatio = clamp(metrics.trs, 0, 1);
  const trsPercent = trsRatio * 100;
  const defectsTotal = getDefectsTotal(entry);
  trsRing.style.setProperty("--trs", `${trsPercent}%`);
  trsValue.textContent = formatPercent(trsRatio);
  heroTitle.textContent = `Equipe ${entry.team} - ${entry.date}`;
  heroSub.textContent = `${entry.pieces} pieces, ${defectsTotal} defauts, cycle ideal ${entry.idealCycle}s.`;

  alertBox.classList.remove("ok", "warn", "critical");
  const warnThreshold = Math.max(targetTrs - 0.1, 0);
  if (trsRatio >= targetTrs) {
    alertBox.classList.add("ok");
    alertText.textContent = "TRS au-dessus de la cible.";
  } else if (trsRatio >= warnThreshold) {
    alertBox.classList.add("warn");
    alertText.textContent = "TRS proche de la cible.";
  } else {
    alertBox.classList.add("critical");
    alertText.textContent = `TRS sous la cible ${Math.round(targetTrs * 100)}%.`;
  }

  kpiDispo.textContent = formatPercent(clamp(metrics.availability, 0, 1));
  kpiDispoSub.textContent = `Temps planifie ${entry.planned} min`;

  kpiPerf.textContent = formatPercent(clamp(metrics.performance, 0, 1));
  kpiPerfSub.textContent = `Theorique ${formatNumber(metrics.theoretical, 0)} pcs`;

  kpiQual.textContent = formatPercent(clamp(metrics.quality, 0, 1));
  const goodPieces = Math.max(entry.pieces - defectsTotal, 0);
  kpiQualSub.textContent = `${goodPieces} / ${entry.pieces}`;

  kpiProd.textContent = `${formatNumber(metrics.productivity, 1)} pcs/h`;
  kpiProdSub.textContent = `Temps run ${formatNumber(metrics.runTime, 0)} min`;

  kpiDefauts.textContent = formatPercent(metrics.defectRate);
  kpiDefautsSub.textContent = `${defectsTotal}/${entry.pieces}`;

  const stopsTotal = getStopsTotal(entry);
  kpiArret.textContent = `${stopsTotal} min`;
  kpiArretSub.textContent = `${formatPercent(entry.planned > 0 ? stopsTotal / entry.planned : 0)} du planifie`;

  const stop1 = Number(entry.stops1) || 0;
  const stop2 = Number(entry.stops2) || 0;
  const stop3 = Number(entry.stops3) || 0;
  const stopRate1 = entry.planned > 0 ? stop1 / entry.planned : 0;
  const stopRate2 = entry.planned > 0 ? stop2 / entry.planned : 0;
  const stopRate3 = entry.planned > 0 ? stop3 / entry.planned : 0;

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
      { label: "Poste 1", value: stop1 },
      { label: "Poste 2", value: stop2 },
      { label: "Poste 3", value: stop3 },
    ];
    const maxStop = stops.reduce((max, current) => (current.value > max.value ? current : max), stops[0]);
    if (maxStop.value === 0) {
      maxStopNote.textContent = "Aucun arret declare.";
    } else {
      maxStopNote.textContent = `${maxStop.label} a le temps d'arret le plus long.`;
    }
  }

  const defect1 = Number(entry.defects1) || 0;
  const defect2 = Number(entry.defects2) || 0;
  const defect3 = Number(entry.defects3) || 0;
  const defectRate1 = entry.pieces > 0 ? defect1 / entry.pieces : 0;
  const defectRate2 = entry.pieces > 0 ? defect2 / entry.pieces : 0;
  const defectRate3 = entry.pieces > 0 ? defect3 / entry.pieces : 0;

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
      { label: "Poste 1", value: defect1 },
      { label: "Poste 2", value: defect2 },
      { label: "Poste 3", value: defect3 },
    ];
    const maxDefect = defects.reduce((max, current) => (current.value > max.value ? current : max), defects[0]);
    if (maxDefect.value === 0) {
      maxDefectNote.textContent = "Aucun defaut declare.";
    } else {
      maxDefectNote.textContent = `${maxDefect.label} a le plus de defauts.`;
    }
  }
}

function updateHistory(entries) {
  if (!historyBody || !chartCanvas) {
    return;
  }

  const recent = entries.slice(-10);
  if (trsEmpty) {
    trsEmpty.classList.toggle("show", recent.length === 0);
  }

  historyBody.innerHTML = "";
  if (recent.length === 0) {
    historyBody.innerHTML = "<tr class=\"empty-row\"><td colspan=\"6\">Aucune donnee pour l'instant.</td></tr>";
    drawChart([]);
    return;
  }

  const reversed = [...recent].reverse();

  reversed.forEach((entry) => {
    const metrics = computeMetrics(entry);
    const row = document.createElement("tr");
    const stopsTotal = getStopsTotal(entry);
    const defectsTotal = getDefectsTotal(entry);
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${entry.team}</td>
      <td>${formatPercent(clamp(metrics.trs, 0, 1))}</td>
      <td>${entry.pieces}</td>
      <td>${defectsTotal}</td>
      <td>${stopsTotal} min</td>
    `;
    historyBody.appendChild(row);
  });

  drawChart(recent);
}

function drawChart(entries) {
  if (!chartCanvas) return;
  const ctx = chartCanvas.getContext("2d");
  const rootStyles = getComputedStyle(document.documentElement);
  const strokeColor = rootStyles.getPropertyValue("--stroke").trim() || "#d9dde2";
  const accentColor = rootStyles.getPropertyValue("--accent").trim() || "#c7352a";
  const mutedColor = rootStyles.getPropertyValue("--muted").trim() || "#5c636a";
  const parentWidth = chartCanvas.parentElement.clientWidth;
  const height = 240;
  const ratio = window.devicePixelRatio || 1;

  chartCanvas.width = parentWidth * ratio;
  chartCanvas.height = height * ratio;
  chartCanvas.style.width = `${parentWidth}px`;
  chartCanvas.style.height = `${height}px`;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, parentWidth, height);

  const padding = 40;
  const width = parentWidth - padding * 2;
  const chartHeight = height - padding * 2;
  const values = entries.map((entry) => clamp(computeMetrics(entry).trs, 0, 1));
  const labels = entries.map((entry) => entry.date.slice(5));

  if (values.length === 0) {
    return;
  }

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
    const value = 1 - i / 4;
    ctx.fillText(`${Math.round(value * 100)}%`, padding - 8, y);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  const targetY = padding + chartHeight * (1 - targetTrs);
  ctx.strokeStyle = accentColor;
  const previousAlpha = ctx.globalAlpha;
  ctx.globalAlpha = 0.55;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(padding, targetY);
  ctx.lineTo(padding + width, targetY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = previousAlpha;

  const stepX = values.length > 1 ? width / (values.length - 1) : 0;

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  values.forEach((value, index) => {
    const x = padding + index * stepX;
    const y = padding + chartHeight * (1 - value);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.stroke();

  ctx.fillStyle = accentColor;
  values.forEach((value, index) => {
    const x = padding + index * stepX;
    const y = padding + chartHeight * (1 - value);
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
    defectsBody.innerHTML = "<tr class=\"empty-row\"><td colspan=\"4\">Aucune donnee pour l'instant.</td></tr>";
    drawCountChart(defectsChart, [], []);
    return;
  }

  const reversed = [...recent].reverse();
  reversed.forEach((entry) => {
    const metrics = computeMetrics(entry);
    const row = document.createElement("tr");
    const defectsTotal = getDefectsTotal(entry);
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${entry.team}</td>
      <td>${defectsTotal}</td>
      <td>${formatPercent(metrics.defectRate)}</td>
    `;
    defectsBody.appendChild(row);
  });

  const values = recent.map((entry) => getDefectsTotal(entry));
  drawCountChart(defectsChart, recent.map((entry) => entry.date.slice(5)), values);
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
    stopsBody.innerHTML = "<tr class=\"empty-row\"><td colspan=\"4\">Aucune donnee pour l'instant.</td></tr>";
    drawCountChart(stopsChart, [], []);
    return;
  }

  const reversed = [...recent].reverse();
  reversed.forEach((entry) => {
    const stopsTotal = getStopsTotal(entry);
    const stopRate = entry.planned > 0 ? stopsTotal / entry.planned : 0;
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.date}</td>
      <td>${entry.team}</td>
      <td>${stopsTotal}</td>
      <td>${formatPercent(stopRate)}</td>
    `;
    stopsBody.appendChild(row);
  });

  const values = recent.map((entry) => getStopsTotal(entry));
  drawCountChart(stopsChart, recent.map((entry) => entry.date.slice(5)), values);
}

function updateWhyHistory(entries) {
  if (!whyBody) {
    return;
  }

  whyBody.innerHTML = "";
  if (entries.length === 0) {
    whyBody.innerHTML = "<tr class=\"empty-row\"><td colspan=\"8\">Aucune analyse pour l'instant.</td></tr>";
    return;
  }

  const reversed = [...entries].reverse();
  reversed.forEach((entry, index) => {
    const entryIndex = entries.length - 1 - index;
    const row = document.createElement("tr");
    const whys = [entry.why1, entry.why2, entry.why3, entry.why4, entry.why5];

    const dateCell = document.createElement("td");
    dateCell.textContent = entry.date;
    row.appendChild(dateCell);

    const teamCell = document.createElement("td");
    teamCell.textContent = entry.team;
    row.appendChild(teamCell);

    const problemCell = document.createElement("td");
    problemCell.textContent = entry.problem;
    row.appendChild(problemCell);

    const whyCell = document.createElement("td");
    const whyList = document.createElement("div");
    whyList.className = "why-list";
    whys.forEach((value, idx) => {
      const item = document.createElement("div");
      const label = document.createElement("strong");
      label.textContent = `${idx + 1}.`;
      item.appendChild(label);
      item.append(` ${value}`);
      whyList.appendChild(item);
    });
    whyCell.appendChild(whyList);
    row.appendChild(whyCell);

    const causeCell = document.createElement("td");
    causeCell.textContent = entry.rootCause;
    row.appendChild(causeCell);

    const improvementCell = document.createElement("td");
    improvementCell.textContent = entry.improvement;
    row.appendChild(improvementCell);

    const resultCell = document.createElement("td");
    const select = document.createElement("select");
    select.className = "table-select";
    select.dataset.index = String(entryIndex);
    select.dataset.field = "result";
    ["En attente", "OK", "Pas OK"].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
    select.value = entry.result || "En attente";
    resultCell.appendChild(select);
    row.appendChild(resultCell);

    const noteCell = document.createElement("td");
    const noteInput = document.createElement("textarea");
    noteInput.className = "table-input table-textarea";
    noteInput.rows = 2;
    noteInput.dataset.index = String(entryIndex);
    noteInput.dataset.field = "resultNote";
    noteInput.value = entry.resultNote || "";
    noteCell.appendChild(noteInput);
    row.appendChild(noteCell);

    whyBody.appendChild(row);
  });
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

function updateClock() {
  lastUpdate.textContent = `Heure: ${new Date().toLocaleTimeString("fr-FR")}`;
}

function updateStopsTotalDisplay() {
  if (!form || !stopsTotalEl) {
    return;
  }
  const stop1 = parseNumber(form.elements.stops1?.value);
  const stop2 = parseNumber(form.elements.stops2?.value);
  const stop3 = parseNumber(form.elements.stops3?.value);
  const total =
    (Number.isNaN(stop1) ? 0 : stop1) +
    (Number.isNaN(stop2) ? 0 : stop2) +
    (Number.isNaN(stop3) ? 0 : stop3);
  stopsTotalEl.textContent = `${total} min`;
}

function updateDefectsTotalDisplay() {
  if (!form || !defectsTotalEl) {
    return;
  }
  const defect1 = parseNumber(form.elements.defects1?.value);
  const defect2 = parseNumber(form.elements.defects2?.value);
  const defect3 = parseNumber(form.elements.defects3?.value);
  const total =
    (Number.isNaN(defect1) ? 0 : defect1) +
    (Number.isNaN(defect2) ? 0 : defect2) +
    (Number.isNaN(defect3) ? 0 : defect3);
  defectsTotalEl.textContent = `${total}`;
}

function handleSubmit(event) {
  event.preventDefault();
  const data = new FormData(form);
  const stop1 = parseNumber(data.get("stops1"));
  const stop2 = parseNumber(data.get("stops2"));
  const stop3 = parseNumber(data.get("stops3"));
  const stopsTotal =
    (Number.isNaN(stop1) ? 0 : stop1) +
    (Number.isNaN(stop2) ? 0 : stop2) +
    (Number.isNaN(stop3) ? 0 : stop3);
  const defect1 = parseNumber(data.get("defects1"));
  const defect2 = parseNumber(data.get("defects2"));
  const defect3 = parseNumber(data.get("defects3"));
  const defectsTotal =
    (Number.isNaN(defect1) ? 0 : defect1) +
    (Number.isNaN(defect2) ? 0 : defect2) +
    (Number.isNaN(defect3) ? 0 : defect3);
  const entry = {
    date: data.get("date"),
    team: data.get("team").trim() || "-",
    planned: Number(data.get("planned")),
    stops1: Number.isNaN(stop1) ? 0 : stop1,
    stops2: Number.isNaN(stop2) ? 0 : stop2,
    stops3: Number.isNaN(stop3) ? 0 : stop3,
    stopsTotal,
    pieces: Number(data.get("pieces")),
    defects1: Number.isNaN(defect1) ? 0 : defect1,
    defects2: Number.isNaN(defect2) ? 0 : defect2,
    defects3: Number.isNaN(defect3) ? 0 : defect3,
    defectsTotal,
    defects: defectsTotal,
    idealCycle: Number(data.get("idealCycle")),
  };

  entries.push(entry);
  saveEntries(entries);
  refresh();
  form.reset();
  form.elements.date.valueAsDate = new Date();
  updateStopsTotalDisplay();
  updateDefectsTotalDisplay();
}

function handleWhySubmit(event) {
  event.preventDefault();
  if (!whyForm) {
    return;
  }
  const data = new FormData(whyForm);
  const entry = {
    date: data.get("whyDate"),
    team: String(data.get("whyTeam") || "").trim() || "-",
    problem: String(data.get("problem") || "").trim(),
    why1: String(data.get("why1") || "").trim(),
    why2: String(data.get("why2") || "").trim(),
    why3: String(data.get("why3") || "").trim(),
    why4: String(data.get("why4") || "").trim(),
    why5: String(data.get("why5") || "").trim(),
    rootCause: String(data.get("rootCause") || "").trim(),
    improvement: String(data.get("improvement") || "").trim(),
    result: "En attente",
    resultNote: "",
  };

  whyEntries.push(entry);
  saveWhyEntries(whyEntries);
  updateWhyHistory(whyEntries);
  whyForm.reset();
  if (whyForm.elements.whyDate) {
    whyForm.elements.whyDate.valueAsDate = new Date();
  }
}

function clearWhyHistory() {
  const confirmed = window.confirm("Supprimer toutes les analyses 5 pourquoi ?");
  if (!confirmed) {
    return;
  }
  whyEntries = [];
  saveWhyEntries(whyEntries);
  updateWhyHistory(whyEntries);
}

function clearHistory() {
  const confirmed = window.confirm("Supprimer tout l'historique ?");
  if (!confirmed) {
    return;
  }
  entries = [];
  saveEntries(entries);
  refresh();
}

function refresh() {
  const latest = entries[entries.length - 1];
  const metrics = latest ? computeMetrics(latest) : null;
  updateDashboard(latest, metrics);
  updateHistory(entries);
  updateDefectsHistory(entries);
  updateStopsHistory(entries);
  updateWhyHistory(whyEntries);
}

let entries = loadEntries();
let whyEntries = loadWhyEntries();
let targetTrs = loadTargetTrs();

initTheme();
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    setTheme(next);
  });
}

if (targetInput) {
  targetInput.addEventListener("change", () => {
    const value = parseNumber(targetInput.value);
    if (Number.isNaN(value)) {
      updateTargetUi();
      return;
    }
    setTargetTrs(value / 100);
  });
}

if (importBtn && importFile) {
  importBtn.addEventListener("click", () => importFile.click());
  importFile.addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const result = parseCSV(text);
      if (result.entries.length === 0) {
        window.alert("Aucune donnee importee.");
      } else {
        entries = entries.concat(result.entries.map(normalizeEntry));
        saveEntries(entries);
        refresh();
        const message = `Import termine: ${result.entries.length} lignes, ${result.skipped} ignorees.`;
        window.alert(message);
      }
      importFile.value = "";
    };
    reader.readAsText(file);
  });
}

if (exportBtn) {
  exportBtn.addEventListener("click", exportCSV);
}

if (clearBtn) {
  clearBtn.addEventListener("click", clearHistory);
}

form.addEventListener("submit", handleSubmit);
if (whyForm) {
  whyForm.addEventListener("submit", handleWhySubmit);
}
if (clearWhyBtn) {
  clearWhyBtn.addEventListener("click", clearWhyHistory);
}

if (whyBody) {
  const handleWhyFieldChange = (event) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
      return;
    }
    const index = Number(target.dataset.index);
    const field = target.dataset.field;
    if (!Number.isFinite(index) || !field || !whyEntries[index]) {
      return;
    }
    whyEntries[index][field] = target.value;
    saveWhyEntries(whyEntries);
  };
  whyBody.addEventListener("change", handleWhyFieldChange);
  whyBody.addEventListener("input", handleWhyFieldChange);
}

if (form?.elements.stops1) {
  form.elements.stops1.addEventListener("input", updateStopsTotalDisplay);
}
if (form?.elements.stops2) {
  form.elements.stops2.addEventListener("input", updateStopsTotalDisplay);
}
if (form?.elements.stops3) {
  form.elements.stops3.addEventListener("input", updateStopsTotalDisplay);
}
if (form?.elements.defects1) {
  form.elements.defects1.addEventListener("input", updateDefectsTotalDisplay);
}
if (form?.elements.defects2) {
  form.elements.defects2.addEventListener("input", updateDefectsTotalDisplay);
}
if (form?.elements.defects3) {
  form.elements.defects3.addEventListener("input", updateDefectsTotalDisplay);
}

form.elements.date.valueAsDate = new Date();
if (whyForm?.elements.whyDate) {
  whyForm.elements.whyDate.valueAsDate = new Date();
}
updateTargetUi();
updateClock();
setInterval(updateClock, 1000);
window.addEventListener("resize", () => {
  updateHistory(entries);
  updateDefectsHistory(entries);
  updateStopsHistory(entries);
});
updateStopsTotalDisplay();
updateDefectsTotalDisplay();
refresh();
