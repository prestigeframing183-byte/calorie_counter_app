import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { ACTIVITY_LEVELS, GOALS, calculateGoals } from "../lib/nutrition";
import { clearAllEntries } from "../lib/db";
import NavBar from "../components/NavBar";

export default function Settings() {
  const { profile, updateProfile, resetProfile } = useProfile();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    age: profile.age,
    sex: profile.sex,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    activityLevel: profile.activityLevel,
    goal: profile.goal,
  });
  const [saved, setSaved] = useState(false);

  function set(key) {
    return (value) => {
      setForm({ ...form, [key]: value });
      setSaved(false);
    };
  }

  function recalculate() {
    const goals = calculateGoals({
      sex: form.sex,
      weightKg: Number(form.weightKg),
      heightCm: Number(form.heightCm),
      age: Number(form.age),
      activityLevel: form.activityLevel,
      goal: form.goal,
    });
    updateProfile({
      ...form,
      age: Number(form.age),
      heightCm: Number(form.heightCm),
      weightKg: Number(form.weightKg),
      ...goals,
    });
    setSaved(true);
  }

  async function resetAll() {
    if (!window.confirm("This clears your profile and every logged meal. Continue?")) return;
    await clearAllEntries();
    resetProfile();
    navigate("/onboarding", { replace: true });
  }

  return (
    <div className="app-shell flex flex-col bg-white pb-24">
      <header className="px-6 pt-6">
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </header>

      <main className="flex-1 px-6 py-4">
        <section className="rounded-2xl bg-brand-50 p-5">
          <p className="text-sm text-brand-600">Daily targets</p>
          <div className="mt-3 grid grid-cols-4 gap-2 text-center">
            <TargetPill label="Cal" value={profile.dailyCalories} />
            <TargetPill label="Protein" value={`${profile.dailyProtein}g`} />
            <TargetPill label="Carbs" value={`${profile.dailyCarbs}g`} />
            <TargetPill label="Fat" value={`${profile.dailyFat}g`} />
          </div>
        </section>

        <section className="mt-6">
          <h2 className="mb-3 text-sm font-semibold text-gray-500">Personal details</h2>
          <div className="flex flex-col gap-3">
            <Field label="Age" value={form.age} onChange={set("age")} />
            <Field label="Height (cm)" value={form.heightCm} onChange={set("heightCm")} />
            <Field label="Weight (kg)" value={form.weightKg} onChange={set("weightKg")} />

            <SelectField
              label="Sex"
              value={form.sex}
              onChange={set("sex")}
              options={[
                { id: "female", label: "Female" },
                { id: "male", label: "Male" },
              ]}
            />
            <SelectField
              label="Activity level"
              value={form.activityLevel}
              onChange={set("activityLevel")}
              options={ACTIVITY_LEVELS.map((a) => ({ id: a.id, label: a.label }))}
            />
            <SelectField
              label="Goal"
              value={form.goal}
              onChange={set("goal")}
              options={GOALS.map((g) => ({ id: g.id, label: g.label }))}
            />
          </div>

          <button
            onClick={recalculate}
            className="mt-4 w-full rounded-2xl bg-gray-900 py-3 font-semibold text-white active:scale-[0.99] transition-transform"
          >
            {saved ? "Targets updated ✓" : "Recalculate targets"}
          </button>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold text-gray-500">Danger zone</h2>
          <button
            onClick={resetAll}
            className="w-full rounded-2xl border-2 border-red-100 bg-red-50 py-3 font-semibold text-red-500"
          >
            Reset all data
          </button>
        </section>
      </main>

      <NavBar />
    </div>
  );
}

function TargetPill({ label, value }) {
  return (
    <div>
      <p className="font-bold text-brand-700">{value}</p>
      <p className="text-xs text-brand-500">{label}</p>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-600">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 font-semibold text-gray-900 outline-none focus:border-brand-500"
      />
    </label>
  );
}

function SelectField({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-600">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-gray-100 px-4 py-3 font-semibold text-gray-900 outline-none focus:border-brand-500"
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
