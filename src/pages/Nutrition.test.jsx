import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FitnessProvider } from '../context/FitnessContext';
import Nutrition from './Nutrition';

describe('Nutrition Meal Suggestions', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('shows matching meal suggestions without auto-filling, and fills macros after selecting one', async () => {
    render(
      <FitnessProvider>
        <Nutrition />
      </FitnessProvider>
    );

    const mealInput = screen.getByLabelText('Meal Name');
    fireEvent.change(mealInput, { target: { value: '2 eggs' } });

    const chip = await screen.findByRole('button', { name: /Boiled Egg · 156 cal/i });
    expect(chip).toBeInTheDocument();

    // Should NOT auto-fill before user selects the meal
    expect(screen.getByLabelText('Calories')).toHaveValue(null);
    expect(screen.getByLabelText('Protein (g)')).toHaveValue(null);

    // Click the suggestion to fill nutrition
    fireEvent.click(chip);

    await waitFor(() => {
      expect(screen.getByLabelText('Calories')).toHaveValue(156);
      expect(screen.getByLabelText('Protein (g)')).toHaveValue(12);
    });

    expect(screen.getByText(/Selected/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('2 eggs')).toBeInTheDocument();
  });
});
