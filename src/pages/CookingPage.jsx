import React, { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useKitchen } from '../context/KitchenContext';
import { selectPantryItems } from '../store/pantrySlice';
import { fetchOnlineRecipeById } from '../services/recipeApi';
import { Flame, Timer, Wrench, Leaf, ArrowLeft, ArrowRight, CheckCircle, Check, X, ShoppingBag } from '../components/Icons';
import { ServingsSelector } from '../components/ServingsSelector';
import { scaleAmount, formatAmount, scaleInstructionText } from '../utils/recipeScaling';

export const CookingPage = () => {
  const { recipeId } = useParams();
  const {
    recipes,
    allRecipes,
    registerOnlineRecipes,
    activeRecipeId,
    setCurrentPage,
    createTimer,
    getRecipeServings,
    setRecipeServings,
    resetRecipeServings
  } = useKitchen();
  const pantry = useSelector(selectPantryItems);

  const resolvedRecipe =
    (recipeId ? allRecipes.find((r) => r.id === recipeId) : null) ||
    allRecipes.find((r) => r.id === activeRecipeId) ||
    recipes[0];

  const [fetchedRecipe, setFetchedRecipe] = useState(null);
  const [loadingOnline, setLoadingOnline] = useState(false);

  useEffect(() => {
    if (!recipeId || allRecipes.some((r) => r.id === recipeId) || !String(recipeId).startsWith('mealdb-')) {
      return undefined;
    }
    const controller = new AbortController();
    setLoadingOnline(true);
    fetchOnlineRecipeById(recipeId, controller.signal)
      .then((meal) => {
        if (meal) {
          setFetchedRecipe(meal);
          registerOnlineRecipes([meal]);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingOnline(false));
    return () => controller.abort();
  }, [recipeId, allRecipes, registerOnlineRecipes]);

  const currentRecipe =
    (recipeId && fetchedRecipe?.id === recipeId) ? fetchedRecipe : resolvedRecipe;
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [showAllIngredients, setShowAllIngredients] = useState(false);

  useEffect(() => {
    setCurrentStepIdx(0);
  }, [currentRecipe.id]);

  const activeServings = getRecipeServings(currentRecipe);
  const isScaled = activeServings !== currentRecipe.servings;

  const step = currentRecipe.instructions[currentStepIdx] || currentRecipe.instructions[0];
  const totalSteps = currentRecipe.instructions.length;
  const progressPct = Math.round(((currentStepIdx + 1) / totalSteps) * 100);

  const inStockNames = useMemo(
    () => pantry.filter((i) => i.status !== 'Out of Stock').map((i) => i.name.toLowerCase()),
    [pantry]
  );

  if (loadingOnline) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-terracotta mb-3" role="status" />
        <p className="text-muted">Preparing recipe for Cooking Mode...</p>
      </div>
    );
  }

  const handleStepNavigation = (dir) => {
    if (dir === 1 && currentStepIdx === totalSteps - 1) {
      setShowCompletionModal(true);
      return;
    }
    setCurrentStepIdx(prev => {
      const next = prev + dir;
      if (next < 0) return 0;
      if (next >= totalSteps) return totalSteps - 1;
      return next;
    });
  };

  return (
    <div className="cooking-container container px-3 py-4">
      <div className="cooking-hero-card d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div>
          <span className="badge bg-terracotta text-white mb-2"><Flame size={12} className="me-1" /> Cooking In Progress</span>
          <h1 className="h2 font-serif text-white mb-1">{currentRecipe.title}</h1>
          <p className="text-white-50 mb-2 small">
            Prep: {currentRecipe.prepTime}m | Cook: {currentRecipe.cookTime}m
          </p>
          <ServingsSelector
            variant="dark"
            servings={activeServings}
            baseServings={currentRecipe.servings}
            onChange={(val) => setRecipeServings(currentRecipe.id, val)}
            onReset={() => resetRecipeServings(currentRecipe.id)}
          />
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <button
            type="button"
            className={`btn btn-sm ${showAllIngredients ? 'btn-auracook-primary' : 'btn-outline-light'}`}
            onClick={() => setShowAllIngredients(prev => !prev)}
          >
            <ShoppingBag size={14} className="me-1" />
            Ingredients ({activeServings}p)
          </button>

          <div className="d-flex align-items-center gap-2 bg-white-10 p-2 rounded-3">
            <span className="text-white-50 small">Jump to step:</span>
            <select 
              className="form-select form-select-sm bg-dark text-white border-secondary"
              value={currentStepIdx}
              onChange={(e) => setCurrentStepIdx(parseInt(e.target.value, 10))}
            >
              {currentRecipe.instructions.map((inst, i) => (
                <option key={i} value={i}>Step {inst.step}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {showAllIngredients && (
        <div className="glass-panel p-3 mb-4">
          <div className="d-flex align-items-center justify-content-between mb-2">
            <h6 className="font-serif mb-0 d-flex align-items-center gap-2">
              <ShoppingBag size={16} className="text-terracotta" />
              Scaled Ingredients for {activeServings} {activeServings === 1 ? 'Person' : 'Persons'}
              {isScaled && (
                <span className="servings-multiplier-pill">
                  ×{Number((activeServings / currentRecipe.servings).toFixed(2))}
                </span>
              )}
            </h6>
            <button
              type="button"
              className="btn-close btn-sm"
              aria-label="Close ingredients list"
              onClick={() => setShowAllIngredients(false)}
            ></button>
          </div>
          <div className="row g-2">
            {currentRecipe.ingredients.map((ing, idx) => {
              const hasItem = inStockNames.some(p => p.includes(ing.name.toLowerCase()) || ing.name.toLowerCase().includes(p));
              const scaledQty = formatAmount(scaleAmount(ing.amount, currentRecipe.servings, activeServings));
              return (
                <div key={idx} className="col-sm-6 col-md-4">
                  <div className="d-flex align-items-center justify-content-between p-2 rounded-3 bg-white border small">
                    <span>
                      <strong className={isScaled ? 'text-terracotta' : ''}>
                        {scaledQty} {ing.unit}
                      </strong>{' '}
                      {ing.name}
                    </span>
                    {hasItem ? (
                      <Check size={14} className="text-success flex-shrink-0" />
                    ) : (
                      <X size={14} className="text-danger flex-shrink-0" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="progress mb-4" style={{ height: '8px', borderRadius: '4px' }}>
        <div className="progress-bar bg-terracotta" style={{ width: `${progressPct}%` }}></div>
      </div>

      <div className="cooking-step-card">
        <div>
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center gap-3">
              <div className="step-number-badge">{step.step}</div>
              <span className="text-muted fw-bold text-uppercase">Step {step.step} of {totalSteps}</span>
            </div>

            <div className="d-flex align-items-center gap-2">
              {step.timerMinutes > 0 && (
                <button 
                  className="btn btn-auracook-primary btn-sm"
                  onClick={() => createTimer(`Step ${step.step} Timer`, step.timerMinutes * 60)}
                >
                  <Timer size={14} className="me-1" /> Start {step.timerMinutes}m Timer
                </button>
              )}
            </div>
          </div>

          <div className="step-instruction-text">
            {scaleInstructionText(step.text, currentRecipe.servings, activeServings)}
          </div>
        </div>

        <div>
          <div className="row g-3 border-top pt-3 mb-3">
            <div className="col-md-6">
              <small className="text-muted fw-bold text-uppercase d-block mb-2">
                <Wrench size={14} className="me-1 text-terracotta" /> Tools Needed:
              </small>
              <div className="step-tools-list">
                {step.tools && step.tools.length > 0 ? (
                  step.tools.map((t, idx) => (
                    <span key={idx} className="step-tool-tag">{t}</span>
                  ))
                ) : (
                  <span className="text-muted small">None specified</span>
                )}
              </div>
            </div>

            <div className="col-md-6">
              <small className="text-muted fw-bold text-uppercase d-block mb-2">
                <Leaf size={14} className="me-1 text-terracotta" /> Step Ingredients:
              </small>
              <div className="step-tools-list">
                {step.ingredients && step.ingredients.length > 0 ? (
                  step.ingredients.map((ing, idx) => {
                    const hasItem = inStockNames.some(p => p.includes(ing.toLowerCase()) || ing.toLowerCase().includes(p));
                    const matchedIng = currentRecipe.ingredients.find(
                      ri => ri.name.toLowerCase() === ing.toLowerCase() ||
                            ri.name.toLowerCase().includes(ing.toLowerCase()) ||
                            ing.toLowerCase().includes(ri.name.toLowerCase())
                    );
                    const scaledQty = matchedIng
                      ? formatAmount(scaleAmount(matchedIng.amount, currentRecipe.servings, activeServings))
                      : null;
                    return (
                      <span 
                        key={idx} 
                        className={`step-tool-tag ${hasItem ? 'bg-dark text-white fw-bold border-0 shadow-sm' : 'bg-light text-muted border border-secondary-subtle'}`}
                      >
                        {hasItem ? <Check size={12} className="me-1 text-success" /> : <X size={12} className="me-1 text-danger opacity-75" />}
                        {ing}
                        {matchedIng && (
                          <span className="ms-1 opacity-75">
                            ({scaledQty} {matchedIng.unit})
                          </span>
                        )}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-muted small">None specified</span>
                )}
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between pt-2">
            <button 
              className="btn btn-auracook-secondary btn-lg"
              disabled={currentStepIdx === 0}
              onClick={() => handleStepNavigation(-1)}
            >
              <ArrowLeft size={18} className="me-2" /> Previous Step
            </button>

            <button 
              className={`btn btn-lg ${currentStepIdx === totalSteps - 1 ? 'btn-success' : 'btn-auracook-primary'}`}
              onClick={() => handleStepNavigation(1)}
            >
              {currentStepIdx === totalSteps - 1 ? (
                <>Complete Recipe <CheckCircle size={18} className="ms-2" /></>
              ) : (
                <>Next Step <ArrowRight size={18} className="ms-2" /></>
              )}
            </button>
          </div>
        </div>
      </div>

      {showCompletionModal && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
          <div className="modal-dialog modal-dialog-centered text-center">
            <div className="modal-content glass-panel p-4 border-0">
              <div className="mb-3">
                <CheckCircle size={64} className="text-terracotta mb-3" />
                <h2 className="font-serif">Bon Appétit! 🎉</h2>
                <p className="text-muted">You have successfully completed this recipe!</p>
              </div>
              <div className="d-flex justify-content-center gap-3">
                <button className="btn btn-auracook-primary" onClick={() => { setShowCompletionModal(false); setCurrentPage('recipes'); }}>
                  Explore More Recipes
                </button>
                <button className="btn btn-outline-secondary" onClick={() => { setShowCompletionModal(false); setCurrentPage('home'); }}>
                  Back to Home
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
