import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { DEFAULT_RECIPES } from '../data/recipes';
import { clampServings } from '../utils/recipeScaling';
import {
  selectPantryItems,
  addPantryItem as addPantryAction,
  updatePantryItem as updatePantryAction,
  deletePantryItem as deletePantryAction,
  resetPantryToStaples as resetPantryAction
} from '../store/pantrySlice';

const KitchenContext = createContext();

export const KitchenProvider = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const recipes = DEFAULT_RECIPES;
  const pantry = useSelector(selectPantryItems);

  const [timers, setTimers] = useState([]);
  const [isTimerDrawerOpen, setIsTimerDrawerOpen] = useState(false);
  const [servingsByRecipe, setServingsByRecipe] = useState({});
  const [onlineRecipes, setOnlineRecipes] = useState([]);
  const [activeRecipeId, setActiveRecipeId] = useState(DEFAULT_RECIPES[0].id);
  const [toasts, setToasts] = useState([]);

  const currentPage = useMemo(() => {
    if (location.pathname.startsWith('/pantry')) return 'pantry';
    if (location.pathname.startsWith('/cooking')) return 'cooking';
    if (location.pathname.startsWith('/recipes')) return 'recipes';
    return 'home';
  }, [location.pathname]);

  const setCurrentPage = useCallback((page) => {
    const target = page === 'home' ? '/' : `/${page}`;
    navigate(target);
  }, [navigate]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const playTimerBell = useCallback(() => {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(() => {});
    } catch {
      // Ignore audio autoplay errors in restricted environments
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers((prevTimers) =>
        prevTimers.map((timer) => {
          if (timer.status === 'running') {
            const nextRemaining = timer.remainingSeconds - 1;
            if (nextRemaining <= 0) {
              playTimerBell();
              addToast(`⏰ Timer Alert! "${timer.name}" completed!`, 'warning');
              return { ...timer, remainingSeconds: 0, status: 'finished' };
            }
            return { ...timer, remainingSeconds: nextRemaining };
          }
          return timer;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [addToast, playTimerBell]);

  const createTimer = useCallback((name, durationSeconds) => {
    const newTimer = {
      id: `timer_${Date.now()}`,
      name: name || 'Kitchen Timer',
      totalSeconds: durationSeconds,
      remainingSeconds: durationSeconds,
      status: 'running'
    };
    setTimers((prev) => [...prev, newTimer]);
    addToast(`Timer "${newTimer.name}" started!`, 'success');
  }, [addToast]);

  const toggleTimerPause = useCallback((id) => {
    setTimers((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextStatus = t.status === 'running' ? 'paused' : (t.remainingSeconds > 0 ? 'running' : 'finished');
          return { ...t, status: nextStatus };
        }
        return t;
      })
    );
  }, []);

  const resetTimer = useCallback((id) => {
    setTimers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, remainingSeconds: t.totalSeconds, status: 'paused' } : t))
    );
  }, []);

  const deleteTimer = useCallback((id) => {
    setTimers((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addPantryItem = useCallback((item) => {
    dispatch(addPantryAction(item));
    addToast(`Added "${item.name}" to pantry`, 'success');
  }, [dispatch, addToast]);

  const updatePantryItem = useCallback((id, updatedFields) => {
    dispatch(updatePantryAction({ id, updatedFields }));
    addToast('Updated pantry item', 'info');
  }, [dispatch, addToast]);

  const deletePantryItem = useCallback((id) => {
    const item = pantry.find((i) => i.id === id);
    dispatch(deletePantryAction(id));
    if (item) addToast(`Removed "${item.name}" from pantry`, 'info');
  }, [dispatch, pantry, addToast]);

  const resetPantryToStaples = useCallback(() => {
    dispatch(resetPantryAction());
    addToast('Restored common kitchen staples to pantry', 'success');
  }, [dispatch, addToast]);

  const inStockNames = useMemo(
    () => pantry.filter((i) => i.status !== 'Out of Stock').map((i) => i.name.toLowerCase()),
    [pantry]
  );

  const computeRecipeMatch = useCallback((recipe) => {
    if (!recipe?.ingredients?.length) {
      return { matched: 0, total: 0, percent: 0, missing: [] };
    }

    let matched = 0;
    const missing = [];

    recipe.ingredients.forEach((ing) => {
      const ingLower = ing.name.toLowerCase();
      const isAvailable = inStockNames.some((p) => p.includes(ingLower) || ingLower.includes(p));
      if (isAvailable) {
        matched += 1;
      } else {
        missing.push(ing.name);
      }
    });

    const percent = Math.round((matched / recipe.ingredients.length) * 100);
    return { matched, total: recipe.ingredients.length, percent, missing };
  }, [inStockNames]);

  const registerOnlineRecipes = useCallback((fetchedList) => {
    if (!Array.isArray(fetchedList) || fetchedList.length === 0) return;
    setOnlineRecipes((prev) => {
      const byId = new Map(prev.map((item) => [item.id, item]));
      fetchedList.forEach((item) => {
        if (item?.id) byId.set(item.id, item);
      });
      return Array.from(byId.values());
    });
  }, []);

  const allRecipes = useMemo(() => {
    const byId = new Map(recipes.map((r) => [r.id, r]));
    onlineRecipes.forEach((r) => {
      if (!byId.has(r.id)) byId.set(r.id, r);
    });
    return Array.from(byId.values());
  }, [recipes, onlineRecipes]);

  const getRecipeServings = useCallback((recipe) => {
    if (!recipe) return 1;
    return servingsByRecipe[recipe.id] ?? recipe.servings;
  }, [servingsByRecipe]);

  const setRecipeServings = useCallback((recipeId, servings) => {
    const recipe = allRecipes.find((r) => r.id === recipeId);
    const fallback = recipe ? recipe.servings : 1;
    const clamped = clampServings(servings, fallback);
    setServingsByRecipe((prev) => ({
      ...prev,
      [recipeId]: clamped
    }));
  }, [allRecipes]);

  const resetRecipeServings = useCallback((recipeId) => {
    setServingsByRecipe((prev) => {
      const next = { ...prev };
      delete next[recipeId];
      return next;
    });
  }, []);

  const navigateToCooking = useCallback((recipeId) => {
    if (recipeId) {
      setActiveRecipeId(recipeId);
      navigate(`/cooking/${recipeId}`);
    } else {
      navigate('/cooking');
    }
  }, [navigate]);

  const contextValue = useMemo(() => ({
    recipes,
    onlineRecipes,
    allRecipes,
    registerOnlineRecipes,
    pantry,
    timers,
    isTimerDrawerOpen,
    setIsTimerDrawerOpen,
    currentPage,
    setCurrentPage,
    activeRecipeId,
    toasts,
    addToast,
    createTimer,
    toggleTimerPause,
    resetTimer,
    deleteTimer,
    addPantryItem,
    updatePantryItem,
    deletePantryItem,
    resetPantryToStaples,
    computeRecipeMatch,
    getRecipeServings,
    setRecipeServings,
    resetRecipeServings,
    navigateToCooking
  }), [
    recipes,
    onlineRecipes,
    allRecipes,
    registerOnlineRecipes,
    pantry,
    timers,
    isTimerDrawerOpen,
    currentPage,
    setCurrentPage,
    activeRecipeId,
    toasts,
    addToast,
    createTimer,
    toggleTimerPause,
    resetTimer,
    deleteTimer,
    addPantryItem,
    updatePantryItem,
    deletePantryItem,
    resetPantryToStaples,
    computeRecipeMatch,
    getRecipeServings,
    setRecipeServings,
    resetRecipeServings,
    navigateToCooking
  ]);

  return (
    <KitchenContext.Provider value={contextValue}>
      {children}
    </KitchenContext.Provider>
  );
};

export const useKitchen = () => useContext(KitchenContext);
