// p2.js - Profile Setup Page
// This collects user's physical details and calculates maintenance calories
// Updated to use Supabase instead of Firebase

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Initialize Supabase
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

  const heightInput = document.getElementById("height");
  const weightInput = document.getElementById("weight");
  const ageInput = document.getElementById("age");
  const trainerEmailInput = document.getElementById("trainerEmail");
  const errorMsg = document.getElementById("trainerEmailError");

  const genderButtons = document.querySelectorAll(".gender_button");
  const activityButtons = document.querySelectorAll(".activity_button");

  let selectedGender = "";
  let selectedActivity = "";

  // Gender selection
  genderButtons.forEach(button => {
    button.addEventListener("click", e => {
      genderButtons.forEach(b => b.classList.remove("selected"));
      e.target.classList.add("selected");

      if (e.target.classList.contains("opt1")) {
        selectedGender = "male";
      } else if (e.target.classList.contains("opt2")) {
        selectedGender = "female";
      }
    });
  });

  // Activity level selection
  const activityMap = {
    lightly: "lightly active",
    moderately: "moderately active",
    active: "active",
    super: "super active"
  };

  activityButtons.forEach(button => {
    button.addEventListener("click", e => {
      activityButtons.forEach(b => b.classList.remove("selected"));
      e.target.classList.add("selected");

      for (let key in activityMap) {
        if (e.target.classList.contains(key)) {
          selectedActivity = activityMap[key];
        }
      }
    });
  });

  // Form submission
  document.getElementById("Client-physical-details").addEventListener("submit", async function (e) {
    e.preventDefault();

    if (!ageInput.value.trim()) return showToast("Please enter your age.");
    if (!heightInput.value.trim()) return showToast("Please enter your height.");
    if (!weightInput.value.trim()) return showToast("Please enter your weight.");

    const age = Number(ageInput.value);
    const height = Number(heightInput.value);
    const weight = Number(weightInput.value);

    // Validation
    if (isNaN(age) || age < 10 || age > 120) return showToast("Please enter an age between 10–120.");
    if (isNaN(height) || height < 50 || height > 272) return showToast("Please enter a height between 50–272 cm.");
    if (isNaN(weight) || weight < 10 || weight > 635) return showToast("Please enter a weight between 10–635 kg.");
    if (!selectedGender) return showToast("Please select a gender.");
    if (!selectedActivity) return showToast("Please select an activity level.");

    // Calculate BMR using Mifflin-St Jeor equation
    let bmr = selectedGender === "male"
      ? (10 * weight) + (6.25 * height) - (5 * age) + 5
      : (10 * weight) + (6.25 * height) - (5 * age) - 161;

    // Apply activity multiplier
    let multiplier = {
      "lightly active": 1.375,
      "moderately active": 1.55,
      "active": 1.725,
      "super active": 1.9
    }[selectedActivity];

    let maintenanceCalories = Math.round(bmr * multiplier);

    // Get trainer email if provided
    const trainerEmail = trainerEmailInput.value.trim() || null;

    try {
      // Save to Supabase database
      const { data, error } = await supabase
        .from('user_profiles')
        .insert([
          {
            user_id: session.user.id,
            age: age,
            height: height,
            weight: weight,
            gender: selectedGender,
            activity_level: selectedActivity,
            maintenance_calories: maintenanceCalories,
            trainer_email: trainerEmail
          }
        ])
        .select()
        .single();

      if (error) throw error;

      showToast("Profile saved! Redirecting to goal setup...", "#2a9d8f");

      // Redirect to goal setting page after 1 second
      setTimeout(() => {
        window.location.href = 'mg.html';
      }, 1000);

    } catch (error) {
      console.error('Error saving profile:', error);
      showToast("Error saving profile: " + error.message);
    }
  });

  // Real-time email validation (optional feature)
  trainerEmailInput.addEventListener("input", () => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!trainerEmailInput.value.trim()) {
      errorMsg.textContent = "";
      trainerEmailInput.style.borderColor = "#ccc";
      return;
    }

    if (!emailRegex.test(trainerEmailInput.value.trim())) {
      trainerEmailInput.style.borderColor = "red";
      errorMsg.textContent = "Please enter a valid email address.";
    } else {
      trainerEmailInput.style.borderColor = "green";
      errorMsg.textContent = "";
    }
  });

  // Toast notification helper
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
};
