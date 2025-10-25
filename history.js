// history.js - View past meals and daily logs
// Shows complete history with filtering options

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

let currentUser = null;
let userProfile = null;

// Initialize history page
async function init() {
  // Check auth
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  currentUser = session.user;

  // Load user profile
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', currentUser.id)
    .maybeSingle();

  userProfile = profile;

  // Set default dates (last 30 days)
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  document.getElementById('start-date').valueAsDate = thirtyDaysAgo;
  document.getElementById('end-date').valueAsDate = today;

  // Load initial history
  await loadHistory();

  // Setup event listeners
  document.getElementById('filter-btn').addEventListener('click', loadHistory);
  document.getElementById('reset-btn').addEventListener('click', resetFilters);

  document.getElementById('logout-btn').addEventListener('click', async (e) => {
    e.preventDefault();
    await supabase.auth.signOut();
    window.location.href = 'index.html';
  });
}

// Load history data
async function loadHistory() {
  const startDate = document.getElementById('start-date').value;
  const endDate = document.getElementById('end-date').value;

  if (!startDate || !endDate) {
    alert('Please select both start and end dates');
    return;
  }

  try {
    // Get daily logs for date range
    const { data: logs, error } = await supabase
      .from('daily_logs')
      .select('*')
      .eq('user_id', currentUser.id)
      .gte('log_date', startDate)
      .lte('log_date', endDate)
      .order('log_date', { ascending: false });

    if (error) throw error;

    displayHistory(logs);

  } catch (error) {
    console.error('Error loading history:', error);
    document.getElementById('daily-logs').innerHTML = '<p>Error loading history</p>';
  }
}

// Display history
async function displayHistory(logs) {
  const container = document.getElementById('daily-logs');

  if (!logs || logs.length === 0) {
    container.innerHTML = '<p class="no-meals">No data found for this date range.</p>';
    return;
  }

  container.innerHTML = '';

  // Create a log entry for each day
  for (const log of logs) {
    const logDiv = document.createElement('div');
    logDiv.className = 'log-day';

    const date = new Date(log.log_date + 'T00:00:00');
    const dateStr = date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const targetCals = userProfile.target_calories || userProfile.maintenance_calories;
    const percentage = ((log.total_calories / targetCals) * 100).toFixed(0);
    const statusColor = log.total_calories > targetCals ? '#ff5e57' : '#2a9d8f';

    logDiv.innerHTML = `
      <div class="log-header" onclick="toggleDetails(this)">
        <h3>${dateStr}</h3>
        <div class="log-summary">
          <span style="color: ${statusColor}"><strong>${Math.round(log.total_calories)}</strong> kcal (${percentage}%)</span>
          <span>▼</span>
        </div>
      </div>
      <div class="log-details">
        <div class="day-totals">
          <div class="total-item">
            <h4>Calories</h4>
            <p>${Math.round(log.total_calories)}</p>
          </div>
          <div class="total-item">
            <h4>Protein</h4>
            <p>${log.total_protein.toFixed(1)}g</p>
          </div>
          <div class="total-item">
            <h4>Fat</h4>
            <p>${log.total_fat.toFixed(1)}g</p>
          </div>
          <div class="total-item">
            <h4>Carbs</h4>
            <p>${log.total_carbs.toFixed(1)}g</p>
          </div>
        </div>
        <h4 style="margin-top: 20px; margin-bottom: 10px;">Meals:</h4>
        <ul class="meals-list" id="meals-${log.log_date}">
          <li>Loading meals...</li>
        </ul>
      </div>
    `;

    container.appendChild(logDiv);

    // Load meals for this day (in background)
    loadMealsForDay(log.log_date);
  }
}

// Load meals for a specific day
async function loadMealsForDay(date) {
  try {
    const { data: meals, error } = await supabase
      .from('meals')
      .select('*')
      .eq('user_id', currentUser.id)
      .eq('meal_date', date)
      .order('logged_at', { ascending: true });

    if (error) throw error;

    const mealsList = document.getElementById(`meals-${date}`);

    if (!meals || meals.length === 0) {
      mealsList.innerHTML = '<li class="no-meals">No meals logged this day</li>';
      return;
    }

    mealsList.innerHTML = '';

    meals.forEach(meal => {
      const time = new Date(meal.logged_at).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });

      const li = document.createElement('li');
      li.className = 'meal-entry';
      li.innerHTML = `
        <div>
          <div class="meal-name">${time} - ${meal.food_name} (${meal.grams}g)</div>
          <div class="meal-macros">P: ${meal.protein.toFixed(1)}g | F: ${meal.fat.toFixed(1)}g | C: ${meal.carbs.toFixed(1)}g</div>
        </div>
        <div class="meal-cal">${Math.round(meal.calories)} kcal</div>
      `;
      mealsList.appendChild(li);
    });

  } catch (error) {
    console.error('Error loading meals for day:', error);
  }
}

// Toggle details visibility
window.toggleDetails = function(header) {
  const details = header.nextElementSibling;
  const arrow = header.querySelector('span:last-child');

  if (details.classList.contains('open')) {
    details.classList.remove('open');
    arrow.textContent = '▼';
  } else {
    details.classList.add('open');
    arrow.textContent = '▲';
  }
};

// Reset filters
function resetFilters() {
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  document.getElementById('start-date').valueAsDate = thirtyDaysAgo;
  document.getElementById('end-date').valueAsDate = today;

  loadHistory();
}

// Initialize
init();
