import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAllEntries, updateEntry, deleteEntry } from "../lib/db";
import NutritionForm from "../components/NutritionForm";

export default function MealDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [entry, setEntry] = useState(undefined); // undefined = loading, null = not found
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAllEntries().then((entries) => {
      const found = entries.find((e) => e.id === id) ?? null;
      setEntry(found);
      if (found) {
        setForm({
          name: found.name,
          calories: found.calories,
          protein: found.protein,
          carbs: found.carbs,
          fat: found.fat,
        });
      }
    });
  }, [id]);

  async function save() {
    setSaving(true);
    try {
      await updateEntry(id, {
        name: form.name,
        calories: Number(form.calories) || 0,
        protein: Number(form.protein) || 0,
        carbs: Number(form.carbs) || 0,
        fat: Number(form.fat) || 0,
      });
      navigate("/", { replace: true });
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    await deleteEntry(id);
    navigate("/", { replace: true });
  }

  if (entry === undefined) {
    return (
      <div className="app-shell flex items-center justify-center bg-white">
        <p className="text-gray-400">Loading…</p>
      </div>
    );
  }

  if (entry === null) {
    return (
      <div className="app-shell flex flex-col items-center justify-center gap-3 bg-white px-6 text-center">
        <p className="font-medium text-gray-600">Meal not found</p>
        <button onClick={() => navigate("/")} className="text-brand-600 font-medium">
          Back to today
        </button>
      </div>
    );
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
        <h1 className="font-semibold text-gray-900">Edit meal</h1>
      </header>

      <img src={entry.image} alt={entry.name} className="mt-4 h-56 w-full object-cover" />

      <main className="flex-1 px-5 py-5">
        <NutritionForm form={form} setForm={setForm} />

        {entry.items?.length > 0 && (
          <div className="mt-6">
            <h2 className="mb-2 text-sm font-semibold text-gray-500">Detected items</h2>
            <div className="flex flex-col gap-2">
              {entry.items.map((item, i) => (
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

      <footer className="flex gap-3 px-5">
        <button
          onClick={remove}
          className="rounded-2xl bg-red-50 px-6 py-4 font-semibold text-red-500"
        >
          Delete
        </button>
        <button
          onClick={save}
          disabled={saving}
          className="flex-1 rounded-2xl bg-brand-500 py-4 font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </footer>
    </div>
  );
}
