import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ServingsSelector } from '../ServingsSelector';

describe('ServingsSelector component', () => {
  test('renders quick person presets and triggers onChange for 2, 3, and increment', () => {
    const handleChange = jest.fn();
    const handleReset = jest.fn();

    render(
      <ServingsSelector
        servings={4}
        baseServings={4}
        onChange={handleChange}
        onReset={handleReset}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '2 persons' }));
    expect(handleChange).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getByRole('button', { name: '3 persons' }));
    expect(handleChange).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByRole('button', { name: 'Increase persons' }));
    expect(handleChange).toHaveBeenCalledWith(5);
  });

  test('shows multiplier badge and reset button when scaled from baseServings', () => {
    const handleReset = jest.fn();
    render(
      <ServingsSelector
        servings={6}
        baseServings={4}
        onChange={jest.fn()}
        onReset={handleReset}
      />
    );

    expect(screen.getByText('Scaled ×1.5')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset \(4\)/i }));
    expect(handleReset).toHaveBeenCalledTimes(1);
  });
});
