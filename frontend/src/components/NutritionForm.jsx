export default function NutritionForm({ form, setForm }) {
  function set(key) {
    return (value) => setForm({ ...form, [key]: value });
  }

  return (
    <div className="flex flex-col gap-4">
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-600">Meal name</span>
        <input
          type="text"
          value={form.name}
          onChange={(e) => set("name")(e.target.value)}
          className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 font-semibold text-gray-900 outline-none focus:border-brand-500"
        />
      </label>

      <NumberField label="Calories" unit="cal" value={form.calories} onChange={set("calories")} accent="text-gray-900" />

      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Protein" unit="g" value={form.protein} onChange={set("protein")} accent="text-protein" compact />
        <NumberField label="Carbs" unit="g" value={form.carbs} onChange={set("carbs")} accent="text-carbs" compact />
        <NumberField label="Fat" unit="g" value={form.fat} onChange={set("fat")} accent="text-fat" compact />
      </div>
    </div>
  );
}

function NumberField({ label, unit, value, onChange, accent, compact }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-600">{label}</span>
      <div className={`flex items-center rounded-2xl border-2 border-gray-100 px-4 ${compact ? "py-2" : "py-3"}`}>
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full bg-transparent font-semibold outline-none ${accent} ${compact ? "text-base" : "text-lg"}`}
        />
        <span className="text-xs text-gray-400">{unit}</span>
      </div>
    </label>
  );
}
