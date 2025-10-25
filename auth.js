// auth.js - handles login and signup
// This is my authentication system for the calorie tracker app

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// Get DOM elements
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const showSignupLink = document.getElementById('show-signup');
const showLoginLink = document.getElementById('show-login');
const messageDiv = document.getElementById('message');

// Toggle between login and signup forms
showSignupLink.addEventListener('click', (e) => {
  e.preventDefault();
  loginForm.style.display = 'none';
  signupForm.style.display = 'block';
  messageDiv.className = 'message';
  messageDiv.style.display = 'none';
});

showLoginLink.addEventListener('click', (e) => {
  e.preventDefault();
  signupForm.style.display = 'none';
  loginForm.style.display = 'block';
  messageDiv.className = 'message';
  messageDiv.style.display = 'none';
});

// Helper function to show messages
function showMessage(text, type) {
  messageDiv.textContent = text;
  messageDiv.className = `message ${type} show`;
  messageDiv.style.display = 'block';
}

// Handle login
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) throw error;

    showMessage('Login successful! Redirecting...', 'success');

    // Check if user has completed profile setup
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', data.user.id)
      .maybeSingle();

    // Redirect based on whether profile exists
    setTimeout(() => {
      if (profile) {
        window.location.href = 'dashboard.html';
      } else {
        window.location.href = 'p2.html'; // Setup page
      }
    }, 1000);

  } catch (error) {
    showMessage(error.message, 'error');
  }
});

// Handle signup
signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const email = document.getElementById('signup-email').value;
  const password = document.getElementById('signup-password').value;
  const confirmPassword = document.getElementById('signup-confirm').value;

  // Basic validation
  if (password.length < 6) {
    showMessage('Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showMessage('Passwords do not match', 'error');
    return;
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password
    });

    if (error) throw error;

    showMessage('Account created! Redirecting to setup...', 'success');

    // Redirect to profile setup page
    setTimeout(() => {
      window.location.href = 'p2.html';
    }, 1500);

  } catch (error) {
    showMessage(error.message, 'error');
  }
});

// Check if user is already logged in
supabase.auth.getSession().then(({ data: { session } }) => {
  if (session) {
    // User already logged in, redirect to dashboard
    window.location.href = 'dashboard.html';
  }
});
