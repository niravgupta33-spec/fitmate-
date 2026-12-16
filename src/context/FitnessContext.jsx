// FitnessContext — Global Fitness Data (Synced with MySQL Backend)
import { createContext, useContext, useCallback, useMemo, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AuthContext } from './AuthContext';
import { backendApi } from '../services/api';
import { generateId } from '../utils/helpers';

const FitnessContext = createContext();

export const FitnessProvider = ({ children }) => {
  const auth = useContext(AuthContext);
  const user = auth?.user ?? null;
  const [workoutLogs, setWorkoutLogs] = useLocalStorage('fitmate-workouts', []);
  const [meals, setMeals] = useLocalStorage('fitmate-meals', []);
  const [goals, setGoalsState] = useLocalStorage('fitmate-goals', { dailyCalories: 2000, dailyProtein: 150, weeklyWorkouts: 4 });
  const [bookmarks, setBookmarks] = useLocalStorage('fitmate-bookmarks', []);
  const [waterLogs, setWaterLogs] = useLocalStorage('fitmate-water', []);
  const [workoutPlans, setWorkoutPlans] = useLocalStorage('fitmate-plans', []);

  // Load persisted user fitness data from MySQL when authenticated
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    backendApi
      .get(`/fitness/${user.id}`)
      .then(({ data }) => {
        if (cancelled) return;
        if (data.goals) setGoalsState(data.goals);
        if (Array.isArray(data.meals)) setMeals(data.meals);
        if (Array.isArray(data.workoutLogs)) setWorkoutLogs(data.workoutLogs);
        if (Array.isArray(data.workoutPlans)) setWorkoutPlans(data.workoutPlans);
        if (Array.isArray(data.waterLogs)) setWaterLogs(data.waterLogs);
      })
      .catch(() => {
        // Keep localStorage state when offline
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, setGoalsState, setMeals, setWorkoutLogs, setWorkoutPlans, setWaterLogs]);

  // --- Goals ---
  const setGoals = useCallback((updater) => {
    setGoalsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      if (user?.id) {
        backendApi.put(`/goals/${user.id}`, next).catch(() => {});
      }
      return next;
    });
  }, [setGoalsState, user?.id]);

  // --- CRUD: Workout Logs ---
  const addWorkout = useCallback((workout) => {
    const tempId = generateId();
    const entry = { ...workout, id: tempId, date: new Date().toISOString() };
    setWorkoutLogs((prev) => [entry, ...prev]);

    if (user?.id) {
      backendApi
        .post('/workouts', { userId: user.id, ...workout })
        .then(({ data }) => {
          setWorkoutLogs((prev) => prev.map((w) => (w.id === tempId ? data : w)));
        })
        .catch(() => {});
    }
  }, [setWorkoutLogs, user?.id]);

  const updateWorkout = useCallback((id, updates) => {
    setWorkoutLogs((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
  }, [setWorkoutLogs]);

  const deleteWorkout = useCallback((id) => {
    setWorkoutLogs((prev) => prev.filter((w) => w.id !== id));
    if (user?.id) {
      backendApi.delete(`/workouts/${id}`).catch(() => {});
    }
  }, [setWorkoutLogs, user?.id]);

  // --- CRUD: Meals ---
  const addMeal = useCallback((meal) => {
    const tempId = generateId();
    const entry = { ...meal, id: tempId, date: new Date().toISOString() };
    setMeals((prev) => [entry, ...prev]);

    if (user?.id) {
      backendApi
        .post('/meals', { userId: user.id, ...meal })
        .then(({ data }) => {
          setMeals((prev) => prev.map((m) => (m.id === tempId ? data : m)));
        })
        .catch(() => {});
    }
  }, [setMeals, user?.id]);

  const updateMeal = useCallback((id, updates) => {
    setMeals((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  }, [setMeals]);

  const deleteMeal = useCallback((id) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
    if (user?.id) {
      backendApi.delete(`/meals/${id}`).catch(() => {});
    }
  }, [setMeals, user?.id]);

  // --- Water ---
  const addWater = useCallback((amount = 1) => {
    const tempId = generateId();
    setWaterLogs((prev) => [{ id: tempId, date: new Date().toISOString(), amount }, ...prev]);

    if (user?.id) {
      backendApi
        .post('/water', { userId: user.id, amount })
        .then(({ data }) => {
          setWaterLogs((prev) => prev.map((w) => (w.id === tempId ? data : w)));
        })
        .catch(() => {});
    }
  }, [setWaterLogs, user?.id]);

  const removeWater = useCallback(() => {
    setWaterLogs((prev) => {
      const todayStr = new Date().toDateString();
      const latestTodayIndex = prev.findIndex((w) => new Date(w.date).toDateString() === todayStr);
      if (latestTodayIndex !== -1) {
        const newLogs = [...prev];
        newLogs.splice(latestTodayIndex, 1);
        return newLogs;
      }
      return prev;
    });
    if (user?.id) {
      backendApi.delete(`/water/latest/${user.id}`).catch(() => {});
    }
  }, [setWaterLogs, user?.id]);

  // --- Workout Plans ---
  const addToPlan = useCallback((exercise) => {
    const tempId = generateId();
    const categoryName = typeof exercise.category === 'object' ? exercise.category?.name : exercise.category;
    const newItem = {
      id: tempId,
      exerciseId: exercise.id,
      name: exercise.name,
      category: categoryName,
      sets: 3,
      reps: 12,
      completed: false,
      date: new Date().toISOString(),
    };

    let added = false;
    setWorkoutPlans((prev) => {
      if (prev.some((p) => p.exerciseId === exercise.id && new Date(p.date).toDateString() === new Date().toDateString())) {
        return prev;
      }
      added = true;
      return [...prev, newItem];
    });

    if (added && user?.id) {
      backendApi
        .post('/plans', {
          userId: user.id,
          exerciseId: exercise.id,
          name: exercise.name,
          category: categoryName || 'Chest',
          sets: 3,
          reps: 12,
        })
        .then(({ data }) => {
          setWorkoutPlans((prev) => prev.map((p) => (p.id === tempId ? data : p)));
        })
        .catch(() => {});
    }
  }, [setWorkoutPlans, user?.id]);

  const removeFromPlan = useCallback((planId) => {
    setWorkoutPlans((prev) => prev.filter((p) => p.id !== planId));
    if (user?.id) {
      backendApi.delete(`/plans/${planId}`).catch(() => {});
    }
  }, [setWorkoutPlans, user?.id]);

  const togglePlanComplete = useCallback((planId) => {
    setWorkoutPlans((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;
        const nextCompleted = !p.completed;
        if (user?.id) {
          backendApi.patch(`/plans/${planId}`, { completed: nextCompleted }).catch(() => {});
        }
        return { ...p, completed: nextCompleted };
      })
    );
  }, [setWorkoutPlans, user?.id]);

  const updatePlanItem = useCallback((planId, updates) => {
    setWorkoutPlans((prev) => prev.map((p) => (p.id === planId ? { ...p, ...updates } : p)));
    if (user?.id) {
      backendApi.patch(`/plans/${planId}`, updates).catch(() => {});
    }
  }, [setWorkoutPlans, user?.id]);

  const clearPlan = useCallback((dateStr) => {
    const target = dateStr || new Date().toDateString();
    setWorkoutPlans((prev) => prev.filter((p) => new Date(p.date).toDateString() !== target));
    if (user?.id) {
      backendApi.delete(`/plans/clear/${user.id}`).catch(() => {});
    }
  }, [setWorkoutPlans, user?.id]);

  // --- Bookmarks ---
  const toggleBookmark = useCallback((exerciseId) => {
    setBookmarks((prev) =>
      prev.includes(exerciseId) ? prev.filter((id) => id !== exerciseId) : [...prev, exerciseId]
    );
  }, [setBookmarks]);

  const isBookmarked = useCallback((exerciseId) => bookmarks.includes(exerciseId), [bookmarks]);

  // --- Computed Stats ---
  const todayStats = useMemo(() => {
    const today = new Date().toDateString();
    const todayMeals = meals.filter((m) => new Date(m.date).toDateString() === today);
    const todayWorkouts = workoutLogs.filter((w) => new Date(w.date).toDateString() === today);
    const todayWater = waterLogs.filter((w) => new Date(w.date).toDateString() === today);

    const completedPlansAll = workoutPlans.filter((p) => p.completed);
    const completedPlansToday = workoutPlans.filter((p) => p.completed && new Date(p.date).toDateString() === today);

    return {
      water: todayWater.reduce((sum, w) => sum + (w.amount || 0), 0),
      calories: todayMeals.reduce((sum, m) => sum + (m.calories || 0), 0),
      protein: todayMeals.reduce((sum, m) => sum + (m.protein || 0), 0),
      carbs: todayMeals.reduce((sum, m) => sum + (m.carbs || 0), 0),
      fat: todayMeals.reduce((sum, m) => sum + (m.fat || 0), 0),
      workoutsToday: todayWorkouts.length + completedPlansToday.length,
      totalWorkouts: workoutLogs.length + completedPlansAll.length,
    };
  }, [meals, workoutLogs, waterLogs, workoutPlans]);

  const value = {
    workoutLogs, addWorkout, updateWorkout, deleteWorkout,
    meals, addMeal, updateMeal, deleteMeal,
    goals, setGoals,
    bookmarks, toggleBookmark, isBookmarked,
    waterLogs, addWater, removeWater,
    workoutPlans, addToPlan, removeFromPlan, togglePlanComplete, updatePlanItem, clearPlan,
    todayStats,
  };

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
};

export const useFitness = () => {
  const ctx = useContext(FitnessContext);
  if (!ctx) throw new Error('useFitness must be used inside FitnessProvider');
  return ctx;
};
