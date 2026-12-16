-- ============================================================================
-- FitMate: Personal Fitness, Workout & Nutrition Management System
-- Database Management System (Semester-III) - MySQL 8.0 Implementation
-- ============================================================================

CREATE DATABASE IF NOT EXISTS fitmate_db;
USE fitmate_db;

-- Drop tables in reverse dependency order for clean re-runs
DROP TABLE IF EXISTS WaterLogs;
DROP TABLE IF EXISTS Meals;
DROP TABLE IF EXISTS WorkoutLogs;
DROP TABLE IF EXISTS WorkoutPlans;
DROP TABLE IF EXISTS ExerciseMuscles;
DROP TABLE IF EXISTS Exercises;
DROP TABLE IF EXISTS Muscles;
DROP TABLE IF EXISTS ExerciseCategories;
DROP TABLE IF EXISTS UserGoals;
DROP TABLE IF EXISTS Users;

-- 1. Users
CREATE TABLE Users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    user_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    gender VARCHAR(20) CHECK (gender IN ('Male', 'Female', 'Other')),
    age TINYINT UNSIGNED CHECK (age >= 13 AND age <= 120),
    joined_date DATE NOT NULL,
    user_status VARCHAR(20) NOT NULL DEFAULT 'Active' CHECK (user_status IN ('Active', 'Inactive', 'Suspended'))
);

-- 2. UserGoals (1:1 with Users)
CREATE TABLE UserGoals (
    goal_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL UNIQUE,
    daily_calories INT NOT NULL CHECK (daily_calories >= 800),
    daily_protein INT NOT NULL CHECK (daily_protein >= 20),
    weekly_workouts TINYINT NOT NULL CHECK (weekly_workouts BETWEEN 1 AND 14),
    daily_water_glasses TINYINT NOT NULL CHECK (daily_water_glasses BETWEEN 1 AND 30),
    goal_type VARCHAR(30) NOT NULL CHECK (goal_type IN ('Lose Weight', 'Maintain Weight', 'Gain Muscle')),
    FOREIGN KEY (user_id) REFERENCES Users(user_id)
);

-- 3. ExerciseCategories
CREATE TABLE ExerciseCategories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- 4. Muscles
CREATE TABLE Muscles (
    muscle_id INT PRIMARY KEY AUTO_INCREMENT,
    muscle_name VARCHAR(100) NOT NULL UNIQUE,
    muscle_group VARCHAR(60) NOT NULL
);

-- 5. Exercises
CREATE TABLE Exercises (
    exercise_id INT PRIMARY KEY AUTO_INCREMENT,
    exercise_name VARCHAR(120) NOT NULL,
    category_id INT NOT NULL,
    difficulty VARCHAR(20) NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
    calories_per_min DECIMAL(5,2) NOT NULL CHECK (calories_per_min >= 0),
    equipment VARCHAR(80) NOT NULL,
    description VARCHAR(255),
    FOREIGN KEY (category_id) REFERENCES ExerciseCategories(category_id)
);

-- 6. ExerciseMuscles (M:N Junction between Exercises and Muscles)
CREATE TABLE ExerciseMuscles (
    exercise_id INT NOT NULL,
    muscle_id INT NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('Primary', 'Secondary')),
    PRIMARY KEY (exercise_id, muscle_id),
    FOREIGN KEY (exercise_id) REFERENCES Exercises(exercise_id),
    FOREIGN KEY (muscle_id) REFERENCES Muscles(muscle_id)
);

-- 7. WorkoutPlans
CREATE TABLE WorkoutPlans (
    plan_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    exercise_id INT NOT NULL,
    sets TINYINT NOT NULL CHECK (sets >= 1),
    reps TINYINT NOT NULL CHECK (reps >= 1),
    planned_date DATE NOT NULL,
    plan_status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (plan_status IN ('Pending', 'Completed', 'Skipped')),
    FOREIGN KEY (user_id) REFERENCES Users(user_id),
    FOREIGN KEY (exercise_id) REFERENCES Exercises(exercise_id)
);

-- 8. WorkoutLogs
CREATE TABLE WorkoutLogs (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    exercise_id INT NOT NULL,
    duration_min INT NOT NULL CHECK (duration_min > 0),
    calories_burned DECIMAL(6,2) NOT NULL CHECK (calories_burned >= 0),
    intensity VARCHAR(20) NOT NULL CHECK (intensity IN ('Low', 'Moderate', 'High')),
    workout_date DATE NOT NULL,
    notes VARCHAR(255),
    FOREIGN KEY (user_id) REFERENCES Users(user_id),
    FOREIGN KEY (exercise_id) REFERENCES Exercises(exercise_id)
);

