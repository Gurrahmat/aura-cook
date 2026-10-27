import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { DEFAULT_RECIPES } from '../data/recipes';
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

  const currentPage = location.pathname === '/pantry'
    ? 'pantry'
    : location.pathname.startsWith('/cooking')
      ? 'cooking'
      : location.pathname === '/recipes'
        ? 'recipes'
        : 'home';

  const [activeRecipeId, setActiveRecipeId] = useState(DEFAULT_RECIPES[0].id);

  const setCurrentPage = (page) => {
    const target = page === 'home' ? '/' : `/${page}`;
    navigate(target);
  };

  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const playTimerBell = () => {
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.play().catch(() => {});
    } catch (e) {}
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setTimers(prevTimers => {
        return prevTimers.map(timer => {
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
        });
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const createTimer = (name, durationSeconds) => {
    const newTimer = {
      id: 'timer_' + Date.now(),
      name: name || 'Kitchen Timer',
      totalSeconds: durationSeconds,
      remainingSeconds: durationSeconds,
      status: 'running'
    };
    setTimers(prev => [...prev, newTimer]);
    addToast(`Timer "${newTimer.name}" started!`, 'success');
  };

  const toggleTimerPause = (id) => {
    setTimers(prev => prev.map(t => {
      if (t.id === id) {
        const nextStatus = t.status === 'running' ? 'paused' : (t.remainingSeconds > 0 ? 'running' : 'finished');
        return { ...t, status: nextStatus };
      }
      return t;
    }));
  };

  const resetTimer = (id) => {
    setTimers(prev => prev.map(t => {
      if (t.id === id) {
        return { ...t, remainingSeconds: t.totalSeconds, status: 'paused' };
      }
      return t;
    }));
  };

  const deleteTimer = (id) => {
    setTimers(prev => prev.filter(t => t.id !== id));
  };

  const addPantryItem = (item) => {
    dispatch(addPantryAction(item));
    addToast(`Added "${item.name}" to pantry`, 'success');
  };

  const updatePantryItem = (id, updatedFields) => {
    dispatch(updatePantryAction({ id, updatedFields }));
    addToast(`Updated pantry item`, 'info');
  };

  const deletePantryItem = (id) => {
    const item = pantry.find(i => i.id === id);
    dispatch(deletePantryAction(id));
    if (item) addToast(`Removed "${item.name}" from pantry`, 'info');
  };

  const resetPantryToStaples = () => {
    dispatch(resetPantryAction());
    addToast(`Restored common kitchen staples to pantry`, 'success');
  };

  const computeRecipeMatch = (recipe) => {
    const inStockNames = pantry
      .filter(i => i.status !== 'Out of Stock')
      .map(i => i.name.toLowerCase());

    let matched = 0;
    const missing = [];

    recipe.ingredients.forEach(ing => {
      const isAvailable = inStockNames.some(p => p.includes(ing.name.toLowerCase()) || ing.name.toLowerCase().includes(p));
      if (isAvailable) {
        matched++;
      } else {
        missing.push(ing.name);
      }
    });

    const percent = Math.round((matched / recipe.ingredients.length) * 100);
    return { matched, total: recipe.ingredients.length, percent, missing };
  };

  const navigateToCooking = (recipeId) => {
    if (recipeId) {
      setActiveRecipeId(recipeId);
      navigate(`/cooking/${recipeId}`);
    } else {
      navigate('/cooking');
    }
  };

  return (
    <KitchenContext.Provider value={{
      recipes,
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
      navigateToCooking
    }}>
      {children}
    </KitchenContext.Provider>
  );
};

export const useKitchen = () => useContext(KitchenContext);
