// mg.js - Goal Setting Page
// User selects their fitness goal (lose/maintain/gain weight)
// Updated to work with Supabase

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

window.onload = async function () {
  // Check if user is logged in
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    window.location.href = 'index.html';
    return;
  }

  // Get user profile from database
  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('user_id', session.user.id)
    .maybeSingle();

  if (error || !profile) {
    console.error('Error loading profile:', error);
    alert('Please complete your profile setup first');
    window.location.href = 'p2.html';
    return;
  }

  const calorieInfoDiv = document.getElementById("calorie-info");
  const goalButtons = document.querySelectorAll(".goal-btn");
  const goalWeightSection = document.getElementById("goal-weight-section");
  const goalWeightInput = document.getElementById("goalWeight");
  const nextBtn = document.getElementById("nextBtn");
  const errorMsg = document.getElementById("goal-error");
  const resultsDiv = document.getElementById("results");
  const goNextPageBtn = document.getElementById("goNextPageBtn");

  const maintenanceCalories = profile.maintenance_calories;
  const currentWeight = profile.weight;

  // Show maintenance calories
  calorieInfoDiv.innerHTML = `
    <h3>Your Maintenance Calories: <b>${maintenanceCalories} kcal</b></h3>
  `;

  let selectedGoal = null;

  // Handle goal button clicks
  goalButtons.forEach(button => {
    button.addEventListener("click", async (e) => {
      selectedGoal = e.target.dataset.goal;

      // Highlight selected button
      goalButtons.forEach(b => b.style.backgroundColor = '');
      e.target.style.backgroundColor = '#2a9d8f';

      if (selectedGoal === "maintain") {
        // For maintain goal, show results immediately
        await showResults(currentWeight, currentWeight, maintenanceCalories, maintenanceCalories, "maintain");
        goalWeightSection.style.display = "none";
      } else {
        // Show goal weight input section
        goalWeightSection.style.display = "block";
        resultsDiv.style.display = "none";
      }
    });
  });

  // Enable Next button only when input changes
  goalWeightInput.addEventListener("input", () => {
    nextBtn.disabled = !goalWeightInput.value.trim();
  });

  // Handle Next button
  nextBtn.addEventListener("click", async () => {
    const goalWeight = Number(goalWeightInput.value);
    errorMsg.textContent = "";

    // Validation
    if (!goalWeight || goalWeight <= 0) {
      errorMsg.textContent = "Please enter a valid goal weight.";
      return;
    }
    if (goalWeight === currentWeight) {
      errorMsg.textContent = "Goal weight must be different from your current weight.";
      return;
    }
    if (selectedGoal === "lose" && goalWeight >= currentWeight) {
      errorMsg.textContent = "For weight loss, goal weight must be lower than current weight.";
      return;
    }
    if (selectedGoal === "gain" && goalWeight <= currentWeight) {
      errorMsg.textContent = "For weight gain, goal weight must be higher than current weight.";
      return;
    }

    let adjustedCalories = maintenanceCalories;
    let weeks = 0;

    // Calculate adjusted calories and estimated time
    if (selectedGoal === "lose") {
      adjustedCalories = maintenanceCalories - 500; // 500 calorie deficit
      weeks = Math.ceil((currentWeight - goalWeight) / 0.45); // Lose ~0.45kg per week
    } else if (selectedGoal === "gain") {
      adjustedCalories = maintenanceCalories + 500; // 500 calorie surplus
      weeks = Math.ceil((goalWeight - currentWeight) / 0.45); // Gain ~0.45kg per week
    }

    // Show results
    await showResults(currentWeight, goalWeight, maintenanceCalories, adjustedCalories, selectedGoal, weeks);
  });

  // Show results and save to database
  async function showResults(current, goal, maintenance, adjusted, goalType, weeks = 0) {
    resultsDiv.style.display = "block";
    resultsDiv.innerHTML = `
      <h3>🎯 Your Plan</h3>
      <p><b>Goal:</b> ${goalType.toUpperCase()}</p>
      <p><b>Current Weight:</b> ${current} kg</p>
      <p><b>Goal Weight:</b> ${goal} kg</p>
      <p><b>Maintenance Calories:</b> ${maintenance} kcal/day</p>
      <p><b>Target Calories:</b> ${adjusted} kcal/day</p>
      ${goalType !== "maintain" ? `<p><b>Estimated Duration:</b> ~${weeks} weeks</p>` : ""}
    `;

    // Save goal to database
    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          goal_type: goalType,
          goal_weight: goal,
          target_calories: adjusted,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', session.user.id);

      if (error) throw error;

      console.log('Goal saved successfully!');
    } catch (error) {
      console.error('Error saving goal:', error);
      alert('Error saving goal: ' + error.message);
    }
  }

  // Redirect to calorie logging page
  goNextPageBtn.addEventListener("click", () => {
    window.location.href = "calorielog.html";
  });
};
