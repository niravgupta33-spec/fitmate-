import { describe, it, expect } from 'vitest';
import { parseMealQuery, matchLocalFoods } from './nutritionApi';

describe('parseMealQuery', () => {
  it('parses unit quantities like "2 eggs"', () => {
    expect(parseMealQuery('2 eggs')).toEqual({
      quantity: 2,
      unitType: null,
      foodTerm: 'eggs',
    });
  });

  it('parses gram quantities like "200g chicken breast"', () => {
    expect(parseMealQuery('200g chicken breast')).toEqual({
      quantity: 200,
      unitType: 'g',
      foodTerm: 'chicken breast',
    });
  });

  it('defaults to quantity 1 when no number is provided', () => {
    expect(parseMealQuery('banana')).toEqual({
      quantity: 1,
      unitType: null,
      foodTerm: 'banana',
    });
  });
});

describe('matchLocalFoods', () => {
  it('scales nutrition for unit counts ("2 eggs")', () => {
    const matches = matchLocalFoods('2 eggs');
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].name).toBe('Boiled Egg');
    expect(matches[0].calories).toBe(156);
    expect(matches[0].protein).toBe(12);
  });

  it('scales nutrition for gram weights ("200g chicken breast")', () => {
    const matches = matchLocalFoods('200g chicken breast');
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0].name).toBe('Grilled Chicken Breast');
    expect(matches[0].calories).toBe(330);
    expect(matches[0].protein).toBe(62);
  });

  it('returns empty array for short or unknown queries', () => {
    expect(matchLocalFoods('a')).toEqual([]);
    expect(matchLocalFoods('xyznonexistentfood')).toEqual([]);
  });
});
