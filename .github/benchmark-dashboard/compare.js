'use strict';
(async function() {
  // Colors from https://github.com/github/linguist/blob/master/lib/linguist/languages.yml
  const toolColors = {
    cargo: '#dea584',
    go: '#00add8',
    benchmarkjs: '#f1e05a',
    pytest: '#3572a5',
    googlecpp: '#f34b7d',
    catch2: '#f34b7d',
    julia: '#a270ba',
    jmh: '#b07219',
    benchmarkdotnet: '#178600',
    _: '#333333'
  };
  const runners = {
    github: { label: 'GitHub', src: './data.js', color: '#3273dc' },
    blacksmith: { label: 'Blacksmith', src: './blacksmith/data.js', color: '#ff7f0e' },
  };
  const SUFFIX = ' (Blacksmith)';
  const MIN_SHARED_POINTS = 5;

  const main = document.getElementById('main');
  const suiteSelect = document.getElementById('suite');
  let charts = [];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Could not load ' + src));
      document.head.appendChild(script);
    });
  }

  async function loadData(src) {
    window.BENCHMARK_DATA = undefined;
    try {
      await loadScript(src);
    } catch (_) {
      return null;
    }
    return window.BENCHMARK_DATA || null;
  }

  function addElement(parent, tag, text = '', className = '') {
    const elem = document.createElement(tag);
    elem.textContent = text;
    elem.className = className;
    parent.appendChild(elem);
    return elem;
  }

  function baseName(suite) {
    return suite.endsWith(SUFFIX) ? suite.slice(0, -SUFFIX.length) : suite;
  }

  // Returns Map<suite name without suffix, Map<bench name, points>>
  function collectSuites(data) {
    const suites = new Map();
    for (const [name, entries] of Object.entries(data ? data.entries : {})) {
      const benchMap = new Map();
      for (const { commit, tool, date, benches } of entries) {
        for (const bench of benches) {
          if (!benchMap.has(bench.name)) {
            benchMap.set(bench.name, []);
          }
          benchMap.get(bench.name).push({ commit, tool, date, bench });
        }
      }
      suites.set(baseName(name), benchMap);
    }
    return suites;
  }

  function renderChart(parent, title, series) {
    const canvas = addElement(parent, 'canvas', '', 'benchmark-chart');
    const pointAt = item => series[item.datasetIndex].points[item.index];
    const slots = series[0].points.map((_, i) => series.map(s => s.points[i]).find(Boolean));

    charts.push(new Chart(canvas, {
      type: 'line',
      data: {
        labels: slots.map(p => p.commit.id.slice(0, 7)),
        datasets: series.map(({ label, color, points }) => ({
          label,
          data: points.map(p => p ? p.bench.value : null),
          borderColor: color,
          backgroundColor: color + '60', // Add alpha for #rrggbbaa
          fill: series.length === 1,
          spanGaps: true,
        })),
      },
      options: {
        title: { display: series.length > 1, text: title },
        scales: {
          xAxes: [{ scaleLabel: { display: true, labelString: 'commit' } }],
          yAxes: [{
            scaleLabel: { display: true, labelString: slots[0].bench.unit },
            ticks: { beginAtZero: true },
          }],
        },
        tooltips: {
          callbacks: {
            afterTitle: ([item]) => {
              const { commit } = pointAt(item);
              return '\n' + commit.message + '\n\n' + commit.timestamp + ' committed by @' + commit.committer.username + '\n';
            },
            label: item => {
              const { value, unit, range } = pointAt(item).bench;
              const prefix = series.length > 1 ? series[item.datasetIndex].label + ': ' : '';
              return prefix + value + ' ' + unit + (range ? ' (' + range + ')' : '');
            },
            afterLabel: item => {
              const { extra } = pointAt(item).bench;
              return extra ? '\n' + extra : '';
            },
          },
        },
        onClick: (_mouseEvent, [active]) => {
          if (active) {
            window.open(slots[active._index].commit.url, '_blank');
          }
        },
      },
    }));
  }

  function renderSuite(name) {
    addElement(main, 'h1', name, 'benchmark-title');
    return addElement(main, 'div', '', 'benchmark-graphs');
  }

  function renderRunner(runner, selectedSuite) {
    for (const [suite, benchMap] of suites[runner]) {
      if (selectedSuite && suite !== selectedSuite) {
        continue;
      }
      const graphs = renderSuite(suite);
      for (const [name, points] of benchMap) {
        const color = toolColors[points[0].tool] || toolColors._;
        renderChart(graphs, name, [{ label: name, color, points }]);
      }
    }
  }

  function groupByCommit(points) {
    const groups = new Map();
    for (const point of points) {
      const { id } = point.commit;
      groups.set(id, [...(groups.get(id) || []), point]);
    }
    return groups;
  }

  // Re-running a workflow measures the same commit again, so the nth run of a commit
  // on one runner is paired with its nth run on the other.
  function alignByCommit(github, blacksmith) {
    const groups = [groupByCommit(github), groupByCommit(blacksmith)];
    const ids = new Set([...groups[0].keys(), ...groups[1].keys()]);
    const slots = [];
    for (const id of ids) {
      const [a, b] = groups.map(g => g.get(id) || []);
      for (let i = 0; i < Math.max(a.length, b.length); i++) {
        slots.push([a[i], b[i]]);
      }
    }
    const slotDate = slot => Math.min(...slot.filter(Boolean).map(p => p.date));
    slots.sort((a, b) => slotDate(a) - slotDate(b));
    return [slots.map(s => s[0]), slots.map(s => s[1])];
  }

  function stats(points) {
    const values = points.map(p => p.bench.value);
    const n = values.length;
    const mean = values.reduce((sum, v) => sum + v, 0) / n;
    const sd = Math.sqrt(values.reduce((sum, v) => sum + (v - mean) ** 2, 0) / (n - 1));
    return { n, mean, sd, cv: sd / mean };
  }

  function compareBench(suite, name, github, blacksmith) {
    const all = [github, blacksmith];
    const ids = all.map(points => new Set(points.map(p => p.commit.id)));
    const shared = all.map(points => points.filter(p => ids.every(set => set.has(p.commit.id))));
    const sharedStats = shared.map(stats);
    const allStats = sharedStats.some(s => s.n < MIN_SHARED_POINTS) ? all.map(stats) : null;
    const [a, b] = sharedStats;
    return { suite, name, all, sharedStats, allStats, gap: a.cv - b.cv };
  }

  function formatNumber(value) {
    return Number.isFinite(value) ? value.toLocaleString('en-US', { maximumSignificantDigits: 5 }) : '–';
  }

  function formatPercent(value) {
    return Number.isFinite(value) ? (value * 100).toFixed(2) + '%' : '–';
  }

  function renderTable(comparisons) {
    addElement(
      main,
      'p',
      'CV = standard deviation / mean, over the points on commits that both runners measured. Lower is more stable. ' +
        'With fewer than ' + MIN_SHARED_POINTS + ' shared points, the CV over all points is shown too. ' +
        'Sorted by the size of the CV gap (GitHub minus Blacksmith).',
      'note',
    );
    const table = addElement(addElement(main, 'div', '', 'table-wrapper'), 'table');
    const head = addElement(table, 'tr');
    for (const title of ['Benchmark', 'Runner', 'Points', 'Mean', 'Std. dev.', 'CV', 'CV gap']) {
      addElement(head, 'th', title, title === 'Runner' ? 'runner' : '');
    }
    for (const { suite, name, all, sharedStats, allStats, gap } of comparisons) {
      Object.values(runners).forEach(({ label }, i) => {
        const { n, mean, sd, cv } = sharedStats[i];
        const unit = ' ' + all[i][0].bench.unit;
        const row = addElement(table, 'tr');
        if (i === 0) {
          addElement(row, 'td', suite + ': ' + name).rowSpan = 2;
        }
        addElement(row, 'td', label, 'runner');
        addElement(row, 'td', n);
        addElement(row, 'td', Number.isFinite(mean) ? formatNumber(mean) + unit : '–');
        addElement(row, 'td', Number.isFinite(sd) ? formatNumber(sd) + unit : '–');
        const cvCell = addElement(row, 'td', formatPercent(cv));
        if (allStats) {
          addElement(cvCell, 'div', 'all ' + allStats[i].n + ' points: ' + formatPercent(allStats[i].cv));
        }
        if (i === 0) {
          addElement(row, 'td', Number.isFinite(gap) ? (gap * 100).toFixed(2) + ' pp' : '–').rowSpan = 2;
        }
      });
    }
  }

  function renderCompare(selectedSuite) {
    const comparisons = [];
    for (const [suite, benchMap] of suites.github) {
      const other = suites.blacksmith.get(suite);
      if (!other || (selectedSuite && suite !== selectedSuite)) {
        continue;
      }
      for (const [name, points] of benchMap) {
        if (other.has(name)) {
          comparisons.push(compareBench(suite, name, points, other.get(name)));
        }
      }
    }
    if (comparisons.length === 0) {
      return;
    }

    const gapSize = ({ gap }) => Number.isFinite(gap) ? Math.abs(gap) : -1;
    renderTable([...comparisons].sort((a, b) => gapSize(b) - gapSize(a)));

    for (const suite of new Set(comparisons.map(c => c.suite))) {
      const graphs = renderSuite(suite);
      for (const { name, all } of comparisons.filter(c => c.suite === suite)) {
        const aligned = alignByCommit(...all);
        renderChart(graphs, name, Object.values(runners).map(({ label, color }, i) => ({
          label,
          color,
          points: aligned[i],
        })));
      }
    }
  }

  function render() {
    const params = new URLSearchParams(location.hash.slice(1));
    const tab = [...Object.keys(runners), 'compare'].includes(params.get('tab')) ? params.get('tab') : 'github';
    const suite = params.get('suite') || '';

    for (const link of document.querySelectorAll('nav a')) {
      link.href = '#' + new URLSearchParams({ tab: link.dataset.tab, ...(suite && { suite }) });
      link.setAttribute('aria-current', link.dataset.tab === tab ? 'page' : 'false');
    }
    suiteSelect.value = suite;
    suiteSelect.onchange = () => {
      location.hash = new URLSearchParams({ tab, ...(suiteSelect.value && { suite: suiteSelect.value }) });
    };

    charts.forEach(chart => chart.destroy());
    charts = [];
    main.textContent = '';

    const needed = tab === 'compare' ? Object.keys(runners) : [tab];
    const missing = needed.filter(key => !data[key]);
    for (const key of missing) {
      addElement(main, 'p', 'No ' + runners[key].label + ' data yet: ' + runners[key].src + ' could not be loaded.', 'note');
    }
    if (missing.length > 0) {
      return;
    }

    if (tab === 'compare') {
      renderCompare(suite);
    } else {
      renderRunner(tab, suite);
    }
    if (charts.length === 0) {
      addElement(main, 'p', 'No benchmarks to show for this selection.', 'note');
    }
  }

  // One at a time: both files assign window.BENCHMARK_DATA.
  const data = { github: await loadData(runners.github.src) };
  data.blacksmith = await loadData(runners.blacksmith.src);
  const suites = { github: collectSuites(data.github), blacksmith: collectSuites(data.blacksmith) };

  const header = document.getElementById('header');
  for (const [key, { label }] of Object.entries(runners)) {
    if (data[key]) {
      const line = addElement(header, 'div');
      addElement(line, 'strong', 'Last Update (' + label + '): ');
      addElement(line, 'span', new Date(data[key].lastUpdate).toString());
    }
  }
  const { repoUrl } = data.github || data.blacksmith || {};
  if (repoUrl) {
    const line = addElement(header, 'div');
    addElement(line, 'strong', 'Repository: ');
    const link = addElement(line, 'a', repoUrl);
    link.rel = 'noopener';
    link.href = repoUrl;
  }
  for (const suite of new Set([...suites.github.keys(), ...suites.blacksmith.keys()])) {
    addElement(suiteSelect, 'option', suite).value = suite;
  }

  window.addEventListener('hashchange', render);
  render();
})();
