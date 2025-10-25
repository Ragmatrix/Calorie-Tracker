const weightInput = document.getElementById("weight"); 

document.getElementById("nextBtn").addEventListener("click", function () {
  const goalWeight = Number(weightInput.value);
  const currentWeight = Number(localStorage.getItem("currentWeight")); 
  const selected = localStorage.getItem("selectedGoal"); 


  if (!goalWeight) {
    showToast("Please enter your goal weight!");
    return;
  }

  if (goalWeight <= currentWeight) {
    showToast("Goal weight must be GREATER than your current weight!");
    return;

  }
  localStorage.setItem("goalWeight", goalWeight);
  window.location.href = "mg4.html";
});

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
