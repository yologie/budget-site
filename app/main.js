// HomeLedger main: hash router, boot, and all event wiring.
// Pages are rendered by Views from Ledger state; after each render this
// file wires the forms, filters and buttons on that page.

(function () {
  var app = document.getElementById('app');

  var PAGES = {
    dashboard: Views.dashboard,
    budgets: Views.budgets,
    transactions: Views.transactions,
    bills: Views.bills,
    goals: Views.goals,
    reports: Views.reports
  };

  function currentPage() {
    var hash = window.location.hash.replace(/^#\/?/, '').split('/')[0];
    return PAGES[hash] ? hash : 'dashboard';
  }

  function render() {
    var page = currentPage();
    app.innerHTML = PAGES[page]();
    window.scrollTo(0, 0);
    // Screenshots and playtests wait for this flag before capturing.
    window.__shotReady = true;
    document.title = 'HomeLedger — ' + page.charAt(0).toUpperCase() + page.slice(1);
  }

  function moneyInput(value) {
    var n = Number(value);
    return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
  }

  // Forms: add transaction, adjust budget, add funds.
  app.addEventListener('submit', function (ev) {
    var form = ev.target;
    var kind = form.getAttribute('data-action-form');
    if (!kind) return;
    ev.preventDefault();
    var data = new FormData(form);
    if (kind === 'add-tx') {
      var amount = moneyInput(data.get('amount'));
      var merchant = String(data.get('merchant') || '').trim();
      var date = String(data.get('date') || '');
      var category = String(data.get('category') || '');
      if (!amount || !merchant || !date || CATEGORIES.indexOf(category) === -1) return;
      Ledger.addTransaction(date, merchant, category, amount);
      Views._txFilter = { category: 'All', month: 'All' };
      render();
    } else if (kind === 'adjust-budget') {
      var budget = moneyInput(data.get('amount'));
      var cat = form.getAttribute('data-category');
      if (!budget || !cat) return;
      Ledger.adjustBudget(cat, budget);
      render();
    } else if (kind === 'add-funds') {
      var funds = moneyInput(data.get('amount'));
      var id = Number(form.getAttribute('data-id'));
      if (!funds || !id) return;
      Ledger.addFunds(id, funds);
      render();
    }
  });

  // Buttons: delete a transaction, mark a bill paid.
  app.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-action]');
    if (!btn) return;
    var action = btn.getAttribute('data-action');
    if (action === 'delete-tx') {
      Ledger.deleteTransaction(Number(btn.getAttribute('data-id')));
      render();
    } else if (action === 'pay-bill') {
      Ledger.markBillPaid(Number(btn.getAttribute('data-id')));
      render();
    }
  });

  // Filter selects on the transactions page.
  app.addEventListener('change', function (ev) {
    var sel = ev.target.closest('[data-action-change]');
    if (!sel) return;
    var action = sel.getAttribute('data-action-change');
    if (action === 'filter-category') Views._txFilter.category = sel.value;
    if (action === 'filter-month') Views._txFilter.month = sel.value;
    render();
  });

  window.addEventListener('hashchange', render);
  render();
})();
