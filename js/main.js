let allData = [];

Papa.parse("data/2017.csv", {
  download: true,
  header: true,
  dynamicTyping: true,
  complete: function(results) {
    allData = results.data.filter(row => row.Country);

    // Isi dropdown pie chart dengan daftar negara
    const pieSelect = document.getElementById("pieCountryFilter");
    allData.forEach(row => {
      const option = document.createElement("option");
      option.value = row.Country;
      option.textContent = row.Country;
      pieSelect.appendChild(option);
    });

    // Inisialisasi semua chart
    updateBarChart();
    updateScatterPlot();
    updatePieChart();

    // Event listeners
    document.getElementById("barFilter").addEventListener("change", updateBarChart);
    document.getElementById("scatterRange").addEventListener("input", function() {
      const min = parseFloat(this.value);
      const max = parseFloat(this.getAttribute("data-max"));
      document.getElementById("rangeValue").textContent = `${min} – ${max}`;
      updateScatterPlot(min, max);
    });
    document.getElementById("pieCountryFilter").addEventListener("change", updatePieChart);
  }
});

// 1. BAR CHART
function updateBarChart() {
  const topN = parseInt(document.getElementById("barFilter").value);
  let sortedData; 
  if (topN > 0) {
    sortedData = [...allData].sort((a, b) => b["Happiness.Score"] - a["Happiness.Score"]).slice(0, topN);
  } else {
    sortedData = [...allData].sort((a, b) => a["Happiness.Score"] - b["Happiness.Score"]).slice(0, -topN);
  }

  const barData = [{
    x: sortedData.map(d => d["Happiness.Score"]),
    y: sortedData.map(d => d.Country),
    type: 'bar',
    orientation: 'h',
    marker: { color: topN > 0 ? '#52004cff' : '#7b4588ff' },
    hovertemplate: '<b>%{y}</b><br>Skor: %{x}<extra></extra>'
  }];

  Plotly.react('bar-chart', barData, {
    xaxis: { title: "Skor Kebahagiaan" },
    margin: { l: 120 }
  });
}

// 2. SCATTER PLOT
function updateScatterPlot(minScore = 2.7, maxScore = 7.5) {
  const filtered = allData.filter(d => 
    d["Happiness.Score"] >= minScore && d["Happiness.Score"] <= maxScore &&
    !isNaN(parseFloat(d["Economy..GDP.per.Capita."])) &&
    !isNaN(parseFloat(d["Happiness.Score"]))
  );

  const scatterData = [{
    x: filtered.map(d => parseFloat(d["Economy..GDP.per.Capita."])),
    y: filtered.map(d => parseFloat(d["Happiness.Score"])),
    mode: 'markers',
    type: 'scatter',
    text: filtered.map(d => d.Country),
    marker: { size: 8, color: '#f03f89ff' },
    hovertemplate: '<b>%{text}</b><br>GDP: %{x:.2f}<br>Kebahagiaan: %{y:.2f}<extra></extra>'
  }];

  Plotly.react('scatter-plot', scatterData, {
    xaxis: { title: "GDP per Kapita (normalisasi)" },
    yaxis: { title: "Skor Kebahagiaan" }
  });
}

// 3. PIE CHART
function updatePieChart() {
  const selectedCountry = document.getElementById("pieCountryFilter").value;
  const factors = [
    'Economy..GDP.per.Capita.',
    'Family',
    'Health..Life.Expectancy.',
    'Freedom',
    'Generosity',
    'Trust..Government.Corruption.'
  ];

  let values;
  let title = "Rata-rata Global";
  if (selectedCountry) {
    const countryData = allData.find(d => d.Country === selectedCountry);
    values = factors.map(f => parseFloat(countryData[f]));
    title = `Detail untuk ${selectedCountry}`;
  } else {
    // Hitung rata-rata global
    values = factors.map(f => {
      const validVals = allData
        .map(d => parseFloat(d[f]))
        .filter(v => !isNaN(v));
      return validVals.reduce((a, b) => a + b, 0) / validVals.length;
    });
  }

  const labels = factors.map(f =>
    f.replace('Economy..GDP.per.Capita.', 'Ekonomi')
     .replace('Family', 'Dukungan Keluarga')
     .replace('Health..Life.Expectancy.', 'Kesehatan')
     .replace('Freedom', 'Kebebasan')
     .replace('Generosity', 'Kedermawanan')
     .replace('Trust..Government.Corruption.', 'Kepercayaan Pemerintah')
  );

// Palet warna custom yang estetik & cocok dengan tema pink
const customColors = [
  '#b70071ff', // Indigo (Dukungan Keluarga)
  '#8b057eff', // Amber (Ekonomi)
  '#4c0040ff', // Emerald (Kesehatan)
  '#f000b4ff', // Red (Kebebasan)
  '#28001fff', // Purple (Kedermawanan)
  '#f587c9ff'  // Violet (Kepercayaan Pemerintah)
]; 

const pieData = [{
  labels: labels,
  values: values,
  type: 'pie',
  marker: {
    colors: customColors // 👈 Gunakan palet warna custom
  },
  hovertemplate: '%{label}<br>Nilai: %{value:.2f}<extra></extra>'
}];

  Plotly.react('pie-chart', pieData, {
    title: { text: title, font: { size: 16 } },
    margin: { t: 30, b: 0 }
  });
}