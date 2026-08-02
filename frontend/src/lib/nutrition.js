// Mifflin-St Jeor BMR + activity multiplier, the same approach Cal AI / most
// calorie apps use during onboarding to set a starting daily calorie target.

export const ACTIVITY_LEVELS = [
  { id: "sedentary", label: "Sedentary", sublabel: "Little or no exercise", multiplier: 1.2 },
  { id: "light", label: "Lightly active", sublabel: "Exercise 1-3 days/week", multiplier: 1.375 },
  { id: "moderate", label: "Moderately active", sublabel: "Exercise 3-5 days/week", multiplier: 1.55 },
  { id: "active", label: "Very active", sublabel: "Exercise 6-7 days/week", multiplier: 1.725 },
  { id: "athlete", label: "Athlete", sublabel: "Intense daily training", multiplier: 1.9 },
];

export const GOALS = [
  { id: "lose", label: "Lose weight", calorieAdjustment: -500 },
  { id: "maintain", label: "Maintain weight", calorieAdjustment: 0 },
  { id: "gain", label: "Gain weight", calorieAdjustment: 350 },
];

// grams of protein/carbs/fat as a share of total calories, tuned per goal.
const MACRO_SPLITS = {
  lose: { protein: 0.35, carbs: 0.35, fat: 0.3 },
  maintain: { protein: 0.3, carbs: 0.4, fat: 0.3 },
  gain: { protein: 0.3, carbs: 0.45, fat: 0.25 },
};

const CALORIES_PER_GRAM = { protein: 4, carbs: 4, fat: 9 };

export function calculateBMR({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "male" ? base + 5 : base - 161;
}

export function calculateGoals({ sex, weightKg, heightCm, age, activityLevel, goal }) {
  const bmr = calculateBMR({ sex, weightKg, heightCm, age });
  const activity = ACTIVITY_LEVELS.find((a) => a.id === activityLevel) ?? ACTIVITY_LEVELS[1];
  const goalConfig = GOALS.find((g) => g.id === goal) ?? GOALS[1];

  const maintenanceCalories = bmr * activity.multiplier;
  const dailyCalories = Math.max(1200, Math.round(maintenanceCalories + goalConfig.calorieAdjustment));

  const split = MACRO_SPLITS[goal] ?? MACRO_SPLITS.maintain;
  const dailyProtein = Math.round((dailyCalories * split.protein) / CALORIES_PER_GRAM.protein);
  const dailyCarbs = Math.round((dailyCalories * split.carbs) / CALORIES_PER_GRAM.carbs);
  const dailyFat = Math.round((dailyCalories * split.fat) / CALORIES_PER_GRAM.fat);

  return { dailyCalories, dailyProtein, dailyCarbs, dailyFat };
}
