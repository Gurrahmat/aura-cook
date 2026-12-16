import React, { useState, useEffect } from 'react';
import { Minus, Plus, Users, RotateCcw } from './Icons';

const PRESET_SERVINGS = [1, 2, 3, 4, 6];

export const ServingsSelector = ({
  servings,
  baseServings,
  onChange,
  onReset,
  variant = 'full'
}) => {
  const [inputValue, setInputValue] = useState(String(servings));

  useEffect(() => {
    setInputValue(String(servings));
  }, [servings]);

  const isScaled = baseServings && servings !== baseServings;
  const multiplier = baseServings ? Number((servings / baseServings).toFixed(2)) : 1;

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputValue(val);
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      onChange(parsed);
    }
  };

  const handleInputBlur = () => {
    setInputValue(String(servings));
  };

  if (variant === 'compact') {
    return (
      <div className="servings-compact d-flex align-items-center justify-content-between mb-3">
        <span className="small text-muted fw-semibold d-flex align-items-center gap-1">
          <Users size={14} className="text-terracotta" />
          <span>Persons</span>
          {isScaled && (
            <span className="servings-multiplier-pill">×{multiplier}</span>
          )}
        </span>
        <div className="servings-stepper">
          <button
            type="button"
            className="servings-step-btn"
            aria-label="Decrease persons"
            disabled={servings <= 1}
            onClick={() => onChange(servings - 1)}
          >
            <Minus size={12} />
          </button>
          <span className="servings-step-value">{servings}</span>
          <button
            type="button"
            className="servings-step-btn"
            aria-label="Increase persons"
            disabled={servings >= 50}
            onClick={() => onChange(servings + 1)}
          >
            <Plus size={12} />
          </button>
        </div>
      </div>
    );
  }

  if (variant === 'dark') {
    return (
      <div className="servings-dark-panel d-flex flex-wrap align-items-center gap-2">
        <span className="text-white-50 small d-flex align-items-center gap-1 me-1">
          <Users size={14} className="text-amber" />
          <span>Cook for:</span>
        </span>
        <div className="servings-stepper servings-stepper-dark">
          <button
            type="button"
            className="servings-step-btn"
            aria-label="Decrease persons"
            disabled={servings <= 1}
            onClick={() => onChange(servings - 1)}
          >
            <Minus size={13} />
          </button>
          <input
            type="number"
            min="1"
            max="50"
            aria-label="Number of persons"
            className="servings-number-input servings-number-input-dark"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
          />
          <button
            type="button"
            className="servings-step-btn"
            aria-label="Increase persons"
            disabled={servings >= 50}
            onClick={() => onChange(servings + 1)}
          >
            <Plus size={13} />
          </button>
        </div>
        <div className="d-flex align-items-center gap-1">
          {[2, 3, 4, 6].map(preset => (
            <button
              key={preset}
              type="button"
              className={`servings-preset-btn servings-preset-dark ${servings === preset ? 'active' : ''}`}
              onClick={() => onChange(preset)}
            >
              {preset}p
            </button>
          ))}
        </div>
        {isScaled && onReset && (
          <button
            type="button"
            className="btn btn-link btn-sm text-amber p-0 ms-1 text-decoration-none"
            title={`Reset to default (${baseServings} persons)`}
            onClick={onReset}
          >
            <RotateCcw size={13} />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="servings-full-panel p-3 rounded-4 mb-3">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
        <div className="d-flex align-items-center gap-2">
          <Users size={16} className="text-terracotta" />
          <span className="fw-bold small">Make for how many people?</span>
          {isScaled && (
            <span className="servings-multiplier-pill">
              Scaled ×{multiplier}
            </span>
          )}
        </div>
        {isScaled && onReset && (
          <button
            type="button"
            className="btn btn-link btn-sm text-terracotta p-0 text-decoration-none fw-semibold"
            onClick={onReset}
          >
            <RotateCcw size={12} className="me-1" /> Reset ({baseServings})
          </button>
        )}
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="servings-stepper">
          <button
            type="button"
            className="servings-step-btn"
            aria-label="Decrease persons"
            disabled={servings <= 1}
            onClick={() => onChange(servings - 1)}
          >
            <Minus size={14} />
          </button>
          <input
            type="number"
            min="1"
            max="50"
            aria-label="Number of persons"
            className="servings-number-input"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
          />
          <button
            type="button"
            className="servings-step-btn"
            aria-label="Increase persons"
            disabled={servings >= 50}
            onClick={() => onChange(servings + 1)}
          >
            <Plus size={14} />
          </button>
        </div>

        <div className="d-flex flex-wrap align-items-center gap-1">
          {PRESET_SERVINGS.map(preset => (
            <button
              key={preset}
              type="button"
              className={`servings-preset-btn ${servings === preset ? 'active' : ''}`}
              onClick={() => onChange(preset)}
            >
              {preset} {preset === 1 ? 'person' : 'persons'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
