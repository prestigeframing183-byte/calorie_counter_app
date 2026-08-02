const COLOR_CLASSES = {
  protein: { bar: "bg-protein", track: "bg-red-50" },
  carbs: { bar: "bg-carbs", track: "bg-amber-50" },
  fat: { bar: "bg-fat", track: "bg-blue-50" },
};

export default function MacroBar({ label, consumed, goal, type }) {
  const ratio = goal > 0 ? Math.min(consumed / goal, 1) : 0;
  const colors = COLOR_CLASSES[type] ?? COLOR_CLASSES.protein;

  return (
    <div className="flex flex-col items-center gap-2 flex-1">
      <div className={`relative h-2 w-full rounded-full overflow-hidden ${colors.track}`}>
        <div
          className={`h-full rounded-full ${colors.bar} transition-all duration-500`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-gray-900">
          {Math.round(consumed)}
          <span className="text-gray-400 font-normal">/{Math.round(goal)}g</span>
        </p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  );
}
