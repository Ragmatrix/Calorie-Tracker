// main.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged, 
  GoogleAuthProvider 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  getDocs, 
  query, 
  orderBy,
  deleteDoc   // <-- add this
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 🔹 Firebase config 
const firebaseConfig = {
  apiKey: "AIzaSyA6A2BmILHxWyifxiaES5TsFjDzCjRBYAM",
  authDomain: "calorieloggerlogin.firebaseapp.com",
  projectId: "calorieloggerlogin",
  storageBucket: "calorieloggerlogin.appspot.com", // ✅ fixed typo
  messagingSenderId: "741410498179",
  appId: "1:741410498179:web:4f97c4d09b23355dd79db6",
  measurementId: "G-QKG9VRPPFW"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();

// 🔹 UI Elements
const caloriesTodayEl = document.getElementById("calories-today");
const targetCaloriesEl = document.getElementById("target-calories");
const calorieProgress = document.getElementById("calorie-progress");
const mealsList = document.getElementById("meals");
const form = document.querySelector(".food-form");
const searchBtn = form.querySelector(".searchBtn");

// 🔹 Toast helper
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

// 🔹 App state
let totalCalories = 0;
let meals = [];
let TARGET_CAL = Number(localStorage.getItem("maintenanceCalories")) || 2000;

// 🔹 Initialize after user login
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "p1.html"; // redirect to login
    return;
  }

  const userRef = doc(db, "users", user.uid);
  const mealsRef = collection(userRef, "meals");

  // Load or set maintenance calories for this user
  await setDoc(userRef, { maintenanceCalories: TARGET_CAL }, { merge: true });

  // Update UI for maintenance calories
  targetCaloriesEl.textContent = TARGET_CAL;
  calorieProgress.max = TARGET_CAL;

  // Load existing meals
  async function loadMeals() {
    const q = query(mealsRef, orderBy("date", "asc"));
    const snapshot = await getDocs(q);

    meals = [];
    totalCalories = 0;

    snapshot.forEach(d => {
      const meal = d.data();
      meal.id = d.id; // ⚠️ Add this line
      meals.push(meal);
      totalCalories += meal.calories;
    });
    
    
    updateUI();
  }
  loadMeals();

  // 🔹 Notify trainer
  function sendTrainerEmail(mealDetails, totalCalories) {
    const trainerEmail = localStorage.getItem("trainerEmail");
    if (!trainerEmail) {
      console.error("No trainer email saved");
      return;
    }
  
    emailjs.send("service_dob9l7d", "template_qsf76ng", {
      trainer_email: trainerEmail, // <-- matches template To Email
      name: "Calorie Tracker App", // <-- matches {{name}} in template
      message: `⚠️ The client exceeded their calorie limit!\n\nDetails:\n${mealDetails}\n\nTotal Calories: ${totalCalories}`
    })
    .then(() => console.log("Trainer notified successfully!"))
    .catch((err) => console.error("Failed to send email:", err));
  }
  
  

  // 🔹 Update UI
  function updateUI() {
    caloriesTodayEl.textContent = totalCalories.toFixed(0);
    calorieProgress.value = totalCalories;
  
    mealsList.innerHTML = "";
  
    meals.forEach((food, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <strong>${food.name} (${food.grams}g)</strong><br>
        ${food.calories.toFixed(0)} kcal 
        | P: ${food.protein.toFixed(1)}g 
        | F: ${food.fat.toFixed(1)}g 
        | C: ${food.carbs.toFixed(1)}g
        <span class="meal-actions">
          <span class="edit-btn" title="Edit">✏️</span>
          <span class="delete-btn" title="Delete">🗑️</span>
        </span>
      `;
      mealsList.appendChild(li);
  
      // Delete
      // Delete
li.querySelector(".delete-btn").addEventListener("click", async () => {
  if (!confirm(`Are you sure you want to delete ${food.name}?`)) return;
  try {
    await deleteDoc(doc(db, "users", user.uid, "meals", food.id));
    meals.splice(index, 1);
    totalCalories -= food.calories;
    updateUI();
    showToast("Meal deleted successfully!", "#ff5e57");
  } catch (err) {
    console.error(err);
    showToast("Could not delete meal.");
  }
});

  
      // Edit
      li.querySelector(".edit-btn").addEventListener("click", () => {
        const newGrams = prompt(`Edit grams for ${food.name}:`, food.grams);
        const gramsNum = parseFloat(newGrams);
        if (!newGrams || isNaN(gramsNum) || gramsNum < 1 || gramsNum > 2000) {
          return showToast("Invalid input. Must be 1–2000 grams.");
        }
        editMeal(food, gramsNum);
      });
    });
  
    // 🔹 Color progress bar
    calorieProgress.style.backgroundColor = totalCalories > TARGET_CAL ? "#ff5e57" : "#2a9d8f";
  
    // 🔹 Notify trainer if exceeded
    if (totalCalories > TARGET_CAL) {
      showToast("⚠️ Calorie limit exceeded! Trainer has been notified.", "#ff5e57");
      sendTrainerEmail(JSON.stringify(meals, null, 2), totalCalories);
    }
  }
  
  

  // 🔹 Add new meal
  async function editMeal(meal, newGrams) {
    try {
      // Re-fetch nutrition info for the new grams
      const response = await fetch("https://trackapi.nutritionix.com/v2/natural/nutrients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-app-id": "4c744e35",
          "x-app-key": "ad80a3a478b7ee48214bd07afd238657"
        },
        body: JSON.stringify({ query: `${newGrams} grams ${meal.name}` })
      });
      const data = await response.json();
      const food = data.foods[0];
  
      // Update Firestore
      const mealRef = doc(db, "users", user.uid, "meals", meal.id);
      await setDoc(mealRef, {
        grams: newGrams,
        calories: food.nf_calories,
        protein: food.nf_protein,
        fat: food.nf_total_fat,
        carbs: food.nf_total_carbohydrate,
        date: new Date().toISOString()
      }, { merge: true });
      
      // Update local array
      totalCalories -= meal.calories;
      meal.grams = newGrams;
      meal.calories = food.nf_calories;
      meal.protein = food.nf_protein;
      meal.fat = food.nf_total_fat;
      meal.carbs = food.nf_total_carbohydrate;
      totalCalories += meal.calories;
  
      updateUI();
      showToast("Meal updated successfully!", "#2a9d8f");
    } catch (err) {
      console.error(err);
      showToast("Failed to update meal.");
    }
  }
  

  // 🔹 Event listener for search button
  searchBtn.addEventListener("click", async () => {
    const foodName = form.querySelector(".food-input").value.trim();
    const grams = parseFloat(form.querySelector(".grams-input").value.trim());

    if (!foodName || isNaN(grams) || grams < 1 || grams > 2000) {
      showToast("Enter valid food and grams (1–2000).");
      return;
    }

    await addMeal(foodName, grams);
  });
});
