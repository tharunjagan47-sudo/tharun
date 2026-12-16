const env = require('../config/env')

module.exports = {
  syntheticPatient: {
    id: 1,
    full_name: 'QA Synthetic Patient',
    email: env.TEST_USER_EMAIL,
    password: env.TEST_USER_PASSWORD,
    diabetes_type: 'Type 2',
    age: 34,
    gender: 'Male',
    height_cm: 170,
    weight_kg: 68,
    current_glucose_mg_dl: 128,
    target_glucose_mg_dl: 120,
  },
  syntheticGlucoseReadings: [
    { glucose_value: 112, reading_type: 'Fasting', notes: 'Synthetic baseline test' },
    { glucose_value: 158, reading_type: 'Post-Meal', notes: 'Synthetic lunch reading' },
    { glucose_value: 192, reading_type: 'Random', notes: 'Synthetic spike reading' },
  ],
  syntheticMeals: [
    { food_name: '2 Idlis with Sambar', meal_type: 'breakfast', calories: 190, carbs_g: 32, protein_g: 6, fat_g: 2, fiber_g: 3 },
    { food_name: 'Chicken Biryani with Raita', meal_type: 'lunch', calories: 580, carbs_g: 68, protein_g: 24, fat_g: 18, fiber_g: 4 },
  ],
  syntheticMedications: [
    { name: 'Metformin 500mg', dosage: '500mg Tablet', schedule_time: '08:00 AM', frequency: 'Daily', meal_relation: 'After Meal', status: 'Taken' },
    { name: 'Glimepiride 1mg', dosage: '1mg Tablet', schedule_time: '08:00 PM', frequency: 'Daily', meal_relation: 'Before Meal', status: 'Upcoming' },
  ],
  syntheticActivities: [
    { activity_type: 'Walking', duration_mins: 25, intensity: '3.5 MET', calories_burned: 95 },
    { activity_type: 'Cycling', duration_mins: 15, intensity: '6.8 MET', calories_burned: 110 },
  ],
  mockOtpService: {
    generateOtp: () => '123456',
    verifyOtp: (code) => code === '123456',
  },
}
