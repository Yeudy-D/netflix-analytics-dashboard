const fileInput = document.getElementById("csvFileInput");
const dropZone = document.getElementById("dropZone");
const fileStatus = document.getElementById("fileStatus");
const dashboardContent = document.getElementById("dashboardContent");

const chartInstances = {};

Chart.defaults.color = "#d4d4e0";
Chart.defaults.borderColor = "#2c2c38";

function handleFile(file) {
  if (!file) return;
  fileStatus.textContent = `Cargando: ${file.name}...`;

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      const rows = results.data || [];
      if (!rows.length) {
        fileStatus.textContent = "El archivo CSV está vacío.";
        return;
      }
      fileStatus.textContent = `Cargado: ${file.name} (${rows.length.toLocaleString()} registros)`;
      dropZone.classList.add("hidden");
      dashboardContent.classList.remove("hidden");
      renderDashboard(rows);
    },
    error: (err) => {
      fileStatus.textContent = `Error al leer CSV: ${err.message}`;
    },
  });
}

fileInput.addEventListener("change", (e) => {
  handleFile(e.target.files[0]);
});

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () => {
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  handleFile(e.dataTransfer.files[0]);
});

function renderDashboard(rows) {
  const directorCounts = {};
  const typeCounts = { Movie: 0, "TV Show": 0 };
  const genreCounts = {};
  const uniqueDirectors = new Set();

  for (const row of rows) {
    const type = (row.type || "").trim();
    if (type === "Movie") typeCounts.Movie += 1;
    else if (type === "TV Show") typeCounts["TV Show"] += 1;

    const directorsRaw = (row.director || "").trim();
    if (directorsRaw) {
      for (const d of directorsRaw.split(",")) {
        const name = d.trim();
        if (name) {
          uniqueDirectors.add(name);
          directorCounts[name] = (directorCounts[name] || 0) + 1;
        }
      }
    }

    const listedRaw = (row.listed_in || "").trim();
    if (listedRaw) {
      for (const g of listedRaw.split(",")) {
        const genre = g.trim();
        if (genre) {
          genreCounts[genre] = (genreCounts[genre] || 0) + 1;
        }
      }
    }
  }

  document.getElementById("kpiTotal").textContent = rows.length.toLocaleString();
  document.getElementById("kpiMovies").textContent = typeCounts.Movie.toLocaleString();
  document.getElementById("kpiSeries").textContent = typeCounts["TV Show"].toLocaleString();
  document.getElementById("kpiDirectors").textContent = uniqueDirectors.size.toLocaleString();

  const topDirectors = Object.entries(directorCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const topGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  renderBarChart(
    "directorsChart",
    topDirectors.map(([name]) => name),
    topDirectors.map(([, count]) => count),
    "Títulos",
    "#e50914",
    "y"
  );

  renderDoughnutChart(
    "typeChart",
    ["Películas (Movie)", "Series (TV Show)"],
    [typeCounts.Movie, typeCounts["TV Show"]]
  );

  renderBarChart(
    "genresChart",
    topGenres.map(([name]) => name),
    topGenres.map(([, count]) => count),
    "Títulos",
    "#ff6b6b",
    "x"
  );
}

function destroyIfExists(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
  }
}

function renderBarChart(canvasId, labels, data, label, color, indexAxis) {
  destroyIfExists(canvasId);
  const ctx = document.getElementById(canvasId).getContext("2d");
  chartInstances[canvasId] = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          label,
          data,
          backgroundColor: color,
          borderRadius: 6,
        },
      ],
    },
    options: {
      indexAxis,
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: { grid: { color: "#262632" } },
        y: { grid: { color: "#262632" } },
      },
    },
  });
}

function renderDoughnutChart(canvasId, labels, data) {
  destroyIfExists(canvasId);
  const ctx = document.getElementById(canvasId).getContext("2d");
  chartInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels,
      datasets: [
        {
          data,
          backgroundColor: ["#e50914", "#3b82f6"],
          borderColor: "#18181f",
          borderWidth: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { padding: 18 },
        },
      },
    },
  });
}
