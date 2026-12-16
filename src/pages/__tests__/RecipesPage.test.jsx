import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import pantryReducer from '../../store/pantrySlice';
import { KitchenProvider } from '../../context/KitchenContext';
import { RecipesPage } from '../RecipesPage';

const renderRecipesPage = () => {
  const store = configureStore({
    reducer: { pantry: pantryReducer }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <KitchenProvider>
          <RecipesPage />
        </KitchenProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('RecipesPage integration & REST API workflow', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('renders curated recipes and filters by search query', async () => {
    renderRecipesPage();

    expect(screen.getByText('Creamy Tuscan Garlic Chicken')).toBeInTheDocument();
    const searchInput = screen.getByLabelText('Search recipes');
    fireEvent.change(searchInput, { target: { value: 'Salmon' } });

    await waitFor(() => {
      expect(screen.getByText('Cozy Honey Glazed Salmon')).toBeInTheDocument();
      expect(screen.queryByText('Creamy Tuscan Garlic Chicken')).not.toBeInTheDocument();
    });
  });

  test('handles online REST API loading, error with retry, and success rendering', async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValueOnce(new Error('Network offline'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          meals: [
            {
              idMeal: '52772',
              strMeal: 'Teriyaki Chicken Casserole',
              strCategory: 'Chicken',
              strArea: 'Japanese',
              strMealThumb: 'https://example.com/teriyaki.jpg',
              strInstructions: 'Bake for 20 minutes.',
              strIngredient1: 'Chicken',
              strMeasure1: '2 pieces'
            }
          ]
        })
      });

    renderRecipesPage();

    fireEvent.click(screen.getByRole('button', { name: /Discover Online/i }));

    await waitFor(() => {
      expect(screen.getByText(/Could Not Load Online Recipes/i)).toBeInTheDocument();
      expect(screen.getByText(/Network offline/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Request/i }));

    await waitFor(() => {
      expect(screen.getByText('Teriyaki Chicken Casserole')).toBeInTheDocument();
    });
  });
});
