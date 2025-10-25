# CalTracker - Calorie Tracking Application

## IB Diploma Programme Computer Science Internal Assessment

A web-based calorie tracking application that helps users monitor their daily food intake, set fitness goals, and track progress toward their target weight.

## Features

- **User Authentication**: Secure login and signup system
- **Profile Setup**: Calculate maintenance calories based on age, weight, height, gender, and activity level
- **Goal Setting**: Set weight goals (lose, maintain, or gain)
- **Meal Logging**: Track meals with automatic nutrition data from Nutritionix API
- **Dashboard**: Visual overview of daily progress and weekly trends
- **History**: View past meals and daily logs with filtering options
- **Trainer Notifications**: Optional email alerts when calorie limits are exceeded

## Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6 Modules)
- **Backend/Database**: Supabase (PostgreSQL with Row Level Security)
- **APIs**:
  - Nutritionix API for food nutrition data
  - Supabase Auth for authentication
- **Charts**: Chart.js for data visualization
- **Build Tool**: Vite

## Project Structure

```
caltracker-app/
├── index.html          # Login/Signup page
├── p2.html            # Profile setup (physical details)
├── mg.html            # Goal setting page
├── calorielog.html    # Main meal logging interface
├── dashboard.html     # Dashboard with stats and charts
├── history.html       # Historical data viewer
├── auth.js            # Authentication logic
├── p2.js              # Profile setup logic
├── mg.js              # Goal setting logic
├── calorielog.js      # Meal logging logic
├── dashboard.js       # Dashboard logic
├── history.js         # History viewer logic
└── *.css              # Styling files
```

## Database Schema

### user_profiles
- Stores user physical details, maintenance calories, goals
- One-to-one relationship with auth.users

### meals
- Individual meal entries with nutrition data
- Many-to-one relationship with users

### daily_logs
- Aggregated daily totals for each user
- Used for charts and historical analysis

## Setup Instructions

1. Clone or download the project
2. Install dependencies: `npm install`
3. Set up Supabase:
   - Database tables are created via migrations
   - Environment variables are in `.env`
4. Run development server: `npm run dev`
5. Build for production: `npm run build`

## Calorie Calculation

The app uses the Mifflin-St Jeor equation to calculate basal metabolic rate (BMR):

- **Male**: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) + 5
- **Female**: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) - 161

Then applies activity multipliers:
- Lightly active: BMR × 1.375
- Moderately active: BMR × 1.55
- Active: BMR × 1.725
- Super active: BMR × 1.9

## Security Features

- Row Level Security (RLS) on all database tables
- Users can only access their own data
- Passwords hashed using Supabase Auth
- API keys stored in environment variables (not in code)

## Future Enhancements

- Weight tracking over time
- Meal templates/favorites
- Barcode scanning
- Mobile app version
- Social features (friends, challenges)

## Credits

Developed as part of IB DP Computer Science Internal Assessment
APIs: Nutritionix for nutrition data
