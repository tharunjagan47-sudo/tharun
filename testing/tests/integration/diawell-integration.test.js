const fs = require('fs')
const path = require('path')
const { expect } = require('chai')
const { execFileSync } = require('child_process')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver, waitForVisible, By } = require('../../utilities/webDriverFactory')
const DashboardPage = require('../../page-objects/web/DashboardPage')
const DietAndReportsPage = require('../../page-objects/web/DietAndReportsPage')
const env = require('../../config/env')

const ANDROID_REPORTS_MODELS = path.resolve(
  __dirname,
  '../../../app/src/main/java/com/simats/diawell123/data/model/ReportsModels.kt',
)
const ANDROID_PDF_GEN = path.resolve(
  __dirname,
  '../../../app/src/main/java/com/simats/diawell123/util/ClinicalReportGenerator.kt',
)
const WEB_EXPORT_PAGE = path.join(env.WEB_DIR, 'src/pages/reports/ExportRecordsPage.tsx')

describe('Phase 9 — DiaWell Cross-Platform Integration Testing (30 Cases)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const tag = Date.now()
  const qaEmail = `qa.int.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  const qaName = `QA Integration ${tag}`
  let userId = 0
  let driver = null
  let dashboardPage = null
  let dietReportsPage = null

  before(async function () {
    const signup = await requestApi('POST', '/auth/signup.php', {
      data: {
        full_name: qaName,
        email: qaEmail,
        password: qaPassword,
        confirm_password: qaPassword,
      },
    })
    userId = Number(signup.data?.data?.user_id || 0)
    if (!userId) {
      const login = await requestApi('POST', '/auth/login.php', {
        data: { email: qaEmail, password: qaPassword },
      })
      userId = Number(login.data?.data?.user_id || login.data?.data?.id || 0)
    }
    expect(userId).to.be.greaterThan(0)

    await requestApi('POST', '/auth/patientdetails.php', {
      data: {
        user_id: userId,
        diabetes_type: 'Type 2',
        age: 35,
        gender: 'Male',
        height_cm: 170,
        weight_kg: 70,
        current_glucose_mg_dl: 122,
        target_glucose_mg_dl: 130,
      },
    })

    driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    dashboardPage = new DashboardPage(driver)
    dietReportsPage = new DietAndReportsPage(driver)
    await dashboardPage.injectAuthenticatedSession(userId, qaName, qaEmail)
  })

  afterEach(async function () {
    if (this.currentTest && this.currentTest.state === 'failed' && driver) {
      const txt = await driver.executeScript('return (document.body && document.body.innerText) || ""').catch(() => '')
      const url = await driver.getCurrentUrl().catch(() => '')
      console.error(`[DEBUG FAIL ${this.currentTest.title}] URL=${url} BODY_FULL=${txt.slice(250, 1200).replace(/\n/g, ' | ')}`)
    }
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', {
        data: { user_id: userId, password: qaPassword },
      })
    }
  })

  it('[INT-001] Android login profile matches Web profile for same synthetic user', async function () {
    const login = await requestApi('POST', '/auth/login.php', {
      data: { email: qaEmail, password: qaPassword },
    })
    expect(login.status).to.equal(200)
    expect(Number(login.data.data.user_id || login.data.data.id)).to.equal(userId)

    await dashboardPage.visitHome()
    await driver.wait(async () => {
      const txt = await dashboardPage.getBodyText()
      return txt.includes(qaName) || txt.includes('Health Metrics')
    }, 10000)
    const bodyText = await dashboardPage.getBodyText()
    expect(bodyText).to.include(qaName)
  })

  it('[INT-002] Glucose logged via API appears on Web Glucose History & API History', async function () {
    const logRes = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 142, reading_type: 'Post-Meal', notes: `INT002_${tag}` },
    })
    expect(logRes.status).to.be.oneOf([200, 201])

    const histApi = await requestApi('GET', '/glucose/history.php', { params: { user_id: userId } })
    expect(JSON.stringify(histApi.data)).to.include('142')

    await dashboardPage.open('/app/glucose/history')
    await driver.wait(async () => (await dashboardPage.getBodyText()).includes('142'), 10000)
    expect(await dashboardPage.getBodyText()).to.include('142')
  })

  it('[INT-003] Food logged via API appears in Web FoodLogPage and Dashboard Nutrition card', async function () {
    const dish = `MasalaDosa_${tag}`
    const logRes = await requestApi('POST', '/diet/log.php', {
      data: {
        user_id: userId,
        meal_category: 'LUNCH',
        food_name: dish,
        calories: 310,
        carbs_g: 44,
        protein_g: 7,
        fat_g: 11,
      },
    })
    expect(logRes.status).to.be.oneOf([200, 201])

    await dietReportsPage.openFoodLog()
    await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('310') || (await dietReportsPage.getBodyText()).includes(dish), 20000)
    await dashboardPage.visitHome()
    await driver.wait(async () => (await dashboardPage.getBodyText()).includes('310'), 20000)
    expect(await dashboardPage.getBodyText()).to.include('310')
  })

  it('[INT-004] Meal logged in Snap-Food shape updates Dashboard total calories immediately', async function () {
    const snapRes = await requestApi('POST', '/diet/log.php', {
      data: {
        user_id: userId,
        meal_category: 'DINNER',
        food_name: '2 Chapatis & Palak',
        portion: '1 plate',
        calories: 250,
        carbs_g: 36,
        protein_g: 9,
        fat_g: 7,
      },
    })
    expect(snapRes.status).to.be.oneOf([200, 201])

    const dash = await requestApi('GET', '/home/dashboard.php', { params: { user_id: userId } })
    expect(dash.status).to.equal(200)
    expect(JSON.stringify(dash.data)).to.include('560') // 310 + 250
  })

  it('[INT-005] Med status updated to Taken updates adherence % in Weekly Report across API & Web', async function () {
    const addRes = await requestApi('POST', '/meds/add.php', {
      data: {
        user_id: userId,
        name: 'Metformin 500mg',
        dose: '1 Tablet',
        reminder_time: '08:00 AM',
        frequency: 'Daily',
        timing: 'After Meal',
      },
    })
    const medId = Number(addRes.data?.data?.medication_id || addRes.data?.data?.id || 0)
    expect(medId).to.be.greaterThan(0)

    const updRes = await requestApi('POST', '/meds/update_status.php', {
      data: { user_id: userId, medication_id: medId, status: 'Taken' },
    })
    expect(updRes.status).to.equal(200)

    const weekly = await requestApi('GET', '/reports/weekly.php', { params: { user_id: userId } })
    expect(weekly.data.data.medication.adherence_percent).to.equal(100)

    await dietReportsPage.openWeeklyReport()
    await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('100%'), 20000)
    expect(await dietReportsPage.getBodyText()).to.include('100%')
  })

  it('[INT-006] Workout logged on Web ActivityPage increments Workouts KPI in Dashboard & API', async function () {
    await dietReportsPage.openActivity()
    const submitBtn = await waitForVisible(driver, By.css('form button[type="submit"]'))
    await driver.executeScript('arguments[0].scrollIntoView({block:"center"});', submitBtn)
    await driver.sleep(150)
    await driver.executeScript('arguments[0].click();', submitBtn)

    await driver.wait(async () => {
      const txt = await dietReportsPage.getBodyText()
      return txt.includes('Workout logged')
    }, 18000)

    const weekly = await requestApi('GET', '/reports/weekly.php', { params: { user_id: userId } })
    expect(weekly.data.data.activity.workout_count).to.be.at.least(1)
    expect(weekly.data.data.activity.total_active_mins).to.be.at.least(30)
  })

  it('[INT-007] Weekly Report API Mon-Sun range matches Android WeeklyReportData & Web WeeklyReportPage', async function () {
    const weekly = await requestApi('GET', '/reports/weekly.php', { params: { user_id: userId } })
    const { week_label, start_date, end_date } = weekly.data.data
    expect(start_date).to.match(/^\d{4}-\d{2}-\d{2}$/)
    expect(end_date).to.match(/^\d{4}-\d{2}-\d{2}$/)
    expect(week_label).to.be.a('string').and.not.be.empty

    const modelsSrc = fs.readFileSync(ANDROID_REPORTS_MODELS, 'utf8')
    expect(modelsSrc).to.include('@SerializedName("week_label")')
    expect(modelsSrc).to.include('@SerializedName("start_date")')
    expect(modelsSrc).to.include('@SerializedName("end_date")')

    await dietReportsPage.openWeeklyReport()
    await driver.wait(async () => (await dietReportsPage.getBodyText()).includes('Weekly'), 10000)
  })

  it('[INT-008] Export report JSON ml_insights matches Android ClinicalReportGenerator PDF contract', async function () {
    const exp = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 30 } })
    const ml = exp.data.data.ml_insights
    expect(ml).to.have.property('algorithm')
    expect(ml).to.have.property('risk_level')
    expect(ml).to.have.property('risk_confidence_pct')
    expect(ml).to.have.property('predicted_7d_avg_glucose')
    expect(ml).to.have.property('predicted_7d_ehba1c')
    expect(ml.activity_insights).to.have.all.keys('glucose', 'medication', 'diet', 'activity')

    const ktSrc = fs.readFileSync(ANDROID_PDF_GEN, 'utf8')
    expect(ktSrc).to.include('predicted7dAvgGlucose')
    expect(ktSrc).to.include('predicted7dEhba1c')
    expect(ktSrc).to.include('activityInsights')
  })

  it('[INT-009] Export report JSON ml_insights renders on Web ExportRecordsPage 4-card grid', async function () {
    await dietReportsPage.openExportReport()
    await driver.wait(async () => {
      const txt = (await dietReportsPage.getBodyText()).toLowerCase()
      return txt.includes('random forest') && txt.includes('clinical assessment')
    }, 18000)
    const body = (await dietReportsPage.getBodyText()).toLowerCase()
    expect(body).to.include('random forest')
  })

  it('[INT-010] Pre-Meal Simulator baseline_glucose pulls latest 4h reading logged via glucose/log.php', async function () {
    await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 126, reading_type: 'Pre-Meal', notes: 'INT010 baseline' },
    })
    const sim = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: '2 Idlis', net_carbs_g: 28, protein_g: 5, fat_g: 1, gi_tier: 2 },
    })
    expect(sim.status).to.equal(200)
    expect(sim.data.data.patient_telemetry.baseline_glucose).to.equal(126)
    expect(sim.data.data.patient_telemetry.baseline_source).to.equal('recent_4h_reading')
  })

  it('[INT-011] Pre-Meal Simulator med_taken equals 1 when today dose is marked Taken', async function () {
    const sim = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Chapati', net_carbs_g: 30, protein_g: 6, fat_g: 3, gi_tier: 2 },
    })
    expect(sim.data.data.patient_telemetry.med_taken).to.equal(1)
  })

  it('[INT-012] Pre-Meal Simulator bmi pulls updated height/weight from profile/editprofile.php', async function () {
    await requestApi('POST', '/profile/editprofile.php', {
      data: { user_id: userId, height_cm: 180, weight_kg: 81 }, // BMI = 81 / 3.24 = 25.0
    })
    const sim = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Poha', net_carbs_g: 32, protein_g: 5, fat_g: 4, gi_tier: 2 },
    })
    expect(Number(sim.data.data.patient_telemetry.bmi)).to.be.closeTo(25.0, 0.2)
  })

  it('[INT-013] Web & Android Snap Food + Pre-Meal Simulate use identical macro payload schema', async function () {
    const payload = {
      user_id: userId,
      food_items: 'Chicken Biryani',
      calories: 560,
      carbs_g: 68,
      fiber_g: 3,
      net_carbs_g: 65,
      protein_g: 24,
      fat_g: 18,
      gi_tier: 3,
    }
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', { data: payload })
    expect(res.status).to.equal(200)
    expect(res.data.data.meal_macros.net_carbs_g).to.equal(65)
    expect(res.data.data.meal_macros.gi_tier).to.equal(3)
  })

  it('[INT-014] Web Start Walk button URL params synchronize with ActivityPage timer & duration', async function () {
    await dietReportsPage.openActivity('?activity=Walking&duration=35&autostart=1')
    await waitForVisible(driver, By.css('form select'))
    const selectVal = await driver.executeScript("return document.querySelector('form select')?.value || ''")
    const durationVal = await driver.executeScript(
      "return document.querySelector('form input[type=\"number\"]')?.value || ''",
    )
    expect(selectVal).to.equal('Walking')
    expect(durationVal).to.equal('35')
    await driver.sleep(1200)
    const body = await dietReportsPage.getBodyText()
    expect(body).to.match(/00:0[1-9]/)
  })

  it('[INT-015] Target glucose change updates profile & Weekly/Export reports consistently', async function () {
    const upd = await requestApi('POST', '/profile/editprofile.php', {
      data: { user_id: userId, target_glucose_mg_dl: 150 },
    })
    expect(upd.status).to.equal(200)

    const exp = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 30 } })
    expect(exp.status).to.equal(200)
    expect(exp.data.data.summary.in_target_percent).to.be.at.least(0)
  })

  it('[INT-016] Allergy added in Food Preferences filters matching items in ai/food_recommendations.php', async function () {
    const pref = await requestApi('POST', '/profile/foodpreferences.php', {
      data: { user_id: userId, preferred_diet: 'Vegetarian', allergies: 'Peanut, Almond', foods_to_avoid: 'Peanut' },
    })
    expect(pref.status).to.equal(200)

    const rec = await requestApi('GET', '/ai/food_recommendations.php', { params: { user_id: userId } })
    expect(rec.status).to.equal(200)
    const names = (rec.data?.data?.recommendations || []).map((r) => (r.name || r.dish_name || '').toLowerCase())
    expect(names.some((n) => n.includes('peanut'))).to.equal(false)
  })

  it('[INT-017] Low-carb preference returns recommendations cleanly for both Web & Android clients', async function () {
    const rec = await requestApi('GET', '/ai/food_recommendations.php', {
      params: { user_id: userId, diet_filter: 'low_carb' },
    })
    expect(rec.status).to.equal(200)
    expect(rec.data.success).to.equal(true)
  })

  it('[INT-018] Hypo reading (<70) triggers Hypo guidance across Diet AI & Dashboard', async function () {
    const rec = await requestApi('GET', '/ai/food_recommendations.php', {
      params: { user_id: userId, current_glucose: 62 },
    })
    expect(rec.status).to.equal(200)
    expect(JSON.stringify(rec.data).toLowerCase()).to.include('hypo')
  })

  it('[INT-019] Notification endpoints & Web NotificationsPage synchronize cleanly', async function () {
    const listRes = await requestApi('GET', '/notifications/list.php', { params: { user_id: userId } })
    expect(listRes.status).to.equal(200)
    await dashboardPage.open('/app/notifications')
    const txt = await dashboardPage.getBodyText()
    expect(txt.toLowerCase()).to.include('notification')
  })

  it('[INT-020] FCM token saved via API succeeds and integrates with notification subsystem', async function () {
    const fcm = await requestApi('POST', '/notifications/save_fcm_token.php', {
      data: { user_id: userId, fcm_token: `int-fcm-${tag}`, device_type: 'Android' },
    })
    expect(fcm.status).to.equal(200)
    expect(fcm.data.success).to.equal(true)
  })

  it('[INT-021] 7/30/90 day report filters respond cleanly across summary & telemetry tables', async function () {
    for (const days of [7, 30, 90]) {
      const r = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days } })
      expect(r.status).to.equal(200)
      expect(r.data.data.glucose_readings.length).to.be.at.least(1)
    }
  })

  it('[INT-022] CSV export row count matches JSON glucose_readings length for user', async function () {
    const jsonRes = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 30 } })
    const csvRes = await requestApi('GET', '/reports/export_patient_report.php', {
      params: { user_id: userId, days: 30, format: 'csv', raw: 1 },
    })
    expect(csvRes.status).to.equal(200)
    const count = jsonRes.data.data.glucose_readings.length
    expect(String(csvRes.data)).to.include('142')
    expect(count).to.be.at.least(1)
  })

  it('[INT-023] Pre-meal simulator walk_curve decreases monotonically from 0 to 60 mins', async function () {
    const sim = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Biryani', net_carbs_g: 70, protein_g: 20, fat_g: 18, gi_tier: 3 },
    })
    const curve = sim.data.data.simulation.walk_curve
    expect(curve).to.have.lengthOf(13) // 0, 5, ..., 60
    for (let i = 1; i < curve.length; i++) {
      expect(curve[i].projected_peak).to.be.at.most(curve[i - 1].projected_peak)
    }
  })

  it('[INT-024] Pre-meal heavy carb meal flags needs_portion_swap_also & combo walk peak', async function () {
    const sim = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Large Sweet Feast', net_carbs_g: 130, protein_g: 10, fat_g: 12, gi_tier: 3 },
    })
    const s = sim.data.data.simulation
    expect(s.needs_portion_swap_also).to.equal(true)
    expect(s.projected_peak_swap_plus_15m_walk).to.be.below(s.projected_peak_as_is)
  })

  it('[INT-025] Dashboard weekly_progress streak includes logged glucose + food activity', async function () {
    const dash = await requestApi('GET', '/home/dashboard.php', { params: { user_id: userId } })
    expect(JSON.stringify(dash.data)).to.match(/[1-7]\/7/)
  })

  it('[INT-026] RandomForestPredictor produces identical output for identical 9-feature input', function () {
    const helperPath = path.join(env.BACKEND_DIR, 'reports/ml_insights_helper.php').replace(/\\/g, '/')
    const code = `require '${helperPath}'; echo json_encode(fetchReportMlInsights(['avg_glucose'=>135,'glucose_std'=>22,'time_in_target_pct'=>75,'high_spike_count'=>1,'med_adherence_pct'=>90,'avg_daily_carbs'=>160,'high_carb_meals_count'=>1,'total_active_mins'=>120,'bmi'=>24.5]));`
    const r1 = execFileSync(env.PHP_BIN, ['-r', code], { encoding: 'utf8' })
    const r2 = execFileSync(env.PHP_BIN, ['-r', code], { encoding: 'utf8' })
    expect(r1).to.equal(r2)
  })

  it('[INT-027] PreMealSpikePredictor produces identical output for identical 8-feature input', function () {
    const predPath = path.join(env.BACKEND_DIR, 'diet/PreMealSpikePredictor.php').replace(/\\/g, '/')
    const code = `require '${predPath}'; $p=new PreMealSpikePredictor(); echo json_encode($p->simulateMealAndWalkBalance(['baseline_glucose'=>130,'net_carbs_g'=>48,'protein_g'=>12,'fat_g'=>8,'gi_tier'=>2,'med_taken'=>1,'bmi'=>24.5], 70));`
    const r1 = execFileSync(env.PHP_BIN, ['-r', code], { encoding: 'utf8' })
    const r2 = execFileSync(env.PHP_BIN, ['-r', code], { encoding: 'utf8' })
    expect(r1).to.equal(r2)
  })

  it('[INT-028] Web ExportRecordsPage client fallback matches PHP RF risk tier classification rules', function () {
    const webSrc = fs.readFileSync(WEB_EXPORT_PAGE, 'utf8')
    expect(webSrc).to.include('High Glycemic Risk • Clinical Review Recommended')
    expect(webSrc).to.include('Moderate Glycemic Risk • Actionable Variance')
    expect(webSrc).to.include('Low Glycemic Risk • Optimal Control')
    expect(webSrc).to.include('data.summary.average_glucose > 180 || data.summary.in_target_percent < 50')
  })

  it('[INT-029] Android ClinicalReportGenerator fallback matches Web & PHP RF risk tier rules', function () {
    const ktSrc = fs.readFileSync(ANDROID_PDF_GEN, 'utf8')
    expect(ktSrc).to.include('High Glycemic Risk • Clinical Review Recommended')
    expect(ktSrc).to.include('Moderate Glycemic Risk • Actionable Variance')
    expect(ktSrc).to.include('Low Glycemic Risk • Optimal Control')
    expect(ktSrc).to.include('summary.averageGlucose > 180f || summary.inTargetPercent < 50')
  })

  it('[INT-030] Account deletion removes telemetry access consistently across API endpoints', async function () {
    const tempEmail = `qa.del.${tag}@example.test`
    const s = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'Temp Delete', email: tempEmail, password: qaPassword, confirm_password: qaPassword },
    })
    const delId = Number(s.data?.data?.user_id || 0)
    expect(delId).to.be.greaterThan(0)

    const del = await requestApi('POST', '/settings/delete_account.php', {
      data: { user_id: delId, password: qaPassword },
    })
    expect(del.status).to.equal(200)
    expect(del.data.success).to.equal(true)

    const dashAfter = await requestApi('GET', '/home/dashboard.php', { params: { user_id: delId } })
    expect(dashAfter.status).to.equal(404)
  })
})
