import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import pantryReducer from '../../store/pantrySlice';
import { KitchenProvider } from '../../context/KitchenContext';
import { RecipeDetailModal } from '../RecipeDetailModal';
import { DEFAULT_RECIPES } from '../../data/recipes';

const renderModal = (recipe = DEFAULT_RECIPES[0]) => {
  const store = configureStore({
    reducer: { pantry: pantryReducer }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <KitchenProvider>
          <RecipeDetailModal recipe={recipe} onClose={jest.fn()} />
        </KitchenProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('RecipeDetailModal UI & scaling', () => {
  test('scales ingredient quantities when user chooses 2 or 6 persons', () => {
    renderModal(DEFAULT_RECIPES[0]); // Base servings: 4, Chicken Breast: 2 large

    expect(screen.getByText('4 Persons')).toBeInTheDocument();
    expect(screen.getByText('2 large')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '2 persons' }));
    expect(screen.getByText('2 Persons')).toBeInTheDocument();
    expect(screen.getByText('1 large')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '6 persons' }));
    expect(screen.getByText('6 Persons')).toBeInTheDocument();
    expect(screen.getByText('3 large')).toBeInTheDocument();
  });
});