-- 9. Meals
CREATE TABLE Meals (
    meal_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    meal_name VARCHAR(120) NOT NULL,
    meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('Breakfast', 'Lunch', 'Dinner', 'Snack')),
    calories INT NOT NULL CHECK (calories >= 0),
    protein_g DECIMAL(6,2) NOT NULL CHECK (protein_g >= 0),
    carbs_g DECIMAL(6,2) NOT NULL CHECK (carbs_g >= 0),
    fat_g DECIMAL(6,2) NOT NULL CHECK (fat_g >= 0),
    meal_date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Users(user_id)
);

-- 10. WaterLogs
CREATE TABLE WaterLogs (
    water_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    glasses_count TINYINT NOT NULL CHECK (glasses_count >= 1),
    log_date DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES Users(user_id)
);

-- ============================================================================
-- SAMPLE DATA INSERTION
-- ============================================================================

INSERT INTO Users (user_id, user_name, email, password_hash, gender, age, joined_date, user_status) VALUES
(1, 'Aarav Sharma', 'aarav@fitmate.in', 'hash_aarav_01', 'Male', 21, '2025-01-10', 'Active'),
(2, 'Ananya Gupta', 'ananya@fitmate.in', 'hash_ananya_02', 'Female', 20, '2025-01-18', 'Active'),
(3, 'Rohan Verma', 'rohan@fitmate.in', 'hash_rohan_03', 'Male', 22, '2025-02-04', 'Active'),
(4, 'Arjun Malhotra', 'arjun@fitmate.in', 'hash_arjun_04', 'Male', 23, '2025-02-15', 'Active'),
(5, 'Simran Kaur', 'simran@fitmate.in', 'hash_simran_05', 'Female', 21, '2025-03-01', 'Active'),
(6, 'Aditya Verma', 'aditya@fitmate.in', 'hash_aditya_06', 'Male', 24, '2025-03-19', 'Active'),
(7, 'Neha Bansal', 'neha@fitmate.in', 'hash_neha_07', 'Female', 22, '2025-04-05', 'Active'),
(8, 'Karan Arora', 'karan@fitmate.in', 'hash_karan_08', 'Male', 25, '2025-04-22', 'Active'),
(9, 'Ishita Jain', 'ishita@fitmate.in', 'hash_ishita_09', 'Female', 20, '2025-05-11', 'Active'),
(10, 'Dev Patel', 'dev@fitmate.in', 'hash_dev_10', 'Male', 23, '2025-06-03', 'Active'),
(11, 'Sanya Khanna', 'sanya@fitmate.in', 'hash_sanya_11', 'Female', 21, '2025-06-20', 'Active'),
(12, 'Vikram Singh', 'vikram@fitmate.in', 'hash_vikram_12', 'Male', 26, '2025-07-08', 'Active'),
(13, 'Pooja Yadav', 'pooja@fitmate.in', 'hash_pooja_13', 'Female', 22, '2025-08-14', 'Active'),
(14, 'Manav Joshi', 'manav@fitmate.in', 'hash_manav_14', 'Male', 24, '2025-09-01', 'Inactive'),
(15, 'Tanya Sethi', 'tanya@fitmate.in', 'hash_tanya_15', 'Female', 21, '2025-10-05', 'Active');

INSERT INTO UserGoals (goal_id, user_id, daily_calories, daily_protein, weekly_workouts, daily_water_glasses, goal_type) VALUES
(1, 1, 2400, 160, 5, 10, 'Gain Muscle'),
(2, 2, 1800, 110, 4, 8, 'Lose Weight'),
(3, 3, 2200, 140, 4, 9, 'Maintain Weight'),
(4, 4, 2600, 175, 6, 12, 'Gain Muscle'),
(5, 5, 1900, 120, 4, 8, 'Maintain Weight'),
(6, 6, 2000, 150, 5, 10, 'Lose Weight'),
(7, 7, 1750, 105, 3, 8, 'Lose Weight'),
(8, 8, 2500, 165, 5, 10, 'Gain Muscle'),
(9, 9, 1850, 115, 4, 8, 'Maintain Weight'),
(10, 10, 2100, 145, 4, 9, 'Lose Weight'),
(11, 11, 1950, 125, 4, 8, 'Maintain Weight'),
(12, 12, 2700, 180, 6, 12, 'Gain Muscle'),
(13, 13, 1800, 110, 3, 8, 'Lose Weight'),
(14, 14, 2000, 130, 3, 8, 'Maintain Weight'),
(15, 15, 2050, 135, 5, 9, 'Gain Muscle');

