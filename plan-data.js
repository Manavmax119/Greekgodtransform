// ============================================================
// PLAN DATA — Operation Greek God
// Edit this file to adjust the program; the app reads from here.
// ============================================================

const RACE_DATE = "2027-01-25"; // approx Hyrox India date — adjust when confirmed
const PROGRAM_START = "2026-08-17"; // Phase 1 start date — adjust to your actual start

const WEEKLY_PLAN = {
  Monday: {
    focus: "Lower Body — Squat Focus",
    duration: "70–80 min",
    coachNote: "Primary strength lift today. If you hit the top of every rep range on Back Squat two sessions running, add 2.5–5kg. Otherwise, match last session.",
    exercises: [
      { name: "Back Squat", target: "4 x 5", rest: "2–3 min" },
      { name: "Romanian Deadlift", target: "3 x 8–10", rest: "90 sec" },
      { name: "Walking Lunges (weighted)", target: "3 x 12/leg", rest: "60 sec" },
      { name: "Leg Press", target: "3 x 12–15", rest: "90 sec" },
      { name: "Standing Calf Raise", target: "4 x 12–15", rest: "45 sec" },
      { name: "Hanging Leg Raise", target: "3 x 12–15", rest: "45 sec" },
    ]
  },
  Tuesday: {
    focus: "Upper Body — Push/Pull Strength",
    duration: "70–80 min",
    coachNote: "Face pulls are non-negotiable — they're what keeps your shoulders healthy through months of pressing volume. Don't skip them when short on time.",
    exercises: [
      { name: "Barbell Bench Press", target: "4 x 5", rest: "2–3 min" },
      { name: "Weighted Pull-Ups / Lat Pulldown", target: "4 x 6–8", rest: "2 min" },
      { name: "Overhead Press", target: "3 x 6–8", rest: "90 sec" },
      { name: "Barbell Row", target: "3 x 8–10", rest: "90 sec" },
      { name: "Dips (weighted if possible)", target: "3 x 8–12", rest: "60 sec" },
      { name: "Face Pulls", target: "3 x 15", rest: "45 sec" },
    ]
  },
  Wednesday: {
    focus: "Engine Day — Zone 2 Run + Core",
    duration: "40–50 min",
    coachNote: "Conversational pace only — if you can't hold a sentence, slow down. This is building the aerobic engine that both your fat loss AND your Hyrox race depend on.",
    exercises: [
      { name: "Warm-up jog + mobility", target: "5 min", rest: "—" },
      { name: "Zone 2 Run (60–70% max HR)", target: "30–35 min", rest: "—" },
      { name: "Plank", target: "3 x 45s", rest: "30 sec" },
      { name: "Dead Bug", target: "3 x 12/side", rest: "30 sec" },
      { name: "Russian Twists", target: "3 x 20", rest: "30 sec" },
    ]
  },
  Thursday: {
    focus: "Lower Body — Hinge Focus",
    duration: "70–80 min",
    coachNote: "Heaviest lift of the week — you're fresh off Wednesday's easy day. Farmer's carries here transfer directly to Hyrox stations, go heavy.",
    exercises: [
      { name: "Conventional Deadlift", target: "4 x 4–6", rest: "3 min" },
      { name: "Front Squat / Goblet Squat", target: "3 x 8", rest: "90 sec" },
      { name: "Bulgarian Split Squat", target: "3 x 10/leg", rest: "60 sec" },
      { name: "Seated Leg Curl", target: "3 x 12", rest: "60 sec" },
      { name: "Farmer's Carry (heavy)", target: "3 x 40m", rest: "60 sec" },
    ]
  },
  Friday: {
    focus: "Upper Body Hypertrophy — Aesthetics",
    duration: "60–70 min",
    coachNote: "This is your V-taper day. Lateral raises and rear delt work are what make shoulders look three-dimensional — don't rush these for the sake of the compound lifts.",
    exercises: [
      { name: "Incline Dumbbell Press", target: "4 x 10", rest: "60 sec" },
      { name: "Lat Pulldown (wide grip)", target: "4 x 10–12", rest: "60 sec" },
      { name: "Seated DB Shoulder Press", target: "3 x 10", rest: "60 sec" },
      { name: "Lateral Raises", target: "4 x 15", rest: "30–45 sec" },
      { name: "Barbell Curl", target: "3 x 10–12", rest: "45 sec" },
      { name: "Rope Tricep Pushdown", target: "3 x 12–15", rest: "45 sec" },
      { name: "Face Pull / Rear Delt Fly", target: "3 x 15", rest: "45 sec" },
    ]
  },
  Saturday: {
    focus: "Hyrox-Style Metcon",
    duration: "60–75 min",
    coachNote: "Rotate formats weekly (A/B/C — see Log Book notes). Track your time and try to beat it every 3–4 weeks. This is strength, engine, and mental toughness converging.",
    exercises: [
      { name: "1km Run", target: "for time", rest: "—" },
      { name: "Wall Balls / Goblet Squat-Press", target: "50 reps", rest: "—" },
      { name: "1km Run", target: "for time", rest: "—" },
      { name: "Kettlebell Swings", target: "40 reps", rest: "—" },
      { name: "1km Run", target: "for time", rest: "—" },
      { name: "Burpee Broad Jumps", target: "30 reps", rest: "—" },
      { name: "1km Run", target: "for time", rest: "—" },
      { name: "Farmers Carry (heavy)", target: "200m", rest: "—" },
    ]
  },
  Sunday: {
    focus: "Active Recovery / Rest",
    duration: "30–40 min or off",
    coachNote: "Outdoor walk if AQI allows — Lodhi Garden or Deer Park. This is also your vitamin D and mental reset. Hips and ankles are your Hyrox limiters — give them the mobility work.",
    exercises: [
      { name: "Easy Walk", target: "30–40 min", rest: "—" },
      { name: "Mobility — hips, ankles, T-spine", target: "10–15 min", rest: "—" },
    ]
  }
};

