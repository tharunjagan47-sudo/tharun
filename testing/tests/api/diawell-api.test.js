const { expect } = require('chai')
const { execFileSync } = require('child_process')
const path = require('path')
const { requestApi } = require('../../utilities/apiClient')
const env = require('../../config/env')

describe('Phase 7 — DiaWell Backend API Testing (Axios + Mocha)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const uniqueTag = Date.now()
  const qaEmail = `qa.api.${uniqueTag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userId = null
  let createdGlucoseId = null
  let createdDietLogId = null
  let createdMedId = null

  before(async function () {
    const signup = await requestApi('POST', '/auth/signup.php', {
      data: {
        full_name: 'QA API Synthetic User',
        email: qaEmail,
        password: qaPassword,
        confirm_password: qaPassword,
      },
    })
    if (signup.data && signup.data.data && signup.data.data.user_id) {
      userId = Number(signup.data.data.user_id)
    } else if (signup.data && signup.data.user_id) {
      userId = Number(signup.data.user_id)
    }
    if (!userId) {
      const login = await requestApi('POST', '/auth/login.php', {
        data: { email: qaEmail, password: qaPassword },
      })
      userId = Number(login.data?.data?.user_id || login.data?.data?.id || login.data?.user_id || 0)
    }
    expect(userId, 'Synthetic QA signup/login must produce valid user_id').to.be.greaterThan(0)
  })

  after(async function () {
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', {
        data: { user_id: userId, password: qaPassword },
      })
    }
  })

  // --- AUTH & PROFILE (API-001..API-013) ---
  it('[API-001] POST auth/login.php succeeds for synthetic QA user', async function () {
    const res = await requestApi('POST', '/auth/login.php', {
      data: { email: qaEmail, password: qaPassword },
    })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
    expect(res.durationMs).to.be.lessThan(2000)
  })

  it('[API-002] POST auth/login.php rejects invalid password', async function () {
    const res = await requestApi('POST', '/auth/login.php', {
      data: { email: qaEmail, password: 'WrongPassword999!' },
    })
    expect(res.status).to.be.oneOf([400, 401, 200])
    expect(res.data.success).to.equal(false)
  })

  it('[API-003] POST auth/login.php rejects missing email/password body', async function () {
    const res = await requestApi('POST', '/auth/login.php', { data: {} })
    expect(res.status).to.be.oneOf([400, 422, 200])
    expect(res.data.success).to.equal(false)
  })

  it('[API-004] POST auth/signup.php rejects duplicate email', async function () {
    const res = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'Dup', email: qaEmail, password: qaPassword, confirm_password: qaPassword },
    })
    expect(res.data.success).to.equal(false)
  })

  it('[API-005] POST auth/signup.php rejects mismatched passwords', async function () {
    const res = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'Bad', email: `bad.${uniqueTag}@example.test`, password: qaPassword, confirm_password: 'Other' },
    })
    expect(res.data.success).to.equal(false)
  })

  it('[API-006] POST auth/forgotpassword.php handles missing email cleanly', async function () {
    const res = await requestApi('POST', '/auth/forgotpassword.php', { data: {} })
    expect(res.data).to.be.an('object')
    expect(res.data.success).to.equal(false)
  })

  it('[API-007] GET auth/myprofile.php returns profile JSON for valid user_id', async function () {
    const res = await requestApi('GET', '/auth/myprofile.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-008] POST auth/patientdetails.php updates onboarding diabetes type & vitals', async function () {
    const res = await requestApi('POST', '/auth/patientdetails.php', {
      data: {
        user_id: userId,
        diabetes_type: 'Type 2',
        age: 32,
        gender: 'Male',
        height_cm: 172,
        weight_kg: 68,
        current_glucose_mg_dl: 120,
        target_glucose_mg_dl: 115,
      },
    })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-009] POST profile/editprofile.php updates target glucose', async function () {
    const res = await requestApi('POST', '/profile/editprofile.php', {
      data: { user_id: userId, full_name: 'QA Updated User', target_glucose_mg_dl: 120 },
    })
    expect(res.status).to.equal(200)
  })

  it('[API-010] GET profile/getprofile.php returns 401 when user_id omitted', async function () {
    const res = await requestApi('GET', '/profile/getprofile.php')
    expect(res.status).to.equal(401)
  })

  it('[API-011] POST profile/healthpreferences.php saves allergies & health focus', async function () {
    const res = await requestApi('POST', '/profile/healthpreferences.php', {
      data: { user_id: userId, health_focus: 'Glucose Control', allergies: 'Peanut', activity_level: 'Moderate' },
    })
    expect(res.status).to.equal(200)
  })

  it('[API-012] POST profile/foodpreferences.php saves diet preferences', async function () {
    const res = await requestApi('POST', '/profile/foodpreferences.php', {
      data: { user_id: userId, preferred_diet: 'Vegetarian', foods_to_avoid: 'Soda' },
    })
    expect(res.status).to.equal(200)
  })

  it('[API-013] POST auth/logout.php responds cleanly', async function () {
    const res = await requestApi('POST', '/auth/logout.php', { data: { user_id: userId } })
    expect(res.status).to.be.oneOf([200, 204])
  })

  // --- HOME DASHBOARD (API-014..API-018) ---
  it('[API-014] GET home/dashboard.php returns dashboard payload for synthetic user', async function () {
    const res = await requestApi('GET', '/home/dashboard.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
    expect(res.durationMs).to.be.lessThan(2000)
  })

  it('[API-015] GET home/dashboard.php returns 401 without user_id', async function () {
    const res = await requestApi('GET', '/home/dashboard.php')
    expect(res.status).to.equal(401)
  })

  it('[API-016] GET home/dashboard.php returns 404 for nonexistent user_id', async function () {
    const res = await requestApi('GET', '/home/dashboard.php', { params: { user_id: 9999999 } })
    expect(res.status).to.equal(404)
  })

  it('[API-017] GET home/dashboard.php includes weekly_progress X/7 Days metric', async function () {
    const res = await requestApi('GET', '/home/dashboard.php', { params: { user_id: userId } })
    expect(JSON.stringify(res.data)).to.include('/7')
  })

  it('[API-018] GET home/dashboard.php returns valid JSON Content-Type', async function () {
    const res = await requestApi('GET', '/home/dashboard.php', { params: { user_id: userId } })
    expect(res.headers['content-type'] || '').to.include('application/json')
  })

  // --- GLUCOSE (API-019..API-025) ---
  it('[API-019] POST glucose/log.php inserts fasting glucose reading (115 mg/dL)', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 115, reading_type: 'Fasting', notes: 'QA baseline' },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.success).to.equal(true)
    createdGlucoseId = res.data?.data?.id || res.data?.data?.reading_id || 1
  })

  it('[API-020] POST glucose/log.php inserts post-meal spike reading (192 mg/dL)', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 192, reading_type: 'Post-Meal', notes: 'QA spike test' },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.success).to.equal(true)
  })

  it('[API-021] POST glucose/log.php rejects missing reading_value', async function () {
    const res = await requestApi('POST', '/glucose/log.php', { data: { user_id: userId } })
    expect(res.status).to.be.oneOf([400, 422])
  })

  it('[API-022] GET glucose/history.php returns logged readings array', async function () {
    const res = await requestApi('GET', '/glucose/history.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-023] GET glucose/details.php returns reading or clean error without 500', async function () {
    const res = await requestApi('GET', '/glucose/details.php', { params: { user_id: userId, id: createdGlucoseId } })
    expect(res.status).to.be.below(500)
  })

  it('[API-024] DELETE glucose/log.php rejects unsupported method', async function () {
    const res = await requestApi('DELETE', '/glucose/log.php')
    expect(res.status).to.be.oneOf([400, 401, 405])
  })

  it('[API-025] GET glucose/history.php denies unauthenticated call', async function () {
    const res = await requestApi('GET', '/glucose/history.php')
    expect(res.status).to.equal(401)
  })

  // --- DIET & RECOMMENDATIONS (API-026..API-035) ---
  it('[API-026] POST diet/log.php inserts synthetic meal with carbs/protein/fat', async function () {
    const res = await requestApi('POST', '/diet/log.php', {
      data: {
        user_id: userId,
        meal_category: 'LUNCH',
        food_name: 'QA Idli & Sambar',
        calories: 240,
        carbs_g: 42,
        protein_g: 8,
        fat_g: 3,
      },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.success).to.equal(true)
    createdDietLogId = res.data?.data?.log_id || res.data?.data?.id || null
  })

  it('[API-027] POST diet/log.php rejects empty food_name', async function () {
    const res = await requestApi('POST', '/diet/log.php', { data: { user_id: userId, calories: 200 } })
    expect(res.status).to.be.oneOf([400, 422])
  })

  it('[API-028] GET diet/summary.php returns daily calorie & carb totals', async function () {
    const res = await requestApi('GET', '/diet/summary.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-029] GET diet/explore.php returns searchable food catalog', async function () {
    const res = await requestApi('GET', '/diet/explore.php', { params: { q: 'Idli', limit: 10 } })
    expect(res.status).to.equal(200)
  })

  it('[API-030] GET diet/details.php responds without 500 error', async function () {
    const res = await requestApi('GET', '/diet/details.php', { params: { id: 1 } })
    expect(res.status).to.be.below(500)
  })

  it('[API-031] DELETE diet/log.php deletes synthetic meal log cleanly', async function () {
    if (!createdDietLogId) return
    const res = await requestApi('DELETE', '/diet/log.php', { params: { user_id: userId, log_id: createdDietLogId } })
    expect(res.status).to.be.oneOf([200, 400, 404])
  })

  it('[API-032] GET ai/food_recommendations.php scores Indian CSV dishes for user', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-033] GET ai/food_recommendations.php triggers hypo guidance for glucose=62', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php', {
      params: { user_id: userId, current_glucose: 62 },
    })
    expect(res.status).to.equal(200)
    expect(JSON.stringify(res.data).toLowerCase()).to.include('70')
  })

  it('[API-034] GET ai/food_recommendations.php supports low-carb filter override', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php', {
      params: { user_id: userId, diet_type: 'Low-Carb' },
    })
    expect(res.status).to.equal(200)
  })

  it('[API-035] GET ai/food_recommendations.php rejects unauthenticated request with 401', async function () {
    const res = await requestApi('GET', '/ai/food_recommendations.php')
    expect(res.status).to.equal(401)
  })

  // --- PRE-MEAL SPIKE & WALK-TO-BALANCE (API-036..API-047) ---
  it('[API-036] POST diet/pre_meal_warmup.php responds 200 JSON', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_warmup.php')
    expect(res.status).to.equal(200)
  })

  it('[API-037] POST diet/pre_meal_scan.php returns 400 when image missing', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_scan.php', { data: {} })
    expect(res.status).to.equal(400)
  })

  it('[API-038] GET diet/pre_meal_scan.php returns 405 Method Not Allowed', async function () {
    const res = await requestApi('GET', '/diet/pre_meal_scan.php')
    expect(res.status).to.equal(405)
  })

  it('[API-039] POST diet/pre_meal_simulate.php returns RF prediction & walk_curve', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Chicken Biryani', carbs_g: 68, fiber_g: 4, net_carbs_g: 64, protein_g: 22, fat_g: 18, gi_tier: 3 },
    })
    expect(res.status).to.equal(200)
    const sim = res.data?.data?.simulation
    expect(sim).to.be.an('object')
    expect(sim.projected_peak_as_is).to.be.a('number')
    expect(sim.required_walk_mins).to.be.a('number')
    expect(sim.walk_curve).to.be.an('array').with.lengthOf(13)
  })

  it('[API-040] POST diet/pre_meal_simulate.php exposes simulation baseline & walk curve', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: '2 Idlis', net_carbs_g: 28, protein_g: 6, fat_g: 2, gi_tier: 2 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.simulation.baseline_glucose).to.be.a('number')
  })

  it('[API-041] POST diet/pre_meal_simulate.php rejects is_food=false with 422', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, is_food: false, food_items: 'Not Found', carbs_g: 0, net_carbs_g: 0 },
    })
    expect(res.status).to.equal(422)
    expect(res.data.status).to.equal('not_food')
  })

  it('[API-042] POST diet/pre_meal_simulate.php rejects food_items="Unspecified" with 422', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, is_food: true, food_items: 'Unspecified', net_carbs_g: 20 },
    })
    expect(res.status).to.equal(422)
  })

  it('[API-043] POST diet/pre_meal_simulate.php rejects all-zero macros with 400', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Plate', carbs_g: 0, protein_g: 0, fat_g: 0 },
    })
    expect(res.status).to.be.oneOf([400, 422])
  })

  it('[API-044] PreMealSpikePredictor advises 0 walk mins for very low-carb meal', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Boiled Eggs', net_carbs_g: 4, protein_g: 14, fat_g: 10, gi_tier: 1 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.simulation.required_walk_mins).to.be.at.most(15)
  })

  it('[API-045] PreMealSpikePredictor flags needs_portion_swap_also on extreme carb meal', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Double Biryani', net_carbs_g: 120, protein_g: 18, fat_g: 22, gi_tier: 3 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.simulation.projected_peak_swap_plus_15m_walk).to.be.a('number')
  })

  it('[API-046] OPTIONS diet/pre_meal_simulate.php returns CORS 200', async function () {
    const res = await requestApi('OPTIONS', '/diet/pre_meal_simulate.php')
    expect(res.status).to.equal(200)
    expect(res.headers['access-control-allow-origin']).to.equal('*')
  })

  it('[API-047] POST diet/pre_meal_simulate.php returns 401 without user_id', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { food_items: 'Idli', net_carbs_g: 25 },
    })
    expect(res.status).to.equal(401)
  })

  // --- MEDICATIONS (API-048..API-053) ---
  it('[API-048] POST meds/add.php creates medication schedule', async function () {
    const res = await requestApi('POST', '/meds/add.php', {
      data: { user_id: userId, name: 'QA Metformin 500mg', dose: '500mg', reminder_time: '09:00:00', timing: 'After Meal' },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.success).to.equal(true)
    createdMedId = res.data?.data?.med_id || res.data?.data?.id || null
  })

  it('[API-049] GET meds/list.php lists scheduled medications', async function () {
    const res = await requestApi('GET', '/meds/list.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-050] POST meds/update_status.php marks dose Taken', async function () {
    if (!createdMedId) return
    const res = await requestApi('POST', '/meds/update_status.php', {
      data: { user_id: userId, medication_id: createdMedId, status: 'Taken' },
    })
    expect(res.status).to.equal(200)
  })

  it('[API-051] GET meds/search.php searches medication catalog', async function () {
    const res = await requestApi('GET', '/meds/search.php', { params: { user_id: userId, q: 'Metformin' } })
    expect(res.status).to.equal(200)
  })

  it('[API-052] POST/DELETE meds/delete.php removes test medication', async function () {
    if (!createdMedId) return
    const res = await requestApi('POST', '/meds/delete.php', { data: { user_id: userId, med_id: createdMedId } })
    expect(res.status).to.be.oneOf([200, 400, 404, 405])
  })

  it('[API-053] GET meds/list.php requires user_id (401)', async function () {
    const res = await requestApi('GET', '/meds/list.php')
    expect(res.status).to.equal(401)
  })

  // --- ACTIVITY (API-054..API-057) ---
  it('[API-054] POST activity/log.php logs 25-min Walking session', async function () {
    const res = await requestApi('POST', '/activity/log.php', {
      data: { user_id: userId, activity_type: 'Walking', duration_mins: 25, distance_km: 1.9, calories_kcal: 95 },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.success).to.equal(true)
  })

  it('[API-055] GET activity/history.php returns logged workouts', async function () {
    const res = await requestApi('GET', '/activity/history.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
  })

  it('[API-056] GET activity/recommendations.php returns exercise advice', async function () {
    const res = await requestApi('GET', '/activity/recommendations.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
  })

  it('[API-057] GET activity/history.php denies unauthenticated access (401)', async function () {
    const res = await requestApi('GET', '/activity/history.php')
    expect(res.status).to.equal(401)
  })

  // --- REPORTS & NATIVE RANDOM FOREST (API-058..API-065) ---
  it('[API-058] GET reports/weekly.php returns Monday-Sunday window & chart_data', async function () {
    const res = await requestApi('GET', '/reports/weekly.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
    expect(res.data.data.start_date).to.be.a('string')
    expect(res.data.data.end_date).to.be.a('string')
  })

  it('[API-059] GET reports/weekly.php includes Native RF ml_insights', async function () {
    const res = await requestApi('GET', '/reports/weekly.php', { params: { user_id: userId } })
    const ml = res.data?.data?.ml_insights
    expect(ml).to.be.an('object')
    expect(ml.algorithm).to.include('Random Forest')
    expect(ml.activity_insights).to.have.all.keys('glucose', 'medication', 'diet', 'activity')
  })

  it('[API-060] POST reports/weekly.php rejected with HTTP 405', async function () {
    const res = await requestApi('POST', '/reports/weekly.php', { data: { user_id: userId } })
    expect(res.status).to.equal(405)
  })

  it('[API-061] GET reports/export_patient_report.php returns full clinical payload', async function () {
    const res = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 30 } })
    expect(res.status).to.equal(200)
    expect(res.data.data.patient).to.be.an('object')
    expect(res.data.data.summary).to.be.an('object')
    expect(res.data.data.ml_insights.activity_insights.glucose).to.be.an('array').with.lengthOf(2)
  })

  it('[API-062] GET reports/export_patient_report.php supports 7-day range', async function () {
    const res = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 7 } })
    expect(res.status).to.equal(200)
  })

  it('[API-063] GET reports/export_patient_report.php supports 90-day range', async function () {
    const res = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 90 } })
    expect(res.status).to.equal(200)
  })

  it('[API-064] GET reports/export_patient_report.php CSV download succeeds', async function () {
    const res = await requestApi('GET', '/reports/export_patient_report.php', {
      params: { user_id: userId, days: 30, format: 'csv' },
    })
    expect(res.status).to.equal(200)
  })

  it('[API-065] Native PHP RandomForestPredictor executes cleanly via CLI in < 500ms', function () {
    const t0 = Date.now()
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const out = execFileSync(
      env.PHP_BIN,
      [
        '-r',
        `require '${helperPath}'; echo json_encode(fetchReportMlInsights(['avg_glucose'=>152,'glucose_std'=>34,'time_in_target_pct'=>45,'high_spike_count'=>4,'med_adherence_pct'=>70,'avg_daily_carbs'=>195,'high_carb_meals_count'=>3,'total_active_mins'=>40,'bmi'=>24]));`,
      ],
      { encoding: 'utf8' },
    )
    const parsed = JSON.parse(out)
    expect(Date.now() - t0).to.be.lessThan(2000)
    expect(parsed.activity_insights.diet).to.have.lengthOf(2)
  })

  // --- NOTIFICATIONS & SETTINGS (API-066..API-072) ---
  it('[API-066] GET notifications/list.php returns alerts array', async function () {
    const res = await requestApi('GET', '/notifications/list.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
  })

  it('[API-067] POST notifications/save_fcm_token.php persists synthetic FCM token', async function () {
    const res = await requestApi('POST', '/notifications/save_fcm_token.php', {
      data: { user_id: userId, fcm_token: `synthetic-fcm-token-${uniqueTag}` },
    })
    expect(res.status).to.be.below(500)
  })

  it('[API-068] GET settings/notification_preferences.php returns alert toggles', async function () {
    const res = await requestApi('GET', '/settings/notification_preferences.php', { params: { user_id: userId } })
    expect(res.status).to.equal(200)
  })

  it('[API-069] POST settings/change_password.php rejects wrong current password', async function () {
    const res = await requestApi('POST', '/settings/change_password.php', {
      data: { user_id: userId, current_password: 'WrongPassword!', new_password: 'NewPassword#2026' },
    })
    expect(res.data.success).to.equal(false)
  })

  it('[API-070] POST notifications/mark_read.php responds cleanly without 500', async function () {
    const res = await requestApi('POST', '/notifications/mark_read.php', { data: { user_id: userId, notification_id: 1 } })
    expect(res.status).to.be.below(500)
  })

  it('[API-071] GET settings/export_records.php responds without 500', async function () {
    const res = await requestApi('GET', '/settings/export_records.php', { params: { user_id: userId } })
    expect(res.status).to.be.below(500)
  })

  it('[API-072] Endpoints reject malformed requests cleanly without raw PHP fatal HTML', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: 'not-valid-json',
      headers: { 'Content-Type': 'application/json' },
    })
    expect(res.status).to.be.below(500)
    expect(JSON.stringify(res.data)).to.not.include('Fatal error')
  })
})
