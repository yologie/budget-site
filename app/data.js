// HomeLedger data: every figure the site shows.
// Fictional Hartley household, USD, November 2026. All amounts in dollars.
// Category spending is derived from the transactions below, so the
// dashboard, budgets and reports can never disagree with each other.

var HOUSEHOLD = {
  name: 'The Hartley Household',
  members: 'Maya & Tom Hartley, with June (9) and Leo (6)',
  month: 'November 2026',
  monthKey: '2026-11',
  currency: 'USD'
};

// Monthly income for November 2026.
var INCOME = [
  { source: 'Maya Hartley — salary (teaching)', amount: 4600 },
  { source: 'Tom Hartley — salary (electrician)', amount: 2800 }
];

// Monthly budget per category. "spent" is computed from TRANSACTIONS.
var BUDGETS = [
  { category: 'Housing', amount: 1850, note: 'Rent + renter insurance' },
  { category: 'Groceries', amount: 720, note: 'Weekly shop at GreenMart' },
  { category: 'Transport', amount: 320, note: 'Fuel, bus passes, parking' },
  { category: 'Utilities', amount: 260, note: 'Power, water, internet' },
  { category: 'Dining Out', amount: 240, note: 'Takeaway + eating out' },
  { category: 'Entertainment', amount: 180, note: 'Streaming, films, books' },
  { category: 'Health', amount: 150, note: 'Pharmacy + check-ups' },
  { category: 'Savings', amount: 900, note: 'Auto-transfer on payday' }
];

// Category colours, shared by the donut chart, bars and badges.
var CATEGORY_COLORS = {
  Housing: '#1d4d3a',
  Groceries: '#4c9a6c',
  Transport: '#d97706',
  Utilities: '#2f7ea8',
  'Dining Out': '#c2410c',
  Entertainment: '#7c5cbf',
  Health: '#c2185b',
  Savings: '#8a6d1b'
};

var CATEGORIES = ['Housing', 'Groceries', 'Transport', 'Utilities', 'Dining Out', 'Entertainment', 'Health', 'Savings'];

// November 2026 transactions. Category totals (computed in state.js):
// Housing 1850.00, Groceries 486.20, Transport 214.75, Utilities 198.40,
// Dining Out 287.50, Entertainment 132.00, Health 85.00, Savings 900.00.
// November spending total: 4153.85; income 7400.00; remaining 3246.15.
var TRANSACTIONS = [
  { id: 1, date: '2026-11-01', merchant: 'Maple Court Apartments — rent', category: 'Housing', amount: 1850.00 },
  { id: 2, date: '2026-11-01', merchant: 'Hartley Savings — auto-transfer', category: 'Savings', amount: 900.00 },
  { id: 3, date: '2026-11-02', merchant: 'GreenMart Supermarket', category: 'Groceries', amount: 96.40 },
  { id: 4, date: '2026-11-03', merchant: 'City Power — electricity', category: 'Utilities', amount: 112.40 },
  { id: 5, date: '2026-11-04', merchant: 'Sunoco Fuel Station', category: 'Transport', amount: 45.00 },
  { id: 6, date: '2026-11-05', merchant: 'Pasta House', category: 'Dining Out', amount: 42.30 },
  { id: 7, date: '2026-11-06', merchant: 'StreamPlay — monthly plan', category: 'Entertainment', amount: 15.99 },
  { id: 8, date: '2026-11-07', merchant: 'GreenMart Supermarket', category: 'Groceries', amount: 128.75 },
  { id: 9, date: '2026-11-08', merchant: 'Metro Transit — monthly pass', category: 'Transport', amount: 65.00 },
  { id: 10, date: '2026-11-09', merchant: 'Corner Pharmacy', category: 'Health', amount: 32.40 },
  { id: 11, date: '2026-11-10', merchant: 'Burger Barn', category: 'Dining Out', amount: 68.75 },
  { id: 12, date: '2026-11-11', merchant: 'GreenMart Supermarket', category: 'Groceries', amount: 74.20 },
  { id: 13, date: '2026-11-12', merchant: 'FastNet Internet', category: 'Utilities', amount: 59.99 },
  { id: 14, date: '2026-11-13', merchant: 'Sunoco Fuel Station', category: 'Transport', amount: 38.50 },
  { id: 15, date: '2026-11-14', merchant: 'Riverside Cinema', category: 'Entertainment', amount: 48.00 },
  { id: 16, date: '2026-11-15', merchant: 'GreenMart Supermarket', category: 'Groceries', amount: 88.90 },
  { id: 17, date: '2026-11-16', merchant: 'Noodle Corner', category: 'Dining Out', amount: 35.20 },
  { id: 18, date: '2026-11-17', merchant: 'City Water — water bill', category: 'Utilities', amount: 26.01 },
  { id: 19, date: '2026-11-18', merchant: 'Book Nook', category: 'Entertainment', amount: 22.50 },
  { id: 20, date: '2026-11-19', merchant: 'GreenMart Supermarket', category: 'Groceries', amount: 97.95 },
  { id: 21, date: '2026-11-20', merchant: 'Dental Care Clinic — check-up', category: 'Health', amount: 52.60 },
  { id: 22, date: '2026-11-21', merchant: 'Sunoco Fuel Station', category: 'Transport', amount: 41.25 },
  { id: 23, date: '2026-11-22', merchant: 'Taco Truck', category: 'Dining Out', amount: 54.60 },
  { id: 24, date: '2026-11-23', merchant: 'City Parking — monthly permit', category: 'Transport', amount: 25.00 },
  { id: 25, date: '2026-11-24', merchant: 'Pixel Games — game download', category: 'Entertainment', amount: 45.51 },
  { id: 26, date: '2026-11-25', merchant: 'Sushi Bay', category: 'Dining Out', amount: 86.65 }
];

// Recurring bills. "Today" in the demo is 26 November 2026, so the three
// pending bills are all due within the coming week.
var BILLS = [
  { id: 1, name: 'Rent — Maple Court Apartments', amount: 1850.00, due: '2026-11-01', paid: true },
  { id: 2, name: 'Electricity — City Power', amount: 112.40, due: '2026-11-03', paid: true },
  { id: 3, name: 'Internet — FastNet', amount: 59.99, due: '2026-11-12', paid: true },
  { id: 4, name: 'Water — City Water', amount: 26.01, due: '2026-11-27', paid: false },
  { id: 5, name: 'Mobile phones — NorthTel', amount: 85.00, due: '2026-11-28', paid: false },
  { id: 6, name: 'Home insurance — SafeHome', amount: 142.00, due: '2026-11-30', paid: false }
];

// Savings goals.
var GOALS = [
  { id: 1, name: 'Emergency fund', target: 12000, current: 7350, note: 'Six months of essentials, for peace of mind.' },
  { id: 2, name: 'Family vacation', target: 2800, current: 1640, note: 'A week at the coast next summer.' },
  { id: 3, name: 'New laptop', target: 1400, current: 620, note: 'Tom needs one for evening coursework.' }
];

// Spending totals for June–October 2026 (closed months). November is
// computed live from TRANSACTIONS, so the trend chart always matches.
var PAST_MONTHS = [
  { label: 'Jun', total: 3980 },
  { label: 'Jul', total: 4215 },
  { label: 'Aug', total: 3875 },
  { label: 'Sep', total: 4090 },
  { label: 'Oct', total: 4320 }
];
