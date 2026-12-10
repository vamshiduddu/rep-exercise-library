export const mealSlots = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;
export const units = ['g', 'ml', 'serving'] as const;
export type MealSlot = (typeof mealSlots)[number];
export type Unit = (typeof units)[number];

export type Ingredient = { id: string; name: string; amount: number; unit: Unit; kcal?: number; protein?: number };
export type Meal = { id: string; day: string; slot: MealSlot; name: string; ingredients: Ingredient[] };
export type Template = { id: string; name: string; slot: MealSlot; ingredients: Ingredient[] };
export type Diary = { meals: Meal[]; templates: Template[] };
export const EMPTY_DIARY: Diary = { meals: [], templates: [] };
export const DIARY_KEY = 'repDiet.v1';

export const basis = (unit: Unit) => unit === 'serving' ? 'per serving' : 'per 100 ' + unit;
export const amountText = (amount: number, unit: Unit) =>
  amount + ' ' + (unit === 'serving' && amount !== 1 ? 'servings' : unit);
export const validDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T12:00:00');
  return !Number.isNaN(parsed.getTime()) && dayKey(parsed) === value;
};
export function dayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}
export function shiftDay(day: string, offset: number) {
  const date = new Date(day + 'T12:00:00');
  date.setDate(date.getDate() + offset);
  return dayKey(date);
}

export function nutrition(items: readonly Ingredient[]) {
  let kcal = 0, protein = 0, kcalCovered = 0, proteinCovered = 0;
  for (const item of items) {
    const multiplier = item.amount / (item.unit === 'serving' ? 1 : 100);
    if (item.kcal !== undefined) { kcal += item.kcal * multiplier; kcalCovered++; }
    if (item.protein !== undefined) { protein += item.protein * multiplier; proteinCovered++; }
  }
  return { kcal, protein, kcalCovered, proteinCovered, count: items.length };
}

const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object';
const positive = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;
const optional = (value: unknown) => value === undefined || (typeof value === 'number' && Number.isFinite(value) && value >= 0);
const nonempty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0;
function isIngredient(value: unknown): value is Ingredient {
  return isRecord(value) && nonempty(value.id) && nonempty(value.name) && positive(value.amount)
    && units.some(unit => unit === value.unit) && optional(value.kcal) && optional(value.protein);
}
function isTemplate(value: unknown): value is Template {
  return isRecord(value) && nonempty(value.id) && nonempty(value.name)
    && mealSlots.some(slot => slot === value.slot)
    && Array.isArray(value.ingredients) && value.ingredients.length > 0 && value.ingredients.every(isIngredient);
}
function isMeal(value: unknown): value is Meal {
  return isRecord(value) && nonempty(value.day) && validDate(value.day) && isTemplate(value);
}
export function parseDiary(raw: string | null): Diary {
  if (!raw) return EMPTY_DIARY;
  try {
    const value: unknown = JSON.parse(raw);
    if (isRecord(value)) {
      return {
        meals: Array.isArray(value.meals) ? value.meals.filter(isMeal) : [],
        templates: Array.isArray(value.templates) ? value.templates.filter(isTemplate) : [],
      };
    }
  } catch { /* Keep the diary usable when storage is malformed. */ }
  return EMPTY_DIARY;
}
