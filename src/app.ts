interface Expense {
  id: number;
  note: string;
  amount: number;
  category: string;
  date: string;
}

interface State {
  expenses: Expense[];
  budget: number;
}

const KEY = "expensewise.v1";

function el<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as State;
      if (Array.isArray(parsed.expenses)) return parsed;
    }
  } catch (e) { /* ignore corrupt data */ }
  return { expenses: [], budget: 10000 };
}

const state: State = load();
function save(): void { localStorage.setItem(KEY, JSON.stringify(state)); }

function monthOf(date: string): string { return date.slice(0, 7); }
function currentMonth(): string { return new Date().toISOString().slice(0, 7); }
function monthlyExpenses(): Expense[] {
  return state.expenses.filter((e) => monthOf(e.date) === currentMonth());
}
function sum(list: Expense[]): number {
  return list.reduce((total, e) => total + e.amount, 0);
}
function money(n: number): string { return "₹" + n.toFixed(2); }

function renderBudget(): void {
  const spent = sum(monthlyExpenses());
  const budget = state.budget;
  const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
  const bar = el<HTMLElement>("bar");
  bar.style.width = Math.min(pct, 100) + "%";
  bar.classList.toggle("over", pct > 100);
  el<HTMLParagraphElement>("budget-text").textContent =
    money(spent) + " of " + money(budget) + " used this month (" + pct + "%).";
}

function renderChart(): void {
  const totals: Record<string, number> = {};
  monthlyExpenses().forEach((e) => { totals[e.category] = (totals[e.category] || 0) + e.amount; });
  const entries = Object.keys(totals).map((k) => ({ name: k, value: totals[k] }))
    .sort((a, b) => b.value - a.value);
  const max = entries.length ? entries[0].value : 1;
  const chart = el<HTMLElement>("chart");
  chart.innerHTML = "";
  if (!entries.length) {
    chart.innerHTML = '<p class="muted">No expenses this month yet.</p>';
    return;
  }
  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML =
      "<strong>" + entry.name + "</strong>" +
      '<span class="bar-track"><i style="width:' + Math.round((entry.value / max) * 100) + '%"></i></span>' +
      "<small>" + money(entry.value) + "</small>";
    chart.appendChild(row);
  });
}

function renderList(): void {
  const list = el<HTMLElement>("list");
  const empty = el<HTMLParagraphElement>("empty");
  list.innerHTML = "";
  empty.textContent = state.expenses.length ? "" : "No expenses recorded yet.";
  state.expenses.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 20).forEach((e) => {
    const row = document.createElement("div");
    row.className = "item";
    row.innerHTML =
      '<div class="info"><strong>' + escapeHtml(e.note) + "</strong><small>" +
      escapeHtml(e.date) + " · " + escapeHtml(e.category) + "</small></div>" +
      "<span>" + money(e.amount) + "</span><button title=\"Delete\">×</button>";
    row.querySelector("button")!.addEventListener("click", () => {
      state.expenses = state.expenses.filter((x) => x.id !== e.id);
      save(); renderAll();
    });
    list.appendChild(row);
  });
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[c];
  });
}

function renderAll(): void { renderBudget(); renderChart(); renderList(); }

el<HTMLFormElement>("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number(el<HTMLInputElement>("amount").value);
  const date = el<HTMLInputElement>("date").value;
  if (!amount || !date) return;
  state.expenses.push({
    id: Date.now(),
    note: el<HTMLInputElement>("note").value.trim() || "Expense",
    amount: amount,
    category: el<HTMLSelectElement>("category").value,
    date: date
  });
  el<HTMLFormElement>("form").reset();
  el<HTMLInputElement>("date").value = new Date().toISOString().slice(0, 10);
  save(); renderAll();
});

el<HTMLInputElement>("budget").value = String(state.budget);
el<HTMLInputElement>("budget").addEventListener("change", () => {
  state.budget = Number(el<HTMLInputElement>("budget").value) || 0;
  save(); renderBudget();
});

el<HTMLButtonElement>("csv").addEventListener("click", () => {
  const lines = ["Date,Note,Category,Amount"];
  state.expenses.forEach((e) => {
    lines.push([e.date, e.note.replace(/,/g, " "), e.category, e.amount.toFixed(2)].join(","));
  });
  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "expensewise.csv";
  a.click();
  URL.revokeObjectURL(a.href);
});

el<HTMLInputElement>("date").value = new Date().toISOString().slice(0, 10);
renderAll();
