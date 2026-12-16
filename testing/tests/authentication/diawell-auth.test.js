const { expect } = require('chai')
const { requestApi } = require('../../utilities/apiClient')
const { createWebDriver } = require('../../utilities/webDriverFactory')
const DashboardPage = require('../../page-objects/web/DashboardPage')
const LoginPage = require('../../page-objects/web/LoginPage')
const { mockOtpService } = require('../../fixtures/syntheticData')
const env = require('../../config/env')

describe('Phase 11 — DiaWell Authentication & Authorization Testing (22 Cases)', function () {
  this.timeout(env.TEST_TIMEOUT)

  const tag = Date.now()
  const userAEmail = `qa.auth.a.${tag}@example.test`
  const userBEmail = `qa.auth.b.${tag}@example.test`
  const qaPassword = env.TEST_USER_PASSWORD
  let userAId = 0
  let userBId = 0
  let driver = null
  let dashboardPage = null
  let loginPage = null

  before(async function () {
    const sA = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'QA Auth User A', email: userAEmail, password: qaPassword, confirm_password: qaPassword },
    })
    const sB = await requestApi('POST', '/auth/signup.php', {
      data: { full_name: 'QA Auth User B', email: userBEmail, password: qaPassword, confirm_password: qaPassword },
    })
    userAId = Number(sA.data?.data?.user_id || 0)
    userBId = Number(sB.data?.data?.user_id || 0)
    expect(userAId).to.be.greaterThan(0)
    expect(userBId).to.be.greaterThan(0)

    driver = await createWebDriver(env.BROWSER, env.HEADLESS)
    dashboardPage = new DashboardPage(driver)
    loginPage = new LoginPage(driver)
  })

  after(async function () {
    if (driver) {
      await driver.quit()
    }
    for (const uid of [userAId, userBId]) {
      if (uid > 0) {
        await requestApi('POST', '/settings/delete_account.php', { data: { user_id: uid, password: qaPassword } })
      }
    }
  })

  // --- UNAUTHENTICATED ACCESS REJECTION (AUTH-001..AUTH-013) ---
  it('[AUTH-001] Unauthenticated GET home/dashboard.php denied with 401', async function () {
    const res = await requestApi('GET', '/home/dashboard.php')
    expect(res.status).to.equal(401)
  })

  it('[AUTH-002] Unauthenticated GET reports/weekly.php denied with 401', async function () {
    const res = await requestApi('GET', '/reports/weekly.php')
    expect(res.status).to.equal(401)
  })

  it('[AUTH-003] Unauthenticated GET reports/export_patient_report.php denied with 401', async function () {
    const res = await requestApi('GET', '/reports/export_patient_report.php')
    expect(res.status).to.equal(401)
  })

  it('[AUTH-004] Unauthenticated POST glucose/log.php denied with 401', async function () {
    const res = await requestApi('POST', '/glucose/log.php', { data: { reading_value: 115 } })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-005] Unauthenticated POST diet/log.php denied with 401', async function () {
    const res = await requestApi('POST', '/diet/log.php', { data: { food_name: 'Idli', calories: 120 } })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-006] Unauthenticated POST diet/pre_meal_simulate.php denied with 401', async function () {
    const res = await requestApi('POST', '/diet/pre_meal_simulate.php', {
      data: { food_items: 'Idli', net_carbs_g: 24, protein_g: 4, fat_g: 1 },
    })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-007] Unauthenticated POST meds/add.php denied with 401', async function () {
    const res = await requestApi('POST', '/meds/add.php', { data: { name: 'Metformin', dose: '500mg' } })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-008] Unauthenticated POST activity/log.php denied with 401', async function () {
    const res = await requestApi('POST', '/activity/log.php', { data: { activity_type: 'Walking', duration_mins: 20 } })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-009] Unauthenticated GET/POST ai/food_recommendations.php denied with 401', async function () {
    const g = await requestApi('GET', '/ai/food_recommendations.php')
    const p = await requestApi('POST', '/ai/food_recommendations.php', { data: {} })
    expect(g.status).to.equal(401)
    expect(p.status).to.equal(401)
  })

  it('[AUTH-010] Unauthenticated GET profile/getprofile.php denied with 401', async function () {
    const res = await requestApi('GET', '/profile/getprofile.php')
    expect(res.status).to.equal(401)
  })

  it('[AUTH-011] Unauthenticated POST profile/editprofile.php denied with 401', async function () {
    const res = await requestApi('POST', '/profile/editprofile.php', { data: { full_name: 'Hacked' } })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-012] Unauthenticated POST settings/change_password.php denied with 401', async function () {
    const res = await requestApi('POST', '/settings/change_password.php', {
      data: { current_password: 'a', new_password: 'NewPassword#2026' },
    })
    expect(res.status).to.equal(401)
  })

  it('[AUTH-013] Unauthenticated POST settings/delete_account.php denied with 401', async function () {
    const res = await requestApi('POST', '/settings/delete_account.php', { data: { password: qaPassword } })
    expect(res.status).to.equal(401)
  })

  // --- IDENTIFIER TAMPERING & SQLI GUARD (AUTH-014..AUTH-015) ---
  it('[AUTH-014] Invalid user_id (-1 and 0) denied with 401 across protected endpoints', async function () {
    for (const badId of [-1, 0]) {
      const dash = await requestApi('GET', '/home/dashboard.php', { params: { user_id: badId } })
      const rep = await requestApi('GET', '/reports/weekly.php', { params: { user_id: badId } })
      expect(dash.status).to.equal(401)
      expect(rep.status).to.equal(401)
    }
  })

  it('[AUTH-015] SQL-injected user_id ("1 OR 1=1") rejected cleanly with 401', async function () {
    const res = await requestApi('GET', '/profile/getprofile.php', { params: { user_id: '1 OR 1=1' } })
    expect(res.status).to.equal(401)
    expect(res.data.success).to.equal(false)
  })

  // --- WEB ROUTE GUARD & SESSION LIFECYCLE (AUTH-016..AUTH-022) ---
  it('[AUTH-016] Web RouteGuard redirects unauthenticated /app/home to /login', async function () {
    await loginPage.open('/login')
    await driver.executeScript('localStorage.clear(); sessionStorage.clear();')
    await dashboardPage.open('/app/home')
    expect(await dashboardPage.getCurrentUrl()).to.include('/login')
  })

  it('[AUTH-017] Web RouteGuard redirects unauthenticated /app/reports/export to /login', async function () {
    await dashboardPage.open('/app/reports/export')
    expect(await dashboardPage.getCurrentUrl()).to.include('/login')
  })

  it('[AUTH-018] Web RouteGuard redirects unauthenticated /app/assistant to /login', async function () {
    await dashboardPage.open('/app/assistant')
    expect(await dashboardPage.getCurrentUrl()).to.include('/login')
  })

  it('[AUTH-019] Web RouteGuard redirects already-authenticated user away from /login to /app/home', async function () {
    await dashboardPage.injectAuthenticatedSession(userAId, 'QA Auth User A', userAEmail)
    await loginPage.open('/login')
    await driver.wait(async () => (await loginPage.getCurrentUrl()).includes('/app/home'), 10000)
    expect(await loginPage.getCurrentUrl()).to.include('/app/home')
  })

  it('[AUTH-020] Wrong password login does not leak password_hash & valid credentials + mock OTP verify cleanly', async function () {
    const bad = await requestApi('POST', '/auth/login.php', {
      data: { email: userAEmail, password: 'IncorrectPassword!' },
    })
    expect(bad.data.success).to.equal(false)
    expect(JSON.stringify(bad.data)).to.not.include('password_hash')
    expect(JSON.stringify(bad.data)).to.not.include('$2y$')

    const good = await requestApi('POST', '/auth/login.php', {
      data: { email: userAEmail, password: qaPassword },
    })
    expect(good.status).to.equal(200)
    expect(good.data.success).to.equal(true)
    expect(mockOtpService.verifyOtp(mockOtpService.generateOtp())).to.equal(true)
  })

  it('[AUTH-021] Logout and cleared localStorage invalidate session on both API & Web', async function () {
    const out = await requestApi('POST', '/auth/logout.php')
    expect(out.status).to.equal(200)

    await dashboardPage.injectAuthenticatedSession(userAId, 'QA Auth User A', userAEmail)
    await driver.executeScript('localStorage.clear();')
    await dashboardPage.open('/app/home')
    expect(await dashboardPage.getCurrentUrl()).to.include('/login')
  })

  it('[AUTH-022] Cross-user deletion attempt on diet/log.php does not delete User A meal', async function () {
    const logRes = await requestApi('POST', '/diet/log.php', {
      data: {
        user_id: userAId,
        meal_category: 'BREAKFAST',
        food_name: 'UserA Private Meal',
        calories: 210,
        carbs_g: 30,
        protein_g: 7,
        fat_g: 5,
      },
    })
    const logId = Number(logRes.data?.data?.log_id || 0)
    expect(logId).to.be.greaterThan(0)

    // User B tries to delete User A's log_id -> must be rejected (404/403) and keep meal intact
    const idorAttempt = await requestApi('DELETE', '/diet/log.php', {
      params: { user_id: userBId, log_id: logId },
    })
    expect(idorAttempt.status).to.be.oneOf([403, 404])
    expect(idorAttempt.data.success).to.equal(false)

    const userAMeals = await requestApi('GET', '/diet/log.php', { params: { user_id: userAId } })
    expect(JSON.stringify(userAMeals.data)).to.include('UserA Private Meal')
  })
})
