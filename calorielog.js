// calorielog.js - Main meal logging functionality
// This is where users add their meals and track calories
// Completely rewritten to use Supabase instead of Firebase

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Nutritionix API credentials (for food data)
const NUTRITIONIX_APP_ID = "4c744e35";
const NUTRITIONIX_API_KEY = "ad80a3a478b7ee48214bd07afd238657";

// UI Elements
const caloriesTodayEl = document.getElementById("calories-today");
const targetCaloriesEl = document.getElementById("target-calories");
const calorieProgress = document.getElementById("calorie-progress");
const mealsList = document.getElementById("meals");
const form = document.querySelector(".food-form");
const searchBtn = form.querySelector(".searchBtn");
const foodInput = form.querySelector(".food-input");
const gramsInput = form.querySelector(".grams-input");

// App state
let totalCalories = 0;
let meals = [];
let userProfile = null;
let currentUser = null;

// Toast helper function
function showToast(message, color = "#ff5e57") {
  Toastify({
    text: message,
    duration: 3000,
    gravity: "top",
    position: "right",
    backgroundColor: color,
    stopOnFocus: true,
  }).showToast();
}

// Initialize app
async function init() {
  // Check if user is logged in
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  currentUser = session.user;

  // Load user profile
  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', currentUser.id)
    .maybeSingle();

  if (error || !profile) {
    console.error('Error loading profile:', error);
    alert('Please complete your profile setup first');
    window.location.href = 'p2.html';
    return;
  }

  userProfile = profile;

  // Set up UI with user's target calories
  const targetCals = profile.target_calories || profile.maintenance_calories;
  targetCaloriesEl.textContent = targetCals;
  calorieProgress.max = targetCals;

  // Load today's meals
  await loadMeals();
}

