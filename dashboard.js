// dashboard.js - Main dashboard with stats and charts
// Shows user's progress and provides overview of their calorie tracking

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

let currentUser = null;
let userProfile = null;

// Initialize dashboard
async function init() {
  // Check auth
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
    alert('Please complete your profile setup first');
    window.location.href = 'p2.html';
    return;
  }

  userProfile = profile;

  // Display user info
  document.getElementById('user-email').textContent = currentUser.email.split('@')[0];

  // Load dashboard data
  await loadDashboardStats();
  await loadWeeklyChart();
  await loadRecentMeals();

  // Setup logout
  document.getElementById('logout-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    await supabase.auth.signOut();
    window.location.href = 'index.html';
  });
}

// Load main stats
async function loadDashboardStats() {
  const today = new Date().toISOString().split('T')[0];

  // Get today's log
  const { data: todayLog } = await supabase
    .from('daily_logs')
    .select('*')
    .eq('user_id', currentUser.id)
    .eq('log_date', today)
    .maybeSingle();

  const todayCalories = todayLog ? todayLog.total_calories : 0;
  const targetCalories = userProfile.target_calories || userProfile.maintenance_calories;

  document.getElementById('today-calories').textContent = Math.round(todayCalories);
  document.getElementById('target-calories').textContent = targetCalories;

  // Current weight and goal
  document.getElementById('current-weight').textContent = userProfile.weight;
  document.getElementById('goal-weight').textContent = userProfile.goal_weight || userProfile.weight;

  // Goal type
  const goalText = userProfile.goal_type ? userProfile.goal_type.toUpperCase() : 'MAINTAIN';
  document.getElementById('goal-type').textContent = goalText;

  // Days tracked
  const { data: logs } = await supabase
    .from('daily_logs')
    .select('log_date')
    .eq('user_id', currentUser.id);

  document.getElementById('days-tracked').textContent = logs ? logs.length : 0;

  // Motivational message based on progress
  const progress = (todayCalories / targetCalories) * 100;
  let message = "Keep up the great work tracking your nutrition!";

  if (progress < 50) {
    message = "You're doing great! Keep logging your meals.";
  } else if (progress > 100 && progress < 120) {
    message = "You've exceeded your target today - that's okay, get back on track tomorrow!";
  } else if (progress >= 120) {
    message = "Calories are quite high today. Consider lighter meals for the rest of the day.";
  } else if (progress >= 80 && progress <= 100) {
    message = "Perfect! You're right on track with your goals!";
  }

  document.getElementById('motivational-message').textContent = message;
}

// Load weekly chart
async function loadWeeklyChart() {
  // Get last 7 days of data
  const dates = [];
  const calories = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

    // Get log for this date
    const { data: log } = await supabase
      .from('daily_logs')
      .select('total_calories')
      .eq('user_id', currentUser.id)
      .eq('log_date', dateStr)
      .maybeSingle();

    calories.push(log ? log.total_calories : 0);
  }

  // Create chart
  const ctx = document.getElementById('weekly-chart').getContext('2d');
  const targetCals = userProfile.target_calories || userProfile.maintenance_calories;

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: dates,
      datasets: [
        {
          label: 'Calories Consumed',
          data: calories,
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          tension: 0.4,
          fill: true
        },
        {
          label: 'Target',
          data: Array(7).fill(targetCals),
          borderColor: '#ff5e57',
          borderDash: [5, 5],
          pointRadius: 0,
          tension: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'bottom'
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Calories'
          }
        }
      }
    }
  });
}

// Load recent meals
async function loadRecentMeals() {
  const { data: meals, error } = await supabase
    .from('meals')
    .select('*')
    .eq('user_id', currentUser.id)
    .order('logged_at', { ascending: false })
    .limit(5);

  const container = document.getElementById('recent-meals');

  if (!meals || meals.length === 0) {
    container.innerHTML = '<p>No meals logged yet. <a href="calorielog.html">Start logging now!</a></p>';
    return;
  }

  container.innerHTML = '';

  meals.forEach(meal => {
    const mealDiv = document.createElement('div');
    mealDiv.className = 'meal-item';

    const date = new Date(meal.logged_at);
    const timeStr = date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    mealDiv.innerHTML = `
      <div class="meal-info">
        <h4>${meal.food_name} (${meal.grams}g)</h4>
        <p>${timeStr} - P: ${meal.protein.toFixed(1)}g | F: ${meal.fat.toFixed(1)}g | C: ${meal.carbs.toFixed(1)}g</p>
      </div>
      <div class="meal-calories">${Math.round(meal.calories)} kcal</div>
    `;

    container.appendChild(mealDiv);
  });
}

// Initialize when page loads
init();
