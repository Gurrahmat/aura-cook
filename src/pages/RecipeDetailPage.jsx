import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useKitchen } from '../context/KitchenContext';
import { selectPantryItems } from '../store/pantrySlice';
import { fetchOnlineRecipeById } from '../services/recipeApi';
import { ServingsSelector } from '../components/ServingsSelector';
import { scaleAmount, formatAmount, scaleInstructionText } from '../utils/recipeScaling';
import { ArrowLeft, ShoppingBag, Check, X, Flame, Clock, RotateCcw } from '../components/Icons';

export const RecipeDetailPage = () => {
  const { recipeId } = useParams();
  const navigate = useNavigate();
  const {
    allRecipes,
    registerOnlineRecipes,
    navigateToCooking,
    getRecipeServings,
    setRecipeServings,
    resetRecipeServings
  } = useKitchen();
  const pantry = useSelector(selectPantryItems);

  const cachedRecipe = allRecipes.find((r) => r.id === recipeId) || null;
  const [fetchedRecipe, setFetchedRecipe] = useState(null);
  const [loading, setLoading] = useState(!cachedRecipe && String(recipeId).startsWith('mealdb-'));
  const [error, setError] = useState('');

  const loadOnlineRecipe = useCallback(async (signal) => {
    if (!String(recipeId).startsWith('mealdb-')) return;
    setLoading(true);
    setError('');
    try {
      const meal = await fetchOnlineRecipeById(recipeId, signal);
      if (meal) {
        setFetchedRecipe(meal);
        registerOnlineRecipes([meal]);
      } else {
        setError('Recipe was not found in TheMealDB.');
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to load recipe details.');
      }
    } finally {
      setLoading(false);
    }
  }, [recipeId, registerOnlineRecipes]);

  useEffect(() => {
    if (cachedRecipe || !String(recipeId).startsWith('mealdb-')) return undefined;
    const controller = new AbortController();
    loadOnlineRecipe(controller.signal);
    return () => controller.abort();
  }, [cachedRecipe, recipeId, loadOnlineRecipe]);

  const recipe = cachedRecipe || fetchedRecipe;
  const pantryNames = pantry.filter((i) => i.status !== 'Out of Stock').map((i) => i.name.toLowerCase());

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-terracotta mb-3" role="status">
          <span className="visually-hidden">Loading recipe...</span>
        </div>
        <p className="text-muted">Fetching recipe details...</p>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="container py-5">
        <div className="glass-panel p-4 text-center">
          <h2 className="font-serif mb-2">Recipe Not Available</h2>
          <p className="text-muted mb-3">{error || 'We could not find this recipe.'}</p>
          <div className="d-flex justify-content-center gap-2">
            <button type="button" className="btn btn-outline-secondary" onClick={() => navigate('/recipes')}>
              <ArrowLeft size={16} className="me-1" /> Back to Recipes
            </button>
            {String(recipeId).startsWith('mealdb-') && (
              <button type="button" className="btn btn-auracook-primary" onClick={() => loadOnlineRecipe()}>
                <RotateCcw size={16} className="me-1" /> Retry
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const activeServings = getRecipeServings(recipe);
  const isScaled = activeServings !== recipe.servings;

  return (
    <article className="container py-4">
      <div className="mb-3 d-flex align-items-center justify-content-between">
        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => navigate('/recipes')}>
          <ArrowLeft size={15} className="me-1" /> Back to Library
        </button>
        <button
          type="button"
          className="btn btn-auracook-primary"
          onClick={() => navigateToCooking(recipe.id)}
        >
          <Flame size={16} className="me-1" /> Start Cooking Mode
        </button>
      </div>

      <div className="glass-panel p-4">
        <div className="row g-4">
          <div className="col-md-5">
            <img
              src={recipe.image}
              alt={recipe.title}
              className="img-fluid rounded-4 shadow-sm mb-3 w-100"
              style={{ maxHeight: '320px', objectFit: 'cover' }}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80';
              }}
            />
            <div className="d-flex flex-wrap gap-2 mb-3">
              <span className="badge bg-sage">{recipe.category}</span>
              <span className="badge bg-terracotta">{recipe.difficulty}</span>
              <span className="badge bg-secondary">
                {activeServings} {activeServings === 1 ? 'Person' : 'Persons'}
              </span>
              <span className="badge bg-light text-dark border">
                <Clock size={12} className="me-1" /> {recipe.prepTime + recipe.cookTime} mins
              </span>
            </div>
            <p className="text-muted">{recipe.description}</p>
          </div>

          <div className="col-md-7">
            <h1 className="h2 font-serif mb-3">{recipe.title}</h1>

            <ServingsSelector
              servings={activeServings}
              baseServings={recipe.servings}
              onChange={(val) => setRecipeServings(recipe.id, val)}
              onReset={() => resetRecipeServings(recipe.id)}
            />

            <h2 className="h5 font-serif border-bottom pb-2 mb-3 d-flex align-items-center justify-content-between">
              <span className="d-flex align-items-center">
                <ShoppingBag size={18} className="me-2 text-terracotta" /> Required Ingredients
              </span>
              <small className="text-muted font-sans fw-normal">
                For {activeServings} {activeServings === 1 ? 'person' : 'persons'}
              </small>
            </h2>
            <ul className="list-group list-group-flush mb-4">
              {recipe.ingredients.map((ing, idx) => {
                const inPantry = pantryNames.some(
                  (p) => p.includes(ing.name.toLowerCase()) || ing.name.toLowerCase().includes(p)
                );
                const scaledQty = formatAmount(scaleAmount(ing.amount, recipe.servings, activeServings));
                return (
                  <li key={idx} className="list-group-item d-flex justify-content-between align-items-center bg-transparent px-0">
                    <span>
                      <span className={isScaled ? 'text-terracotta fw-bold' : ''}>
                        {scaledQty} {ing.unit}
                      </span>{' '}
                      <strong>{ing.name}</strong>
                      {isScaled && (
                        <span className="text-muted small ms-1">
                          (base: {ing.amount} {ing.unit})
                        </span>
                      )}
                    </span>
                    {inPantry ? (
                      <span className="badge bg-success-subtle text-success"><Check size={12} className="me-1" />In Stock</span>
                    ) : (
                      <span className="badge bg-danger-subtle text-danger"><X size={12} className="me-1" />Missing</span>
                    )}
                  </li>
                );
              })}
            </ul>

            <h2 className="h5 font-serif border-bottom pb-2 mb-3">Step-by-Step Overview</h2>
            <ol className="ps-3 text-muted">
              {recipe.instructions.map((inst, idx) => (
                <li key={idx} className="mb-2">
                  {scaleInstructionText(inst.text, recipe.servings, activeServings)}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </article>
  );
};
