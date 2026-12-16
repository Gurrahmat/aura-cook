import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useKitchen } from '../context/KitchenContext';
import { useDebounce } from '../hooks/useDebounce';
import { fetchOnlineRecipes } from '../services/recipeApi';
import { RecipeCard } from '../components/RecipeCard';
import { RecipeDetailModal } from '../components/RecipeDetailModal';
import { Search, RotateCcw, UtensilsCrossed, ShoppingBag, Compass, AlertTriangle } from '../components/Icons';

const PAGE_SIZE = 6;

export const RecipesPage = () => {
  const { recipes, computeRecipeMatch, registerOnlineRecipes } = useKitchen();

  const [sourceTab, setSourceTab] = useState('curated');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [difficulty, setDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [onlyPantryMatch, setOnlyPantryMatch] = useState(false);
  const [selectedRecipeModal, setSelectedRecipeModal] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [apiRecipes, setApiRecipes] = useState([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [retryToken, setRetryToken] = useState(0);

  const searchInputRef = useRef(null);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    if (sourceTab !== 'online') return undefined;

    const controller = new AbortController();
    const loadOnline = async () => {
      setApiLoading(true);
      setApiError('');
      try {
        const results = await fetchOnlineRecipes(debouncedSearch, controller.signal);
        setApiRecipes(results);
        registerOnlineRecipes(results);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setApiError(err.message || 'Failed to load online recipes. Please try again.');
        }
      } finally {
        setApiLoading(false);
      }
    };

    loadOnline();
    return () => controller.abort();
  }, [sourceTab, debouncedSearch, retryToken, registerOnlineRecipes]);

  useEffect(() => {
    setCurrentPage(1);
  }, [sourceTab, debouncedSearch, category, difficulty, sortBy, onlyPantryMatch]);

  const activeList = sourceTab === 'online' ? apiRecipes : recipes;

  const filteredAndSortedRecipes = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();

    const filtered = activeList.filter((recipe) => {
      const matchSearch =
        !query ||
        recipe.title.toLowerCase().includes(query) ||
        recipe.description.toLowerCase().includes(query) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(query));

      const matchCategory = category === 'all' || recipe.category === category;
      const matchDifficulty = difficulty === 'all' || recipe.difficulty === difficulty;
      const matchInfo = computeRecipeMatch(recipe);
      const matchPantry = !onlyPantryMatch || matchInfo.percent >= 70;

      return matchSearch && matchCategory && matchDifficulty && matchPantry;
    });

    if (sortBy === 'time-asc') {
      return [...filtered].sort((a, b) => (a.prepTime + a.cookTime) - (b.prepTime + b.cookTime));
    }
    if (sortBy === 'match-desc') {
      return [...filtered].sort((a, b) => computeRecipeMatch(b).percent - computeRecipeMatch(a).percent);
    }
    if (sortBy === 'title-asc') {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return filtered;
  }, [activeList, debouncedSearch, category, difficulty, sortBy, onlyPantryMatch, computeRecipeMatch]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedRecipes.length / PAGE_SIZE));
  const paginatedRecipes = useMemo(() => {
    const startIdx = (currentPage - 1) * PAGE_SIZE;
    return filteredAndSortedRecipes.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredAndSortedRecipes, currentPage]);

  const handleResetFilters = useCallback(() => {
    setSearch('');
    setCategory('all');
    setDifficulty('all');
    setSortBy('default');
    setOnlyPantryMatch(false);
    setCurrentPage(1);
    searchInputRef.current?.focus();
  }, []);

  const handleOpenModal = useCallback((recipe) => {
    setSelectedRecipeModal(recipe);
  }, []);

  const handleRetryApi = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  return (
    <section className="container py-4">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h1 className="h2 font-serif mb-1">Recipe Library</h1>
          <p className="text-muted mb-0">
            Explore curated recipes or discover live dishes from TheMealDB paired with pantry matching.
          </p>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2">
          <div className="btn-group" role="group" aria-label="Recipe source selector">
            <button
              type="button"
              className={`btn btn-sm ${sourceTab === 'curated' ? 'btn-auracook-primary' : 'btn-outline-secondary'}`}
              onClick={() => setSourceTab('curated')}
            >
              Curated ({recipes.length})
            </button>
            <button
              type="button"
              className={`btn btn-sm ${sourceTab === 'online' ? 'btn-auracook-primary' : 'btn-outline-secondary'}`}
              onClick={() => setSourceTab('online')}
            >
              <Compass size={14} className="me-1" /> Discover Online (API)
            </button>
          </div>

          <div className="form-check form-switch p-2 glass-panel ps-5 pe-3 d-inline-flex align-items-center">
            <input
              className="form-check-input me-2"
              type="checkbox"
              id="filter-pantry-match"
              checked={onlyPantryMatch}
              onChange={(e) => setOnlyPantryMatch(e.target.checked)}
            />
            <label className="form-check-input-label fw-bold text-sage small mb-0" htmlFor="filter-pantry-match">
              <ShoppingBag size={14} className="me-1 text-terracotta" /> Can Make Now
            </label>
          </div>
        </div>
      </div>

      <div className="glass-panel p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-4">
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <Search size={16} className="text-muted" />
              </span>
              <input
                ref={searchInputRef}
                type="text"
                className="form-control border-start-0"
                placeholder={sourceTab === 'online' ? 'Search online meals (e.g. chicken, pasta)...' : 'Search recipe or ingredient...'}
                aria-label="Search recipes"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-md-3 col-lg-2">
            <select
              className="form-select"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="Main Course">Main Course</option>
              <option value="Quick & Easy">Quick & Easy</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Seafood">Seafood</option>
            </select>
          </div>

          <div className="col-md-3 col-lg-2">
            <select
              className="form-select"
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="col-md-3 col-lg-2">
            <select
              className="form-select"
              aria-label="Sort recipes"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="default">Sort: Default</option>
              <option value="match-desc">Pantry Match</option>
              <option value="time-asc">Fastest First</option>
              <option value="title-asc">Title (A–Z)</option>
            </select>
          </div>

          <div className="col-md-3 col-lg-2 text-end">
            <button type="button" className="btn btn-outline-secondary w-100" onClick={handleResetFilters}>
              <RotateCcw size={14} className="me-1" /> Reset
            </button>
          </div>
        </div>
      </div>

      {sourceTab === 'online' && apiLoading && (
        <div className="text-center py-5" role="status" aria-live="polite">
          <div className="spinner-border text-terracotta mb-3" />
          <p className="text-muted">Fetching live recipes from TheMealDB...</p>
        </div>
      )}

      {sourceTab === 'online' && !apiLoading && apiError && (
        <div className="glass-panel p-4 text-center border border-danger-subtle" role="alert">
          <AlertTriangle size={36} className="text-danger mb-2" />
          <h3 className="h5 font-serif">Could Not Load Online Recipes</h3>
          <p className="text-muted small mb-3">{apiError}</p>
          <button type="button" className="btn btn-auracook-primary btn-sm" onClick={handleRetryApi}>
            <RotateCcw size={14} className="me-1" /> Retry Request
          </button>
        </div>
      )}

      {!(sourceTab === 'online' && (apiLoading || apiError)) && filteredAndSortedRecipes.length === 0 && (
        <div className="text-center py-5">
          <UtensilsCrossed size={48} className="text-muted mb-3" />
          <h3>No Recipes Found</h3>
          <p className="text-muted">
            Try adjusting your search terms, changing filters, or unchecking the &quot;Can Make Now&quot; switch.
          </p>
        </div>
      )}

      {!(sourceTab === 'online' && (apiLoading || apiError)) && filteredAndSortedRecipes.length > 0 && (
        <>
          <div className="row g-4">
            {paginatedRecipes.map((recipe) => (
              <div key={recipe.id} className="col-md-6 col-lg-4">
                <RecipeCard recipe={recipe} onOpenModal={handleOpenModal} />
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="d-flex justify-content-center align-items-center gap-3 mt-4" aria-label="Recipe pagination">
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="small text-muted fw-semibold">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}

      {selectedRecipeModal && (
        <RecipeDetailModal
          recipe={selectedRecipeModal}
          onClose={() => setSelectedRecipeModal(null)}
        />
      )}
    </section>
  );
};
