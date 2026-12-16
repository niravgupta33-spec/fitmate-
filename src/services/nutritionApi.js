// Nutrition Auto-Detect Service (Lectures 67-72: REST API + Local Smart Parser)
import axios from 'axios';

const FOOD_API_BASE = import.meta.env.VITE_FOOD_API_URL || 'https://world.openfoodfacts.org';

// Common foods database (values per base unit: 100g or 1 unit)
const COMMON_FOODS = [
  { keywords: ['egg', 'eggs', 'boiled egg', 'scrambled egg'], name: 'Boiled Egg', unit: 'unit', baseQty: 1, servingLabel: '1 large egg (50g)', calories: 78, protein: 6, carbs: 1, fat: 5 },
  { keywords: ['chicken breast', 'grilled chicken', 'chicken'], name: 'Grilled Chicken Breast', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 165, protein: 31, carbs: 0, fat: 4 },
  { keywords: ['oatmeal', 'oats', 'rolled oats'], name: 'Oatmeal (Rolled Oats)', unit: 'g', baseQty: 100, servingLabel: '100g dry', calories: 389, protein: 17, carbs: 66, fat: 7 },
  { keywords: ['banana', 'bananas'], name: 'Banana', unit: 'unit', baseQty: 1, servingLabel: '1 medium (118g)', calories: 105, protein: 1, carbs: 27, fat: 0 },
  { keywords: ['apple', 'apples'], name: 'Apple', unit: 'unit', baseQty: 1, servingLabel: '1 medium (182g)', calories: 95, protein: 0, carbs: 25, fat: 0 },
  { keywords: ['white rice', 'rice', 'steamed rice'], name: 'Cooked White Rice', unit: 'g', baseQty: 100, servingLabel: '100g cooked', calories: 130, protein: 3, carbs: 28, fat: 0 },
  { keywords: ['brown rice'], name: 'Cooked Brown Rice', unit: 'g', baseQty: 100, servingLabel: '100g cooked', calories: 112, protein: 3, carbs: 24, fat: 1 },
  { keywords: ['paneer', 'cottage cheese'], name: 'Paneer', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 265, protein: 18, carbs: 4, fat: 20 },
  { keywords: ['dal', 'lentils', 'lentil'], name: 'Cooked Dal (Lentils)', unit: 'g', baseQty: 100, servingLabel: '100g cooked', calories: 116, protein: 9, carbs: 20, fat: 0 },
  { keywords: ['roti', 'chapati', 'phulka'], name: 'Whole Wheat Roti', unit: 'unit', baseQty: 1, servingLabel: '1 medium roti', calories: 104, protein: 3, carbs: 18, fat: 2 },
  { keywords: ['protein shake', 'whey', 'whey protein'], name: 'Whey Protein Shake', unit: 'unit', baseQty: 1, servingLabel: '1 scoop (30g)', calories: 120, protein: 24, carbs: 3, fat: 2 },
  { keywords: ['salmon', 'grilled salmon'], name: 'Grilled Salmon', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 208, protein: 20, carbs: 0, fat: 13 },
  { keywords: ['tuna'], name: 'Canned Tuna in Water', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 116, protein: 26, carbs: 0, fat: 1 },
  { keywords: ['avocado'], name: 'Avocado', unit: 'unit', baseQty: 1, servingLabel: '1 medium (150g)', calories: 240, protein: 3, carbs: 13, fat: 22 },
  { keywords: ['peanut butter'], name: 'Peanut Butter', unit: 'g', baseQty: 32, servingLabel: '2 tbsp (32g)', calories: 190, protein: 8, carbs: 6, fat: 16 },
  { keywords: ['almonds', 'almond'], name: 'Almonds', unit: 'g', baseQty: 28, servingLabel: '28g (handful)', calories: 164, protein: 6, carbs: 6, fat: 14 },
  { keywords: ['greek yogurt', 'yogurt', 'curd'], name: 'Greek Yogurt', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 59, protein: 10, carbs: 4, fat: 0 },
  { keywords: ['milk', 'whole milk'], name: 'Milk', unit: 'g', baseQty: 240, servingLabel: '1 cup (240ml)', calories: 149, protein: 8, carbs: 12, fat: 8 },
  { keywords: ['sweet potato'], name: 'Baked Sweet Potato', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 90, protein: 2, carbs: 21, fat: 0 },
  { keywords: ['broccoli'], name: 'Steamed Broccoli', unit: 'g', baseQty: 100, servingLabel: '100g', calories: 35, protein: 2, carbs: 7, fat: 0 },
  { keywords: ['pasta', 'spaghetti'], name: 'Cooked Pasta', unit: 'g', baseQty: 100, servingLabel: '100g cooked', calories: 131, protein: 5, carbs: 25, fat: 1 },
  { keywords: ['bread', 'toast', 'whole wheat bread'], name: 'Whole Wheat Bread', unit: 'unit', baseQty: 1, servingLabel: '1 slice', calories: 80, protein: 4, carbs: 14, fat: 1 },
  { keywords: ['pizza'], name: 'Cheese Pizza', unit: 'unit', baseQty: 1, servingLabel: '1 slice', calories: 285, protein: 12, carbs: 36, fat: 10 },
  { keywords: ['burger', 'cheeseburger'], name: 'Burger', unit: 'unit', baseQty: 1, servingLabel: '1 burger', calories: 354, protein: 17, carbs: 29, fat: 19 },
];

