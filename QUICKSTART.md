# Quick Start Guide - CalTracker

## For Testing & Demonstration

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, or Edge)
- Internet connection (for API calls)
- Node.js installed (for development server)

---

## Option 1: Quick Demo (No Installation)

The app is ready to use! Just follow these steps:

1. **Start the development server:**
   ```bash
   npm install
   npm run dev
   ```

2. **Open your browser to:** `http://localhost:5173`

3. **Create an account:**
   - Click "Sign up here"
   - Enter any email (e.g., test@example.com)
   - Create a password (min 6 characters)
   - Click "Sign Up"

4. **Complete your profile:**
   - Select gender
   - Enter age (e.g., 18)
   - Enter height (e.g., 175 cm)
   - Enter weight (e.g., 70 kg)
   - Select activity level
   - Optionally add trainer email
   - Click "Calculate Calories"

5. **Set your goal:**
   - Choose "Lose Weight", "Maintain Weight", or "Gain Weight"
   - If losing/gaining, enter goal weight
   - Click "Next"
   - Click "Let's get started!"

6. **Log your first meal:**
   - Enter food name (e.g., "chicken breast")
   - Enter grams (e.g., 150)
   - Click "Add Meal"
   - Watch your progress update!

7. **Explore the app:**
   - View **Dashboard** for statistics and charts
   - Check **History** to see past meals
   - Navigate with the top menu bar

---

## Option 2: Production Build

To build for production deployment:

```bash
npm run build
```

This creates optimized files in the `dist/` folder.

---

## Test Account (For Quick Demo)

If you want to skip setup, use these credentials:

**Email:** demo@caltracker.com
**Password:** demo123456

*(Note: Create this account first by signing up)*

---

## Testing the Features

### Test Meal Logging:
Try these foods to test the Nutritionix API:
- "apple" - 100g
- "chicken breast" - 150g
- "brown rice" - 200g
- "banana" - 120g
- "salmon" - 180g

### Test Goal Scenarios:

**Weight Loss:**
- Current: 80kg → Goal: 70kg
- Expected: 500 calorie deficit, ~22 weeks

**Weight Gain:**
- Current: 60kg → Goal: 70kg
- Expected: 500 calorie surplus, ~22 weeks

**Maintenance:**
- No calorie adjustment
- Maintain current weight

---

## Common Test Scenarios

### Scenario 1: Daily Tracking
1. Log breakfast (e.g., "oatmeal" 50g, "banana" 100g)
2. Check progress on dashboard
3. Log lunch (e.g., "chicken breast" 150g, "rice" 200g)
4. Watch progress bar update
5. Log dinner
6. See if you stayed within target

### Scenario 2: Exceeding Calories
1. Log several high-calorie meals
2. Exceed your daily target
3. Notice:
   - Progress bar turns red
   - Toast notification appears
   - Console logs trainer notification

### Scenario 3: Historical Analysis
1. Log meals for multiple days
2. Go to History page
3. Filter by date range
4. Expand days to see meal details
5. Analyze patterns

### Scenario 4: Goal Modification
1. Go to goal setting page (mg.html)
2. Change your goal type
3. Update goal weight
4. See new calorie target

---

## Troubleshooting

### Issue: "Could not find that food"
**Solution:** Try more specific names:
- Instead of "meat" → "chicken breast"
- Instead of "bread" → "white bread"
- Instead of "pasta" → "spaghetti"

### Issue: Not redirecting after login
**Solution:**
- Check browser console for errors
- Ensure profile is completed
- Clear browser cache and try again

### Issue: Meals not appearing
**Solution:**
- Refresh the page
- Check browser console for database errors
- Ensure you're logged in

### Issue: Chart not displaying
**Solution:**
- Log meals for multiple days first
- Refresh the dashboard page
- Check browser console for Chart.js errors

---

## Sample Test Data

For comprehensive testing, here's a sample meal plan:

**Day 1:**
- Breakfast: "scrambled eggs" 150g, "toast" 60g
- Lunch: "turkey sandwich" 250g
- Dinner: "grilled salmon" 180g, "broccoli" 150g
- Snack: "almonds" 30g

**Day 2:**
- Breakfast: "greek yogurt" 200g, "blueberries" 100g
- Lunch: "chicken salad" 300g
- Dinner: "beef stir fry" 250g
- Snack: "protein bar" 60g

---

## For IB Assessment Reviewers

To quickly verify all features work:

1. ✅ **Authentication**: Sign up and log in
2. ✅ **Profile Setup**: Complete physical details form
3. ✅ **Goal Setting**: Set a weight goal
4. ✅ **Meal Logging**: Add, edit, and delete meals
5. ✅ **Dashboard**: View stats and weekly chart
6. ✅ **History**: Browse past meals with filtering
7. ✅ **Security**: Log out and verify data persists
8. ✅ **Responsive**: Resize browser to check mobile view

---

## Development Notes

- All API keys are in `.env` file
- Database migrations are in `supabase/migrations/`
- Nutritionix API has rate limits (check if getting errors)
- Supabase free tier has limits on storage and requests

---

## Need Help?

Check these files:
- `README.md` - Full project documentation
- `TESTING.md` - Detailed test cases
- `PROJECT_OVERVIEW.md` - Technical details for IB IA

---

**Enjoy testing CalTracker!** 🎯