INSERT INTO ExerciseCategories (category_id, category_name, description) VALUES
(1, 'Chest', 'Pectoral and pressing upper-body movements'),
(2, 'Back', 'Pulling movements targeting lats, traps, and rhomboids'),
(3, 'Legs', 'Lower-body compound and isolation exercises'),
(4, 'Shoulders', 'Deltoid pressing, raising, and stability exercises'),
(5, 'Arms', 'Biceps, triceps, and forearm isolation movements'),
(6, 'Core', 'Abdominal, oblique, and trunk stability exercises'),
(7, 'Cardio', 'Aerobic endurance and high-intensity conditioning'),
(8, 'Flexibility', 'Mobility, stretching, and recovery routines');

INSERT INTO Muscles (muscle_id, muscle_name, muscle_group) VALUES
(1, 'Pectoralis Major', 'Chest'),
(2, 'Latissimus Dorsi', 'Back'),
(3, 'Quadriceps', 'Legs'),
(4, 'Hamstrings', 'Legs'),
(5, 'Deltoids', 'Shoulders'),
(6, 'Biceps Brachii', 'Arms'),
(7, 'Triceps Brachii', 'Arms'),
(8, 'Rectus Abdominis', 'Core'),
(9, 'Gluteus Maximus', 'Legs'),
(10, 'Gastrocnemius', 'Legs'),
(11, 'Trapezius', 'Back'),
(12, 'Erector Spinae', 'Back');

INSERT INTO Exercises (exercise_id, exercise_name, category_id, difficulty, calories_per_min, equipment, description) VALUES
(1, 'Barbell Bench Press', 1, 'Intermediate', 7.50, 'Barbell', 'Compound chest press on flat bench'),
(2, 'Push-Ups', 1, 'Beginner', 6.80, 'Bodyweight', 'Classic bodyweight horizontal push'),
(3, 'Incline Dumbbell Press', 1, 'Intermediate', 7.20, 'Dumbbells', 'Upper chest focused dumbbell press'),
(4, 'Pull-Ups', 2, 'Intermediate', 8.20, 'Pull-Up Bar', 'Bodyweight vertical pull for lats'),
(5, 'Barbell Bent-Over Row', 2, 'Intermediate', 7.80, 'Barbell', 'Compound horizontal row for back thickness'),
(6, 'Lat Pulldown', 2, 'Beginner', 6.00, 'Cable Machine', 'Machine vertical pull targeting lats'),
(7, 'Barbell Back Squat', 3, 'Advanced', 9.50, 'Barbell', 'Primary lower-body compound lift'),
(8, 'Walking Lunges', 3, 'Beginner', 8.00, 'Dumbbells', 'Unilateral leg strength and balance exercise'),
(9, 'Romanian Deadlift', 3, 'Intermediate', 8.40, 'Barbell', 'Hip-hinge movement for hamstrings and glutes'),
(10, 'Overhead Shoulder Press', 4, 'Intermediate', 7.00, 'Barbell', 'Standing vertical press for deltoids'),
(11, 'Lateral Raises', 4, 'Beginner', 5.20, 'Dumbbells', 'Isolation raise for lateral deltoids'),
(12, 'Dumbbell Bicep Curl', 5, 'Beginner', 4.80, 'Dumbbells', 'Classic arm flexion isolation'),
(13, 'Tricep Rope Pushdown', 5, 'Beginner', 5.00, 'Cable Machine', 'Cable isolation for triceps'),
(14, 'Plank Hold', 6, 'Beginner', 4.20, 'Bodyweight', 'Isometric core stability exercise'),
(15, 'Hanging Leg Raises', 6, 'Advanced', 6.50, 'Pull-Up Bar', 'Lower abdominal flexion movement'),
(16, 'Treadmill Running', 7, 'Beginner', 11.50, 'Treadmill', 'Steady-state or interval running'),
(17, 'Jump Rope HIIT', 7, 'Intermediate', 12.80, 'Jump Rope', 'High-intensity cardiovascular conditioning'),
(18, 'Stationary Cycling', 7, 'Beginner', 9.20, 'Exercise Bike', 'Low-impact aerobic leg conditioning'),
(19, 'Burpees', 7, 'Advanced', 13.00, 'Bodyweight', 'Full-body explosive metabolic conditioning'),
(20, 'Sun Salutation Flow', 8, 'Beginner', 3.50, 'Yoga Mat', 'Dynamic full-body mobility sequence');

