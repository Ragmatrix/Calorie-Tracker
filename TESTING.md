# Testing Documentation for CalTracker

## Test Plan for IB Computer Science IA

This document outlines the testing procedures for the CalTracker application.

## 1. Authentication Tests

### Test 1.1: User Registration
**Steps:**
1. Navigate to index.html
2. Click "Sign up here"
3. Enter email: test@example.com
4. Enter password: test123456
5. Confirm password: test123456
6. Click "Sign Up"

**Expected Result:**
- Success message appears
- Redirects to p2.html (profile setup page)

**Status:** ✅ Pass / ❌ Fail

---

### Test 1.2: User Login
**Steps:**
1. Navigate to index.html
2. Enter registered email and password
3. Click "Login"

**Expected Result:**
- Success message appears
- Redirects to dashboard.html if profile exists, or p2.html if not

**Status:** ✅ Pass / ❌ Fail

---

### Test 1.3: Invalid Login
**Steps:**
1. Navigate to index.html
2. Enter incorrect email or password
3. Click "Login"

**Expected Result:**
- Error message displayed
- User stays on login page

**Status:** ✅ Pass / ❌ Fail

---

## 2. Profile Setup Tests

### Test 2.1: Complete Profile Setup
**Steps:**
1. Select gender (Male/Female)
2. Enter age: 18
3. Enter height: 175 cm
4. Enter weight: 70 kg
5. Select activity level: Moderately active
6. Optionally enter trainer email
7. Click "Calculate Calories"

**Expected Result:**
- Maintenance calories calculated correctly
- Data saved to database
- Redirects to mg.html (goal setting)

**Status:** ✅ Pass / ❌ Fail

---

### Test 2.2: Validation - Missing Fields
**Steps:**
1. Leave some fields empty
2. Click "Calculate Calories"

**Expected Result:**
- Toast notification appears requesting missing information
- Form does not submit

**Status:** ✅ Pass / ❌ Fail

---

### Test 2.3: Validation - Invalid Values
**Steps:**
1. Enter age: 200 (out of range)
2. Enter height: 500 (out of range)
3. Click "Calculate Calories"

**Expected Result:**
- Error messages for invalid inputs
- Form does not submit

**Status:** ✅ Pass / ❌ Fail

---

## 3. Goal Setting Tests

### Test 3.1: Set Weight Loss Goal
**Steps:**
1. Click "Lose Weight" button
2. Enter goal weight: 65 kg (less than current)
3. Click "Next"

**Expected Result:**
- Adjusted calories shown (maintenance - 500)
- Estimated duration calculated
- Goal saved to database

**Status:** ✅ Pass / ❌ Fail

---

### Test 3.2: Set Weight Gain Goal
**Steps:**
1. Click "Gain Weight" button
2. Enter goal weight: 75 kg (more than current)
3. Click "Next"

**Expected Result:**
- Adjusted calories shown (maintenance + 500)
- Estimated duration calculated
- Goal saved to database

**Status:** ✅ Pass / ❌ Fail

---

### Test 3.3: Maintain Weight
**Steps:**
1. Click "Maintain Weight" button

**Expected Result:**
- Results shown immediately
- Target calories = maintenance calories
- No goal weight needed

**Status:** ✅ Pass / ❌ Fail

---

## 4. Meal Logging Tests

### Test 4.1: Add Valid Meal
**Steps:**
1. Navigate to calorielog.html
2. Enter food: "chicken breast"
3. Enter grams: 150
4. Click "Add Meal"

**Expected Result:**
- Nutritionix API called successfully
- Meal added to database
- UI updates with meal info
- Today's calories updated
- Progress bar updates

**Status:** ✅ Pass / ❌ Fail

---

### Test 4.2: Add Invalid Food Name
**Steps:**
1. Enter food: "asdfasdfasdf" (non-existent food)
2. Enter grams: 100
3. Click "Add Meal"

**Expected Result:**
- Error message displayed
- No meal added to database

**Status:** ✅ Pass / ❌ Fail

---

### Test 4.3: Edit Meal
**Steps:**
1. Click edit icon (✏️) on existing meal
2. Enter new grams: 200
3. Confirm

**Expected Result:**
- Meal updated in database
- Nutrition recalculated
- UI refreshed with new values
- Total calories updated

**Status:** ✅ Pass / ❌ Fail

---

### Test 4.4: Delete Meal
**Steps:**
1. Click delete icon (🗑️) on existing meal
2. Confirm deletion

**Expected Result:**
- Meal removed from database
- UI refreshed
- Total calories decreased
- Daily log updated

**Status:** ✅ Pass / ❌ Fail

---

### Test 4.5: Exceed Calorie Limit
**Steps:**
1. Add meals until total exceeds target calories

**Expected Result:**
- Progress bar turns red
- Toast notification appears
- Trainer email sent (if configured)

