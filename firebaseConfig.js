// firebaseConfig.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// 🔹 Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA6A2BmILHxWyifxiaES5TsFjDzCjRBYAM",
  authDomain: "calorieloggerlogin.firebaseapp.com",
  projectId: "calorieloggerlogin",
  storageBucket: "calorieloggerlogin.appspot.com",
  messagingSenderId: "741410498179",
  appId: "1:741410498179:web:4f97c4d09b23355dd79db6",
  measurementId: "G-QKG9VRPPFW"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
