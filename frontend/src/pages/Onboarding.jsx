import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "../context/ProfileContext";
import { ACTIVITY_LEVELS, GOALS, calculateGoals } from "../lib/nutrition";

const STEPS = ["goal", "sex", "details", "activity", "summary"];

export default function Onboarding() {
  const { completeOnboarding } = useProfile();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    goal: "maintain",
    sex: "female",
    age: "",
    heightCm: "",
    weightKg: "",
    activityLevel: "moderate",
  });

  const stepId = STEPS[step];
  const canGoNext = validateStep(stepId, form);

  function next() {
    if (step < STEPS.length - 1) setStep(step + 1);
  }
  function back() {
    if (step > 0) setStep(step - 1);
    else navigate(-1);
  }

  function finish() {
    const goals = calculateGoals({
      sex: form.sex,
      weightKg: Number(form.weightKg),
      heightCm: Number(form.heightCm),
      age: Number(form.age),
      activityLevel: form.activityLevel,
      goal: form.goal,
    });
    completeOnboarding({
      ...form,
      age: Number(form.age),
      heightCm: Number(form.heightCm),
      weightKg: Number(form.weightKg),
      ...goals,
    });
    navigate("/", { replace: true });
  }

  return (
    <div className="app-shell flex flex-col bg-white">
      <header className="flex items-center gap-3 px-5 pt-6">
        <button
          onClick={back}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-600"
          aria-label="Back"
        >
          ←
        </button>
        <div className="h-1.5 flex-1 rounded-full bg-gray-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        {stepId === "goal" && (
          <StepGoal value={form.goal} onChange={(goal) => setForm({ ...form, goal })} />
        )}
        {stepId === "sex" && (
          <StepSex value={form.sex} onChange={(sex) => setForm({ ...form, sex })} />
        )}
        {stepId === "details" && <StepDetails form={form} setForm={setForm} />}
        {stepId === "activity" && (
          <StepActivity
            value={form.activityLevel}
            onChange={(activityLevel) => setForm({ ...form, activityLevel })}
          />
        )}
        {stepId === "summary" && <StepSummary form={form} />}
      </main>

      <footer className="px-6 pb-8">
        <button
          disabled={!canGoNext}
          onClick={stepId === "summary" ? finish : next}
          className="w-full rounded-2xl bg-gray-900 py-4 font-semibold text-white disabled:opacity-30 active:scale-[0.99] transition-transform"
        >
          {stepId === "summary" ? "Start tracking" : "Continue"}
        </button>
      </footer>
    </div>
  );
}

function validateStep(stepId, form) {
  if (stepId === "goal") return Boolean(form.goal);
  if (stepId === "sex") return Boolean(form.sex);
  if (stepId === "details")
    return Number(form.age) > 0 && Number(form.heightCm) > 0 && Number(form.weightKg) > 0;
  if (stepId === "activity") return Boolean(form.activityLevel);
  return true;
}

function StepGoal({ value, onChange }) {
  return (
    <StepShell title="What's your goal?" subtitle="This shapes your daily calorie and macro targets.">
      <div className="flex flex-col gap-3">
        {GOALS.map((g) => (
          <OptionCard key={g.id} selected={value === g.id} onClick={() => onChange(g.id)}>
            {g.label}
          </OptionCard>
        ))}
      </div>
    </StepShell>
  );
}

function StepSex({ value, onChange }) {
  return (
    <StepShell title="Biological sex" subtitle="Used to estimate your basal metabolic rate.">
      <div className="flex gap-3">
        {["female", "male"].map((s) => (
          <OptionCard key={s} selected={value === s} onClick={() => onChange(s)} className="flex-1 text-center capitalize">
            {s}
          </OptionCard>
        ))}
      </div>
    </StepShell>
  );
}

function StepDetails({ form, setForm }) {
  return (
    <StepShell title="A few details" subtitle="We use these to calculate your energy needs.">
      <div className="flex flex-col gap-4">
        <Field label="Age" suffix="years" value={form.age} onChange={(age) => setForm({ ...form, age })} />
        <Field
          label="Height"
          suffix="cm"
          value={form.heightCm}
          onChange={(heightCm) => setForm({ ...form, heightCm })}
        />
        <Field
          label="Weight"
          suffix="kg"
          value={form.weightKg}
          onChange={(weightKg) => setForm({ ...form, weightKg })}
        />
      </div>
    </StepShell>
  );
}

function StepActivity({ value, onChange }) {
  return (
    <StepShell title="Activity level" subtitle="How active are you in a typical week?">
      <div className="flex flex-col gap-3">
        {ACTIVITY_LEVELS.map((a) => (
          <OptionCard key={a.id} selected={value === a.id} onClick={() => onChange(a.id)}>
            <p className="font-semibold">{a.label}</p>
            <p className="text-xs text-gray-400">{a.sublabel}</p>
          </OptionCard>
        ))}
      </div>
    </StepShell>
  );
}

function StepSummary({ form }) {
  const goals = calculateGoals({
    sex: form.sex,
    weightKg: Number(form.weightKg),
    heightCm: Number(form.heightCm),
    age: Number(form.age),
    activityLevel: form.activityLevel,
    goal: form.goal,
  });

  return (
    <StepShell title="Your daily targets" subtitle="You can fine-tune these anytime in Settings.">
      <div className="rounded-2xl bg-brand-50 p-6 text-center">
        <p className="text-4xl font-bold text-brand-700">{goals.dailyCalories}</p>
        <p className="text-sm text-brand-600">calories / day</p>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        <MacroPill label="Protein" value={goals.dailyProtein} color="text-protein" />
        <MacroPill label="Carbs" value={goals.dailyCarbs} color="text-carbs" />
        <MacroPill label="Fat" value={goals.dailyFat} color="text-fat" />
      </div>
    </StepShell>
  );
}

function StepShell({ title, subtitle, children }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
      <p className="mt-1 text-sm text-gray-400">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function OptionCard({ selected, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-2xl border-2 px-5 py-4 text-left font-medium transition-colors ${
        selected ? "border-brand-500 bg-brand-50 text-brand-700" : "border-gray-100 bg-white text-gray-700"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Field({ label, suffix, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-600">{label}</span>
      <div className="flex items-center rounded-2xl border-2 border-gray-100 px-4 py-3">
        <input
          type="number"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent text-lg font-semibold text-gray-900 outline-none"
          placeholder="0"
        />
        <span className="text-sm text-gray-400">{suffix}</span>
      </div>
    </label>
  );
}

function MacroPill({ label, value, color }) {
  return (
    <div className="rounded-xl bg-gray-50 py-3 text-center">
      <p className={`font-bold ${color}`}>{value}g</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}