**Status:** ✅ Pass / ❌ Fail

---

## 5. Dashboard Tests

### Test 5.1: View Dashboard Stats
**Steps:**
1. Navigate to dashboard.html

**Expected Result:**
- Today's calories displayed
- Current weight shown
- Goal weight shown
- Days tracked calculated
- Goal type displayed

**Status:** ✅ Pass / ❌ Fail

---

### Test 5.2: Weekly Chart
**Steps:**
1. View weekly chart on dashboard

**Expected Result:**
- Chart shows last 7 days
- Calorie data plotted correctly
- Target line displayed
- Chart interactive (hover for details)

**Status:** ✅ Pass / ❌ Fail

---

### Test 5.3: Recent Meals
**Steps:**
1. View recent meals section on dashboard

**Expected Result:**
- Last 5 meals displayed
- Each meal shows: name, grams, macros, calories, time
- Sorted by most recent first

**Status:** ✅ Pass / ❌ Fail

---

## 6. History Tests

### Test 6.1: View History (Default Range)
**Steps:**
1. Navigate to history.html

**Expected Result:**
- Shows last 30 days by default
- Daily logs displayed in reverse chronological order
- Each day shows total calories and percentage

**Status:** ✅ Pass / ❌ Fail

---

### Test 6.2: Filter by Date Range
**Steps:**
1. Select start date: 7 days ago
2. Select end date: today
3. Click "Filter"

**Expected Result:**
- Only logs within date range displayed
- Filtered results accurate

**Status:** ✅ Pass / ❌ Fail

---

### Test 6.3: Expand Day Details
**Steps:**
1. Click on a day's header

**Expected Result:**
- Details section expands
- Shows total macros
- Lists all meals for that day with times
- Arrow rotates (▼ to ▲)

**Status:** ✅ Pass / ❌ Fail

---

## 7. Security Tests

### Test 7.1: Unauthorized Access
**Steps:**
1. Log out
2. Try to access dashboard.html directly

**Expected Result:**
- Redirected to login page
- No data accessible

**Status:** ✅ Pass / ❌ Fail

---

### Test 7.2: Row Level Security
**Steps:**
1. Create two user accounts
2. Log meals with both accounts
3. Try to access other user's data (via browser console)

**Expected Result:**
- Each user can only see their own data
- Database queries return no results for other users' data

**Status:** ✅ Pass / ❌ Fail

---

## 8. Responsive Design Tests

### Test 8.1: Mobile View
**Steps:**
1. Resize browser to mobile width (375px)
2. Navigate through all pages

**Expected Result:**
- All pages responsive
- No horizontal scrolling
- Buttons and inputs properly sized
- Navigation works correctly

**Status:** ✅ Pass / ❌ Fail

---

### Test 8.2: Tablet View
**Steps:**
1. Resize browser to tablet width (768px)
2. Navigate through all pages

**Expected Result:**
- Layout adapts properly
- Charts and grids display correctly
- All features accessible

**Status:** ✅ Pass / ❌ Fail

---

## 9. Data Persistence Tests

### Test 9.1: Logout and Login
**Steps:**
1. Add several meals
2. Log out
3. Log back in

**Expected Result:**
- All meals still present
- Profile data preserved
- Goals maintained

**Status:** ✅ Pass / ❌ Fail

---

### Test 9.2: Browser Refresh
**Steps:**
1. Add a meal
2. Refresh the page

**Expected Result:**
- Meal still visible
- No data loss
- Session maintained

**Status:** ✅ Pass / ❌ Fail

---

## 10. Performance Tests

### Test 10.1: Page Load Times
**Steps:**
1. Measure load time for each page

**Expected Result:**
- All pages load in < 3 seconds
- No lag or freezing

**Status:** ✅ Pass / ❌ Fail

---

### Test 10.2: Large Dataset
**Steps:**
1. Add 50+ meals
2. Navigate to history page
3. Filter data

**Expected Result:**
- No performance degradation
- Queries return quickly
- UI remains responsive

**Status:** ✅ Pass / ❌ Fail

---

## Test Summary

| Category | Total Tests | Passed | Failed |
|----------|-------------|--------|--------|
| Authentication | 3 | | |
| Profile Setup | 3 | | |
| Goal Setting | 3 | | |
| Meal Logging | 5 | | |
| Dashboard | 3 | | |
| History | 3 | | |
| Security | 2 | | |
| Responsive Design | 2 | | |
| Data Persistence | 2 | | |
| Performance | 2 | | |
| **TOTAL** | **28** | | |

---

## Notes for Testing

- Test on multiple browsers: Chrome, Firefox, Safari, Edge
- Test on actual mobile devices, not just browser emulation
- Document any bugs found with steps to reproduce
- Keep screenshots of critical functionality for IA documentation
- Test edge cases (empty strings, very large numbers, special characters)
