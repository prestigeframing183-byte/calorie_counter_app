import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { addEntry } from "../lib/db";
import NutritionForm from "../components/NutritionForm";

export default function ConfirmFood() {
  const location = useLocation();
  const navigate = useNavigate();
  const { image, analysis } = location.state || {};
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: analysis?.meal_name || "Meal",
    calories: analysis?.total_calories ?? 0,
    protein: analysis?.total_protein_g ?? 0,
    carbs: analysis?.total_carbs_g ?? 0,
    fat: analysis?.total_fat_g ?? 0,
  });

  if (!image || !analysis) {
    navigate("/capture", { replace: true });
    return null;
  }

  async function save() {
    setSaving(true);
    try {
      await addEntry({
        name: form.name,
        image,
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        carbs: Number(form.carbs) || 0,
        fat: Number(form.fat) || 0,
        items: analysis.items || [],
        confidence: analysis.confidence,
        notes: analysis.notes,
      });
      navigate("/", { replace: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-shell flex flex-col bg-white pb-8">
      <header className="flex items-center gap-3 px-5 pt-6">
        <button
          onClick={() => navigate(-1)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600"
          aria-label="Back"
        >
          ←
        </button>
        <h1 className="font-semibold text-gray-900">Confirm meal</h1>
      </header>

      <img src={image} alt={form.name} className="mt-4 h-56 w-full object-cover" />

      <main className="flex-1 px-5 py-5">
        {analysis.confidence === "low" && (
          <div className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
            Low confidence estimate — double-check the numbers below.
          </div>
        )}
        {analysis.notes && (
          <p className="mb-4 text-sm text-gray-400 italic">{analysis.notes}</p>
        )}

        <NutritionForm form={form} setForm={setForm} />

        {analysis.items?.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2 text-sm font-semibold text-gray-500">Detected items</h2>
            <div className="flex flex-col gap-2">
              {analysis.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl bg-gray-50 px-4 py-2 text-sm">
                  <div>
                    <p className="font-medium text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-400">{item.estimated_quantity}</p>
                  </div>
                  <p className="font-semibold text-gray-700">{Math.round(item.calories)} cal</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="px-5">
        <button
          onClick={save}
          disabled={saving}
          className="w-full rounded-2xl bg-brand-500 py-4 font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Add to log"}
        </button>
      </footer>
    </div>
  );
}
