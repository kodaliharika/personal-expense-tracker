import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CATEGORIES,
  STORAGE_KEY,
  byCategory,
  inMonth,
  parseStored,
  totalOf,
  type Expense,
} from "../lib/expenses";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ledger — Personal Expense Tracker" },
      { name: "description", content: "Track your daily spending by category and month, right in your browser." },
      { property: "og:title", content: "Ledger — Personal Expense Tracker" },
      { property: "og:description", content: "Track your daily spending by category and month." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const money = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const today = () => new Date().toISOString().slice(0, 10);

function Index() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [date, setDate] = useState(today);
  const [error, setError] = useState("");

  useEffect(() => {
    setExpenses(parseStored(localStorage.getItem(STORAGE_KEY)));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }, [expenses, loaded]);

  const monthly = useMemo(
    () => inMonth(expenses, month).sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, month],
  );
  const total = totalOf(monthly);
  const cats = byCategory(monthly);
  const max = cats[0]?.total ?? 1;

  function add(e: FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!title.trim()) return setError("Please enter what you spent on.");
    if (!Number.isFinite(value) || value <= 0) return setError("Amount must be more than 0.");
    setError("");
    setExpenses((prev) => [
      { id: crypto.randomUUID(), title: title.trim(), amount: Math.round(value * 100) / 100, category, date },
      ...prev,
    ]);
    setTitle("");
    setAmount("");
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 py-10 sm:px-8">
      <header className="mb-10 border-b-2 border-foreground pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Personal finance</p>
        <h1 className="font-display text-5xl sm:text-6xl">Ledger</h1>
      </header>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Spent this month</p>
              <p className="font-display text-5xl text-primary" data-testid="month-total">{money(total)}</p>
            </div>
            <label className="text-sm">
              <span className="mb-1 block font-mono text-xs uppercase tracking-widest text-muted-foreground">Month</span>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)}
                className="rounded-md border-2 border-foreground bg-card px-3 py-2" />
            </label>
          </div>

          <div className="rounded-lg border-2 border-foreground bg-card">
            <h2 className="border-b-2 border-foreground px-5 py-3 font-mono text-xs uppercase tracking-widest">Entries</h2>
            {monthly.length === 0 ? (
              <p className="px-5 py-10 text-center text-muted-foreground">No expenses for this month yet.</p>
            ) : (
              <ul>
                {monthly.map((x) => (
                  <li key={x.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 border-b border-border px-5 py-3 last:border-0">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{x.title}</p>
                      <p className="font-mono text-xs text-muted-foreground">{x.date} · {x.category}</p>
                    </div>
                    <span className="font-mono tabular-nums">{money(x.amount)}</span>
                    <button type="button" aria-label={`Delete ${x.title}`}
                      onClick={() => setExpenses((p) => p.filter((e) => e.id !== x.id))}
                      className="rounded px-2 text-lg text-muted-foreground hover:bg-destructive hover:text-destructive-foreground">×</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="space-y-8">
          <form onSubmit={add} className="space-y-3 rounded-lg border-2 border-foreground bg-accent p-5 shadow-[6px_6px_0_var(--foreground)]">
            <h2 className="font-display text-2xl">Add expense</h2>
            <Field label="What for">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Groceries" className="input" />
            </Field>
            <Field label="Amount (₹)">
              <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" placeholder="0.00" className="input" />
            </Field>
            <Field label="Category">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Date">
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" />
            </Field>
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <button type="submit" className="w-full rounded-md bg-primary py-2.5 font-medium text-primary-foreground hover:opacity-90">
              Add expense
            </button>
          </form>

          <div>
            <h2 className="mb-3 font-mono text-xs uppercase tracking-widest">By category</h2>
            {cats.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing to show yet.</p>
            ) : (
              <ul className="space-y-3">
                {cats.map((c) => (
                  <li key={c.category}>
                    <div className="flex justify-between text-sm"><span>{c.category}</span><span className="font-mono">{money(c.total)}</span></div>
                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${(c.total / max) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </section>
      <footer className="mt-16 font-mono text-xs text-muted-foreground">Your data stays in this browser.</footer>
    </main>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block font-mono text-xs uppercase tracking-widest">{label}</span>
      {children}
    </label>
  );
}