const DELOAD_WEEK_INTERVAL = 6; // every 6th week is a deload

const MEALS = [
  {
    id: "breakfast",
    name: "Meal 1 — Breakfast",
    time: "~9:30–10 AM (post-workout)",
    items: [
      { name: "Rolled oats (dry)", qty: "60g", macro: "6P / 40C / 4F" },
      { name: "Whey protein", qty: "1 scoop (30g)", macro: "24P / 3C / 2F" },
      { name: "Toned milk", qty: "200ml", macro: "7P / 10C / 4F" },
      { name: "Almonds + walnuts", qty: "10g", macro: "2P / 2C / 5F" },
    ],
    totals: { p: 39, c: 55, f: 15, kcal: 500 }
  },
  {
    id: "lunch",
    name: "Meal 2 — Lunch",
    time: "~1:30–2 PM",
    items: [
      { name: "Rajma or chole (cooked)", qty: "1.5 cups", macro: "18P / 45C / 6F" },
      { name: "Dal (cooked)", qty: "0.5 cup", macro: "7P / 15C / 2F" },
      { name: "Rice (cooked)", qty: "3/4 cup", macro: "4P / 45C / 0.5F" },
      { name: "Salad + lemon", qty: "1 bowl", macro: "1P / 8C / 0F" },
    ],
    totals: { p: 30, c: 113, f: 8.5, kcal: 630 }
  },
  {
    id: "dinner",
    name: "Meal 3 — Dinner",
    time: "~7:30–8:30 PM",
    items: [
      { name: "Paneer (grilled/bhurji, minimal oil)", qty: "150g", macro: "27P / 6C / 20F" },
      { name: "Sauteed vegetables", qty: "1.5 cups", macro: "4P / 15C / 3F" },
      { name: "Curd (plain, low-fat)", qty: "100g", macro: "4P / 5C / 1.5F" },
    ],
    totals: { p: 35, c: 26, f: 24.5, kcal: 435 }
  },
  {
    id: "snack",
    name: "Snack (pick 1–2/day to close gap)",
    time: "Flexible",
    items: [
      { name: "Greek yogurt + peanut butter", qty: "200g + 1tbsp", macro: "22P / — / —" },
      { name: "Second whey shake", qty: "1 scoop", macro: "24P / 3C / 2F" },
      { name: "Roasted chana + sprouts", qty: "50g", macro: "13P / — / —" },
    ],
    totals: { p: 30, c: 20, f: 5, kcal: 350 }
  }
];

const DAILY_TARGETS = { kcal: 2150, protein: 175, carbs: 230, fat: 60 };

const COMMON_LIFTS = ["Back Squat", "Barbell Bench Press", "Conventional Deadlift", "Overhead Press", "Barbell Row"];
