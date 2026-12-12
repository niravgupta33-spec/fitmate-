// Nutrition Tracker Page (Lectures 67-72: CRUD operations + Auto-Detect REST API)
import { useState, useEffect } from 'react';
import { FiPlus, FiTrash2, FiZap } from 'react-icons/fi';
import { useFitness } from '../context/FitnessContext';
import { useDebounce } from '../hooks/useDebounce';
import { detectMealNutrition } from '../services/nutritionApi';
import FormInput from '../components/common/FormInput';
import { formatDate } from '../utils/helpers';
import './Pages.css';

const Nutrition = () => {
  const { meals, addMeal, deleteMeal, todayStats, goals } = useFitness();
  const [form, setForm] = useState({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [suggestions, setSuggestions] = useState([]);
  const [detecting, setDetecting] = useState(false);
  const [selectedInfo, setSelectedInfo] = useState(null);

  const debouncedMealName = useDebounce(form.name, 400);

  useEffect(() => {
    let cancelled = false;
    const trimmed = debouncedMealName.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSelectedInfo(null);
      setDetecting(false);
      return;
    }

    const runDetection = async () => {
      setDetecting(true);
      const matches = await detectMealNutrition(trimmed);
      if (cancelled) return;
      setSuggestions(matches);
      setDetecting(false);
    };

    runDetection();
    return () => {
      cancelled = true;
    };
  }, [debouncedMealName]);

  const applySuggestion = (item) => {
    setForm((prev) => ({
      ...prev,
      calories: String(item.calories),
      protein: String(item.protein),
      carbs: String(item.carbs),
      fat: String(item.fat),
    }));
    setSelectedInfo(item);
  };

  const handleMacroChange = (field) => (e) => {
    setSelectedInfo(null);
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.calories) return;
    addMeal({
      name: form.name,
      calories: Number(form.calories),
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
    });
    setForm({ name: '', calories: '', protein: '', carbs: '', fat: '' });
    setSuggestions([]);
    setSelectedInfo(null);
  };

  const calPercent = goals.dailyCalories ? Math.round((todayStats.calories / goals.dailyCalories) * 100) : 0;

  return (
    <div className="nutrition-page page-enter">
      <div className="container">
        <h1 className="section-title">Nutrition <span className="text-accent">Tracker</span></h1>
        <p className="section-subtitle">Log your meals and track daily macros.</p>

        {/* Today's Summary */}
        <div className="nutrition-summary">
          <div className="summary-card">
            <div className="summary-value" style={{ color: 'var(--color-accent)' }}>{todayStats.calories}</div>
            <div className="summary-label">Calories ({calPercent}%)</div>
          </div>
          <div className="summary-card">
            <div className="summary-value" style={{ color: 'var(--color-danger)' }}>{todayStats.protein}g</div>
            <div className="summary-label">Protein</div>
          </div>
          <div className="summary-card">
            <div className="summary-value" style={{ color: 'var(--color-info)' }}>{todayStats.carbs}g</div>
            <div className="summary-label">Carbs</div>
          </div>
          <div className="summary-card">
            <div className="summary-value" style={{ color: 'var(--color-warning)' }}>{todayStats.fat}g</div>
            <div className="summary-label">Fat</div>
          </div>
        </div>

        {/* Add Meal Form */}
        <form className="meal-form" onSubmit={handleSubmit}>
          <FormInput
            id="meal-name"
            label="Meal Name"
            value={form.name}
            onChange={(e) => {
              setSelectedInfo(null);
              setForm({ ...form, name: e.target.value });
            }}
            placeholder="e.g., 2 eggs or 200g chicken"
          />
          <FormInput id="meal-cal" label="Calories" type="number" value={form.calories} onChange={handleMacroChange('calories')} placeholder="500" />
          <FormInput id="meal-pro" label="Protein (g)" type="number" value={form.protein} onChange={handleMacroChange('protein')} placeholder="30" />
          <FormInput id="meal-carb" label="Carbs (g)" type="number" value={form.carbs} onChange={handleMacroChange('carbs')} placeholder="50" />
          <FormInput id="meal-fat" label="Fat (g)" type="number" value={form.fat} onChange={handleMacroChange('fat')} placeholder="15" />
          <button type="submit" className="btn btn-primary"><FiPlus /> Add</button>
        </form>

        {(detecting || selectedInfo || suggestions.length > 0) && (
          <div className="meal-autodetect" aria-live="polite">
            <div className="meal-autodetect-status">
              <FiZap />
              {detecting ? (
                <span>Finding matching meals...</span>
              ) : selectedInfo ? (
                <span>
                  Selected <strong>{selectedInfo.name}</strong> ({selectedInfo.servingLabel})
                </span>
              ) : (
                <span>Select a matching meal to fill nutrition:</span>
              )}
            </div>
            {suggestions.length > 0 && (
              <div className="meal-suggestion-chips">
                {suggestions.map((item, idx) => (
                  <button
                    key={`${item.name}-${idx}`}
                    type="button"
                    className={`meal-chip ${selectedInfo?.name === item.name ? 'active' : ''}`}
                    onClick={() => applySuggestion(item)}
                  >
                    {item.name} · {item.calories} cal ({item.protein}g P)
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Meal List */}
        <h2 style={{ marginBottom: 'var(--space-lg)' }}>Recent Meals</h2>
        {meals.length === 0 ? (
          <div className="workout-empty"><p>No meals logged yet</p><span style={{ color: 'var(--color-text-muted)' }}>Add your first meal above!</span></div>
        ) : (
          <div className="meal-list">
            {meals.slice(0, 20).map((meal) => (
              <div key={meal.id} className="meal-item">
                <div className="meal-info">
                  <h4>{meal.name}</h4>
                  <span>{formatDate(meal.date)}</span>
                </div>
                <div className="meal-macros">
                  <span><strong>{meal.calories}</strong> cal</span>
                  <span><strong>{meal.protein}g</strong> P</span>
                  <span><strong>{meal.carbs}g</strong> C</span>
                  <span><strong>{meal.fat}g</strong> F</span>
                </div>
                <div className="meal-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => deleteMeal(meal.id)} aria-label="Delete meal" style={{ color: 'var(--color-danger)' }}>
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Nutrition;