INSERT INTO ExerciseMuscles (exercise_id, muscle_id, role) VALUES
(1, 1, 'Primary'),
(1, 7, 'Secondary'),
(2, 1, 'Primary'),
(2, 7, 'Secondary'),
(3, 1, 'Primary'),
(3, 5, 'Secondary'),
(4, 2, 'Primary'),
(4, 6, 'Secondary'),
(5, 2, 'Primary'),
(5, 11, 'Secondary'),
(6, 2, 'Primary'),
(7, 3, 'Primary'),
(7, 9, 'Secondary'),
(8, 3, 'Primary'),
(8, 9, 'Secondary'),
(9, 4, 'Primary'),
(9, 12, 'Secondary'),
(10, 5, 'Primary'),
(10, 7, 'Secondary'),
(11, 5, 'Primary'),
(12, 6, 'Primary'),
(13, 7, 'Primary'),
(14, 8, 'Primary'),
(15, 8, 'Primary'),
(16, 10, 'Secondary');

INSERT INTO WorkoutPlans (plan_id, user_id, exercise_id, sets, reps, planned_date, plan_status) VALUES
(1, 1, 1, 4, 10, '2026-12-01', 'Completed'),
(2, 1, 4, 4, 8, '2026-12-05', 'Pending'),
(3, 2, 16, 1, 20, '2026-12-04', 'Pending'),
(4, 3, 7, 4, 8, '2026-12-02', 'Completed'),
(5, 4, 10, 3, 12, '2026-12-06', 'Pending'),
(6, 5, 14, 3, 60, '2026-12-03', 'Completed'),
(7, 6, 17, 5, 30, '2026-12-03', 'Pending'),
(8, 7, 20, 2, 10, '2026-12-01', 'Skipped'),
(9, 8, 5, 4, 10, '2026-12-07', 'Pending'),
(10, 9, 12, 3, 15, '2026-12-08', 'Completed'),
(11, 10, 19, 4, 15, '2026-12-02', 'Pending'),
(12, 11, 8, 3, 12, '2026-12-09', 'Completed'),
(13, 12, 9, 4, 10, '2026-12-08', 'Pending'),
(14, 13, 18, 1, 30, '2026-12-06', 'Skipped'),
(15, 15, 3, 3, 12, '2026-12-10', 'Completed');

INSERT INTO WorkoutLogs (log_id, user_id, exercise_id, duration_min, calories_burned, intensity, workout_date, notes) VALUES
(1, 1, 1, 35, 262.50, 'High', '2026-12-01', 'New bench PR'),
(2, 1, 4, 25, 205.00, 'High', '2026-12-02', 'Strict form pull-ups'),
(3, 2, 16, 30, 345.00, 'Moderate', '2026-12-02', 'Morning 5K pace'),
(4, 2, 14, 15, 63.00, 'Low', '2026-12-03', 'Core finisher'),
(5, 3, 7, 40, 380.00, 'High', '2026-12-02', 'Heavy squat session'),
(6, 3, 10, 25, 175.00, 'Moderate', '2026-12-04', 'Shoulder hypertrophy'),
(7, 4, 5, 35, 273.00, 'High', '2026-12-03', 'Back thickness work'),
(8, 4, 12, 20, 96.00, 'Low', '2026-12-04', 'Arm pump'),
(9, 5, 14, 20, 84.00, 'Moderate', '2026-12-03', 'Plank intervals'),
(10, 5, 18, 35, 322.00, 'Moderate', '2026-12-05', 'Cycling endurance'),
(11, 6, 17, 20, 256.00, 'High', '2026-12-04', 'Jump rope HIIT'),
(12, 7, 2, 20, 136.00, 'Low', '2026-12-04', 'Home bodyweight session'),
(13, 8, 9, 30, 252.00, 'High', '2026-12-05', 'Posterior chain'),
(14, 9, 12, 25, 120.00, 'Moderate', '2026-12-06', 'Bicep superset'),
(15, 10, 19, 15, 195.00, 'High', '2026-12-06', 'Metabolic finisher'),
(16, 11, 8, 30, 240.00, 'Moderate', '2026-12-07', 'Lunges across turf'),
(17, 12, 1, 40, 300.00, 'High', '2026-12-07', 'Chest volume day'),
(18, 12, 3, 30, 216.00, 'Moderate', '2026-12-08', 'Incline dumbbell press'),
(19, 13, 18, 40, 368.00, 'Moderate', '2026-12-08', 'Steady cardio'),
(20, 15, 3, 25, 180.00, 'Moderate', '2026-12-09', 'Upper chest focus');

