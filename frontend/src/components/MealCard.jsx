import { Link } from "react-router-dom";
import { formatTime } from "../lib/date";

export default function MealCard({ entry }) {
  return (
    <Link
      to={`/meal/${entry.id}`}
      className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 shadow-sm hover:shadow-md transition-shadow"
    >
      <img
        src={entry.image}
        alt={entry.name}
        className="h-16 w-16 rounded-xl object-cover bg-gray-100 shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-gray-900 truncate">{entry.name}</p>
        <p className="text-xs text-gray-400">{formatTime(entry.timestamp)}</p>
        <div className="mt-1 flex gap-2 text-xs text-gray-500">
          <span className="text-protein">{Math.round(entry.protein)}p</span>
          <span className="text-carbs">{Math.round(entry.carbs)}c</span>
          <span className="text-fat">{Math.round(entry.fat)}f</span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="font-bold text-gray-900">{Math.round(entry.calories)}</p>
        <p className="text-xs text-gray-400">cal</p>
      </div>
    </Link>
  );
}
