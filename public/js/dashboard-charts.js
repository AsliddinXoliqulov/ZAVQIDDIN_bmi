(function () {
  const d = window.__DASH__;
  if (!d || typeof Chart === 'undefined') return;

  const css = getComputedStyle(document.documentElement);
  const cyan = css.getPropertyValue('--cy-cyan').trim() || '#2dd4bf';
  const purple = css.getPropertyValue('--cy-purple').trim() || '#a78bfa';
  const grid = 'rgba(148,163,184,0.15)';

  const labelsStatus = d.byStatus.map((x) => x.status);
  const dataStatus = d.byStatus.map((x) => x.count);

  const ctx1 = document.getElementById('chartStatus');
  if (ctx1) {
    new Chart(ctx1, {
      type: 'doughnut',
      data: {
        labels: labelsStatus,
        datasets: [
          {
            data: dataStatus,
            backgroundColor: ['#22c55e', '#64748b', '#f59e0b', '#38bdf8'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        plugins: { legend: { position: 'bottom', labels: { color: '#cbd5e1' } } },
        cutout: '62%',
      },
    });
  }

  const ctx2 = document.getElementById('chartLogs');
  if (ctx2) {
    const labels = d.logDays.map((x) => x.d);
    const vals = d.logDays.map((x) => x.c);
    new Chart(ctx2, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Jurnal yozuvlari',
            data: vals,
            borderColor: purple,
            backgroundColor: 'rgba(167,139,250,0.15)',
            fill: true,
            tension: 0.35,
            pointRadius: 3,
          },
        ],
      },
      options: {
        scales: {
          x: { ticks: { color: '#94a3b8' }, grid: { color: grid } },
          y: { ticks: { color: '#94a3b8' }, grid: { color: grid }, beginAtZero: true },
        },
        plugins: { legend: { labels: { color: '#cbd5e1' } } },
      },
    });
  }
})();
