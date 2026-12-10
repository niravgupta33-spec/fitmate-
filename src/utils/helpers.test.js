import { describe, it, expect } from 'vitest';
import {
  calculateBMI,
  getBMICategory,
  calculateTDEE,
  calculateMacros,
  capitalizeFirst,
  truncateText,
} from './helpers';

describe('fitness calculation helpers', () => {
  it('calculates BMI accurately', () => {
    expect(calculateBMI(70, 175)).toBe('22.9');
  });

  it('returns correct BMI categories', () => {
    expect(getBMICategory(17.5).label).toBe('Underweight');
    expect(getBMICategory(22.0).label).toBe('Normal');
    expect(getBMICategory(27.5).label).toBe('Overweight');
    expect(getBMICategory(32.0).label).toBe('Obese');
  });

  it('calculates TDEE for male and female', () => {
    const maleTdee = calculateTDEE(75, 180, 25, 'male', 'moderate');
    const femaleTdee = calculateTDEE(60, 165, 25, 'female', 'light');
    expect(maleTdee).toBe(Math.round((10 * 75 + 6.25 * 180 - 5 * 25 + 5) * 1.55));
    expect(femaleTdee).toBe(Math.round((10 * 60 + 6.25 * 165 - 5 * 25 - 161) * 1.375));
  });

  it('calculates macro grams for goals', () => {
    const macros = calculateMacros(2000, 'maintain');
    expect(macros).toEqual({
      protein: 150,
      carbs: 200,
      fat: 67,
    });
  });
});

describe('string helpers', () => {
  it('capitalizes first character', () => {
    expect(capitalizeFirst('workout')).toBe('Workout');
    expect(capitalizeFirst('')).toBe('');
  });

  it('truncates long text', () => {
    expect(truncateText('Short text', 20)).toBe('Short text');
    expect(truncateText('This is a very long description', 10)).toBe('This is a ...');
  });
});
