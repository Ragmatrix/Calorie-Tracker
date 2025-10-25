# CalTracker - IB Computer Science IA Project Overview

## Student Project Documentation

### Project Title
**CalTracker: A Web-Based Calorie Tracking and Fitness Goal Management System**

---

## 1. Problem Definition

Many students and young adults struggle to maintain healthy eating habits and track their nutritional intake. Existing calorie tracking apps can be complex, expensive, or require extensive manual data entry. This project addresses the need for a simple, free, web-based solution that:

- Allows users to quickly log meals with automatic nutrition data
- Calculates personalized calorie targets based on individual metrics
- Provides visual feedback on daily progress
- Tracks historical data to identify patterns
- Supports fitness goals (weight loss, maintenance, or gain)

---

## 2. Success Criteria

The application successfully:

1. ✅ Authenticates users securely with email/password
2. ✅ Collects user physical data and calculates maintenance calories
3. ✅ Allows users to set weight-based fitness goals
4. ✅ Enables quick meal logging with automatic nutrition lookup
5. ✅ Displays real-time calorie progress toward daily targets
6. ✅ Provides edit/delete functionality for logged meals
7. ✅ Shows visual dashboard with weekly progress charts
8. ✅ Maintains complete historical record of all meals
9. ✅ Implements proper data security (RLS policies)
10. ✅ Works responsively on desktop and mobile devices

---

## 3. Technical Implementation

### 3.1 Algorithms

**Calorie Calculation Algorithm (Mifflin-St Jeor Equation)**
```
IF gender = "male" THEN
    BMR = (10 × weight) + (6.25 × height) - (5 × age) + 5
ELSE
    BMR = (10 × weight) + (6.25 × height) - (5 × age) - 161
END IF

maintenance_calories = BMR × activity_multiplier
```

**Goal Adjustment Algorithm**
```
IF goal_type = "lose" THEN
    target_calories = maintenance_calories - 500
    estimated_weeks = (current_weight - goal_weight) / 0.45
ELSE IF goal_type = "gain" THEN
    target_calories = maintenance_calories + 500
    estimated_weeks = (goal_weight - current_weight) / 0.45
ELSE
    target_calories = maintenance_calories
END IF
```

### 3.2 Data Structures

**User Profile Object**
```javascript
{
  user_id: UUID,
  age: INTEGER,
  height: INTEGER,
  weight: NUMERIC,
  gender: STRING,
  activity_level: STRING,
  maintenance_calories: INTEGER,
  goal_type: STRING,
  goal_weight: NUMERIC,
  target_calories: INTEGER,
  trainer_email: STRING
}
```

**Meal Object**
```javascript
{
  id: UUID,
  user_id: UUID,
  food_name: STRING,
  grams: NUMERIC,
  calories: NUMERIC,
  protein: NUMERIC,
  fat: NUMERIC,
  carbs: NUMERIC,
  logged_at: TIMESTAMP,
  meal_date: DATE
}
```

### 3.3 Database Design

The application uses a relational database (PostgreSQL via Supabase) with three main tables:

1. **user_profiles**: Stores user data and goals (1:1 with auth.users)
2. **meals**: Individual meal entries (Many:1 with users)
3. **daily_logs**: Aggregated daily totals (Many:1 with users)

Row Level Security ensures each user can only access their own data.

### 3.4 API Integration

- **Nutritionix API**: Provides detailed nutrition data for foods
- **Supabase Auth**: Handles user authentication and session management
- **Chart.js**: Renders interactive progress charts

---

## 4. Development Challenges & Solutions

### Challenge 1: Missing addMeal() Function
**Problem**: Original code referenced addMeal() but never defined it
**Solution**: Implemented complete function with API call, error handling, and database insertion

### Challenge 2: Mixed Data Storage
**Problem**: Used both localStorage and Firebase, causing data inconsistency
**Solution**: Migrated entirely to Supabase for centralized, persistent storage

### Challenge 3: Security Concerns
**Problem**: API keys exposed in client-side code
**Solution**: Moved sensitive keys to environment variables, implemented RLS

### Challenge 4: Real-time Calorie Tracking
**Problem**: Needed efficient way to update daily totals without constant recalculation
**Solution**: Created daily_logs table with upsert operations for optimized queries

---

## 5. Testing Evidence

Comprehensive testing performed (see TESTING.md):
- 28 test cases covering all functionality
- Authentication tests (login, signup, security)
- Data validation tests (input ranges, required fields)
- CRUD operations (Create, Read, Update, Delete meals)
- UI/UX tests (responsiveness, navigation)
- Performance tests (load times, large datasets)

---

## 6. Code Quality Practices

### Implemented Best Practices:
- ✅ Modular code structure (separate files for each page)
- ✅ Consistent naming conventions (camelCase for JS, kebab-case for files)
- ✅ Comments explaining complex logic
- ✅ Error handling with try-catch blocks
- ✅ Input validation on both client and database level
- ✅ Responsive CSS with mobile-first approach
- ✅ Asynchronous operations with async/await

### Code Organization:
```
Authentication → Profile Setup → Goal Setting → Meal Logging
                                                ↓
                                          Dashboard
                                                ↓
                                            History
```

---

## 7. Future Enhancements

Potential improvements for future versions:

1. **Weight Tracking**: Allow users to log weight changes over time
2. **Meal Templates**: Save favorite meals for quick re-entry
3. **Barcode Scanner**: Use phone camera to scan food packages
4. **Social Features**: Friend connections, challenges, leaderboards
5. **Export Data**: Download CSV/PDF reports
6. **Recipe Calculator**: Calculate nutrition for homemade recipes
7. **Water Tracking**: Monitor daily hydration
8. **Exercise Integration**: Factor in calories burned from workouts

---

## 8. Learning Outcomes

Through this project, I developed skills in:

- **Database Design**: Creating normalized schemas with proper relationships
- **API Integration**: Working with external REST APIs
- **Authentication**: Implementing secure user login systems
- **Data Security**: Understanding RLS and protecting user data
- **Async Programming**: Managing asynchronous operations effectively
- **Problem Solving**: Debugging and fixing complex issues
- **User Experience**: Designing intuitive interfaces
- **Project Management**: Planning and executing a multi-component system

---

## 9. Acknowledgments

- **Nutritionix API**: For nutrition data
- **Supabase**: For backend infrastructure
- **Chart.js**: For data visualization
- **IB Computer Science Course**: For foundational knowledge

---

## 10. Appendices

- **Appendix A**: Complete source code
- **Appendix B**: Database schema diagrams
- **Appendix C**: User interface screenshots
- **Appendix D**: Testing documentation
- **Appendix E**: Development log/journal

---

**Project Completion Date**: October 2024
**Development Time**: Approximately 20-25 hours
**Lines of Code**: ~1,500 (excluding libraries)
**Technologies Used**: HTML, CSS, JavaScript, PostgreSQL, Supabase, Vite
