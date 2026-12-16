import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useKitchen } from '../context/KitchenContext';
import { selectPantryItems } from '../store/pantrySlice';
import { Clock, Signal, Flame, Eye } from './Icons';
import { ServingsSelector } from './ServingsSelector';

const RecipeCardComponent = ({ recipe, onOpenModal }) => {
  const { computeRecipeMatch, navigateToCooking, getRecipeServings, setRecipeServings } = useKitchen();
  useSelector(selectPantryItems);
  const match = computeRecipeMatch(recipe);
  const activeServings = getRecipeServings(recipe);

  let badgeClass = 'badge-match-high';
  if (match.percent < 70 && match.percent >= 40) badgeClass = 'badge-match-med';
  if (match.percent < 40) badgeClass = 'badge-match-low';

  return (
    <article className="glass-card h-100 d-flex flex-column">
      <div className="recipe-card-img-wrapper">
        <img
          src={recipe.image}
          className="recipe-card-img"
          alt={recipe.title}
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="recipe-badge-time">
          <Clock size={14} className="me-1" /> {recipe.cookTime + recipe.prepTime} mins
        </div>
        <div className={`recipe-badge-pantry ${badgeClass}`}>
          {match.percent}% Pantry Match
        </div>
      </div>

      <div className="recipe-card-body">
        <div className="d-flex align-items-start justify-content-between gap-2 mb-1">
          <h5 className="font-serif mb-1">
            <Link to={`/recipes/${recipe.id}`} className="text-decoration-none text-reset">
              {recipe.title}
            </Link>
          </h5>
          {recipe.source === 'themealdb' && (
            <span className="badge bg-sage-light text-white flex-shrink-0" style={{ fontSize: '0.68rem' }}>
              Online
            </span>
          )}
        </div>
        <p className="text-muted small flex-grow-1">{recipe.description}</p>

        <div className="mb-3">
          {recipe.tags.map((t, idx) => (
            <span key={idx} className="tag-pill">{t}</span>
          ))}
        </div>

        <ServingsSelector
          variant="compact"
          servings={activeServings}
          baseServings={recipe.servings}
          onChange={(val) => setRecipeServings(recipe.id, val)}
        />

        <div className="d-flex align-items-center justify-content-between pt-3 border-top gap-2">
          {onOpenModal ? (
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onOpenModal(recipe)}>
              <Eye size={14} className="me-1" /> Details
            </button>
          ) : (
            <small className="text-muted"><Signal size={14} className="me-1" />{recipe.difficulty}</small>
          )}

          <button type="button" className="btn btn-sm btn-auracook-primary" onClick={() => navigateToCooking(recipe.id)}>
            <Flame size={14} className="me-1" /> Cook Now
          </button>
        </div>
      </div>
    </article>
  );
};

export const RecipeCard = memo(RecipeCardComponent);
