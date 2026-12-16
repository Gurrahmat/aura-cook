import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import pantryReducer from '../../store/pantrySlice';
import { KitchenProvider } from '../../context/KitchenContext';
import { CookingPage } from '../CookingPage';

const renderCookingRoute = (initialEntry = '/cooking') => {
  const store = configureStore({
    reducer: { pantry: pantryReducer }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <KitchenProvider>
          <Routes>
            <Route path="/cooking" element={<CookingPage />} />
            <Route path="/cooking/:recipeId" element={<CookingPage />} />
          </Routes>
        </KitchenProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('CookingPage routing and scaling', () => {
  test('renders default recipe cleanly at /cooking without recipeId', () => {
    renderCookingRoute('/cooking');

    expect(screen.getByText('Creamy Tuscan Garlic Chicken')).toBeInTheDocument();
    expect(screen.getByText(/Step 1 of 7/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '2p' }));
    expect(screen.getByText(/0\.5 tsp salt and 0\.25 tsp black pepper/i)).toBeInTheDocument();
  });

  test('renders specific recipe when navigated to /cooking/:recipeId', () => {
    renderCookingRoute('/cooking/honey-salmon');

    expect(screen.getByText('Cozy Honey Glazed Salmon')).toBeInTheDocument();
    expect(screen.getByText(/Step 1 of 4/i)).toBeInTheDocument();
  });
});
