import { useEffect, useState } from "react";
import { getAllEntries } from "../lib/db";
import { formatDayLabel } from "../lib/date";
import MealCard from "../components/MealCard";
import NavBar from "../components/NavBar";

export default function History() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllEntries()
      .then(setEntries)
      .finally(() => setLoading(false));
  }, []);

  const groups = groupByDate(entries);

  return (
    <div className="app-shell flex flex-col bg-white pb-24">
      <header className="px-6 pt-6">
        <h1 className="text-xl font-bold text-gray-900">History</h1>
      </header>

      <main className="flex-1 px-6 py-4">
        {loading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : groups.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-100 py-10 text-center">
            <p className="font-medium text-gray-500">No history yet</p>
            <p className="mt-1 text-sm text-gray-400">Meals you log will show up here.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {groups.map(({ date, entries: dayEntries, total }) => (
              <div key={date}>
                <div className="mb-2 flex items-baseline justify-between">
                  <h2 className="font-semibold text-gray-900">{formatDayLabel(date)}</h2>
                  <span className="text-sm text-gray-400">{Math.round(total)} cal</span>
                </div>
                <div className="flex flex-col gap-2">
                  {dayEntries.map((entry) => (
                    <MealCard key={entry.id} entry={entry} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <NavBar />
    </div>
  );
}

function groupByDate(entries) {
  const map = new Map();
  for (const entry of entries) {
    if (!map.has(entry.date)) map.set(entry.date, []);
    map.get(entry.date).push(entry);
  }
  return Array.from(map.entries())
    .map(([date, dayEntries]) => ({
      date,
      entries: dayEntries,
      total: dayEntries.reduce((sum, e) => sum + e.calories, 0),
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}
