import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import pantryReducer from '../../store/pantrySlice';
import { KitchenProvider } from '../../context/KitchenContext';
import { MultiTimerDrawer } from '../MultiTimerDrawer';

const renderTimerDrawer = () => {
  const store = configureStore({
    reducer: { pantry: pantryReducer }
  });

  return render(
    <Provider store={store}>
      <MemoryRouter>
        <KitchenProvider>
          <MultiTimerDrawer />
        </KitchenProvider>
      </MemoryRouter>
    </Provider>
  );
};

describe('MultiTimerDrawer validation & timer creation', () => {
  test('shows validation errors for invalid timer input and creates valid timer', () => {
    renderTimerDrawer();

    fireEvent.click(screen.getByRole('button', { name: /Add Custom Timer/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(screen.getByText(/Timer name must be at least 2 characters/i)).toBeInTheDocument();
    expect(screen.getByText(/Duration must be between 1 and 240 minutes/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Timer Name'), { target: { value: 'Boil Eggs' } });
    fireEvent.change(screen.getByLabelText('Duration in Minutes'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));

    expect(screen.getByText('Boil Eggs')).toBeInTheDocument();
    expect(screen.getByText('08:00')).toBeInTheDocument();
  });
});
