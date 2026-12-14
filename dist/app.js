"use strict";
var KEY = "expensewise.v1";
function el(id) { return document.getElementById(id); }
function load() {
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) { var parsed = JSON.parse(raw); if (Array.isArray(parsed.expenses)) return parsed; }
  } catch (e) {}
  return { expenses: [], budget: 10000 };
}
var state = load();
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
function monthOf(date) { return date.slice(0, 7); }
function currentMonth() { return new Date().toISOString().slice(0, 7); }
function monthlyExpenses() { return state.expenses.filter(function (e) { return monthOf(e.date) === currentMonth(); }); }
function sum(list) { return list.reduce(function (total, e) { return total + e.amount; }, 0); }
function money(n) { return "₹" + n.toFixed(2); }
function renderBudget() {
  var spent = sum(monthlyExpenses()), budget = state.budget;
  var pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  var bar = el("bar");
  bar.style.width = Math.min(pct, 100) + "%";
  bar.classList.toggle("over", pct > 100);
  el("budget-text").textContent = money(spent) + " of " + money(budget) + " used this month (" + pct + "%).";
}
function renderChart() {
  var totals = {};
  monthlyExpenses().forEach(function (e) { totals[e.category] = (totals[e.category] || 0) + e.amount; });
  var entries = Object.keys(totals).map(function (k) { return { name: k, value: totals[k] }; }).sort(function (a, b) { return b.value - a.value; });
  var max = entries.length ? entries[0].value : 1;
  var chart = el("chart"); chart.innerHTML = "";
  if (!entries.length) { chart.innerHTML = '<p class="muted">No expenses this month yet.</p>'; return; }
  entries.forEach(function (entry) {
    var row = document.createElement("div"); row.className = "bar-row";
    row.innerHTML = "<strong>" + entry.name + "</strong>" +
      '<span class="bar-track"><i style="width:' + Math.round((entry.value / max) * 100) + '%"></i></span>' +
      "<small>" + money(entry.value) + "</small>";
    chart.appendChild(row);
  });
}
function escapeHtml(value) {
  return value.replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; });
}
function renderList() {
  var list = el("list"), empty = el("empty");
  list.innerHTML = "";
  empty.textContent = state.expenses.length ? "" : "No expenses recorded yet.";
  state.expenses.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 20).forEach(function (e) {
    var row = document.createElement("div"); row.className = "item";
    row.innerHTML = '<div class="info"><strong>' + escapeHtml(e.note) + "</strong><small>" +
      escapeHtml(e.date) + " · " + escapeHtml(e.category) + "</small></div><span>" + money(e.amount) + '</span><button title="Delete">×</button>';
    row.querySelector("button").addEventListener("click", function () {
      state.expenses = state.expenses.filter(function (x) { return x.id !== e.id; });
      save(); renderAll();
    });
    list.appendChild(row);
  });
}
function renderAll() { renderBudget(); renderChart(); renderList(); }
el("form").addEventListener("submit", function (event) {
  event.preventDefault();
  var amount = Number(el("amount").value), date = el("date").value;
  if (!amount || !date) return;
  state.expenses.push({ id: Date.now(), note: el("note").value.trim() || "Expense", amount: amount, category: el("category").value, date: date });
  el("form").reset();
  el("date").value = new Date().toISOString().slice(0, 10);
  save(); renderAll();
});
el("budget").value = String(state.budget);
el("budget").addEventListener("change", function () {
  state.budget = Number(el("budget").value) || 0; save(); renderBudget();
});
el("csv").addEventListener("click", function () {
  var lines = ["Date,Note,Category,Amount"];
  state.expenses.forEach(function (e) { lines.push([e.date, e.note.replace(/,/g, " "), e.category, e.amount.toFixed(2)].join(",")); });
  var blob = new Blob([lines.join("\n")], { type: "text/csv" });
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "expensewise.csv"; a.click(); URL.revokeObjectURL(a.href);
});
el("date").value = new Date().toISOString().slice(0, 10);
renderAll();
