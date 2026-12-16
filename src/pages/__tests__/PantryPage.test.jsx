import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import pantryReducer from '../../store/pantrySlice';
import { KitchenProvider } from '../../context/KitchenContext';
import { PantryPage } from '../PantryPage';

const renderPantryPage = () => {
  const store = configureStore({
    reducer: { pantry: pantryReducer }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <KitchenProvider>
          <PantryPage />
        </KitchenProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('PantryPage integration & form validation', () => {
  test('validates invalid quantity and unit before saving pantry item', () => {
    renderPantryPage();

    fireEvent.click(screen.getByRole('button', { name: /Add Ingredient/i }));

    const qtyInput = screen.getByLabelText(/Quantity/i);
    const unitInput = screen.getByLabelText(/Unit/i);

    fireEvent.change(qtyInput, { target: { value: '-2' } });
    fireEvent.change(unitInput, { target: { value: '' } });

    fireEvent.click(screen.getByRole('button', { name: /Save Ingredient/i }));

    expect(screen.getByText(/Enter a valid non-negative quantity/i)).toBeInTheDocument();
    expect(screen.getByText(/Unit is required/i)).toBeInTheDocument();
  });

  test('adds a valid pantry item and closes the modal', () => {
    renderPantryPage();

    fireEvent.click(screen.getByRole('button', { name: /Add Ingredient/i }));

    fireEvent.change(screen.getByLabelText(/Ingredient Name/i), { target: { value: 'Quinoa' } });
    fireEvent.change(screen.getByLabelText(/Quantity/i), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Ingredient/i }));

    expect(screen.queryByRole('button', { name: /Save Ingredient/i })).not.toBeInTheDocument();
    expect(screen.getByText('Quinoa')).toBeInTheDocument();
  });
});
