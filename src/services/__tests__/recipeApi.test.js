import { normalizeMealDbRecipe, fetchOnlineRecipes } from '../recipeApi';

describe('recipeApi service', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('normalizeMealDbRecipe transforms TheMealDB payload into AuraCook format', () => {
    const normalized = normalizeMealDbRecipe({
      idMeal: '52772',
      strMeal: 'Teriyaki Chicken',
      strCategory: 'Chicken',
      strArea: 'Japanese',
      strMealThumb: 'https://example.com/meal.jpg',
      strTags: 'Meat,Asian',
      strInstructions: 'Mix soy sauce and honey.\nSimmer chicken for 10 minutes.',
      strIngredient1: 'Chicken Breast',
      strMeasure1: '2 pieces',
      strIngredient2: 'Soy Sauce',
      strMeasure2: '1/2 cup'
    });

    expect(normalized.id).toBe('mealdb-52772');
    expect(normalized.source).toBe('themealdb');
    expect(normalized.ingredients).toEqual([
      { name: 'Chicken Breast', amount: 2, unit: 'pieces' },
      { name: 'Soy Sauce', amount: 0.5, unit: 'cup' }
    ]);
    expect(normalized.instructions).toHaveLength(2);
    expect(normalized.instructions[1].timerMinutes).toBe(10);
  });

  test('fetchOnlineRecipes throws when response is not ok', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchOnlineRecipes('pasta')).rejects.toThrow('HTTP 503');
  });
});
