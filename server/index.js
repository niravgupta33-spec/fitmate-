import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { pool } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

/** Ensure an exercise row exists before inserting into WorkoutPlans / WorkoutLogs. */
async function ensureExerciseExists(exerciseId, name = 'Custom Exercise', categoryName = 'Chest') {
  const id = Number(exerciseId);
  if (Number.isInteger(id) && id > 0) {
    const [existing] = await pool.query('SELECT exercise_id FROM Exercises WHERE exercise_id = ?', [id]);
    if (existing.length > 0) return id;
  }

  let categoryId = 1;
  if (categoryName) {
    const [cats] = await pool.query('SELECT category_id FROM ExerciseCategories WHERE category_name = ? LIMIT 1', [categoryName]);
    if (cats.length > 0) categoryId = cats[0].category_id;
  }

  if (Number.isInteger(id) && id > 0) {
    await pool.query(
      `INSERT IGNORE INTO Exercises (exercise_id, exercise_name, category_id, difficulty, calories_per_min, equipment, description)
       VALUES (?, ?, ?, 'Intermediate', 6.50, 'Bodyweight', 'Synced from FitMate app')`,
      [id, name, categoryId]
    );
    return id;
  }

  const [res] = await pool.query(
    `INSERT INTO Exercises (exercise_name, category_id, difficulty, calories_per_min, equipment, description)
     VALUES (?, ?, 'Intermediate', 6.50, 'Bodyweight', 'Logged from FitMate app')`,
    [name, categoryId]
  );
  return res.insertId;
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: process.env.DB_NAME || 'fitmate_database' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }
    const [existing] = await pool.query('SELECT user_id FROM Users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO Users (user_name, email, password_hash, joined_date, user_status)
       VALUES (?, ?, ?, CURDATE(), 'Active')`,
      [name, email, hash]
    );
    const userId = result.insertId;
    await pool.query(
      `INSERT INTO UserGoals (user_id, daily_calories, daily_protein, weekly_workouts, daily_water_glasses, goal_type)
       VALUES (?, 2000, 150, 4, 8, 'Maintain Weight')`,
      [userId]
    );
    res.status(201).json({
      id: String(userId),
      name,
      email,
      joinedAt: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.query('SELECT * FROM Users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const isMatch = user.password_hash.startsWith('$2')
      ? await bcrypt.compare(password, user.password_hash)
      : password === user.password_hash;

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    res.json({
      id: String(user.user_id),
      name: user.user_name,
      email: user.email,
      joinedAt: user.joined_date,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Load all fitness data for a user
app.get('/api/fitness/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const [[goalRow]] = await pool.query('SELECT * FROM UserGoals WHERE user_id = ?', [userId]);
    const [meals] = await pool.query(
      `SELECT meal_id AS id, meal_name AS name, meal_type AS mealType, calories, protein_g AS protein,
              carbs_g AS carbs, fat_g AS fat, meal_date AS date
       FROM Meals WHERE user_id = ? ORDER BY meal_id DESC`,
      [userId]
    );
    const [workoutLogs] = await pool.query(
      `SELECT wl.log_id AS id, wl.exercise_id AS exerciseId, e.exercise_name AS name,
              wl.duration_min AS duration, wl.calories_burned AS caloriesBurned,
              wl.intensity, wl.workout_date AS date, wl.notes
       FROM WorkoutLogs wl
       JOIN Exercises e ON wl.exercise_id = e.exercise_id
       WHERE wl.user_id = ? ORDER BY wl.log_id DESC`,
      [userId]
    );
    const [workoutPlans] = await pool.query(
      `SELECT wp.plan_id AS id, wp.exercise_id AS exerciseId, e.exercise_name AS name,
              c.category_name AS category, wp.sets, wp.reps,
              (wp.plan_status = 'Completed') AS completed, wp.planned_date AS date
       FROM WorkoutPlans wp
       JOIN Exercises e ON wp.exercise_id = e.exercise_id
       JOIN ExerciseCategories c ON e.category_id = c.category_id
       WHERE wp.user_id = ? ORDER BY wp.plan_id DESC`,
      [userId]
    );
    const [waterLogs] = await pool.query(
      `SELECT water_id AS id, glasses_count AS amount, log_date AS date
       FROM WaterLogs WHERE user_id = ? ORDER BY water_id DESC`,
      [userId]
    );

    res.json({
      goals: goalRow
        ? {
            dailyCalories: goalRow.daily_calories,
            dailyProtein: goalRow.daily_protein,
            weeklyWorkouts: goalRow.weekly_workouts,
            dailyWaterGlasses: goalRow.daily_water_glasses,
          }
        : { dailyCalories: 2000, dailyProtein: 150, weeklyWorkouts: 4 },
      meals: meals.map((m) => ({
        ...m,
        id: String(m.id),
        protein: Number(m.protein),
        carbs: Number(m.carbs),
        fat: Number(m.fat),
      })),
      workoutLogs: workoutLogs.map((w) => ({
        ...w,
        id: String(w.id),
        caloriesBurned: Number(w.caloriesBurned),
      })),
      workoutPlans: workoutPlans.map((p) => ({
        ...p,
        id: String(p.id),
        completed: Boolean(p.completed),
      })),
      waterLogs: waterLogs.map((w) => ({ ...w, id: String(w.id) })),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update goals
app.put('/api/goals/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const { dailyCalories = 2000, dailyProtein = 150, weeklyWorkouts = 4 } = req.body;
    await pool.query(
      `INSERT INTO UserGoals (user_id, daily_calories, daily_protein, weekly_workouts, daily_water_glasses, goal_type)
       VALUES (?, ?, ?, ?, 8, 'Maintain Weight')
       ON DUPLICATE KEY UPDATE daily_calories = VALUES(daily_calories),
                               daily_protein = VALUES(daily_protein),
                               weekly_workouts = VALUES(weekly_workouts)`,
      [userId, dailyCalories, dailyProtein, weeklyWorkouts]
    );
    res.json({ dailyCalories, dailyProtein, weeklyWorkouts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Meals CRUD
app.post('/api/meals', async (req, res) => {
  try {
    const { userId, name, mealType = 'Lunch', calories, protein = 0, carbs = 0, fat = 0 } = req.body;
    const [result] = await pool.query(
      `INSERT INTO Meals (user_id, meal_name, meal_type, calories, protein_g, carbs_g, fat_g, meal_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, CURDATE())`,
      [Number(userId), name, mealType, Number(calories), Number(protein), Number(carbs), Number(fat)]
    );
    res.status(201).json({
      id: String(result.insertId),
      name,
      mealType,
      calories: Number(calories),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
      date: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/meals/:mealId', async (req, res) => {
  try {
    await pool.query('DELETE FROM Meals WHERE meal_id = ?', [Number(req.params.mealId)]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// WorkoutLogs CRUD
app.post('/api/workouts', async (req, res) => {
  try {
    const { userId, exerciseId, name = 'Workout Session', duration = 30, caloriesBurned = 200, intensity = 'Moderate', notes = '' } = req.body;
    const resolvedExId = await ensureExerciseExists(exerciseId, name);
    const [result] = await pool.query(
      `INSERT INTO WorkoutLogs (user_id, exercise_id, duration_min, calories_burned, intensity, workout_date, notes)
       VALUES (?, ?, ?, ?, ?, CURDATE(), ?)`,
      [Number(userId), resolvedExId, Number(duration), Number(caloriesBurned), intensity, notes]
    );
    res.status(201).json({
      id: String(result.insertId),
      exerciseId: resolvedExId,
      name,
      duration: Number(duration),
      caloriesBurned: Number(caloriesBurned),
      intensity,
      notes,
      date: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/workouts/:logId', async (req, res) => {
  try {
    await pool.query('DELETE FROM WorkoutLogs WHERE log_id = ?', [Number(req.params.logId)]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// WorkoutPlans CRUD
app.post('/api/plans', async (req, res) => {
  try {
    const { userId, exerciseId, name, category = 'Chest', sets = 3, reps = 12 } = req.body;
    const resolvedExId = await ensureExerciseExists(exerciseId, name, category);
    const [result] = await pool.query(
      `INSERT INTO WorkoutPlans (user_id, exercise_id, sets, reps, planned_date, plan_status)
       VALUES (?, ?, ?, ?, CURDATE(), 'Pending')`,
      [Number(userId), resolvedExId, Number(sets), Number(reps)]
    );
    res.status(201).json({
      id: String(result.insertId),
      exerciseId: resolvedExId,
      name,
      category,
      sets: Number(sets),
      reps: Number(reps),
      completed: false,
      date: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/plans/:planId', async (req, res) => {
  try {
    const planId = Number(req.params.planId);
    const { sets, reps, completed } = req.body;
    if (completed !== undefined) {
      await pool.query('UPDATE WorkoutPlans SET plan_status = ? WHERE plan_id = ?', [
        completed ? 'Completed' : 'Pending',
        planId,
      ]);
    }
    if (sets !== undefined || reps !== undefined) {
      await pool.query(
        'UPDATE WorkoutPlans SET sets = COALESCE(?, sets), reps = COALESCE(?, reps) WHERE plan_id = ?',
        [sets ?? null, reps ?? null, planId]
      );
    }
    res.json({ updated: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/plans/:planId', async (req, res) => {
  try {
    await pool.query('DELETE FROM WorkoutPlans WHERE plan_id = ?', [Number(req.params.planId)]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/plans/clear/:userId', async (req, res) => {
  try {
    await pool.query('DELETE FROM WorkoutPlans WHERE user_id = ? AND planned_date = CURDATE()', [
      Number(req.params.userId),
    ]);
    res.json({ cleared: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// WaterLogs CRUD
app.post('/api/water', async (req, res) => {
  try {
    const { userId, amount = 1 } = req.body;
    const [result] = await pool.query(
      'INSERT INTO WaterLogs (user_id, glasses_count, log_date) VALUES (?, ?, CURDATE())',
      [Number(userId), Number(amount)]
    );
    res.status(201).json({
      id: String(result.insertId),
      amount: Number(amount),
      date: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/water/latest/:userId', async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const [rows] = await pool.query(
      'SELECT water_id FROM WaterLogs WHERE user_id = ? AND log_date = CURDATE() ORDER BY water_id DESC LIMIT 1',
      [userId]
    );
    if (rows.length > 0) {
      await pool.query('DELETE FROM WaterLogs WHERE water_id = ?', [rows[0].water_id]);
    }
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`FitMate API server running on http://localhost:${PORT}`);
});
