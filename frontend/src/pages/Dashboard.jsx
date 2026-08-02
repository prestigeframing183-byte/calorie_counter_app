import { useEffect, useState } from "react";
import { useProfile } from "../context/ProfileContext";
import { getEntriesForDate } from "../lib/db";
import { dateKey } from "../lib/date";
import CalorieRing from "../components/CalorieRing";
import MacroBar from "../components/MacroBar";
import MealCard from "../components/MealCard";
import NavBar from "../components/NavBar";

export default function Dashboard() {
  const { profile } = useProfile();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEntriesForDate(dateKey())
      .then(setEntries)
      .finally(() => setLoading(false));
  }, []);

  const totals = entries.reduce(
    (acc, e) => ({
      calories: acc.calories + e.calories,
      protein: acc.protein + e.protein,
      carbs: acc.carbs + e.carbs,
      fat: acc.fat + e.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <div className="app-shell flex flex-col bg-white pb-24">
      <header className="flex items-center justify-between px-6 pt-6">
        <div>
          <p className="text-sm text-gray-400">
            {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          </p>
          <h1 className="text-xl font-bold text-gray-900">Today</h1>
        </div>
      </header>

      <section className="mt-6 flex flex-col items-center px-6">
        <CalorieRing consumed={totals.calories} goal={profile.dailyCalories} />
        <div className="mt-6 flex w-full gap-3">
          <MacroBar label="Protein" type="protein" consumed={totals.protein} goal={profile.dailyProtein} />
          <MacroBar label="Carbs" type="carbs" consumed={totals.carbs} goal={profile.dailyCarbs} />
          <MacroBar label="Fat" type="fat" consumed={totals.fat} goal={profile.dailyFat} />
        </div>
      </section>

      <section className="mt-8 flex-1 px-6">
        <h2 className="mb-3 font-semibold text-gray-900">Today's meals</h2>
        {loading ? (
          <p className="text-sm text-gray-400">Loading…</p>
        ) : entries.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="flex flex-col gap-3">
            {entries.map((entry) => (
              <MealCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </section>

      <NavBar />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-2xl border-2 border-dashed border-gray-100 py-10 text-center">
      <p className="font-medium text-gray-500">No meals logged yet</p>
      <p className="mt-1 text-sm text-gray-400">Tap the camera button to snap your first meal.</p>
    </div>
  );
}