/**
 * Parse quantity and clean food query from input like "2 eggs" or "200g chicken breast"
 */
export const parseMealQuery = (rawInput) => {
  const trimmed = (rawInput || '').trim().toLowerCase();
  if (!trimmed) return { quantity: 1, unitType: null, foodTerm: '' };

  const match = trimmed.match(/^(\d+(?:\.\d+)?)\s*(g|gm|grams?|ml|cups?|scoops?|slices?)?\s+(.+)$/i);
  if (!match) {
    return { quantity: 1, unitType: null, foodTerm: trimmed };
  }

  const quantity = parseFloat(match[1]) || 1;
  const rawUnit = match[2] ? match[2].toLowerCase() : null;
  const foodTerm = match[3].trim();

  let unitType = null;
  if (rawUnit && (rawUnit.startsWith('g') || rawUnit === 'ml')) {
    unitType = 'g';
  } else if (rawUnit) {
    unitType = 'unit';
  }

  return { quantity, unitType, foodTerm };
};

/**
 * Match against local nutrition dictionary with quantity scaling
 */
export const matchLocalFoods = (rawInput) => {
  const { quantity, unitType, foodTerm } = parseMealQuery(rawInput);
  if (foodTerm.length < 2) return [];

  const matches = COMMON_FOODS.filter((food) =>
    food.keywords.some((kw) => kw.includes(foodTerm) || foodTerm.includes(kw))
  );

  return matches.slice(0, 4).map((food) => {
    let multiplier = 1;
    let servingLabel = food.servingLabel;

    if (quantity !== 1 || unitType) {
      if (unitType === 'g' && food.unit === 'g') {
        multiplier = quantity / food.baseQty;
        servingLabel = `${quantity}g`;
      } else if (unitType === 'g' && food.unit === 'unit') {
        multiplier = quantity / 100;
        servingLabel = `${quantity}g`;
      } else {
        multiplier = quantity;
        servingLabel = `${quantity} × ${food.servingLabel}`;
      }
    }

    return {
      name: food.name,
      calories: Math.round(food.calories * multiplier),
      protein: Math.round(food.protein * multiplier),
      carbs: Math.round(food.carbs * multiplier),
      fat: Math.round(food.fat * multiplier),
      servingLabel,
      source: 'instant',
    };
  });
};

/**
 * Query Open Food Facts API for packaged/custom foods (per 100g)
 */
export const searchOpenFoodFacts = async (rawInput) => {
  const { quantity, unitType, foodTerm } = parseMealQuery(rawInput);
  if (foodTerm.length < 3) return [];

  const { data } = await axios.get(`${FOOD_API_BASE}/cgi/search.pl`, {
    params: {
      search_terms: foodTerm,
      search_simple: 1,
      action: 'process',
      json: 1,
      page_size: 4,
      fields: 'product_name,nutriments,serving_size',
    },
    timeout: 4500,
  });

  const products = data?.products || [];
  const multiplier = unitType === 'g' ? quantity / 100 : quantity;

  return products
    .filter((p) => p.product_name && p.nutriments?.['energy-kcal_100g'] !== undefined)
    .slice(0, 3)
    .map((p) => {
      const n = p.nutriments;
      return {
        name: p.product_name,
        calories: Math.round((n['energy-kcal_100g'] || 0) * multiplier),
        protein: Math.round((n.proteins_100g || 0) * multiplier),
        carbs: Math.round((n.carbohydrates_100g || 0) * multiplier),
        fat: Math.round((n.fat_100g || 0) * multiplier),
        servingLabel: unitType === 'g' ? `${quantity}g` : '100g',
        source: 'api',
      };
    });
};

/**
 * Combined auto-detect: instant local matches first, Open Food Facts fallback
 */
export const detectMealNutrition = async (rawInput) => {
  const localMatches = matchLocalFoods(rawInput);
  if (localMatches.length > 0) {
    return localMatches;
  }

  try {
    return await searchOpenFoodFacts(rawInput);
  } catch {
    return [];
  }
};
