// Pet tools for QubitTools: pet age in human years and a daily feeding guide. Guides only, not vet advice.

export const DOG_SIZES = [
  { id: "small", label: "Small (under 9 kg / 20 lb)", perYear: 4 },
  { id: "medium", label: "Medium (9 to 22 kg / 20 to 50 lb)", perYear: 5 },
  { id: "large", label: "Large (over 22 kg / 50 lb)", perYear: 6 },
];

// The widely used rule: the first year is about 15 human years, the second adds 9, and every year after adds 4 to 6.
export function humanAge(type, ageYears, size = "medium") {
  if (!(ageYears > 0)) return null;
  const per = type === "cat" ? 4 : (DOG_SIZES.find((s) => s.id === size) || DOG_SIZES[1]).perYear;
  if (ageYears <= 1) return 15 * ageYears;
  if (ageYears <= 2) return 15 + 9 * (ageYears - 1);
  return 24 + per * (ageYears - 2);
}

// A newer dog-only estimate from a 2019 study of DNA methylation: 16 ln(age) + 31. It only suits dogs from about 6 months.
export const dogClockAge = (ageYears) => (ageYears >= 0.5 ? 16 * Math.log(ageYears) + 31 : null);

export function lifeStage(type, ageYears, size = "medium") {
  if (type === "cat") return ageYears < 1 ? "Kitten" : ageYears < 7 ? "Adult" : ageYears < 11 ? "Mature" : ageYears < 15 ? "Senior" : "Super senior";
  const senior = size === "large" ? 6 : size === "small" ? 9 : 7;
  return ageYears < 1 ? "Puppy" : ageYears < 2 ? "Young adult" : ageYears < senior ? "Adult" : ageYears < senior + 3 ? "Senior" : "Super senior";
}

export const LB_PER_KG = 2.20462;

// Resting energy: 70 x kg^0.75. The daily need is that times a factor for the pet's life stage.
export const FEED_STAGES = {
  dog: [
    { id: "neutered", label: "Adult, neutered or spayed", factor: 1.6 },
    { id: "intact", label: "Adult, not neutered", factor: 1.8 },
    { id: "active", label: "Adult, very active", factor: 2.5 },
    { id: "lose", label: "Needs to lose weight", factor: 1.0 },
    { id: "puppy", label: "Puppy (4 months to 1 year)", factor: 2.0 },
    { id: "puppy-young", label: "Young puppy (under 4 months)", factor: 3.0 },
    { id: "senior", label: "Senior, less active", factor: 1.4 },
  ],
  cat: [
    { id: "neutered", label: "Adult, neutered or spayed", factor: 1.2 },
    { id: "intact", label: "Adult, not neutered", factor: 1.4 },
    { id: "active", label: "Adult, very active", factor: 1.6 },
    { id: "lose", label: "Needs to lose weight", factor: 0.8 },
    { id: "kitten", label: "Kitten (under 1 year)", factor: 2.5 },
    { id: "senior", label: "Senior, less active", factor: 1.1 },
  ],
};

export function feeding({ type, weightKg, stage, kcalPer100g, meals = 2 }) {
  const list = FEED_STAGES[type];
  const s = list && list.find((x) => x.id === stage);
  if (!s || !(weightKg >= 0.2 && weightKg <= 120)) return null;
  const rer = 70 * weightKg ** 0.75;
  const kcal = rer * s.factor;
  const out = { rer, kcal, factor: s.factor, treatKcal: kcal * 0.1 };
  if (kcalPer100g > 0) {
    out.gramsPerDay = (kcal / kcalPer100g) * 100;
    out.gramsPerMeal = out.gramsPerDay / Math.max(1, meals);
  }
  return out;
}
