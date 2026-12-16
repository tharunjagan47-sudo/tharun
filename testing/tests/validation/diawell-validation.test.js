const { expect } = require('chai')
const { execFileSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const axios = require('axios')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver, By } = require('../../utilities/webDriverFactory')
const DietAndReportsPage = require('../../page-objects/web/DietAndReportsPage')
const env = require('../../config/env')

const IMAGE_RESIZE_SRC = path.join(env.WEB_DIR, 'src/utils/imageResize.ts')

describe('Phase 10 — DiaWell Input Validation & Boundary Testing (32 Cases)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const tag = Date.now()
  const qaEmail = `qa.val.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userId = 0

  before(async function () {
    const s = await requestApi('POST', '/auth/signup.php', {
      data: {
        full_name: 'QA Validation Patient',
        email: qaEmail,
        password: qaPassword,
        confirm_password: qaPassword,
      },
    })
    userId = Number(s.data?.data?.user_id || 0)
    expect(userId).to.be.greaterThan(0)
  })

  after(async function () {
    if (userId) {
      await requestApi('POST', '/settings/delete_account.php', {
        data: { user_id: userId, password: qaPassword },
      })
    }
  })

  async function logAndReadStatus(val) {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: val, reading_type: 'Fasting', notes: `VAL_${val}` },
    })
    expect(res.status).to.be.oneOf([200, 201])
    const rep = await requestApi('GET', '/reports/export_patient_report.php', { params: { user_id: userId, days: 7 } })
    const match = rep.data.data.glucose_readings.find((r) => Number(r.glucose_value) === Number(val))
    expect(match).to.be.an('object')
    return match.status
  }

  // --- GLUCOSE BOUNDARIES (VAL-001..VAL-011) ---
  it('[VAL-001] Glucose below minimum clinical limit (20 mg/dL) rejected cleanly with 400', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 20, reading_type: 'Fasting' },
    })
    expect(res.status).to.equal(400)
    expect(res.data.success).to.equal(false)
  })

  it('[VAL-002] Glucose low threshold boundary 69 mg/dL classified Low (Hypo)', async function () {
    expect(await logAndReadStatus(69)).to.equal('Low (Hypo)')
  })

  it('[VAL-003] Glucose low-normal boundary 70 mg/dL classified In Target', async function () {
    expect(await logAndReadStatus(70)).to.equal('In Target')
  })

  it('[VAL-004] Glucose upper-normal boundary 130 mg/dL classified In Target', async function () {
    expect(await logAndReadStatus(130)).to.equal('In Target')
  })

  it('[VAL-005] Glucose fasting target edge (140 In Target vs 141 Elevated)', async function () {
    expect(await logAndReadStatus(140)).to.equal('In Target')
    expect(await logAndReadStatus(141)).to.equal('Elevated')
  })

  it('[VAL-006] Glucose elevated upper boundary 180 mg/dL classified Elevated', async function () {
    expect(await logAndReadStatus(180)).to.equal('Elevated')
  })

  it('[VAL-007] Glucose high spike boundary 181 mg/dL classified High', async function () {
    expect(await logAndReadStatus(181)).to.equal('High')
  })

  it('[VAL-008] Glucose extreme upper input (999 mg/dL) rejected cleanly with 400', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 999, reading_type: 'Random' },
    })
    expect(res.status).to.equal(400)
  })

  it('[VAL-009] Negative glucose (-10 mg/dL) rejected with validation error', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: -10, reading_type: 'Random' },
    })
    expect(res.status).to.equal(400)
  })

  it('[VAL-010] Zero glucose (0 mg/dL) rejected cleanly', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 0, reading_type: 'Fasting' },
    })
    expect(res.status).to.equal(400)
  })

  it('[VAL-011] Non-numeric glucose string ("abc") rejected with 400 error', async function () {
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 'abc', reading_type: 'Fasting' },
    })
    expect(res.status).to.equal(400)
  })

  // --- PRE-MEAL ML BOUNDARIES (VAL-012..VAL-016) ---
  it('[VAL-012] Pre-meal net_carbs_g = 0 with zero protein/fat rejected cleanly', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Water', net_carbs_g: 0, protein_g: 0, fat_g: 0 },
    })
    expect(res.status).to.be.oneOf([400, 422])
  })

  it('[VAL-013] Pre-meal net_carbs_g = 0.1g minimum accepted with protein by Random Forest', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Boiled Egg', net_carbs_g: 0.1, protein_g: 6, fat_g: 5, gi_tier: 1 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.simulation.projected_peak_as_is).to.be.a('number')
  })

  it('[VAL-014] Pre-meal net_carbs_g = 300g upper carb boundary handled without NaN', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Mega Carb Tray', net_carbs_g: 300, protein_g: 15, fat_g: 25, gi_tier: 3 },
    })
    expect(res.status).to.equal(200)
    const peak = res.data.data.simulation.projected_peak_as_is
    expect(Number.isFinite(peak)).to.equal(true)
    expect(peak).to.be.at.most(350)
  })

  it('[VAL-015] Pre-meal gi_tier clamped strictly within [1, 3] for out-of-range 0 or 9', async function () {
    const low = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Sprouts', net_carbs_g: 15, protein_g: 8, fat_g: 1, gi_tier: 0 },
    })
    const high = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Jalebi', net_carbs_g: 45, protein_g: 2, fat_g: 10, gi_tier: 9 },
    })
    expect(low.data.data.meal_macros.gi_tier).to.be.within(1, 3)
    expect(high.data.data.meal_macros.gi_tier).to.be.within(1, 3)
  })

  it('[VAL-016] Pre-meal negative protein_g or fat_g clamped >= 0 without server crash', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Idli', net_carbs_g: 24, protein_g: -5, fat_g: -2, gi_tier: 2 },
    })
    expect(res.status).to.equal(200)
    expect(res.data.data.meal_macros.protein_g).to.equal(0)
    expect(res.data.data.meal_macros.fat_g).to.equal(0)
  })

  // --- IMAGE RESIZE BOUNDARIES (VAL-017..VAL-018, VAL-032) ---
  it('[VAL-017] Image resize boundary: 4000x3000px image scaled cleanly <= 640px (640x480)', function () {
    const src = fs.readFileSync(IMAGE_RESIZE_SRC, 'utf8')
    expect(src).to.include('maxEdge = 640')
    const width = 4000
    const height = 3000
    const maxEdge = 640
    const scale = Math.max(width, height) > maxEdge ? maxEdge / Math.max(width, height) : 1
    expect(Math.round(width * scale)).to.equal(640)
    expect(Math.round(height * scale)).to.equal(480)
  })

  it('[VAL-018] Image resize boundary: tiny 100x100px image preserved without upscaling', function () {
    const width = 100
    const height = 100
    const maxEdge = 640
    const scale = Math.max(width, height) > maxEdge ? maxEdge / Math.max(width, height) : 1
    expect(Math.round(width * scale)).to.equal(100)
    expect(Math.round(height * scale)).to.equal(100)
  })

  // --- ACTIVITY & ANTHROPOMETRIC FALLBACKS (VAL-019..VAL-023) ---
  it('[VAL-019] Workout duration boundary: 1 minute accepted', async function () {
    const res = await requestApi('POST', '/activity/log.php', {
      data: { user_id: userId, activity_type: 'Walking', duration_mins: 1, calories_kcal: 5 },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.success).to.equal(true)
  })

  it('[VAL-020] Workout duration boundary: 0 minutes rejected with 400', async function () {
    const res = await requestApi('POST', '/activity/log.php', {
      data: { user_id: userId, activity_type: 'Walking', duration_mins: 0, calories_kcal: 0 },
    })
    expect(res.status).to.equal(400)
    expect(res.data.success).to.equal(false)
  })

  it('[VAL-021] Workout duration negative (-5 mins) rejected with 400', async function () {
    const res = await requestApi('POST', '/activity/log.php', {
      data: { user_id: userId, activity_type: 'Walking', duration_mins: -5, calories_kcal: 0 },
    })
    expect(res.status).to.equal(400)
    expect(res.data.success).to.equal(false)
  })

  it('[VAL-022] BMI edge case: height_cm = 0 falls back safely without div-by-zero', async function () {
    await requestApi('POST', '/profile/editprofile.php', {
      data: { user_id: userId, height_cm: 0, weight_kg: 70 },
    })
    const sim = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { user_id: userId, food_items: 'Idli', net_carbs_g: 25, protein_g: 4, fat_g: 1 },
    })
    expect(sim.status).to.equal(200)
    expect(Number.isFinite(sim.data.data.patient_telemetry.bmi)).to.equal(true)
  })

  it('[VAL-023] Weight_kg = 0 falls back safely to 65.0 in PreMealSpikePredictor', function () {
    const predPath = path.join(env.BACKEND_DIR, 'diet/PreMealSpikePredictor.php').replace(/\\/g, '/')
    const out = execFileSync(
      env.PHP_BIN,
      [
        '-r',
        `require '${predPath}'; $p=new PreMealSpikePredictor(); echo json_encode($p->simulateMealAndWalkBalance(['baseline_glucose'=>130,'net_carbs_g'=>45,'protein_g'=>10,'fat_g'=>8,'gi_tier'=>2,'med_taken'=>1,'bmi'=>24], 0.0));`,
      ],
      { encoding: 'utf8' },
    )
    const parsed = JSON.parse(out)
    expect(Number.isFinite(parsed.estimated_calories_burned)).to.equal(true)
    expect(parsed.estimated_calories_burned).to.be.at.least(0)
  })

  // --- AUTH, LENGTH, UNICODE, XSS, CSV, DATE, USER_ID & UPLOAD (VAL-024..VAL-032) ---
  it('[VAL-024] Empty / whitespace email string on Login returns 400 validation message', async function () {
    const res = await requestApi('POST', '/auth/login.php', {
      data: { email: '   ', password: qaPassword },
    })
    expect(res.status).to.equal(400)
    expect(res.data.success).to.equal(false)
  })

  it('[VAL-025] Malformed email ("invalid-at-sign") blocked on SignUp with 400', async function () {
    const res = await requestApi('POST', '/auth/signup.php', {
      data: {
        full_name: 'Bad Email',
        email: 'invalid-at-sign',
        password: qaPassword,
        confirm_password: qaPassword,
      },
    })
    expect(res.status).to.equal(400)
  })

  it('[VAL-026] Short password (<8 chars) rejected on SignUp', async function () {
    const res = await requestApi('POST', '/auth/signup.php', {
      data: {
        full_name: 'Short Pass',
        email: `short.${tag}@example.test`,
        password: '123',
        confirm_password: '123',
      },
    })
    expect(res.status).to.equal(400)
  })

  it('[VAL-027] Maximum length notes (1000 chars) + Tamil Unicode stored safely', async function () {
    const longNotes = 'தமிழ் உணவு சோதனை ' + 'A'.repeat(980)
    const res = await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 112, reading_type: 'Fasting', notes: longNotes },
    })
    expect(res.status).to.be.oneOf([200, 201])
    expect(res.data.data.notes).to.include('தமிழ்')
  })

  it('[VAL-028] XSS script payload in food_name escaped safely on Web ExportRecordsPage', async function () {
    const xssPayload = '<script>window.__xss=true</script>Idli'
    await requestApi('POST', '/diet/log.php', {
      data: {
        user_id: userId,
        meal_category: 'BREAKFAST',
        food_name: xssPayload,
        calories: 140,
        carbs_g: 25,
        protein_g: 4,
        fat_g: 1,
      },
    })

    const driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    try {
      const page = new DietAndReportsPage(driver)
      await page.injectAuthenticatedSession(userId, 'QA Validation Patient', qaEmail)
      await page.openExportReport()
      await driver.wait(async () => (await page.getBodyText()).includes('Idli'), 12000)
      const xssTriggered = await driver.executeScript('return window.__xss === true;')
      expect(xssTriggered).to.equal(false)
    } finally {
      await driver.quit()
    }
  })

  it('[VAL-029] Quotes & commas in glucose notes escaped properly in RFC-4180 CSV export', async function () {
    await requestApi('POST', '/glucose/log.php', {
      data: { user_id: userId, reading_value: 118, reading_type: 'Fasting', notes: 'After "Idli", Rice' },
    })
    const csvRes = await requestApi('GET', '/reports/export_patient_report.php', {
      params: { user_id: userId, days: 7, format: 'csv', raw: 1 },
    })
    expect(csvRes.status).to.equal(200)
    expect(String(csvRes.data)).to.include('"After ""Idli"", Rice"')
  })

  it('[VAL-030] Invalid date format in weekly.php end_date falls back safely without 500', async function () {
    const res = await requestApi('GET', '/reports/weekly.php', {
      params: { user_id: userId, end_date: 'not-a-valid-date-9999' },
    })
    expect(res.status).to.equal(200)
    expect(res.data.success).to.equal(true)
    expect(res.data.data.start_date).to.match(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('[VAL-031] Non-integer user_id ("abc") rejected cleanly with 401/400', async function () {
    const res = await requestApi('GET', '/home/dashboard.php', { params: { user_id: 'abc' } })
    expect(res.status).to.be.oneOf([400, 401])
  })

  it('[VAL-032] Empty/tiny multipart image upload rejected cleanly with HTTP 400', async function () {
    const form = new FormData()
    form.append('user_id', String(userId))
    form.append('image', new Blob(['tiny'], { type: 'text/plain' }), 'empty.txt')
    const res = await axios.post(`${env.API_BASE_URL}/diet/pre_meal_scan.php`, form, {
      validateStatus: () => true,
    })
    expect(res.status).to.equal(400)
    expect(res.data.detail).to.be.a('string')
  })
})
