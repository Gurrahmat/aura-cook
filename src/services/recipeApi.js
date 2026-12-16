import { MEALDB_API_BASE } from '../config/apiConfig';

const CATEGORY_MAP = {
  Seafood: 'Seafood',
  Vegetarian: 'Vegetarian',
  Vegan: 'Vegetarian',
  Pasta: 'Quick & Easy',
  Starter: 'Quick & Easy',
  Breakfast: 'Quick & Easy',
  Side: 'Quick & Easy'
};

/**
 * Parse a fraction/numeric measure string (e.g., "1/2 cup", "250g", "2 tbsp") into amount + unit.
 */
const parseMeasure = (rawMeasure) => {
  const trimmed = (rawMeasure || '').trim();
  if (!trimmed) return { amount: 1, unit: 'portion' };

  const fractionMatch = trimmed.match(/^(\d+)\s+(\d+)\/(\d+)\s*(.*)$/);
  if (fractionMatch) {
    const whole = parseFloat(fractionMatch[1]);
    const num = parseFloat(fractionMatch[2]);
    const den = parseFloat(fractionMatch[3]) || 1;
    return {
      amount: Number((whole + num / den).toFixed(2)),
      unit: (fractionMatch[4] || 'unit').trim()
    };
  }

  const simpleFraction = trimmed.match(/^(\d+)\/(\d+)\s*(.*)$/);
  if (simpleFraction) {
    const num = parseFloat(simpleFraction[1]);
    const den = parseFloat(simpleFraction[2]) || 1;
    return {
      amount: Number((num / den).toFixed(2)),
      unit: (simpleFraction[3] || 'unit').trim()
    };
  }

  const numericMatch = trimmed.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (numericMatch) {
    return {
      amount: parseFloat(numericMatch[1]),
      unit: (numericMatch[2] || 'unit').trim()
    };
  }

  return { amount: 1, unit: trimmed };
};

/**
 * Normalize a TheMealDB meal object into AuraCook's recipe structure.
 */
export const normalizeMealDbRecipe = (meal) => {
  const ingredients = [];
  for (let i = 1; i <= 20; i += 1) {
    const name = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (name) {
      const { amount, unit } = parseMeasure(measure);
      ingredients.push({ name, amount, unit });
    }
  }

  const rawSteps = (meal.strInstructions || '')
    .split(/\r?\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 8);

  const instructions = (rawSteps.length > 0 ? rawSteps : ['Prepare and cook ingredients as described.']).map(
    (text, idx) => {
      const stepIngredients = ingredients
        .filter((ing) => text.toLowerCase().includes(ing.name.toLowerCase()))
        .map((ing) => ing.name);

      const minMatch = text.match(/(\d+)\s*(?:min|minute|minutes)\b/i);
      const timerMinutes = minMatch ? Math.min(90, parseInt(minMatch[1], 10)) : 0;

      return {
        step: idx + 1,
        text: text.replace(/^step\s*\d+[:.)-]?\s*/i, ''),
        tools: idx === 0 ? ['Prep Bowl', 'Knife'] : ['Skillet / Pot'],
        ingredients: stepIngredients,
        timerMinutes
      };
    }
  );

  const mappedCategory = CATEGORY_MAP[meal.strCategory] || 'Main Course';
  const tags = [meal.strArea, meal.strCategory]
    .concat(meal.strTags ? meal.strTags.split(',').map((t) => t.trim()) : [])
    .filter(Boolean)
    .slice(0, 4);

  return {
    id: `mealdb-${meal.idMeal}`,
    title: meal.strMeal,
    category: mappedCategory,
    difficulty: ingredients.length > 10 ? 'Hard' : ingredients.length > 6 ? 'Medium' : 'Easy',
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    image: meal.strMealThumb,
    tags,
    description: `${meal.strArea || 'Global'} ${meal.strCategory || 'dish'} fetched live from TheMealDB.`,
    ingredients,
    instructions,
    source: 'themealdb'
  };
};

/**
 * Search recipes from TheMealDB REST API using fetch + async/await.
 */
export const fetchOnlineRecipes = async (query = '', signal) => {
  const cleanQuery = query.trim();
  const url = `${MEALDB_API_BASE}/search.php?s=${encodeURIComponent(cleanQuery)}`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch recipes (HTTP ${response.status})`);
  }

  const data = await response.json();
  const meals = Array.isArray(data?.meals) ? data.meals : [];
  return meals.map(normalizeMealDbRecipe);
};

/**
 * Fetch a single recipe by its AuraCook mealdb-<id> or raw MealDB ID.
 */
export const fetchOnlineRecipeById = async (recipeId, signal) => {
  const rawId = String(recipeId).replace(/^mealdb-/, '');
  const url = `${MEALDB_API_BASE}/lookup.php?i=${encodeURIComponent(rawId)}`;
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch recipe details (HTTP ${response.status})`);
  }

  const data = await response.json();
  const meal = Array.isArray(data?.meals) && data.meals[0] ? data.meals[0] : null;
  return meal ? normalizeMealDbRecipe(meal) : null;
};
