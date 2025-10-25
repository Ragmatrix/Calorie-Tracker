window.onload = function () {
  const calorieInfoDiv = document.getElementById("calorie-info");
  const goalButtons = document.querySelectorAll(".goal-btn");
  const goalWeightSection = document.getElementById("goal-weight-section");
  const goalWeightInput = document.getElementById("goalWeight");
  const nextBtn = document.getElementById("nextBtn");
  const errorMsg = document.getElementById("goal-error");
  const resultsDiv = document.getElementById("results");

  const maintenanceCalories = Number(localStorage.getItem("maintenanceCalories"));
  const currentWeight = Number(localStorage.getItem("orgWeight"));

  // Show maintenance calories
  calorieInfoDiv.innerHTML = `
    <h3>Your Maintenance Calories: <b>${maintenanceCalories} kcal</b></h3>
  `;

  let selectedGoal = null;

  // Handle goal button clicks
  goalButtons.forEach(button => {
    button.addEventListener("click", e => {
      selectedGoal = e.target.dataset.goal;
      localStorage.setItem("selectedGoal", selectedGoal);

      if (selectedGoal === "maintain") {
        showResults(currentWeight, currentWeight, maintenanceCalories, maintenanceCalories, "Maintain");
      } else {
        goalWeightSection.style.display = "block";
      }
    });
  });

  // Enable Next only when input changes
  goalWeightInput.addEventListener("input", () => {
    nextBtn.disabled = !goalWeightInput.value.trim();
  });

  // Handle Next button
  nextBtn.addEventListener("click", () => {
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

    // Save goal weight
    localStorage.setItem("goalWeight", goalWeight);

    let adjustedCalories = maintenanceCalories;
    let weeks = 0;

    if (selectedGoal === "lose") {
      adjustedCalories = maintenanceCalories - 500;
      weeks = Math.ceil((currentWeight - goalWeight) / 0.45);
    } else if (selectedGoal === "gain") {
      adjustedCalories = maintenanceCalories + 500;
      weeks = Math.ceil((goalWeight - currentWeight) / 0.45);
    }

    // Show results
    showResults(currentWeight, goalWeight, maintenanceCalories, adjustedCalories, selectedGoal, weeks);
  });

  function showResults(current, goal, maintenance, adjusted, goalType, weeks = 0) {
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
  }
  // Redirect button
const goNextPageBtn = document.getElementById("goNextPageBtn");
goNextPageBtn.addEventListener("click", () => {
  window.location.href = "../p.2/calorielog.html"; // change to your next page
});

};
