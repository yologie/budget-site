// HomeLedger views: one render function per page, plus the shared shell.
// Every page is plain HTML built from Ledger state — no placeholders, no
// dead controls. Event wiring lives in main.js (data-action attributes).

var Views = (function () {
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  function nav(active) {
    var links = [
      ['dashboard', 'Dashboard'], ['budgets', 'Budgets'], ['transactions', 'Transactions'],
      ['bills', 'Bills'], ['goals', 'Goals'], ['reports', 'Reports']
    ];
    return '<nav class="nav">' + links.map(function (pair) {
      var key = pair[0], label = pair[1];
      return '<a href="#/' + key + '" class="nav-link' + (key === active ? ' active' : '') + '">' + label + '</a>';
    }).join('') + '</nav>';
  }

  function shell(active, title, subtitle, body) {
    return '<header class="topbar"><div class="brand"><span class="brand-mark">H</span>' +
      '<div><div class="brand-name">HomeLedger</div><div class="brand-sub">' + esc(HOUSEHOLD.name) + ' · ' + esc(HOUSEHOLD.month) + '</div></div></div>' +
      nav(active) + '</header>' +
      '<div class="page"><h1>' + esc(title) + '</h1><p class="lede">' + subtitle + '</p>' + body + '</div>' +
      '<footer class="foot">HomeLedger — a demo household budget planner. Figures are fictional, for the Hartley family, November 2026. ' +
      'Your changes stay on this page only; nothing is sent anywhere.</footer>';
  }

  function statCard(label, value, sub, tone) {
    return '<div class="stat ' + (tone || '') + '"><div class="stat-label">' + label + '</div>' +
      '<div class="stat-value">' + value + '</div><div class="stat-sub">' + sub + '</div></div>';
  }

  function txRow(t, withDelete) {
    return '<li class="tx-row"><div class="tx-date">' + Ledger.formatDate(t.date) + '</div>' +
      '<div class="tx-merchant">' + esc(t.merchant) + '</div>' +
      '<span class="badge" style="background:' + CATEGORY_COLORS[t.category] + '">' + esc(t.category) + '</span>' +
      '<div class="tx-amount">−' + Ledger.money(t.amount) + '</div>' +
      (withDelete ? '<button class="btn btn-ghost" data-action="delete-tx" data-id="' + t.id + '">Delete</button>' : '') + '</li>';
  }

  // --- Dashboard ------------------------------------------------------------
  function dashboard() {
    var income = Ledger.incomeTotal();
    var spent = Ledger.spendingTotal();
    var left = Ledger.remaining();
    var rate = Ledger.savingsRate();
    var recent = Ledger.recentTransactions(6);
    var due = Ledger.billsDueSoon().slice(0, 3);
    var goals = Ledger.goals();
    var top = goals[0]; // Emergency fund — the closest goal, shown as teaser.
    var body =
      '<section class="stats">' +
      statCard('Income · November', Ledger.money(income), 'Maya $4,600 + Tom $2,800') +
      statCard('Spent so far', Ledger.money(spent), Ledger.money(income - spent) + ' of income left', 'tone-spend') +
      statCard('Remaining', Ledger.money(left), 'Unspent income this month', 'tone-good') +
      statCard('Savings rate', rate + '%', Ledger.money(Ledger.savingsThisMonth()) + ' moved to savings') +
      '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Where the money went</h2>' + Charts.donut(Ledger.spentByCategory(), spent) +
      '<p class="card-note">Housing is the biggest slice at ' + Ledger.money(Ledger.spentByCategory().Housing) +
      '. <a href="#/budgets">See every budget →</a></p></div>' +
      '<div class="card"><h2>Recent transactions</h2><ul class="tx-list">' +
      recent.map(function (t) { return txRow(t, false); }).join('') + '</ul>' +
      '<p class="card-note"><a href="#/transactions">All ' + Ledger.monthTransactions().length + ' November transactions →</a></p></div>' +
      '</section>' +
      '<section class="grid-2">' +
      '<div class="card"><h2>Bills due this week</h2><ul class="bill-mini">' +
      due.map(function (b) {
        return '<li><span>' + esc(b.name) + '</span><span class="bill-due">' + Ledger.formatDate(b.due) + '</span><b>' + Ledger.money(b.amount) + '</b></li>';
      }).join('') + '</ul><p class="card-note">' + Ledger.money(Ledger.billsPendingTotal()) +
      ' still to pay this month. <a href="#/bills">Manage bills →</a></p></div>' +
      '<div class="card"><h2>Saving for: ' + esc(top.name) + '</h2>' +
      '<p class="big-num">' + Ledger.money(top.current) + ' <span>of ' + Ledger.money(top.target) + '</span></p>' +
      Charts.progressBar(Ledger.pct(top.current, top.target), false) +
      '<p class="card-note">' + Ledger.pct(top.current, top.target) + '% there — ' + Ledger.money(top.target - top.current) +
      ' to go. <a href="#/goals">All savings goals →</a></p></div>' +
      '</section>';
    return shell('dashboard', 'November at a glance', 'Income, spending and what is left — for the Hartley household, November 2026.', body);
  }

  // --- Budgets ---------------------------------------------------------------
  function budgets() {
    var rows = Ledger.budgetRows();
    var total = Ledger.budgetTotal();
    var spent = Ledger.spendingTotal();
    var cards = rows.map(function (row) {
      var over = row.spent > row.amount;
      var status = over
        ? '<span class="flag flag-over">' + Ledger.money(row.spent - row.amount) + ' over budget</span>'
        : '<span class="flag flag-ok">' + Ledger.money(row.left) + ' left</span>';
      return '<article class="card budget-card"><div class="budget-head"><h2>' + esc(row.category) + '</h2>' + status + '</div>' +
        '<p class="budget-note">' + esc(row.note) + '</p>' +
        '<p class="big-num">' + Ledger.money(row.spent) + ' <span>of ' + Ledger.money(row.amount) + ' · ' + row.usedPct + '%</span></p>' +
        Charts.progressBar(row.usedPct, over) +
        '<form class="adjust" data-action-form="adjust-budget" data-category="' + esc(row.category) + '">' +
        '<label>Monthly budget <input type="number" name="amount" min="0" step="10" value="' + row.amount + '" required></label>' +
        '<button class="btn" type="submit">Adjust budget</button></form></article>';
    }).join('');
    var body = '<section class="stats">' +
      statCard('Total budgeted', Ledger.money(total), 'Across 8 categories') +
      statCard('Spent so far', Ledger.money(spent), Ledger.pct(spent, total) + '% of the plan used') +
      statCard('Still in the plan', Ledger.money(Math.max(0, total - spent)), 'Across all categories') +
      '</section><section class="grid-2">' + cards + '</section>' +
      '<p class="hint">Adjusting a budget updates its bar here and the totals on the dashboard straight away.</p>';
    return shell('budgets', 'Budgets', 'Eight envelopes for November. Dining Out is already over — the amber bar says so before the month ends.', body);
  }

  // --- Transactions ------------------------------------------------------------
  function transactions() {
    var filter = Views._txFilter || { category: 'All', month: 'All' };
    var list = Ledger.listTransactions(filter.category, filter.month);
    var options = ['All'].concat(CATEGORIES).map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === filter.category ? ' selected' : '') + '>' + esc(c) + '</option>';
    }).join('');
    var monthOptions = [['All', 'All months'], ['2026-11', 'November 2026'], ['2026-10', 'October 2026']].map(function (pair) {
      return '<option value="' + pair[0] + '"' + (pair[0] === filter.month ? ' selected' : '') + '>' + pair[1] + '</option>';
    }).join('');
    var total = list.reduce(function (s, t) { return s + t.amount; }, 0);
    var rows = list.length ? list.map(function (t) { return txRow(t, true); }).join('')
      : '<li class="empty">No transactions match this filter.</li>';
    var body =
      '<form class="card add-form" data-action-form="add-tx"><h2>Add a transaction</h2>' +
      '<div class="form-grid">' +
      '<label>Date <input type="date" name="date" value="2026-11-26" required></label>' +
      '<label>Merchant <input type="text" name="merchant" placeholder="e.g. GreenMart Supermarket" maxlength="60" required></label>' +
      '<label>Category <select name="category">' + CATEGORIES.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '<label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>' +
      '</div><button class="btn" type="submit">Add transaction</button>' +
      '<p class="card-note">It appears below at once, and the dashboard totals and charts update with it.</p></form>' +
      '<div class="card"><div class="filter-row"><h2>All transactions</h2>' +
      '<label>Category <select data-action-change="filter-category">' + options + '</select></label>' +
      '<label>Month <select data-action-change="filter-month">' + monthOptions + '</select></label>' +
      '<span class="filter-total">' + list.length + ' shown · ' + Ledger.money(total) + '</span></div>' +
      '<ul class="tx-list">' + rows + '</ul></div>';
    return shell('transactions', 'Transactions', 'Every dollar in and out, with real merchants and dates. Add one, filter the list, or delete a mistake.', body);
  }

  // --- Bills ---------------------------------------------------------------------
  function bills() {
    var all = Ledger.bills();
    var paid = Ledger.billsPaidTotal();
    var pending = Ledger.billsPendingTotal();
    var rows = all.map(function (b) {
      return '<li class="bill-row' + (b.paid ? ' is-paid' : '') + '"><div class="bill-name">' + esc(b.name) + '</div>' +
        '<div class="bill-due">Due ' + Ledger.formatDate(b.due) + '</div>' +
        '<div class="bill-amount">' + Ledger.money(b.amount) + '</div>' +
        (b.paid
          ? '<span class="flag flag-ok">Paid ✓</span>'
          : '<button class="btn" data-action="pay-bill" data-id="' + b.id + '">Mark paid</button>') + '</li>';
    }).join('');
    var body = '<section class="stats">' +
      statCard('Paid this month', Ledger.money(paid), all.filter(function (b) { return b.paid; }).length + ' of ' + all.length + ' bills') +
      statCard('Still to pay', Ledger.money(pending), all.filter(function (b) { return !b.paid; }).length + ' bills outstanding') +
      statCard('Biggest bill', Ledger.money(1850), 'Rent, due 1 November — paid') +
      '</section><div class="card"><h2>Recurring bills — November</h2><ul class="bill-list">' + rows + '</ul>' +
      '<p class="card-note">Marking a bill paid updates the totals above and the “bills due” box on the dashboard.</p></div>';
    return shell('bills', 'Bills', 'The fixed costs that land every month, with due dates and a one-click “paid”.', body);
  }

  // --- Goals ----------------------------------------------------------------------
  function goals() {
    var all = Ledger.goals();
    var saved = Ledger.goalsTotalSaved();
    var cards = all.map(function (g) {
      var pctDone = Ledger.pct(g.current, g.target);
      return '<article class="card goal-card"><h2>' + esc(g.name) + '</h2><p class="budget-note">' + esc(g.note) + '</p>' +
        '<p class="big-num">' + Ledger.money(g.current) + ' <span>of ' + Ledger.money(g.target) + ' · ' + pctDone + '%</span></p>' +
        Charts.progressBar(pctDone, false) +
        '<form class="adjust" data-action-form="add-funds" data-id="' + g.id + '">' +
        '<label>Add funds ($) <input type="number" name="amount" min="5" step="5" value="50" required></label>' +
        '<button class="btn" type="submit">Add funds</button></form></article>';
    }).join('');
    var body = '<section class="stats">' +
      statCard('Saved across goals', Ledger.money(saved), 'Emergency, vacation and laptop') +
      statCard('Closest goal', Ledger.pct(all[0].current, all[0].target) + '%', esc(all[0].name)) +
      statCard('Still to save', Ledger.money(all.reduce(function (s, g) { return s + (g.target - g.current); }, 0)), 'Across all three goals') +
      '</section><section class="grid-3">' + cards + '</section>' +
      '<p class="hint">Add funds and the bar moves immediately. A goal never goes past 100% — extra money stays in the month’s remaining balance.</p>';
    return shell('goals', 'Savings goals', 'Three things the Hartleys are saving for, and how close each one is.', body);
  }

  // --- Reports ----------------------------------------------------------------------
  function reports() {
    var months = Ledger.trendMonths();
    var spent = Ledger.spendingTotal();
    var rows = Ledger.budgetRows();
    var avg = Math.round(months.reduce(function (s, m) { return s + m.total; }, 0) / months.length);
    var top = rows.slice().sort(function (a, b) { return b.spent - a.spent; })[0];
    var body = '<section class="stats">' +
      statCard('November spending', Ledger.money(spent), '6-month average ' + Ledger.money(avg)) +
      statCard('Biggest category', esc(top.category), Ledger.money(top.spent) + ' · ' + Ledger.pct(top.spent, spent) + '% of November') +
      statCard('Cheapest month', 'August', Ledger.money(3875) + ' spent') +
      '</section>' +
      '<div class="card"><h2>Spending trend — last 6 months</h2>' + Charts.trendBars(months) +
      '<p class="card-note">November is live: it is computed from the transactions list, so adding a transaction moves this bar too. October was the heaviest month at ' + Ledger.money(4320) + '.</p></div>' +
      '<div class="card"><h2>November by category</h2>' + Charts.categoryBars(rows) +
      '<p class="card-note">Housing leads, as it should for a family renting in the city; Dining Out is the only category over its budget.</p></div>';
    return shell('reports', 'Reports', 'Six months of spending, and where November’s money actually went.', body);
  }

  return {
    dashboard: dashboard, budgets: budgets, transactions: transactions,
    bills: bills, goals: goals, reports: reports, _txFilter: { category: 'All', month: 'All' }
  };
})();
