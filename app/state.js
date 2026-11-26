// HomeLedger state: the live numbers behind every page.
// Keeps one copy of the truth (transactions, budgets, bills, goals) and
// derives every total from it, so a change in one place updates all pages.

var Ledger = (function () {
  // Working copies, so edits never touch the seed data in data.js.
  // (Reloading the page restores the November figures.)
  var transactions = TRANSACTIONS.map(function (t) { return { id: t.id, date: t.date, merchant: t.merchant, category: t.category, amount: t.amount }; });
  var budgets = BUDGETS.map(function (b) { return { category: b.category, amount: b.amount, note: b.note }; });
  var bills = BILLS.map(function (b) { return { id: b.id, name: b.name, amount: b.amount, due: b.due, paid: b.paid }; });
  var goals = GOALS.map(function (g) { return { id: g.id, name: g.name, target: g.target, current: g.current, note: g.note }; });
  var nextTxId = 100;

  // --- money helpers -------------------------------------------------------
  function money(n) {
    return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function money0(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }
  function pct(part, whole) {
    if (!whole) return 0;
    return Math.round((part / whole) * 100);
  }

  // --- totals ---------------------------------------------------------------
  function incomeTotal() {
    return INCOME.reduce(function (s, row) { return s + row.amount; }, 0);
  }
  function monthTransactions() {
    return transactions.filter(function (t) { return t.date.indexOf(HOUSEHOLD.monthKey) === 0; });
  }
  function spendingTotal() {
    return monthTransactions().reduce(function (s, t) { return s + t.amount; }, 0);
  }
  function spentByCategory() {
    var out = {};
    CATEGORIES.forEach(function (c) { out[c] = 0; });
    monthTransactions().forEach(function (t) {
      if (out[t.category] !== undefined) out[t.category] += t.amount;
    });
    return out;
  }
  function budgetTotal() {
    return budgets.reduce(function (s, b) { return s + b.amount; }, 0);
  }
  function savingsThisMonth() {
    return spentByCategory().Savings || 0;
  }
  function remaining() {
    return incomeTotal() - spendingTotal();
  }
  function savingsRate() {
    return pct(savingsThisMonth(), incomeTotal());
  }

  // --- transactions ---------------------------------------------------------
  function listTransactions(categoryFilter, monthFilter) {
    var list = transactions.slice();
    if (categoryFilter && categoryFilter !== 'All') {
      list = list.filter(function (t) { return t.category === categoryFilter; });
    }
    if (monthFilter && monthFilter !== 'All') {
      list = list.filter(function (t) { return t.date.indexOf(monthFilter) === 0; });
    }
    list.sort(function (a, b) { return b.date.localeCompare(a.date) || b.id - a.id; });
    return list;
  }
  function addTransaction(date, merchant, category, amount) {
    var tx = { id: nextTxId++, date: date, merchant: merchant, category: category, amount: Math.round(amount * 100) / 100 };
    transactions.push(tx);
    return tx;
  }
  function deleteTransaction(id) {
    transactions = transactions.filter(function (t) { return t.id !== id; });
  }
  function recentTransactions(n) {
    return listTransactions('All', HOUSEHOLD.monthKey).slice(0, n);
  }

  // --- budgets ---------------------------------------------------------------
  function budgetRows() {
    var spent = spentByCategory();
    return budgets.map(function (b) {
      var used = spent[b.category] || 0;
      return {
        category: b.category, amount: b.amount, note: b.note, spent: used,
        left: Math.round((b.amount - used) * 100) / 100,
        usedPct: b.amount ? Math.round((used / b.amount) * 100) : 0
      };
    });
  }
  function adjustBudget(category, amount) {
    budgets.forEach(function (b) { if (b.category === category) b.amount = amount; });
  }

  // --- bills ------------------------------------------------------------------
  function billsDueSoon() {
    // Pending bills, soonest first.
    return bills.filter(function (b) { return !b.paid; }).sort(function (a, b) { return a.due.localeCompare(b.due); });
  }
  function billsPaidTotal() {
    return bills.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
  }
  function billsPendingTotal() {
    return bills.filter(function (b) { return !b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
  }
  function markBillPaid(id) {
    bills.forEach(function (b) { if (b.id === id) b.paid = true; });
  }

  // --- goals -------------------------------------------------------------------
  function addFunds(goalId, amount) {
    goals.forEach(function (g) {
      if (g.id === goalId) g.current = Math.min(g.target, Math.round((g.current + amount) * 100) / 100);
    });
  }
  function goalsTotalSaved() {
    return goals.reduce(function (s, g) { return s + g.current; }, 0);
  }

  // --- reports ------------------------------------------------------------------
  function trendMonths() {
    var months = PAST_MONTHS.map(function (m) { return { label: m.label, total: m.total }; });
    months.push({ label: 'Nov', total: Math.round(spendingTotal() * 100) / 100 });
    return months;
  }

  function formatDate(iso) {
    var parts = iso.split('-');
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]) + ', ' + parts[0];
  }

  return {
    money: money, money0: money0, pct: pct,
    incomeTotal: incomeTotal, spendingTotal: spendingTotal,
    spentByCategory: spentByCategory, budgetTotal: budgetTotal,
    savingsThisMonth: savingsThisMonth, remaining: remaining,
    savingsRate: savingsRate, monthTransactions: monthTransactions,
    listTransactions: listTransactions, addTransaction: addTransaction,
    deleteTransaction: deleteTransaction, recentTransactions: recentTransactions,
    budgetRows: budgetRows, adjustBudget: adjustBudget,
    bills: function () { return bills.slice(); },
    billsDueSoon: billsDueSoon, billsPaidTotal: billsPaidTotal,
    billsPendingTotal: billsPendingTotal, markBillPaid: markBillPaid,
    goals: function () { return goals.slice(); },
    addFunds: addFunds, goalsTotalSaved: goalsTotalSaved,
    trendMonths: trendMonths, formatDate: formatDate
  };
})();
