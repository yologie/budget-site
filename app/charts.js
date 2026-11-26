// HomeLedger charts: every chart is drawn in code as inline SVG.
// No libraries, no images, no network — just paths and rectangles.

var Charts = (function () {
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  // Donut chart of spending by category. Centre shows the month total.
  // Slices are drawn in CATEGORIES order, starting at twelve o'clock.
  function donut(spent, total) {
    var size = 260, cx = 130, cy = 130, r = 95, inner = 66;
    var parts = [];
    var start = -Math.PI / 2;
    CATEGORIES.forEach(function (cat) {
      var value = spent[cat] || 0;
      if (!value || !total) return;
      var frac = value / total;
      var end = start + frac * Math.PI * 2;
      var large = frac > 0.5 ? 1 : 0;
      var x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
      var x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end);
      var xi1 = cx + inner * Math.cos(end), yi1 = cy + inner * Math.sin(end);
      var xi2 = cx + inner * Math.cos(start), yi2 = cy + inner * Math.sin(start);
      parts.push('<path d="M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
        ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
        ' L ' + xi1.toFixed(1) + ' ' + yi1.toFixed(1) +
        ' A ' + inner + ' ' + inner + ' 0 ' + large + ' 0 ' + xi2.toFixed(1) + ' ' + yi2.toFixed(1) +
        ' Z" fill="' + CATEGORY_COLORS[cat] + '"><title>' + esc(cat) + ' ' +
        Ledger.money(value) + '</title></path>');
      start = end;
    });
    var legend = CATEGORIES.map(function (cat) {
      var value = spent[cat] || 0;
      if (!value) return '';
      var share = total ? Math.round((value / total) * 100) : 0;
      return '<div class="legend-row"><span class="dot" style="background:' + CATEGORY_COLORS[cat] +
        '"></span><span class="legend-name">' + esc(cat) + '</span><span class="legend-val">' +
        Ledger.money(value) + ' · ' + share + '%</span></div>';
    }).join('');
    return '<div class="donut-wrap"><svg viewBox="0 0 260 260" width="260" height="260" role="img" aria-label="Spending by category">' +
      parts.join('') +
      '<text x="130" y="122" text-anchor="middle" class="donut-total">' + Ledger.money(total) + '</text>' +
      '<text x="130" y="146" text-anchor="middle" class="donut-label">spent in Nov</text>' +
      '</svg><div class="legend">' + legend + '</div></div>';
  }

  // Horizontal bars: one per category, length = share of the biggest.
  function categoryBars(rows) {
    var max = 0;
    rows.forEach(function (row) { if (row.spent > max) max = row.spent; });
    return rows.map(function (row) {
      var width = max ? Math.max(2, Math.round((row.spent / max) * 100)) : 0;
      return '<div class="bar-row"><div class="bar-label">' + esc(row.category) +
        '<span>' + Ledger.money(row.spent) + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill" style="width:' + width + '%;background:' +
        CATEGORY_COLORS[row.category] + '"></div></div></div>';
    }).join('');
  }

  // Vertical bar chart of the 6-month spending trend.
  function trendBars(months) {
    var max = 0;
    months.forEach(function (m) { if (m.total > max) max = m.total; });
    var bars = months.map(function (m) {
      var h = max ? Math.round((m.total / max) * 150) : 0;
      var hot = m.label === 'Nov';
      return '<div class="trend-col"><div class="trend-val">' + Ledger.money0(m.total) + '</div>' +
        '<div class="trend-bar' + (hot ? ' trend-now' : '') + '" style="height:' + h + 'px"></div>' +
        '<div class="trend-label">' + esc(m.label) + '</div></div>';
    }).join('');
    return '<div class="trend-chart">' + bars + '</div>';
  }

  // Thin progress bar (budgets, goals). Colour shifts when over budget.
  function progressBar(usedPct, over) {
    var width = Math.min(100, usedPct);
    var cls = over ? 'bar-over' : (usedPct >= 85 ? 'bar-warm' : 'bar-ok');
    return '<div class="progress"><div class="progress-fill ' + cls + '" style="width:' + width + '%"></div></div>';
  }

  return { donut: donut, categoryBars: categoryBars, trendBars: trendBars, progressBar: progressBar };
})();