// Load meals from database
async function loadMeals() {
  try {
    const today = new Date().toISOString().split('T')[0]; // Get today's date in YYYY-MM-DD format

    const { data, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', currentUser.id)
      .eq('meal_date', today)
      .order('logged_at', { ascending: true });

    if (error) throw error;

    meals = data || [];
    totalCalories = 0;

    // Calculate total calories
    meals.forEach(meal => {
      totalCalories += meal.calories;
    });

    updateUI();

  } catch (error) {
    console.error('Error loading meals:', error);
    showToast('Error loading meals');
  }
}

// Update the UI with current meals
function updateUI() {
  caloriesTodayEl.textContent = totalCalories.toFixed(0);
  calorieProgress.value = totalCalories;

  mealsList.innerHTML = "";

  meals.forEach((meal) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${meal.food_name} (${meal.grams}g)</strong><br>
      ${meal.calories.toFixed(0)} kcal
      | P: ${meal.protein.toFixed(1)}g
      | F: ${meal.fat.toFixed(1)}g
      | C: ${meal.carbs.toFixed(1)}g
      <span class="meal-actions">
        <span class="edit-btn" data-id="${meal.id}" title="Edit">✏️</span>
        <span class="delete-btn" data-id="${meal.id}" title="Delete">🗑️</span>
      </span>
    `;
    mealsList.appendChild(li);

    // Delete button handler
    li.querySelector(".delete-btn").addEventListener("click", async () => {
      if (!confirm(`Are you sure you want to delete ${meal.food_name}?`)) return;
      await deleteMeal(meal.id);
    });

    // Edit button handler
    li.querySelector(".edit-btn").addEventListener("click", () => {
      const newGrams = prompt(`Edit grams for ${meal.food_name}:`, meal.grams);
      const gramsNum = parseFloat(newGrams);
      if (!newGrams || isNaN(gramsNum) || gramsNum < 1 || gramsNum > 2000) {
        return showToast("Invalid input. Must be 1–2000 grams.");
      }
      editMeal(meal.id, meal.food_name, gramsNum);
    });
  });

  // Color progress bar based on calorie target
  const targetCals = userProfile.target_calories || userProfile.maintenance_calories;
  if (totalCalories > targetCals) {
    calorieProgress.style.backgroundColor = "#ff5e57";

    // Check if we should notify trainer
    if (userProfile.trainer_email) {
      // TODO: Implement email notification if needed
      console.log('Calorie limit exceeded - trainer notification needed');
    }
  } else {
    calorieProgress.style.backgroundColor = "#2a9d8f";
  }
}

// Add a new meal
async function addMeal(foodName, grams) {
  try {
    showToast("Fetching nutrition data...", "#2a9d8f");

    // Fetch nutrition data from Nutritionix API
    const response = await fetch("https://trackapi.nutritionix.com/v2/natural/nutrients", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-app-id": NUTRITIONIX_APP_ID,
        "x-app-key": NUTRITIONIX_API_KEY
      },
      body: JSON.stringify({ query: `${grams}g ${foodName}` })
    });

    if (!response.ok) {
      throw new Error("Could not find that food. Try being more specific.");
    }

    const data = await response.json();
    const food = data.foods[0];

    // Save meal to database
    const { data: newMeal, error } = await supabase
      .from('meals')
      .insert([
        {
          user_id: currentUser.id,
          food_name: foodName,
          grams: grams,
          calories: food.nf_calories,
          protein: food.nf_protein,
          fat: food.nf_total_fat,
          carbs: food.nf_total_carbohydrate,
          meal_date: new Date().toISOString().split('T')[0]
        }
      ])
      .select()
      .single();

    if (error) throw error;

    // Add to local array and update UI
    meals.push(newMeal);
    totalCalories += newMeal.calories;

    updateUI();
    showToast("Meal added successfully!", "#2a9d8f");

    // Clear form
    foodInput.value = "";
    gramsInput.value = "";

    // Update daily log
    await updateDailyLog();

  } catch (error) {
    console.error('Error adding meal:', error);
    showToast(error.message || "Failed to add meal");
  }
}

// Delete a meal
async function deleteMeal(mealId) {
  try {
    const { error } = await supabase
      .from('meals')
      .delete()
      .eq('id', mealId);

    if (error) throw error;

    // Remove from local array
    const mealIndex = meals.findIndex(m => m.id === mealId);
    if (mealIndex !== -1) {
      totalCalories -= meals[mealIndex].calories;
      meals.splice(mealIndex, 1);
    }

    updateUI();
    showToast("Meal deleted successfully!", "#ff5e57");

    // Update daily log
    await updateDailyLog();

  } catch (error) {
    console.error('Error deleting meal:', error);
    showToast("Could not delete meal");
  }
}

// Edit a meal
async function editMeal(mealId, foodName, newGrams) {
  try {
    showToast("Updating meal...", "#2a9d8f");

    // Fetch new nutrition data
    const response = await fetch("https://trackapi.nutritionix.com/v2/natural/nutrients", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-app-id": NUTRITIONIX_APP_ID,
        "x-app-key": NUTRITIONIX_API_KEY
      },
      body: JSON.stringify({ query: `${newGrams}g ${foodName}` })
    });

    const data = await response.json();
    const food = data.foods[0];

    // Update in database
    const { error } = await supabase
      .from('meals')
      .update({
        grams: newGrams,
        calories: food.nf_calories,
        protein: food.nf_protein,
        fat: food.nf_total_fat,
        carbs: food.nf_total_carbohydrate
      })
      .eq('id', mealId);

    if (error) throw error;

    // Update local array
    const mealIndex = meals.findIndex(m => m.id === mealId);
    if (mealIndex !== -1) {
      totalCalories -= meals[mealIndex].calories;
      meals[mealIndex].grams = newGrams;
      meals[mealIndex].calories = food.nf_calories;
      meals[mealIndex].protein = food.nf_protein;
      meals[mealIndex].fat = food.nf_total_fat;
      meals[mealIndex].carbs = food.nf_total_carbohydrate;
      totalCalories += meals[mealIndex].calories;
    }

    updateUI();
    showToast("Meal updated successfully!", "#2a9d8f");

    // Update daily log
    await updateDailyLog();

  } catch (error) {
    console.error('Error updating meal:', error);
    showToast("Failed to update meal");
  }
}

// Update or create daily log
async function updateDailyLog() {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Calculate totals
    let totalProtein = 0, totalFat = 0, totalCarbs = 0;
    meals.forEach(meal => {
      totalProtein += meal.protein;
      totalFat += meal.fat;
      totalCarbs += meal.carbs;
    });

    // Upsert daily log (insert or update if exists)
    const { error } = await supabase
      .from('daily_logs')
      .upsert([
        {
          user_id: currentUser.id,
          log_date: today,
          total_calories: totalCalories,
          total_protein: totalProtein,
          total_fat: totalFat,
          total_carbs: totalCarbs
        }
      ], { onConflict: 'user_id,log_date' });

    if (error) throw error;

  } catch (error) {
    console.error('Error updating daily log:', error);
  }
}

// Event listener for Add Meal button
searchBtn.addEventListener("click", async () => {
  const foodName = foodInput.value.trim();
  const grams = parseFloat(gramsInput.value.trim());

  if (!foodName || isNaN(grams) || grams < 1 || grams > 2000) {
    showToast("Enter valid food and grams (1–2000).");
    return;
  }

  await addMeal(foodName, grams);
});

// Logout functionality
document.addEventListener('DOMContentLoaded', () => {
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      await supabase.auth.signOut();
      window.location.href = 'index.html';
    });
  }
});

// Initialize when page loads
init();