INSERT INTO Meals (meal_id, user_id, meal_name, meal_type, calories, protein_g, carbs_g, fat_g, meal_date) VALUES
(1, 1, 'Oats & Whey Protein Shake', 'Breakfast', 450, 35.00, 55.00, 8.00, '2026-12-08'),
(2, 1, 'Grilled Chicken & Brown Rice', 'Lunch', 650, 48.00, 70.00, 14.00, '2026-12-08'),
(3, 2, 'Greek Yogurt Berry Bowl', 'Breakfast', 320, 22.00, 38.00, 6.00, '2026-12-08'),
(4, 2, 'Paneer Tikka Salad', 'Dinner', 480, 30.00, 22.00, 26.00, '2026-12-08'),
(5, 3, 'Egg White Omelette & Toast', 'Breakfast', 390, 28.00, 40.00, 10.00, '2026-12-08'),
(6, 3, 'Salmon & Quinoa Bowl', 'Dinner', 610, 42.00, 50.00, 22.00, '2026-12-08'),
(7, 4, 'Peanut Butter Banana Smoothie', 'Snack', 420, 18.00, 52.00, 16.00, '2026-12-09'),
(8, 4, 'Chicken Biryani High-Protein', 'Lunch', 740, 45.00, 82.00, 24.00, '2026-12-09'),
(9, 5, 'Sprouts Chaat & Boiled Eggs', 'Breakfast', 340, 24.00, 34.00, 9.00, '2026-12-09'),
(10, 6, 'Tofu Stir Fry & Noodles', 'Dinner', 530, 28.00, 64.00, 15.00, '2026-12-09'),
(11, 7, 'Avocado Wholegrain Toast', 'Breakfast', 360, 12.00, 36.00, 18.00, '2026-12-09'),
(12, 8, 'Mutton Keema & Roti', 'Lunch', 680, 46.00, 56.00, 28.00, '2026-12-09'),
(13, 9, 'Roasted Makhana & Almonds', 'Snack', 240, 8.00, 24.00, 12.00, '2026-12-10'),
(14, 10, 'Dal Tadka, Jeera Rice & Curd', 'Lunch', 560, 20.00, 84.00, 14.00, '2026-12-10'),
(15, 11, 'Protein Pancakes', 'Breakfast', 410, 30.00, 48.00, 9.00, '2026-12-10'),
(16, 12, 'Steak & Mashed Potatoes', 'Dinner', 790, 54.00, 58.00, 34.00, '2026-12-10'),
(17, 13, 'Vegetable Khichdi & Ghee', 'Dinner', 430, 14.00, 68.00, 11.00, '2026-12-10'),
(18, 15, 'Chicken Wrap & Hummus', 'Lunch', 520, 36.00, 48.00, 18.00, '2026-12-10');

INSERT INTO WaterLogs (water_id, user_id, glasses_count, log_date) VALUES
(1, 1, 9, '2026-12-08'),
(2, 2, 8, '2026-12-08'),
(3, 3, 7, '2026-12-08'),
(4, 4, 11, '2026-12-09'),
(5, 5, 8, '2026-12-09'),
(6, 6, 9, '2026-12-09'),
(7, 7, 6, '2026-12-09'),
(8, 8, 10, '2026-12-09'),
(9, 9, 8, '2026-12-10'),
(10, 10, 9, '2026-12-10'),
(11, 11, 7, '2026-12-10'),
(12, 12, 12, '2026-12-10'),
(13, 13, 8, '2026-12-10'),
(14, 15, 9, '2026-12-10');
