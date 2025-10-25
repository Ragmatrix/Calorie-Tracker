window.onload = function () {
  const heightInput = document.getElementById("height");
  const weightInput = document.getElementById("weight");
  const ageInput = document.getElementById("age");
  const trainerEmailInput = document.getElementById("trainerEmail"); // ✅ define trainer email input
  const errorMsg = document.getElementById("trainerEmailError"); // ✅ error message element

  const genderButtons = document.querySelectorAll(".gender_button");
  const activityButtons = document.querySelectorAll(".activity_button");

  let selectedGender = "";
  let selectedActivity = "";

  // --- Gender selection ---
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

  // --- Activity selection ---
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

  // --- Form submission ---
  document.getElementById("Client-physical-details").addEventListener("submit", function (e) {
    e.preventDefault();

    if (!ageInput.value.trim()) return showToast("Please enter your age.");
    if (!heightInput.value.trim()) return showToast("Please enter your height.");
    if (!weightInput.value.trim()) return showToast("Please enter your weight.");

    const age = Number(ageInput.value);
    const height = Number(heightInput.value);
    const weight = Number(weightInput.value);

    if (isNaN(age) || age < 10 || age > 120) return showToast("Please enter an age between 10–120.");
    if (isNaN(height) || height < 50 || height > 272) return showToast("Please enter a height between 50–272 cm.");
    if (isNaN(weight) || weight < 10 || weight > 635) return showToast("Please enter a weight between 10–635 kg.");
    if (!selectedGender) return showToast("Please select a gender.");
    if (!selectedActivity) return showToast("Please select an activity level.");

    // ✅ BMR calculation (Mifflin-St Jeor)
    let bmr = selectedGender === "male"
      ? (10 * weight) + (6.25 * height) - (5 * age) + 5
      : (10 * weight) + (6.25 * height) - (5 * age) - 161;

    let multiplier = {
      "lightly active": 1.375,
      "moderately active": 1.55,
      "active": 1.725,
      "super active": 1.9
    }[selectedActivity];

    let mc = bmr * multiplier;

    // ✅ Save to localStorage
    localStorage.setItem("maintenanceCalories", mc.toFixed(0));
    localStorage.setItem("orgWeight", weight);

    window.location.href = "mg.html";
  });

  // --- Real-time Gmail validation ---
  trainerEmailInput.addEventListener("input", () => {
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    if (!trainerEmailInput.value.trim()) {
      errorMsg.textContent = ""; // clear if empty
      trainerEmailInput.style.borderColor = "#ccc";
      return;
    }

    if (!gmailRegex.test(trainerEmailInput.value.trim())) {
      trainerEmailInput.style.borderColor = "red";
      errorMsg.textContent = "Please enter a valid Gmail address (ending with @gmail.com).";
    } else {
      trainerEmailInput.style.borderColor = "green";
      errorMsg.textContent = "";
    }
  });

  // --- Save trainer email (optional button) ---
  function saveTrainerEmail() {
    const email = trainerEmailInput.value.trim();
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

    if (!email) {
      errorMsg.textContent = "Please enter an email.";
      return;
    }

    if (!gmailRegex.test(email)) {
      errorMsg.textContent = "Please enter a valid Gmail address (ending with @gmail.com).";
      return;
    }

    localStorage.setItem("trainerEmail", email);
    errorMsg.style.color = "green";
    errorMsg.textContent = "Trainer Gmail saved successfully!";
  }

  // --- Toast helper ---
  function showToast(message) {
    Toastify({
      text: message,
      duration: 3000,
      gravity: "top",
      position: "right",
      backgroundColor: "#ff5e57",
      stopOnFocus: true,
    }).showToast();
  }

  // Make saveTrainerEmail available globally
  window.saveTrainerEmail = saveTrainerEmail;
};
